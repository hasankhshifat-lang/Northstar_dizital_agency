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

## Public votes (name + stars + review)

Votes are stored in the D1 database `khaikhai-votes` (binding `DB`, schema `cloudflare/schema.sql`) and served by
`cloudflare/votes.js`: `GET /api/votes` (all visible votes, cached 20 s), `POST /api/votes` (new vote),
`PATCH /api/votes/<id>` (edit within 30 min with the key the browser got), `POST /api/votes/<id>/helpful`.
No sign-in and no phone numbers. Limits: 5 votes per device per Dhaka day, one per item per device per 24 h,
30 votes per network per day; links are refused. No raw IP is stored (only a daily hash for the network cap).

Moderation (run from `food-battle-bd/`, wrangler as in the update steps):

    npx wrangler@4 d1 execute khaikhai-votes --remote --command "SELECT id, item, name, rating, text, datetime(at/1000,'unixepoch') FROM votes ORDER BY at DESC LIMIT 50"
    npx wrangler@4 d1 execute khaikhai-votes --remote --command "UPDATE votes SET hidden = 1 WHERE id = 'v...'"   # hide a review
    python3 scripts/owner_requests.py --reports                                                                    # reports name the review id

Hidden reviews disappear from the site within about a minute and stop counting in the rankings.
