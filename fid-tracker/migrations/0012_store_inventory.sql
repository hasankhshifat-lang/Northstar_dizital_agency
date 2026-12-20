-- Store inventory (owner 2026-12-20): spare parts and materials kept in our store, with every stock movement logged.
CREATE TABLE IF NOT EXISTS store_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  code TEXT,                  -- part / item code, optional
  category TEXT,              -- Electrical, Plumbing, ACMV, Building, Consumables...
  unit TEXT NOT NULL DEFAULT 'pcs',
  qty REAL NOT NULL DEFAULT 0,
  min_qty REAL NOT NULL DEFAULT 0, -- reorder level: at or below it the item shows as low stock
  location TEXT,              -- shelf / rack / bin
  note TEXT,
  archived INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL, created_by TEXT,
  updated_at TEXT NOT NULL, updated_by TEXT
);
CREATE TABLE IF NOT EXISTS store_moves (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id INTEGER NOT NULL REFERENCES store_items(id),
  delta REAL NOT NULL,        -- + received / - used
  qty_after REAL NOT NULL,
  kind TEXT NOT NULL,         -- IN / OUT / COUNT / NEW / EDIT
  fid TEXT,                   -- FID the part was used on, if any
  note TEXT,
  at TEXT NOT NULL, by TEXT
);
CREATE INDEX IF NOT EXISTS idx_store_moves_item ON store_moves(item_id);
CREATE INDEX IF NOT EXISTS idx_store_moves_at ON store_moves(at);
