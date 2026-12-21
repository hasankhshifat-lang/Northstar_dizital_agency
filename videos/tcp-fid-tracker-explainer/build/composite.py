#!/usr/bin/env python3
"""Composite one chapter: the live-site recording in a browser window on wallpaper, with a
recording-software camera (push-ins from the camera log), chapter pill, caption pills and end card.

usage: python3 build/composite.py CH [--frames N]   (writes build/seg/chNN.mp4)
Camera, captions and timing come from rec/chNN.json, vo/words.json and vo/chapters.json.
"""
import json, math, subprocess, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda *p: os.path.join(ROOT, *p)
W, H, FPS = 1920, 1080, 25
SRC_W, SRC_H = 2880, 1620
# window layout on the 1920x1080 stage
BAR = 44
CW = 1680; S = CW / SRC_W; CH = round(SRC_H * S)          # content 1680x945, scale 0.5833
WX = (W - CW) // 2; WY = (H - CH - BAR) // 2              # window top-left
CX0, CY0 = WX, WY + BAR                                   # content top-left on stage
RAD = 14
K = 2                                                     # bake scale
END_HOLD = 3.2
ACCENT = (245, 124, 46)

# FILM_LANG=bn builds the Bangla version: film_bn.json, vo_bn/words.json, Hind Siliguri, build/seg_bn/
LANG = os.environ.get('FILM_LANG', 'en')
SFX = '' if LANG == 'en' else '_' + LANG
VO = 'vo' if LANG == 'en' else 'vo_' + LANG
if LANG == 'bn':
    FONT = J('fonts', 'HindSiliguri-SemiBold.ttf'); FONT_B = J('fonts', 'HindSiliguri-Bold.ttf'); FONT_R = FONT
else:
    FONT = '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'
    FONT_B = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'
    FONT_R = '/usr/share/fonts/opentype/inter/Inter-Medium.otf'

FILM = json.load(open(J(f'film{SFX}.json')))
CHAPTERS = FILM['chapters']


def ease(x):
    x = min(1, max(0, x))
    return x * x * (3 - 2 * x) if x < 1 else 1.0


def ease_io(x):
    x = min(1, max(0, x))
    return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2


# ---------- static bake: wallpaper, shadow, browser bar ----------
def bake():
    path = J('build', 'bake.png'), J('build', 'bake_mask.png')
    if os.path.exists(path[0]) and os.path.exists(path[1]):
        return Image.open(path[0]).convert('RGB'), Image.open(path[1]).convert('L')
    BW, BH = W * K, H * K
    y, x = np.mgrid[0:BH, 0:BW].astype(np.float32)
    # calm deep indigo wallpaper with two soft glows (one warm, from the site's orange)
    base = np.zeros((BH, BW, 3), np.float32)
    t = (x / BW * .55 + y / BH * .45)[..., None]
    base[:] = (1 - t) * np.array([28, 30, 58]) + t * np.array([14, 16, 34])
    def glow(cx, cy, r, col, a):
        d = np.exp(-(((x - cx) ** 2 + (y - cy) ** 2) / (2 * r * r)))[..., None]
        return d * np.array(col, np.float32) * a
    base += glow(BW * .12, BH * .1, BW * .28, (245, 124, 46), .30)
    base += glow(BW * .9, BH * .95, BW * .30, (90, 110, 255), .28)
    noise = np.random.default_rng(1).normal(0, 1.6, (BH, BW, 1))
    img = Image.fromarray(np.clip(base + noise, 0, 255).astype(np.uint8))
    # shadow
    sh = Image.new('L', (BW, BH), 0)
    ImageDraw.Draw(sh).rounded_rectangle([(WX) * K, (WY + 14) * K, (WX + CW) * K, (WY + BAR + CH + 18) * K], RAD * K, fill=170)
    sh = sh.filter(ImageFilter.GaussianBlur(34 * K))
    img = Image.composite(Image.new('RGB', (BW, BH), (4, 5, 12)), img, sh)
    # window frame and browser bar
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([WX * K, WY * K, (WX + CW) * K - 1, (WY + BAR + CH) * K - 1], RAD * K, fill=(236, 237, 242))
    d.rectangle([WX * K, (WY + BAR - 1) * K, (WX + CW) * K - 1, (WY + BAR) * K], fill=(214, 216, 224))
    for i, col in enumerate([(255, 95, 87), (254, 188, 46), (40, 200, 64)]):
        cx, cy = (WX + 24 + i * 22) * K, (WY + BAR / 2) * K
        d.ellipse([cx - 6.5 * K, cy - 6.5 * K, cx + 6.5 * K, cy + 6.5 * K], fill=col)
    uw, uh = 520, 28
    ux, uy = WX + (CW - uw) / 2, WY + (BAR - uh) / 2
    d.rounded_rectangle([ux * K, uy * K, (ux + uw) * K, (uy + uh) * K], 8 * K, fill=(255, 255, 255))
    f = ImageFont.truetype(FONT_R, 15 * K)
    lock = '🔒'
    txt = 'tcp.mysamplewebsites.com'
    tw = d.textlength(txt, font=f)
    # small lock drawn as shapes (emoji fonts are not reliable)
    lx = ux * K + (uw * K - tw) / 2 - 18 * K; ly = (uy + uh / 2) * K
    d.rounded_rectangle([lx, ly - 2 * K, lx + 10 * K, ly + 6 * K], 2 * K, fill=(110, 114, 128))
    d.arc([lx + 1.5 * K, ly - 8 * K, lx + 8.5 * K, ly + 2 * K], 180, 360, fill=(110, 114, 128), width=int(1.6 * K))
    d.text((ux * K + (uw * K - tw) / 2, ly), txt, font=f, fill=(70, 74, 88), anchor='lm')
    img.save(path[0])
    # content mask: rounded bottom corners
    m = Image.new('L', (BW, BH), 0)
    md = ImageDraw.Draw(m)
    md.rounded_rectangle([CX0 * K, CY0 * K - RAD * K * 2, (CX0 + CW) * K - 1, (CY0 + CH) * K - 1], RAD * K, fill=255)
    md.rectangle([CX0 * K, (CY0 - BAR) * K, (CX0 + CW) * K - 1, CY0 * K - 1], fill=0)
    m.save(path[1])
    return img, m


# ---------- camera ----------
def camera_track(log, dur):
    """Return f(t) -> (z, cx, cy) on the stage. t is seconds after the sync flash."""
    keys = []  # (t, z, cx, cy)
    for e in log:
        if e['kind'] == 'wide':
            z, cx, cy = 1.0, W / 2, H / 2
        else:
            b = e['box']
            bx, by = CX0 + b['x'] * 1.5 * S, CY0 + b['y'] * 1.5 * S
            bw, bh = max(b['width'] * 1.5 * S, 40), max(b['height'] * 1.5 * S, 24)
            zf = min(W * .55 / bw, H * .42 / bh)
            z = min(1.5, e.get('z') or max(1.0, zf))
            cx, cy = bx + bw / 2, by + bh / 2
        keys.append((e['t'], z, cx, cy))
    if not keys or keys[0][0] > 0.05:
        keys.insert(0, (0.0, 1.0, W / 2, H / 2))
    MOVE = 1.0

    def clampc(z, cx, cy):
        hw, hh = W / 2 / z, H / 2 / z
        return min(max(cx, hw), W - hw), min(max(cy, hh), H - hh)

    def interp(start, to, u):
        lz = math.log(start[0]) + (math.log(to[0]) - math.log(start[0])) * u
        return (math.exp(lz), start[1] + (to[1] - start[1]) * u, start[2] + (to[2] - start[2]) * u)

    # moves: (t0, start_state, target); start state = where the camera is when the move begins
    moves = []
    for t, z, cx, cy in keys:
        cx, cy = clampc(z, cx, cy)
        if moves:
            pt, ps, pto = moves[-1]
            start = interp(ps, pto, ease_io((t - pt) / MOVE))
        else:
            start = (1.0, W / 2, H / 2)
        moves.append((t, start, (z, cx, cy)))

    def at(t):
        cur = [m for m in moves if m[0] <= t]
        if not cur:
            res, hold = (1.0, W / 2, H / 2), t
        else:
            t0, st, to = cur[-1]
            res, hold = interp(st, to, ease_io((t - t0) / MOVE)), max(0.0, t - t0 - MOVE)
        z = res[0] * (1 + min(0.03, 0.006 * hold))   # slow creep at rest
        cx, cy = clampc(z, res[1], res[2])
        return z, cx, cy

    return at


# ---------- overlays ----------
def frosted(frame, box, radius, tint=(18, 20, 30), alpha=0.62):
    x0, y0, x1, y1 = [int(round(v)) for v in box]
    x0, y0 = max(0, x0), max(0, y0); x1, y1 = min(W, x1), min(H, y1)
    if x1 <= x0 or y1 <= y0:
        return
    reg = frame.crop((x0 - 30 if x0 >= 30 else 0, y0 - 30 if y0 >= 30 else 0, min(W, x1 + 30), min(H, y1 + 30)))
    ox, oy = (30 if x0 >= 30 else x0), (30 if y0 >= 30 else y0)
    reg = reg.filter(ImageFilter.GaussianBlur(16)).crop((ox, oy, ox + x1 - x0, oy + y1 - y0))
    reg = Image.blend(reg, Image.new('RGB', reg.size, tint), alpha)
    m = Image.new('L', reg.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, reg.size[0] - 1, reg.size[1] - 1], radius, fill=255)
    frame.paste(reg, (x0, y0), m)
    # hairline
    ImageDraw.Draw(frame).rounded_rectangle([x0, y0, x1 - 1, y1 - 1], radius, outline=(255, 255, 255, 40), width=1)


def overlay_alpha(frame, layer, a):
    """paste an RGBA layer with global alpha a"""
    if a <= 0:
        return
    if a < 1:
        r, g, b, al = layer.split()
        al = al.point(lambda v: int(v * a))
        layer = Image.merge('RGBA', (r, g, b, al))
    frame.paste(layer, (0, 0), layer)


def captions(words):
    phrases, cur = [], []
    for w in words:
        cur.append(w)
        txt = ' '.join(x['word'] for x in cur)
        end = w['word'][-1] in '.,?!:।'
        if (end and len(cur) >= 3) or len(cur) >= 8 or len(txt) > 48:
            phrases.append(cur); cur = []
    if cur:
        phrases.append(cur)
    out = []
    for i, p in enumerate(phrases):
        s, e = p[0]['start'], p[-1]['end']
        nxt = phrases[i + 1][0]['start'] if i + 1 < len(phrases) else e + 1.0
        e2 = max(e + 0.35, s + 1.4)
        out.append((s - 0.08, min(e2, nxt - 0.02), ' '.join(x['word'] for x in p).rstrip(',').rstrip(':')))
    return out


class Overlays:
    def __init__(self):
        self.fc = ImageFont.truetype(FONT, 33)
        self.fp = ImageFont.truetype(FONT, 25)
        self.fn = ImageFont.truetype(FONT_B, 21)
        self.ft = ImageFont.truetype(FONT_B, 64)
        self.fs = ImageFont.truetype(FONT_R, 30)
        self.caps = captions(json.load(open(J(VO, 'words.json')))['words'])

    def caption(self, frame, t):
        for s, e, txt in self.caps:
            if s <= t < e:
                a = min(1, (t - s) / .12, (e - t) / .12)
                d = ImageDraw.Draw(frame)
                tw = d.textlength(txt, font=self.fc)
                bw, bh = tw + 56, 64
                x0, y0 = (W - bw) / 2, H - 46 - bh + (1 - a) * 8
                frosted(frame, (x0, y0, x0 + bw, y0 + bh), 20, alpha=.55 + .1 * a)
                lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
                ImageDraw.Draw(lay).text((W / 2, y0 + bh / 2 + 1), txt, font=self.fc, fill=(255, 255, 255, 255), anchor='mm')
                overlay_alpha(frame, lay, a)
                return

    def chapter_pill(self, frame, c, t_in):
        """chapter pill for the first seconds of the chapter (t_in = seconds into the chapter)"""
        if c == 0:
            return
        SHOW = 3.6
        if t_in > SHOW or t_in < 0:
            return
        a = min(1, t_in / .35, (SHOW - t_in) / .4)
        slide = (1 - ease(min(1, t_in / .45))) * -40
        d = ImageDraw.Draw(frame)
        label = CHAPTERS[c]
        tw = d.textlength(label, font=self.fp)
        bw, bh = 44 + 12 + tw + 30, 56
        x0, y0 = 34 + slide, 26
        frosted(frame, (x0, y0, x0 + bw, y0 + bh), 28, alpha=.55)
        lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        ld = ImageDraw.Draw(lay)
        ld.ellipse([x0 + 8, y0 + 8, x0 + 48, y0 + 48], fill=ACCENT + (255,))
        ld.text((x0 + 28, y0 + 28), f'{c:02d}', font=self.fn, fill=(255, 255, 255, 255), anchor='mm')
        ld.text((x0 + 62, y0 + bh / 2 + 1), label, font=self.fp, fill=(255, 255, 255, 255), anchor='lm')
        overlay_alpha(frame, lay, a)

    def title(self, frame, t):
        """opening title over chapter 0 (t = final timeline seconds)"""
        SHOW0, SHOW1 = 0.3, 6.2
        if not SHOW0 <= t < SHOW1:
            return
        a = min(1, (t - SHOW0) / .5, (SHOW1 - t) / .5)
        d = ImageDraw.Draw(frame)
        l1, l2 = FILM['title']
        w = max(d.textlength(l1, font=self.ft), d.textlength(l2, font=self.fs)) + 90
        bh = 170
        x0, y0 = (W - w) / 2, H - 120 - bh - 110
        frosted(frame, (x0, y0, x0 + w, y0 + bh), 26, alpha=.62)
        lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        ld = ImageDraw.Draw(lay)
        ld.text((W / 2, y0 + 64), l1, font=self.ft, fill=(255, 255, 255, 255), anchor='mm')
        ld.text((W / 2, y0 + 126), l2, font=self.fs, fill=(255, 196, 150, 255), anchor='mm')
        overlay_alpha(frame, lay, a)

    def end_card(self, frame, t_after):
        if t_after < 0:
            return
        a = min(1, t_after / .6)
        dim = Image.new('RGB', (W, H), (10, 11, 20))
        frame.paste(Image.blend(frame, dim, .45 * a))
        d = ImageDraw.Draw(frame)
        l1, l2, l3 = FILM['end']
        w = max(d.textlength(l1, font=self.ft), d.textlength(l3, font=self.fs)) + 100
        bh = 230
        x0, y0 = (W - w) / 2, (H - bh) / 2
        frosted(frame, (x0, y0, x0 + w, y0 + bh), 28, alpha=.66)
        lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        ld = ImageDraw.Draw(lay)
        ld.text((W / 2, y0 + 66), l1, font=self.ft, fill=(255, 255, 255, 255), anchor='mm')
        ld.text((W / 2, y0 + 130), l2, font=self.fs, fill=(255, 196, 150, 255), anchor='mm')
        ld.text((W / 2, y0 + 180), l3, font=ImageFont.truetype(FONT_R, 24), fill=(205, 208, 222, 255), anchor='mm')
        overlay_alpha(frame, lay, a)


# ---------- main ----------
def main():
    c = int(sys.argv[1])
    nmax = int(sys.argv[sys.argv.index('--frames') + 1]) if '--frames' in sys.argv else None
    chs = json.load(open(J('vo', 'chapters.json')))
    starts, vo_end = chs['starts'], chs['end']
    sync = json.load(open(J('build', 'sync.json')))[str(c)]
    cam = json.load(open(J('rec', f'ch{c:02d}.json')))
    seg0 = 0.0 if c == 0 else starts[c]
    seg1 = starts[c + 1] if c + 1 < len(starts) else vo_end + END_HOLD
    n = round(seg1 * FPS) - round(seg0 * FPS)
    if nmax:
        n = min(n, nmax)
    f0 = round(seg0 * FPS)
    bk, bm = bake()
    track = camera_track(cam['log'], cam['dur'])
    ov = Overlays()

    # source time for final time t: sync + (t - starts[c])
    src_start = sync + (f0 / FPS - starts[c])
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f'{max(0, src_start):.3f}', '-i', J('rec', f'ch{c:02d}.mp4'),
                            '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE, bufsize=SRC_W * SRC_H * 3)
    os.makedirs(J('build', 'seg' + SFX), exist_ok=True)
    out = J('build', 'seg' + SFX, f'ch{c:02d}.mp4')
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                            '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p',
                            '-r', str(FPS), out], stdin=subprocess.PIPE)
    fsz = SRC_W * SRC_H * 3
    last = None
    for i in range(n):
        t = (f0 + i) / FPS                      # final timeline
        ts = sync + (t - starts[c])             # seconds after this chapter's sync flash (camera log time)
        buf = dec.stdout.read(fsz)
        if len(buf) == fsz:
            src = Image.frombuffer('RGB', (SRC_W, SRC_H), buf, 'raw', 'RGB', 0, 1).copy()
            src.paste(src.getpixel((SRC_W - 20, SRC_H - 20)), (SRC_W - 14, SRC_H - 14, SRC_W, SRC_H))  # hide sync dot
            last = src
        src = last
        z, cx, cy = track(ts - sync)
        vx0, vy0 = cx - W / 2 / z, cy - H / 2 / z
        vx0, vy0 = max(0.0, min(vx0, W - W / z)), max(0.0, min(vy0, H - H / z))
        vx1, vy1 = min(W, vx0 + W / z), min(H, vy0 + H / z)
        frame = bk.resize((W, H), Image.BILINEAR, box=(vx0 * K, vy0 * K, vx1 * K, vy1 * K))
        mask = bm.resize((W, H), Image.BILINEAR, box=(vx0 * K, vy0 * K, vx1 * K, vy1 * K))
        # content rect on output
        ox0, oy0 = (CX0 - vx0) * z, (CY0 - vy0) * z
        ox1, oy1 = (CX0 + CW - vx0) * z, (CY0 + CH - vy0) * z
        ix0, iy0 = max(0, math.floor(ox0)), max(0, math.floor(oy0))
        ix1, iy1 = min(W, math.ceil(ox1)), min(H, math.ceil(oy1))
        if ix1 > ix0 and iy1 > iy0:
            sc = (ox1 - ox0) / SRC_W
            sb = ((ix0 - ox0) / sc, (iy0 - oy0) / sc, (ix1 - ox0) / sc, (iy1 - oy0) / sc)
            sb = (max(0, sb[0]), max(0, sb[1]), min(SRC_W, sb[2]), min(SRC_H, sb[3]))
            part = src.resize((ix1 - ix0, iy1 - iy0), Image.BICUBIC if sc > 0.75 else Image.BILINEAR, box=sb,
                              reducing_gap=None)
            frame.paste(part, (ix0, iy0), mask.crop((ix0, iy0, ix1, iy1)))
        if c == 0:
            ov.title(frame, t)
        ov.chapter_pill(frame, c, t - starts[c])
        ov.caption(frame, t)
        if c == len(starts) - 1:
            ov.end_card(frame, t - (vo_end + 0.4))
        enc.stdin.write(frame.tobytes())
        if i % 100 == 0:
            print(f'ch{c:02d} {i}/{n}', flush=True)
    enc.stdin.close(); enc.wait(); dec.kill()
    print('done', out, n)


if __name__ == '__main__':
    main()
