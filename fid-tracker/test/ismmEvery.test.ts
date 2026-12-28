import { describe, it, expect } from "vitest";
import { ismmEvery } from "../src/services";

describe("timed ISMM check", () => {
  it("is off at 0 or when not set", () => {
    expect(ismmEvery({ ISMM_SYNC_EVERY_MIN: "0" })).toBe(0);
    expect(ismmEvery({})).toBe(0);
  });
  it("runs at the given interval, never under 5 minutes", () => {
    expect(ismmEvery({ ISMM_SYNC_EVERY_MIN: "240" })).toBe(240);
    expect(ismmEvery({ ISMM_SYNC_EVERY_MIN: "1" })).toBe(5);
  });
});
