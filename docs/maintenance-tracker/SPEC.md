# Maintenance FID Tracker: final specification (v2)

2026-12-07. Merges our first plan (`PLAN.md`) with the ChatGPT spec the owner shared
(`reference-chatgpt-spec.md`). Where they differ, the decision and the reason are written here. This file is the one
to build from.

## 1. Fixed facts

| Item | Value |
|---|---|
| Active FIDs | 50-200 at a time |
| Operation | 24/7 |
| Shifts | 2 teams, Morning and Night, 12 h each |
| Normal SLA | 48 h, continuous (weekends, holidays and shift changes don't pause it) |
| Urgent SLA | 4 h, continuous |
| EOT | requested from SMM by email; approved EOT replaces the active deadline |
| Closure | supervisor approves; closing in ISSM stays a person's job in phase 1 |
| Timezone | Asia/Singapore (all times stored as UTC with time zone) |
| Users | admin, supervisor/manager, team leader, technician, viewer |

## 2. Decisions (where the two plans differed)

| Topic | Decision | Why |
|---|---|---|
| WhatsApp | **Official WhatsApp Business Platform, one dedicated reporting number.** Technicians keep their groups and **forward** each update + photos to that number (or send it straight there). The unofficial "read the groups" link from PLAN.md is dropped from the main design; chat export upload stays as a manual fallback. | No ban risk, the system doesn't depend on Meta allowing group access. Cost: one extra tap for technicians, covered by the shift-end check (section 6). |
| Forwarded messages | The **sender's registered number** decides the technician; a forwarded message's original author is never assumed. Unknown numbers go to manual review. | Correct attribution. |
| Reminders on WhatsApp | Business-started messages need **approved message templates** (Meta rule outside the 24 h reply window). Templates: new urgent FID, deadline reminder, overdue, EOT reminder, close-in-ISSM, missing shift report. Email + dashboard + web push as backup. | Otherwise reminders to supervisors get blocked. |
| EOT | Email connector (IMAP read, SMTP send) on the company mail server. Replies matched by thread ID, FID number and SMM sender. **Every SMM approval is confirmed by a supervisor** before the deadline changes (AI reading of emails later). | EOT is email-based; a wrong deadline is costly. |
| Statuses | Separate fields, never one mixed status: `work_status`, `sla_status`, `eot_status`, `issm_status`, `closure_status`. | A job can be In Progress and EOT Approved at the same time. |
| Timers | Persistent: every reminder/overdue moment is a row in `sla_events`; workers pick up due rows, so a restart loses nothing. Imported FIDs already past deadline -> Overdue + escalation at once. | Reliability. |
| Technician input | Mobile web portal (no app) **plus** WhatsApp. | Some will prefer the form; one database. |
| Stack | **FastAPI (Python) + PostgreSQL + Redis/background workers + React web app**, Playwright for the ISSM connector, object storage for photos. | Matches the ChatGPT spec; Python fits Playwright, email and AI parsing. (PLAN.md suggested Node; no strong reason to keep it.) |
| ISSM | Separate connector: login, find new FIDs, details, priority, status sync. **Read only** until closure approval is proven; automatic closure only with SMM's permission and a supervisor click. If ISSM shows MFA/CAPTCHA, it stops and asks a person, never bypasses. | Safety and access rules. |

## 3. Architecture

```
ISSM connector ─┐   WhatsApp webhook ─┐   Email (IMAP/SMTP) ─┐
                ▼                     ▼                       ▼
           ┌──────────── FastAPI backend (rules, auth, roles) ───────────┐
           │  FID register · timeline · SLA engine · EOT · closure flow   │
           └───────┬──────────────────────────────┬───────────────────────┘
                   ▼                              ▼
             PostgreSQL + photo storage     Redis + workers (timers, sync,
                                            notifications, retries)
                   ▼
   Web dashboard (supervisors) · mobile portal (technicians) · alerts
```

## 4. FID lifecycle (work_status)

New (from ISSM, timer starts) -> Assigned -> In Progress -> Pending (materials / access / EOT) -> Work Completed
(evidence received) -> Pending Supervisor Approval -> Pending ISSM Closure -> Officially Closed (seen in ISSM;
reminders stop).

A WhatsApp "completed" message never closes a FID by itself.

## 5. Reminder schedule

| Type | Before deadline | After |
|---|---|---|
| Urgent 4 h | 2 h, 1 h, 30 min, 15 min | Overdue at 0, then every 30 min to supervisor |
| Normal 48 h | 24 h, 12 h, 6 h, 2 h, 1 h | Overdue at 0, then every 2 h |
| EOT | 24 h, 6 h, 2 h, 1 h | EOT overdue at 0, then every hour |

Extra rules: completed but not closed -> "close in ISSM, package ready"; no update and <50% time left -> "no update
yet, consider EOT"; EOT sent with no SMM reply in 12 h -> follow-up reminder. A failed notification retries and
escalates; it never stops the timer.

## 6. Shifts

Shift times set in Settings. 1 h after shift end with no report from that team -> reminder to the team leader. Each
shift gets a summary (attended, completed, pending, EOT needed, FIDs with no update) and a handover list sorted by time
left.

## 7. WhatsApp processing (per inbound message)

Verify webhook signature -> skip if provider message ID already seen -> identify registered sender -> save original
text + media -> extract FID(s) (rules first, AI for free text) -> match to the FID register -> attach photos ->
update work status only if clear, otherwise "needs review" -> reply with an acknowledgement ("FID 10021: completion
report + 1 photo received").

Recommended formats (free text still accepted):
```
FID: 10021
STATUS: COMPLETED          (IN PROGRESS / PENDING MATERIAL / COMPLETED / NEED EOT)
DESCRIPTION: Motor replaced and tested.
RESULT / REASON: Pump operating normally.
```

## 8. Data model and API

Tables: `fids` (schema in the reference file, plus `original_deadline` / `active_deadline` and the five status
fields), `users, teams, shifts, technicians, fid_assignments, fid_updates, whatsapp_messages, whatsapp_media,
fid_evidence, sla_events, eot_requests, eot_email_messages, closure_drafts, closure_approvals, notifications,
notification_deliveries, integration_sync_logs, audit_logs`. Deadline changes are kept as history, never overwritten.

API: as listed in the reference spec section 7 (`/api/fids`, `/timeline`, `/updates`, `/evidence`, `/assign`, `/eot`,
`/closure-draft`, `/closure-approval`, `/dashboard/summary`, `/reports/shifts`, webhooks for WhatsApp/email/ISSM,
`/integrations/health`).

## 9. Screens

Dashboard · All FIDs · Urgent · Normal · EOT Management · Technician Updates · Teams & Shifts · Closure Approval ·
Needs Review · Reports · Settings. Dashboard shows the counts in the reference spec section 11 plus last ISSM sync and
WhatsApp/email connection health.

## 10. Build order

| Step | What | Needs from owner |
|---|---|---|
| 1 | Foundation: repo, database, login/roles, teams, shifts, technician directory | nothing |
| 2 | FID register, FID page, timeline, manual/CSV import | a sample FID export or screenshots |
| 3 | SLA engine + reminders (dashboard + email first), restart recovery | shift times, reminder recipients |
| 4 | Dashboard + mobile technician portal with photo upload | — |
| 5 | EOT module + email connector | mail server details (IMAP/SMTP), SMM addresses |
| 6 | WhatsApp reporting number + templates | business number, Meta Business account |
| 7 | ISSM connector (read only) | URL, test account, SMM permission |
| 8 | Pilot on 10-20 real FIDs beside the manual process, then go live | supervisor time |

Steps 1-4 can start now; access requests for 5-7 should start in parallel because Meta and SMM approvals take time.

## 11. Acceptance tests

As in the reference spec section 14: normal -> 48 h, urgent -> 4 h, duplicate import ignored, update and photo land
on the right FID, EOT requested keeps the original deadline, approved EOT changes it only after confirmation, rejected
keeps it, shift change doesn't touch the timer, rejected closure stays open, ISSM closure -> Closed, connector failure
-> warning, restart -> timers recover, failed notification -> retry + escalation.

## 12. Security

HTTPS, encrypted backups, secrets in a vault/env (never in code or chat), MFA for admins/supervisors, roles, audit log,
signed webhooks, private photo storage, session expiry, daily tested backups. Get company/SMM authorisation before
connecting ISSM, mailboxes or sending photos to an AI service.
