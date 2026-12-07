-- All times are ISO-8601 UTC strings (e.g. 2026-12-07T12:31:35.000Z), so text order = time order.
CREATE TABLE faults (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fault_number TEXT NOT NULL UNIQUE,          -- FID107678
  ismm_id INTEGER,                            -- 107678 (URL id)
  site_fault_number TEXT UNIQUE,              -- MHA-ICA1-FID14524
  ismm_url TEXT,
  trade TEXT, category TEXT, fault_type TEXT, impact TEXT, description TEXT, reported_by TEXT,
  location TEXT, location_remarks TEXT, end_user_name TEXT, end_user_contact TEXT,
  created_at TEXT NOT NULL,                   -- ISMM created date: SLA starts here
  priority_raw TEXT,
  priority TEXT NOT NULL,                     -- URGENT / NORMAL
  priority_needs_review INTEGER NOT NULL DEFAULT 0,
  original_deadline TEXT NOT NULL,
  active_deadline TEXT NOT NULL,
  ismm_status TEXT,                           -- Acknowledged / Responded on Site / RA Conducted / Work Started / Work Completed
  work_status TEXT NOT NULL DEFAULT 'NEW',    -- NEW / IN_PROGRESS / PENDING_MATERIAL / PENDING_ACCESS / EOT_NEEDED / COMPLETED
  eot_status TEXT NOT NULL DEFAULT 'NONE',    -- NONE / REQUESTED / APPROVED / REJECTED
  closure_status TEXT NOT NULL DEFAULT 'NOT_READY', -- NOT_READY / READY / CLOSED
  closed_at TEXT,
  last_report TEXT,                           -- JSON of the latest technician report form
  shift_at_creation TEXT,                     -- "2026-12-07 NIGHT"
  team_at_creation TEXT,
  assigned_team TEXT,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_faults_open ON faults(closure_status, active_deadline);

CREATE TABLE fault_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fault_id INTEGER NOT NULL REFERENCES faults(id),
  at TEXT NOT NULL, source TEXT NOT NULL, kind TEXT NOT NULL, text TEXT, actor TEXT, data TEXT
);
CREATE INDEX idx_events_fault ON fault_events(fault_id, at);

CREATE TABLE inbound_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  provider_id TEXT UNIQUE,
  received_at TEXT NOT NULL, sent_at TEXT, source TEXT NOT NULL, sender TEXT, text TEXT NOT NULL,
  matched_fault_ids TEXT, detected_status TEXT, needs_review INTEGER NOT NULL DEFAULT 0, review_reason TEXT,
  unmatched_refs TEXT, reports TEXT
);
CREATE INDEX idx_msg_review ON inbound_messages(needs_review);

CREATE TABLE media (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fault_id INTEGER REFERENCES faults(id),
  message_id INTEGER REFERENCES inbound_messages(id),
  filename TEXT NOT NULL, r2_key TEXT NOT NULL, content_type TEXT, size INTEGER NOT NULL DEFAULT 0,
  kind TEXT NOT NULL, uploaded_at TEXT NOT NULL
);
CREATE INDEX idx_media_fault ON media(fault_id);
CREATE INDEX idx_media_msg ON media(message_id);

CREATE TABLE sla_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fault_id INTEGER NOT NULL REFERENCES faults(id),
  deadline_kind TEXT NOT NULL,   -- SLA / EOT
  kind TEXT NOT NULL,            -- REMINDER / OVERDUE
  minutes_before INTEGER NOT NULL DEFAULT 0,
  scheduled_at TEXT NOT NULL, processed_at TEXT, cancelled INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX idx_sla_due ON sla_events(processed_at, cancelled, scheduled_at);

CREATE TABLE eot_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fault_id INTEGER NOT NULL REFERENCES faults(id),
  requested_at TEXT NOT NULL, requested_until TEXT, reason TEXT,
  status TEXT NOT NULL DEFAULT 'REQUESTED', decided_at TEXT, approved_until TEXT, decided_by TEXT
);

CREATE TABLE notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fault_id INTEGER REFERENCES faults(id),
  at TEXT NOT NULL, level TEXT NOT NULL, message TEXT NOT NULL, acknowledged INTEGER NOT NULL DEFAULT 0
);

-- Team on duty per shift, entered by hand on the dashboard.
CREATE TABLE roster (
  shift_date TEXT NOT NULL,      -- 2026-12-07 (night shift belongs to the date it starts)
  shift TEXT NOT NULL,           -- DAY / NIGHT
  team TEXT NOT NULL,            -- A / B / C
  set_by TEXT, set_at TEXT,
  PRIMARY KEY (shift_date, shift)
);
