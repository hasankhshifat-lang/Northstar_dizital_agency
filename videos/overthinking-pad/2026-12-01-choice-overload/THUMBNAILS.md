# Thumbnails: 2026-12-01 choice overload

Universal thumbnail skill, `style: "notebook"`. Art = the channel's "you" doodle with the episode's objects (the 24-jar
table; the TV grid of show tiles), drawn by the channel engine (`thumb_art/thumb_episode.js`, rendered with the engine
page; no lettering in the art); headline + tag as live text in **Remotion** (`render.mjs`, props `thumb_long.props.json` /
`thumb_short.props.json`). No generated or third-party images (0 of 3 Figma generations used). Mobile check viewed
(remotion `out/thumb_long_check.png`, `out/thumb_short_check.png`). Concepts and headlines decided before production (A3).

Phone test (A3), at phone size against 4 research thumbnails (`vidiq_get_images`, 0 credits): AUUQZ4D_-9M (grainy
no-skating sign, no text), 61ABBW_qRgw (talking head + "THINKING ≠ SOLVING"), L-CspGzSZRg (doodle before/after +
red "OVERTHINKING"), 7n87ZyY-Oow (painted fantasy dwarf + "JUST PLAY THE GAME"). Ours beats the first two on
readability and topic; L-CspGzSZRg is the closest rival (same doodle genre, louder red); ours wins on a single concrete
question readable in one second (a frozen face + a wall of 24 jars + "24 JAMS OR 6?"). Kept; first repackage lever if
the 12 h verdict shows low CTR: tighter crop on the face + jars, headline "TOO MANY CHOICES?".

## Long (1280×720) `thumb_long.jpg`
Script beats: the jam study (~25%), the meta-analysis twist (~20%), the four conditions (~25%), why it feels bad
(~12%), what to try (~13%). The jam table is the episode's recurring object (hook, ch1, ch2, c3f, Short).
- **A (chosen) character + object:** worried "you" with question marks, reaching toward a table of 24 jars.
- B location: "you" on the couch under the TV grid at night ("STILL SCROLLING?"). C object: four dials turned to
  "high" ("WHEN IT'S REAL").
- Headlines: **24 JAMS OR 6?** (chosen) · TOO MANY CHOICES? · MORE = WORSE?; tag **THE JAM STUDY**. Adds to the title
  (the title names the effect; the thumbnail shows the famous experiment as a question, not a claim).
- Score **84/100**: attention 16, curiosity 17, story 14, composition 13, headline 9, emotion 7, accuracy 4, mobile 4.

## Short (1080×1920, bottom 400 px clear) `thumb_short.jpg`
- **Chosen:** bored "you" on the couch with the remote under a TV grid of show tiles and scroll arrows; headline top;
  tag beside the TV, bottom zone empty.
- Headlines: **STILL SCROLLING?** (chosen) · 24 OR 6? · PICK ONE ALREADY; tag 20 MIN. 0 PICKED.
- Score **82/100**: attention 16, curiosity 16, story 13, composition 12, headline 9, emotion 8, accuracy 4, mobile 4.
  Known nit: the yellow highlight behind SCROLLING? touches the bottom of STILL (Remotion notebook line height); readable.
