#!/bin/sh
# One-command build of the training film from the live-site recordings in rec/.
# Re-record (needs the live site, Xvfb and Chromium):  cd rec && xvfb-run -a -s "-screen 0 2880x1620x24" node record.js
# Narration: ElevenLabs (voice Becky, eleven_multilingual_v2) from vo/script.txt -> vo/n.mp3; python3 vo/prep.py -> narration.wav, words.json, chapters.json
set -e
cd "$(dirname "$0")"
python3 build/sync.py
python3 build/music.py
seq 0 $(($(python3 -c "import json;print(len(json.load(open('film.json'))['chapters']))")-1)) | xargs -P4 -I{} python3 build/composite.py {}
./build/mix.sh
python3 build/srt.py
./build/assemble.sh
