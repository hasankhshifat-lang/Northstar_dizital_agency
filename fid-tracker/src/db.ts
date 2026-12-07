// Small helpers over D1.
export const all = async <T = any>(db: D1Database, sql: string, ...args: unknown[]) =>
  ((await db.prepare(sql).bind(...args).all<T>()).results ?? []) as T[];
export const one = async <T = any>(db: D1Database, sql: string, ...args: unknown[]) =>
  (await db.prepare(sql).bind(...args).first<T>()) as T | null;
export const run = (db: D1Database, sql: string, ...args: unknown[]) => db.prepare(sql).bind(...args).run();
export async function insert(db: D1Database, table: string, row: Record<string, unknown>): Promise<number> {
  const keys = Object.keys(row);
  const r = await db.prepare(`INSERT INTO ${table} (${keys.join(",")}) VALUES (${keys.map(() => "?").join(",")})`)
    .bind(...keys.map((k) => row[k] ?? null)).run();
  return Number(r.meta.last_row_id);
}
export async function update(db: D1Database, table: string, id: number, row: Record<string, unknown>) {
  const keys = Object.keys(row);
  if (!keys.length) return;
  await db.prepare(`UPDATE ${table} SET ${keys.map((k) => `${k}=?`).join(",")} WHERE id=?`)
    .bind(...keys.map((k) => row[k] ?? null), id).run();
}
