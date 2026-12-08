-- Manual fault tracker (owner 2026-12-08): FIDs the technicians add by hand with a status they choose
-- (Pending, EOT, Done not closed, Needs review), changed later (Work started, Cancelled, Work completed, ...).
CREATE TABLE IF NOT EXISTS manual_faults (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fid TEXT NOT NULL,              -- FID14527 (site number as typed, digits kept)
  status TEXT NOT NULL,
  contractor TEXT,
  note TEXT,
  created_at TEXT NOT NULL,
  created_by TEXT,
  updated_at TEXT NOT NULL,
  updated_by TEXT
);
CREATE INDEX IF NOT EXISTS idx_manual_fid ON manual_faults(fid);
CREATE TABLE IF NOT EXISTS manual_fault_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  manual_id INTEGER NOT NULL REFERENCES manual_faults(id),
  at TEXT NOT NULL,
  by TEXT,
  status TEXT,
  note TEXT
);
CREATE INDEX IF NOT EXISTS idx_manual_events ON manual_fault_events(manual_id);
