// Bulk import of store items from an Excel/CSV sheet (owner 2026-12-20).
// planImport() decides, row by row, what the import would do; it writes nothing, so the same plan is shown as the preview
// and then carried out by the server. Pure function: unit-tested in test/storeImport.test.ts.

export type ImportMode = "count" | "receive" | "details";
// count:   the quantity in the file is what is on the shelf now (stock take): existing items are set to it (logged as a stock count)
// receive: the quantity in the file has just arrived: it is added to existing items (logged as stock in)
// details: quantities of existing items are left alone; only names, codes, shelves etc. are updated
export interface ImportRow { line?: number; name?: unknown; code?: unknown; category?: unknown; unit?: unknown; qty?: unknown; min_qty?: unknown; location?: unknown; note?: unknown }
export interface StoreItem { id: number; name: string; code: string | null; category: string | null; unit: string; qty: number; min_qty: number; location: string | null; note: string | null }
export interface PlanRow {
  line: number; action: "add" | "update" | "same" | "error" | "skip"; id?: number; name: string; code: string | null;
  changes: string[]; error?: string;
  set?: { name: string; code: string | null; category: string | null; unit: string; min_qty: number; location: string | null; note: string | null };
  qty?: number; delta?: number; kind?: "NEW" | "COUNT" | "IN";
}
export const IMPORT_MAX_ROWS = 2000;

const txt = (v: unknown, n: number): string | null => {
  const s = String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, n);
  return s ? s : null;
};
// "12", "12.5", "1,200", " 3 pcs" → number; "" → null; anything else → NaN
const qnum = (v: unknown): number | null => {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return Number.isFinite(v) ? Math.round(v * 100) / 100 : NaN;
  const s = String(v).trim().replace(/,/g, "");
  if (!s) return null;
  const m = s.match(/^(-?\d+(?:\.\d+)?)\s*[a-zA-Z]*$/);
  return m ? Math.round(parseFloat(m[1]) * 100) / 100 : NaN;
};
const low = (s: string | null | undefined) => (s ?? "").toLowerCase();
const n2 = (n: number) => String(Math.round(n * 100) / 100);

export function planImport(rows: ImportRow[], existing: StoreItem[], mode: ImportMode): PlanRow[] {
  const byCode = new Map<string, StoreItem>(), byName = new Map<string, StoreItem[]>();
  for (const it of existing) {
    if (it.code) byCode.set(low(it.code), it);
    const k = low(it.name); byName.set(k, [...(byName.get(k) ?? []), it]);
  }
  const seenItem = new Map<number, number>(), seenNew = new Map<string, number>(), codeTaken = new Map<string, number>(); // → line
  const out: PlanRow[] = [];
  rows.forEach((r, i) => {
    const line = Number(r.line) || i + 2; // row 1 is the header in a sheet
    const name = txt(r.name, 120), code = txt(r.code, 40), category = txt(r.category, 40), unit = txt(r.unit, 20),
      location = txt(r.location, 60), note = txt(r.note, 300), qty = qnum(r.qty), min = qnum(r.min_qty);
    const base = { line, name: name ?? "", code, changes: [] as string[] };
    if (!name && !code && !category && !unit && !location && !note && qty === null && min === null) { out.push({ ...base, action: "skip" }); return; }
    const bad = (error: string) => out.push({ ...base, action: "error", error });
    if (qty !== null && (Number.isNaN(qty) || qty < 0)) return bad(`Quantity "${String(r.qty)}" is not a number of 0 or more.`);
    if (min !== null && (Number.isNaN(min) || min < 0)) return bad(`Reorder level "${String(r.min_qty)}" is not a number of 0 or more.`);

    // find the item: by code first, then by name
    let it: StoreItem | undefined = code ? byCode.get(low(code)) : undefined;
    if (!it && name) {
      const same = byName.get(low(name)) ?? [];
      // the code (if any) matched nothing, so only a same-name item without a code can be this one
      const cand = code ? same.filter(x => !x.code) : same;
      if (cand.length === 1) it = cand[0];
      else if (cand.length > 1) return bad(`${cand.length} items are called "${name}". Add a code column so the row finds one.`);
      else if (same.length) return bad(`"${name}" is already in the list with code ${same[0].code}, not ${code}. Fix the code in the file, or rename the item.`);
    }
    if (it) {
      const prev = seenItem.get(it.id);
      if (prev !== undefined) return bad(`This is the same item as row ${prev} (${it.name}). Put each item on one row.`);
      seenItem.set(it.id, line);
    }
    if (code) { // one code per item
      const owner = byCode.get(low(code));
      if (owner && it && owner.id !== it.id) return bad(`Code ${code} is already on ${owner.name}.`);
      const prev = codeTaken.get(low(code));
      if (prev !== undefined) return bad(`Code ${code} is also on row ${prev}. One code per item.`);
      codeTaken.set(low(code), line);
    }

    if (!it) {
      if (!name) return bad(code ? `No item has code ${code}, and the row has no item name to add it as new.` : "Item name is missing.");
      const prev = seenNew.get(low(name));
      if (prev !== undefined) return bad(`"${name}" is also on row ${prev}. Put each item on one row.`);
      seenNew.set(low(name), line);
      const q = qty ?? 0;
      out.push({ ...base, action: "add", changes: [`new item, ${n2(q)} ${unit ?? "pcs"}`],
        set: { name, code, category, unit: unit ?? "pcs", min_qty: min ?? 0, location, note }, qty: q, delta: q, kind: "NEW" });
      return;
    }

    const set = { name: name && low(name) !== low(it.name) ? name : it.name, // a case-only difference keeps the list spelling
      code: code ?? it.code, category: category ?? it.category, unit: unit ?? it.unit,
      min_qty: min ?? it.min_qty, location: location ?? it.location, note: note ?? it.note };
    const changes: string[] = [];
    if (set.name !== it.name) changes.push(`name → ${set.name}`);
    if ((set.code ?? "") !== (it.code ?? "")) changes.push(`code → ${set.code}`);
    if ((set.category ?? "") !== (it.category ?? "")) changes.push(`category → ${set.category}`);
    if (set.unit !== it.unit) changes.push(`unit → ${set.unit}`);
    if (set.min_qty !== it.min_qty) changes.push(`reorder level ${n2(it.min_qty)} → ${n2(set.min_qty)}`);
    if ((set.location ?? "") !== (it.location ?? "")) changes.push(`shelf → ${set.location}`);
    if ((set.note ?? "") !== (it.note ?? "")) changes.push("note changed");
    let newQty = it.qty, kind: PlanRow["kind"];
    if (qty !== null && mode === "count" && qty !== it.qty) { newQty = qty; kind = "COUNT"; changes.push(`stock ${n2(it.qty)} → ${n2(qty)} (count)`); }
    if (qty !== null && mode === "receive" && qty > 0) { newQty = Math.round((it.qty + qty) * 100) / 100; kind = "IN"; changes.push(`stock ${n2(it.qty)} + ${n2(qty)} = ${n2(newQty)}`); }
    out.push({ line, id: it.id, name: set.name, code: set.code, action: changes.length ? "update" : "same", changes, set,
      qty: newQty, delta: Math.round((newQty - it.qty) * 100) / 100, kind });
  });
  return out;
}
