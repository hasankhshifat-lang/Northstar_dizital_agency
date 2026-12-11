-- Pending approval for replacement (owner 2026-12-11): FIDs waiting for a quotation, PO or approval before a part is
-- replaced. Rows come from the shift tech reports (read live) or are added by hand; hand-added rows are kept here.
CREATE TABLE IF NOT EXISTS replacement_approvals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fid TEXT NOT NULL,          -- FID14527
  stage TEXT NOT NULL,        -- Need replacement / Pending quotation / Pending PO / approval / Approved / PO received / Replaced / Rejected / Cancelled
  item TEXT,                  -- what is to be replaced
  contractor TEXT,
  note TEXT,
  report_note TEXT,           -- the shift tech report line it was taken from, if any
  created_at TEXT NOT NULL, created_by TEXT,
  updated_at TEXT NOT NULL, updated_by TEXT
);
CREATE INDEX IF NOT EXISTS idx_repl_fid ON replacement_approvals(fid);
CREATE TABLE IF NOT EXISTS replacement_approval_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  approval_id INTEGER NOT NULL REFERENCES replacement_approvals(id),
  at TEXT NOT NULL, by TEXT, stage TEXT, note TEXT
);
CREATE INDEX IF NOT EXISTS idx_repl_ev ON replacement_approval_events(approval_id);
