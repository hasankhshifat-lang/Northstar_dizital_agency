import { describe, expect, it } from "vitest";
import { parseEotApproved, setOffset } from "../src/time";

describe("EOT written in ISMM text", () => {
  setOffset(480);
  const ref = "2026-11-23T00:00:00.000Z";
  it("reads the common forms as end of that day, Singapore time", () => {
    expect(parseEotApproved("Highbay light faulty\nEOT approved till 10 Dec 2026", ref)).toBe("2026-12-10T15:59:00.000Z");
    expect(parseEotApproved("FSA. broken tiles\nEOT approved till 11 DEC 2026", ref)).toBe("2026-12-11T15:59:00.000Z");
    expect(parseEotApproved("eot approved until 5/12/26", ref)).toBe("2026-12-05T15:59:00.000Z");
    expect(parseEotApproved("EOT Approved to 3rd January", ref)).toBe("2027-01-03T15:59:00.000Z");
  });
  it("ignores text without an approved EOT date", () => {
    expect(parseEotApproved("Need EOT for parts", ref)).toBeNull();
    expect(parseEotApproved("EOT requested till 10 Dec", ref)).toBeNull();
    expect(parseEotApproved("aircon leaking", ref)).toBeNull();
    expect(parseEotApproved(null, ref)).toBeNull();
  });
});
