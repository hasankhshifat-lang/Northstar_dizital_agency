#!/usr/bin/env bash
# Build the KhaiKhai Dhaka site into dist/ for Cloudflare (Workers static assets).
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist && mkdir -p dist/shared
cp khaikhai-dhaka/index.html khaikhai-dhaka/kk.js khaikhai-dhaka/data-dhaka.js dist/
cp shared/ui.css shared/ui.js dist/shared/
cp -r shared/img dist/shared/img
# AdSense: ads.txt must sit at the site root once the publisher id is known.
[ -f khaikhai-dhaka/ads.txt ] && cp khaikhai-dhaka/ads.txt dist/ads.txt
# The prototype lives one folder down; on the site it sits at the root.
sed -i 's#\.\./shared/#shared/#g' dist/index.html dist/data-dhaka.js
sed -i 's# · <a href="\.\./index\.html">All concepts</a>##' dist/index.html
grep -q '\.\./' dist/index.html dist/data-dhaka.js && { echo "relative ../ path left in build" >&2; exit 1; }
echo "built dist/ ($(find dist -type f | wc -l) files, $(du -sh dist | cut -f1))"
