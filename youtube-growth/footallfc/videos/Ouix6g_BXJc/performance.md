# Ouix6g_BXJc · Zidane's Last Game Ended With a Red Card #shorts

Append-only checkpoint log (growth.py snapshots).

- 2026-11-25 · 24h (age 38.8 h) · Analytics n/a (not in yet, data_through null) · public views 816 · likes 4 · source: YouTube Data API + YouTube Analytics API (own OAuth client)
- 2026-11-29 · 72h (age 134.8 h) · views 883 · engagedViews/views 159/883 = 0.180 · avg % viewed 33.45% · avg duration 19 s · US share 0.0% · subs gained 1 · public views 973 · data_through 2026-11-26 · source: YouTube Data API + YouTube Analytics API (own OAuth client)
  - retention (growth.py retention): biggest drops at 5.1 s (-0.132), 5.7 s (-0.082), 9.1 s (-0.069); no script file in social/scripts/ for this video, not mapped
  - at/above channel median at 72h (short, n=13): views 883 vs median 171

## Diagnostic report (weekly audit 2026-11-30; 72 h, data to 11-26, Analytics API)
1. What went wrong? Big reach, weak hold: 883 views but engaged ÷ views 0.180 (channel low), 33.5% viewed, US 0 of 883.
2. Which metric? engagedViews 159/883; retention vs similar 0.34 at 0.6 s → 0.15 at 6.3 s; watch ratio 1.07 → 0.38 by 12 s.
3. When? Biggest drops at 5.1 s (−0.132), 5.7 s, 9.1 s, 12.0 s. Subtitles (`videos/zidane-2006-short/zidane-2006-short.srt`):
   the hook ends at 3.7–6.9 s ("And Zinedine Zidane walked off with a red card.") and the drop starts as it lands, then "July
   9, 2006. Berlin." (6.9 s) and "France against Italy." (9.6 s) continue it.
4. Likely cause (growth order): topic demand fine (famous incident). Hook (priority 3, hypothesis): the hook gives the whole
   payoff away (red card, last game) and the next lines are date/place, so there is no open question at 5 s. The feed also
   seems to have tested it outside the US (US 0; per-country split not in the snapshot = data gap), where the old puppet style
   and a non-caricature #10 may read weakly.
5. Evidence: identical 5–8 s date-line drop on Higuita, Panenka, Balotelli; Zidane has the lowest engaged ratio of all 15.
6. What can change? Hold back the payoff (ask "why would the best player in the world do that in his last game?"), show date
   and place as an on-screen tag only.
7. Test next: EXP-footallfc-002 with the date-line amendment; no repackage proposed (a 5-second-question comment is already up).
- 2026-12-01 · 7d (age 182.8 h) · views 883 · engagedViews/views 159/883 = 0.18 · avg % viewed 33.45% · avg duration 19 s · US share 0% · subs gained 1 · public views 973 · data_through 2026-11-26 · source: YouTube Data API + YouTube Analytics API (own OAuth client)
  - at/above channel median at 7d (short, n=12): views 883 vs median 129.5; rank 12/12 ; engaged median 47.5
  - retention (growth.py retention, 7d): biggest drops at 5.1 s (-0.132), 5.7 s (-0.082), 9.1 s (-0.069). Mapped to social/scripts/zidane-2006-final-red-card.md: 5.1–5.7 s = end of scene 1 (0–6.4 s), right after the hook line pays off "...walked off with a red card" and before scene 2's place card (OLYMPIASTADION · BERLIN · 9 JULY 2006); 9.1 s = inside the scene 2 place/date card. Hypothesis: the hook gives away the ending with no open question, then a static info card
  - caveat: the 7d analytics window ends at data_through (API lag), only 1–4 days after publish; partial 7d data, compare with care
