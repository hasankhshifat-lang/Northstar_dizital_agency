# Maintenance Job Tracker (FID tracker): system plan

> Superseded by `SPEC.md` (v2, 2026-12-07). Kept for history.

Status: draft plan, 2026-12-07. Nothing built yet. Open questions are in section 12.

## 1. Goal

One system that runs 24/7 and, for every Fault ID (FID):
- knows when it was raised, its priority and its deadline (from the ISMM website/app),
- knows what our technicians did (from the WhatsApp group updates: text + photos),
- keeps the full timeline of each FID,
- reminds us before each deadline (normal 48 h, urgent 4 h, EOT deadline),
- shows when a job is finished in WhatsApp but still open in ISMM (so we close it in time),
- prepares the closing package (description + photos) so closing in ISMM takes one minute.

## 2. The big picture

```
 ISMM website (password)          WhatsApp groups (technicians)
        |                                   |
  [ISMM watcher]                     [WhatsApp listener]
  logs in every 5 min,               dedicated number in the groups,
  reads the FID list + details       receives every message + photo live
        |                                   |
        +-----------> [Tracker core] <------+
                      - FID database (one record per FID)
                      - message parser (FID numbers, status, shift)
                      - SLA clock (4 h / 48 h / EOT)
                      - mismatch checker
                             |
          +------------------+------------------+
          |                  |                  |
   [Reminder engine]   [Web dashboard]    [Daily/shift reports]
   WhatsApp/email/push  live FID board,    after each shift and
   before deadlines     FID timeline,      every morning
                        photos, EOT list
```

All parts run on one small always-on server (VPS), so it works day and night, whenever a technician posts.

## 3. Source 1: ISMM website watcher

- A headless browser (Playwright) logs in with a dedicated read-only account and reads the fault list every 5 minutes
  (every 2 minutes for urgent faults close to deadline, if the site allows it).
- For each FID it stores: FID number, raised date/time, priority (Normal / Urgent), location/asset, description,
  status in ISMM (Open, Attended, Closed...), EOT status and EOT end time if shown, closed time.
- New FID found -> create the record, start the SLA clock, notify the team ("New URGENT FID 12345, due 14:30").
- FID changed in ISMM (closed, EOT approved, priority changed) -> update the record and the timeline.
- Only reads. It never closes or edits anything in ISMM (phase 1). See section 9 for later.
- Safety: login details kept encrypted on the server, not in the code; if the login fails or the page layout changes,
  the system alerts us at once ("ISMM watcher stopped: login failed") instead of silently missing faults.
- Before building: confirm SMM allows automated read access, and ask whether ISMM has an export or API (better than
  reading pages).

## 4. Source 2: WhatsApp group listener

### How it connects (choose one)

| Option | How | Pros | Cons |
|---|---|---|---|
| A. Linked-device listener (recommended to start) | A new SIM/number is added to all job groups; the server links to it like WhatsApp Web (Baileys / whatsapp-web.js) | Reads normal groups exactly as today, live, with photos; no change for technicians | Unofficial, against WhatsApp's terms; small risk the number gets banned; keep a backup number. Only use read + low-volume replies |
| B. Official WhatsApp Business Cloud API | Technicians send updates to a business number (1-to-1), or to groups created through Meta's Groups API | Official, stable, no ban risk | Normal existing groups can't be read; technicians must change habit; group features are limited |
| C. Fallback, no connection | Supervisor exports the chat ("Export chat, include media") at shift end and uploads it to the dashboard | Zero risk | Not live, manual |

Recommendation: start with A for live tracking, keep C as the backup path, and plan B if the account risk becomes a
problem.

### What it does with each message
1. Saves the raw message, sender, group, time and all photos (never lost, even if parsing fails).
2. Finds FID numbers in the text (pattern like `FID 123456`, `F-123456`, or just the 6-7 digit number; one message can
   contain many FIDs, as in end-of-shift reports).
3. Works out the status from the words (English/Bangla/Malay as used by the team): attended, in progress, waiting
   parts/material, completed, need EOT, cannot access, etc. Simple keyword rules first; an AI model reads the messages
   the rules can't understand and returns `{fid, status, work_done, remarks}`.
4. Links photos to the FID: photos sent in the same message, or in the minute before/after the text from the same
   technician.
5. Tags the shift (morning / night) from the sending time and the sender's team.
6. Adds an entry to the FID timeline. If the FID isn't in ISMM yet, it is flagged "unknown FID - check number"
   (catches typos).
7. Low confidence (no FID found, unclear status) -> goes to a "Needs review" list on the dashboard; a supervisor
   assigns it with one click. Nothing is guessed silently.

### Standard update format (makes it near 100% accurate)
Ask technicians to post like this (one block per FID; photos right after):
```
FID: 1234567
Status: Completed            (Attended / In progress / Waiting parts / Completed / Need EOT)
Work done: Replaced faulty MCB at DB-3, tested OK
Remarks: -
```
The system still reads free-text messages, but this format removes almost all mistakes.

## 5. FID record and status lifecycle

Each FID has one record:
- FID, priority, raised time, deadline, EOT requested/approved/end time
- ISMM status, our job status, assigned team/shift, technician(s)
- work description, photos, closing package ready (yes/no)
- full timeline (every ISMM change and every WhatsApp update, with time and source)

Status flow:
```
NEW (in ISMM) -> ATTENDED -> IN PROGRESS -> COMPLETED (WhatsApp, with photos) -> CLOSED (in ISMM)
                     |            |
                     +---> WAITING PARTS / NO ACCESS
                     +---> EOT REQUESTED -> EOT APPROVED (new deadline) / EOT REJECTED (old deadline)
```

## 6. SLA clock and reminders

Deadline:
- Urgent: raised time + 4 h.  Normal: raised time + 48 h.  EOT: the EOT end time given by SMM.
- (Confirm with SMM whether the clock starts at "raised" or "assigned/acknowledged" time.)

Reminder schedule (each one sent once, until the FID is closed in ISMM):

| Type | Reminders before deadline | After deadline |
|---|---|---|
| Urgent (4 h) | 2 h, 1 h, 30 min, 15 min | "OVERDUE" at 0, then every 30 min to the supervisor |
| Normal (48 h) | 24 h, 12 h, 6 h, 2 h, 1 h | "OVERDUE" at 0, then every 2 h |
| EOT | 24 h (if long), 6 h, 2 h, 1 h | "EOT OVERDUE" at 0, then every hour |

Smart rules:
- If the job is COMPLETED in WhatsApp but not CLOSED in ISMM, the reminder changes to "Close FID 1234567 in ISMM -
  package ready" with the description and photos.
- If no update at all and the deadline is near: "No technician update yet for URGENT FID 1234567 - 1 h left. Consider
  EOT request." (So EOT is requested before the deadline, not after.)
- EOT requested but no approval seen in ISMM within X hours -> reminder to follow up with SMM.
- Night-time reminders still go out (the system is 24/7); urgent ones can also make a phone call later if needed.

Where reminders go:
- WhatsApp message to the supervisor/coordinator (and optionally a short post in a separate "FID Alerts" group, not
  the technicians' groups, to keep them clean).
- Dashboard red banner + browser/phone push notification. Email as backup.

## 7. Shift tracking

- Morning shift and night shift times are set in the settings (e.g. 08:00-20:00 / 20:00-08:00).
- At shift end the system expects the team's report. If no report within 1 h after shift end -> reminder to the
  team leader.
- After each report it sends a shift summary: FIDs attended, completed, pending, waiting parts, EOT needed, and which
  FIDs of that shift had no update.
- Handover list for the next shift: all open FIDs with time left, most urgent first.

## 8. Web dashboard (password protected, works on phone)

- Live board: open FIDs sorted by time left, colour coded (green > 50% time left, amber < 50%, red < 1 h or overdue,
  purple = EOT).
- Filters: urgent/normal, EOT, overdue, completed-not-closed, by shift/team/technician, by date.
- FID page: details from ISMM, full timeline, all photos, technician messages, and a "Copy closing text" button +
  "Download photos" for closing in ISMM.
- "Needs review" list for messages the parser couldn't match.
- Reports: daily/weekly/monthly: number of FIDs, on-time %, overdue, EOT count, average completion time per priority,
  per team. Export to Excel/PDF.
- Users: admin, supervisor, viewer. Every manual change is logged.

## 9. Closing in ISMM

- Phase 1 (safe): the system prepares the closing package; a person closes in ISMM; the watcher sees it closed and the
  reminders stop.
- Phase 2 (optional, only if SMM allows): a "Close in ISMM" button that fills the ISMM close form with the text and
  photos, and a person confirms before submit. Never fully automatic without a person checking.

## 10. Technology (simple and cheap)

- Server: small VPS (2 vCPU, 4 GB RAM), Ubuntu, always on, auto-restart (Docker + systemd/PM2). About $5-15/month.
- Backend: Node.js (TypeScript) - fits both Playwright and the WhatsApp library.
- Database: PostgreSQL (FIDs, messages, timeline, reminders). Photos in object storage (e.g. Cloudflare R2/S3) or on
  the server disk with daily backup.
- Scheduler: job queue (BullMQ + Redis) for exact-time reminders that survive restarts.
- AI parsing: a low-cost LLM API only for messages the rules can't read.
- Dashboard: Next.js web app, login protected, HTTPS.
- Monitoring: health check every minute; if the ISMM watcher or the WhatsApp link stops, an alert goes out
  immediately. Daily database backup.

## 11. Build phases

| Phase | What | Result |
|---|---|---|
| 0. Discovery (2-3 days) | Get ISMM read access, screenshots of the fault list/detail/EOT pages, 1-2 weeks of exported WhatsApp chats, shift times, team list | Exact field list, FID patterns, status words |
| 1. Core + ISMM watcher (1 week) | Database, ISMM watcher, SLA clock, reminders to supervisor | Every FID tracked with deadline reminders |
| 2. WhatsApp listener (1 week) | Group listener, FID/status parser, photo linking, needs-review list | Technician updates attached to FIDs automatically |
| 3. Dashboard + reports (1 week) | Live board, FID page, closing package, shift summaries, reports | Full visibility, faster closing |
| 4. Pilot (1-2 weeks) | Run beside the current manual process, compare daily, tune the parser | Proven accuracy before relying on it |
| 5. Extras | EOT follow-ups, phone-call alerts for urgent, optional assisted closing, monthly KPI report for SMM | |

## 12. Questions to answer before building

1. ISMM: website address type, can we get a separate login for the system, does SMM allow automated reading, is there
   an export/API? Screenshots of the list, FID detail and EOT pages.
2. FID number format (example numbers) and where priority, raised time and EOT end time appear.
3. SLA clock: does the 4 h / 48 h count from "raised" or "assigned"? Does it pause for anything (e.g. waiting parts)?
4. EOT: how is it requested (ISMM, email, WhatsApp to SMM) and where does the approval/new deadline appear?
5. WhatsApp: how many groups, which ones are job groups, and are you OK with option A (a dedicated number added to the
   groups, unofficial link) or do you prefer the official option B?
6. Shift times and team members of each shift; who gets reminders (names/numbers) and in which language.
7. Do you want reminders by WhatsApp only, or also email/push/phone call?
8. Where to host (existing Hostinger VPS or a new one)?
