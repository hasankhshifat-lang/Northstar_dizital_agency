-- End-of-shift reports from the technicians (owner 2026-12-08): the pasted text, what was read from it, and the check
-- against ISMM / the tracker (mismatches shown in a pop-up).
CREATE TABLE IF NOT EXISTS shift_reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  shift_date TEXT,            -- 2026-12-07 (from the report header, Singapore date)
  shift TEXT,                 -- DAY / NIGHT (AM / PM in the header)
  submitted_at TEXT NOT NULL,
  submitted_by TEXT,
  text TEXT NOT NULL,
  parsed TEXT,                -- JSON
  checked TEXT,               -- JSON: issues, rows, counts
  checked_at TEXT,
  deep_pending INTEGER NOT NULL DEFAULT 0  -- 1 while older FIDs are being re-read from ISMM
);
CREATE INDEX IF NOT EXISTS idx_shift_reports_at ON shift_reports(submitted_at);
