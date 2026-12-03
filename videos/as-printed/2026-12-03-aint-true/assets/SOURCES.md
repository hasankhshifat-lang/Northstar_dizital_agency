# Thumbnail assets — It Ain't True, Is It, Joe? (As Printed, 2026-12-03)

| File | What | Source | Rights |
|---|---|---|---|
| jackson1913_src.jpg | "Shoeless" Joe Jackson, Cleveland AL (baseball), 1913, Harris & Ewing (crop of the TIFF master, portrait area) | https://www.loc.gov/pictures/item/2016884164/ (LC-DIG-hec-02792) | LoC: "No known restrictions on publication" (1913, public domain) |
| jackson1913_cut.png | Cutout of the above (`scripts/cutout.py`, rembg isnet-general-use; the second player's ghost at the right edge cropped off; checked on red) | as above | as above |
| clip_v1.jpg | Great Falls Daily Tribune, 29 Sept 1920, p. 1: ""It ain't true, is it, Joe?"" (IIIF region, full resolution) | https://www.loc.gov/resource/sn84024808/1920-09-29/ed-1/?sp=1 (LCCN sn84024808) | Public domain (US, 1920) |
| clip_kidshead.jpg | Same page: "Just Kids and They Had to Hear Idol's Story to Believe" | as above | Public domain (US, 1920) |
| clip_v3.jpg | The Evening World, 30 Sept 1920, p. 2 (Fullerton): ""It ain't so, Joe, is it?" Jackson gulped back a sob…" (kept for a repackage) | https://www.loc.gov/resource/sn83030193/1920-09-30/ed-1/?sp=2 (LCCN sn83030193) | Public domain (US, 1920) |

No generated art (no Figma/Spline generations, no AI images), no AI face. The real 1913 photograph of Jackson is the dominant
subject. Render: Remotion `style: "archive"` (`thumb_long.props.json`, `thumb_short.props.json`).

## Concepts (thumbnail-rules §12, decided before production, A3)
1. **Face + evidence (chosen):** Jackson's real portrait (cutout, large, right) + the first printed version "It ain't
   true, is it, Joe?" ringed, arrow to his face, the "Just Kids…" headline as a second clipping. Long headline
   **"It just didn't happen"** (Jackson's own 1949 words, quoted; 4 words) · Short **"Changed five times"** (3 words).
   Neither repeats the title ("Say It Ain't So, Joe": What the 1920 Papers Actually Printed); both add to it.
2. Object: the five clippings fanned on the light table, headline "Five versions" (strong evidence, but no face = text-heavy;
   kept for a repackage, with the face added).
3. Location: the 1919 coin-toss photo / Comiskey Park crowd, headline "Did a boy ask?" (weaker: no Jackson).

## Score (thumbnail-rules, /100)
Long: subject clarity 19/20, emotion/curiosity 17/20, headline adds to title 18/20, mobile legibility 14/15, honesty 15/15,
channel look 9/10 = 92; house score (conservative) **86/100**. Short: **84/100** (face + clipping read at phone size; bottom
400 px clear). Phone test (A3) against the research thumbnails (0MwPRfl1VCA, Y4NVvrdXAIQ, 2MZpyrAqrK4, _HUNEsB-wUA, via
`vidiq_get_images`): ours has the largest, clearest face and a readable quote at thumbnail size; it does not lose.
