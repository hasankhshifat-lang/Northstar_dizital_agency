-- Index of every ISMM fault seen in the fault list (open, completed, cancelled), so any FID can be searched,
-- including faults the tracker never followed. Refreshed by the 5-minute ISMM read; older weeks are backfilled.
CREATE TABLE ismm_faults (
  ismm_id INTEGER PRIMARY KEY,           -- 107600 (ISMM's internal id, = digits of the Fault Number)
  fault_number TEXT NOT NULL UNIQUE,     -- FID107600
  site_fault_number TEXT,                -- MHA-ICA1-FID14511
  status_code TEXT,                      -- work_completed, site_reached, ...
  priority TEXT,                         -- Priority 2 - Urgent
  trade TEXT, category TEXT, fault_type TEXT, impact TEXT,
  description TEXT, location TEXT,
  created_at TEXT, acknowledged_at TEXT, responded_at TEXT, ra_at TEXT, work_started_at TEXT, work_completed_at TEXT,
  work_started_company TEXT, completed_by TEXT, action_taken TEXT, cancel_flag TEXT,
  seen_at TEXT NOT NULL
);
CREATE INDEX ismm_faults_site ON ismm_faults(site_fault_number);
CREATE INDEX ismm_faults_created ON ismm_faults(created_at);
