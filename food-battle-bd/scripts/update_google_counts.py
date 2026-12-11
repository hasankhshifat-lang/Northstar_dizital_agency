#!/usr/bin/env python3
"""Daily update of Google rating + review count for every KhaiKhai Dhaka branch.

Reads the public Wanderlog place page of each branch (it shows the place's Google rating and
number of Google reviews) and rewrites the numbers in khaikhai-dhaka/data-dhaka.js.
Only numbers are read: no review text, reviewer names or pictures.

  python3 scripts/update_google_counts.py            # update all branches
  python3 scripts/update_google_counts.py --map      # (re)build wanderlog ids from the list pages
Also refreshes each branch's map position (GEO block, used by Near me).
Writes a log line per change to khaikhai-dhaka/google-counts-log.md.
"""
import json, re, sys, time, datetime, pathlib, urllib.request

# STOPPED 2026-12-11: Wanderlog's Terms of Use (section 9) forbid robots or automatic means to access or copy the
# site, so this script must not be run. Ratings now stay at their last checked values until an allowed source is
# set up (e.g. the official Google Places API with the owner's API key).
if '--i-have-written-permission' not in sys.argv:
    sys.exit('update_google_counts.py is disabled: Wanderlog\'s terms forbid automated access. See the note at the top of this file.')

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / 'khaikhai-dhaka' / 'data-dhaka.js'
IDS = ROOT / 'khaikhai-dhaka' / 'wanderlog-ids.json'
LOG = ROOT / 'khaikhai-dhaka' / 'google-counts-log.md'
UA = {'User-Agent': 'Mozilla/5.0 (KhaiKhai daily rating check)'}
LISTS = ['488313/fast-food', '479465/fast-food', '183659/cheap-food', '206593/where-to-eat-the-best-restaurants-in-dhaka-division']
ROW = re.compile(r"\['([a-z0-9-]+)', ((?:\"[^\"]*\"|'(?:[^'\\]|\\.)*')), '([^']+)', ((?:\"[^\"]*\"|'(?:[^'\\]|\\.)*')), ([0-9.]+), (\d+), (\d), ")


def get(url):
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
                return r.read().decode('utf-8', 'replace')
        except Exception as e:  # network hiccup: back off and retry
            err = e; time.sleep(3 * (i + 1))
    raise err


def place_from_html(html, wid):
    """Rating, count and status for Wanderlog place `wid` inside a page."""
    m = re.search(r'"id":%s,"name":"(?:[^"\\]|\\.)*"' % wid, html)
    if not m:
        return None
    tail = html[m.end():m.end() + 8000]
    r = re.search(r'"rating":([0-9.]+),"numRatings":(\d+)', tail)
    closed = re.search(r'"permanentlyClosed":(true|false)', tail)
    # the pin that belongs to this place: mapsPlace directly followed by placeMetadata with the same id
    geo = re.search(r'"mapsPlace":\{"name":"(?:[^"\\]|\\.)*","latitude":(-?[0-9.]+),"longitude":(-?[0-9.]+)[^{}]*\},"placeMetadata":\{"id":%s[,}]' % wid, html)
    return r and {'g': float(r.group(1)), 'n': int(r.group(2)), 'closed': bool(closed and closed.group(1) == 'true'),
                  'geo': geo and [round(float(geo.group(1)), 6), round(float(geo.group(2)), 6)]}


def rows():
    s = DATA.read_text()
    return s, [(m.group(1), m.group(5), m.group(6), m) for m in ROW.finditer(s)]


def build_map():
    s, rs = rows()
    recs = {}
    for l in LISTS:
        h = get('https://wanderlog.com/list/geoCategory/' + l)
        for m in re.finditer(r'"id":(\d+),"name":"((?:[^"\\]|\\.)*)","placePageType"', h):
            p = place_from_html(h, m.group(1))
            if p: recs[m.group(1)] = dict(p, name=json.loads('"' + m.group(2) + '"'))
    ids = json.loads(IDS.read_text()) if IDS.exists() else {}
    for rid, g, n, m in rs:
        src = re.search(r"SRC\.p \+ '(\d+)", s[m.end():m.end() + 200].split('\n')[0])
        if src: ids[rid] = src.group(1); continue
        c = [k for k, v in recs.items() if v['n'] == int(n) and abs(v['g'] - float(g)) < .05]
        if len(c) == 1: ids[rid] = c[0]
    IDS.write_text(json.dumps(ids, indent=1, sort_keys=True) + '\n')
    print('mapped', len(ids), 'of', len(rs), '; unmapped:', [r for r, *_ in rs if r not in ids])


def update():
    ids = json.loads(IDS.read_text())
    s, rs = rows()
    today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=6))).strftime('%-d %b %Y')
    changes, fails, closed, geo = [], [], [], {}
    for rid, g, n, m in rs:
        wid = ids.get(rid)
        if not wid: fails.append(rid + ' (no id)'); continue
        try:
            p = place_from_html(get('https://wanderlog.com/place/details/' + wid), wid)
        except Exception as e:
            fails.append(rid + ' (' + type(e).__name__ + ')'); continue
        if not p: fails.append(rid + ' (not found)'); continue
        if p['closed']: closed.append(rid)
        if p['geo']: geo[rid] = p['geo']
        if p['g'] != float(g) or p['n'] != int(n):
            changes.append((rid, float(g), int(n), p['g'], p['n']))
        time.sleep(1.5)  # be gentle: ~80 pages once a day
    for rid, g0, n0, g1, n1 in changes:
        s = re.sub(r"(\['%s', (?:\"[^\"]*\"|'(?:[^'\\]|\\.)*'), '[^']+', (?:\"[^\"]*\"|'(?:[^'\\]|\\.)*'), )[0-9.]+, \d+," % re.escape(rid),
                   lambda mm: mm.group(1) + ('%g' % g1) + ', ' + str(n1) + ',', s, count=1)
    old = dict(re.findall(r"'([a-z0-9-]+)': \[(-?[0-9.]+, -?[0-9.]+)\]", (re.search(r"const GEO = \{(.*?)\};", s, re.S) or [None, ''])[1]))
    for rid, ll in old.items():  # keep last known position if a page failed today
        geo.setdefault(rid, [float(x) for x in ll.split(', ')])
    block = 'const GEO = {\n' + ',\n'.join("    '%s': [%s, %s]" % (k, v[0], v[1]) for k, v in sorted(geo.items())) + '\n  };'
    s = re.sub(r"const GEO = \{.*?\};", lambda _: block, s, count=1, flags=re.S)
    s = re.sub(r"checked: '[^']*'", "checked: '%s'" % today, s, count=1)
    DATA.write_text(s)
    with LOG.open('a') as f:
        if LOG.stat().st_size == 0: f.write('# Google rating & review count updates\n\n| Date | Branch | Rating | Reviews |\n|---|---|---|---|\n')
        for rid, g0, n0, g1, n1 in changes:
            f.write('| %s | %s | %s → %s | %s → %s |\n' % (today, rid, g0, g1, n0, n1))
        f.write('| %s | run | %d checked | %d changed, %d failed, %d closed |\n' % (today, len(rs) - len(fails), len(changes), len(fails), len(closed)))
    print(json.dumps({'date': today, 'checked': len(rs) - len(fails), 'changed': len(changes), 'failed': fails, 'closed': closed}, indent=1))


if __name__ == '__main__':
    build_map() if '--map' in sys.argv else update()
