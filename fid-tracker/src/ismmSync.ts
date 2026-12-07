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
      out.tracked_refresh = await refreshTracked(env, jar, base, pause).catch((e) => `skipped: ${(e as Error).message.slice(0, 80)}`);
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

/** Re-read from ISMM the fault list around every tracked fault older than the sync window, so their status is
 * checked too (owner 2026-12-08: "check fid status once every 2 hours"). One request per 100 rows, 1.5 s apart. */
async function refreshTracked(env: S.Env, jar: any, base: string, pause: (ms: number) => Promise<unknown>) {
  const days = Number(env.ISMM_SYNC_DAYS ?? 7);
  const since = new Date(Date.now() - days * 86400e3).toISOString();
  const rows = (await env.DB.prepare(`SELECT created_at FROM faults WHERE ${S.LIVE_SQL} AND created_at < ? ORDER BY created_at`)
    .bind(since).all<{ created_at: string }>()).results ?? [];
  const local = (ms: number) => new Date(ms + 8 * 3600e3).toISOString().slice(0, 10); // site dates are Singapore time
  const windows: { sd: string; ed: string }[] = [];
  for (const r of rows) {
    const day = local(Date.parse(r.created_at));
    if (windows.length && day <= windows[windows.length - 1].ed) continue;
    windows.push({ sd: day, ed: local(Date.parse(`${day}T00:00:00Z`) - 8 * 3600e3 + 13 * 86400e3) }); // 14 days (ISMM's limit)
  }
  let n = 0;
  for (const w of windows) {
    for (let start = 0; start < 1000; start += 100) {
      await pause(1500);
      const page = await ismmFaultRows(env, jar, base, start, 100, 14, "assigned_to_me", "", w);
      n += await indexRows(env, page.rows);
      if (start + 100 >= page.total || !page.rows.length) break;
    }
  }
  return `${rows.length} older tracked faults: ${windows.length} date windows, ${n} rows read`;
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
