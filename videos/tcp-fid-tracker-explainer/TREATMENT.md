# TCP FID Tracker: staff training explainer (2026-12-21)

**For:** technicians and supervisors at MHA ICA Tuas Checkpoint. **Goal:** after watching, a new team member can find,
follow and hand over FIDs, use the Store (including adding items and pictures) and pull reports. **Length:** about 3 min 50 s.
**Voice:** ElevenLabs, voice "Becky – British Professional Narrator", model eleven_multilingual_v2 (owner's request:
"use elevenlabs for voice"; this replaces the VibeVoice default for this film).

Updated version of `videos/tcp-fid-tracker-training/` (same camera grammar: the Lemo-Opuscar *Mascot Screencast*
recording-software camera, adapted to the real live site, no mascot). New since the first film: the hourly ISMM check
and its time on the home screen, hourly reminders for urgent FIDs without an approved EOT, item pictures, "Add an item"
with barcode lookup and photo identification, low stock with pictures, pictures in the exports.

## Structure: a day on shift (13 chapters)
00 Welcome · 01 Home tiles and search · 02 A FID's details · 03 Reminders · 04 Shift tech report · 05 Pending approval ·
06 Close FID · 07 Store · 08 Add an item · 09 Low stock · 10 Export · 11 Overview · 12 Refresh and alerts.

## Honesty notes
- Recorded on the live site in a real browser; every write request was blocked, nothing was saved.
- The live inventory has no item pictures yet, so the recording browser shows sample product pictures (generated in
  Figma, `rec/itempics/`) for the sample items. They are only in the film.
- Reporter names, contacts, fault photos and timeline names are blurred.

## Sound
Original soft bed (build/music.py), ducked under the voice; no whooshes; −14 LUFS.

## Bangla version
`tcp-fid-tracker-explainer-bangla.mp4` uses the same recordings and timing with a Bangla voiceover (ElevenLabs eleven_v4,
voice Tazim), Bangla captions, chapter labels and cards in Hind Siliguri, and `subtitles_bn.srt`. App button names
(Overdue, Close FID, Add an item, Export...) stay in English so staff find them on screen.
Build: `python3 vo_bn/prep_bn.py` (places each take at its chapter start, writes narration.wav and words.json), then
`FILM_LANG=bn` for composite.py (all chapters), mix.sh, srt.py and assemble.sh.
