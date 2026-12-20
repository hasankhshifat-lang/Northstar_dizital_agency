import { addHours, addMinutes, minutesBetween } from "./time";

export const SLA_HOURS = { URGENT: 4, NORMAL: 48 } as const;
// Owner 2026-12-20: EOT deadlines from 2 days before; normal FIDs (48 h deadline) 1 day, 12 h and 6 h before.
// Owner 2026-12-21: urgent FIDs without an approved EOT (4 h deadline) every hour, the last at 30 min left: 3 h, 2 h, 1 h, 30 min.
// Once an urgent FID's EOT is approved it follows the EOT times.
export const REMINDER_OFFSETS: Record<string, number[]> = {
  URGENT: [180, 120, 60, 30],
  NORMAL: [1440, 720, 360],
  EOT: [2880, 1440, 720, 360],
};
/** Which deadlines get reminders: all of them ("URGENT" = urgent FID without an approved EOT, "NORMAL", "EOT"). */
export const remindsFor = (key: string) => key === "URGENT" || key === "NORMAL" || key === "EOT";
/** Which get the one overdue alert: normal FIDs and FIDs in EOT (urgent ones end with the 30-minute reminder, as asked). */
export const overdueAlertFor = (key: string) => key === "NORMAL" || key === "EOT";
// One OVERDUE alert when a deadline passes; after that, overdue FIDs are listed in the 12-hourly deadline summary
// (no repeats: 59 of 61 open FIDs were overdue on 2026-12-20, and repeats every minute-check would flood the alerts).

export const deadlineFor = (createdAt: string, priority: "URGENT" | "NORMAL") => addHours(createdAt, SLA_HOURS[priority]);

export type PlannedEvent = { kind: "REMINDER" | "OVERDUE"; minutes_before: number; scheduled_at: string };

/** Reminders still in the future, plus the overdue moment (now, if the deadline already passed). */
export function planEvents(deadline: string, key: string, now: string): PlannedEvent[] {
  const out: PlannedEvent[] = [];
  if (!remindsFor(key)) return out;
  for (const m of REMINDER_OFFSETS[key]) {
    const at = addMinutes(deadline, -m);
    if (at > now) out.push({ kind: "REMINDER", minutes_before: m, scheduled_at: at });
  }
  if (overdueAlertFor(key)) out.push({ kind: "OVERDUE", minutes_before: 0, scheduled_at: deadline > now ? deadline : now });
  return out;
}

export function slaStatus(f: { closure_status: string; closed_at: string | null; active_deadline: string; created_at: string }, now: string) {
  if (f.closure_status === "CLOSED") return (f.closed_at ?? now) <= f.active_deadline ? "MET" : "MISSED";
  const left = minutesBetween(now, f.active_deadline);
  if (left <= 0) return "OVERDUE";
  const total = minutesBetween(f.created_at, f.active_deadline);
  if (left <= 60 || left <= total * 0.25) return "DUE_SOON";
  return "ON_TRACK";
}
