-- "Close FID" runs (owner 2026-12-14): one row per attempt, every step logged, so there is a record of what was sent to ISMM.
CREATE TABLE IF NOT EXISTS ismm_closures (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  site_fid TEXT NOT NULL,
  ismm_id INTEGER NOT NULL,
  action_taken TEXT,
  photos_total INTEGER NOT NULL DEFAULT 0,
  photos_done INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'running',   -- running / done / failed
  steps TEXT NOT NULL DEFAULT '[]',         -- JSON list of {at, step, result}
  error TEXT,
  started_at TEXT NOT NULL,
  started_by TEXT,
  finished_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_ismm_closures_fid ON ismm_closures (site_fid, started_at);
