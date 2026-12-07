import { describe, expect, it } from "vitest";
import { ismmStage } from "../src/ismmSync";
import { statusLabel } from "../src/ismmIndex";

describe("ismmStage", () => {
  it("treats an approved cancel flag as Cancelled whatever latest_status says", () => {
    expect(ismmStage("site_reached", "approved")).toBe("Cancelled");
    expect(ismmStage("fault_responded", "approved")).toBe("Cancelled");
  });
  it("treats user_acknowledged as Work Completed", () => expect(ismmStage("user_acknowledged", null)).toBe("Work Completed"));
  it("keeps open stages open, including a cancel that is only requested", () => {
    expect(ismmStage("site_reached", null)).toBe("Responded on Site");
    expect(ismmStage("fault_responded", "requested")).toBe("Acknowledged");
    expect(ismmStage("cancel_fault_requested", "requested")).toBeNull();
  });
  it("labels the search results the same way", () => {
    expect(statusLabel("site_reached", "approved")).toBe("Cancelled (approved)");
    expect(statusLabel("fault_responded", "requested")).toBe("Fault Acknowledged · cancel requested");
    expect(statusLabel("user_acknowledged")).toBe("Work Completed (user acknowledged)");
  });
});

import { label } from "../src/services";
describe("alert label", () => {
  it("adds the contractor when set", () => {
    expect(label({ id: 1, site_fault_number: "MHA-ICA1-FID14420", contractor: "DS" })).toBe("MHA-ICA1-FID14420 [DS]");
    expect(label({ id: 2, site_fault_number: null, fault_number: "FID107600", contractor: null })).toBe("FID107600");
  });
});
