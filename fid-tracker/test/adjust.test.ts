import { describe, expect, it } from "vitest";
import { parseShiftReport, planTracking } from "../src/shiftReport";

const items = parseShiftReport(`22/12/2026 AM Shift
Completed FID:
14700
Follow up FID :
14701 DS Pending
14702 DS Pending
14703 DS Pending
14704 DS Pending
14705 DS Pending`).items;
const at = "2026-12-22T11:50:00.000Z";
const f = (n: number, closure_status = "NOT_READY", created_at = "2026-12-20T00:00:00.000Z", priority = "NORMAL") => ({ id: n, site_fault_number: `MHA-ICA1-FID${n}`, fault_number: `FID${n + 90000}`,
  contractor: "DS", priority, location: "L1", description: "x", created_at, active_deadline: at, closure_status, eot_status: "NONE", ismm_status: "Responded on Site" });
const x = (n: number, status_code: string) => ({ fault_number: `FID${n + 90000}`, site_fault_number: `MHA-ICA1-FID${n}`, status_code, cancel_flag: null, location: null, description: null });

describe("planTracking", () => {
  const p = planTracking(items, [f(14700), f(14701), f(14702, "UNTRACKED"), f(14710, "NOT_READY", undefined, "URGENT"), f(14711, "CLOSED"), f(14712, "UNTRACKED"), f(14720, "NOT_READY", "2026-12-22T12:10:00.000Z")],
    [x(14702, "site_reached"), x(14703, "site_reached"), x(14704, "work_completed")], at);
  it("stops only open FIDs the report does not mention", () => { expect(p.stop.map((r) => r.id)).toEqual([14710]); expect(p.stop[0].urgent).toBe(true); });
  it("keeps every FID in the report, completed list included", () => expect(p.keep).toBe(2));
  it("starts reported FIDs that are not tracked", () => expect(p.start.map((r) => [r.fid, r.id, r.ismm_id])).toEqual([["FID14702", 14702, 104702], ["FID14703", null, 104703]]));
  it("never drops a FID raised after the report", () => expect(p.newer.map((r) => r.fid)).toEqual(["FID14720"]));
  it("reports finished and unknown numbers apart", () => { expect(p.finished).toEqual(["FID14704"]); expect(p.unknown).toEqual(["FID14705"]); });
});
