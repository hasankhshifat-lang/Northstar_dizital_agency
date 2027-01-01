# TCP FID Tracker: project overview

**Purpose.** A 24/7 tracker for maintenance faults (FIDs) at MHA ICA Tuas Checkpoint. It follows every FID from the
moment it appears in ISMM until it is Work Completed and closed, so no deadline is missed and every shift hands over
a clear picture.

**Live:** https://tcp.mysamplewebsites.com (installable on phones as an app).

## The problem it solves
- ISMM shows faults, but not a clear view of deadlines, contractors, EOTs and what each shift still has to do.
- Deadlines (4 h urgent, 48 h normal) were followed by hand; missed reminders lead to overdue faults.
- End-of-shift reports were checked by eye against ISMM; mistakes slipped through.
- Closing a FID in ISMM takes many manual steps (RA, Work Started, each photo, Work Completed).

## What it does
| Area | What the team gets |
|---|---|
| Live fault list | Every tracked FID with time left, priority, contractor, ISMM status and EOT; filters (urgent, overdue, due soon, new today, EOT, contractor) |
| ISMM link | "Sync now" adds new FIDs from ISMM and updates statuses (automatic check off since 28 Dec 2026); "New today" checks ISMM on demand (max once an hour) |
| Deadlines and alerts | 4 h / 48 h deadlines in Singapore time; Reminders tab; alerts for FIDs in EOT 2 days, 1 day, 12 h, 6 h before and normal FIDs 1 day, 12 h, 6 h before (urgent FIDs not reminded); deadline summary every 12 h; ISMM checked twice a day; phone push alerts |
| EOT | Request, approve, reject, change or cancel an extension; the deadline moves with it |
| Shift report check | Paste the end-of-shift report: every FID is checked against ISMM and mismatches are shown before handover |
| Pending approval | Replacement items waiting for approval, with days waiting and sort options |
| Close FID | Action taken + all photos: the tracker does RA Conducted, Work Started, uploads every photo and Work Completed in ISMM, checking each step (PIN protected) |
| Store inventory | Spare parts list with quantity, shelf and reorder level; take out against a FID, receive stock, stock counts; low-stock alerts and CSV; every movement logged; stock in/out report and low stock report with suggested order quantities (PDF/Excel) on the Export page; barcode / QR scanner (camera or handheld); printable barcode / QR labels (A4 sheets or label printer); bulk import from Excel/CSV with preview |
| Overview | Open/overdue per contractor, completion on time, growth points and daily trend |
| Export | Excel and PDF reports for any date range |
| Scope rules | Lift, CCTV, door access, panic alarm and mobile crash barrier FIDs are not tracked (other contractors) |

## How it is built
- **Cloudflare Workers** (server and web app), **D1** database, **R2** photo storage, a scheduled job every minute
  for reminders and ISMM checks. No servers to maintain; runs 24/7.
- **ISMM**: uses the team's normal ISMM account through ISMM's own pages and forms. Nothing in ISMM is modified
  except through the same buttons a technician presses (Close FID), and only with the PIN.
- **Tested**: automated tests for deadlines, shift times, ISMM parsing, exclusions and the Close FID page reader.

## Reliability and security
- Settings shows a **System status** panel: database, background jobs, ISMM link, push alerts, Close FID PIN, login.
- If the connection drops, the page says so and keeps showing the last data; it recovers by itself.
- Every change is logged in the fault's history with who made it and when; Close FID runs are logged step by step
  with copies of the photos.
- Security headers on every page (no framing, HTTPS only, no MIME sniffing), kept out of search engines.
- Secrets (ISMM login, PIN, push keys) are stored as Cloudflare secrets, never in the code.
- Visitors are **view only**: nothing can be changed, and names and phone numbers are hidden. The team signs in with the team password to work (`LOGIN_REQUIRED = "view"`).

## Open decisions for approval
1. **Limit what visitors see** (optional): the site is view only for visitors, who still see real FIDs and locations. `LOGIN_REQUIRED = "on"` closes it completely.
2. **Close FID PIN**: set it to allow closing FIDs in ISMM from the tracker.
3. **Reminder timing**: reminders go out at their exact times (checked every minute) with a summary every 12 h; ISMM
   is read only when someone presses Sync now; turning a timed check on again is one setting.
