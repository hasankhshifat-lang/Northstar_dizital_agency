#!/usr/bin/env python3
"""Upload dist/ to the Workers KV namespace the khaikhai-dhaka Worker serves from.
Only files whose content changed are uploaded (hashes kept in the KV key _manifest.json); --all uploads everything.
Run scripts/build_site.sh first, then this, then `npx wrangler@4 deploy` (only needed when worker.js changes).
Needs CLOUDFLARE_ACCOUNT_ID and an API token (CLOUDFLARE_API_TOKEN) with Workers KV edit, unless a proxy adds it."""
import base64, hashlib, json, os, pathlib, sys, urllib.error, urllib.request
ACC = os.environ.get('CLOUDFLARE_ACCOUNT_ID', 'abb8c246f413734f1307e22da4cc9860')
NS = os.environ.get('KV_NAMESPACE_ID') or json.load(open(pathlib.Path(__file__).parent.parent / 'cloudflare' / 'kv.json'))['id']
TOKEN = os.environ.get('CLOUDFLARE_API_TOKEN', 'proxy')
dist = pathlib.Path(__file__).parent.parent / 'dist'
BASE = f'https://api.cloudflare.com/client/v4/accounts/{ACC}/storage/kv/namespaces/{NS}'
HDR = {'Content-Type': 'application/json', 'Authorization': 'Bearer ' + TOKEN}
try:
    old = {} if '--all' in sys.argv else json.load(urllib.request.urlopen(urllib.request.Request(BASE + '/values/_manifest.json', headers=HDR)))
except urllib.error.HTTPError as e:
    if e.code != 404: raise
    old = {}
files = {p.relative_to(dist).as_posix(): p.read_bytes() for p in sorted(dist.rglob('*')) if p.is_file()}
manifest = {k: hashlib.sha256(v).hexdigest() for k, v in files.items()}
# Only changed files are written (KV free plan: 1,000 writes a day). The few root files the app loads always go,
# because a KV read of the manifest can be ~60 s stale right after a deploy.
ALWAYS = {'index.html', 'kk.js', 'data-dhaka.js', 'shared/ui.js', 'shared/ui.css', 'pages/index.html', '_redirects.json', '_places.json', 'sitemap.xml', 'robots.txt'}
items = [{'key': k, 'value': base64.b64encode(v).decode(), 'base64': True} for k, v in files.items()
         if k in ALWAYS or old.get(k) != manifest[k]]
if len(items) > 900: sys.exit(f'{len(items)} files changed: over the KV free daily write limit, deploy in parts or rerun tomorrow with the rest')
for i in range(0, len(items), 20):
    r = json.load(urllib.request.urlopen(urllib.request.Request(BASE + '/bulk', data=json.dumps(items[i:i+20]).encode(), method='PUT', headers=HDR)))
    if not r.get('success'): sys.exit(f'KV upload failed: {r}')
if items:
    r = json.load(urllib.request.urlopen(urllib.request.Request(BASE + '/bulk', data=json.dumps([{'key': '_manifest.json', 'value': json.dumps(manifest)}]).encode(), method='PUT', headers=HDR)))
    if not r.get('success'): sys.exit(f'manifest upload failed: {r}')
print(f'uploaded {len(items)} of {len(files)} files to KV {NS}: ' + (', '.join(i["key"] for i in items) if len(items) <= 5 else 'many'))
