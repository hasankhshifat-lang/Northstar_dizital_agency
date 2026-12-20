// Reminders tab (owner 2026-12-20): every open FID's deadline, the reminder times (normal/EOT: 2 days, 1 day, 12 h, 6 h
// before; urgent: 2 h, 1 h, 30 min before), a deadline summary every 12 hours, and the 2-hourly ISMM check for urgent FIDs.
import { all, one } from "./db";
import { REMINDER_OFFSETS } from "./sla";
import { LIVE_SQL, label, notify, putSettingDb, type Env, type Fault } from "./services";
import { fmtLocal, minutesBetween, nowIso } from "./time";

/** Cron cadence (minutes since the epoch, UTC). 720 at offset 10 = 08:10 and 20:10 Singapore. */
export const SCHEDULE = { digestEvery: 720, digestAt: 10, urgentEvery: 120, urgentAt: 6, urgentBeforeReminderMin: 10 };

/** The next time (ISO) at or after `nowMs` whose epoch minute is `at` modulo `every`. */
export function nextRun(nowMs: number, every: number, at: number): string {
  const m = Math.floor(nowMs / 60000);
  const k = (((at - m) % every) + every) % every;
  return new Date((m + k) * 60000).toISOString();
}
export const isRunMinute = (ms: number, every: number, at: number) => Math.floor(ms / 60000) % every === at % every;

export type Bucket = "overdue" | "h6" | "h12" | "h24" | "h48" | "later";
export function bucketOf(leftMin: number): Bucket {
  if (leftMin <= 0) return "overdue";
  if (leftMin <= 360) return "h6";
  if (leftMin <= 720) return "h12";
  if (leftMin <= 1440) return "h24";
  if (leftMin <= 2880) return "h48";
  return "later";
}
export const BUCKET_LABEL: Record<Bucket, string> = { overdue: "Overdue", h6: "Within 6 h", h12: "Within 12 h", h24: "Within 1 day", h48: "Within 2 days", later: "Later" };

/** "1d 4h", "5h 20m", "25m". */
export function fmtDur(min: number): string {
  const m = Math.max(0, Math.floor(Math.abs(min)));
  const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
  return d ? `${d}d ${h}h` : h ? `${h}h ${String(mm).padStart(2, "0")}m` : `${mm}m`;
}
export const offsetLabel = (m: number) => (m % 1440 === 0 ? `${m / 1440} day${m === 1440 ? "" : "s"}` : m % 60 === 0 ? `${m / 60} h` : `${m} min`) + " before";

type Ev = { fault_id: number; kind: string; minutes_before: number; scheduled_at: string; processed_at: string | null; deadline_kind: string };

/** Each reminder time for one deadline: sent, next, planned, or missed (its time passed before the FID was tracked). */
export function reminderSteps(deadline: string, key: string, events: Ev[], now: string) {
  const near = (a: string, b: string) => Math.abs(Date.parse(a) - Date.parse(b)) < 90_000;
  let nextSet = false;
  return REMINDER_OFFSETS[key].map((m) => {
    const at = new Date(Date.parse(deadline) - m * 60000).toISOString();
    const ev = events.find((e) => e.kind === "REMINDER" && e.minutes_before === m && near(e.scheduled_at, at));
    let state: "sent" | "next" | "planned" | "missed";
    if (ev?.processed_at) state = "sent";
    else if (ev && at > now) { state = nextSet ? "planned" : "next"; nextSet = true; }
    else state = at > now ? "planned" : "missed";
    return { minutes_before: m, label: offsetLabel(m), at, state };
  });
}

export async function remindersData(env: Env, now = nowIso()) {
  const db = env.DB;
  const faults = await all<Fault>(db, `SELECT id, fault_number, site_fault_number, contractor, priority, eot_status, active_deadline, work_status,
      closure_status, ismm_status, location_remarks, location, trade, fault_type, created_at FROM faults WHERE ${LIVE_SQL} ORDER BY active_deadline`);
  const evs = await all<Ev>(db, `SELECT e.fault_id, e.kind, e.minutes_before, e.scheduled_at, e.processed_at, e.deadline_kind FROM sla_events e
      JOIN faults f ON f.id=e.fault_id WHERE f.${LIVE_SQL} AND e.cancelled=0`);
  const byFault = new Map<number, Ev[]>();
  for (const e of evs) (byFault.get(e.fault_id) ?? byFault.set(e.fault_id, []).get(e.fault_id)!).push(e);
  const counts: Record<Bucket, number> = { overdue: 0, h6: 0, h12: 0, h24: 0, h48: 0, later: 0 };
  const rows = faults.map((f) => {
    const key = f.eot_status === "APPROVED" ? "EOT" : f.priority;
    const left = minutesBetween(now, f.active_deadline), bucket = bucketOf(left);
    counts[bucket]++;
    const mine = byFault.get(f.id) ?? [];
    const steps = reminderSteps(f.active_deadline, key, mine, now);
    const overdueSent = mine.find((e) => e.kind === "OVERDUE" && e.processed_at)?.processed_at ?? null;
    return { id: f.id, fid: f.site_fault_number || f.fault_number, label: label(f), contractor: f.contractor, priority: f.priority, key,
      eot: f.eot_status, deadline: f.active_deadline, deadline_local: fmtLocal(f.active_deadline), minutes_left: Math.round(left), bucket,
      work_status: f.work_status, ready: f.closure_status === "READY", ismm_status: f.ismm_status,
      where: f.location_remarks || f.location || "", what: f.fault_type || f.trade || "", steps, overdue_alert_at: overdueSent };
  });
  const setting = async (k: string) => { const v = (await one<{ value: string }>(db, "SELECT value FROM settings WHERE key=?", k))?.value; try { return v ? JSON.parse(v) : null; } catch { return null; } };
  const ms = Date.parse(now);
  const urgentSoon = await nextUrgentReminder(env, now);
  return {
    now, rows, counts, urgent_open: rows.filter((r) => r.priority === "URGENT" && r.key !== "EOT").length,
    rules: { NORMAL: REMINDER_OFFSETS.NORMAL.map(offsetLabel), EOT: REMINDER_OFFSETS.EOT.map(offsetLabel), URGENT: REMINDER_OFFSETS.URGENT.map(offsetLabel) },
    digest: await setting("reminder_digest"), next_digest_at: nextRun(ms, SCHEDULE.digestEvery, SCHEDULE.digestAt),
    urgent_check: await setting("ismm_urgent_check"), next_urgent_check_at: nextRun(ms, SCHEDULE.urgentEvery, SCHEDULE.urgentAt),
    next_urgent_reminder_at: urgentSoon, ismm_on: env.ISMM_SYNC !== "off" && !!env.ISMM_EMAIL,
  };
}

/** When the next urgent-FID reminder is due (the urgent ISMM check runs just before it). */
export async function nextUrgentReminder(env: Env, now = nowIso()) {
  return (await one<{ at: string }>(env.DB, `SELECT MIN(e.scheduled_at) at FROM sla_events e JOIN faults f ON f.id=e.fault_id
      WHERE e.processed_at IS NULL AND e.cancelled=0 AND e.kind='REMINDER' AND e.deadline_kind='SLA' AND f.priority='URGENT' AND f.${LIVE_SQL} AND e.scheduled_at>?`, now))?.at ?? null;
}
/** An urgent reminder is due within the next few minutes: check ISMM first so a finished job is not reminded. */
export async function urgentReminderDue(env: Env, now = nowIso()) {
  const soon = new Date(Date.parse(now) + 3 * 60000).toISOString();
  return !!(await one(env.DB, `SELECT 1 FROM sla_events e JOIN faults f ON f.id=e.fault_id WHERE e.processed_at IS NULL AND e.cancelled=0
      AND e.kind='REMINDER' AND e.deadline_kind='SLA' AND f.priority='URGENT' AND f.${LIVE_SQL} AND e.scheduled_at<=? LIMIT 1`, soon));
}

/** The 12-hourly deadline summary: one alert listing what is overdue and what ends soonest; kept for the Reminders tab. */
export function digestMessage(rows: { label: string; minutes_left: number; bucket: Bucket; priority: string; key: string }[], at: string) {
  const c = (b: Bucket) => rows.filter((r) => r.bucket === b).length;
  const soon = rows.filter((r) => r.minutes_left > 0 && r.minutes_left <= 2880).sort((a, b) => a.minutes_left - b.minutes_left);
  const parts = [`${c("overdue")} overdue`, `${c("h6") + c("h12")} due within 12 h`, `${c("h24") + c("h48")} more within 2 days`];
  const list = soon.slice(0, 6).map((r) => `${r.label}${r.key === "URGENT" ? " (URGENT)" : r.key === "EOT" ? " (EOT)" : ""} ${fmtDur(r.minutes_left)} left`);
  const more = soon.length > 6 ? ` +${soon.length - 6} more` : "";
  return `Deadline check ${fmtLocal(at).slice(-5)}: ${parts.join(", ")}.` + (list.length ? ` Ending soonest: ${list.join("; ")}${more}.` : " Nothing ends in the next 2 days.")
    + (c("overdue") ? " See Reminders for the overdue list." : "");
}

export async function sendDigest(env: Env, now = nowIso()) {
  const d = await remindersData(env, now);
  if (!d.rows.length) { await putSettingDb(env, "reminder_digest", JSON.stringify({ at: now, message: "No open FIDs.", counts: d.counts })); return; }
  const message = digestMessage(d.rows, now);
  const level = d.counts.overdue || d.counts.h6 || d.counts.h12 ? "WARN" : "INFO";
  await notify(env.DB, message, level, null);
  await putSettingDb(env, "reminder_digest", JSON.stringify({ at: now, message, counts: d.counts }));
}
