#!/usr/bin/env python3
"""Upload dist/ to the Workers KV namespace the khaikhai-dhaka Worker serves from.
Run scripts/build_site.sh first, then this, then `npx wrangler@4 deploy` (only needed when worker.js changes).
Needs CLOUDFLARE_ACCOUNT_ID and an API token (CLOUDFLARE_API_TOKEN) with Workers KV edit, unless a proxy adds it."""
import base64, json, os, pathlib, sys, urllib.request
ACC = os.environ.get('CLOUDFLARE_ACCOUNT_ID', 'abb8c246f413734f1307e22da4cc9860')
NS = os.environ.get('KV_NAMESPACE_ID') or json.load(open(pathlib.Path(__file__).parent.parent / 'cloudflare' / 'kv.json'))['id']
TOKEN = os.environ.get('CLOUDFLARE_API_TOKEN', 'proxy')
dist = pathlib.Path(__file__).parent.parent / 'dist'
items = [{'key': p.relative_to(dist).as_posix(), 'value': base64.b64encode(p.read_bytes()).decode(), 'base64': True}
         for p in sorted(dist.rglob('*')) if p.is_file()]
for i in range(0, len(items), 20):
    req = urllib.request.Request(f'https://api.cloudflare.com/client/v4/accounts/{ACC}/storage/kv/namespaces/{NS}/bulk',
        data=json.dumps(items[i:i+20]).encode(), method='PUT', headers={'Content-Type': 'application/json', 'Authorization': 'Bearer ' + TOKEN})
    r = json.load(urllib.request.urlopen(req))
    if not r.get('success'): sys.exit(f'KV upload failed: {r}')
print(f'uploaded {len(items)} files to KV {NS}')
