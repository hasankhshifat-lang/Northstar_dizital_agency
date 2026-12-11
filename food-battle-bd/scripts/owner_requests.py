#!/usr/bin/env python3
"""List restaurant owners' listing requests (KV _req/), newest first. --reports lists visitor reports (KV _report/) instead."""
import json, os, pathlib, sys, urllib.parse, urllib.request
PFX = '_report/' if '--reports' in sys.argv else '_req/'
ACC = os.environ.get('CLOUDFLARE_ACCOUNT_ID', 'abb8c246f413734f1307e22da4cc9860')
NS = json.load(open(pathlib.Path(__file__).parent.parent / 'cloudflare' / 'kv.json'))['id']
HDR = {'Authorization': 'Bearer ' + os.environ.get('CLOUDFLARE_API_TOKEN', 'proxy')}
BASE = f'https://api.cloudflare.com/client/v4/accounts/{ACC}/storage/kv/namespaces/{NS}'
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=HDR)).read()
keys = [k['name'] for k in json.loads(get(BASE + '/keys?prefix=' + PFX + '&limit=1000'))['result']]
for k in sorted(keys, reverse=True):
    print(json.dumps(json.loads(get(BASE + '/values/' + urllib.parse.quote(k, safe=''))), ensure_ascii=False))
print(f'{len(keys)} item(s)')
