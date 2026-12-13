#!/bin/sh
# rea-video skill: get the library (github.com/JuneYaooo/rea-video, Apache-2.0) and install its CLI.
#   sh setup.sh      clone on first run (~/rea-video, or $REA_VIDEO_HOME), update later, then pip-install `rea-video`
# Needs git, ffmpeg and Python >= 3.10. Prints LIB=<path> on its last line.
set -e
REPO=${REA_VIDEO_REPO:-https://github.com/JuneYaooo/rea-video.git}
LIB=${REA_VIDEO_HOME:-$HOME/rea-video}
if [ -f "$LIB/pyproject.toml" ] && [ -d "$LIB/rea_video" ]; then
  git -C "$LIB" pull --quiet --ff-only 2>/dev/null || echo "! could not update $LIB (offline?); using the local copy"
else
  [ -e "$LIB" ] && [ -n "$(ls -A "$LIB" 2>/dev/null)" ] && { echo "✗ $LIB exists but is not rea-video. Set REA_VIDEO_HOME."; exit 1; }
  echo "↓ cloning rea-video into $LIB"
  git clone --quiet --depth 1 "$REPO" "$LIB"
fi
command -v rea-video >/dev/null 2>&1 && rea-video --help >/dev/null 2>&1 || bash "$LIB/scripts/install_skill.sh"
rea-video --help >/dev/null && echo "✓ rea-video CLI ready"
echo "LIB=$LIB"
