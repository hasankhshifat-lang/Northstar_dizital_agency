# Performance: W-GwriXluFw

The 1918 Headline That Ignored 4,000 Deaths #shorts (short, published 2026-11-26T01:00:13Z)

Append-only checkpoint log (growth.py snapshots).

- 2026-11-29 · 72h (age 87.8 h) · views 12 · engagedViews/views 3/12 = 0.250 · avg % viewed 46.09% · avg duration 26 s · US share 0.0% · subs gained 0 · public views 45 · data_through 2026-11-26 · source: YouTube Data API + YouTube Analytics API (own OAuth client)
  - retention: no curve returned (too few views)
  - below channel median at 72h (short, n=6): views 12 vs median 18.0, engaged 3 vs 4.5
  - hypothesis (growth order topic → packaging → hook → story → satisfaction): hook: engaged 0.25 (3/12), the first frame loses the scroll; sample tiny.

## Diagnostic report (weekly audit 2026-11-30, SKILL §10)
1. **What went wrong?** Weak start in the Shorts feed: 12 views at 72 h, engaged 0.25 (3/12).
2. **Metric:** views 12 vs Shorts median 18 (n=6) at 72 h; engaged 0.25 vs 0.41–0.62 for the Ponzi/Maine Shorts.
3. **When:** first second (engaged ratio = stayed past the first frame); no curve (too few views).
4. **Likely cause (growth order):** topic demand (1918 flu angle, weak demand, see eJOP7pf60zw) → hook: the Short opens
   on two headline fragments ("Grip decreasing. / Danger passing, doctors believe.", 0.9–5.7 s) and only then says where
   and when (7.4 s), so the first frame shows a page with no person or stakes (hypothesis; n=1).
5. **Evidence:** Shorts that opened on a person or a number did better this week (VRdLoPiA5Rs Custer quote: 390 public
   in day 1; CSDLgSTq_vA Ponzi "nine million dollars": 114 at 72 h).
6. **What can change:** first frame with a person/number + the stakes in the first sentence (≤8 words).
7. **Test next:** fold into EXP-asprinted-002 when it starts (keep hook sentence short in both arms).
- 2026-12-03 · 7d (age 183.8 h) · views 12 · engagedViews/views 3/12 = 0.250 · avg % viewed 46.09% · avg duration 26 s · US share 0.0% · subs gained 0 · public views 45 · data_through 2026-11-26 · impressions/CTR/stayed-to-watch n/a (vidIQ not connected) · source: YouTube Data API + YouTube Analytics API (own OAuth client)
  - retention: no data yet (growth.py: too few views, 12)
  - **below channel median at 7d** (short, n=7): views 12 vs median 24, engaged 3 vs 6
  - hypothesis: topic/packaging: Analytics still only to 11-26 (publish day, 12 of 45 public views); engaged 0.25 = most viewers swiped in the first second (first frame/line)
