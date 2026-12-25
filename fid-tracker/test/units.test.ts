import { describe, expect, it } from "vitest";
import { classifyPriority, detectStatus, extractFaultRefs, normaliseIsmmStatus, parseIsmmBlocks, parseTechReports } from "../src/parsers";
import { deadlineFor, planEvents, slaStatus, slaKey } from "../src/sla";
import { fmtLocal, fromLocal, parseFormDate, parseIsmmDate, shiftFor } from "../src/time";
import { FORM, NORMAL_TWO, URGENT_APP } from "./samples";

describe("ISMM text", () => {
  it("reads the website/email layout (two faults)", () => {
    const [a, b] = parseIsmmBlocks(NORMAL_TWO);
    expect(a.fault_number).toBe("FID107678");
    expect(a.site_fault_number).toBe("MHA-ICA1-FID14524");
    expect(a.ismm_id).toBe(107678);
    expect(a.fault_type).toBe("Other: Wall fan blocking the cannel door");
    expect(a.description).toBe("");
    expect(a.location).toBe("MHA ICA - Tuas Checkpoint");
    expect(a.priority_raw).toBe("Priority 3 - Normal");
    expect(b.location).toBe("MHA ICA - Tuas Checkpoint > Admin Block > Level 1");
  });
  it("reads the app layout (urgent sample)", () => {
    const [u] = parseIsmmBlocks(URGENT_APP);
    expect(u.fault_number).toBe("FID107600");
    expect(u.site_fault_number).toBe("MHA-ICA1-FID14511");
    expect(u.trade).toBe("Security");
    expect(u.category).toBe("Vehicle Barrier System");
    expect(u.fault_type).toBe("");
    expect(u.impact).toBe("Affecting Public");
    expect(u.location).toBe("MHA ICA - Tuas Checkpoint > A6 Cargo Zone");
    expect(u.location_remarks).toBe("A6 Cargo Booth 11");
    expect(u.priority_raw).toBe("Priority 2 - Urgent");
    expect(u.created_date).toBe("7 December 26 12:33 PM");
    expect(u.ismm_url).toBe("https://ismm-midland.sg/app/fault/107600");
  });
  it("dates in both layouts (Singapore time)", () => {
    expect(parseIsmmDate("2026-12-07 20:31:35")).toBe("2026-12-07T12:31:35.000Z");
    expect(parseIsmmDate("7 December 26 12:33 PM")).toBe("2026-12-07T04:33:00.000Z");
    expect(parseIsmmDate("7 Dec 2026 12:05 AM")).toBe("2026-12-06T16:05:00.000Z");
    expect(parseIsmmDate("rubbish")).toBeNull();
    expect(parseFormDate("07/12/26")).toBe("2026-12-07");
  });
  it("priority", () => {
    expect(classifyPriority("Priority 3 - Normal")).toEqual(["NORMAL", false]);
    expect(classifyPriority("Priority 2 - Urgent")).toEqual(["URGENT", false]);
    expect(classifyPriority("something")).toEqual(["URGENT", true]);
  });
  it("ISMM statuses", () => {
    expect(normaliseIsmmStatus("aknowledge")).toBe("Acknowledged");
    expect(normaliseIsmmStatus("reapond onsite")).toBe("Responded on Site");
    expect(normaliseIsmmStatus("ra conducted")).toBe("RA Conducted");
    expect(normaliseIsmmStatus("work started")).toBe("Work Started");
    expect(normaliseIsmmStatus("work completed")).toBe("Work Completed");
  });
});

describe("deadlines", () => {
  it("urgent sample: 4 h from 12:33 PM -> 16:33", () => {
    const created = parseIsmmDate("7 December 26 12:33 PM")!;
    expect(fmtLocal(deadlineFor(created, "URGENT"))).toBe("07 Dec 16:33");
  });
  it("critical: 1 h, one reminder at 30 min left (owner 2026-12-25)", () => {
    expect(slaKey("URGENT", "Priority 1 - Critical")).toBe("CRITICAL");
    expect(slaKey("URGENT", "Priority 2 - Urgent")).toBe("URGENT");
    expect(slaKey("URGENT", "something")).toBe("URGENT");
    expect(slaKey("NORMAL", "Priority 3 - Normal")).toBe("NORMAL");
    const created = fromLocal(2026, 12, 7, 12, 0), d = deadlineFor(created, "CRITICAL");
    expect(d).toBe(fromLocal(2026, 12, 7, 13, 0));
    expect(planEvents(d, "CRITICAL", created).map((e) => [e.kind, e.minutes_before])).toEqual([["REMINDER", 30]]);
  });
  it("normal: 48 h", () => expect(fmtLocal(deadlineFor(parseIsmmDate("2026-12-07 22:25:39")!, "NORMAL"))).toBe("09 Dec 22:25"));
  it("reminders skip the past; overdue now if already late", () => {
    const d = fromLocal(2026, 12, 7, 16, 33);
    expect(planEvents(d, "NORMAL", fromLocal(2026, 12, 7, 3, 0)).map((e) => e.minutes_before)).toEqual([720, 360, 0]);
    expect(planEvents(d, "URGENT", fromLocal(2026, 12, 7, 15, 0)).map((e) => e.minutes_before)).toEqual([60, 30]); // urgent: 1 h + 30 min left, no overdue
    const late = planEvents(d, "NORMAL", fromLocal(2026, 12, 7, 18, 0));
    expect(late).toHaveLength(1);
    expect(late[0].scheduled_at).toBe(fromLocal(2026, 12, 7, 18, 0));
  });
  it("sla status", () => {
    const f = { closure_status: "NOT_READY", closed_at: null, created_at: fromLocal(2026, 12, 7, 12, 33), active_deadline: fromLocal(2026, 12, 7, 16, 33) };
    expect(slaStatus(f, fromLocal(2026, 12, 7, 13, 0))).toBe("ON_TRACK");
    expect(slaStatus(f, fromLocal(2026, 12, 7, 15, 45))).toBe("DUE_SOON");
    expect(slaStatus(f, fromLocal(2026, 12, 7, 17, 0))).toBe("OVERDUE");
  });
  it("shifts", () => {
    expect(shiftFor(fromLocal(2026, 12, 7, 7, 59))).toEqual({ date: "2026-12-06", shift: "NIGHT" });
    expect(shiftFor(fromLocal(2026, 12, 7, 8, 0))).toEqual({ date: "2026-12-07", shift: "DAY" });
    expect(shiftFor(fromLocal(2026, 12, 8, 1, 0))).toEqual({ date: "2026-12-07", shift: "NIGHT" });
  });
});

describe("technician messages", () => {
  it("refs", () => {
    const refs = extractFaultRefs("MHA-ICA1-FID14527 done. FID 107678 checked, FID Number: 14524");
    expect(refs).toEqual([{ site: "MHA-ICA1-FID14527", digits: "14527" }, { digits: "107678" }, { digits: "14524" }]);
  });
  it("report form + remark", () => {
    expect(parseTechReports(FORM("Job complete"))[0]).toMatchObject({ ref: "14526", status: "COMPLETED", status_note: null });
    expect(parseTechReports(FORM("pending"))[0].status).toBe("PENDING_MATERIAL");
    expect(parseTechReports(FORM("need eot"))[0].status).toBe("EOT_NEEDED");
    const r = parseTechReports(FORM("Job complete/pending/need eot"))[0];
    expect(r.status).toBe("COMPLETED");
    expect(r.status_note).toContain("all options");
  });
  it("two forms in one message", () => {
    const rs = parseTechReports(FORM("Job complete") + "\n\n" + FORM("pending", "14524"));
    expect(rs.map((r) => [r.ref, r.status])).toEqual([["14526", "COMPLETED"], ["14524", "PENDING_MATERIAL"]]);
  });
  it("free text status", () => {
    expect(detectStatus("attended, fan shifted, pending bracket material")[0]).toBe("PENDING_MATERIAL");
    expect(detectStatus("photo attached")[0]).toBeNull();
  });
});
