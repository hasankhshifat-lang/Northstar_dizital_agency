# Performance: zQ83JK9BaD8

He Robbed 28 Stagecoaches and Left Poems #shorts (short, published 2026-11-24T22:00:33Z)

Append-only checkpoint log (growth.py snapshots).

- 2026-11-29 · 72h (age 114.8 h) · views 57 · engagedViews/views 21/57 = 0.368 · avg % viewed 57.47% · avg duration 29 s · US share 0.0% · subs gained 0 · public views 57 · data_through 2026-11-26 · source: YouTube Data API + YouTube Analytics API (own OAuth client)
  - retention (growth.py retention): biggest drops at 8.3 s (-0.143), 7.8 s (-0.095), 8.8 s (-0.095); no script file in social/scripts/ for this video, not mapped
  - impressions/CTR/stayed-to-watch: n/a (vidIQ not connected)
  - below channel median at 72h (short, n=16): views 57 vs median 99.5, engaged 21 vs 50.0
  - hypothesis (growth order topic → packaging → hook → story → satisfaction): hook: engaged 0.368 is the lowest of the 72h batch; first frame/line lost the scroll; drops cluster at 7.8–8.8 s.


## Diagnostic report (weekly audit 2026-11-30; YouTube Analytics + Data API via growth.py/yt.py, data to 2026-11-28; vidIQ not connected, CTR/impressions n/a)

1. What went wrong: lowest first-second hold of the week and an 8 s cliff.
2. Metric: 57 views at 72 h; engaged 0.368 (week's lowest); watch ratio 1.05 at 5.7 s → 0.57 at 10.9 s (biggest drop at 8.3 s, −0.14); vs similar 0.27 at 10.9 s.
3. When: 0–1 s (engaged) and 8 s.
4. Likely cause: **hook (priority 3), hypothesis**: the title and first line both say the whole story ("robbed 28 stagecoaches and left poems"), so nothing is left to wait for; topic demand was moderate (38k top in the 11-23 research, all with the same laundry-mark angle).
5. Evidence: same 5–12 s pattern as Molasses, marathon, Jessop, Balloons.
6. Change: payoff held back, question at 2–6 s.
7. Test next: EXP-whichlifenext-002.
- 2026-12-02 · 7d (age 186.8 h) · views 57 · engagedViews/views 21/57 = 0.368 · avg % viewed 57.47% · avg duration 29 s · US share 0.0% · subs gained 0 · public views 57 · data_through 2026-11-26 · impressions/CTR/stayed-to-watch n/a (vidIQ not connected) · source: YouTube Data API + YouTube Analytics API (own OAuth client)
  - retention (growth.py retention): biggest drops at 8.3 s (-0.143), 7.8 s (-0.095), 8.8 s (-0.095), 5.2 s (-0.095), 2.1 s (-0.095); no script file in social/scripts/, not mapped (unchanged from 72h)
  - below channel median at 7d (short, n=22): views 57 vs median 311.0, engaged 21 vs 166.5
  - hypothesis (growth order topic → packaging → hook → story → satisfaction): hook (unchanged): title + first line give the whole story away; lowest engaged ratio 0.368. Repackage proposal open (owner).
