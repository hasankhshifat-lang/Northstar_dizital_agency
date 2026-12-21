#!/usr/bin/env python3
"""Bangla narration prep. Takes vo_bn/cNN.mp3 (ElevenLabs eleven_v4, voice Tazim, one take per chapter), places each
take at its chapter start from vo/chapters.json (the recordings follow the English timing) and writes:
  vo_bn/narration.wav  48 kHz mono, same length as the English narration
  vo_bn/words.json     caption words in the cap spelling (TCP, FID, ISMM...) on the final timeline
Word times come from ElevenLabs (cNN.words.json); a take without them is timed by character length."""
import json, os, re, subprocess
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(D)
SR = 48000
LEAD = 0.15                                    # seconds after the chapter start
EXP = {'TCP': 'টি সি পি', 'FID': 'এফ আই ডি', 'ISMM': 'আই এস এম এম', 'EOT': 'ই ও টি', 'PO': 'পি ও', 'PDF': 'পি ডি এফ'}
chs = json.load(open(os.path.join(ROOT, 'vo', 'chapters.json')))
bn = json.load(open(os.path.join(D, 'chapters_bn.json')))
starts, end = chs['starts'], chs['end']
total = int((end + 0.5) * SR)
mix = np.zeros(total, np.float32)
words = []


def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


def expand(tok):
    for k, v in EXP.items():
        tok = re.sub(rf'(?<![A-Za-z]){k}(?![A-Za-z])', v, tok)
    return tok


def by_length(text, dur):
    toks = text.split(); wts = [len(t) + (4 if t[-1] in '।?!.' else 2 if t[-1] in ',:' else 0) + 1 for t in toks]
    tot = sum(wts); out, t = [], 0.0
    for tk, w in zip(toks, wts):
        d = dur * w / tot; out.append({'text': tk, 'start': t, 'end': t + d * 0.85}); t += d
    return out


for c, ch in enumerate(bn):
    a = load(os.path.join(D, f'c{c:02d}.mp3'))
    dur = len(a) / SR
    room = (starts[c + 1] if c + 1 < len(starts) else end + 3.0) - starts[c] - LEAD
    assert dur <= room + 0.05, f'chapter {c}: take {dur:.2f}s > room {room:.2f}s'
    t0 = starts[c] + LEAD
    i = int(t0 * SR); mix[i:i + len(a)] += a[:max(0, total - i)]
    wf = os.path.join(D, f'c{c:02d}.words.json')
    tw = [w for w in json.load(open(wf)) if w.get('type', 'word') == 'word'] if os.path.exists(wf) else by_length(ch['tts'], dur)
    caps = ch['cap'].split()
    n = sum(len(expand(t).split()) for t in caps)
    assert n == len(tw), f'chapter {c}: {n} caption words vs {len(tw)} spoken words'
    k = 0
    for tok in caps:
        m = len(expand(tok).split())
        words.append({'word': tok, 'start': round(t0 + tw[k]['start'], 3), 'end': round(t0 + tw[k + m - 1]['end'], 3)})
        k += m
    print(f'ch{c:02d} take {dur:5.2f}s  room {room:5.2f}s  words {len(caps)}')

pk = np.abs(mix).max(); print('peak', round(float(pk), 3))
import wave
with wave.open(os.path.join(D, 'narration.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
json.dump({'words': words}, open(os.path.join(D, 'words.json'), 'w'), ensure_ascii=False, indent=0)
print(len(words), 'caption words; narration', round(total / SR, 2), 's')
