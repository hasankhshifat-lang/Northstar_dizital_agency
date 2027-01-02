# TCP FID Tracker (Cloudflare)

Live: **https://tcp.mysamplewebsites.com** (also **https://tcp-fid-tracker.khshifat5.workers.dev**) (login page: your name + the shared password; the name is shown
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
| View only (switched off 2027-01-02, owner) | Live setting is `LOGIN_REQUIRED = "off"`: full access by link. With `"view"`: visitors can browse, the server refuses every change and hides names, phone numbers and emails (`src/viewer.ts`, allow-list of readable paths); the team signs in at `/login` (180 days per device, 10 wrong passwords lock an address for 15 min) |
| Phone/PC alerts | Web Push (VAPID; `VAPID_PUBLIC_KEY` var + `VAPID_PRIVATE_JWK` secret), installable app (manifest + service worker) |
| WhatsApp reports | Android share target: WhatsApp > Share > TCP FID Tracker > `/share` |
| ISMM website | `src/ismm.ts`: logs in with the `ISMM_EMAIL` / `ISMM_PASSWORD` secrets (read only); Settings > Test ISMM login |

## What it does
- **Import faults**: paste ISMM text from the app or the website (both layouts: `Category`/`Trade Category`,
  `Type`/`Type of Fault`, `2026-12-07 20:31:35` or `7 December 26 12:33 PM`, unlabeled location line). Several faults
  at once. Duplicates are ignored.
- **Deadlines** from the ISMM created date, Singapore time: `Priority 1 - Critical` -> 1 h (owner 2026-12-25), `Priority 2 - Urgent` -> 4 h, `Priority 3/4 ... Normal`
  -> 48 h. Unknown priority -> treated as urgent and flagged. Timers never pause.
- **Reminders** (stored, so nothing is lost; owner 2026-12-20/21): EOT deadlines 2 days, 1 day, 12 h and 6 h before;
  normal FIDs 1 day, 12 h and 6 h before, one OVERDUE alert when those deadlines pass. **Urgent FIDs without an approved
  EOT** (4 h deadline): every hour, 3 h, 2 h, 1 h and the last at 30 min left ("URGENT FID…: 1h 00m left, NO EOT yet" or
  "EOT requested, NOT approved yet"), no overdue alert after; once the EOT is approved they follow the EOT times. A time
  that passed before the FID was tracked (ISMM is read on demand) is skipped. Checked every minute; only the newest due reminder per fault is sent. A
  **deadline summary** every 12 h (08:10 and 20:10 Singapore). There is no timed ISMM check (ISMM_SYNC_EVERY_MIN=0,
  owner 2026-12-28); "Sync now" (home page, next to the ISMM time; at most one read per 2 minutes) reads ISMM: new FIDs, status changes, EOTs. See "Reminders tab" below.
- **Shift report** (owner 2026-12-08): before each shift ends the technician pastes the end-of-shift report (Completed
  FID, Follow up FID, contractor lists, Others) into "Shift report". The tracker reads ISMM's last 7 days live
  (read-only), checks every FID and shows a pop-up of mismatches: completed but not completed in ISMM, follow-up but
  already completed/cancelled, FID not found (with the closest real number), contractor / trade / EOT differences,
  FIDs listed twice, open tracked FIDs missing from the report. Notes are saved on each FID. Older FIDs are re-read
  from ISMM in the background and the report is checked again (`src/shiftReport.ts`).
- **Not tracked** (new FIDs, owner 2026-12-08): lift, CCTV, door access and panic alarm faults are skipped, and since
  2026-12-13 the mobile crash barrier system too: "mobile crash barrier" in the text, or "MCB" in a fault of ISMM's
  "Crash Barrier System" category. That category also holds the cat claws, which stay tracked (TC), and "MCB" elsewhere
  is a circuit breaker. Vehicle barriers (DAB, ATS) stay tracked. FID108238 was taken off the tracker for this reason.
  None of these not-tracked types (mobile crash barrier, lift, CCTV, door access, panic alarm) shows in the Pending
  approval list either (from reports or by hand; adding one is refused; owner 2026-12-13). Rules: `isExcludedFault`, `isMobileCrashBarrier` and `approvalExcluded` in src/services.ts. Any fault can still be tracked by hand from search.
- **Contractor by fault type** (new FIDs, owner 2026-12-08; can always be changed by hand): ACMV, electrical, plumbing
  -> DS; cleaning -> Nationwell; building -> CBM; hydrant, extinguisher, hose reel, sprinkler pipe -> DS; other fire systems -> Multron; barriers and catclaw -> TC; pest control ->
  X-Terminate; horticulture -> Horticulture; ATS sensors and traffic lights -> ESS; communication and intercom -> Agappe.
  Anything else is left blank (`contractorFor` in src/services.ts).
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

## Address
Live at **https://tcp-fid-tracker.khshifat5.workers.dev** (worker `tcp-fid-tracker`). The old `fid-tracker` worker
and its link were deleted on 2026-12-08 (owner request). The `MODE=redirect` code path is unused now.

## Home tiles
The last count tile is **Pending approval** (🧾, owner 2026-12-14; it replaced "Needs review"): the FIDs still waiting
for a quotation, PO or approval, the same number as on the Overview. Tapping it opens the Pending approval page. The
banner no longer has a Pending approval button; the page is still in the side menu (Approval). The "Needs review"
messages list further down the home page is unchanged.

## "New today": live ISMM check
Clicking **New today** (the tile or the tab) first checks ISMM (read only) for the FIDs raised today and adds the ones not
in the tracker yet, then shows the list; the pop-up says "Checking ISMM for today's FIDs…" (about 5–20 s). **Add-only:**
FIDs already in the tracker are never changed by this check (status, contractor, team, notes stay as they are; the
normal sync still updates statuses on its own schedule). The same rules as the normal sync apply: not-tracked types and
FIDs already finished in ISMM are left out. The line above the list says what was found, e.g. "Checked ISMM 14 Dec,
05:00: 8 raised today in ISMM, 8 new added". Gentle on ISMM: one list page and at most 15 new fault texts per check,
and ISMM is checked only when "New today" is clicked, at most once an hour for everyone (5 minutes after a failed check). A click in between shows the list from the last check, with its time and when the next check is allowed (owner 2026-12-14).
`POST /api/ismm/today?since=ISO` → `scanToday` in src/ismmSync.ts.

## Loading pop-up
A square box in the middle shows only while a list loads **for the first time after the app is opened** (that load
takes a few seconds): "Fetching FIDs…" on the home page, Pending approval, Add FID, Shift tech report and Export, and
"Generating Overview…" on the Overview page. Once that list has loaded, later clicks, page visits, the ⟳ button (its
icon spins instead) and the background refreshes every 30–60 s don't show it. If a first load fails, the next try
shows it again. Loads under 0.15 s show nothing.

## Add FID (manual fault tracker)

Button "➕ Add FID" (home banner, sidebar; renamed from "Manual tracker" 2026-12-08) opens its own page (`#manual`). Technicians type a fault
number (14527, FID14527 or MHA-ICA1-FID14527), pick a status (Pending, EOT, Done not closed, Needs review), an optional
contractor and note, and submit. Tap a fault to change its status later (Work started, Cancelled, Work completed, Closed,
or back to any earlier status); every change is kept in its history with who made it. The same FID can't be added twice
while it is open. The page shows what ISMM knows about the FID (read only) and links to the main tracker when it is there.
ISMM check (owner 2026-12-08), read only: before a fault is added the FID is looked up in ISMM (a copy older than 10
minutes is re-read; an unknown FID triggers a read of the last 7 days). A FID that is not in ISMM is never added: the
pop-up says so and suggests the nearest real number (e.g. 14627 -> 14527). If ISMM can't be reached, nothing is added.
A status that contradicts ISMM (e.g. Pending/EOT/Work started on a fault ISMM shows as Work Completed, anything but
Cancelled on a cancelled fault, Done/Work completed/Closed on a fault ISMM shows as open, Cancelled on one that isn't)
opens a warning with the details; the technician changes the status or presses "Add/Save anyway", which saves it
and records the contradiction in the history. The same check runs on every later status change.
Tables: `manual_faults`, `manual_fault_events` (migration 0008). API: `GET/POST /api/manual`, `GET/POST /api/manual/:id`.

## Overview page and growth points

"📊 Overview" (home banner beside Add FID, sidebar, "Full overview ›" on the home Overview card) opens `#overview`: the growth points bar,
count tiles, last 14 days raised vs completed (with a table view), contractors (open jobs split overdue / due soon /
on track, completed in 30 days, on-time %, points), how late the overdue jobs are, the oldest overdue jobs, open
faults by priority and trade, the manual tracker and the last shift tech report. Refreshes every minute while open.

Growth points (0-100) = jobs completed in the last 30 days ÷ (those completed + jobs overdue now) × 100. Completed =
closed in ISMM as Work Completed / Closed; cancelled faults are counted apart and don't count. Completing an overdue
job counts twice (one more completed, one less overdue). The page shows the next goal (how many overdue jobs to complete
to reach 40 / 70 / 90 / 100). One value per Singapore day is kept (settings `growth_history`, 90 days; written when
the page loads and hourly by the cron) for the trend line and "since yesterday". API: `GET /api/overview`.

## Export: report or FID list (Excel / PDF)

The **⬇️ Export** page (sidebar, ⋮ menu or the Overview page) downloads a file of the jobs you pick.

- **What:** *Report* = summary (growth points, open/overdue/due soon/on track, completed today / 7 days / 30 days,
  per contractor, how long the overdue jobs are late) + the FID list; *FID list only* = just the matching FIDs.
- **Job status:** tick any of Open (all), Overdue, Due soon, On track, Urgent, With EOT, Done in ISMM not closed,
  Completed, Cancelled, Not tracked, and any Add FID status. Quick picks: All open, Overdue only, Completed, Everything.
  The **Pending approval for replacement** stages (Need replacement, Pending quotation, Pending PO / approval,
  Approved / PO received, Replaced, Rejected, Cancelled) can be ticked too; quick pick "Pending approval" ticks the
  three waiting stages. Optional contractor and raised-date filters (the dates don't apply to the approval list). The preview shows how many FIDs match before you download.
- **Excel (.xlsx):** sheets Summary, Contractors, FIDs, Added FIDs and Pending approval, with frozen headers, filters and coloured status.
  **PDF:** A4 landscape with the summary tiles, the growth points bar and the tables, page numbers on every page.
- Files are named `TCP-FID-report-YYYY-MM-DD` / `TCP-FID-list-YYYY-MM-DD`. They are made on the device; the data
  comes from `GET /api/export?st=OVERDUE,DUE_SOON&mst=Pending&ast=Pending%20quotation&contractor=DS&from=2026-12-01&to=2026-12-08&report=1`.
- The Excel/PDF maker is `web/export.js` (jsPDF + a small built-in xlsx writer). After changing it, run
  `npm run build:export` (writes `public/export.txt`, served at `/export.js`), then deploy.

## "Open in ISMM web" (owner 2026-12-20)

Every **Open in ISMM web ↗** link (a fault's pop-up, its closing package, and a searched FID that isn't tracked) opens the
ISMM website at that fault in a new tab, on phones and computers alike. (Until 2026-12-20 phones tried the iSMM app first;
that was removed at the owner's request.)

## Pending approval for replacement

The **⏳ Pending approval** page (banner button and sidebar) lists FIDs waiting for a quotation, PO or approval before a
part is replaced.

- **From the technician reports, automatically:** every FID in the latest shift tech report (a FID that dropped out of it
  is no longer listed from reports), plus
  the Remark / Action taken of technician report forms on tracked faults, is read for replacement words:
  "need to replace…" → *Need replacement*; "Pending for quotation" → *Pending quotation*; "Quotation submitted",
  "Pending PO", "waiting for PO approval", "pending approval", "pending for smm approval", "need approval from SMM",
  "sent to SMM, waiting for…" → *Pending PO / approval*; "PO received", "Under PO …", "approved" →
  *Approved / PO received*.
- **Waiting days** for every FID: since the quotation date in the report ("Quotation submitted on 19th October 2026"),
  else since the first shift tech report that had it waiting for approval (reports start 07 Dec 2026, so older waits
  read short), else since it was added by hand. The Overview tile shows the longest and the average wait, and the
  Overview section lists every FID with its days (red over 30). In the export, the PDF shows e.g. "54 days (quoted
  19/10)"; the Excel sheet has *Waiting days* as a number (sorts and filters), *Waiting since* and *Counted from*, plus
  the longest / average wait at the top.
  The Pending approval page tabs show the same for their list ("Pending approval (11) ⏱ up to 54 d · avg 12 d",
  red when the longest is over 30 days); Done and All show only the count.
- **Sort** menu above the list: *Newest first* (default: the most recent waiting date first — quotation date, first
  report, or date added — then the highest FID), *Oldest first (longest wait)*, *FID: highest first*, *FID: lowest
  first*, *Stage* and *Contractor*. The choice is remembered on that device. The export's approval sheet stays newest first.
  A FID listed under Completed and as "pending approval" in the same report keeps the approval line, with a warning.
- **Added by hand:** fault number, stage, what is to be replaced, contractor and a note. The FID is checked in ISMM first;
  a number that isn't in ISMM is not added (with a "did you mean" suggestion).
- A FID from a report can be **saved to the list** to keep following it after it drops out of the reports. Saved entries
  move through the stages (… → Approved / PO received → Replaced / Rejected / Cancelled), each change kept in a history.
- Warnings show when ISMM already shows the fault as Work Completed or Cancelled.
- Tabs: Pending approval, Approved (to replace), Done, All. The latest FID (highest number) is at the top, also in the export.
- The **Overview** page shows a *Pending approval* tile (tap it to open the list) and a section with the count per stage,
  the oldest quotation still waiting and how many are already completed or cancelled in ISMM. The export Report's summary
  has the counts too.
- API: `GET /api/approvals`, `POST /api/approvals`, `GET/POST /api/approvals/:id`. Tables in
  `migrations/0009_replacement_approvals.sql`.

## CBM faults passed to another contractor

CBM faults are often handed to another contractor (DS, TC, Agappe, ESS…). The shift tech report check doesn't call that
a mistake: a CBM FID written under another contractor, CBM next to another contractor for the same FID, or a FID the
tracker has under CBM while the report gives another contractor (or the reverse) shows as **Passed from CBM** under
"Other notes", not as "Contractor differs". When the tracker still says CBM, the note offers "Set tracker to …". Two
different non-CBM contractors for one FID are still flagged.

## Close FID in ISMM (owner 2026-12-14)

"Close FID" (sidebar and banner) replaces "Add FID". Type the FID and press **Check**: the tracker reads the fault in ISMM
(read only) and shows its description, location, stage and the pictures already there. Then write the **Action taken**, add
**every completion picture** (images only; videos are refused; phone HEIC/large photos are turned into JPEG) and the
**PIN**, and press **✅ Close the FID**. After a confirmation the tracker does it in ISMM step by step, checking ISMM after each one
and stopping at the first problem:

1. RA Conducted ("no valid RA submitted"; skipped if already done; refused if ISMM lists RAs to choose, do that one in ISMM)
2. Work Started (skipped if already done)
3. every picture, one at a time, each confirmed in ISMM's picture count
4. double check: the ISMM page is still the same site FID before every step, all pictures confirmed
5. Work Completed with the action taken, then checks ISMM shows it

Each run is logged in `ismm_closures` (steps JSON) and the pictures are copied to R2 `closures/<id>/`. The tracked FID gets
status Work Completed and an ISMM_CLOSE event.

**Switched off until the owner sets the PIN:** Cloudflare dashboard → Workers & Pages → tcp-fid-tracker → Settings →
Variables and Secrets → add secret `CLOSE_PIN`. Five wrong PINs lock closing for 15 minutes.

## Speed: clicks react at once (owner 2026-12-14)

Cards, tabs and the contractor filter redraw the list straight away from the data already loaded; the server refresh runs
behind it. A fault opens its pop-up at once (details fill in a moment later; pressing the row starts the fetch early).
Overview and Pending approval show their last result at once and refresh behind it; the overview is fetched in the
background after the app opens, so its first visit is instant too.

## Save feedback and no lost taps (owner 2026-12-14)

Every save (fault Save, Stop/track again, EOT save/approve/reject/change/cancel, duty team, roster, photo upload, Mark
checked, alerts on/off, Pending approval saves) shows a green "✓ Saved" toast, or a red "✗ Not saved: reason". The pressed
button shows "Saving…" and is locked until the server answers, so a double press can't save twice.

Taps needing a second press: the fault list was redrawn every second (countdown) and the tiles every 30 s, so a tap that
landed during a redraw lost its element. Now lists are only redrawn when their content changes, and the countdown updates
the numbers in place.

## Review hardening (2026-12-16)

- Security headers on every response (X-Frame-Options DENY, nosniff, HSTS, same-origin referrer, CSP frame-ancestors),
  `X-Robots-Tag: noindex` and `/robots.txt` disallow all.
- Settings → **System status**: database, background jobs (cron heartbeat `cron_last`), ISMM last sync, push, Close FID
  PIN, login (`GET /api/status`; `/api/health` stays a bare liveness probe).
- Connection banner when the server can't be reached (last data stays on screen; clears itself), errors that nobody
  caught show as a red toast, and the home header shows when the data was last updated.
- `OVERVIEW.md`: one-page summary for review and approval.

## Work status options (owner 2026-12-17)

New · In progress · Pending material · **Pending approval by SMM** (was "Pending access"; `PENDING_SMM_APPROVAL`, migration
0011) · EOT needed · **Done, not closed** (`DONE_NOT_CLOSED`: the job is done, marks the FID "close it in ISMM" like
Completed) · Completed. **New today** now tracks every FID raised today with the status ISMM shows, Work Completed and
Cancelled ones included (only the not-our-type FIDs are skipped).

## Pending approval: completed FIDs drop off (owner 2026-12-18)

A FID leaves the Pending approval list (and the home tile count) as soon as it is completed: ISMM shows Work Completed,
Closed or Cancelled, or the tracker has it closed or "Done, not closed". ISMM statuses come from the regular ISMM sync.
Technician report rule (owner 2026-12-18): a FID listed under **Completed** in the latest technician shift report counts as
completed, even if the same report also lists it under follow-up or pending approval; it is removed from the list.
Completed FIDs are not deleted: they move to the **✅ Completed** tab on the Pending approval page, each with the reason
(technician report, ISMM status, or done in the tracker). The other tabs and the home tile leave them out.

## Laptop layout review (2026-12-18)
- Home right column: new panels built from data already loaded: Next deadlines (not overdue yet), Work status counts,
  Waiting longest for approval (top 5), EOT faults. On wide screens the column stays in view while the list scrolls.
- Fault table: fixed column widths; long location/handover text is cut to two lines (full text on hover and in the fault).
  Time left over 48 h reads in days ("252d 16h overdue"), not "-6063h". One contractor filter on laptops (the one above the tiles).
- Alerts and the fault window show readable statuses ("In progress", "EOT: none", "Closure: ready to close in ISMM").
- Overview: tiles in two even rows of six. Shift report: a "What the check looks at" card; Recent reports list scrolls.
- Close FID: wider page and a "Done, waiting to be closed" list; tap one to fill the FID and check it.
- Phone check (2026-12-18): the location sits on its own line, the filter tabs wrap instead of scrolling off-screen,
  the fault window reads "Work: … · ISMM: … · EOT: … · Closure: …", and the Export badges say "in file" (they count
  what the current choices put in the file).

## Store inventory (2026-12-20)
- New **Store** page (sidebar, second from the top; also in the ⋮ menu and on the home banner). Table `store_items`
  and an append-only log `store_moves` (migration 0012).
- Each item: name, code, category, unit, quantity, reorder level, shelf/location, note. **−** takes stock out (with the
  FID it is for), **+** adds received stock, **Stock count** sets the counted quantity. Every change is logged with who
  and when; quantity can't go below zero. Editing details never changes the quantity.
- Low stock = at or below the reorder level (or nothing left). Going low adds an alert. Tabs: All / Low / Out of
  stock; search, category filter and CSV download. "Remove from list" hides an item and keeps its history.
- Home right column: "Store: low stock" panel (refreshed at most every 2 minutes).
- API: `GET /api/store`, `POST /api/store` (add), `POST /api/store/:id` (edit, or `{archive:true}`),
  `POST /api/store/:id/move` (`{kind: IN|OUT|COUNT, qty, fid, note}`).

## Low stock alerts and live counts (owner 2026-12-20)

- **Alert:** when a stock movement (−, + or a stock count) makes an item low (at or below its reorder level) or runs it out,
  an alert is saved: "Store: … is low (3 pcs left, reorder level 10)" (WARN) or "… is OUT OF STOCK" (ALERT),
  `notifications.kind = LOW_STOCK`. Bulk import does not send these alerts.
- **Pop-up on Home** (with the deadline reminders): "📦 Low stock" / "📦 Out of stock"; tap it to open the Store on its
  Low stock tab; tap anywhere else to close.
- **Push** on phones and laptops with 🔔 Alerts on: titled "📦 Low stock" or "📦 Out of stock"; tapping opens the Store's
  Low stock tab (`/#store-low`).
- **Live counts** on the Store buttons (side bar, home button, ⋮ menu): amber = low stock (as the Low stock tab, out of
  stock included), red = out of stock. The Store page tabs show their counts as badges. The stock list refreshes every
  minute on any page.

## Stock in/out report on Export (2026-12-20)

Export page → **📦 Stock in/out**.
- **Choose what goes in:** a period (Today, Last 7 days, This month, Last month, All time, or your own From/To dates, counted in Singapore days), a category, and the movement types to list (stock in, stock out and stock counts are on by default; new items added is off).
- **Preview:** the number of movements, the in, out and count-adjustment totals, and the latest movements.
- **PDF and Excel:**
  - *Stock per item:* opening, in, out, count adjustment, closing, reorder level and status now. An item added during the period starts from its first quantity. Archived items appear only if they moved in the period.
  - *Parts used per FID*.
  - *Every movement*, with the date, quantity, stock after, FID, note and who made it.
- **Server:** `GET /api/store/report?from=YYYY-MM-DD&to=YYYY-MM-DD&kinds=IN,OUT,COUNT&category=`.

## Reminders tab (owner 2026-12-20)

Side bar → **⏰ Reminders** (next to Store; also on the home buttons and the ⋮ menu).
- **Pop-up on the home tab** (owner 2026-12-20): a new reminder, overdue alert or 12-hour summary pops up as a card (up
  to 4, "+N more"). Tap a reminder to open its FID (the summary opens this page); tap anywhere else, ✕ or Esc to close.
  Reminders that come while another page or a FID is open pop up when Home is shown again. Only reminders from the last
  24 h, and only ones newer than what this browser has already seen.
- **Push notifications** (phone and laptop): every device with 🔔 Alerts on gets each reminder within a minute, titled
  "⏰ FID reminder", "🚨 FID overdue" or "🗓️ Deadline summary"; they stay on screen until tapped, and tapping opens the
  FID. Each phone/laptop has to turn alerts on once (iPhone: from the Home Screen app). Alerts are marked by
  `notifications.kind` (migration 0013).
- **Counts on the Reminders buttons** (side bar, home button, ⋮ menu): amber = FIDs due within 2 days; red = every
  overdue FID. The page's tiles and tabs count
  the same way. Updated every 30 s.
- **Open FIDs by deadline:** time left (counts down), the deadline, work and ISMM status, and the reminder times as chips:
  ✓ sent, ⏰ next (with how long until it), planned, or struck through when its time passed before the FID was tracked.
  Urgent FIDs without an EOT show "⚡ Urgent, no EOT: hourly". Tabs: *Due in 2 days*, *Overdue* (most recently passed first),
  *In EOT*, *Urgent*, *All open*; search by FID, contractor or place. Tap a FID to open it.
- **When alerts go out:** FIDs in EOT 2 days, 1 day, 12 h, 6 h before; normal FIDs 1 day, 12 h, 6 h before (a normal FID
  only has 48 h); urgent FIDs without an approved EOT 3 h, 2 h, 1 h,
  30 min before (the last one). One overdue alert (normal and EOT), after which the FID is listed in the 12-hour
  summary (no repeats: on 2026-12-20, 59 of 61 open FIDs were overdue).
- **12-hour deadline summary** at 08:10 and 20:10: one alert for all open FIDs, e.g. "Deadline check 20:10: 59
  overdue, 0 due within 12 h, 1 more within 2 days. Ending soonest: …". The last one is shown on the tab.
- **ISMM updates:** no timed check (owner 2026-12-28); "Sync now" reads new FIDs, status changes and EOTs; the tab
  shows the last update. Its follow-up read of older FIDs stops after 3 refused tries, 30 min apart. The separate 2-hourly urgent-FID scan was stopped (owner 2026-12-20).
- **Server:** `GET /api/reminders`; times in `src/sla.ts` (REMINDER_OFFSETS, remindsFor) and `src/reminders.ts`
  (SCHEDULE); tests in `test/reminders.test.ts`. After each change of times the reminders still to come are re-planned
  once (`replanReminders`, REMINDER_PLAN in `src/services.ts`).

## Low stock report on Export (2026-12-20)

Export page → **⚠️ Low stock** (or Store page → Low/Out tab → **⬇️ Low stock report**).
- **Show:** *Out of stock and low* (default), *Out of stock only*, or *Also running low soon* (stock under 1.25 × the reorder level).
- **Usage period:** 7, 14, 30 (default), 60 or 90 days of stock taken out, used for the daily rate. **Category** filter.
- **Columns:** item, code, category, shelf, unit, in store, reorder level, short by, used in the period, days left (stock ÷ average daily use; blank when nothing was taken out), last taken out, suggested order and status.
- **Suggested order** = enough to reach twice the reorder level, or the reorder level plus the usage in the period, whichever is more. Items without a reorder level appear only when out of stock (suggested order 0: set a reorder level).
- **Sorted** out of stock first, then low, then soon; within each, fewest days left first.
- **PDF and Excel:** summary tiles, the items to order, and a By category sheet (items, out of stock, to order).
- **Server:** `GET /api/store/low?scope=low|out|soon&days=30&category=` (logic in `src/storeLow.ts`, tests in `test/storeLow.test.ts`).

## Barcode scanner on the Store page (2026-12-20)

- **📷 Scan** (next to the search box) opens the phone or laptop camera; hold the barcode or QR code in the box and it reads by itself.
  Reads Code 128, Code 39/93, EAN-13/8, UPC, ITF, Codabar, QR and Data Matrix. A 🔦 light button shows where the phone allows it.
  - Known code → the item opens on **Take out**, with **Take out + scan next** for a run of items.
  - Unknown code → **Add a new item with this code** (fills the Add form) or **give the code to an item already in the list**.
  - The 📷 button beside **Code / barcode** in the Add form scans straight into that field.
  - No camera / permission refused → type the code in the same window.
- **Handheld USB/Bluetooth scanners** type into the search box and press Enter: an exact code match opens the item.
- One code per item: the server refuses a code already on another item, so a scan always finds one item.
- How it reads: the browser's own BarcodeDetector where there is one (Android Chrome); otherwise `/scan.js`, a ZXing decoder
  bundled from `web/scan.js` (`npm run build:scan`, ~300 KB, loaded only when the scanner first opens; iPhone Safari). The camera stops
  when the window closes. The page needs HTTPS for the camera (the live site has it); `permissions-policy` allows `camera=(self)`.

## Printable barcode labels (2026-12-20)

Store page → **🏷️ Labels** (or **🏷️ Label** in an item's edit window for just that item).
- Tick items (All / None / No code yet / As filtered in the list), pick the paper, code type and copies; the preview shows the first sheet.
- **Paper:** A4 24-up 63.5 × 33.9 mm (Avery L7159 type), A4 14-up 99.1 × 38.1 mm (L7163 type), A4 40-up 48.5 × 25.4 mm,
  or label printers 50 × 25 mm and 62 × 29 mm (Brother QL type), one label per page. "Skip used labels" starts a part-used sheet further on.
- **Code type:** Code 128 barcode (drawn in the page, no library) or QR code (writer in `/scan.js`). Each label: item name, code, shelf (optional).
- Items with no code get a store code `TCP-<id, 5 digits>` (e.g. TCP-00012), saved on the item before printing, so every label scans back to its item.
- Printing uses the browser's print window (choose Actual size / 100%; Save as PDF works). Page size is set per paper with `@page`.
- Checked: labels on every paper size were rendered to PDF at 300 dpi and each one decoded back to its code with the scanner's reader.

## Bulk import of stock from Excel (2026-12-20)

Store page → **📥 Import**.
- **File:** an Excel .xlsx or a CSV file (comma, semicolon or tab), up to 2,000 rows. It is read on the device: .xlsx by a small reader in `/export.js`
  (`readXlsx`, using fflate), CSV in the page. Old .xls files must be saved as .xlsx or CSV first. Formulas import the value Excel saved.
- **Columns** are found by their header names, also when the header is not on row 1 (title rows above it are fine) or the workbook has other sheets:
  e.g. Item / Material Description, Code / Part No / Barcode / SKU, Category, Unit / UOM, Qty / Quantity / Qty On Hand / Balance / Closing,
  Reorder level / Min, Shelf / Bin / Rack / Location, Note / Remarks. Every column can be re-picked by hand; only the item name or code is needed.
- **What the quantities mean:** *Stock take* (set existing items to the file's quantity, logged as a stock count), *Stock received* (add it,
  logged as stock in) or *Details only* (leave quantities alone). New items are added with the file's quantity in every mode.
- **Matching:** by code first, then by name (case ignored). Empty cells keep the item's current value. A name differing only in upper/lower case keeps the list's spelling.
- **Preview before saving:** the server plans every row (`POST /api/store/import` without `commit`) into New / Updated / No change / Problems with the
  row number and reason (bad quantity, same item or code twice, code already on another item, two items with the same name and no code…).
  Rows with problems are skipped; the rest is written in one D1 batch (one transaction) with a movement per change ("Import from <file>").
- **Templates:** an empty template (with a "How to fill" sheet) and **Current list to edit**: download it, type counted quantities, import with Stock take.
- Planning logic: `src/storeImport.ts` (unit tests `test/storeImport.test.ts`).
- `/export.js` and `/scan.js` are now loaded with `?v=<LIB_V>` (bump `LIB_V` in index.html when they change; browsers cache them for a day).

## Site updates with the ⟳ button (2026-12-20)

- Every deploy gets a site version (a hash of the page, scripts and service worker), served at `/api/version` and written into the page.
- Tapping ⟳ first checks the version: if a newer one is live, the page reloads with it (and the service worker updates); otherwise ⟳ refreshes the FID data as before.
- When the app is opened again (or every 30 min while open) and a new version is live, ⟳ shows an orange dot and a short message.
- `/export.js` and `/scan.js` links carry the site version, so no manual `LIB_V` bump is needed any more.

## Inventory list export (2026-12-20)

- Export page → **🗂️ Inventory list**: every Store item with #, item, code, category, shelf, unit, stock, reorder level, status (In stock / Low / Out), note and last update.
- Options: all items, in stock only, or low + out of stock; one category or all; sort by category, name, shelf or lowest stock; an optional blank **Counted** column for a stock-take.
- Excel (.xlsx, with a "By category" sheet) or PDF (summary tiles, the list, a by-category table). The Store page's All tab has a "⬇️ Inventory list" shortcut.

## Store: add a new product by scanning or photo (2026-12-20)

In **Store → Add an item**:
- **📷 Scan barcode / QR**: the code is looked up and the form is filled in (name, brand/model, category, picture). Barcodes
  (EAN/UPC) are checked in free product lists (UPCitemdb trial, Open Products / Food Facts). A QR code with a link reads the
  linked page; a QR code with text reads its "Brand: / Model: / Description:" lines. Scanning an unknown code from the
  📷 Scan button does the same lookup in its "New code" window.
- **📸 Photo (no barcode)**: take a photo of the front of the product. If a barcode is visible in the photo it is used; otherwise
  Cloudflare Workers AI reads the label in the background (`[ai]` binding, no API key): two vision models read it at once,
  the more certain reading fills the form and the other is offered as "Or did you mean". Only the details are shown; the
  photo is not stored. (Owner 2026-12-20: no Google Lens inside the system. Google Lens has no API, and driving it
  automatically from the server would mean scraping Google, which it blocks and its terms forbid, so it is not used.)
- Found details only fill the form. Nothing is saved until **Add to inventory** is pressed (**➕ Add an item** beside 📷 Scan jumps to the form). Electrical and building spare parts
  are often missing from public barcode lists: then use the photo, or type the details.
- Code: `src/storeLookup.ts` (`GET /api/store/lookup?code=`, `POST /api/store/identify`), tests in `test/storeLookup.test.ts`.

### Brave Search for barcodes (2026-12-20)

When a barcode or part number is not in the free lists, the site searches the web for it with the **Brave Search API**
(not Google). Only results that contain the number are used; Cloudflare Workers AI reads those results and fills in the
name, brand, model and details, with "Found on" links to the pages. Without the key this step is skipped.

Set the key (owner, never in chat or git): sign in at https://api-dashboard.search.brave.com/, choose the free plan,
create an API key, then Cloudflare dashboard → Workers & Pages → tcp-fid-tracker → Settings → Variables and Secrets →
Add → type **Secret**, name `BRAVE_API_KEY` → Deploy.

### Item pictures (2026-12-20)

Every store item can have a picture. Add it in the **Add an item** form ("📷 Take / choose picture"), or later by tapping the 📷 square
beside any item in the list, or in **Edit item** (Change / Remove). When a new product is identified by photo, that photo becomes its
picture. The phone shrinks each picture to a full one (≤1280 px) and a small one (≤240 px) before sending; both are kept in R2
under `store/<item id>/`, and a replaced picture is deleted. The inventory list shows the small picture; tapping it opens the full one.
The inventory export, the low stock report and the stock in/out report (stock per item, parts used per FID — one row per FID and part — and movements) in Excel and PDF have a Picture column (in Excel each picture is stored once, however many rows show it) ("Include item pictures", on by default); the CSV has a link to each picture.
Migration `0014_store_item_photo.sql` adds `photo_key` and `photo_at` to `store_items`.

### Excel files are written with ExcelJS (2026-12-21)

The owner's iPhone Excel offered to "recover" a downloaded report, so the hand-made .xlsx writer was replaced with
**ExcelJS 4.4.0** (MIT, `public/exceljs.txt`, copied from `node_modules/exceljs/dist/exceljs.min.js` by `npm run build:export`).
It is served at `/xlsxw.js` and loaded only when an Excel file is made. Same sheets, colours, frozen header, filters and
pictures (two-cell anchors with exact offsets, each picture stored once). PDF making and the Store import reader are unchanged.

## Search by place and trade (owner 2026-12-29)

The home search takes a FID number, or words in any order from the location, trade, category, fault type, description or
contractor ("plumbing toilet admin", "arr car light", "aircon L4"); every word must match. The menu beside it limits a word
search to one ISMM trade, or lists that trade when the box is empty. Open FIDs come first, then those open in ISMM but not
tracked, then finished ones (60 shown, with the total). Short forms and spellings are in `src/search.ts`.
API: `GET /api/search?q=&trade=`.
