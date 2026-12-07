# Growth experiment log: overthinkingpad

One card per experiment (template in the skill, section 11). One major variable at a time; baseline first;
≥3 videos per arm or 28 days before deciding. Failed experiments stay here so they are not repeated.
Mirror each card as a row in `social/learning/<channel>.md` → Experiments.

### EXP-overthinkingpad-001 Shorts hook: "the study" vs "your moment" (first line + first frame)
- **Problem:** unknown yet; the first Short (8GYwZB1soxo, "Researchers made students wear an embarrassing shirt…")
  opens on the study set-up. The long video opens on a second-person moment ("You walk into a room…").
- **Baseline:** none yet (first Short goes live 2026-11-16 20:00 ET). Record engaged ÷ views and avg % viewed at 72 h for
  the first 3 Shorts (all study-first) as the control.
- **Hypothesis:** a second-person moment ("You sent the text. Then you reread it eleven times.") stops more scrolls than
  a study set-up, because the viewer sees themselves before the science.
- **Change (one variable):** first line + first frame: viewer's moment vs study set-up. Length, look, voice, publish time
  unchanged.
- **Control:** study-first Shorts.
- **Expected outcome:** engaged ÷ views higher by ≥5 pts at 72 h.
- **Metric + checkpoint:** engagedViews ÷ views and avg % viewed at 72 h and 7 d (`growth.py snapshot`).
- **Sample:** ≥3 Shorts per arm (alternate episodes), so about 3 weeks.
- **Data 2026-11-24 (daily checkpoints):** control 8GYwZB1soxo 7d = 377/638 = 59.1% engaged, 59.4% viewed (Analytics data_through 11-19, same as 72h); HpMzRZJs5So 24h Analytics not in yet. No treatment data yet. Still running, no decision.
- **Data 2026-11-25 (daily checkpoints):** control q4cK6ZazDEo 7d in Analytics = 3/7 engaged (0.429), 77.3% viewed, data_through 11-20, while public views are 281: Analytics still under-reports this Short, use the lifetime read (46.6% to 11-21) for the arm. HpMzRZJs5So 48h and lMU813FS0FE 24h: Analytics not in yet (public 68 and 181). Treatment kyphkB4zuzc: no checkpoint due yet. Still running, no decision.
- **Data 2026-11-29 (daily checkpoints):** control #3 HpMzRZJs5So 72h = 1/10 engaged (0.10), 36.4% viewed (data to 11-25; Analytics far below its 65 public views, re-read at 7d). Treatment #1 kyphkB4zuzc 72h = 58/144 = 0.403, 47.0% viewed, biggest drop 9.9 s (data to 11-26). Arm unknown lMU813FS0FE 72h = 21/73 = 0.288, 29.5% viewed. Control n=3 (0.591, 0.466 lifetime, 0.10), treatment n=1 of 3: still running, no decision. Note: HpMzRZJs5So and lMU813FS0FE were retitled outside a logged run between 11-25 and 11-29 (packaging confound).
- **Status 2026-11-26:** control arm continues: rVtGFCEi3Ak (study-first, "Researchers filmed doctors in training..."), alternating after the 11-24 treatment.
- **Data 2026-11-30 (daily checkpoints):** controls: rVtGFCEi3Ak 72h = 2/3 engaged (Analytics only through the publish day, 2026-11-27; public views 209, so not comparable yet); HpMzRZJs5So 7d = 1/10 = 0.10, 36.4% viewed (data to 11-25, unchanged). Treatment: kyphkB4zuzc (72h 58/144 = 0.403), jPbqoPA2ueY (no checkpoint yet). Status: running, no decision (treatment arm 2 of ≥3).
- **Status 2026-11-24:** treatment arm started: kyphkB4zuzc ("You just read okay, with a period... fourteen times.", 20:00 ET 11-24). The 11-23 Short lMU813FS0FE has no run record (files missing); its title reads study-first, treat its arm as unknown.
- **Status:** planned (weekly audit 2026-11-23). Control arm published 3 of 3 (8GYwZB1soxo 11-16, q4cK6ZazDEo 11-17,
  HpMzRZJs5So 11-22). Control data (YouTube Analytics API via growth.py, own OAuth client):
  8GYwZB1soxo 72h engaged/views 377/638 = 59.1%, avg viewed 59.4% (data to 11-19); lifetime to 11-21 608/1,050 = 57.9%.
  q4cK6ZazDEo 72h only 7 views in Analytics (lagging; 3/7 engaged), lifetime to 11-21 131/281 = 46.6%, avg viewed 49.6%.
  HpMzRZJs5So: no Analytics yet (64 public views at 17.5 h); its 72h reading lands ~11-28 with the API lag.
  Note: the 72h checkpoint under-reported q4cK6ZazDEo (views came on day 4), so read both 72h and 7d for every arm.
  Recommendation: start the treatment arm on the next episode's Short (control videos are already fixed; waiting only
  delays the test). Alternate arms from then on.
- **Result:** none yet (control arm data incomplete; no treatment videos). **Decision:** —
- **Weekly audit 2026-11-30:** control n=4 (8GYwZB1soxo 0.591 at 72h; q4cK6ZazDEo 0.466 lifetime; HpMzRZJs5So 0.10 at 7d;
  rVtGFCEi3Ak lagging, 209 public views) vs treatment n=2 of 3 (kyphkB4zuzc 0.403 at 72h, 47.0% viewed, US 53/144;
  jPbqoPA2ueY no Analytics yet, 155 public views at ~18 h). lMU813FS0FE stays "arm unknown". Retention on both sides
  shows the same drop when the Short turns from the hook to the study set-up: kyphkB4zuzc −10 pts at 9.9 s ("Psychologists
  tested this. Students tried to get…"), lMU813FS0FE −19/−14 pts at 6.5–8.0 s. So the first line may not be the
  bottleneck; the 7–10 s pivot is (hypothesis, n=2 curves). Status: running; next treatment = the next alternating
  Short (HW39Y6pWUtk 11-30 is a control by its title, "One Fact Made Nervous Speakers Better…"). Decide once treatment
  has 3 videos with 7d data (~12-08). Confound: HpMzRZJs5So and lMU813FS0FE were retitled outside a logged run.

### EXP-overthinkingpad-002 Long-form cold open: payoff-first vs scene-first
- **Problem:** long videos lose most viewers in the first 30 s. VSaFr4doR0M: −36 pts at 12.6 s ("That feeling has a
  name." right after the scene), watch ratio 0.14 at 69 s. b9ReSvwwjNw: −20 pts at 20.8 s and −40 pts at 27.7 s
  (recap + "Here's the strange part"), 0.10 at 76 s. Tiny samples (14 and ~10 engaged viewers): hypothesis only.
- **Baseline (scene-first, 3 videos):** VSaFr4doR0M avg viewed 16.8%, watch ratio ~0.93 at 6 s; b9ReSvwwjNw 5.75%;
  nbM4DVNyLo8 (opens "It's four in the afternoon...") pending its 72h/7d data. Source: growth.py snapshot/retention.
- **Hypothesis:** stating the surprising finding and what the viewer will get inside the first 10 s ("They guessed half
  the room noticed. It was a quarter. Here's why your brain gets this wrong, and the one thing that fixes it.") keeps
  more viewers past 30 s than opening on a relatable scene and naming the finding later.
- **Change (one variable):** the first 10–15 s of narration + visuals: payoff/promise first, then the scene. Topic
  bucket, length (10–12 min), look, voice (VibeVoice Frank), thumbnail rules and the 7 PM ET slot unchanged.
- **Control:** scene-first cold open (episodes 1–3).
- **Expected outcome:** watch ratio at 30 s higher by ≥10 pts, and avg % viewed at 7 d higher.
- **Metric + checkpoint:** `growth.py retention` watch ratio at 30 s and 60 s, avg % viewed and engaged ÷ views at 72 h
  and 7 d. Impressions/CTR from a Studio export if the owner provides one (not in API).
- **Sample:** ≥3 long videos per arm (alternate episodes), or 28 days; allow for topic differences.
- **Status:** planned (proposed 2026-11-23; does not touch the Shorts, so it does not confound EXP-001).
- **Status 2026-11-26:** treatment arm started: **KsNL4L1DfmE** (impostor feelings, 19:04 ET 11-26) opens payoff-first ("If you've ever felt like a fraud... here's what the research actually says..."). Controls so far: VSaFr4doR0M, b9ReSvwwjNw, nbM4DVNyLo8, qIT6XDMypN8. Confounds: Thanksgiving evening; new topic bucket.
- **Data 2026-11-29 (daily checkpoints):** controls at 72h: nbM4DVNyLo8 5 views, avg 69 s (10.9%), no retention curve (too few views); qIT6XDMypN8 1 view, avg 33 s (data to publish day only). BbM54vNDsH8 (11-23 ET, arm not recorded on the card) 72h 18 views, avg 112 s (17.3%), drops at 13.0 s and 32.5 s. Treatment KsNL4L1DfmE 48h: Analytics not in yet (2 public). Samples are too small for the 30 s watch-ratio metric; still running, no decision.
- **Result:** — **Decision:** —
- **Status 2026-11-29:** arms alternate: long **6zjwSdC6JgI** (negativity bias, Sun 19:06 ET) = EXP-002 control (scene-first: "Your review comes back. Nine things you did really well..."); Short **jPbqoPA2ueY** (20:03 ET) = EXP-001 treatment #2 (your-moment-first: "Think of something embarrassing from five years ago."). Confound: Sunday evening (off-schedule run, as on 11-22).
- **Data 2026-11-30 (daily checkpoints):** treatment KsNL4L1DfmE 72h: Analytics 0 views (data_through null), public 2 at 88.8 h, no retention curve; control nbM4DVNyLo8 7d: 5 views, 5 engaged, avg 69 s (10.9%), data to 11-24, no curve. Both too small to read the cold open; repackage proposed for KsNL4L1DfmE (packaging only, cold open unchanged). Status: running, no decision (1 treatment of ≥3).
- **Weekly audit 2026-11-30:** unreadable at this sample. Long videos get 0–24 views each (KsNL4L1DfmE 2 public,
  6zjwSdC6JgI 0 at ~18 h), so the 30 s watch-ratio metric has 0–14 viewers per video. Treatment n=1 (KsNL4L1DfmE),
  controls VSaFr4doR0M, b9ReSvwwjNw, nbM4DVNyLo8, qIT6XDMypN8, BbM54vNDsH8 (arm assumed scene-first), 6zjwSdC6JgI.
  Keep alternating (the 11-30 long KiYDifpYBeU should be treatment #2), but **extend the sample rule to 28 days or until
  each arm has ≥100 long-form views**: before that, discovery (EXP-003) is the real bottleneck. No decision.

### EXP-overthinkingpad-003 Shorts → long bridge: related-video link on the Short (owner, Studio)
- **Problem:** Shorts bring 155–1,050 views each; the long videos they come from get 0–24. 7 d to 11-28: Shorts 699
  views vs long 32; traffic to long videos is RELATED_VIDEO/SUBSCRIBER/search only, no SHORTS-feed hand-off visible.
  The description link alone moves almost no one.
- **Baseline (no related-video link known):** long-form views at 7 d for the episodes 11-22…11-29: 11 / 24 / 1 / 2 / n/a,
  median ~6.5 (public counts + growth.py). Source: growth.py snapshot + Data API.
- **Hypothesis:** setting the Short's "related video" to its long video (YouTube Studio only) sends Short viewers to the
  long video and gives the long video its first real audience (views and watch time to learn from).
- **Change (one variable):** related-video link set on the Short within 24 h of publish vs not set. Topic, length, look,
  voice, cold open, slots unchanged. Alternate episodes (the owner does it on every other Short).
- **Control:** Shorts without the related-video link (only the description link).
- **Expected outcome:** long-form 7 d views ≥3× the control arm; RELATED_VIDEO / SHORTS-sourced views appear on the long.
- **Metric + checkpoint:** long video's 7 d views and traffic sources (`growth.py snapshot`), Short's views as the
  denominator (bridge rate = long views ÷ Short views).
- **Sample:** ≥3 episodes per arm (about 2 weeks at 4 episodes/week).
- **Status:** planned (weekly audit 2026-11-30). **Needs the owner** (Studio-only action; the API can't set it). If the
  owner prefers to set it on every Short instead, the card becomes a before/after read with the 11-22…11-29 baseline.
- **Result:** — **Decision:** —

### 2026-12-01 daily checkpoints (growth.py, own OAuth client)
- **EXP-overthinkingpad-001:** control 8GYwZB1soxo 14d = 377/638 = 0.591, 59.4% viewed (data to 11-19, same as its 72h/7d); lMU813FS0FE (arm unknown) 7d = 21/74 = 0.284, 29.5% viewed (data to 11-27; drops 6.5–8.0 s, unchanged). Treatment #2 jPbqoPA2ueY 24h: Analytics not in yet (public 160 at ~40 h). Status: running; sample not met (≥3 per arm with comparable checkpoints), no decision.
- **EXP-overthinkingpad-002:** controls VSaFr4doR0M 14d = 23 views, 17 engaged, 15.9% viewed, 100 s (data to 11-28); BbM54vNDsH8 (arm unrecorded) 7d = 18 views, 112 s, 17.3% (data to 11-25); 6zjwSdC6JgI 24h: Analytics not in yet (public 0 at ~41 h). Treatment KsNL4L1DfmE no new checkpoint. Status: running, unreadable (28-day / ≥100-views-per-arm rule from the 11-30 audit).

### 2026-12-02 daily checkpoints (growth.py, own OAuth client)
- **EXP-overthinkingpad-001:** treatment #1 kyphkB4zuzc 7d = 58/142 = 0.408, 46.95% viewed, 24 s, US 37.3% (data to 11-26; same as its 72h); biggest drop 9.9 s = the [0:07] turn to the study set-up ("Psychologists tested this..."), the same 7–10 s pivot as the control arm. Treatment #2 jPbqoPA2ueY 48h: Analytics not in yet (161 public). Arms with readable 72h+ data: control 3 (0.591 / 0.466 / 0.10), treatment 1 (0.403–0.408). Status: running, no decision (below the card's sample).
- **EXP-overthinkingpad-002:** control qIT6XDMypN8 7d = 1 view, avg 33 s (data still only to publish day 11-25); control b9ReSvwwjNw 14d = 104 views, 11 engaged, avg 77 s (11.2%), data to 11-21 (unchanged); control 6zjwSdC6JgI 48h: Analytics not in yet (0 public). Treatment KsNL4L1DfmE: no new checkpoint (7d due 12-03). Status: running, no decision.

### 2026-12-03 production run (The Overthinking Pad)
- **EXP-overthinkingpad-002:** new **treatment** (payoff-first cold open): 3S8yp57vQLI (19:07 ET 12-03). Arms of 11-30 KiYDifpYBeU and 12-01 k5wOPPdYHss are unrecorded (those runs' files never reached the repo).
- **EXP-overthinkingpad-001:** new **control** (study set-up first, line 1 = "Researchers followed five hundred and forty eight students through their first job hunt."): HA1igaHtb-k (20:04 ET). Note: the study set-up starts at 0 s here, so the 7–10 s "turn to the study" drop seen in both arms can't happen at that point.
- Repackages: none applied; KsNL4L1DfmE and qIT6XDMypN8 already carry their proposed titles (applied unlogged by an earlier run, see their repackage.md).

### 2026-12-03 daily checkpoints (growth.py, own OAuth client)
- **EXP-overthinkingpad-001:** treatment #2 jPbqoPA2ueY 72h = 4/7 = 0.571, 37.66% viewed, 21 s, but Analytics only covers the publish day (data_through 2026-11-30; 162 public views), no retention curve. Arms with readable 72h+ data unchanged: control 3, treatment 1. Status: running, no decision (below the card's sample).
- **EXP-overthinkingpad-002:** control 6zjwSdC6JgI 72h = 0 views (data_through null; 0 public at ~89 h), no curve. Repackage 1/3 proposed (youtube-growth/overthinkingpad/videos/6zjwSdC6JgI/repackage.md): if applied, read its later checkpoints with the change date. Treatment KsNL4L1DfmE 7d not due until 12-04. Status: running, no decision (no arm has readable cold-open data; the longs aren't getting views at all).

### 2026-12-04 daily checkpoints (growth.py, own OAuth client)
- **EXP-overthinkingpad-001:** control HW39Y6pWUtk 72h = 8/19 = 0.421, 52.45% viewed, 26 s (data to 2026-12-01; 14 of 19 views from YouTube search), no retention curve yet. Control rVtGFCEi3Ak 7d = 2/3, 20.7% viewed (Analytics still only to 2026-11-29 against 209 public views: not comparable). No decision (sample rule not met).
- **EXP-overthinkingpad-002:** treatment KsNL4L1DfmE 7d = 1 view, 1 engaged, 22 s (3.4%), data to 2026-12-01, no curve; arm of KiYDifpYBeU still unrecorded, its 72h = 0 views (0 public at ~89 h). Repackage 1/3 proposed for KiYDifpYBeU (youtube-growth/overthinkingpad/videos/KiYDifpYBeU/repackage.md): if applied, read its later checkpoints with the change date. Longs too small to read; no decision.

### 2026-12-05 production run (The Overthinking Pad)
- **Repackages applied (06:40 UTC):** 6zjwSdC6JgI (EXP-002 control) → "Why One Criticism Outweighs Ten Compliments (What the Research Says)" + "ONLY THIS ONE" thumbnail; KiYDifpYBeU (arm unrecorded) → "Your Nerves Show Less Than You Think (Illusion of Transparency)" + "THEY SEE LESS" thumbnail. Both change 1/3. Read later checkpoints of both videos with this change date; packaging, not the cold open, changed.
- **EXP-overthinkingpad-002:** new **control** (scene-first cold open): today's long video (regret, 19:05 ET 12-05).
- **EXP-overthinkingpad-001:** new **treatment** (your moment first, line 1 = "That thing you didn't do years ago... still bugs you more than your actual mistakes?"): today's Short (20:08 ET).

### 2026-12-05 daily checkpoints (growth.py, own OAuth client)
- **EXP-overthinkingpad-001:** lxUVKqPToNY (arm unrecorded) 72h = 0/2 engaged, Analytics to 2026-12-02 against 41 public: not comparable. HA1igaHtb-k (control) 24h = 12 public, Analytics not in. No decision; status running.
- **EXP-overthinkingpad-002:** k5wOPPdYHss (arm unrecorded) 72h = 0 views (0 public). 3S8yp57vQLI (treatment #2) 24h = 0 public. No decision; status running.
- Repackage 1/3 proposed for k5wOPPdYHss and lxUVKqPToNY (see their repackage.md). 6zjwSdC6JgI and KiYDifpYBeU were repackaged 06:40 UTC today; read later checkpoints with that date.

### 2026-12-06 daily checkpoints (growth.py, own OAuth client)
- **EXP-overthinkingpad-001:** HA1igaHtb-k (control) 48h = 12 public (flat since 24h), Analytics not in. No decision; status running.
- **EXP-overthinkingpad-002:** 3S8yp57vQLI (treatment #2) 48h = 0 public, Analytics not in. Repackage 1/3 proposed for it (repackage.md); if applied, its later checkpoints are confounded for this card (note on its row). No decision; status running.

### 2026-12-07 production run (The Overthinking Pad)
- **Repackages applied (06:46 UTC), change 1/3 each:** 3S8yp57vQLI (EXP-002 treatment #2) → "Why “Good Enough” Can Feel Better Than the Best" + "DOOR STILL OPEN"; HA1igaHtb-k (EXP-001 control) → "Chased the Perfect Job, Felt Less Happy (Psychology Study) #shorts" + "STILL CHECKING?"; k5wOPPdYHss (arm unrecorded) → "The Famous Jam Study Said More Choice Hurts. Then Scientists Checked" + "NOT SO SIMPLE"; lxUVKqPToNY (arm unrecorded) → "24 Jams Sold Less Than 6. Then Other Labs Tried It #shorts" + "OR DID IT?". Read their later checkpoints with this date (confound for both cards).
- **EXP-overthinkingpad-002:** new **treatment** (payoff-first cold open, "If you've ever lain awake with a half finished task circling your head... here's what the research actually says."): today's long video (Zeigarnik, 19:04 ET 12-07).
- **EXP-overthinkingpad-001:** new **control** (study first, line 1 = "Researchers asked seventy three students to think of two important tasks they hadn't planned yet..."): today's Short (20:07 ET).
