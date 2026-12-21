#!/usr/bin/env python3
"""ElevenLabs take (vo/n.mp3) -> vo/narration.wav (0.8 s lead-in), vo/words.json (Groq Whisper word times),
vo/chapters.json (each paragraph of vo/script.txt = one chapter) and a take check against the script."""
import json, os, re, subprocess, difflib
D = os.path.dirname(os.path.abspath(__file__)); P = lambda f: os.path.join(D, f)
LEAD = 0.8
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', P('n.mp3'), '-af', f'adelay={int(LEAD*1000)},aresample=48000', '-ac', '1',
                '-c:a', 'pcm_s16le', P('narration.wav')], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', P('narration.wav'), '-ac', '1', '-ar', '16000', '-b:a', '48k', P('asr.mp3')], check=True)
out = subprocess.run(['curl', '-s', 'https://api.groq.com/openai/v1/audio/transcriptions', '-H', 'Authorization: Bearer dummy',
    '-F', 'file=@' + P('asr.mp3'), '-F', 'model=whisper-large-v3', '-F', 'response_format=verbose_json',
    '-F', 'timestamp_granularities[]=word', '-F', 'language=en'], capture_output=True, text=True).stdout
os.remove(P('asr.mp3'))
r = json.loads(out); words = [{'word': w['word'].strip(), 'start': round(w['start'], 3), 'end': round(w['end'], 3)} for w in r['words']]
json.dump({'words': words, 'text': r['text']}, open(P('words.json'), 'w'), indent=0)
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower().replace('-', ''))
paras = [p for p in open(P('script.txt')).read().split('\n\n') if p.strip()]
starts, i = [], 0
for p in paras:
    first = [norm(x) for x in p.split()[:3]]
    for j in range(i, len(words) - 2):
        if all(norm(words[j + k]['word']).startswith(first[k][:4]) for k in range(3)):
            starts.append(words[j]['start']); i = j + 1; break
    else:
        raise SystemExit('chapter start not found: ' + p[:40])
json.dump({'starts': starts, 'end': words[-1]['end']}, open(P('chapters.json'), 'w'))
sw = [norm(x) for x in ' '.join(paras).split()]; tw = [norm(w['word']) for w in words]
sm = difflib.SequenceMatcher(None, sw, tw, autojunk=False)
print('take check: duration', words[-1]['end'], 's; match', round(sm.ratio() * 100, 1), '%; first word at', words[0]['start'])
for op, a, b, c, d in sm.get_opcodes():
    if op != 'equal': print(' ', op, ' '.join(sw[a:b]), '->', ' '.join(tw[c:d]))
# captions use the script's spelling (FID, ISMM, Tuas, thirty...), with the ASR word times
orig = [re.sub(r'\b([A-Z])-(?=[A-Z]\b)', r'\1', x).replace('-', '') if re.fullmatch(r'[A-Z](-[A-Z])+s?\W*', x) else x for x in ' '.join(paras).split()]
fixed = []
for op, a, b, c, d in sm.get_opcodes():
    if op == 'equal' or (op == 'replace' and b - a == d - c):
        for k in range(d - c): fixed.append(dict(words[c + k], word=orig[a + k]))
    elif op == 'replace':
        fixed.append({'word': ' '.join(orig[a:b]), 'start': words[c]['start'], 'end': words[d - 1]['end']})
    elif op == 'delete' and fixed:
        fixed[-1]['word'] += ' ' + ' '.join(orig[a:b])
    elif op == 'insert':
        fixed.extend(words[c:d])
json.dump({'words': fixed, 'text': ' '.join(w['word'] for w in fixed)}, open(P('words.json'), 'w'), indent=0)
print('chapters', starts)
