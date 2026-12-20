#!/bin/sh
# Join the chapter segments, lay the mix under them, write the film and its poster.
set -e
cd "$(dirname "$0")/.."
: > build/seg/list.txt
for c in 00 01 02 03 04 05 06 07 08 09 10; do echo "file 'ch$c.mp4'" >> build/seg/list.txt; done
ffmpeg -v error -y -f concat -safe 0 -i build/seg/list.txt -i build/mix.wav -map 0:v -map 1:a -c:v copy \
  -c:a aac -b:a 192k -shortest -movflags +faststart tcp-fid-tracker-training.mp4
ffmpeg -v error -y -ss 46 -i tcp-fid-tracker-training.mp4 -frames:v 1 -q:v 2 poster.jpg
ffprobe -v error -show_entries format=duration -of csv=p=0 tcp-fid-tracker-training.mp4
