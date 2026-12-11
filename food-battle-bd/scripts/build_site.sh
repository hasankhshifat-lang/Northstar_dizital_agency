#!/usr/bin/env bash
# Build the KhaiKhai Dhaka site into dist/ for Cloudflare (served from Workers KV by cloudflare/worker.js).
# 1. copy the app, with absolute paths and real page links switched on (data-paths="1");
# 2. scripts/prerender.mjs writes a ready HTML page for every address (pages/), share images (og/), sitemap.xml and robots.txt.
set -euo pipefail
cd "$(dirname "$0")/.."
ORIGIN="${SITE_ORIGIN:-$(python3 -c 'import json;print(json.load(open("site.json"))["origin"].rstrip("/"))')}"
rm -rf dist && mkdir -p dist/shared
cp khaikhai-dhaka/index.html khaikhai-dhaka/kk.js khaikhai-dhaka/data-dhaka.js dist/
cp shared/ui.css shared/ui.js shared/favicon.svg dist/shared/
cp -r shared/img dist/shared/img
# AdSense: ads.txt must sit at the site root once the publisher id is known.
[ -f khaikhai-dhaka/ads.txt ] && cp khaikhai-dhaka/ads.txt dist/ads.txt
# The prototype lives one folder down and uses #/ links; on the site files sit at the root and pages have real addresses.
sed -i 's#\.\./shared/#/shared/#g' dist/index.html dist/data-dhaka.js
sed -i -e 's|href="#/"|href="/"|g' -e 's#<script src="data-dhaka.js">#<script src="/data-dhaka.js">#' -e 's#<script src="kk.js">#<script src="/kk.js">#' \
  -e "s#<html lang=\"bn\">#<html lang=\"bn\" data-paths=\"1\" data-origin=\"$ORIGIN\">#" dist/index.html
grep -q '\.\./' dist/index.html dist/data-dhaka.js && { echo "relative ../ path left in build" >&2; exit 1; }
grep -q 'data-paths="1"' dist/index.html || { echo "page-link switch missing in dist/index.html" >&2; exit 1; }
# Cloudflare Web Analytics beacon, once its token is in site.json (cookie-free page counts).
BEACON="$(python3 -c 'import json;print(json.load(open("site.json")).get("cfBeaconToken",""))')"
if [ -n "$BEACON" ]; then
  sed -i "s#</body>#<script defer src=\"https://static.cloudflareinsights.com/beacon.min.js\" data-cf-beacon='{\"token\": \"$BEACON\"}'></script>\n</body>#" dist/index.html
fi
node scripts/prerender.mjs "$ORIGIN"
echo "built dist/ ($(find dist -type f | wc -l) files, $(du -sh dist | cut -f1))"
