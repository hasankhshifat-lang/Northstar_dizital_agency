# Performance: VgIgGbrvjKc (whichlifenext)

She Survived the Titanic and Both Its Sister Ships #shorts · short · 52 s · published 2026-11-18T22:00:03Z

Append-only checkpoint log (growth.py snapshots).

- 2026-11-23 · 72h (age 114.8 h) · views 351 · engagedViews/views 155/351 = 0.442 · avg % viewed 53.0% · avg duration 27 s · US share 11.1% · subs gained 0 · data_through 2026-11-20 · source: YouTube Data API + YouTube Analytics API (own OAuth client)
  - retention (growth.py retention): biggest drops at 1.6 s (-0.077), 1.0 s (-0.077), 5.2 s (-0.077); no script file in social/scripts/ for this video, not mapped · impressions/CTR/stayed-to-watch: n/a (vidIQ not connected)

## Diagnostic report (weekly audit 2026-11-23; growth.py snapshot + retention, data to 11-20; script not on main, hook line from the learning database)
1. **What went wrong:** a high-demand topic (Titanic) lost viewers fast: lowest engaged ratio and % viewed of the week.
2. **Metric:** engaged/views 0.442 (week median 0.487); avg % viewed 53.0% (week's lowest; Balloons 57.5%, week median 74.0%); relative retention vs similar Shorts 0.27–0.30 from 5.7 s to 16 s.
3. **When:** first second (drops at 1.0 s and 1.6 s), then 5.2–6.8 s (watch ratio 0.93 at 5.7 s → 0.59 at 10.9 s).
4. **Likely cause (priority order):** demand is fine (Titanic; Violet Jessop Shorts are common, so competition is a secondary factor). Hook (priority 3): a long first line that gives away the payoff ("…and on both of its sister ships when they were hit") over a dark night lifeboat frame. Story (priority 4): the next beat is the 1911 Solent map (Olympic/Hawke) with no open question.
5. **Evidence:** the 5–11 s fall is the steepest relative to similar Shorts on the channel this week; same 5–8 s pattern on Balloons, Alcatraz and Ghost Army.
6. **Change:** hold back the "three ships" payoff and ask one question by second 4; brighter first frame.
7. **Test:** EXP-whichlifenext-002 (planned): open question at 2–6 s vs explanation.
- 2026-11-29 · 7d (age 258.8 h) · views 361 · engagedViews/views 156/361 = 0.432 · avg % viewed 53.339999999999996% · avg duration 27 s · US share 10.8% · subs gained 0 · public views 362 · data_through 2026-11-21 · source: YouTube Data API + YouTube Analytics API (own OAuth client)
  - retention (growth.py retention): biggest drops at 1.6 s (-0.083), 1.0 s (-0.077), 5.2 s (-0.077); no script file in social/scripts/ for this video, not mapped
  - impressions/CTR/stayed-to-watch: n/a (vidIQ not connected)
  - below channel median at 7d (short, n=15): views 361 vs median 574, engaged 156 vs 270
  - hypothesis (growth order topic → packaging → hook → story → satisfaction): hook: engaged 0.432 with drops at 1.0–1.6 s (first frame).
- 2026-12-03 · 14d (age 354.8 h) · views 362 · engagedViews/views 157/362 = 0.434 · avg % viewed 53.11% · avg duration 27 s · US share 10.8% · subs gained 0 · public views 362 · data_through 2026-11-28 · impressions/CTR/stayed-to-watch n/a (vidIQ not connected) · source: YouTube Data API + YouTube Analytics API (own OAuth client)
  - **below channel median at 14d** (short, n=19): views 362 vs median 811, engaged 157 vs 476
  - hypothesis: topic/distribution: stalled since ~day 4 (361 at 7d, 362 at 14d) with mid hold (53% viewed): reached its natural Shorts-feed audience; packaging not the first suspect without CTR
