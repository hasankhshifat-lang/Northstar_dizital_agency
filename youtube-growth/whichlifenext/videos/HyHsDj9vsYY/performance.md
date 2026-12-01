# HyHsDj9vsYY · A Wave of Molasses Killed 21 People #shorts

Append-only checkpoint log (growth.py snapshots).

- 2026-11-25 · 24h (age 27.8 h) · Analytics n/a (not in yet, data_through null) · public views 174 · likes 3 · source: YouTube Data API + YouTube Analytics API (own OAuth client)
  - impressions/CTR/stayed-to-watch: n/a (vidIQ not connected)
- 2026-11-29 · 72h (age 123.8 h) · views 188 · engagedViews/views 75/188 = 0.399 · avg % viewed 30.69% · avg duration 14 s · US share 0.0% · subs gained 0 · public views 188 · data_through 2026-11-25 · source: YouTube Data API + YouTube Analytics API (own OAuth client)
  - retention (growth.py retention): biggest drops at 5.3 s (-0.107), 5.8 s (-0.093), 4.8 s (-0.067); no script file in social/scripts/ for this video, not mapped
  - impressions/CTR/stayed-to-watch: n/a (vidIQ not connected)
  - at/above channel median at 72h (short, n=16): views 188 vs median 99.5


## Diagnostic report (weekly audit 2026-11-30; YouTube Analytics + Data API via growth.py/yt.py, data to 2026-11-28; vidIQ not connected, CTR/impressions n/a)

1. What went wrong: viewers left right after the hook; reach stalled after day 1 (174 public views at 24 h → 188 at 72 h and today).
2. Metric: 30.7% avg viewed (week's lowest), AVD 14 s, engaged 0.399; 72 h views 188 vs this week's median 97 (it is above the reach median, below on hold).
3. When: 4.8–5.8 s, right after the on-screen "21 DEAD" at 4.9 s (Sunday review retention); feed stopped testing it within ~24 h.
4. Likely cause (priority: topic demand → hook): **topic demand/crowding (hypothesis)**: the 11-23 research held Molasses as crowded (3 Shorts 16–20k in 11-09…11-18 + a podcast) and it was made anyway; then **hook**: the first line gives the full payoff (21 dead) so the 2–6 s beat has no open question.
5. Evidence: same 5–10 s collapse on every Short this week (vs similar 0.24–0.39 at the 10–20% points); FB (where the topic is less saturated) gave it the week's best avg watch (9.7 s).
6. Change: hold the payoff back; open question at 2–6 s; respect "held" topics in research.
7. Test next: EXP-whichlifenext-002 (planned). No repackage proposed (3 packaging slots unused; the problem is in the video, not the package).
- 2026-12-01 · 7d (age 171.8 h) · views 188 · engagedViews/views 75/188 = 0.399 · avg % viewed 30.69% · avg duration 14 s · US share 0% · subs gained 0 · public views 188 · data_through 2026-11-25 · source: YouTube Data API + YouTube Analytics API (own OAuth client)
  - below channel median at 7d (short, n=19): views 188 vs median 574; rank 7/19 ; engaged median 270
  - retention (growth.py retention, 7d): unchanged from 72h (same data_through 2026-11-25): biggest drops at 5.3 s (-0.107), 5.8 s (-0.093), 4.8 s (-0.067); no script file in social/scripts/, not mapped
  - impressions/CTR/stayed-to-watch: n/a (vidIQ not connected)
  - caveat: the 7d analytics window ends at data_through (API lag), only 1–4 days after publish; partial 7d data, compare with care
