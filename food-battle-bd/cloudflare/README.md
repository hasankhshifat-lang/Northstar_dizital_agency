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
