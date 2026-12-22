// End-of-shift report from the technicians (owner 2026-12-08): read it, check every FID against ISMM (read-only, via the
// ISMM index) and the tracker, save the latest notes, and list every mismatch with details.
import { all, insert, one, run } from "./db";
import * as S from "./services";
import { ismmStage, trackIsmmFault } from "./ismmSync";
import { statusLabel } from "./ismmIndex";
import { fmtLocal, nowIso, shiftFor } from "./time";

export type EotNote = { kind: "requested" | "needed" | "none" | "expired"; text: string } | null;
export type Item = { n: string; list: "completed" | "followup" | "contractor"; section: string; contractor: string | null;
  trade: string | null; note: string; eot: EotNote; line: string };
export type Parsed = { shift_date: string | null; shift: "DAY" | "NIGHT" | null; items: Item[]; notes: string[]; others: string[]; unread: string[] };

/** Contractor names as the team writes them -> the tracker's names. */
const ALIASES: [RegExp, string][] = [
  [/^ds$/i, "DS"], [/^cbm$/i, "CBM"], [/^tc$/i, "TC"], [/^multron$/i, "Multron"], [/^x[-\s]?terminate$/i, "X-Terminate"],
  [/^(nw|nationwell)$/i, "Nationwell"], [/^(horti|horticulture|bnl|bnl\s*\(horti\))$/i, "Horticulture"],
  [/^(ats|att|ess|ess\s*\((ats|att)\))$/i, "ESS"], [/^agappe$/i, "Agappe"],
];
export const contractorName = (s: string | null | undefined) => {
  const t = (s ?? "").trim();
  if (!t) return null;
  for (const [re, name] of ALIASES) if (re.test(t)) return name;
  return t;
};
const CON_TOKEN = /^(DS|CBM|TC|Multron|X[-\s]?Terminate|NW|Nationwell|Horti(?:culture)?|BNL|ATS|ATT|ESS|Agappe)\b/i;
const TRADE = /\(\s*(Building|ACMV|M\s*&\s*E|P\s*&\s*S|Fire|Electrical|Plumbing|Mechanical|Horti\w*|Cleaning|Comms?|Communications?)\s*\)/i;

function eotOf(t: string): EotNote {
  if (/eot\s+expired/i.test(t)) return { kind: "expired", text: "EOT expired" };
  if (/\bno\s+eot\b/i.test(t)) return { kind: "none", text: "No EOT" };
  const m = t.match(/eot\s+request(?:ed)?\s*(?:till\s*)?[^)]*/i);
  if (m && /\d/.test(m[0])) return { kind: "requested", text: m[0].trim() };
  if (/need\s+eot|request\s+for\s+eot|eot\s+request/i.test(t)) return { kind: "needed", text: "EOT needed" };
  return null;
}
/** "(Building) - (EOT Requested 11th September 2026)" -> "EOT Requested 11th September 2026" */
function cleanNote(t: string) {
  return t.replace(TRADE, " ").replace(/[()]/g, " ").replace(/\s*\*\s*/g, " ").replace(/^[\s\-–:,.]+/, "")
    .replace(/\s+-\s+/g, " · ").replace(/\s+\./g, ".").replace(/\s{2,}/g, " ").replace(/^[\s·\-]+|[\s·\-]+$/g, "").trim();
}

export function parseShiftReport(text: string): Parsed {
  const out: Parsed = { shift_date: null, shift: null, items: [], notes: [], others: [], unread: [] };
  let list: Item["list"] | "others" | null = null, section = "";
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\*\*/g, "").trim();
    if (!line) continue;
    const h = line.match(/(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})\s*(AM|PM|DAY|NIGHT)?\s*shift/i);
    if (h && !out.shift_date) {
      const y = h[3].length === 2 ? `20${h[3]}` : h[3];
      out.shift_date = `${y}-${h[2].padStart(2, "0")}-${h[1].padStart(2, "0")}`;
      out.shift = h[4] ? (/^(PM|NIGHT)$/i.test(h[4]) ? "NIGHT" : "DAY") : null;
      continue;
    }
    const sec = line.match(/^([A-Za-z][A-Za-z &()\-]{0,30}?)\s*:\s*(.*)$/);
    if (sec && !/^\d/.test(sec[1])) {
      const name = sec[1].trim();
      if (/^completed\s*fids?$/i.test(name)) { list = "completed"; section = "Completed"; continue; }
      if (/^follow\s*-?\s*up\s*fids?$/i.test(name)) { list = "followup"; section = "Follow-up"; continue; }
      if (/^others?$/i.test(name)) { list = "others"; section = "Others"; continue; }
      const con = contractorName(name.replace(/\s*\(.*\)\s*$/, "")) ?? name;
      const known = ALIASES.some(([re]) => re.test(name) || re.test(name.replace(/\s*\(.*\)\s*$/, "")));
      if (known) { list = "contractor"; section = con; continue; }
    }
    const it = line.match(/^(?:[-•]\s*)?(?:MHA-ICA1-)?(?:FID\s*)?(\d{4,6})\b\s*(.*)$/i);
    if (it && list && list !== "others") {
      let rest = it[2].trim();
      const c = rest.match(CON_TOKEN);
      const contractor = c ? contractorName(c[1]) : list === "contractor" ? section : null;
      if (c) rest = rest.slice(c[0].length);
      const trade = rest.match(TRADE)?.[1]?.replace(/\s+/g, "") ?? null;
      out.items.push({ n: String(Number(it[1])), list, section, contractor, trade, note: cleanNote(rest), eot: eotOf(rest), line });
      continue;
    }
    if (list === "others") { out.others.push(line.replace(/^\d+[.)]\s*/, "")); continue; }
    if (/^[*!]|must|note/i.test(raw.trim()) || !list) { out.notes.push(line); continue; }
    out.unread.push(line);
  }
  return out;
}

// ---------- check ----------
export type Issue = { fid: string; level: "error" | "warn" | "info"; kind: string; title: string; detail: string; fix: string; fault_id?: number;
  action?: { type: "contractor"; fault_id: number; value: string } | { type: "track"; fault_id: number } | { type: "track_ismm"; ismm_id: number } };
export type Row = { fid: string; lists: string[]; contractor: string | null; tracker_contractor: string | null; ismm: string; trade: string | null;
  fault_id: number | null; ok: boolean };

const DONE_CODES = new Set(["Work Completed"]);
const tradeOk = (rep: string | null, ismm: string | null) => {
  if (!rep || !ismm) return true;
  const r = rep.toUpperCase(), t = ismm.toLowerCase();
  if (r === "BUILDING") return /building/.test(t);
  if (r === "ACMV") return /acmv/.test(t);
  if (r === "FIRE") return /fire/.test(t);
  if (r === "P&S" || r === "PLUMBING") return /plumb|sanit/.test(t);
  if (r === "M&E") return !/building|cleaning|horti/.test(t); // M&E = any mechanical / electrical trade
  if (r === "ELECTRICAL") return /electric/.test(t);
  return true;
};

export async function checkShiftReport(env: S.Env, p: Parsed) {
  const db = env.DB, now = nowIso();
  const nums = [...new Set(p.items.map((i) => i.n))];
  const site = (n: string) => `%-FID${n}`;
  const idx = new Map<string, any>(), trk = new Map<string, any>();
  for (let i = 0; i < nums.length; i += 40) {
    const part = nums.slice(i, i + 40), likes = part.map(() => "site_fault_number LIKE ?").join(" OR ");
    for (const r of await all<any>(db, `SELECT * FROM ismm_faults WHERE ${likes}`, ...part.map(site))) idx.set(String(Number(r.site_fault_number.split("FID").pop())), r);
    for (const r of await all<any>(db, `SELECT * FROM faults WHERE ${likes}`, ...part.map(site))) trk.set(String(Number(r.site_fault_number.split("FID").pop())), r);
  }
  const issues: Issue[] = [], rows: Row[] = [];
  const add = (x: Issue) => issues.push(x);
  const byN = new Map<string, Item[]>();
  for (const it of p.items) byN.set(it.n, [...(byN.get(it.n) ?? []), it]);

  for (const [n, its] of byN) {
    const ix = idx.get(n), f = trk.get(n), fid = `FID${n}`;
    const stage = ix ? ismmStage(ix.status_code, ix.cancel_flag) : f?.ismm_status ?? null;
    const ismmText = ix ? statusLabel(ix.status_code, ix.cancel_flag) : f?.ismm_status || "?";
    const before = issues.length;
    const inCompleted = its.some((i) => i.list === "completed"), inOpen = its.some((i) => i.list !== "completed");
    const where = (l: Item["list"]) => [...new Set(its.filter((i) => i.list === l).map((i) => i.section))].join(" / ");
    const doneAt = ix?.work_completed_at ? ` on ${fmtLocal(ix.work_completed_at)}` : "";
    if (!ix && !f) {
      const near = await nearMatch(env, n);
      add({ fid, level: "error", kind: "not_found", title: "Wrong FID number", detail: near ? `Not in ISMM. Probably ${near}.` : "Not in ISMM.",
        fix: "Correct the number in the report." });
    } else {
      if (inCompleted && inOpen) add({ fid, level: "error", kind: "both", title: "In two lists", detail: `In Completed and in ${its.filter((i) => i.list !== "completed").map((i) => i.section).join(", ")}.`,
        fix: "Keep it in one list only." });
      if (inCompleted && !DONE_CODES.has(stage ?? "")) add({ fid, level: "error", kind: "not_completed",
        title: stage === "Cancelled" ? "Cancelled in ISMM" : "Not completed in ISMM", detail: `In report: Completed · ISMM: ${ismmText}.`,
        fix: stage === "Cancelled" ? "Remove it from Completed." : "Complete it in ISMM, or move it to Follow-up." });
      if (!inCompleted && inOpen && (stage === "Work Completed" || stage === "Cancelled")) add({ fid, level: "error", kind: "already_done",
        title: stage === "Cancelled" ? "Cancelled in ISMM" : "Already completed in ISMM",
        detail: `In report: ${where("followup") || `${where("contractor")} list`} · ISMM: ${stage === "Cancelled" ? "Cancelled" : `Work Completed${doneAt}`}.`,
        fix: stage === "Cancelled" ? "Remove it from the report." : "Move it to Completed, or remove it from the report." });
      // contractor
      // CBM faults are often passed to another contractor (DS, TC, Agappe, ESS…) (owner 2026-12-11): a CBM FID written under
      // another contractor, or CBM next to another one, is a handover, not a mistake. The other contractor is the one doing it now.
      const isCbm = (c: string | null | undefined) => String(c ?? "").trim().toUpperCase() === "CBM";
      const cons = [...new Set(its.map((i) => i.contractor).filter(Boolean))] as string[];
      const others = cons.filter((c) => !isCbm(c));
      if (others.length > 1) add({ fid, level: "warn", kind: "contractor_conflict", title: "Two contractors", detail: `Report gives ${cons.join(" and ")}.`, fix: "Use one contractor." });
      const rc = others[0] ?? cons[0] ?? null, tc = f?.contractor ?? null;
      const handover = cons.some(isCbm) && others.length === 1 ? others[0] : null;
      if (f && rc && tc && rc.toUpperCase() !== String(tc).toUpperCase()) {
        if (isCbm(tc) || isCbm(rc)) add({ fid, level: "info", kind: "handover", title: "Passed from CBM",
          detail: isCbm(tc) ? `CBM fault, now with ${rc} (report) · Tracker: CBM.` : `Report lists it under CBM · Tracker: ${tc} (passed from CBM).`, fix: "",
          ...(isCbm(tc) ? { action: { type: "contractor" as const, fault_id: f.id, value: rc } } : {}) });
        else add({ fid, level: "warn", kind: "contractor", title: "Contractor differs",
          detail: `Report: ${rc} · Tracker: ${tc}.`, fix: "Correct the report, or update the tracker.", action: { type: "contractor", fault_id: f.id, value: rc } });
      } else if (handover && !f) add({ fid, level: "info", kind: "handover", title: "Passed from CBM", detail: `CBM fault, now with ${handover}.`, fix: "" });
      if (f && rc && !tc) add({ fid, level: "info", kind: "contractor_missing", title: "No contractor in tracker", detail: `Report: ${rc}.`, fix: "",
        action: { type: "contractor", fault_id: f.id, value: rc } });
      // trade
      const rt = its.map((i) => i.trade).find(Boolean) ?? null, it = ix?.trade ?? f?.trade ?? null;
      if (!tradeOk(rt, it)) add({ fid, level: "warn", kind: "trade", title: "Trade differs", detail: `Report: ${rt} · ISMM: ${it}${ix?.category ? ` (${ix.category})` : ""}.`,
        fix: "Correct the trade in the report." });
      // listed twice in the same list (EOT is not checked: owner 2026-12-08)
      for (const lst of ["followup", "contractor"] as const) {
        const same = its.filter((i) => i.list === lst);
        const notes = [...new Set(same.map((i) => i.note).filter(Boolean))];
        if (same.length > 1) add({ fid, level: "warn", kind: "duplicate", title: "Listed twice", detail: `${same.length} times in ${where(lst)}${notes.length > 1 ? `, with different notes: "${notes.join('" and "')}"` : ""}.`,
          fix: "Keep one line." });
      }
      // not tracked
      if (inOpen && stage !== "Work Completed" && stage !== "Cancelled") {
        if (f && !S.isLive(f) && f.closure_status === S.UNTRACKED) add({ fid, level: "info", kind: "untracked", title: "Not tracked", detail: "You stopped tracking it in the tracker.", fix: "",
          action: { type: "track", fault_id: f.id } });
        if (!f && ix) add({ fid, level: "info", kind: "not_tracked", title: "Not in the tracker", detail: `Open in ISMM (${ismmText}).`, fix: "",
          action: { type: "track_ismm", ismm_id: Number(String(ix.fault_number).replace(/\D/g, "")) } });
      }
    }
    rows.push({ fid, lists: [...new Set(its.map((i) => i.section))], contractor: its.map((i) => i.contractor).find(Boolean) ?? null,
      tracker_contractor: f?.contractor ?? null, ismm: ismmText, trade: ix?.trade ?? f?.trade ?? null, fault_id: f?.id ?? null, ok: issues.slice(before).every((i) => i.level === "info") });
  }
  // open in the tracker but missing from the report
  const live = await all<any>(db, `SELECT id, site_fault_number, fault_number, contractor, created_at FROM faults WHERE ${S.LIVE_SQL} ORDER BY created_at`);
  for (const f of live) {
    const n = String(Number(String(f.site_fault_number || f.fault_number).split("FID").pop()));
    if (!byN.has(n)) add({ fid: `FID${n}`, level: "warn", kind: "missing", title: "Missing from report", detail: `Open in the tracker${f.contractor ? ` (${f.contractor})` : ""}, raised ${fmtLocal(f.created_at)}.`,
      fix: "Add it to the report.", fault_id: f.id });
  }
  const order = { error: 0, warn: 1, info: 2 };
  issues.sort((a, b) => order[a.level] - order[b.level]);
  const lists = (l: Item["list"]) => new Set(p.items.filter((i) => i.list === l).map((i) => i.n)).size;
  const ix0 = await one<{ s: string }>(db, "SELECT MAX(seen_at) s FROM ismm_faults");
  return { at: now, ismm_as_of: ix0?.s ?? null, issues, rows,
    counts: { completed: lists("completed"), followup: lists("followup"), contractor: lists("contractor"), fids: byN.size,
      errors: issues.filter((i) => i.level === "error").length, warnings: issues.filter((i) => i.level === "warn").length } };
}

/** A typo like 14627 for 14527: an ISMM site FID one digit away, raised in the last 30 days. */
export async function nearMatch(env: S.Env, n: string) {
  const since = new Date(Date.now() - 30 * 86400e3).toISOString();
  const rows = await all<any>(env.DB, "SELECT site_fault_number, status_code, cancel_flag, created_at FROM ismm_faults WHERE created_at >= ? AND length(site_fault_number) = ?",
    since, `MHA-ICA1-FID${n}`.length);
  const hits = rows.filter((r) => { const m = String(r.site_fault_number).split("FID").pop()!; let d = 0; for (let i = 0; i < m.length; i++) if (m[i] !== n[i]) d++; return d === 1; });
  const num = (r: any) => Number(String(r.site_fault_number).split("FID").pop());
  hits.sort((a, b) => Math.abs(num(a) - Number(n)) - Math.abs(num(b) - Number(n))); // closest number first (14627 -> 14527)
  return hits.slice(0, 1).map((r) => `FID${String(r.site_fault_number).split("FID").pop()} (raised ${fmtLocal(r.created_at)}, ${statusLabel(r.status_code, r.cancel_flag)})`)[0] ?? null;
}

/** Save each FID's latest note from the report on the tracked fault (only when it changed; an empty note keeps the old one). */
export async function applyNotes(env: S.Env, p: Parsed, tag: string, actor: string | null) {
  const byN = new Map<string, string[]>();
  for (const it of p.items) if (it.list !== "completed" && it.note) byN.set(it.n, [...new Set([...(byN.get(it.n) ?? []), it.note])]);
  const changed: string[] = [];
  for (const [n, notes] of byN) {
    const f = await one<any>(env.DB, `SELECT id, handover_note FROM faults WHERE site_fault_number LIKE ? AND ${S.LIVE_SQL}`, `%-FID${n}`);
    const note = notes.join("; ").slice(0, 400);
    if (!f || (f.handover_note ?? "") === note) continue;
    await run(env.DB, "UPDATE faults SET handover_note=?, handover_at=?, updated_at=? WHERE id=?", note, nowIso(), nowIso(), f.id);
    await S.event(env.DB, f.id, "SHIFT_REPORT", "HANDOVER_NOTE", `${tag}: ${note}`, actor);
    changed.push(`FID${n}`);
  }
  return changed;
}

export const reportTag = (p: Parsed, at: string) => {
  const s = p.shift_date ? { date: p.shift_date, shift: p.shift } : shiftFor(at);
  const [y, m, d] = String(s.date).split("-");
  return `Shift tech report ${d}/${m}/${y} ${s.shift === "NIGHT" ? "PM" : s.shift === "DAY" ? "AM" : ""}`.trim();
};

export async function saveReport(env: S.Env, text: string, by: string | null) {
  const at = nowIso(), p = parseShiftReport(text);
  const notes = await applyNotes(env, p, reportTag(p, at), by);
  const checked = await checkShiftReport(env, p);
  const id = await insert(env.DB, "shift_reports", { shift_date: p.shift_date, shift: p.shift, submitted_at: at, submitted_by: by, text,
    parsed: JSON.stringify(p), checked: JSON.stringify({ ...checked, notes_updated: notes }), checked_at: checked.at, deep_pending: 0 });
  return { id, parsed: p, checked: { ...checked, notes_updated: notes } };
}

/** Re-run the check for reports waiting on the older-FID ISMM refresh (called by the cron once the queue is done). */
export async function recheckPending(env: S.Env) {
  const reps = await all<any>(env.DB, "SELECT id, parsed, checked FROM shift_reports WHERE deep_pending=1");
  for (const r of reps) {
    const p: Parsed = JSON.parse(r.parsed), old = JSON.parse(r.checked ?? "{}");
    const c = await checkShiftReport(env, p);
    await run(env.DB, "UPDATE shift_reports SET checked=?, checked_at=?, deep_pending=0 WHERE id=?",
      JSON.stringify({ ...c, notes_updated: old.notes_updated ?? [], deep_done: true }), c.at, r.id);
    const before = (old.counts?.errors ?? 0) + (old.counts?.warnings ?? 0), after = c.counts.errors + c.counts.warnings;
    if (after !== before) await S.notify(env.DB, `${reportTag(p, c.at)}: full ISMM check done, ${after} problem${after === 1 ? "" : "s"} (was ${before}). Open the report to see them.`, after ? "WARN" : "INFO", null);
  }
  return reps.length;
}

// ---------- adjust tracking to the newest report (owner 2026-12-22) ----------
// "Track only the new reported fids list and don't track others": open tracker FIDs the report does not mention are taken off,
// FIDs in its open lists that are not tracked are put on. A FID raised after the report was submitted could not be in it, so it stays.
type AdjFault = { id: number; site_fault_number: string | null; fault_number: string; contractor: string | null; priority: string; location: string | null;
  description: string | null; created_at: string; active_deadline: string; closure_status: string; eot_status: string; ismm_status: string | null };
type AdjIndex = { fault_number: string; site_fault_number: string; status_code: string | null; cancel_flag: string | null; location: string | null; description: string | null };
export type AdjRow = { n: string; fid: string; id: number | null; ismm_id: number | null; contractor: string | null; urgent: boolean; what: string; raised: string | null; deadline: string | null };
export type AdjPlan = { stop: AdjRow[]; start: AdjRow[]; newer: AdjRow[]; keep: number; finished: string[]; unknown: string[] };
const siteNum = (s: string) => String(Number(s.split("FID").pop()));

export function planTracking(items: Item[], faults: AdjFault[], index: AdjIndex[], submittedAt: string): AdjPlan {
  const out: AdjPlan = { stop: [], start: [], newer: [], keep: 0, finished: [], unknown: [] };
  const inReport = new Set(items.map((i) => i.n));
  const row = (n: string, f: AdjFault | undefined, x: AdjIndex | undefined): AdjRow => ({ n, fid: `FID${n}`, id: f?.id ?? null,
    ismm_id: x ? Number(x.fault_number.replace(/\D/g, "")) : null, contractor: f?.contractor ?? items.find((i) => i.n === n && i.contractor)?.contractor ?? null,
    urgent: f?.priority === "URGENT", what: [f?.description ?? x?.description, f?.location ?? x?.location].filter(Boolean).join(" · ").slice(0, 160),
    raised: f?.created_at ?? null, deadline: f?.active_deadline ?? null });
  const byN = new Map(faults.map((f) => [siteNum(f.site_fault_number || f.fault_number), f]));
  const ixN = new Map(index.map((x) => [siteNum(x.site_fault_number), x]));
  for (const [n, f] of byN) {
    if (!S.isLive(f as any)) continue;
    if (inReport.has(n)) out.keep++;
    else (f.created_at > submittedAt ? out.newer : out.stop).push(row(n, f, undefined));
  }
  for (const n of new Set(items.filter((i) => i.list !== "completed").map((i) => i.n))) {
    const f = byN.get(n), x = ixN.get(n);
    if (f && S.isLive(f as any)) continue;
    const stage = x ? ismmStage(x.status_code, x.cancel_flag) : f?.ismm_status ?? null;
    if (!f && !x) out.unknown.push(`FID${n}`);
    else if (f?.closure_status === "CLOSED" || stage === "Work Completed" || stage === "Cancelled") out.finished.push(`FID${n}`);
    else out.start.push(row(n, f, x));
  }
  return out;
}

export async function trackingPlan(env: S.Env) {
  const rep = await one<any>(env.DB, "SELECT id, shift_date, shift, submitted_at, submitted_by, parsed FROM shift_reports ORDER BY id DESC LIMIT 1");
  if (!rep) return null;
  const p: Parsed = JSON.parse(rep.parsed), nums = [...new Set(p.items.map((i) => i.n))];
  const cols = "id, site_fault_number, fault_number, contractor, priority, location, description, created_at, active_deadline, closure_status, eot_status, ismm_status";
  const faults = await all<AdjFault>(env.DB, `SELECT ${cols} FROM faults WHERE ${S.LIVE_SQL} ORDER BY created_at`), index: AdjIndex[] = [];
  const have = new Set(faults.map((f) => f.id));
  for (let i = 0; i < nums.length; i += 40) {
    const part = nums.slice(i, i + 40), likes = part.map(() => "site_fault_number LIKE ?").join(" OR "), args = part.map((n) => `%-FID${n}`);
    for (const f of await all<AdjFault>(env.DB, `SELECT ${cols} FROM faults WHERE ${likes}`, ...args)) if (!have.has(f.id)) { have.add(f.id); faults.push(f); }
    index.push(...await all<AdjIndex>(env.DB, `SELECT fault_number, site_fault_number, status_code, cancel_flag, location, description FROM ismm_faults WHERE ${likes}`, ...args));
  }
  const open = new Set(p.items.filter((i) => i.list !== "completed").map((i) => i.n)).size;
  return { report: { id: rep.id, shift_date: rep.shift_date, shift: rep.shift, submitted_at: rep.submitted_at, submitted_by: rep.submitted_by, fids: nums.length, open },
    tag: reportTag(p, rep.submitted_at), ...planTracking(p.items, faults, index, rep.submitted_at) };
}

type LastAdjust = { report_id: number; tag: string; at: string; by: string | null; stopped: { id: number; fid: string }[]; started: { id: number; fid: string }[]; undone_at?: string };
export async function lastAdjust(env: S.Env): Promise<LastAdjust | null> {
  const v = await one<{ value: string }>(env.DB, "SELECT value FROM settings WHERE key='shift_adjust_last'");
  return v ? JSON.parse(v.value) : null;
}

const START_PER_RUN = 15; // new FIDs are read from ISMM one by one (read only, gentle)
/** Apply the plan. `stopIds` = the FIDs the user saw and confirmed; only those still in the plan are taken off. */
export async function adjustTracking(env: S.Env, reportId: number, stopIds: number[], actor: string | null) {
  const plan = await trackingPlan(env);
  if (!plan) throw new Error("No shift tech report yet.");
  if (plan.report.id !== reportId) throw new Error("A newer report was submitted. Look at the new list first.");
  if (!plan.report.open) throw new Error("This report has no open FIDs, so tracking was not changed.");
  const last: LastAdjust = { report_id: reportId, tag: plan.tag, at: nowIso(), by: actor, stopped: [], started: [] };
  const prev = await lastAdjust(env);
  const failed: string[] = []; let more = 0, fetched = 0;
  for (const r of plan.start) {
    try {
      if (r.id) await S.retrack(env, (await S.getFault(env.DB, r.id))!, actor);
      else {
        if (fetched >= START_PER_RUN) { more++; continue; }
        if (fetched++) await new Promise((res) => setTimeout(res, 400));
        await trackIsmmFault(env, r.ismm_id!);
      }
      const f = r.id ? await S.getFault(env.DB, r.id) : await S.findFault(env.DB, `FID${r.ismm_id}`);
      if (!f || f.closure_status === S.UNTRACKED) throw new Error("not added");
      last.started.push({ id: f.id, fid: r.fid });
    } catch (e) { failed.push(`${r.fid}: ${(e as Error).message.slice(0, 80)}`); }
  }
  const want = new Set(stopIds);
  for (const r of plan.stop) if (want.has(r.id!)) {
    await S.untrack(env, (await S.getFault(env.DB, r.id!))!, actor, `not in ${plan.tag}`);
    last.stopped.push({ id: r.id!, fid: r.fid });
  }
  if (last.stopped.length || last.started.length) {
    // a second press for the same report adds to the first one, so Undo puts all of it back
    const same = prev && prev.report_id === reportId && !prev.undone_at ? prev : null;
    const join = (o: { id: number; fid: string }[] = [], n: { id: number; fid: string }[], gone: { id: number }[]) =>
      [...o.filter((x) => ![...n, ...gone].some((y) => y.id === x.id)), ...n];
    await S.putSettingDb(env, "shift_adjust_last", JSON.stringify({ ...last, stopped: join(same?.stopped, last.stopped, last.started), started: join(same?.started, last.started, last.stopped) }));
    const names = (l: { fid: string }[]) => l.length ? ` (${l.slice(0, 12).map((x) => x.fid).join(", ")}${l.length > 12 ? "…" : ""})` : "";
    await S.notify(env.DB, `Tracking adjusted to ${plan.tag}${actor ? ` by ${actor}` : ""}: stopped ${last.stopped.length}${names(last.stopped)}, started ${last.started.length}${names(last.started)}.`, "INFO", null);
  }
  return { stopped: last.stopped.length, started: last.started.length, failed, more };
}

/** Put the last adjustment back: FIDs taken off are tracked again, FIDs it added are taken off. */
export async function undoAdjust(env: S.Env, actor: string | null) {
  const last = await lastAdjust(env);
  if (!last || last.undone_at) throw new Error("Nothing to undo.");
  for (const x of last.stopped) { const f = await S.getFault(env.DB, x.id); if (f) await S.retrack(env, f, actor); }
  for (const x of last.started) { const f = await S.getFault(env.DB, x.id); if (f) await S.untrack(env, f, actor, "tracking adjustment undone"); }
  await S.putSettingDb(env, "shift_adjust_last", JSON.stringify({ ...last, undone_at: nowIso() }));
  await S.notify(env.DB, `Tracking adjustment undone${actor ? ` by ${actor}` : ""}: ${last.stopped.length} FIDs tracked again, ${last.started.length} taken off.`, "INFO", null);
  return { restored: last.stopped.length, removed: last.started.length };
}
