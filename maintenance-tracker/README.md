# FID Tracker (first build)

Tracks every ISMM fault (FID) from creation to official closure: 4 h / 48 h deadlines, reminders before they end,
technician updates, EOT, shifts. Design: `../docs/maintenance-tracker/SPEC.md`.

![Dashboard](docs/dashboard.png)

## What works now
- **Import faults** by pasting the ISMM notification text (one or many faults). Reads Fault Number (FID107678),
  Site Fault Number (MHA-ICA1-FID14524), trade, category, type, location, end-user priority, created date, ISMM link.
- **Deadlines** from the ISMM created date: `Priority 3 - Normal` -> 48 h; `Priority 1/2`, urgent, emergency -> 4 h.
  An unknown priority is treated as urgent and flagged "please confirm". Timers never pause.
- **Reminders** saved in the database (survive restarts): urgent 2 h / 1 h / 30 / 15 min, normal 24 / 12 / 6 / 2 / 1 h,
  EOT 24 / 6 / 2 / 1 h, then overdue alerts repeating (30 min / 2 h / 1 h) until ISMM shows it closed. The text changes
  with the situation: "no technician update yet - consider EOT", "job done - close it in ISMM now".
- **Technician updates**: paste a WhatsApp message; it finds the faults (`MHA-ICA1-FID14527`, `FID14527`, `FID107685`)
  and the status (completed, in progress, pending material, no access, EOT needed). One message can cover several
  faults. No fault number / unknown number / unclear status -> "Needs review" list.
- **Technician report form** (the format the teams already use):
  `FID Number / Location / Completion Date / Trade / Description / Action Taken / Remark (Job complete | pending | need eot)`.
  Several forms in one message are split. Remark decides the status; if the technician left all three options in,
  the status is guessed from Action Taken and the report goes to "Needs review". A completion date before the fault
  was raised is flagged. A report that arrives before its fault is imported is linked automatically later.
- **Photos and videos** upload with the report (or on the fault page) and show in a gallery on the fault. A completed
  job with no photos is flagged. Each fault page has a **closing package**: ready-to-copy text for ISMM built from the
  report (fault, action taken, location, completion date) next to the photos.
- **Separate statuses**: work, ISMM ("Responded on Site", "RA Conducted", ...), EOT, closure.
- **EOT**: record the request (original deadline stays), then SMM approved (new deadline + EOT reminders) or rejected.
- **Shifts**: day 08:00-20:00, night 20:00-08:00 (Singapore); teams A/B/C via a roster (set by API or a repeating
  pattern in `FT_ROSTER_CYCLE`).
- **Dashboard**: counts, filters, live countdowns, fault page with timeline, alerts. Login with `FT_PASSWORD`.

Not yet connected: WhatsApp reporting number, company email (EOT), ISMM website reading, sending
alerts by WhatsApp/email (alerts show on the dashboard and in the log for now).

## Run
```bash
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
FT_PASSWORD=change-me .venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000
# open http://localhost:8000
.venv/bin/python -m pytest -q   # 20 tests
```

Settings (environment variables): `FT_DATABASE_URL` (default SQLite; PostgreSQL for production), `FT_PASSWORD`,
`FT_TIMEZONE`, `FT_ROSTER_CYCLE` + `FT_ROSTER_ANCHOR`, `FT_ISMM_CLOSED_STATUSES`, `FT_WORKER_INTERVAL`, `FT_MEDIA_DIR` (photo/video folder), `FT_MAX_UPLOAD_MB`.
