import { describe, expect, it } from "vitest";
import { bucketOf, digestMessage, fmtDur, isRunMinute, nextRun, offsetLabel, reminderSteps, SCHEDULE } from "../src/reminders";
import { planEvents, REMINDER_OFFSETS } from "../src/sla";

describe("reminder times (owner 2026-12-20)", () => {
  it("EOT from 2 days before; normal 1 day, 12 h, 6 h; urgent (no EOT) 3 h, 2 h, 1 h, 30 min", () => {
    expect(REMINDER_OFFSETS.EOT).toEqual([2880, 1440, 720, 360]);
    expect(REMINDER_OFFSETS.NORMAL).toEqual([1440, 720, 360]);
    expect(REMINDER_OFFSETS.EOT.map(offsetLabel)).toEqual(["2 days before", "1 day before", "12 h before", "6 h before"]);
    expect(REMINDER_OFFSETS.URGENT).toEqual([180, 120, 60, 30]);
    expect(REMINDER_OFFSETS.URGENT.map(offsetLabel)).toEqual(["3 h before", "2 h before", "1 h before", "30 min before"]);
    // 2.5 h left: the 3 h point has passed, so 2 h, 1 h and 30 min; no overdue alert after the last one
    expect(planEvents("2026-12-21T04:00:00.000Z", "URGENT", "2026-12-21T01:30:00.000Z").map((e) => [e.kind, e.minutes_before, e.scheduled_at]))
      .toEqual([["REMINDER", 120, "2026-12-21T02:00:00.000Z"], ["REMINDER", 60, "2026-12-21T03:00:00.000Z"], ["REMINDER", 30, "2026-12-21T03:30:00.000Z"]]);
    expect(planEvents("2026-12-21T04:00:00.000Z", "URGENT", "2026-12-21T05:00:00.000Z")).toEqual([]); // already late: nothing
  });
  it("plans only future reminders, then the overdue moment", () => {
    const ev = planEvents("2026-12-25T04:00:00.000Z", "EOT", "2026-12-22T00:00:00.000Z"); // 3 days 4 h left
    expect(ev.map((e) => [e.kind, e.minutes_before, e.scheduled_at])).toEqual([
      ["REMINDER", 2880, "2026-12-23T04:00:00.000Z"], ["REMINDER", 1440, "2026-12-24T04:00:00.000Z"],
      ["REMINDER", 720, "2026-12-24T16:00:00.000Z"], ["REMINDER", 360, "2026-12-24T22:00:00.000Z"], ["OVERDUE", 0, "2026-12-25T04:00:00.000Z"]]);
    expect(planEvents("2026-12-21T04:00:00.000Z", "NORMAL", "2026-12-20T20:00:00.000Z").map((e) => e.minutes_before)).toEqual([360, 0]);
  });
});

describe("schedule", () => {
  it("summary at 08:10 and 20:10 Singapore, ISMM read at 08:02 and 20:02", () => {
    expect(nextRun(Date.parse("2026-12-20T09:41:00Z"), SCHEDULE.digestEvery, SCHEDULE.digestAt)).toBe("2026-12-20T12:10:00.000Z"); // 20:10 SGT
    expect(nextRun(Date.parse("2026-12-20T12:10:00Z"), SCHEDULE.digestEvery, SCHEDULE.digestAt)).toBe("2026-12-20T12:10:00.000Z");
    expect(nextRun(Date.parse("2026-12-20T12:11:00Z"), SCHEDULE.digestEvery, SCHEDULE.digestAt)).toBe("2026-12-21T00:10:00.000Z"); // 08:10 SGT
    expect(nextRun(Date.parse("2026-12-20T09:41:00Z"), 720, SCHEDULE.ismmAt)).toBe("2026-12-20T12:02:00.000Z");
    expect(isRunMinute(Date.parse("2026-12-21T00:10:30Z"), 720, 10)).toBe(true);
    expect(isRunMinute(Date.parse("2026-12-21T00:11:00Z"), 720, 10)).toBe(false);
  });
});

describe("tab helpers", () => {
  it("buckets and durations", () => {
    expect([-5, 0, 200, 600, 1000, 2000, 5000].map(bucketOf)).toEqual(["overdue", "overdue", "h6", "h12", "h24", "h48", "later"]);
    expect([25, 320, 1500, 2885].map(fmtDur)).toEqual(["25m", "5h 20m", "1d 1h", "2d 0h"]);
  });
  it("reminder steps: sent, next, planned, missed", () => {
    const deadline = "2026-12-22T12:00:00.000Z", now = "2026-12-21T06:00:00.000Z"; // 30 h left
    const at = (m: number) => new Date(Date.parse(deadline) - m * 60000).toISOString();
    const evs = [
      { fault_id: 1, kind: "REMINDER", minutes_before: 1440, scheduled_at: at(1440), processed_at: null, deadline_kind: "SLA" },
      { fault_id: 1, kind: "REMINDER", minutes_before: 720, scheduled_at: at(720), processed_at: null, deadline_kind: "SLA" },
      { fault_id: 1, kind: "REMINDER", minutes_before: 360, scheduled_at: at(360), processed_at: null, deadline_kind: "SLA" },
    ];
    expect(reminderSteps(deadline, "EOT", evs, now).map((s) => s.state)).toEqual(["missed", "next", "planned", "planned"]);
    evs[0].processed_at = now as any; // 1 day before was sent
    expect(reminderSteps(deadline, "EOT", evs, "2026-12-21T12:05:00.000Z").map((s) => s.state)).toEqual(["missed", "sent", "next", "planned"]);
    expect(reminderSteps(deadline, "URGENT", evs, now).map((s) => s.label)).toEqual(["3 h before", "2 h before", "1 h before", "30 min before"]);
  });
  it("summary message", () => {
    const msg = digestMessage([
      { label: "FID1", minutes_left: -100, bucket: "overdue", priority: "NORMAL", key: "NORMAL" },
      { label: "FID2", minutes_left: 300, bucket: "h6", priority: "NORMAL", key: "NORMAL" },
      { label: "FIDU", minutes_left: 100, bucket: "h6", priority: "URGENT", key: "URGENT", reminded: false },
      { label: "FID3", minutes_left: 2000, bucket: "h48", priority: "NORMAL", key: "EOT" },
    ], "2026-12-20T12:10:00.000Z");
    expect(msg).toBe("Deadline check 20:10: 1 overdue, 1 due within 12 h, 1 more within 2 days. Ending soonest: FID2 5h 00m left; FID3 (EOT) 1d 9h left. See Reminders for the overdue list.");
  });
});
