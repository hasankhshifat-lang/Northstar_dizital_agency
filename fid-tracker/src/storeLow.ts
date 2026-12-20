// Low stock report (owner 2026-12-20): which store items need ordering, with recent usage and a suggested order quantity.
// Pure function, unit-tested in test/storeLow.test.ts; the route in index.ts only loads the rows.

export type LowScope = "low" | "out" | "soon";
// low:  out of stock, or at/below the reorder level (the Store page's "Low stock")
// out:  out of stock only
// soon: low, plus items less than 25% above their reorder level
export interface LowItem { id: number; name: string; code: string | null; category: string | null; unit: string; qty: number; min_qty: number; location: string | null; photo_at?: string | null }
export interface LowUse { item_id: number; used: number; last_out: string | null; last_in: string | null }
export interface LowRow extends LowItem {
  status: "out" | "low" | "soon"; short: number; used: number; per_day: number; days_left: number | null; last_out: string | null; last_in: string | null; order: number;
}
const r2 = (n: number) => Math.round(n * 100) / 100;
export const isLow = (x: { qty: number; min_qty: number }) => x.qty <= x.min_qty && (x.min_qty > 0 || x.qty <= 0);

export function lowReport(items: LowItem[], use: LowUse[], scope: LowScope, days: number): LowRow[] {
  const u = new Map(use.map(x => [x.item_id, x]));
  const rows: LowRow[] = [];
  for (const it of items) {
    const status = it.qty <= 0 ? "out" : isLow(it) ? "low" : it.min_qty > 0 && it.qty < it.min_qty * 1.25 ? "soon" : null;
    if (!status || (scope === "out" && status !== "out") || (scope === "low" && status === "soon")) continue;
    const used = r2(u.get(it.id)?.used ?? 0), perDay = used / days;
    // order enough to reach twice the reorder level, or the reorder level plus the usage of the period, whichever is more
    const target = Math.max(it.min_qty * 2, it.min_qty + used);
    rows.push({ ...it, status, short: r2(Math.max(0, it.min_qty - it.qty)), used, per_day: r2(perDay),
      days_left: perDay > 0 ? Math.max(0, Math.floor(Math.max(0, it.qty) / perDay)) : null,
      last_out: u.get(it.id)?.last_out ?? null, last_in: u.get(it.id)?.last_in ?? null, order: Math.max(0, Math.ceil(target - Math.max(0, it.qty))) });
  }
  const rank = { out: 0, low: 1, soon: 2 };
  return rows.sort((a, b) => rank[a.status] - rank[b.status] || (a.days_left ?? 1e9) - (b.days_left ?? 1e9)
    || a.qty / (a.min_qty || 1) - b.qty / (b.min_qty || 1) || a.name.localeCompare(b.name));
}
