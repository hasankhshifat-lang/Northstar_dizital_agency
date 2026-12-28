import { all, insert, one, run, update } from "./db";
import * as P from "./parsers";
import { REMINDER_OFFSETS, deadlineFor, planEvents, slaKey, slaStatus } from "./sla";
import { addMinutes, fmtLeft, fmtLocal, localDate, minutesBetween, nowIso, parseFormDate, parseIsmmDate, shiftFor } from "./time";

export type Env = {
  DB: D1Database; MEDIA: R2Bucket; AI?: any; BRAVE_API_KEY?: string;
  APP_PASSWORD?: string; ALLOW_NO_AUTH?: string; CLOSE_PIN?: string; VAPID_PUBLIC_KEY?: string; VAPID_PRIVATE_JWK?: string; PUBLIC_URL?: string;
  ISMM_EMAIL?: string; ISMM_PASSWORD?: string; ISMM_APP_URL?: string;
  ISMM_SITE_IDS?: string; LOGIN_REQUIRED?: string; MODE?: string; REDIRECT_TO?: string; ISMM_SYNC_DAYS?: string; ISMM_SYNC?: string; TRACK_FROM_CREATED?: string; ISMM_SYNC_EVERY_MIN?: string; REMINDER_EVERY_MIN?: string; TZ_OFFSET_MINUTES?: string; ISMM_BASE_URL?: string; MAX_UPLOAD_MB?: string;
};
/** Minutes between timed ISMM checks; 0 = no timed check, ISMM is read only on demand (owner 2026-12-28). */
export const ismmEvery = (env: Pick<Env, "ISMM_SYNC_EVERY_MIN">) => { const n = Number(env.ISMM_SYNC_EVERY_MIN ?? 0); return n > 0 ? Math.max(5, n) : 0; };
export type Fault = Record<string, any> & { id: number };
const OPEN_WORK = new Set(["NEW", "IN_PROGRESS", "PENDING_MATERIAL", "PENDING_SMM_APPROVAL", "EOT_NEEDED", "DONE_NOT_CLOSED"]);
/** How a fault is named in alerts: its site FID, plus the contractor when one is set ("MHA-ICA1-FID14420 [DS]"). */
export const label = (f: Fault) => `${f.site_fault_number || f.fault_number}${f.contractor ? ` [${f.contractor}]` : ""}`;

export async function event(db: D1Database, faultId: number, source: string, kind: string, text: string | null,
  actor: string | null = null, data: unknown = null, at: string | null = null) {
  await insert(db, "fault_events", { fault_id: faultId, at: at ?? nowIso(), source, kind, text, actor, data: data ? JSON.stringify(data) : null });
}
export type NoteKind = "REMINDER" | "OVERDUE" | "DIGEST" | "LOW_STOCK";
export async function notify(db: D1Database, message: string, level: "INFO" | "WARN" | "ALERT", faultId: number | null, kind: NoteKind | null = null) {
  // Phase 1: dashboard. WhatsApp templates / email plug in here. kind marks reminder alerts (home pop-up, push title).
  await insert(db, "notifications", kind ? { fault_id: faultId, at: nowIso(), level, message, kind } : { fault_id: faultId, at: nowIso(), level, message });
}

async function schedule(db: D1Database, f: Fault, deadline: string, kind: "SLA" | "EOT", now: string) {
  for (const e of planEvents(deadline, kind === "EOT" ? "EOT" : slaKey(f.priority, f.priority_raw), now)) {
    await insert(db, "sla_events", { fault_id: f.id, deadline_kind: kind, ...e });
  }
}
/** A fault the owner took off the tracker: no reminders, alerts or dashboard counts; history kept; can be tracked again. */
export const UNTRACKED = "UNTRACKED";
export const isLive = (f: Fault) => f.closure_status !== "CLOSED" && f.closure_status !== UNTRACKED;
export const LIVE_SQL = "closure_status NOT IN ('CLOSED','UNTRACKED')";

/** Owner 2026-12-13: the mobile crash barrier (MCB) system is not under us. "Mobile crash barrier" in any text, or "MCB" in
 * a fault of ISMM's "Crash Barrier System" category. That category also holds the cat claws, which are ours (TC), and
 * "MCB" elsewhere is a circuit breaker ("MCB32A faulty"), so neither the category nor "MCB" alone is enough. */
export function isMobileCrashBarrier(x: { category?: string | null; fault_type?: string | null; description?: string | null; text?: string | null }) {
  const txt = [x.fault_type, x.description, x.text].filter(Boolean).join(" ");
  if (/mobile\s*crash\s*barr/i.test(txt)) return true;
  return /crash barrier/i.test(x.category ?? "") && /\bMCBs?\b/i.test(txt) && !/cat ?claw|spike/i.test(txt);
}
/** FIDs kept out of the Pending approval list (owner 2026-12-13): mobile crash barrier, lift, CCTV, door access and panic
 * alarm (all the not-tracked types). Uses the ISMM fields when known; from report text alone only "mobile crash barrier",
 * "CCTV", "door access" and "panic alarm" are clear enough ("lift" often means "lift up"). Returns the reason, or null. */
export function approvalExcluded(x: { trade?: string | null; category?: string | null; fault_type?: string | null; description?: string | null; text?: string | null }) {
  if (isMobileCrashBarrier(x)) return "mobile crash barrier";
  const why = x.category || x.fault_type || x.description ? isExcludedFault(x) : null;
  if (why) return why;
  const t = x.text ?? "";
  if (/\bcctv\b/i.test(t)) return "CCTV";
  if (/door access/i.test(t)) return "door access";
  if (/panic alarm/i.test(t)) return "panic alarm";
  return null;
}
/** Faults the owner does not want auto-tracked (2026-12-08): lifts (ISMM category "Lift / Crane Hoist ..."), CCTV, door access, panic alarm, mobile crash barrier. */
export function isExcludedFault(x: { trade?: string | null; category?: string | null; fault_type?: string | null; description?: string | null }) {
  if (/\blift\b/i.test(x.category ?? "")) return "lift";
  // Owner 2026-12-08: skip door access and panic alarm faults too (ISMM category, or fault type).
  const cat = [x.category, x.fault_type].filter(Boolean).join(" ");
  if (/door access/i.test(cat)) return "door access";
  if (/panic alarm/i.test(cat)) return "panic alarm";
  if (/cctv|camera/i.test([x.trade, x.category, x.fault_type, x.description].filter(Boolean).join(" "))) return "CCTV";
  if (isMobileCrashBarrier(x)) return "mobile crash barrier";
  return null;
}

/** Contractor for a new ISMM fault, by type (owner 2026-12-08). Checked in order; trade + category first, then keywords
 * in the description. null = no rule matched (set it by hand). Never changes a contractor someone already set. */
const CONTRACTOR_RULES: [string, RegExp][] = [
  ["X-Terminate", /pest|termite|rodent|\brats?\b|cockroach|mosquito|insect|\bbees?\b|hornet|wasp|\bants?\b/i],
  ["Horticulture", /horticult|\btrees?\b|\bpalms?\b|grass|landscap|shrub/i],
  ["Nationwell", /cleaning|clogged toilet|toilet paper|wet floor/i],
  ["DS", /hydrant|extinguisher|hose ?reel|sprinkler/i], // owner 2026-12-08: these fire items are DS, not Multron
  ["Multron", /\bfire\b|smoke detector|heat detector|fire alarm/i],
  ["ESS", /\bATS\b|traffic light|traffic signal/i],
  ["TC", /barrier|cat ?claw|tyre killer|road blocker/i],
  ["Agappe", /communicat|intercom|pabx|telephone|public announcement/i],
];
/** By ISMM trade only, after the rules above: ACMV, electrical and plumbing -> DS; building -> CBM. */
const TRADE_RULES: [string, RegExp][] = [["DS", /acmv|electric|plumbing|sanitary/i], ["CBM", /^building/i]];
/** Keywords trusted in the description too (when trade/category say nothing). */
const DESC_RULES = new Set(["X-Terminate", "ESS", "TC", "Agappe"]);
export function contractorFor(x: { trade?: string | null; category?: string | null; fault_type?: string | null; description?: string | null }) {
  const main = [x.trade, x.category].filter(Boolean).join(" | ");
  for (const [c, re] of CONTRACTOR_RULES) if (re.test(main)) return c;
  const extra = [x.fault_type, x.description].filter(Boolean).join(" | ");
  if (CONTRACTOR_RULES[0][1].test(extra)) return "X-Terminate"; // pest control wins whatever the trade
  for (const [c, re] of TRADE_RULES) if (re.test(x.trade ?? "")) return c;
  for (const [c, re] of CONTRACTOR_RULES) if (DESC_RULES.has(c) && re.test(extra)) return c;
  return null;
}

export async function untrack(env: Env, f: Fault, actor: string | null, why: string) {
  if (!isLive(f)) return;
  await cancelPending(env.DB, f.id);
  await update(env.DB, "faults", f.id, { closure_status: UNTRACKED, updated_at: nowIso() });
  await event(env.DB, f.id, "USER", "UNTRACKED", `Removed from tracking: ${why}`, actor);
}
export async function retrack(env: Env, f: Fault, actor: string | null) {
  if (f.closure_status !== UNTRACKED) return;
  const now = nowIso();
  await update(env.DB, "faults", f.id, { closure_status: "NOT_READY", updated_at: now });
  await schedule(env.DB, f, f.active_deadline, f.eot_status === "APPROVED" ? "EOT" : "SLA", now);
  await event(env.DB, f.id, "USER", "TRACKED", "Tracked again", actor);
}

const cancelPending = (db: D1Database, faultId: number) =>
  run(db, "UPDATE sla_events SET cancelled=1 WHERE fault_id=? AND processed_at IS NULL AND cancelled=0", faultId);

export const getFault = (db: D1Database, id: number) => one<Fault>(db, "SELECT * FROM faults WHERE id=?", id);

/** 'FID107678', '107678', 'MHA-ICA1-FID14524' or '14524'. */
export async function findFault(db: D1Database, ref: string): Promise<Fault | null> {
  const r = ref.trim().toUpperCase().replace(/\s+/g, "");
  if (r.includes("-")) return one<Fault>(db, "SELECT * FROM faults WHERE site_fault_number=?", r);
  const d = r.replace(/\D/g, "");
  return one<Fault>(db, "SELECT * FROM faults WHERE fault_number=? OR site_fault_number LIKE ? ORDER BY id LIMIT 1", `FID${d}`, `%-FID${d}`);
}

export async function teamOnDuty(db: D1Database, iso: string): Promise<string | null> {
  const s = shiftFor(iso);
  return (await one<{ team: string }>(db, "SELECT team FROM roster WHERE shift_date=? AND shift=?", s.date, s.shift))?.team ?? null;
}

// ---------- ISMM ----------
const FIELDS = ["site_fault_number", "trade", "category", "fault_type", "impact", "description", "reported_by", "location",
  "location_remarks", "end_user_name", "end_user_contact", "priority_raw", "ismm_id"];

export async function ingestIsmmText(env: Env, text: string, source = "ISMM", now = nowIso()) {
  const db = env.DB;
  const created: string[] = [], updated: string[] = [], warnings: string[] = [];
  for (const b of P.parseIsmmBlocks(text)) {
    const fields: Record<string, unknown> = {};
    for (const k of FIELDS) fields[k] = b[k] ?? null;
    fields.ismm_url = b.ismm_url ?? (b.ismm_id ? `${env.ISMM_BASE_URL ?? ""}${b.ismm_id}` : null);
    const existing = await one<Fault>(db, "SELECT * FROM faults WHERE fault_number=?", b.fault_number);
    if (!existing) {
      let createdAt = parseIsmmDate(b.created_date as string | undefined);
      if (!createdAt) { createdAt = now; warnings.push(`${b.fault_number}: created date '${b.created_date ?? ""}' not understood, used the import time`); }
      const [priority, review] = P.classifyPriority(b.priority_raw as string | undefined);
      const key = slaKey(priority, b.priority_raw as string | undefined), deadline = deadlineFor(createdAt, key);
      const s = shiftFor(createdAt);
      const contractor = contractorFor(fields as any);
      const id = await insert(db, "faults", {
        fault_number: b.fault_number, ...fields, contractor, created_at: createdAt, priority, priority_needs_review: review ? 1 : 0,
        original_deadline: deadline, active_deadline: deadline, shift_at_creation: `${s.date} ${s.shift}`,
        team_at_creation: await teamOnDuty(db, createdAt), updated_at: now,
      });
      const f = (await getFault(db, id))!;
      await event(db, id, source, "CREATED", `Fault raised in ISMM (${b.priority_raw || "priority unknown"}). Deadline ${fmtLocal(deadline)}.${contractor ? ` Contractor: ${contractor} (by fault type).` : ""}`, null, null, createdAt);
      await schedule(db, f, deadline, "SLA", now);
      if (review) await notify(db, `${label(f)}: priority '${b.priority_raw ?? ""}' not recognised, treated as URGENT (4 h). Please confirm.`, "WARN", id);
      if (!parseIsmmDate(b.created_date as string | undefined)) await notify(db, `${label(f)}: created date not understood; deadline counted from import time. Please check.`, "WARN", id);
      if (priority === "URGENT") await notify(db, `New ${key} fault ${label(f)} (${f.trade ?? ""}, ${f.location_remarks || f.location || ""}). Due ${fmtLocal(deadline)}${key === "CRITICAL" ? (deadline <= now ? " - ALREADY OVERDUE" : `, ${fmtLeft(minutesBetween(now, deadline))} left`) : ""}.`, "ALERT", id);
      else await notify(db, `New fault ${label(f)}, due ${fmtLocal(deadline)}.`, "INFO", id);
      created.push(b.fault_number);
    } else {
      const changes: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(fields)) if (v !== null && v !== "" && existing[k] !== v) changes[k] = v;
      if (Object.keys(changes).length) {
        await update(db, "faults", existing.id, { ...changes, updated_at: now });
        await event(db, existing.id, source, "ISMM_DETAILS_UPDATED", Object.keys(changes).sort().join(", "));
        updated.push(b.fault_number);
      }
    }
  }
  if (created.length) await relinkPending(env);
  return { created, updated, warnings };
}

export async function setIsmmStatus(env: Env, f: Fault, input: string, actor: string | null, now = nowIso(), closedAt?: string | null,
  opts: { quiet?: boolean; details?: string | null } = {}) {
  const db = env.DB;
  const status = P.normaliseIsmmStatus(input);
  if ((f.ismm_status ?? "") === status) return;
  const changes: Record<string, unknown> = { ismm_status: status, updated_at: now };
  if ((status === "Responded on Site" || status === "RA Conducted" || status === "Work Started") && f.work_status === "NEW") changes.work_status = "IN_PROGRESS";
  await event(db, f.id, opts.details !== undefined ? "USER" : "ISMM", "ISMM_STATUS",
    `ISMM status: ${f.ismm_status || "-"} -> ${status}${opts.details ? `. Details: ${opts.details}` : ""}`, actor);
  if (P.ISMM_CLOSED.has(status) && f.closure_status !== UNTRACKED) {
    const at = closedAt && closedAt < now ? closedAt : now;
    Object.assign(changes, { closure_status: "CLOSED", closed_at: at, work_status: OPEN_WORK.has(f.work_status) ? "COMPLETED" : f.work_status });
    await cancelPending(db, f.id);
    const result = slaStatus({ ...f, closure_status: "CLOSED", closed_at: at } as any, now);
    if (!opts.quiet) await notify(db, `${label(f)} closed in ISMM (${status}) - SLA ${result}.`, result === "MET" ? "INFO" : "WARN", f.id);
  }
  await update(db, "faults", f.id, changes);
}

// ---------- technician updates ----------
export async function applyUpdate(env: Env, f: Fault, text: string, status: string | null, source: string,
  actor: string | null, at: string | null = null) {
  const db = env.DB;
  await event(db, f.id, source, "TECH_UPDATE", text, actor, { status }, at);
  f = (await getFault(db, f.id))!;
  if (!isLive(f) || !status) return;
  const changes: Record<string, unknown> = { updated_at: nowIso() };
  if (status === "EOT_NEEDED" && f.eot_status === "NONE")
    await notify(db, `${label(f)}: technician says EOT is needed. Request it from SMM before ${fmtLocal(f.active_deadline)}.`, "WARN", f.id);
  if (status !== f.work_status) changes.work_status = status;
  if ((status === "COMPLETED" || status === "DONE_NOT_CLOSED") && f.closure_status === "NOT_READY") { // job done: close it in ISMM
    changes.closure_status = "READY";
    await notify(db, `${label(f)} completed by technician. Close it in ISMM with the report text and photos.`, "WARN", f.id);
  }
  await update(db, "faults", f.id, changes);
}

export function closingText(f: Fault): string {
  const r = f.last_report ? JSON.parse(f.last_report) : {};
  const parts: string[] = [];
  const dot = (s: string) => s.trim().replace(/\.+$/, "");
  if (r.description) parts.push(`Fault: ${dot(r.description)}.`);
  if (r.action_taken) parts.push(`Action taken: ${dot(r.action_taken)}.`);
  if (r.location) parts.push(`Location: ${dot(r.location)}.`);
  if (r.completion_date) parts.push(`Completed on ${r.completion_date}.`);
  return parts.join(" ") || f.description || "";
}

type Msg = Record<string, any> & { id: number };

async function applyMessage(env: Env, msg: Msg, skip: Set<number> = new Set()) {
  const db = env.DB;
  const text: string = msg.text, sender: string | null = msg.sender, source: string = msg.source;
  const reports = P.parseTechReports(text);
  const reasons: string[] = [], unknown: string[] = [];
  const faults: Fault[] = [];
  let detected: string | null = null;
  if (reports.length) {
    for (const r of reports) {
      if (!r.ref) { reasons.push(`report without a valid FID number ('${r.fid_raw}')`); continue; }
      const f = await findFault(db, r.ref);
      if (!f) { unknown.push(r.ref); continue; }
      faults.push(f);
      if (skip.has(f.id)) continue;
      if (r.status_note) reasons.push(`${label(f)}: ${r.status_note}`);
      const done = parseFormDate(r.completion_date);
      if (r.completion_date && !done) reasons.push(`${label(f)}: completion date '${r.completion_date}' not understood`);
      else if (done && done < localDate(f.created_at)) reasons.push(`${label(f)}: completion date ${r.completion_date} is before the fault was raised`);
      const lastReport = { location: r.location, completion_date: r.completion_date, trade: r.trade, description: r.description, action_taken: r.action_taken, remark: r.remark };
      await update(db, "faults", f.id, { last_report: JSON.stringify(lastReport) });
      await applyUpdate(env, f, `Report: ${r.description || "-"} | Action: ${r.action_taken || "-"} | Remark: ${r.remark || "-"}`, r.status, source, sender, msg.sent_at);
    }
    detected = [...new Set(reports.map((r) => r.status).filter(Boolean))].sort().join(",") || null;
  } else {
    const refs = P.extractFaultRefs(text);
    const [status, conf] = P.detectStatus(text);
    detected = status;
    for (const r of refs) {
      const f = await findFault(db, r.site ?? r.digits);
      if (f) faults.push(f); else unknown.push(r.site ?? `FID${r.digits}`);
    }
    if (!refs.length) reasons.push("no fault number found");
    if (faults.length > 1 && status) reasons.push("several faults in one free-text message: status applied to all, please check");
    if (faults.length && conf === "none") reasons.push("status not clear");
    for (const f of faults) if (!skip.has(f.id)) await applyUpdate(env, f, text, conf !== "none" ? status : null, source, sender, msg.sent_at);
  }
  if (unknown.length) reasons.push(`fault not in the tracker yet: ${unknown.join(", ")} (will link when imported)`);
  const media = await all(db, "SELECT * FROM media WHERE message_id=?", msg.id);
  if (media.length) {
    if (faults.length === 1 && !skip.has(faults[0].id)) {
      await run(db, "UPDATE media SET fault_id=? WHERE message_id=? AND fault_id IS NULL", faults[0].id, msg.id);
      await event(db, faults[0].id, source, "MEDIA", `${media.length} file(s) received: ${media.map((m) => m.filename).join(", ")}`, sender);
    } else if (faults.length > 1) reasons.push("photos sent with several faults: assign them on the review list");
  }
  for (const f0 of faults) {
    const f = (await getFault(db, f0.id))!;
    if (f.work_status === "COMPLETED" && !(await one(db, "SELECT id FROM media WHERE fault_id=? LIMIT 1", f.id)))
      reasons.push(`${label(f)}: completed but no photos received yet`);
  }
  await update(db, "inbound_messages", msg.id, {
    reports: reports.length ? JSON.stringify(reports) : null, detected_status: detected,
    matched_fault_ids: JSON.stringify([...new Set(faults.map((f) => f.id))].sort((a, b) => a - b)),
    unmatched_refs: unknown.length ? JSON.stringify(unknown) : null,
    needs_review: reasons.length ? 1 : 0, review_reason: reasons.join("; ") || null,
  });
}

export async function saveMedia(env: Env, file: File, ids: { message_id?: number; fault_id?: number }) {
  const max = Number(env.MAX_UPLOAD_MB ?? "100") * 1024 * 1024;
  if (file.size > max) throw new Error(`${file.name} is larger than ${env.MAX_UPLOAD_MB} MB`);
  const ext = (file.name.match(/\.[A-Za-z0-9]{1,6}$/)?.[0] ?? "").toLowerCase();
  const key = `media/${crypto.randomUUID()}${ext}`;
  await env.MEDIA.put(key, file.stream(), { httpMetadata: { contentType: file.type || "application/octet-stream" } });
  const ct = (file.type || "").toLowerCase();
  const kind = ct.startsWith("image/") || [".jpg", ".jpeg", ".png", ".heic", ".webp"].includes(ext) ? "PHOTO"
    : ct.startsWith("video/") || [".mov", ".mp4", ".3gp", ".m4v"].includes(ext) ? "VIDEO" : "FILE";
  return insert(env.DB, "media", { ...ids, filename: file.name || key, r2_key: key, content_type: file.type || null, size: file.size, kind, uploaded_at: nowIso() });
}

export async function ingestMessage(env: Env, text: string, sender: string | null, source = "PASTE", files: File[] = [],
  providerId: string | null = null, sentAt: string | null = null) {
  const db = env.DB;
  if (providerId) {
    const dup = await one<Msg>(db, "SELECT * FROM inbound_messages WHERE provider_id=?", providerId);
    if (dup) return dup;
  }
  if (P.parseIsmmBlocks(text).length) await ingestIsmmText(env, text, "ISMM"); // ISMM text sent here by mistake
  const id = await insert(db, "inbound_messages", { provider_id: providerId, received_at: nowIso(), sent_at: sentAt, source, sender, text: text ?? "" });
  for (const f of files) await saveMedia(env, f, { message_id: id });
  await applyMessage(env, (await one<Msg>(db, "SELECT * FROM inbound_messages WHERE id=?", id))!);
  return (await one<Msg>(db, "SELECT * FROM inbound_messages WHERE id=?", id))!;
}

export async function relinkPending(env: Env) {
  for (const msg of await all<Msg>(env.DB, "SELECT * FROM inbound_messages WHERE unmatched_refs IS NOT NULL")) {
    const refs: string[] = JSON.parse(msg.unmatched_refs);
    let found = false;
    for (const r of refs) if (await findFault(env.DB, r)) found = true;
    if (found) await applyMessage(env, msg, new Set(JSON.parse(msg.matched_fault_ids ?? "[]")));
  }
}

// ---------- EOT ----------
const withDetails = (text: string, details?: string | null) => (details ? `${text}. Details: ${details}` : text);

/** Make `until` the fault's deadline (reminders rescheduled when the fault is tracked). */
async function setDeadline(db: D1Database, f: Fault, until: string, eotStatus: string, now: string) {
  await update(db, "faults", f.id, { eot_status: eotStatus, active_deadline: until, updated_at: now });
  await cancelPending(db, f.id);
  if (isLive(f)) await schedule(db, { ...f, active_deadline: until }, until, eotStatus === "APPROVED" ? "EOT" : "SLA", now);
}

/** Record an EOT request; with approvedUntil it is recorded as already approved by SMM. */
export async function requestEot(env: Env, f: Fault, until: string | null, reason: string | null, actor: string | null,
  approvedUntil: string | null = null, details: string | null = null) {
  const now = nowIso();
  const id = await insert(env.DB, "eot_requests", { fault_id: f.id, requested_at: now, requested_until: until ?? approvedUntil, reason, details });
  if (approvedUntil) { await decideEot(env, id, true, approvedUntil, actor, now, details); return id; }
  await update(env.DB, "faults", f.id, { eot_status: "REQUESTED", updated_at: now });
  await event(env.DB, f.id, "USER", "EOT_REQUESTED", withDetails(until ? `EOT requested from SMM until ${fmtLocal(until)}` : "EOT requested", reason), actor, { reason });
  return id; // the original deadline stays active until SMM approves
}

export async function decideEot(env: Env, eotId: number, approved: boolean, approvedUntil: string | null, actor: string | null, now = nowIso(),
  details: string | null = null) {
  const db = env.DB;
  const eot = await one(db, "SELECT * FROM eot_requests WHERE id=?", eotId);
  if (!eot) throw new Error("EOT not found");
  const f = (await getFault(db, eot.fault_id))!;
  const det = details ?? eot.details ?? null;
  if (approved) {
    const until = approvedUntil ?? eot.requested_until;
    if (!until) throw new Error("Enter the new deadline approved by SMM.");
    await update(db, "eot_requests", eotId, { status: "APPROVED", decided_at: now, decided_by: actor, approved_until: until, details: det });
    await setDeadline(db, f, until, "APPROVED", now);
    await event(db, f.id, "USER", "EOT_APPROVED", withDetails(`EOT approved by SMM. Deadline ${fmtLocal(f.active_deadline)} -> ${fmtLocal(until)}`, det), actor);
    if (isLive(f)) await notify(db, `${label(f)}: EOT approved, new deadline ${fmtLocal(until)}.`, "INFO", f.id);
  } else {
    await update(db, "eot_requests", eotId, { status: "REJECTED", decided_at: now, decided_by: actor, details: det });
    const stillApproved = await one(db, "SELECT id FROM eot_requests WHERE fault_id=? AND id<>? AND status='APPROVED' LIMIT 1", f.id, eotId);
    await update(db, "faults", f.id, { eot_status: stillApproved ? "APPROVED" : "REJECTED", updated_at: now });
    await event(db, f.id, "USER", "EOT_REJECTED", withDetails(`EOT rejected by SMM; deadline stays ${fmtLocal(f.active_deadline)}`, det), actor);
    if (isLive(f)) await notify(db, `${label(f)}: EOT REJECTED. Deadline stays ${fmtLocal(f.active_deadline)}.`, "ALERT", f.id);
  }
  return f.id;
}

/** Change the date of an approved EOT (e.g. SMM extended it again, or it was entered wrong). */
export async function changeEot(env: Env, eotId: number, until: string | null, details: string | null, actor: string | null) {
  const db = env.DB, now = nowIso();
  const eot = await one(db, "SELECT * FROM eot_requests WHERE id=?", eotId);
  if (!eot) throw new Error("EOT not found");
  if (eot.status !== "APPROVED") throw new Error("Only an approved EOT can have its date changed.");
  if (!until) throw new Error("Enter the new EOT date.");
  const f = (await getFault(db, eot.fault_id))!;
  await update(db, "eot_requests", eotId, { approved_until: until, details: details ?? eot.details, decided_at: now, decided_by: actor });
  await setDeadline(db, f, until, "APPROVED", now);
  await event(db, f.id, "USER", "EOT_CHANGED", withDetails(`EOT date changed ${fmtLocal(eot.approved_until)} -> ${fmtLocal(until)}`, details), actor);
  if (isLive(f)) await notify(db, `${label(f)}: EOT changed, new deadline ${fmtLocal(until)}.`, "INFO", f.id);
  return f.id;
}

/** Cancel an EOT entered by mistake: the deadline goes back to the previous approved EOT, or the original SLA deadline. */
export async function cancelEot(env: Env, eotId: number, details: string | null, actor: string | null) {
  const db = env.DB, now = nowIso();
  const eot = await one(db, "SELECT * FROM eot_requests WHERE id=?", eotId);
  if (!eot) throw new Error("EOT not found");
  if (eot.status === "CANCELLED") return eot.fault_id;
  const f = (await getFault(db, eot.fault_id))!;
  await update(db, "eot_requests", eotId, { status: "CANCELLED", decided_at: now, decided_by: actor, details: details ?? eot.details });
  const prev = await one(db, "SELECT * FROM eot_requests WHERE fault_id=? AND id<>? AND status='APPROVED' ORDER BY id DESC LIMIT 1", f.id, eotId);
  const pending = await one(db, "SELECT id FROM eot_requests WHERE fault_id=? AND id<>? AND status='REQUESTED' LIMIT 1", f.id, eotId);
  const until = prev?.approved_until ?? f.original_deadline;
  await setDeadline(db, f, until, prev ? "APPROVED" : pending ? "REQUESTED" : "NONE", now);
  await event(db, f.id, "USER", "EOT_CANCELLED", withDetails(`EOT cancelled. Deadline ${fmtLocal(f.active_deadline)} -> ${fmtLocal(until)}`, details), actor);
  return f.id;
}

// ---------- reminder worker (cron, every minute) ----------
export async function processDueEvents(env: Env, now = nowIso()) {
  const db = env.DB;
  const due = await all(db, "SELECT * FROM sla_events WHERE processed_at IS NULL AND cancelled=0 AND scheduled_at<=? ORDER BY scheduled_at", now);
  const newest = new Map<number, number>();
  for (const e of due) newest.set(e.fault_id, e.id); // after downtime, send only the newest per fault
  for (const ev of due) {
    await run(db, "UPDATE sla_events SET processed_at=? WHERE id=?", now, ev.id);
    const f = (await getFault(db, ev.fault_id))!;
    if (!isLive(f) || newest.get(f.id) !== ev.id) continue;
    const urgent = ev.deadline_kind !== "EOT" && f.priority === "URGENT"; // owner 2026-12-21: urgent FIDs without an approved EOT, hourly + 30 min
    if (urgent && (ev.kind !== "REMINDER" || f.eot_status === "APPROVED")) continue;
    const what = ev.deadline_kind === "EOT" ? "EOT deadline" : `${f.priority} deadline`;
    const dueAt = fmtLocal(f.active_deadline);
    if (ev.kind === "REMINDER") {
      const left = fmtLeft(minutesBetween(now, f.active_deadline));
      let msg: string;
      if (urgent) {
        const eot = f.eot_status === "REQUESTED" ? "EOT requested, NOT approved yet" : "NO EOT yet";
        msg = `${slaKey(f.priority, f.priority_raw)} ${label(f)}: ${left} left (due ${dueAt}), ${eot}. ` + (f.closure_status === "READY" ? "Job done - CLOSE IT IN ISMM now."
          : `Work status: ${f.work_status}. ${ev.minutes_before <= 30 ? "LAST REMINDER - close it or get the EOT approved now." : "Close it or get an EOT."}`);
        await notify(db, msg, "ALERT", f.id, "REMINDER");
        continue;
      }
      if (f.closure_status === "READY") msg = `${label(f)}: ${left} left on ${what} (${dueAt}). Job done - CLOSE IT IN ISMM now.`;
      else if (f.work_status === "NEW") msg = `${label(f)}: ${left} left on ${what} (${dueAt}) and NO technician update yet.${f.eot_status === "NONE" ? " Consider requesting EOT." : ""}`;
      else msg = `${label(f)}: ${left} left on ${what} (${dueAt}). Work status: ${f.work_status}.`;
      await notify(db, msg, ev.minutes_before <= 360 ? "ALERT" : "WARN", f.id, "REMINDER");
    } else {
      await notify(db, `OVERDUE ${label(f)}: ${what} passed ${dueAt} (${fmtLeft(minutesBetween(f.active_deadline, now))} ago). Work: ${f.work_status}, EOT: ${f.eot_status}.`, "ALERT", f.id, "OVERDUE");
    }
  }
  return due.length;
}

/** Owner 2026-12-20: new reminder times. Once, re-plans the reminders still to come for every open FID (overdue ones keep
 * their one OVERDUE alert already sent; they appear in the 12-hourly summary). */
export const REMINDER_PLAN = "2026-12-21"; // urgent FIDs without an approved EOT: 3 h, 2 h, 1 h, 30 min before (2026-12-20b: normal from 1 day, EOT from 2 days)
export async function replanReminders(env: Env, now = nowIso()) {
  const db = env.DB;
  if ((await one<{ value: string }>(db, "SELECT value FROM settings WHERE key='reminder_plan'"))?.value === REMINDER_PLAN) return 0;
  await putSettingDb(env, "reminder_plan", REMINDER_PLAN); // first, so two cron runs never both re-plan
  await run(db, "UPDATE sla_events SET cancelled=1 WHERE processed_at IS NULL AND cancelled=0");
  let n = 0;
  for (const f of await all(db, `SELECT * FROM faults WHERE ${LIVE_SQL}`)) {
    const kind = f.eot_status === "APPROVED" ? "EOT" : "SLA";
    for (const e of planEvents(f.active_deadline, kind === "EOT" ? "EOT" : slaKey(f.priority, f.priority_raw), now)) {
      if (e.kind === "OVERDUE" && f.active_deadline <= now) continue;
      await insert(db, "sla_events", { fault_id: f.id, deadline_kind: kind, ...e }); n++;
    }
  }
  return n;
}
export { REMINDER_OFFSETS };

export async function putSettingDb(env: Env, key: string, value: string) {
  await env.DB.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(key, value).run();
}
