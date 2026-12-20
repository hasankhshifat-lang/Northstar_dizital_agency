import { addHours, addMinutes, minutesBetween } from "./time";

export const SLA_HOURS = { URGENT: 4, NORMAL: 48 } as const;
// Owner 2026-12-20 (second change): remind only normal FIDs and FIDs with an approved EOT (urgent ones too once in EOT).
// EOT deadlines from 2 days before; normal FIDs (48 h deadline) 1 day, 12 h and 6 h before. Urgent FIDs: no reminders.
export const REMINDER_OFFSETS: Record<string, number[]> = {
  URGENT: [],
  NORMAL: [1440, 720, 360],
  EOT: [2880, 1440, 720, 360],
};
/** Which deadlines get reminders and the overdue alert: "NORMAL" (normal FID) and "EOT" (any FID with an approved EOT). */
export const remindsFor = (key: string) => key === "NORMAL" || key === "EOT";
// One OVERDUE alert when a deadline passes; after that, overdue FIDs are listed in the 12-hourly deadline summary
// (no repeats: 59 of 61 open FIDs were overdue on 2026-12-20, and repeats every minute-check would flood the alerts).

export const deadlineFor = (createdAt: string, priority: "URGENT" | "NORMAL") => addHours(createdAt, SLA_HOURS[priority]);

export type PlannedEvent = { kind: "REMINDER" | "OVERDUE"; minutes_before: number; scheduled_at: string };

/** Reminders still in the future, plus the overdue moment (now, if the deadline already passed). */
export function planEvents(deadline: string, key: string, now: string): PlannedEvent[] {
  const out: PlannedEvent[] = [];
  if (!remindsFor(key)) return out; // urgent FIDs without an EOT: no reminders
  for (const m of REMINDER_OFFSETS[key]) {
    const at = addMinutes(deadline, -m);
    if (at > now) out.push({ kind: "REMINDER", minutes_before: m, scheduled_at: at });
  }
  out.push({ kind: "OVERDUE", minutes_before: 0, scheduled_at: deadline > now ? deadline : now });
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
