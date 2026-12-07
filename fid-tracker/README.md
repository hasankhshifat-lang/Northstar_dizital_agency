# TCP FID Tracker (Cloudflare)

Live: **https://tcp-fid-tracker.khshifat5.workers.dev** (login page: your name + the shared password; the name is shown
in the timeline as who made the change; stays logged in 30 days).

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
| Login | Signed session cookie, shared `APP_PASSWORD` secret (fails closed if the secret is missing) |
| Phone/PC alerts | Web Push (VAPID; `VAPID_PUBLIC_KEY` var + `VAPID_PRIVATE_JWK` secret), installable app (manifest + service worker) |
| WhatsApp reports | Android share target: WhatsApp > Share > TCP FID Tracker > `/share` |
| ISMM website | `src/ismm.ts`: logs in with the `ISMM_EMAIL` / `ISMM_PASSWORD` secrets (read only); Settings > Test ISMM login |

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

- **Alerts on every logged-in phone/PC**: press "Turn on alerts" once per device. The server wakes the device (no
  message content goes through the push service); the device then fetches the alerts itself. Alerts also beep while
  the page is open. iPhone: Safari > Share > Add to Home Screen first, then open it from the home screen.
- **WhatsApp (duty phone, no API, no risk to the account)**: install the app on the Android duty phone, then in
  WhatsApp select the report + photos > Share > TCP FID Tracker > Send.

Not connected yet: reading ISMM automatically (login tester ready; reader comes after the first test), company email
(EOT replies).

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

## Address (2026-12-08)
Live at **https://tcp-fid-tracker.khshifat5.workers.dev** (worker `tcp-fid-tracker`). The old worker `fid-tracker`
runs the same code with `MODE=redirect`: it redirects to the new address, still answers `/api/notifications` and
`/sw.js` for phones that installed the app there, and reads ISMM only until the new worker has the ISMM secrets
(`settings.ismm_sync_owner = main`). Redeploy the old one with:
`npx wrangler deploy --name fid-tracker --var MODE:redirect --var REDIRECT_TO:https://tcp-fid-tracker.khshifat5.workers.dev`
