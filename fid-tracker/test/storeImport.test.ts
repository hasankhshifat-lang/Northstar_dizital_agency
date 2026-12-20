import { describe, it, expect } from "vitest";
import { planImport, type StoreItem } from "../src/storeImport";

const items: StoreItem[] = [
  { id: 1, name: "LED tube 4ft", code: "TCP-LED", category: "Electrical", unit: "pcs", qty: 10, min_qty: 3, location: "B2", note: null },
  { id: 2, name: "Silicone sealant", code: null, category: "Building", unit: "tube", qty: 4, min_qty: 2, location: null, note: null },
  { id: 3, name: "Fuse 10A", code: "F10", category: null, unit: "pcs", qty: 50, min_qty: 0, location: null, note: null },
];

describe("planImport", () => {
  it("adds new items and matches existing by code or name", () => {
    const p = planImport([
      { name: "Cable ties", qty: "100", unit: "pack", min_qty: 10 },
      { code: "tcp-led", qty: 7 },
      { name: "silicone SEALANT", code: "SIL-1", qty: 4 },
    ], items, "count");
    expect(p.map(r => r.action)).toEqual(["add", "update", "update"]);
    expect(p[0]).toMatchObject({ kind: "NEW", qty: 100, delta: 100, set: { unit: "pack", min_qty: 10 } });
    expect(p[1]).toMatchObject({ id: 1, kind: "COUNT", qty: 7, delta: -3 });
    expect(p[2]).toMatchObject({ id: 2, code: "SIL-1", delta: 0 });
    expect(p[2].changes).toEqual(["code → SIL-1"]);
  });
  it("receive adds, details leaves quantity alone, same is unchanged", () => {
    expect(planImport([{ code: "F10", qty: "1,200" }], items, "receive")[0]).toMatchObject({ kind: "IN", qty: 1250, delta: 1200 });
    expect(planImport([{ code: "F10", qty: 1, location: "A1" }], items, "details")[0]).toMatchObject({ action: "update", delta: 0, changes: ["shelf → A1"] });
    expect(planImport([{ code: "F10", qty: 50 }], items, "count")[0].action).toBe("same");
    expect(planImport([{ name: "Fuse 10A", qty: "50 pcs" }], items, "count")[0].action).toBe("same");
  });
  it("blank rows are skipped, bad rows are errors", () => {
    const p = planImport([
      {},
      { name: "X", qty: "lots" },
      { name: "Y", qty: -1 },
      { code: "NOPE" },
      { name: "Cable ties" }, { name: "cable ties" },
      { name: "Z", code: "F10" },
      // F10 is now row 8
      { name: "Fuse 10A", code: "F99" },
      { code: "F10", qty: 1 }, { name: "Fuse 10A" },
      { name: "A", code: "NEW1" }, { name: "B", code: "new1" },
    ], items, "count");
    expect(p.map(r => r.action)).toEqual(["skip", "error", "error", "error", "add", "error", "update", "error", "error", "error", "add", "error"]);
    expect(p[3].error).toMatch(/no item name/);
    expect(p[5].error).toMatch(/also on row 6/);
    expect(p[6].changes).toEqual(["name → Z"]); // the code is the key, so a new name in the file renames the item
    expect(p[7].error).toMatch(/already in the list with code F10/);
    expect(p[8].error).toMatch(/same item as row 8/);
    expect(p[9].error).toMatch(/same item as row 8/);
    expect(p[11].error).toMatch(/also on row/);
  });
  it("uses sheet line numbers", () => {
    expect(planImport([{ line: 7, name: "Q", qty: "x" }], items, "count")[0].line).toBe(7);
    expect(planImport([{ name: "Q" }, { name: "R" }], items, "count").map(r => r.line)).toEqual([2, 3]);
  });
});
