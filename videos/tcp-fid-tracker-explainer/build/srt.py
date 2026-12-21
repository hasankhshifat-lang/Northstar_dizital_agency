#!/usr/bin/env python3
"""subtitles_en.srt from the same caption phrases that are burned into the picture."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from composite import captions, J, VO, LANG
def ts(x):
    ms = round(x * 1000); return f'{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}'
caps = captions(json.load(open(J(VO, 'words.json')))['words'])
caps = [(s, min(e, caps[i + 1][0] - 0.04) if i + 1 < len(caps) else e, t) for i, (s, e, t) in enumerate(caps)]
with open(J(f'subtitles_{LANG}.srt'), 'w') as f:
    for i, (s, e, t) in enumerate(caps, 1):
        f.write(f'{i}\n{ts(max(0, s))} --> {ts(e)}\n{t}\n\n')
print(len(caps), 'subtitles')
