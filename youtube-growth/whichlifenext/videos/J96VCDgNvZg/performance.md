# Performance: J96VCDgNvZg

The Colony That Vanished, Leaving One Word #shorts (short, published 2026-11-25T18:00:42Z)

Append-only checkpoint log (growth.py snapshots).

- 2026-11-29 · 72h (age 94.8 h) · views 21 · engagedViews/views 14/21 = 0.667 · avg % viewed 38.06% · avg duration 22 s · US share 0.0% · subs gained 0 · public views 23 · data_through 2026-11-26 · source: YouTube Data API + YouTube Analytics API (own OAuth client)
  - retention (growth.py retention): biggest drops at 4.7 s (-0.143), 1.2 s (-0.072), 5.3 s (-0.072); no script file in social/scripts/ for this video, not mapped
  - impressions/CTR/stayed-to-watch: n/a (vidIQ not connected)
  - below channel median at 72h (short, n=16): views 21 vs median 99.5, engaged 14 vs 50.0
  - hypothesis (growth order topic → packaging → hook → story → satisfaction): topic: engaged 0.667 is high but only 21 views, so the feed never pushed it (Roanoke is heavily covered); next check packaging. Drop at 4.7 s.


## Diagnostic report (weekly audit 2026-11-30; YouTube Analytics + Data API via growth.py/yt.py, data to 2026-11-28; vidIQ not connected, CTR/impressions n/a)

1. What went wrong: almost no distribution (23 public views) and those who came left fast.
2. Metric: 21 views at 72 h (bottom of 16 comparable Shorts), 38.1% viewed, watch ratio 0.81 at 6.5 s → 0.38 at 12.4 s; vs similar 0.12 → 0.10 → 0.06 (worst curve on the channel).
3. When: first 4.7 s (biggest drop −0.125) and 6–12 s; distribution stopped on day 1.
4. Likely cause: **topic demand/fatigue + title (hypothesis)**: Roanoke is heavily covered and the title "The Colony That Vanished, Leaving One Word" is the generic phrasing many channels use; first beat is a map, no person.
5. Evidence: lowest engaged/views and lowest vs-similar of the week; FB 1 play (not distributed on either platform → also check for a restriction).
6. Change: the 2026-11-29 repackage proposal (repackage.md: "They Vanished and Carved CROATOAN on a Post" + "NO DISTRESS CROSS") stands: owner/production task to apply in an evening slot; owner to check Studio for a restriction.
7. Test next: counts as a 1/3 repackage when applied; compare 72 h after the change.
