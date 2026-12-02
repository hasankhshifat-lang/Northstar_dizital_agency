# Performance: 5luIUIdumTU

The 5-cent Stamp That Stole $15 Million (long, published 2026-11-25T00:00:32Z)

Append-only checkpoint log (growth.py snapshots).

- 2026-11-29 · 72h (age 112.8 h) · views 1 · engagedViews/views 1/1 = 1.000 · avg % viewed 15.439999999999998% · avg duration 105 s · US share 0.0% · subs gained 0 · public views 3 · data_through 2026-11-25 · source: YouTube Data API + YouTube Analytics API (own OAuth client)
  - retention: no curve returned (too few views)
  - below channel median at 72h (long, n=6): views 1 vs median 2.0, engaged 1 vs 0.5
  - hypothesis (growth order topic → packaging → hook → story → satisfaction): topic/package at channel level: 1 view (data to publish day only); As Printed long-form has near-zero discovery overall.

## Diagnostic report (weekly audit 2026-11-30, SKILL §10)
1. **What went wrong?** Almost no one was shown the video: 1 Analytics view at 72 h, 3 public views at 5 days.
2. **Metric:** views 1 vs long median 2 (n=6) at 72 h; 7 d channel long-form views 8 in total (channel-report).
3. **When:** from publication (no first-day lift at all); not a retention collapse (the 1 viewer watched 105 s).
4. **Likely cause (growth order):** topic demand at channel level is not the issue (Ponzi has steady search demand) →
   **distribution/packaging of long videos on a 2-subscriber channel** (hypothesis): no impressions to convert.
   Retitled outside a logged run ("How Charles Ponzi Fooled Boston…" → "The 5-cent Stamp That Stole $15 Million"),
   which did not change views. Impressions/CTR n/a (vidIQ not connected) so topic vs packaging can't be separated.
5. **Evidence:** its Short CSDLgSTq_vA got 114 views at 72 h (140 public) from the same story, so the story itself can
   hold attention; only ~29 related-video views flowed from Shorts to longs in 28 d.
6. **What can change:** presentation of long videos (EXP-asprinted-003, length) and Short → long links (owner: set the
   Short's related video in Studio).
7. **Test next:** EXP-asprinted-003 (owner OK needed); owner Test & Compare once impressions exist.
- 2026-12-02 · 7d (age 184.8 h) · views 3 · engagedViews/views 1/3 = 0.333 · avg % viewed 15.44% · avg duration 105 s · US share 0.0% · subs gained 0 · public views 3 · data_through 2026-11-28 · impressions/CTR n/a (not in API) · source: YouTube Data API + YouTube Analytics API (own OAuth client)
  - retention (growth.py retention): no curve returned (too few views)
  - below channel median at 7d (long, n=6): views 3 vs median 6.0, engaged 1 vs 3.5
  - hypothesis (growth order topic → packaging → hook → story → satisfaction): topic/package at channel level (unchanged): 3 views at 7d, As Printed long-form discovery is near zero (channel 7d long median 6). AVD 105 s from 3 viewers is not readable.
