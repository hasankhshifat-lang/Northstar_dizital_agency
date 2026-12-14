# KhaiDai Dhaka on Cloudflare

Live: https://khaidai.khshifat5.workers.dev (Worker `khaidai`, account khshifat5; the old address khaikhai-dhaka.khshifat5.workers.dev forwards here).

The Worker (`worker.js`) serves the built site from the Workers KV namespace `khaikhai-dhaka-site` (`kv.json`).
KV is used instead of Workers static assets because the static-asset upload step uses a short-lived upload
token that this cloud environment's proxy replaces, so it is refused (401).

Update the live site after changing `khaikhai-dhaka/` or `shared/` (run from `food-battle-bd/`):

    scripts/build_site.sh                 # builds dist/ + pre-renders every page (about 1 min; share pictures cached in .og-cache/)
    python3 scripts/deploy_cloudflare.py  # uploads only changed files (--all: everything); live in ~1-5 min
    npx wrangler@4 deploy                 # only when worker.js or wrangler.jsonc changed

Outside this environment, set CLOUDFLARE_API_TOKEN (Workers Scripts + Workers KV edit) and CLOUDFLARE_ACCOUNT_ID first.
Pages are cached at the edge for 5 minutes, images for a day.

## Page addresses, Google and link previews

On the live site every page has a real address: `/item/d12/naga-drums-chillox-dhanmondi`, `/r/chillox-dhanmondi`,
`/rank/burger`, `/area/dhanmondi/burger`, `/battle/d13-d18/dominos-pizza-vs-street-oven-pizza-dhanmondi`, `/battles`, `/near`, ...
The item id (`d12`) is what counts; the readable part follows the name. The preview copy (claude.ai artifact, or opening
`khaikhai-dhaka/index.html` from a folder) keeps the old `#/item/d12` links: the build switches real addresses on with
`data-paths="1"` in `dist/index.html`.

`scripts/prerender.mjs` (run by the build) opens the built app in headless Chromium and writes, from the app's own data and code:
- `pages/<address>.html`: the page's content, title, description, canonical link, share tags and schema.org data
  (MenuItem, Restaurant with menu, ItemList, BreadcrumbList, WebSite search). Area pages exist only with 3+ items.
- `og/*.jpg`: 1200x630 share pictures for every item and battle, plus `og/default.jpg`.
- `sitemap.xml`, `robots.txt`, `_redirects.json` (short addresses like `/item/d12` forward to the readable one).

The Worker serves `pages/...` for page addresses, 301s short ones, and answers unknown addresses with a real 404 (noindex).
The site address used in canonical links, the sitemap and share tags is `origin` in `site.json`.

### Own domain (when bought)

1. Cloudflare dashboard: add the domain (free plan), change its nameservers at the registrar to Cloudflare's.
2. Workers & Pages > khaidai > Settings > Domains & Routes > Add custom domain (e.g. `khaidai.com.bd`).
3. Set `origin` in `site.json` to `https://<domain>`, add `"vars": { "CANONICAL_HOST": "<domain>" }` to `wrangler.jsonc`
   (the workers.dev address then forwards there with 301), rebuild, deploy both.
4. Google Search Console: add the domain property, submit `https://<domain>/sitemap.xml`.

## Visit counters

The app sends `view`, `compare` (opened a battle, or a second item in one visit), `vote`, `fp` (foodpanda/order link clicked)
to `/api/ev` (`events.js`), counted per Dhaka day in D1 tables `ev` and `act` (schema.sql). Kept: page address, traffic
source (utm_source or referring site) and a random visitor id from the browser. No cookies, IP, names or location. Bots skipped.
Weekly report (north star = weekly active comparers):

    python3 scripts/stats.py        # last 7 days; python3 scripts/stats.py 30 for 30 days

D1 free plan: 100,000 rows written a day, about 2 per page view; past ~40,000 views a day, batch or sample the counters.

Cloudflare Web Analytics (free, cookie-free page loads, Core Web Vitals): create the site in the dashboard
(Analytics & Logs > Web Analytics > Add a site, host = the site address), put the token from its snippet in
`cfBeaconToken` in `site.json`, rebuild and deploy. The API token of this environment can't create it.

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

## Google reviews (5 per branch) — `/api/greviews`

Shows up to 5 Google reviews of a branch, live from Google's official Places API (New), only when a visitor opens
"Google-এর 5টি review দেখুন". Reviews are never stored; only the Google place id is kept in KV (`_place/<branch id>`).
Daily cap: 33 Google calls (about 1,000 a month, the free allowance) (`GP_DAY_MAX` in `google.js`). Until the key is set, the site shows the review count and a Google Maps link.

1. Google Cloud console → APIs & Services → enable **Places API (New)**; billing must be on.
2. Credentials → Create API key → restrict it to **Places API (New)**.
3. Cloudflare dashboard → Workers & Pages → khaidai → Settings → Variables and Secrets → Add →
   type **Secret**, name `GOOGLE_PLACES_KEY`, paste the key → Deploy. (Or `npx wrangler secret put GOOGLE_PLACES_KEY`.)
