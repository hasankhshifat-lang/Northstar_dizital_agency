import { describe, expect, it } from "vitest";
import { parseShiftReport } from "../src/shiftReport";

const REPORT = `07/12/2026 PM Shift

Completed FID:

14507
14627

Follow up FID :
**Must have to acknowledge fid at IBC groups( Building and M & E) also.
14173 DS Pending for materials.
14212 DS Request for EOT
14427 DS (don't close fid first)
14449 DS( need to replace jacketing)
14443 Horti

CBM :

12850 CBM -( Building) -(EOT Requested 7th October 2026). Quotation submitted.
13902 CBM -(Building) - (EOT Requested 13th November 2026) * EOT expired

DS :

10480 DS - (M&E) - (No EOT)
11465 DS - (M&E) - (EOT request till 14th August 2026)

NW :

BNL (Horti) :8

Others :

1. Escorting for mobile toilet cleaners.
2. Daily inspections.`;

describe("parseShiftReport", () => {
  const p = parseShiftReport(REPORT);
  const get = (n: string) => p.items.filter((i) => i.n === n);
  it("reads the header", () => { expect(p.shift_date).toBe("2026-12-07"); expect(p.shift).toBe("NIGHT"); });
  it("reads the lists", () => {
    expect(p.items.filter((i) => i.list === "completed").map((i) => i.n)).toEqual(["14507", "14627"]);
    expect(get("14173")[0]).toMatchObject({ list: "followup", contractor: "DS", note: "Pending for materials." });
    expect(get("14443")[0].contractor).toBe("Horticulture");
    expect(get("14449")[0].note).toBe("need to replace jacketing");
    expect(get("14212")[0].eot?.kind).toBe("needed");
  });
  it("reads the contractor lists", () => {
    expect(get("12850")[0]).toMatchObject({ list: "contractor", section: "CBM", contractor: "CBM", trade: "Building", note: "EOT Requested 7th October 2026. Quotation submitted." });
    expect(get("12850")[0].eot).toEqual({ kind: "requested", text: "EOT Requested 7th October 2026" });
    expect(get("13902")[0].eot?.kind).toBe("expired");
    expect(get("10480")[0]).toMatchObject({ trade: "M&E", note: "No EOT" });
    expect(get("10480")[0].eot?.kind).toBe("none");
    expect(get("11465")[0].eot?.text).toBe("EOT request till 14th August 2026");
  });
  it("keeps notes and others", () => {
    expect(p.notes[0]).toMatch(/acknowledge fid at IBC/);
    expect(p.others).toEqual(["Escorting for mobile toilet cleaners.", "Daily inspections."]);
    expect(p.unread).toEqual([]);
  });
});

describe("ATT = ESS (owner 2026-12-08)", () => {
  it("reads ATT as ESS", () => {
    const p = parseShiftReport("ATT :\n14600 ATT - pending\n14601 - sensor");
    expect(p.items.map((i) => i.contractor)).toEqual(["ESS", "ESS"]);
    expect(p.items[0].section).toBe("ESS");
  });
});
