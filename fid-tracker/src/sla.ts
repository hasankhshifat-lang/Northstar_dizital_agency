import { addHours, addMinutes, minutesBetween } from "./time";

export const SLA_HOURS = { URGENT: 4, NORMAL: 48 } as const;
export const REMINDER_OFFSETS: Record<string, number[]> = {
  URGENT: [120, 60, 30, 15],
  NORMAL: [1440, 720, 360, 120, 60],
  EOT: [1440, 360, 120, 60],
};
// Reminders are sent once an hour (owner 2026-12-08), so overdue repeats are at least hourly.
export const OVERDUE_REPEAT_MINUTES: Record<string, number> = { URGENT: 60, NORMAL: 120, EOT: 60 };

export const deadlineFor = (createdAt: string, priority: "URGENT" | "NORMAL") => addHours(createdAt, SLA_HOURS[priority]);

export type PlannedEvent = { kind: "REMINDER" | "OVERDUE"; minutes_before: number; scheduled_at: string };

/** Reminders still in the future, plus the overdue moment (now, if the deadline already passed). */
export function planEvents(deadline: string, key: string, now: string): PlannedEvent[] {
  const out: PlannedEvent[] = [];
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
