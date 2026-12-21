#!/bin/sh
# Mix: ElevenLabs narration (voice Becky) + original music bed, ducked under the voice, normalised to -14 LUFS (two-pass).
set -e
cd "$(dirname "$0")/.."
PAD=$(python3 -c "import json;print(json.load(open('vo/chapters.json'))['end']+3.5)")
F="[0:a]aresample=48000,pan=stereo|c0=c0|c1=c0,highpass=f=70,acompressor=threshold=0.25:ratio=2.5:attack=8:release=120,apad=whole_dur=$PAD,asplit=2[v][k];\
[1:a]aresample=48000,volume=0.42[m];[m][k]sidechaincompress=threshold=0.02:ratio=5:attack=60:release=650:makeup=1[md];\
[v][md]amix=inputs=2:duration=longest:normalize=0"
J=$(nice ffmpeg -hide_banner -i vo/narration.wav -i build/music.wav -filter_complex "$F,loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
nice ffmpeg -v error -y -i vo/narration.wav -i build/music.wav -filter_complex \
 "$F,loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" \
 -c:a pcm_s16le build/mix.wav
ffmpeg -hide_banner -i build/mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -A12 Summary | grep -E "I:|Peak:"
