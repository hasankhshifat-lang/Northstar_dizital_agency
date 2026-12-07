# usage: python3 clip.py ITEM a b out.jpg  -> full-resolution IIIF crop of lines a..b (raw/<item>.lines.json is at pct:50)
import json, sys, subprocess
it, a, b, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
L = json.load(open(f'raw/{it}.lines.json'))[a:b + 1]; m = json.load(open(f'raw/{it}.record.json'))
x0 = min(l[1] for l in L) - 12; y0 = min(l[2] for l in L) - 8; x1 = max(l[3] for l in L) + 12; y1 = max(l[4] for l in L) + 8
base = m['image'].split('/full/')[0]
subprocess.run(['curl', '-sfL', '-m', '120', '-A', 'archive-research/1.0', '-o', out, f'{base}/{2*x0},{2*y0},{2*(x1-x0)},{2*(y1-y0)}/full/0/default.jpg'], check=True)
