#!/bin/sh
# One-command build of the training film from the live-site recordings in rec/.
# Re-record (needs the live site, Xvfb and Chromium):  cd rec && xvfb-run -a -s "-screen 0 2880x1620x24" node record.js 0,1,2,3,4,5,6,7,8,9,10
# Narration: VibeVoice voice Grace from vo/script.txt (see .claude/skills/vibevoice-voiceover) -> vo/narration.wav, vo/words.json
set -e
cd "$(dirname "$0")"
python3 build/sync.py
python3 build/music.py
seq 0 10 | xargs -P4 -I{} python3 build/composite.py {}
./build/mix.sh
python3 build/srt.py
./build/assemble.sh
