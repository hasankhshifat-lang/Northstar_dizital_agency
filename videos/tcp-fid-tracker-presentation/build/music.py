#!/usr/bin/env python3
"""Original soft music bed for the training film: felt-piano arpeggios, a warm pad and a light
pulse, 76 BPM in D major. No samples, no whooshes. Writes build/music.wav (48 kHz stereo)."""
import json, os, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
chs = json.load(open(os.path.join(ROOT, 'vo', 'chapters.json')))
TOTAL = chs['end'] + 3.2 + 0.3
N = int(TOTAL * SR)
BPM = 76; BEAT = 60 / BPM; BAR = 4 * BEAT
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)


def midi(m):
    return 440 * 2 ** ((m - 69) / 12)


def add(buf, start, sig):
    i = max(0, int(start * SR))
    if i >= N:
        return
    j = min(N, i + len(sig))
    buf[i:j] += sig[:j - i]


def piano(f, dur=2.8, vel=1.0):
    t = np.arange(int(dur * SR)) / SR
    s = np.zeros_like(t)
    for n in range(1, 8):
        if f * n > 9000:
            break
        det = 1 + rng.normal(0, 0.0006)
        s += (1 / n ** 1.6) * np.sin(2 * np.pi * f * n * det * t) * np.exp(-t * (1.1 + 0.7 * n))
    att = np.minimum(1, t / 0.006)
    hammer = rng.normal(0, 1, len(t)) * np.exp(-t * 90) * 0.04   # soft felt touch
    return (s * att + hammer) * vel * 0.18


def pad(freqs, dur):
    t = np.arange(int(dur * SR)) / SR
    s = np.zeros_like(t)
    for f in freqs:
        for d in (-0.12, 0.12):
            s += np.sin(2 * np.pi * (f + d) * t + rng.uniform(0, 6.28))
            s += 0.25 * np.sin(2 * np.pi * 2 * (f + d) * t)
    env = np.minimum(1, t / 1.6) * np.minimum(1, (dur - t) / 1.4)
    return s * env * 0.018


def tick(vel):
    t = np.arange(int(0.08 * SR)) / SR
    n = rng.normal(0, 1, len(t))
    n = np.diff(np.concatenate([[0], n]))          # brighter, shaker-like
    return n * np.exp(-t * 70) * 0.025 * vel


# Dmaj7 - Bm7 - Gmaj7 - Asus/A  (two bars each)
PROG = [([50], [62, 66, 69, 73]), ([47], [59, 62, 66, 69]), ([43], [59, 62, 67, 71]), ([45], [57, 62, 64, 69])]
ARP = [0, 1, 2, 3, 2, 1, 2, 3]   # eighth-note pattern over the chord tones

bar_i = 0
t = 0.0
end_music = chs['end'] + 1.0
while t < end_music:
    bass, tones = PROG[(bar_i // 2) % 4]
    if bar_i % 2 == 0:
        add(L, t, pad([midi(x) for x in tones[:3]], 2 * BAR + 1.2)); add(R, t, pad([midi(x) for x in tones[1:]], 2 * BAR + 1.2))
        b = piano(midi(bass[0]), 4.5, 0.8); add(L, t, b); add(R, t, b)
    for k, idx in enumerate(ARP):
        tt = t + k * BEAT / 2 + rng.normal(0, 0.006)
        note = tones[idx] + (12 if (bar_i % 4 == 3 and k in (5, 7)) else 0)
        p = piano(midi(note), 2.4, 0.55 + 0.12 * (k % 2 == 0) + rng.uniform(-.05, .05))
        pan = 0.5 + 0.25 * np.sin(k)
        add(L, tt, p * (1 - pan) * 1.4); add(R, tt, p * pan * 1.4)
        if bar_i >= 2:   # pulse enters after the opening
            tk = tick(1.0 if k % 2 else 0.6)
            add(L, t + k * BEAT / 2, tk * 0.9); add(R, t + k * BEAT / 2, tk * 1.1)
    bar_i += 1
    t += BAR
# final resolution on Dmaj7 under the end card
tf = end_music
for m in [38, 50, 62, 66, 69, 73]:
    p = piano(midi(m), 5.5, 0.7); add(L, tf, p); add(R, tf, p)
add(L, tf, pad([midi(62), midi(66), midi(69)], 3.5)); add(R, tf, pad([midi(66), midi(69), midi(73)], 3.5))


def reverb(x, seconds=2.2, mix=0.28):
    n = int(seconds * SR)
    ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / SR * 3.2)
    ir[:int(0.012 * SR)] = 0
    ir /= np.sqrt((ir ** 2).sum())
    m = len(x) + n
    nfft = 1 << (m - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(ir, nfft), nfft)[:len(x)]
    return x * (1 - mix) + y * mix * 1.6


L, R = reverb(L), reverb(R)
tt = np.arange(N) / SR
fade = np.minimum(1, tt / 1.5) * np.clip((TOTAL - tt) / 3.0, 0, 1)
st = np.stack([L * fade, R * fade], 1)
st /= np.abs(st).max() / 0.7
with wave.open(os.path.join(ROOT, 'build', 'music.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype('<i2').tobytes())
print('music', TOTAL)
