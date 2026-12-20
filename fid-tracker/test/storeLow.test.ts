import { describe, it, expect } from "vitest";
import { lowReport, type LowItem } from "../src/storeLow";

const it_ = (id: number, name: string, qty: number, min_qty: number): LowItem => ({ id, name, code: null, category: null, unit: "pcs", qty, min_qty, location: null });
const items = [it_(1, "Out with level", 0, 5), it_(2, "Low", 2, 5), it_(3, "At level", 5, 5), it_(4, "Near", 6, 5), it_(5, "Fine", 20, 5),
  it_(6, "Out no level", 0, 0), it_(7, "No level", 3, 0)];

describe("lowReport", () => {
  it("picks items by scope", () => {
    expect(lowReport(items, [], "low", 30).map(r => r.id).sort()).toEqual([1, 2, 3, 6]);
    expect(lowReport(items, [], "out", 30).map(r => r.id).sort()).toEqual([1, 6]);
    expect(lowReport(items, [], "soon", 30).map(r => r.id).sort()).toEqual([1, 2, 3, 4, 6]);
  });
  it("works out shortfall, usage, days left and the order quantity", () => {
    const [r] = lowReport([it_(2, "Low", 2, 5)], [{ item_id: 2, used: 30, last_out: "2026-12-19T01:00:00Z", last_in: null }], "low", 30);
    expect(r).toMatchObject({ status: "low", short: 3, used: 30, per_day: 1, days_left: 2, order: 33 }); // target max(10, 5+30)=35, minus 2
    const [q] = lowReport([it_(2, "Low", 2, 5)], [], "low", 30);
    expect(q).toMatchObject({ used: 0, days_left: null, order: 8 }); // target 2×5=10, minus 2
    expect(lowReport([it_(6, "Out no level", 0, 0)], [], "low", 30)[0].order).toBe(0);
  });
  it("lists out of stock first, then the ones that run out soonest", () => {
    const r = lowReport(items, [{ item_id: 3, used: 50, last_out: null, last_in: null }], "soon", 30);
    expect(r[0].status).toBe("out"); expect(r[1].status).toBe("out");
    expect(r.filter(x => x.status === "low").map(x => x.id)).toEqual([3, 2]);
    expect(r.at(-1)!.id).toBe(4);
  });
});
