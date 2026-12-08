// End-of-shift report from the technicians (owner 2026-12-08): read it, check every FID against ISMM (read-only, via the
// ISMM index) and the tracker, save the latest notes, and list every mismatch with details.
import { all, insert, one, run } from "./db";
import * as S from "./services";
import { ismmStage } from "./ismmSync";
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
  [/^(ats|ess|ess\s*\(ats\))$/i, "ESS"], [/^agappe$/i, "Agappe"],
];
export const contractorName = (s: string | null | undefined) => {
  const t = (s ?? "").trim();
  if (!t) return null;
  for (const [re, name] of ALIASES) if (re.test(t)) return name;
  return t;
};
const CON_TOKEN = /^(DS|CBM|TC|Multron|X[-\s]?Terminate|NW|Nationwell|Horti(?:culture)?|BNL|ATS|ESS|Agappe)\b/i;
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
      const known = ALIASES.some(([re]) => re.test(name) || re.test(name.replace(/\s*\(.*\)\s*$/, ""))) || /^att$/i.test(name);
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
export type Issue = { fid: string; level: "error" | "warn" | "info"; kind: string; text: string;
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
    if (!ix && !f) {
      const near = await nearMatch(env, n);
      add({ fid, level: "error", kind: "not_found", text: `Not found in ISMM. Check the number.${near ? ` Did you mean ${near}?` : ""}` });
    } else {
      if (inCompleted && inOpen) add({ fid, level: "error", kind: "both", text: `Listed as completed and also for follow-up (${its.filter((i) => i.list !== "completed").map((i) => i.section).join(", ")}).` });
      if (inCompleted && !DONE_CODES.has(stage ?? "")) add({ fid, level: "error", kind: "not_completed",
        text: stage === "Cancelled" ? `Listed as completed, but ISMM shows it cancelled (${ismmText}).` : `Listed as completed, but ISMM shows "${ismmText}". Complete it in ISMM, or move it to follow-up.` });
      if (!inCompleted && inOpen && (stage === "Work Completed" || stage === "Cancelled")) add({ fid, level: "error", kind: "already_done",
        text: `Listed for follow-up, but ISMM shows "${ismmText}"${ix?.work_completed_at && stage === "Work Completed" ? ` (${fmtLocal(ix.work_completed_at)})` : ""}. ${stage === "Cancelled" ? "Take it off the list." : "Move it to completed or take it off the list."}` });
      // contractor
      const cons = [...new Set(its.map((i) => i.contractor).filter(Boolean))] as string[];
      if (cons.length > 1) add({ fid, level: "warn", kind: "contractor_conflict", text: `Report gives different contractors: ${cons.join(" / ")}.` });
      const rc = cons[0] ?? null, tc = f?.contractor ?? null;
      if (f && rc && tc && rc.toUpperCase() !== String(tc).toUpperCase()) add({ fid, level: "warn", kind: "contractor", text: `Report says ${rc}, tracker has ${tc}.`, action: { type: "contractor", fault_id: f.id, value: rc } });
      if (f && rc && !tc) add({ fid, level: "info", kind: "contractor_missing", text: `Tracker has no contractor; report says ${rc}.`, action: { type: "contractor", fault_id: f.id, value: rc } });
      // trade
      const rt = its.map((i) => i.trade).find(Boolean) ?? null, it = ix?.trade ?? f?.trade ?? null;
      if (!tradeOk(rt, it)) add({ fid, level: "warn", kind: "trade", text: `Report says (${rt}), ISMM trade is ${it}${ix?.category ? ` / ${ix.category}` : ""}.` });
      // EOT
      const eot = its.map((i) => i.eot).find((e) => e && e.kind !== "needed") ?? null;
      if (f && S.isLive(f) && eot) {
        const has = f.eot_status === "REQUESTED" || f.eot_status === "APPROVED";
        if (eot.kind === "requested" && !has) add({ fid, level: "warn", kind: "eot", text: `Report: "${eot.text}", but the tracker has no EOT for it. Add the EOT in the fault, or correct the report.` });
        if (eot.kind === "none" && has) add({ fid, level: "warn", kind: "eot", text: `Report says no EOT, but the tracker has an EOT (${String(f.eot_status).toLowerCase()}) until ${fmtLocal(f.active_deadline)}.` });
        if (eot.kind === "expired" && has && f.active_deadline > now) add({ fid, level: "warn", kind: "eot", text: `Report says the EOT expired, but the tracker's EOT runs until ${fmtLocal(f.active_deadline)}.` });
      }
      // listed twice in the same list
      for (const lst of ["followup", "contractor"] as const) {
        const same = its.filter((i) => i.list === lst);
        if (same.length > 1) add({ fid, level: "warn", kind: "duplicate", text: `Listed ${same.length} times under ${[...new Set(same.map((i) => i.section))].join(" / ")}: ${same.map((i) => `"${i.line}"`).join(" and ")}.` });
      }
      // not tracked
      if (inOpen && stage !== "Work Completed" && stage !== "Cancelled") {
        if (f && !S.isLive(f) && f.closure_status === S.UNTRACKED) add({ fid, level: "info", kind: "untracked", text: "In the report, but you stopped tracking it in the tracker.", action: { type: "track", fault_id: f.id } });
        if (!f && ix) add({ fid, level: "info", kind: "not_tracked", text: `Open in ISMM (${ismmText}) but not in the tracker.`, action: { type: "track_ismm", ismm_id: Number(String(ix.fault_number).replace(/\D/g, "")) } });
      }
    }
    rows.push({ fid, lists: [...new Set(its.map((i) => i.section))], contractor: its.map((i) => i.contractor).find(Boolean) ?? null,
      tracker_contractor: f?.contractor ?? null, ismm: ismmText, trade: ix?.trade ?? f?.trade ?? null, fault_id: f?.id ?? null, ok: issues.length === before });
  }
  // open in the tracker but missing from the report
  const live = await all<any>(db, `SELECT id, site_fault_number, fault_number, contractor, created_at FROM faults WHERE ${S.LIVE_SQL} ORDER BY created_at`);
  for (const f of live) {
    const n = String(Number(String(f.site_fault_number || f.fault_number).split("FID").pop()));
    if (!byN.has(n)) add({ fid: `FID${n}`, level: "warn", kind: "missing", text: `Open in the tracker${f.contractor ? ` (${f.contractor})` : ""}, raised ${fmtLocal(f.created_at)}, but not in this report.` });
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
async function nearMatch(env: S.Env, n: string) {
  const since = new Date(Date.now() - 30 * 86400e3).toISOString();
  const rows = await all<any>(env.DB, "SELECT site_fault_number, status_code, cancel_flag, created_at FROM ismm_faults WHERE created_at >= ? AND length(site_fault_number) = ?",
    since, `MHA-ICA1-FID${n}`.length);
  const hits = rows.filter((r) => { const m = String(r.site_fault_number).split("FID").pop()!; let d = 0; for (let i = 0; i < m.length; i++) if (m[i] !== n[i]) d++; return d === 1; });
  const num = (r: any) => Number(String(r.site_fault_number).split("FID").pop());
  hits.sort((a, b) => Math.abs(num(a) - Number(n)) - Math.abs(num(b) - Number(n))); // closest number first (14627 -> 14527)
  return hits.slice(0, 2).map((r) => `FID${String(r.site_fault_number).split("FID").pop()} (raised ${fmtLocal(r.created_at)}, ${statusLabel(r.status_code, r.cancel_flag)})`).join(" or ") || null;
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
  return `Shift report ${d}/${m}/${y} ${s.shift === "NIGHT" ? "PM" : s.shift === "DAY" ? "AM" : ""}`.trim();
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
