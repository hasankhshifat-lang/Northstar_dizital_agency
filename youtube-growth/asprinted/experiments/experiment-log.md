# Growth experiment log: asprinted

One card per experiment (template in the skill, section 11). One major variable at a time; baseline first;
≥3 videos per arm or 28 days before deciding. Failed experiments stay here so they are not repeated.
Mirror each card as a row in `social/learning/<channel>.md` → Experiments.

### EXP-asprinted-001 Title framing: event-first vs press-first (long-form)
- **Problem:** the first long video (press-first title "What America Read the Morning After Titanic Sank") had 8 public
  views at ~18 h, while its Short had 445 (Data API, 2026-11-16 18:24 UTC). Search demand for press framing ("newspaper
  got it wrong", "Dewey defeats Truman") is near zero in the last 90 days; event searches have demand.
- **Baseline:** n=1 long (nfI5VIM0wP8), no analytics yet (data to 11-14). **Not usable until the channel can set custom
  thumbnails** (HTTP 403, channel not verified): a default-frame thumbnail confounds any packaging test.
- **Hypothesis:** titles that lead with the event and its human stakes (press angle as the twist) get more browse and
  search clicks than titles that lead with the newspaper.
- **Change (one variable):** long-form title framing. Thumbnail style (archive), length, publish time unchanged.
- **Control:** press-first titles ("What the papers said…", "The headline that…").
- **Expected outcome:** higher long-form views and engagedViews at 72 h and 7 d; CTR if vidIQ/Studio becomes available.
- **Metric + checkpoint:** views + engagedViews at 72 h / 7 d (`growth.py snapshot`), YouTube search share.
- **Sample:** ≥3 long videos per arm, alternating days, after custom thumbnails work.
- **Status:** planned (needs: channel verification for thumbnails; owner OK on title approach).
- **Update 2026-11-23 (weekly audit):** precondition 1 is met: custom thumbnails have been set on every upload since
  2026-11-17 (schedule log; 1xyUQOa6VgM onward). Still waiting for the owner's OK on the title approach, so the test has
  **not started**. The titles published so far were mixed without a plan, so they are **not** experiment data. For the
  record only (observational, different topics, n=2 per side, analytics lag): press-first longs nfI5VIM0wP8 (Titanic) 10
  views at 7d, a9Hca04eBvw (Twain) 17 views at 72h; event-first longs 1xyUQOa6VgM (False Armistice) 6 views at 72h,
  i9y8-aeF-qE (Comet) 0 (public 0 at ~90 h). Source: `growth.py snapshot` (YouTube Analytics API, own OAuth client, data
  through 2026-11-18…11-20) and Data API public counts 2026-11-23 18:23 UTC. All four are far below any useful level; the
  bigger problem is that long videos get almost no impressions at all (topic demand, see weekly audit), so this test
  should run on high-demand topics, or its signal will be lost in near-zero counts. pnyrzN9UnR8 (USS Maine, 11-23,
  event-first) is the next long video, also outside the test.
- **Update 2026-11-30 (weekly audit):** still **not started** (no owner OK). New confound: between 11-25 and 11-29
  **12 of the 14 public videos were retitled outside any logged run** (current titles differ from the upload titles in
  the schedule log; no commit or log row; actor unknown, possibly the owner in Studio). Most new titles are event- or
  hook-first ("The Biggest False Alarm in Newspaper History", "The 5-cent Stamp That Stole $15 Million"), so the
  press-first control arm no longer exists on the channel. Long-form views after the retitles stay near zero (72 h: 3 / 1
  / 0 for pnyrzN9UnR8 / 5luIUIdumTU / eJOP7pf60zw; Data API 2026-11-30: 4 / 3 / 0 public), so titles alone are not
  moving long-form discovery (observational, not this card's sample). Recommendation: keep the card planned but run it
  only after the owner says who changes titles; packaging changes must be logged as repackages (playbook step 8).
- **Result:** — **Decision:** — (no data from the card's sample yet)

### EXP-asprinted-002 Short beat 2: spoken date line vs straight to the conflict
- **Problem:** every Short so far spends seconds ~2–9 on a spoken provenance line ("That is a real front page, printed on
  the evening of April fifteenth, nineteen twelve."). In the only Short with a retention curve, I3uM_6UVWp0, the three
  biggest drops are at 6.4 s (−0.086), 7.9 s (−0.060) and 9.5 s (−0.051), exactly on "evening of April fifteenth /
  nineteen twelve." (srt lines 4–5), and watch ratio falls from 1.137 at 5.8 s to 0.761 at 11.1 s, relative retention
  0.46 vs similar Shorts (`growth.py retention`, data through 2026-11-21). The RUNBOOK's own timing wants 3–10 s to be the
  conflict, not background.
- **Baseline:** Shorts, channel 7d (11-15…11-21): engagedViews/views 242/712 = 0.34, avg % viewed 54.7%, avg view
  duration 29 s (`channel-report`, Analytics API). Per video at 72h: XxaVSsEPZ9Y 6/24 = 0.25, 40.5%; I3uM_6UVWp0 at 7d
  117/364 = 0.32, 57.0%. n=4 Shorts, two with near-zero data.
- **Hypothesis:** cutting the spoken date/provenance sentence (keeping the date and paper name as on-screen text on the
  page label) and going from the headline straight to the conflict question raises the share of viewers past 10 s.
- **Change (one variable):** Short beat 2 narration only: no spoken "That is a real front page, printed on <date>"; the
  date stays on screen. Hook line, length (45–60 s), thumbnail look, music, voice (VibeVoice Frank) and 8 PM ET slot
  unchanged.
- **Control:** current structure (spoken date line in beat 2).
- **Expected outcome:** higher watch ratio at 10 s and higher avg % viewed; engagedViews/views at least as high.
- **Metric + checkpoint:** `growth.py retention` watch ratio at ~10 s, avg % viewed and engagedViews/views at 72 h and 7 d.
- **Sample:** ≥3 Shorts per arm, alternating days (6 episodes), topics balanced by demand where possible.
- **Status:** planned (proposed 2026-11-23; production change in the Short script only; owner may veto).
- **Update 2026-11-30 (weekly audit):** not formally started (no alternation was declared), but the production runs
  drifted into both arms, so here is the **observational** read (not a result; different topics, n small; `growth.py
  retention`, YouTube Analytics API, data through 2026-11-28): spoken date/provenance line in beat 2: I3uM_6UVWp0
  watch ratio 0.761 at 11.1 s; PbeFEYKifSw ("A New York front page, two days after the battleship Maine blew up in
  Havana", 5.4–11.9 s) 0.571 at 12.6 s, biggest drop 8.4 s (−0.107) inside that line. No spoken date line:
  CSDLgSTq_vA 0.532 at 12.4 s, drops at 5.3–7.1 s inside its long first sentence ("…said to have made more than nine
  million dollars in a few months, by dealing in postal coupons", 0.9–10.3 s). W-GwriXluFw, VRdLoPiA5Rs, T24EWQ-V1RM:
  no curve yet. Read: both versions lose about half the audience by ~12 s; the common factor is a **long first or
  second sentence before the question**, not the date itself (hypothesis). Keep the card; when it starts, alternate
  declared arms and keep the hook sentence ≤8 words in both arms so only beat 2 differs.
- **Result:** — **Decision:** —

## Repackage note — pnyrzN9UnR8 (USS Maine), 2026-11-30 (playbook step 4/8, not a controlled test)
- **Change 2/3** (1/3 = the unlogged retitle between 11-25 and 11-29, ≥12 h earlier): title "The \"Torpedo\" Hole That
  Started a War" → **"Remember the Maine: How Newspapers Blamed Spain Before the Proof (1898)"**; thumbnail
  thumb_long.jpg ("Before the divers?", Sigsbee) → **thumb_long_v2.jpg** ("No divers yet?", the Journal's "TORPEDO HOLE"
  headline ringed + the real "Divers coming up to report" stereograph, both shown in the video; Remotion archive, 82/100).
- **Signal:** daily checkpoints 2026-11-29: engagedViews 0 at 72 h, bottom third of comparable longs (weak evidence,
  channel-level discovery problem). Impressions/CTR n/a (vidIQ).
- **Read at:** +72 h and +7 d after 2026-11-30 14:45 UTC with `growth.py`; no further change before 2026-12-01 02:45 UTC
  (12 h) and at most one more in the video's lifetime.

### EXP-asprinted-003 Long-form length: 10–12 min vs 16–20 min documentary cut (playbook step 7; needs owner OK)
- **Problem:** long videos get almost no distribution. Last 6 longs at 72 h (growth.py snapshots / channel-report,
  YouTube Analytics API): 6, 17, 0, 3, 1, 0 views (median 2); 7 d channel long-form views 8 (11-22…11-28) vs 47 the week
  before; long AVD 55 s, 9.4% viewed (7 d). Shorts of the same episodes: 45, 114, 12 at 72 h and VRdLoPiA5Rs 390 public
  in its first day. Every long video sits at or below the channel's tiny median, so per playbook step 7 we change
  presentation instead of repeating it. Topic was checked first: Custer and Galveston had proven long-form demand (A1
  research 2026-11-29/30) and the Custer long still had 0 views at ~18 h.
- **Evidence for the variable:** every long-form outlier in this week's and last week's A1 research runs 15–42 min
  (Galveston 19–42 min at 7.6–11x; Lincoln 14:30–14:58; Black Sox 25:25), none 10–12 min. Hypothesis: browse/suggested
  surface our long videos next to longer documentaries, and a 10–12 min "explainer" length signals a lighter video than
  viewers searching these events want.
- **Baseline:** the 6 longs above (median 2 views at 72 h; 7 d: 10, 8, 20, 1, n/a, n/a) and AVD as reported.
- **Change (one variable):** runtime 16–20 min (same Archive Light Table look, same voice, same 19:00 ET slot, same
  thumbnail rules, same title framing, topics only from proven demand). The extra time = more primary sources and a
  second act, never padding (compliance §9.2).
- **Control:** 10–12 min longs of comparable-demand topics (alternate within the same week).
- **Metric + checkpoint:** 7 d views + engagedViews, browse + suggested share of views, AVD vs the 3-min benchmark;
  impressions/CTR if vidIQ/Studio becomes available.
- **Sample:** ≥3 longs per arm (≈2 weeks), topics balanced by demand.
- **Status:** **planned; requires owner approval** (CLAUDE.md fixes As Printed long videos at 8–12 min; this audit does
  not change it). If not approved, the fallback presentation test is the long video's opening: start on the same
  first 5 s as the episode's Short (the best-retained moment) instead of the title card.
- **Result:** — **Decision:** —

## 2026-12-03 · repackage eJOP7pf60zw (2/3)
- Change: title "1918 Pandemic \"Ended\" Four Times in Print" → "Philadelphia's 1918 Flu Parade: The Papers Said the Worst Was Over" + new thumbnail (Broad Street + "Danger passing" clipping, "Deaths hadn't peaked yet"). One variable bundle (title + thumbnail together, playbook step 4). Signal: 0 views at ~137 h (daily checkpoints 2026-12-01). Read at the next checkpoints (24 h / 72 h after the change); impressions/CTR only from vidIQ/Studio. **Result:** — **Decision:** —

## 2026-12-04 daily checkpoints (growth.py, own OAuth client)
- **EXP-asprinted-002 (still planned; observational only):** T24EWQ-V1RM (Galveston Short, spoken date line in beat 2 "The first word from Galveston, Texas, in nineteen hundred.") now has a curve (data to 2026-12-01, 19 of 37 public views): biggest drop 8.3 s (−0.1) at the start of that date line; watch ratio 1.3 at 6.5 s → 1.2 at 12.4 s → 1.0 at 18.3 s → 0.7 at 24.2 s (more drops 18–24 s on the background beat "A hurricane had cut the island off…"), then flat to 48 s. Fits the 11-30 read (the loss sits in the long beats before the question/conflict), n=1 more, not a result.
- **EXP-asprinted-001 / 003:** no new data. Repackage 1/3 proposed for kg3rDCKYyQc (youtube-growth/asprinted/videos/kg3rDCKYyQc/repackage.md).

## 2026-12-05 repackages (As Printed daily run, playbook step 4/8)
- **cO8WRBPAykM (Custer), repackage 1/3, ~10:24 UTC:** title "Custer Was Dead. His Generals Read It in the Paper (1876)" → "Little Bighorn 1876: Sherman Called Custer's Death "Exaggerated." Then a Telegram Came" + thumbnail "Confirmed mid-interview" (Sherman portrait + the Herald lines). Signal: 0 views/engagedViews at 72 h, bottom third (daily checkpoints 2026-12-03; weak, channel-level long-form discovery problem). Read at the next checkpoints (24 h / 72 h after the change). **Result:** — **Decision:** —
- **kg3rDCKYyQc (Galveston), repackage 1/3, ~10:24 UTC:** title "Galveston 1900: How "Several Lives Lost" Became 8,000" → "America's Deadliest Hurricane Was First Reported as "Several Lives" (Galveston, 1900)" + thumbnail "The count kept rising" (1900 stereograph card + "Several lives were lost"). Signal: 0 views at 72 h, bottom third (daily checkpoints 2026-12-04; weak). Read at 24 h / 72 h after the change. **Result:** — **Decision:** —

## 2026-12-05 daily checkpoints (growth.py, own OAuth client)
- **EXP-asprinted-001 / 002 / 003:** no readable new data (no retention curves for BbldJvCnJAQ or 3FxuIJoSX7U yet; 24h/48h Analytics not in for the Johnstown and Black Sox pairs). Status unchanged.
- Repackage 1/3 proposed for 3FxuIJoSX7U (long, 72h 0 views) and BbldJvCnJAQ (Short, 72h 9 views vs median 19): see their repackage.md. cO8WRBPAykM and kg3rDCKYyQc were repackaged today ~10:24 UTC; read their 7d checkpoints with that date.

## 2026-12-06 As Printed daily run (repackages)
- **3FxuIJoSX7U (Lincoln), repackage 1/3, ~09:08 UTC:** title "Lincoln Was Shot. The Tribune Said He Died at 11:45 (1865)" → "The Night Lincoln Was Shot, Newspapers Printed Every Rumor (April 1865)" + thumbnail "Both were wrong" (Gardner portrait + Tribune 11:45 + Argus "Seward died at 9:45"). Signal: 0 views at 72 h, bottom third (daily checkpoints 2026-12-05; weak, channel-level long-form discovery problem). Read at 24 h / 72 h / 7 d after the change.
- **BbldJvCnJAQ (Lincoln Short), repackage 1/3, ~09:08 UTC:** title "A Paper Said Lincoln Died at 11:45. He Hadn't. #shorts" → "Lincoln's Doctor Wrote "Pulse 45" the Minute Papers Said He Died #shorts" + cover "Still breathing" (Abbott's minutes "11.45—45" ringed). Signal: 72 h views 9 vs comparable median 19 (bottom third). One variable family (packaging) only; read at 24 h / 72 h / 7 d.

## 2026-12-06 daily checkpoints (growth.py, own OAuth client)
- **EXP-asprinted-001 / 002 / 003:** still planned; no readable new data. jNgCilkwO0E 72h = 5/7 engaged (0.71), 35.0% viewed, 20 s (data to 12-03) but no retention curve yet; afAuicgLSGQ 72h = 0 views. 48h for the Black Sox pair and 24h for the Eastland pair: Analytics not in. Status unchanged.
