#!/bin/sh
# Join the chapter segments, lay the mix under them, write the film and its poster. FILM_LANG=bn: the Bangla version.
set -e
cd "$(dirname "$0")/.."
L=${FILM_LANG:-en}; if [ "$L" = en ]; then SFX=; else SFX=_$L; fi
OUT=$(python3 -c "import json;print(json.load(open('film$SFX.json'))['out'])")
POS=$(python3 -c "import json;print(json.load(open('film$SFX.json'))['poster'])")
N=$(python3 -c "import json;print(len(json.load(open('film$SFX.json'))['chapters']))")
python3 -c "print(''.join(f\"file 'ch{c:02d}.mp4'\\n\" for c in range($N)))" > build/seg$SFX/list.txt
ffmpeg -v error -y -f concat -safe 0 -i build/seg$SFX/list.txt -i build/mix$SFX.wav -map 0:v -map 1:a -c:v copy \
  -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
ffmpeg -v error -y -ss "$POS" -i "$OUT" -frames:v 1 -q:v 2 poster$SFX.jpg
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
