# KhaiKhai Dhaka on Cloudflare

Live: https://khaikhai-dhaka.khshifat5.workers.dev (Worker `khaikhai-dhaka`, account khshifat5).

The Worker (`worker.js`) serves the built site from the Workers KV namespace `khaikhai-dhaka-site` (`kv.json`).
KV is used instead of Workers static assets because the static-asset upload step uses a short-lived upload
token that this cloud environment's proxy replaces, so it is refused (401).

Update the live site after changing `khaikhai-dhaka/` or `shared/` (run from `food-battle-bd/`):

    scripts/build_site.sh                 # builds dist/ (prototype moved to the site root)
    python3 scripts/deploy_cloudflare.py  # uploads page/code files + changed images (--all: everything); live in ~1-5 min
    npx wrangler@4 deploy                 # only when worker.js or wrangler.jsonc changed

Outside this environment, set CLOUDFLARE_API_TOKEN (Workers Scripts + Workers KV edit) and CLOUDFLARE_ACCOUNT_ID first.
Pages are cached at the edge for 5 minutes, images for a day.

## Google AdSense

Ad spaces are in the page but stay empty (no box, no reserved space) until AdSense is connected:

1. In `khaikhai-dhaka/index.html`, find `const ADSENSE` and set `client` to your publisher id (`ca-pub-…`) and each
   `slots` entry to the ad unit id from AdSense (top 728×90, mobile 320×50, infeed 300×250, list 300×250, side 300×600).
   A slot left empty stays hidden.
2. Create `khaikhai-dhaka/ads.txt` with the line AdSense gives you
   (`google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`).
3. Run the three update steps above; the site then serves `/ads.txt` and the ads.

## Restaurant owner requests

The "List your restaurant" form posts to `/api/owner-request`; the Worker saves each request privately in KV
(`_req/<time>`, never served to visitors). Read them with `python3 scripts/owner_requests.py`; visitor reports on reviews (`/api/report`, KV `_report/`) with `--reports`.
