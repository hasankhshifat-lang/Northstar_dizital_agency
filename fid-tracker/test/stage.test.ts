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

import { isExcludedFault, approvalExcluded } from "../src/services";
describe("lift / CCTV exclusion", () => {
  it("skips lift and CCTV faults only", () => {
    expect(isExcludedFault({ trade: "Mechanical", category: "Lift / Crane Hoist - Passenger / Goods Lift" })).toBe("lift");
    expect(isExcludedFault({ trade: "Security", category: "CCTV", fault_type: "No display" })).toBe("CCTV");
    expect(isExcludedFault({ trade: "Electrical", category: "Distribution Board", description: "Power trip affecting CCTV camera" })).toBe("CCTV");
    expect(isExcludedFault({ trade: "Security", category: "Vehicle Barrier System", description: "Barrier arm not lifting" })).toBeNull();
    expect(isExcludedFault({ trade: "Electrical", category: "Lighting", description: "Lights at lift lobby flickering" })).toBeNull();
    expect(isExcludedFault({ trade: "Security", category: "Door Access", fault_type: "Card reader faulty" })).toBe("door access");
    expect(isExcludedFault({ trade: "Security", category: "Panic Alarm" })).toBe("panic alarm");
    expect(isExcludedFault({ trade: "Building", category: "Door / Gate", description: "door access corridor hinge loose" })).toBeNull();
    expect(isExcludedFault({ trade: "Security", category: "Crash Barrier System", description: "Mobile crash barrier right side broken" })).toBe("mobile crash barrier");
    expect(isExcludedFault({ trade: "Security", category: "Crash Barrier System", description: "PLC battery to replace for MCB A15 at OP 8" })).toBe("mobile crash barrier");
    expect(isExcludedFault({ trade: "Security", category: "Vehicle Barrier System", description: "Mobile crash barrier not raised during lock down" })).toBe("mobile crash barrier");
    expect(isExcludedFault({ trade: "Security", category: "Crash Barrier System", description: "OP8 Bikes Mobile Crash Barrirer cannot be raised." })).toBe("mobile crash barrier");
    // cat claws share the ISMM category but are ours; "MCB" outside the category is a circuit breaker
    expect(isExcludedFault({ trade: "Security", category: "Crash Barrier System", description: "Cat claw at OP 5 unable to go up" })).toBeNull();
    expect(isExcludedFault({ trade: "Electrical", category: "Distribution Board", description: "MCB32A faulty" })).toBeNull();
    expect(isExcludedFault({ trade: "Security", category: "Vehicle Barrier System", description: "Exit DAB unable to lower down" })).toBeNull();
  });
});

import { contractorFor } from "../src/services";
describe("contractorFor (owner 2026-12-08)", () => {
  const c = (trade: string, category: string, description = "") => contractorFor({ trade, category, description });
  it("assigns by type", () => {
    expect(c("ACMV", "HVAC - Air Conditioning System")).toBe("DS");
    expect(c("Electrical", "Lighting")).toBe("DS");
    expect(c("Plumbing and Sanitary", "Tap")).toBe("DS");
    expect(c("Cleaning", "Wet Floor")).toBe("Nationwell");
    expect(c("Building", "Ceiling")).toBe("CBM");
    expect(c("Fire", "Fire Hydrant")).toBe("DS");
    expect(c("Fire", "Fire Extinguisher")).toBe("DS");
    expect(c("Fire", "Hose Reel")).toBe("DS");
    expect(c("Fire", "Sprinkler Pipe")).toBe("DS");
    expect(c("Fire", "Fire Alarm System")).toBe("Multron");
    expect(c("Security", "Vehicle Barrier System")).toBe("TC");
    expect(c("Security", "Crash Barrier System")).toBe("TC");
    expect(c("Security", "Others", "Catclaw at lane 3 stuck")).toBe("TC");
    expect(c("Others", "Pest Control", "")).toBe("X-Terminate");
    expect(c("Building", "Others", "Termite found at door frame")).toBe("X-Terminate");
    expect(c("Horticulture", "Tree, Palm")).toBe("Horticulture");
    expect(c("Electrical", "Traffic Light")).toBe("ESS");
    expect(c("Security", "Others", "ATS sensor not detecting")).toBe("ESS");
    expect(c("Communications", "PABX")).toBe("Agappe");
    expect(c("Security", "Intercom")).toBe("Agappe");
  });
  it("leaves unmatched types empty", () => {
    expect(c("Security", "Door Access")).toBeNull();
    expect(c("Security", "Panic Alarm")).toBeNull();
    expect(c("Building", "Road / Interlocking Tiles", "near the street")).toBe("CBM");
  });
});

describe("pending approval exclusions", () => {
  it("keeps mobile crash barrier, lift, CCTV, door access and panic alarm FIDs out", () => {
    expect(approvalExcluded({ category: "Lift / Crane Hoist - Passenger / Goods Lift", description: "Lift door sensor faulty" })).toBe("lift");
    expect(approvalExcluded({ category: "CCTV", fault_type: "No display" })).toBe("CCTV");
    expect(approvalExcluded({ category: "Crash Barrier System", description: "MCB unable to raise up" })).toBe("mobile crash barrier");
    expect(approvalExcluded({ text: "CCTV camera need replacement, pending for approval" })).toBe("CCTV");
    expect(approvalExcluded({ category: "Door Access", fault_type: "Card reader faulty" })).toBe("door access");
    expect(approvalExcluded({ category: "Panic Alarm" })).toBe("panic alarm");
    expect(approvalExcluded({ text: "door access card reader need replacement, pending approval" })).toBe("door access");
    expect(approvalExcluded({ category: "Crash Barrier System", description: "Cat claw unable to lift up" })).toBeNull();
    expect(approvalExcluded({ text: "cat claw unable to lift up, pending approval" })).toBeNull();
    expect(approvalExcluded({ category: "Ceiling", description: "Ceiling leaking" })).toBeNull();
  });
});
