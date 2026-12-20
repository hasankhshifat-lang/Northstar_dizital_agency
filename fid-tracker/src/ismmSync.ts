// Reads the ISMM fault list every few minutes (read-only) and keeps the tracker in step:
// new faults are created from ISMM's own "Copy" text, and ISMM status changes are applied (Work Completed closes the fault).
import { ismmFaultRows, ismmFaultText, putSetting, withSession } from "./ismm";
import { indexRows } from "./ismmIndex";
import * as S from "./services";
import { nowIso, parseEotApproved, parseIsmmDate } from "./time";

// ISMM's internal status codes (fault list) -> the ISMM stages the tracker shows. Other codes (pending survey,
// quotation, IPA) don't move the stage; they are noted on the fault's timeline.
const CODES: Record<string, string> = {
  fault_responded: "Acknowledged", site_reached: "Responded on Site", ra_acknowledged: "RA Conducted",
  work_started: "Work Started", work_completed: "Work Completed", cancelled: "Cancelled", canceled: "Cancelled", closed: "Closed",
  cancel_fault_approved: "Cancelled",
};
const NOTE_CODES: Record<string, string> = {
  quotation_needed: "Pending Quotation", ipa_requested: "IPA Requested", ipa_approved: "IPA Approved", ipa_rejected: "IPA Rejected",
  cancel_fault_requested: "Cancel requested (still open until SMM approves)", cancel_fault_rejected: "Cancel rejected",
};
const DONE = new Set(["Work Completed", "Cancelled", "Closed"]);

/** The tracker stage for an ISMM fault-list row. ISMM keeps cancellations in a separate flag (cancel_fault_flag):
 * "approved" means SMM approved the cancel, whatever latest_status still says. "user_acknowledged" comes after
 * Work Completed (the end user signed it off), so it is closed too. */
export function ismmStage(code: string | null | undefined, cancelFlag?: string | null): string | null {
  const c = String(code ?? "").trim().toLowerCase();
  if (/^approv/i.test(String(cancelFlag ?? ""))) return "Cancelled";
  if (c === "user_acknowledged") return "Work Completed";
  return CODES[c] ?? (/cancel.*approv|^cancel(l)?ed$/.test(c) ? "Cancelled" : null);
}
const noteFor = (code: string, cancelFlag?: string | null) =>
  NOTE_CODES[code] ?? (/^request/i.test(String(cancelFlag ?? "")) ? NOTE_CODES.cancel_fault_requested : undefined);

const NEW_PER_RUN = 15;

// Owner 2026-12-08: track only the FIDs in the 07/12 PM handover plus faults raised after it; never lifts or CCTV.
const trackFrom = (env: S.Env) => env.TRACK_FROM_CREATED || "2026-12-07T12:00:00.000Z";
const nm = (o: any) => (o && typeof o === "object" ? o.name ?? null : null);
function wanted(env: S.Env, x: { fault_number?: string | null; created_at?: string | null; trade?: string | null; category?: string | null; fault_type?: string | null; description?: string | null },
  out: { skipped_old: number; skipped_excluded: string[] }) {
  if (!x.created_at || x.created_at < trackFrom(env)) { out.skipped_old++; return false; }
  const why = S.isExcludedFault(x);
  if (why) { if (out.skipped_excluded.length < 20) out.skipped_excluded.push(`${x.fault_number ?? ""} (${why})`.trim()); return false; }
  return true;
} // fault texts fetched per run at most (gentle on ISMM)

/** "New today" scan (owner 2026-12-13): read today's FIDs from ISMM (read only) and add the ones not tracked yet. Add-only:
 * FIDs already in the tracker are never changed here (status, contractor, notes all stay); skipped types and FIDs
 * already finished in ISMM are left out as in the normal sync. Gentle on ISMM: one list page, at most 15 fault texts,
 * and at most one scan every 2 minutes for everyone (a second click within 2 min gets the last result). */
export const TODAY_EVERY = 60 * 60e3;
export const nextTodayScan = (r: { at: string; ok: boolean }) => new Date(Date.parse(r.at) + (r.ok ? TODAY_EVERY : 5 * 60e3)).toISOString();
export async function lastTodayScan(env: S.Env) {
  const last = await env.DB.prepare("SELECT value FROM settings WHERE key='ismm_today_scan'").first<{ value: string }>();
  if (!last) return null;
  const r = JSON.parse(last.value); return { ...r, cached: true, next_at: nextTodayScan(r) };
}
export async function scanToday(env: S.Env, since: string) {
  const db = env.DB, now = Date.now();
  const last = await db.prepare("SELECT value FROM settings WHERE key='ismm_today_scan'").first<{ value: string }>();
  const prev = last ? JSON.parse(last.value) : null;
  // Owner 2026-12-14: ISMM is checked at most once an hour (5 minutes after a failed check); in between the last result is shown.
  if (prev && prev.since === since && now - Date.parse(prev.at) < (prev.ok ? TODAY_EVERY : 5 * 60e3)) return { ...prev, cached: true, next_at: nextTodayScan(prev) };
  const out = { at: new Date(now).toISOString(), since, ok: false, today: 0, added: [] as string[], already: 0,
    skipped_done: [] as string[], skipped_excluded: [] as string[], skipped_old: 0, more: 0, error: null as string | null };
  try {
    await withSession(env, async (jar, base) => {
      const page = await ismmFaultRows(env, jar, base, 0, 100, 1);
      await indexRows(env, page.rows);
      const rows = page.rows.filter((r) => (parseIsmmDate(r.created_at ?? undefined) ?? "") >= since).reverse(); // oldest first
      out.today = rows.length;
      let fetched = 0;
      for (const r of rows) {
        const fn = String(r.fault_number ?? "").trim();
        if (!/^FID\d+$/i.test(fn)) continue;
        if (await S.findFault(db, fn)) { out.already++; continue; } // tracked already: leave it exactly as it is
        const st = ismmStage(String(r.latest_status ?? "").trim().toLowerCase(), r.cancel_fault_flag != null ? String(r.cancel_fault_flag) : null);
        // owner 2026-12-17: every FID raised today is tracked, with the status ISMM shows (Work Completed / Cancelled too)
        if (!wanted(env, { fault_number: fn, created_at: parseIsmmDate(r.created_at ?? undefined), trade: nm(r.trade), category: nm(r.type), fault_type: nm(r.category), description: r.description }, out)) continue;
        if (fetched >= NEW_PER_RUN) { out.more++; continue; }
        fetched++;
        if (fetched > 1) await new Promise((res) => setTimeout(res, 400));
        const res = await S.ingestIsmmText(env, await ismmFaultText(jar, base, Number(r.id)), "ISMM_TODAY");
        out.added.push(...res.created);
        const f = await S.findFault(db, fn);
        if (f && st && (f.ismm_status ?? "") !== st) await S.setIsmmStatus(env, f, st, "ISMM sync"); // the new FID only
      }
    });
    out.ok = true;
  } catch (e) { out.error = (e as Error).message.slice(0, 200); }
  await putSetting(env, "ismm_today_scan", JSON.stringify(out));
  return { ...out, next_at: nextTodayScan(out) };
}

export async function syncIsmm(env: S.Env) {
  const started = new Date().toISOString();
  const out = { at: started, ok: false, seen: 0, created: [] as string[], status_changes: [] as string[], skipped_new: 0, skipped_done: 0, skipped_old: 0, skipped_excluded: [] as string[], tracked_refresh: null as string | null, backfill: null as string | null, eots: [] as string[], warnings: [] as string[], error: null as string | null };
  try {
    await withSession(env, async (jar, base) => {
      const rows: Record<string, any>[] = [];
      const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
      for (let start = 0; start < 500; start += 100) {
        if (start) await pause(1500);
        const page = await ismmFaultRows(env, jar, base, start, 100, Number(env.ISMM_SYNC_DAYS ?? 7));
        rows.push(...page.rows);
        if (rows.length >= page.total || !page.rows.length) break;
      }
      out.seen = rows.length;
      await indexRows(env, rows);
      out.backfill = await backfillWeek(env, jar, base, pause).catch((e) => `backfill skipped this run: ${(e as Error).message.slice(0, 80)}`);
      let fetched = 0;
      // oldest first, so new faults are created in the order ISMM raised them
      for (const r of rows.slice().reverse()) {
        const fn = String(r.fault_number ?? "").trim();
        if (!/^FID\d+$/i.test(fn)) continue;
        const code = String(r.latest_status ?? "").trim().toLowerCase();
        const flag = r.cancel_fault_flag != null ? String(r.cancel_fault_flag) : null;
        const st = ismmStage(code, flag);
        const note = noteFor(code, flag);
        let f = await S.findFault(env.DB, fn);
        if (!f && st && DONE.has(st)) { out.skipped_done++; continue; } // already finished in ISMM before we tracked it
        if (!f && !wanted(env, { fault_number: fn, created_at: parseIsmmDate(r.created_at ?? undefined), trade: nm(r.trade), category: nm(r.type), fault_type: nm(r.category), description: r.description }, out)) continue;
        if (!f) {
          if (fetched >= NEW_PER_RUN) { out.skipped_new++; continue; }
          fetched++;
          await pause(400);
          const text = await ismmFaultText(jar, base, Number(r.id));
          const res = await S.ingestIsmmText(env, text, "ISMM_SYNC");
          out.created.push(...res.created);
          out.warnings.push(...res.warnings);
          f = await S.findFault(env.DB, fn);
          if (!f) { out.warnings.push(`${fn}: ISMM text could not be read`); continue; }
        }
        if (note && f.ismm_note !== note) {
          await S.event(env.DB, f.id, "ISMM", "ISMM_NOTE", `ISMM: ${note}`, "ISMM sync");
          await env.DB.prepare("UPDATE faults SET ismm_note=? WHERE id=?").bind(note, f.id).run();
        }
        if (st && (f.ismm_status ?? "") !== st) {
          const doneAt = parseIsmmDate(r.work_completed_date ?? undefined);
          await S.setIsmmStatus(env, f, st, "ISMM sync", undefined, st === "Work Completed" ? doneAt : null);
          out.status_changes.push(`${f.site_fault_number || fn}: ${st}`);
        }
      }
      // every open fault in the ISMM index that is not tracked yet, raised from TRACK_FROM_CREATED on, not lift/CCTV
      const missing = await env.DB.prepare(`SELECT i.ismm_id, i.fault_number, i.status_code, i.cancel_flag, i.work_completed_at, i.created_at, i.trade, i.category, i.fault_type, i.description FROM ismm_faults i
          LEFT JOIN faults f ON f.fault_number = i.fault_number
          WHERE f.id IS NULL AND COALESCE(i.status_code,'') NOT IN ('work_completed','user_acknowledged','cancelled','canceled','closed','cancel_fault_approved')
            AND COALESCE(i.cancel_flag,'') NOT LIKE 'approv%'
            AND i.created_at >= ?
          ORDER BY i.created_at LIMIT 50`).bind(trackFrom(env)).all<any>();
      for (const x of missing.results ?? []) {
        if (!wanted(env, x, out)) continue;
        if (fetched >= NEW_PER_RUN) { out.skipped_new++; continue; }
        fetched++;
        await pause(400);
        const res = await S.ingestIsmmText(env, await ismmFaultText(jar, base, Number(x.ismm_id)), "ISMM_SYNC");
        out.created.push(...res.created);
        const f = await S.findFault(env.DB, x.fault_number);
        const st = ismmStage(x.status_code, x.cancel_flag);
        if (f && st && (f.ismm_status ?? "") !== st) await S.setIsmmStatus(env, f, st, "ISMM sync");
        const note = noteFor(x.status_code, x.cancel_flag);
        if (f && note) await env.DB.prepare("UPDATE faults SET ismm_note=? WHERE id=?").bind(note, f.id).run();
      }
      out.tracked_refresh = await queueTrackedRefresh(env);
      out.status_changes.push(...(await reconcileFromIndex(env)));
      out.eots = await applyIsmmEots(env);
    });
    out.ok = true;
  } catch (e) {
    out.error = (e as Error).message;
  }
  await putSetting(env, "ismm_last_sync", JSON.stringify(out));
  if (out.ok) await putSetting(env, "ismm_last_ok", started);
  else {
    // tell everyone once every 2 h while ISMM sync has been failing for more than 30 min
    const get = async (k: string) => (await env.DB.prepare("SELECT value FROM settings WHERE key=?").bind(k).first<{ value: string }>())?.value;
    const lastOk = Date.parse((await get("ismm_last_ok")) ?? "1970-01-01");
    const warned = Date.parse((await get("ismm_warned_at")) ?? "1970-01-01");
    if (Date.now() - lastOk > 30 * 60e3 && Date.now() - warned > 2 * 3600e3) {
      await S.notify(env.DB, `ISMM auto-sync is not working (${out.error}). New faults may be missing: check ISMM or paste fault text manually.`, "WARN", null);
      await putSetting(env, "ismm_warned_at", started);
    }
  }
  return out;
}

const BACKFILL_FROM = "2024-02-01"; // the site was set up in ISMM in Feb 2024

/** Index one older week of ISMM faults per run (newest first), until BACKFILL_FROM. */
async function backfillWeek(env: S.Env, jar: any, base: string, pause: (ms: number) => Promise<unknown>) {
  const get = async (k: string) => (await env.DB.prepare("SELECT value FROM settings WHERE key=?").bind(k).first<{ value: string }>())?.value;
  let until = await get("ismm_backfill_until");
  if (!until) until = new Date(Date.now() + 8 * 3600e3 - Number(env.ISMM_SYNC_DAYS ?? 7) * 86400e3).toISOString().slice(0, 10);
  if (until <= BACKFILL_FROM) return "done";
  const from = new Date(Date.parse(until) - 7 * 86400e3).toISOString().slice(0, 10);
  let n = 0;
  for (let start = 0; start < 1000; start += 100) {
    await pause(1500);
    const page = await ismmFaultRows(env, jar, base, start, 100, 7, "assigned_to_me", "", { sd: from, ed: until });
    n += await indexRows(env, page.rows);
    if (start + 100 >= page.total || !page.rows.length) break;
  }
  await S.putSettingDb(env, "ismm_backfill_until", from);
  return `${from}..${until}: ${n}`;
}

/** Start tracking one ISMM fault found by search (reads its Copy text, then applies its current ISMM status). */
export async function trackIsmmFault(env: S.Env, ismmId: number) {
  return withSession(env, async (jar, base) => {
    const text = await ismmFaultText(jar, base, ismmId);
    const res = await S.ingestIsmmText(env, text, "SEARCH");
    const f = await S.findFault(env.DB, `FID${ismmId}`);
    if (!f) throw new Error("ISMM text could not be read");
    const row = await env.DB.prepare("SELECT status_code, cancel_flag, work_completed_at FROM ismm_faults WHERE ismm_id=?").bind(ismmId).first<any>();
    const st = row ? ismmStage(row.status_code, row.cancel_flag) : null;
    if (st && (f.ismm_status ?? "") !== st) await S.setIsmmStatus(env, f, st, "search", undefined, st === "Work Completed" ? row.work_completed_at : null);
    return { id: f.id, created: res.created };
  });
}

/** An open tracked fault whose ISMM text says "EOT approved till <date>" and has no EOT yet: record it as approved by SMM. */
export async function applyIsmmEots(env: S.Env) {
  const done: string[] = [];
  const rows = await env.DB.prepare(`SELECT * FROM faults WHERE ${S.LIVE_SQL} AND eot_status IN ('NONE','REQUESTED')
      AND (description LIKE '%EOT%' OR location_remarks LIKE '%EOT%')`).all<S.Fault>();
  for (const f of rows.results ?? []) {
    const until = parseEotApproved(`${f.description ?? ""}\n${f.location_remarks ?? ""}`, f.created_at);
    if (!until || until <= f.active_deadline) continue;
    const eotId = f.eot_status === "REQUESTED"
      ? (await env.DB.prepare("SELECT id FROM eot_requests WHERE fault_id=? AND status='REQUESTED' ORDER BY id DESC").bind(f.id).first<{ id: number }>())?.id
      : await S.requestEot(env, f, until, "EOT approved, as written in the ISMM fault description", "ISMM sync");
    if (!eotId) continue;
    await S.decideEot(env, eotId, true, until, "ISMM sync (from ISMM text)", nowIso());
    done.push(`${f.site_fault_number || f.fault_number}: EOT till ${until}`);
  }
  return done;
}

/** Owner 2026-12-08: "check fid status once every 2 hours", old FIDs included. The 7-day sync can't see faults raised
 * earlier, so each sync queues ISMM date windows (14 days, ISMM's limit) around every older tracked fault; the cron then
 * reads them a few pages per minute (Cloudflare caps requests per run), and applies the changes when the queue is done. */
type RefreshQueue = { windows: { sd: string; ed: string; start: number }[]; rows: number; faults: number; queued_at: string };
const REFRESH_PAGES_PER_RUN = 20;

/** 14-day ISMM date windows (Singapore dates) covering the given created times. */
function windowsFor(createdAt: string[]) {
  const local = (ms: number) => new Date(ms + 8 * 3600e3).toISOString().slice(0, 10); // site dates are Singapore time
  const windows: RefreshQueue["windows"] = [];
  for (const c of [...createdAt].sort()) {
    const day = local(Date.parse(c));
    if (windows.length && day <= windows[windows.length - 1].ed) continue;
    windows.push({ sd: day, ed: local(Date.parse(`${day}T00:00:00Z`) - 8 * 3600e3 + 13 * 86400e3), start: 0 });
  }
  return windows;
}

/** Shift report check (owner 2026-12-08): re-read the report's older FIDs from ISMM too, added to the refresh queue. */
export async function queueRefreshFor(env: S.Env, createdAt: string[]) {
  if (!createdAt.length) return 0;
  const raw = (await env.DB.prepare("SELECT value FROM settings WHERE key='ismm_refresh_queue'").first<{ value: string }>())?.value;
  const q: RefreshQueue = raw ? JSON.parse(raw) : { windows: [], rows: 0, faults: 0, queued_at: new Date().toISOString() };
  const add = windowsFor(createdAt).filter((w) => !q.windows.some((x) => x.start === 0 && x.sd <= w.sd && w.ed <= x.ed));
  q.windows.push(...add); q.faults += createdAt.length;
  await S.putSettingDb(env, "ismm_refresh_queue", JSON.stringify(q));
  return add.length;
}

async function queueTrackedRefresh(env: S.Env) {
  const days = Number(env.ISMM_SYNC_DAYS ?? 7);
  const since = new Date(Date.now() - days * 86400e3).toISOString();
  const rows = (await env.DB.prepare(`SELECT created_at FROM faults WHERE ${S.LIVE_SQL} AND created_at < ? ORDER BY created_at`)
    .bind(since).all<{ created_at: string }>()).results ?? [];
  const windows = windowsFor(rows.map((r) => r.created_at));
  const q: RefreshQueue = { windows, rows: 0, faults: rows.length, queued_at: new Date().toISOString() };
  await S.putSettingDb(env, "ismm_refresh_queue", JSON.stringify(q));
  return `${rows.length} older tracked faults queued (${windows.length} date windows)`;
}

/** One cron step of the queued refresh. Returns null when there is nothing queued. */
export async function refreshStep(env: S.Env) {
  const raw = (await env.DB.prepare("SELECT value FROM settings WHERE key='ismm_refresh_queue'").first<{ value: string }>())?.value;
  if (!raw) return null;
  const q: RefreshQueue = JSON.parse(raw);
  const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
  try {
    await withSession(env, async (jar, base) => {
      for (let i = 0; i < REFRESH_PAGES_PER_RUN && q.windows.length; i++) {
        if (i) await pause(1500);
        const w = q.windows[0];
        const page = await ismmFaultRows(env, jar, base, w.start, 100, 14, "assigned_to_me", "", { sd: w.sd, ed: w.ed });
        q.rows += await indexRows(env, page.rows);
        if (w.start + 100 >= page.total || !page.rows.length) q.windows.shift(); else w.start += 100;
      }
    });
  } catch (e) {
    await S.putSettingDb(env, "ismm_refresh_queue", JSON.stringify(q)); // keep going next minute
    return `refresh paused: ${(e as Error).message.slice(0, 80)}`;
  }
  if (q.windows.length) { await S.putSettingDb(env, "ismm_refresh_queue", JSON.stringify(q)); return `refresh: ${q.windows.length} windows left`; }
  const changes = await reconcileFromIndex(env);
  await env.DB.prepare("DELETE FROM settings WHERE key='ismm_refresh_queue'").run();
  const summary = { at: new Date().toISOString(), queued_at: q.queued_at, faults: q.faults, rows: q.rows, status_changes: changes };
  await S.putSettingDb(env, "ismm_refresh_last", JSON.stringify(summary));
  return `refresh done: ${q.faults} older faults checked, ${changes.length} status changes`;
}

/** Bring tracked faults in step with the ISMM index: stage changes (e.g. Responded on Site -> Work Started) and
 * closes (completed, user acknowledged, cancel approved). Many closes at once (a correction) = one notice. */
export async function reconcileFromIndex(env: S.Env) {
  const rows = (await env.DB.prepare(`SELECT f.id, f.ismm_status, i.status_code, i.cancel_flag, i.work_completed_at FROM faults f
      JOIN ismm_faults i ON i.fault_number = f.fault_number WHERE f.closure_status NOT IN ('CLOSED','UNTRACKED')`).all<any>()).results ?? [];
  const todo = rows.map((x) => ({ ...x, st: ismmStage(x.status_code, x.cancel_flag) })).filter((x) => x.st && x.st !== (x.ismm_status ?? ""));
  const quiet = todo.filter((x) => DONE.has(x.st)).length > 5;
  const changed: string[] = [];
  let closed = 0;
  for (const x of todo) {
    const f = await S.getFault(env.DB, x.id);
    if (!f) continue;
    await S.setIsmmStatus(env, f, x.st, "ISMM sync", undefined, x.st === "Work Completed" ? x.work_completed_at : null, { quiet });
    changed.push(`${f.site_fault_number || f.fault_number}: ${x.st}`);
    if (DONE.has(x.st)) closed++;
  }
  if (quiet && closed) await S.notify(env.DB, `ISMM sync closed ${closed} faults that ISMM already shows as completed or cancelled.`, "INFO", null);
  return changed;
}

/** ISMM priorities that are urgent (4-hour deadline): "Priority1-Critical", "Priority2-Urgent". */
export const isUrgentRank = (rank: string | null | undefined) => /priority\s*[12]\b|critical|urgent|emergency/i.test(String(rank ?? ""));

/** Urgent FID check (owner 2026-12-20): every 2 hours, and just before each urgent reminder. Reads the last 2 days of ISMM's
 * fault list (one page, read only): urgent FIDs not tracked yet are added (alert + reminders start), and tracked FIDs on that
 * page take ISMM's current status, so a job already finished in ISMM is not reminded. */
export async function checkUrgent(env: S.Env, why = "every 2 h") {
  const db = env.DB;
  const out = { at: new Date().toISOString(), why, ok: false, seen: 0, urgent_in_ismm: 0, added: [] as string[], status_changes: [] as string[],
    more: 0, urgent_open: 0, error: null as string | null };
  const skip = { skipped_old: 0, skipped_excluded: [] as string[] };
  try {
    await withSession(env, async (jar, base) => {
      const page = await ismmFaultRows(env, jar, base, 0, 100, 2);
      out.seen = page.rows.length;
      await indexRows(env, page.rows);
      let fetched = 0;
      for (const r of page.rows.slice().reverse()) { // oldest first
        const fn = String(r.fault_number ?? "").trim();
        if (!/^FID\d+$/i.test(fn)) continue;
        const st = ismmStage(String(r.latest_status ?? "").trim().toLowerCase(), r.cancel_fault_flag != null ? String(r.cancel_fault_flag) : null);
        const urgent = isUrgentRank(nm(r.end_user_rank));
        if (urgent && !(st && DONE.has(st))) out.urgent_in_ismm++;
        const f = await S.findFault(db, fn);
        if (f) {
          if (S.isLive(f) && st && (f.ismm_status ?? "") !== st) {
            await S.setIsmmStatus(env, f, st, "ISMM urgent check", undefined, st === "Work Completed" ? parseIsmmDate(r.work_completed_date ?? undefined) : null);
            out.status_changes.push(`${f.site_fault_number || fn}: ${st}`);
          }
          continue;
        }
        if (!urgent || (st && DONE.has(st))) continue;
        if (!wanted(env, { fault_number: fn, created_at: parseIsmmDate(r.created_at ?? undefined), trade: nm(r.trade), category: nm(r.type), fault_type: nm(r.category), description: r.description }, skip)) continue;
        if (fetched >= 5) { out.more++; continue; }
        fetched++;
        await new Promise((res) => setTimeout(res, 400));
        const res = await S.ingestIsmmText(env, await ismmFaultText(jar, base, Number(r.id)), "ISMM_URGENT");
        out.added.push(...res.created);
        const nf = await S.findFault(db, fn);
        if (nf && st && (nf.ismm_status ?? "") !== st) await S.setIsmmStatus(env, nf, st, "ISMM urgent check");
      }
    });
    out.ok = true;
  } catch (e) { out.error = (e as Error).message.slice(0, 200); }
  out.urgent_open = (await db.prepare(`SELECT COUNT(*) n FROM faults WHERE ${S.LIVE_SQL} AND priority='URGENT' AND eot_status<>'APPROVED' AND active_deadline > ?`).bind(out.at).first<{ n: number }>())?.n ?? 0;
  await putSetting(env, "ismm_urgent_check", JSON.stringify(out));
  return out;
}
