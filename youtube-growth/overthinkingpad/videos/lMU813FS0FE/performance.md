# lMU813FS0FE · 91% of Their Worries Never Happened. So Why Do We Worry? #shorts

Append-only checkpoint log (growth.py snapshots).

- 2026-11-25 · 24h (age 39.8 h) · Analytics n/a (not in yet, data_through null) · public views 181 · likes 1 · source: YouTube Data API + YouTube Analytics API (own OAuth client)
- 2026-11-29 · 72h (age 135.8 h) · views 73 · engagedViews/views 21/73 = 0.288 · avg % viewed 29.45% · avg duration 14 s · US share 0.0% · subs gained 0 · public views 181 · data_through 2026-11-26 · source: YouTube Data API + YouTube Analytics API (own OAuth client)
  - retention (growth.py retention): biggest drops at 6.5 s (-0.191), 8.0 s (-0.143), 7.5 s (-0.095); no script file in social/scripts/ for this video, not mapped
  - at/above channel median at 72h (short, n=5): views 73 vs median 73

## Diagnostic report (weekly audit 2026-11-30)
1. **What went wrong?** Viewers left right after the hook: engaged 0.288, 29.5% viewed, avg 14 s (72h, data to 11-26).
2. **Metric:** engaged ratio 0.288 vs the channel's Shorts median ~0.43; watch ratio 1.00 at 5.5 s → 0.48 at 10.5 s →
   0.19 at 20.5 s.
3. **When:** drops at 6.5 s (−19 pts), 7.0–8.0 s (−10/−14), 11.5 s (−10).
4. **Likely cause:** hook → story turn (priority 3–4): script not on main (run files missing), so line mapping is n/a;
   the title reads study-first, and kyphkB4zuzc drops at the same point where its narration turns to "Psychologists
   tested this…" (hypothesis).
5. **Evidence:** retention curve (growth.py retention); same 7–10 s cliff on kyphkB4zuzc.
6. **What can change:** keep a second viewer-moment beat or a concrete number before naming the study; no study set-up
   before ~10 s.
7. **Test next:** fold into EXP-001 reading (arm unknown, excluded from the result).
- 2026-12-01 · 7d (age 183.8 h) · views 74 · engagedViews/views 21/74 = 0.284 · avg % viewed 29.45% · avg duration 14 s · US share 0% · subs gained 0 · public views 181 · data_through 2026-11-27 · source: YouTube Data API + YouTube Analytics API (own OAuth client)
  - too few videos to compare at 7d (short, n=4)
  - retention (growth.py retention, 7d): unchanged from 72h (same data_through): biggest drops at 6.5 s (-0.191), 8.0 s (-0.143), 7.5 s (-0.095); no script file in social/scripts/, not mapped
  - caveat: the 7d analytics window ends at data_through (API lag), only 1–4 days after publish; partial 7d data, compare with care
