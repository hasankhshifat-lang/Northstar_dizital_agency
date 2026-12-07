// Reads the ISMM fault list every few minutes (read-only) and keeps the tracker in step:
// new faults are created from ISMM's own "Copy" text, and ISMM status changes are applied (Work Completed closes the fault).
import { ismmFaultRows, ismmFaultText, putSetting, withSession } from "./ismm";
import * as S from "./services";
import { parseIsmmDate } from "./time";

// ISMM's internal status codes (fault list) -> the ISMM stages the tracker shows. Other codes (pending survey,
// quotation, IPA) don't move the stage; they are noted on the fault's timeline.
const CODES: Record<string, string> = {
  fault_responded: "Acknowledged", site_reached: "Responded on Site", ra_acknowledged: "RA Conducted",
  work_started: "Work Started", work_completed: "Work Completed", cancelled: "Cancelled", canceled: "Cancelled", closed: "Closed",
};
const NOTE_CODES: Record<string, string> = {
  quotation_needed: "Pending Quotation", ipa_requested: "IPA Requested", ipa_approved: "IPA Approved", ipa_rejected: "IPA Rejected",
};
const DONE = new Set(["Work Completed", "Cancelled", "Closed"]);

const NEW_PER_RUN = 15; // fault texts fetched per run at most (gentle on ISMM)

export async function syncIsmm(env: S.Env) {
  const started = new Date().toISOString();
  const out = { at: started, ok: false, seen: 0, created: [] as string[], status_changes: [] as string[], skipped_new: 0, skipped_done: 0, warnings: [] as string[], error: null as string | null };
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
      let fetched = 0;
      // oldest first, so new faults are created in the order ISMM raised them
      for (const r of rows.slice().reverse()) {
        const fn = String(r.fault_number ?? "").trim();
        if (!/^FID\d+$/i.test(fn)) continue;
        const code = String(r.latest_status ?? "").trim().toLowerCase();
        const st = CODES[code] ?? (/cancel/.test(code) ? "Cancelled" : null);
        let f = await S.findFault(env.DB, fn);
        if (!f && st && DONE.has(st)) { out.skipped_done++; continue; } // already finished in ISMM before we tracked it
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
        if (NOTE_CODES[code] && f.ismm_note !== NOTE_CODES[code]) {
          await S.event(env.DB, f.id, "ISMM", "ISMM_NOTE", `ISMM: ${NOTE_CODES[code]}`, "ISMM sync");
          await env.DB.prepare("UPDATE faults SET ismm_note=? WHERE id=?").bind(NOTE_CODES[code], f.id).run();
        }
        if (st && (f.ismm_status ?? "") !== st) {
          const doneAt = parseIsmmDate(r.work_completed_date ?? undefined);
          await S.setIsmmStatus(env, f, st, "ISMM sync", undefined, st === "Work Completed" ? doneAt : null);
          out.status_changes.push(`${f.site_fault_number || fn}: ${st}`);
        }
      }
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
