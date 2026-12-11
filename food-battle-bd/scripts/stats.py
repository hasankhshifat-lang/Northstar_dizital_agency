#!/usr/bin/env python3
"""Weekly numbers for the marketing plan (section 11), from the site's own counters in D1 (tables ev and act).
Usage: python3 scripts/stats.py [days=7]. Needs wrangler access (same as deploys)."""
import json, os, subprocess, sys
days = int(sys.argv[1]) if len(sys.argv) > 1 else 7
ENV = dict(os.environ, CLOUDFLARE_API_TOKEN=os.environ.get('CLOUDFLARE_API_TOKEN', 'dummy-proxy-token-0000000000000000000000'),
           NODE_EXTRA_CA_CERTS=os.environ.get('NODE_EXTRA_CA_CERTS', '/root/.ccr/ca-bundle.crt'))
SINCE = f"date('now', '+6 hours', '-{days} days')"  # Dhaka days
def q(sql):
    out = subprocess.run(['npx', '-y', 'wrangler@4', 'd1', 'execute', 'khaikhai-votes', '--remote', '--json', '--command', sql],
                         cwd=os.path.dirname(os.path.dirname(os.path.abspath(__file__))), env=ENV, capture_output=True, text=True)
    if out.returncode: sys.exit(out.stderr[-2000:])
    return json.loads(out.stdout)[0]['results']
def table(title, rows):
    print('\n' + title); print('-' * len(title))
    if not rows: print('(none yet)'); return
    keys = list(rows[0]); w = {k: max(len(k), *(len(str(r[k])) for r in rows)) for k in keys}
    print('  '.join(k.ljust(w[k]) for k in keys))
    for r in rows: print('  '.join(str(r[k]).ljust(w[k]) for k in keys))
print(f'KhaiKhai, last {days} days (Dhaka dates)')
table('North star: weekly active comparers (compared 2+ items, opened a battle or voted)',
      q(f"SELECT COUNT(DISTINCT vid) AS comparers FROM act WHERE day > {SINCE} AND kind IN ('compare','vote')"))
table('Visitors per day', q(f"SELECT day, COUNT(DISTINCT vid) AS visitors, SUM(kind='compare') AS comparers, SUM(kind='vote') AS voters FROM act WHERE day > {SINCE} GROUP BY day ORDER BY day"))
table('Returning visitors (seen on 2+ days)', q(f"SELECT COUNT(*) AS returning FROM (SELECT vid FROM act WHERE day > {SINCE} AND kind='visit' GROUP BY vid HAVING COUNT(DISTINCT day) > 1)"))
table('Where visits came from', q(f"SELECT k AS source, SUM(n) AS visits FROM ev WHERE day > {SINCE} AND event='src' GROUP BY k ORDER BY visits DESC LIMIT 15"))
table('Top pages', q(f"SELECT k AS page, SUM(n) AS views FROM ev WHERE day > {SINCE} AND event='view' GROUP BY k ORDER BY views DESC LIMIT 20"))
table('Votes and foodpanda clicks', q(f"SELECT event, SUM(n) AS total FROM ev WHERE day > {SINCE} AND event IN ('vote','fp','share','compare') GROUP BY event"))
table('Reviews posted', q(f"SELECT COUNT(*) AS reviews FROM votes WHERE hidden = 0 AND day > {SINCE}"))
