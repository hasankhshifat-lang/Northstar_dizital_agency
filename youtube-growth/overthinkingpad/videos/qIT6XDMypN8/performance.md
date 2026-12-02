# Performance: qIT6XDMypN8

Why Your Brain Reads Short Texts as Angry (long, published 2026-11-25T00:00:06Z)

Append-only checkpoint log (growth.py snapshots).

- 2026-11-29 · 72h (age 112.8 h) · views 1 · engagedViews/views 1/1 = 1.000 · avg % viewed 5.21% · avg duration 33 s · US share 0.0% · subs gained 1 · public views 1 · data_through 2026-11-25 · source: YouTube Data API + YouTube Analytics API (own OAuth client)
  - retention: no curve returned (too few views)
  - below channel median at 72h (long, n=5): views 1 vs median 18, engaged 1 vs 10
  - hypothesis (growth order topic → packaging → hook → story → satisfaction): topic/package: 1 view, data to publish day only (partial); long-form discovery is near zero on the channel.

## Diagnostic report (weekly audit 2026-11-30)
1. **What went wrong?** Almost nobody was shown the video: 1 public view in ~6 days (Data API 2026-11-30).
2. **Metric:** 72h Analytics 1 view (data to 11-25), public 1; channel long-form 72h median ~11–18 (n=6).
3. **When:** from publish (11-24 19:00 ET); no later pick-up.
4. **Likely cause (growth order):** topic demand/discovery first (hypothesis): a 2-subscriber channel's long videos get
   no browse/suggested tests; the Short (kyphkB4zuzc, 243 views, US 37%) did not hand viewers over. Packaging can't be
   judged without impressions (n/a).
5. **Evidence:** traffic sources = 1 search view; long-form 7 d channel total 32 views vs Shorts 699 (11-22…11-28);
   same pattern on KsNL4L1DfmE (2) and 6zjwSdC6JgI (0 at 18 h).
6. **What can change:** Short → long bridge (related-video link, Studio), set playlist, end screen to the set; the
   proposed repackage (repackage.md) only after the owner confirms impressions > 0 in Studio.
7. **Test next:** EXP-overthinkingpad-003 (related-video link); owner Studio Reach export (impressions) to split
   discovery from packaging.
- 2026-12-02 · 7d (age 184.8 h) · views 1 · engagedViews/views 1/1 = 1.000 · avg % viewed 5.21% · avg duration 33 s · US share 0.0% · subs gained 1 · public views 2 · data_through 2026-11-25 · impressions/CTR n/a (not in API) · source: YouTube Data API + YouTube Analytics API (own OAuth client)
  - retention (growth.py retention): no curve returned (too few views)
  - below channel median at 7d (long, n=5): views 1 vs median 18, engaged 1 vs 11
  - hypothesis (growth order topic → packaging → hook → story → satisfaction): topic/package at channel level (unchanged): 1 view, data only to publish day (data_through 2026-11-25); long-form discovery near zero; recheck at 14d.
