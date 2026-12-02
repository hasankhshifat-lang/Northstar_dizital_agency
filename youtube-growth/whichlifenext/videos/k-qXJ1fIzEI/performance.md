# Performance: k-qXJ1fIzEI

The Key That Left the Titanic Too Early #shorts (short, published 2026-11-25T13:00:34Z)

Append-only checkpoint log (growth.py snapshots).

- 2026-11-29 · 72h (age 99.8 h) · views 40 · engagedViews/views 22/40 = 0.550 · avg % viewed 55.67999999999999% · avg duration 32 s · US share 0.0% · subs gained 0 · public views 40 · data_through 2026-11-26 · source: YouTube Data API + YouTube Analytics API (own OAuth client)
  - retention (growth.py retention): biggest drops at 1.7 s (-0.136), 5.2 s (-0.136), 13.9 s (-0.091); no script file in social/scripts/ for this video, not mapped
  - impressions/CTR/stayed-to-watch: n/a (vidIQ not connected)
  - below channel median at 72h (short, n=16): views 40 vs median 99.5, engaged 22 vs 50.0
  - hypothesis (growth order topic → packaging → hook → story → satisfaction): topic/packaging: engaged 0.55 is normal, reach 40; "a key" is a niche angle on a crowded Titanic topic. Drops at 1.7 s and 5.2 s.


## Diagnostic report (weekly audit 2026-11-30; YouTube Analytics + Data API via growth.py/yt.py, data to 2026-11-28; vidIQ not connected, CTR/impressions n/a)

1. What went wrong: low reach (40 views), early loss.
2. Metric: 40 views at 72 h; 55.7% viewed; biggest drop at 1.7 s (−0.136); vs similar 0.25 from 6 s to 18 s.
3. When: first 2 s and 6–18 s.
4. Likely cause: **topic fatigue (hypothesis)**: third Titanic Short in 17 days (Jessop 11-18, binoculars 11-25; plus the 11-03 Titanic Short), and the 11-23 research warned a 23.8k Short used almost our exact title the week before.
5. Evidence: early drop at 1.7 s (first frame/line), weakest reach of the 08:00 slot this week (947 / 188 / 40).
6. Change: no more Titanic Shorts until mid-December, and never a title already used by a recent competitor (A2 check).
7. Test next: none on this video (no repackage: 40 views give no signal); bucket rotation rule in the calendar.
- 2026-12-02 · 7d (age 171.8 h) · views 40 · engagedViews/views 22/40 = 0.550 · avg % viewed 55.68% · avg duration 32 s · US share 0.0% · subs gained 0 · public views 41 · data_through 2026-11-26 · impressions/CTR/stayed-to-watch n/a (vidIQ not connected) · source: YouTube Data API + YouTube Analytics API (own OAuth client)
  - retention (growth.py retention): biggest drops at 1.7 s (-0.136), 5.2 s (-0.136), 13.9 s (-0.091), 29.0 s (-0.091), 3.5 s (-0.091); no script file in social/scripts/ for this video, not mapped (curve unchanged from 72h, data to 11-26)
  - below channel median at 7d (short, n=22): views 40 vs median 311.0, engaged 22 vs 166.5
  - hypothesis (growth order topic → packaging → hook → story → satisfaction): topic (unchanged from the 72h diagnosis): third Titanic Short in 17 days; engaged 0.55 is normal, reach is the problem. Repackage proposal already open (repackage.md, owner).
