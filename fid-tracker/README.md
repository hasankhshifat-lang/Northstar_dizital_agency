# FID Tracker (Cloudflare)

Live: **https://fid-tracker.khshifat5.workers.dev** (login: any name + the shared password; the name you type is shown
in the timeline as who made the change).

Tracks every ISMM fault (FID) from creation to closure: 4 h / 48 h deadlines with reminders, technician report forms
with photos/videos, ISMM status, EOT, a manual team roster and a closing package ready to paste into ISMM.
Design: `../docs/maintenance-tracker/SPEC.md`.

## Runs on Cloudflare
| Part | Cloudflare product |
|---|---|
| App + API + dashboard page | Worker `fid-tracker` |
| Database | D1 `fid-tracker` (`migrations/`) |
| Photos / videos | R2 bucket `fid-tracker-media` |
| Reminders | Cron Trigger every minute (`scheduled()` -> `processDueEvents`) |
| Login | Basic auth with the `APP_PASSWORD` secret (fails closed if the secret is missing) |

## What it does
- **Import faults**: paste ISMM text from the app or the website (both layouts: `Category`/`Trade Category`,
  `Type`/`Type of Fault`, `2026-12-07 20:31:35` or `7 December 26 12:33 PM`, unlabeled location line). Several faults
  at once. Duplicates are ignored.
- **Deadlines** from the ISMM created date, Singapore time: `Priority 1/2 ... Urgent` -> 4 h, `Priority 3/4 ... Normal`
  -> 48 h. Unknown priority -> treated as urgent and flagged. Timers never pause.
- **Reminders** (stored, so nothing is lost): urgent 2 h/1 h/30/15 min, normal 24/12/6/2/1 h, EOT 24/6/2/1 h, then
  overdue repeats (30 min/2 h/1 h) until ISMM shows Work Completed. After downtime only the newest alert per fault is sent.
- **ISMM status**: Acknowledged -> Responded on Site -> RA Conducted -> Work Started -> Work Completed (closes the
  fault and stops reminders). Spelling variants are understood.
- **Technician report form**: `FID Number / Location / Completion Date / Trade / Description / Action Taken / Remark`
  (Remark = Job complete | pending | need eot), several per message, with photos/videos. Unclear remark, unknown FID,
  completed without photos, completion date before the fault -> "Needs review". Reports for faults not imported yet
  link automatically later.
- **Closing package** per fault: text built from the report + the photos, "Copy closing text", link to ISMM.
- **Teams**: the team on duty is chosen by hand in the header (current shift) or in **Roster** (next 14 days).
  Day 08:00-20:00, night 20:00-08:00.
- **EOT**: record the request (deadline unchanged) -> SMM approved (new deadline + EOT reminders) or rejected.

Not connected yet: WhatsApp reporting number, company email (EOT replies), automatic reading of the ISMM website,
sending alerts by WhatsApp/email (alerts show on the dashboard for now).

## Develop
```bash
npm install
npx wrangler d1 migrations apply fid-tracker --local
npm run dev                 # http://localhost:8787 (no login locally: .dev.vars ALLOW_NO_AUTH=1)
npm test                    # unit tests
npm run smoke -- http://localhost:8787            # end-to-end against a running worker
```
## Deploy
```bash
npm run db:migrate          # new migrations to the live D1
npm run deploy
npx wrangler secret put APP_PASSWORD               # change the shared password
```
