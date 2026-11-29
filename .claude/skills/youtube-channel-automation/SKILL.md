---
name: youtube-channel-automation
description: "Manage the Which Life Next YouTube channel (@whichlifenext, UCPTrW0n3ONI9uU4WetWwFCQ) directly through the YouTube Data API with the agency's own Google Cloud OAuth client: upload, schedule, edit titles/descriptions/tags/privacy/publish time, set thumbnails, add to playlists, read and reply to comments (including auto comment replies in scheduled tasks), check status and analytics. Use for ANY YouTube channel task. Never route YouTube work through Clawlink or Metricool."
---

# YouTube channel automation (own Google Cloud client)

All YouTube channel work goes **straight to the YouTube API** with `yt.py` in this folder.
Do **not** use Clawlink or Metricool for YouTube, in chat or in scheduled tasks.

## Connection

- Google Cloud project `168994544641`, OAuth client from the environment:
  `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`. `yt.py` turns the refresh token into
  an access token on each run. Never print, log or commit these values.
- Channels (one refresh token each; pick with `--channel NAME` **before** the command, default `whichlifenext`):
  - **Which Life Next** (`@whichlifenext`), ID `UCPTrW0n3ONI9uU4WetWwFCQ` — `--channel whichlifenext`, token `YT_REFRESH_TOKEN`.
  - **As Printed** (`@asprinted`, archive history, created 2026-11-14), ID `UC4w5k2HS3wH-oiPaoYwrDaQ` —
    `--channel asprinted`, token `YT_REFRESH_TOKEN_ASPRINTED` (verified 2026-11-15).
  - **The Overthinking Pad** (`@overthinkingpad`), ID `UCujai-eJcIEOCp7hsPmSPKA` — `--channel overthinkingpad`,
    token `YT_REFRESH_TOKEN_PSYCHOLOGY` (verified 2026-11-15).
  - **Foot All FC** (`@footallfc`, animated football stories, created 2026-11-15), ID `UC1qGYw3aAOeADXrOu1X4HrQ` —
    `--channel footallfc`, token `YT_REFRESH_TOKEN_FOOTALLFC` (verified 2026-11-15). Daily scheduled task "Foot All FC daily Shorts".
  - Connecting a new channel: the owner runs `get_refresh_token.py` on their own computer, picks the channel on
    Google's screen, and pastes the printed token into the environment's settings as a new `YT_REFRESH_TOKEN_<NAME>`
    (never into chat or the repo). A new session picks it up; add it to `CHANNELS` in `yt.py` with its channel ID
    and check with `yt.py --channel NAME whoami`.
  - Every run checks the token belongs to the named channel and stops otherwise.
  - Always say which channel a command is for. Log As Printed actions in the same log files with the channel name.
- Granted scopes: `youtube.force-ssl` (manage videos, comments, playlists, captions, channel),
  `youtube.upload`, `youtube.readonly`.
- YouTube Analytics API: **enabled** (2026-11-08) and working; the refresh token also has
  `yt-analytics.readonly`. Data runs ~2–3 days behind (the latest days come back empty).
- Quota: the project's own 10,000 units/day (an upload is ~100 units, a comment reply 50,
  a list call 1). If the quota is exhausted, say so and stop; do not fall back to Clawlink/Metricool.
- Check the connection first if anything looks off: `python3 yt.py whoami`.

Run from the repo root: `python3 .claude/skills/youtube-channel-automation/yt.py <command>`.

## Never delete on your own

Do not delete videos, comments or playlists unless the user explicitly asks to delete that item
in the current request. `yt.py` has no delete command on purpose.

## Publishing and scheduling

Confirm the title, description, publish time and video file with the user before uploading
(skip only if the request already states all of them explicitly).

```bash
yt.py upload /path/video.mp4 --title "TITLE" --description "DESC" --tags "a,b" \
  --publish-at 2026-11-05T10:00:00Z
```
- `--publish-at` (RFC 3339, UTC) uploads as `private` and YouTube makes it public at that time.
  Convert the user's time explicitly, e.g. `date -u -d 'TZ="Asia/Singapore" 2026-11-05 18:00' +%FT%TZ`,
  and show both UTC and local time back to the user.
- Without `--publish-at`, add `--privacy public` to publish now (default is `private`).
- Shorts: vertical video ≤ 3 min; add `#shorts` to the title or description.
- **AI disclosure is No by default** (owner, 2026-11-29; replaces "always YES" of 2026-11-17): every upload and every
  `update` sets `status.containsSyntheticMedia = false` (Studio: "Altered or synthetic content" = No). Pass `--ai yes`
  only when the video makes a real person appear to say or do something they never said or did (or another case in
  the compliance rulebook section 6). The read API does not return the field, so an `update` always writes the value
  given: pass `--ai yes` again when updating such a video. Check `"aiDisclosed"` in the output.
  `yt.py --channel NAME ai-disclosure no|yes [--video ID] [--dry-run]` sets one video or the whole channel (50 units
  each; all 80 videos on the four channels set to No on 2026-11-29). The old `ai-disclose` command is retired.
- **Paid promotion is always No** (owner, 2026-11-25): every upload and every `update` sets
  `paidProductPlacementDetails.hasPaidProductPlacement = false` (Studio: "Paid promotion" unticked). Check
  `"paidPromotion": false` in the output. `yt.py --channel NAME paid-promo-off [--dry-run]` audits a whole channel and
  sets No where needed (the read returns the field, so only those are written; all 78 videos read No on 2026-11-25).
- **Remixing = "Allow only audio remixing"** (owner, 2026-11-25) on every video. The Data API has no remix field, so
  `yt.py` can't set it: it is the owner's Studio upload default (Settings → Upload defaults → Advanced settings →
  Shorts remixing) plus a bulk edit for existing videos. Don't claim it was set by the API.
- Log every upload/schedule in `social/youtube-schedule-log.md`, then commit and push.

## After-upload playbook (owner, 2026-11-25)

Every video follows `docs/content/after-upload-playbook.md`. Tools for it:
- `yt.py check VIDEO_ID`: `"ready": true` = processed, HD, Paid promotion No (run before the upload run ends).
- `yt.py comment VIDEO_ID "QUESTION"`: the video's 5-second question comment, posted once the video is public
  (commenting on a still-private scheduled video may fail). 50 units. Pinning is Studio-only.
- `yt.py playlists`, `yt.py playlist-create "TITLE" [--description D]` (public by default), `yt.py playlist-add`.
- Publish 2–9 min after the slot (`--publish-at 2026-11-26T00:03:00Z` for a 7 PM EST slot), never on a round minute.
- No edits in the first 4 h after publishing (except typos, wrong facts, compliance); max 3 repackages per video.

## Editing

`yt.py update VIDEO_ID [--title] [--description] [--tags] [--privacy] [--publish-at] [--category]`
changes only the given fields and keeps the rest. Reschedule a scheduled video with `--publish-at`.
Thumbnail: `yt.py thumbnail VIDEO_ID image.jpg` (JPG/PNG, ≤ 2 MB, 1280×720 recommended).
Playlist: `yt.py playlist-add PLAYLIST_ID VIDEO_ID`.
Check: `yt.py videos --max 10`, `yt.py video VIDEO_ID`.
Log every edit in the log file.

## Thumbnails (always, for every new video)

Follow `CLAUDE.md` and `.claude/skills/youtube-thumbnail-creator/SKILL.md`: designed in Figma (`gpt-image-2.5-flare`),
Spline fallback, then the Remotion fallback in `.claude/skills/youtube-growth-intelligence/remotion-thumb/`; channel
style (Which Life Next map, As Printed archive, Overthinking Pad notebook). Check the rendered file, then
`yt.py thumbnail VIDEO_ID social/thumbnails/<file>.jpg`, log it, update `social/thumbnails/README.md`, commit and push.

## Comment replies (manual or in a scheduled task)

1. `yt.py comments --unanswered` lists top-level comments on the channel that the channel has
   not replied to (own comments excluded). Add `--video ID` for one video.
2. For each comment, write a short, friendly, on-topic reply in the commenter's language,
   in the channel's voice (history / "what if" storytelling). One reply per comment.
3. **Skip** (no reply, just log as skipped): spam, links/self-promotion, abuse, hate,
   sexual content, scams, and anything needing a factual claim you are not sure of.
   Never promise anything, share personal info, or argue.
4. Post: `yt.py reply THREAD_ID "text"`.
5. Max **20 replies per run** (quota and spam safety).
6. Log each reply/skip in `social/youtube-comments-log.md` (date, video ID, author, comment
   excerpt, reply or skip reason, reply ID), then commit and push.

In a scheduled task, run this flow without asking for confirmation for each reply, but follow
the skip rules strictly. Report a summary at the end (replied / skipped / errors).

## Analytics

Per `CLAUDE.md`, use vidIQ first. For checkpoint tracking, channel reports, retention drop-offs and YPP progress use
`.claude/skills/youtube-growth-intelligence/scripts/growth.py` (built on this file's client). The YouTube Analytics API through this project is the fallback
(also when vidIQ is out of credits): `yt.py analytics START END [--metrics ...] [--dimensions ...]`.

Useful reports for Shorts (all tested 2026-11-08):
- Per video: `--metrics views,engagedViews,averageViewDuration,averageViewPercentage --dimensions video`.
  `engagedViews / views` ≈ share of viewers who did not swipe away in the first second.
- Traffic sources: `--metrics views --dimensions insightTrafficSourceType` (`SHORTS` = the Shorts feed).
- Countries: `--metrics views --dimensions country`.
- Retention curve for one video: `--metrics audienceWatchRatio --dimensions elapsedVideoTimeRatio`
  plus the filter `video==VIDEO_ID` (call the API with `filters`; yt.py has no `--filters` flag yet,
  so use `yt._call` from Python for this one).
