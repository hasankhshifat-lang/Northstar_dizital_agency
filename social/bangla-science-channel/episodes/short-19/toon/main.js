// Scientific Bithi Short 19 × Sci-Fi Sitcom Toon (9:16): "চোখের মণি ছোট-বড় হয় কেন?" — the pupil (তারারন্ধ্র): the iris (কনীনিকা) muscles make it small in bright light and big in the dark; a reflex.
// No scientist. Setting: a neighbourhood photo studio (ফটো স্টুডিও) at evening load-shedding: lilac walls, sample portraits, a painted mountain-and-swan backdrop, an umbrella lamp, a glass-top counter.
import { clamp, lerp, seg, ss, eo, ei, back, hash, TAU } from '/core/lib.js';
import { W, H, INK, init, frame, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, rr, rect, spline, dot, text, reset, bands, noodle, tx, zoom } from './toon.js';
import { mama, bithi, boltu, eye, hand, mouth, PAL, MAMA, BOLTU, BITHI } from './chars.js';

init(document.getElementById('c'));
const J = async f => { try { const r = await fetch(f); if (r.ok) return await r.json(); } catch (e) { } return null; };
const TL = await J('timeline.json'), LIPS = (await J('voices/lips.json')) || {}, T = await J('cues.json');
const LN = Object.fromEntries(TL.lines.map(l => [l.id, l]));
window.DUR = T.DUR;
const q = t => Math.floor(t * 12 + 1e-6) / 12;          // characters on twos

function talk(who, t) {
  const tq = q(t);
  for (const L of TL.lines) {
    if (L.who !== who || tq < L.t0 || tq >= L.t1) continue;
    const k = Math.floor((tq - L.t0) * 24), lp = LIPS[L.id];
    const o = lp ? (lp.o[k] ?? 0) : 0, b = lp ? (lp.b[k] ?? .5) : .5;
    return { o, w: .8 + .45 * b - .2 * o, talking: true };
  }
  return { o: 0, w: 1, talking: false };
}
const blinks = (t, seed) => { const k = Math.floor(t * 12), c = Math.floor(k / 30); return hash(c * 7.1 + seed) > .35 && (k % 30 === Math.floor(hash(c + seed) * 20)); };
function cam(cx, cy, z) { reset(); translate(W / 2, H / 2); scale(z); translate(-cx, -cy); }
// chewing: closed mouth that squashes up and down (on twos), plus a little head bob
const chewM = (t, f = 2.2) => { const c = Math.abs(Math.sin(q(t) * Math.PI * f)); return { o: c > .6 ? .12 : 0, w: .7 + .25 * c, sm: .1 - .3 * c }; };

// —— layout ——
const FLOOR = 1500, TOP = 1330;                       // the cast stand behind the studio's front counter; the counter hides everything below TOP
const LX = 335, LY = 790;                              // the studio lamp (umbrella reflector) top-left, behind Mama

// —— the neighbourhood photo studio (পাড়ার ফটো স্টুডিও) in the evening ——
function studio(t, { lampOn = 1, backdrop = true, lampVis = true } = {}) {
  // lilac plaster wall, a darker skirting band
  shape(rect(-1500, -600, 4200, 1700), { fill: '#d6c4e4', lw: 7, shade: () => { stroke([[1180, 300], [1210, 360], [1195, 420]], 3, { line: '#b9a3cc' }); } });
  shape(rect(-1500, 1100, 4200, 300), { fill: '#a98fc0', lw: 7 });
  shape(rect(-1500, 1400, 4200, 1200), { fill: '#b98a5a', lw: 7, shade: () => { for (let x = -1500; x < 2700; x += 120) stroke([[x, 1400], [x - 60, 2600]], 3, { line: '#9a6f44' }); } });
  // framed sample portraits on the wall (left), simple head-and-shoulder silhouettes
  [[-180, 420, '#f5b81c'], [-40, 560, '#7ec4f2'], [-200, 700, '#f08aa0']].forEach(([x, y, c]) => {
    shape(rr(x, y, 110, 140, 6), { fill: '#8a5a32', lw: 6 }); shape(rect(x + 12, y + 12, 86, 116), { fill: c, lw: 4 });
    shape(ell(x + 55, y + 60, 20, 24, 14), { fill: '#5a4a3a', lw: 4 }); shape(spline([[x + 20, y + 128], [x + 30, y + 92], [x + 80, y + 92], [x + 90, y + 128]]), { fill: '#5a4a3a', lw: 4 });
  });
  // the painted backdrop on its roller: mountains, a lake and a swan (the classic studio scenery)
  if (backdrop) {
    shape(rect(420, 240, 760, 1000), { fill: '#8fd3f4', lw: 7, shade: () => {
      fillOnly([[420, 760], [560, 520], [660, 650], [800, 430], [960, 640], [1060, 560], [1180, 720], [1180, 860], [420, 860]], '#7a9ccf', { boil: .3 });
      fillOnly([[760, 480], [800, 430], [845, 488], [820, 476], [800, 494], [780, 476]], '#ffffff', { boil: .3 });
      fillOnly([[530, 570], [560, 520], [590, 566], [560, 556]], '#ffffff', { boil: .3 });
      fillOnly(rect(420, 840, 760, 200), '#4fa3d1', { boil: .3 });
      fillOnly(rect(420, 1030, 760, 210), '#5cb85c', { boil: .3 });
      fillOnly(ell(980, 330, 46, 46, 20), '#ffe27a', { boil: .3 });
    } });
    // swan on the lake (drifts a little: ambient)
    const sx = 640 + Math.sin(t * .6) * 30;
    shape(ell(sx, 940, 50, 24, 20), { fill: '#ffffff', lw: 5 });
    stroke(spline([[sx + 34, 930], [sx + 52, 880], [sx + 40, 862]], false), 9, { line: '#ffffff' });
    stroke(spline([[sx + 34, 930], [sx + 52, 880], [sx + 40, 862]], false), 3);
    shape([[sx + 36, 860], [sx + 54, 866], [sx + 38, 872]], { fill: '#f08a24', lw: 3 });
    shape(rr(400, 216, 800, 34, 14), { fill: '#8a5a32', lw: 6 });
  }
  // the studio lamp: tripod stand + white umbrella reflector + bulb (lights up with lampOn)
  if (lampVis) {
    stroke([[LX, LY + 40], [LX, 1340]], 8); stroke([[LX, 1200], [LX - 90, 1340]], 6); stroke([[LX, 1200], [LX + 90, 1340]], 6);
    shape(spline([[LX - 150, LY - 70], [LX, LY - 150], [LX + 150, LY - 70], [LX + 40, LY - 40], [LX - 40, LY - 40]]), { fill: '#f4f1ea', lw: 7, shade: () => fillOnly(rect(LX, LY - 160, 160, 130), 'rgba(0,0,0,.08)', { boil: .2 }) });
    for (const k of [-1, -.5, 0, .5, 1]) stroke([[LX + k * 140, LY - 72 - (1 - Math.abs(k)) * 70], [LX, LY + 20]], 3, { line: '#8a9096' });
    shape(ell(LX, LY + 20, 34, 30, 16), { fill: lampOn > .5 ? '#fff6b0' : '#9a96a0', lw: 6 });
    if (lampOn > .5) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2; stroke([[LX + Math.cos(a) * 52, LY + 20 + Math.sin(a) * 48], [LX + Math.cos(a) * 80, LY + 20 + Math.sin(a) * 74]], 6, { line: '#ffcf3a' }); }
  }
}
// the front counter (drawn after the characters, so it hides their legs): wood with a glass top showing photo samples
function counter(t) {
  shape(rect(-1500, TOP, 4200, 40), { fill: '#bfe6f0', lw: 7, shade: () => { for (let x = -1500; x < 2700; x += 140) fillOnly(rect(x + 30, TOP + 8, 60, 24), ['#f5b81c', '#f08aa0', '#7ec4f2'][((x / 140) % 3 + 3) % 3], { boil: .2 }); } });
  shape(rect(-1500, TOP + 40, 4200, 700), { fill: '#8a5a32', lw: 7, shade: () => { for (let x = -1500; x < 2700; x += 160) stroke([[x, TOP + 40], [x, TOP + 740]], 3, { line: '#74492a' }); } });
}
// load-shedding darkness over the whole frame (screen space); warm glow round a candle if given (screen coords)
function dim(a, glow) {
  if (a <= 0) return;
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (glow) { const gr = g.createRadialGradient(glow[0], glow[1], 20, glow[0], glow[1], glow[2]); gr.addColorStop(0, `rgba(40,20,0,${a * .15})`); gr.addColorStop(1, `rgba(12,10,32,${a})`); g.fillStyle = gr; }
  else g.fillStyle = `rgba(12,10,32,${a})`;
  g.fillRect(0, 0, W, H);
}
function flash(k) { if (k < 0 || k > .3) return; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(255,250,220,${.8 * (1 - k / .3)})`; g.fillRect(0, 0, W, H); }
// a big cartoon eye (iris + pupil), used in the magnifier, the mirror and the end card. (x, y) centre, r = iris radius, p = pupil radius
function bigEye(x, y, r, p, { rx = r * 1.9, ry = r * 1.25, look = [0, 0], lid = 0, skin = PAL.skinB, iris = '#7a4a28', lw = 6 } = {}) {
  shape(ell(x, y, rx, ry, 40), { fill: '#ffffff', lw, line: PAL.eyeLine, shade: () => {
    const ix = x + look[0] * r * .4, iy = y + look[1] * r * .3;
    fillOnly(ell(ix, iy, r, r, 36), iris, { boil: .2 });
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; stroke([[ix + Math.cos(a) * (p + 6), iy + Math.sin(a) * (p + 6)], [ix + Math.cos(a) * r * .92, iy + Math.sin(a) * r * .92]], 3, { line: '#5a3418' }); }
    fillOnly(ell(ix, iy, p, p, 30), '#111015', { boil: .1 });
    fillOnly(ell(ix - r * .35, iy - r * .35, r * .16, r * .16, 12), '#ffffff', { boil: .1 });
    if (lid > 0) fillOnly(rect(x - rx * 1.2, y - ry * 1.3, rx * 2.4, lid * 2 * ry + ry * .3), skin, { boil: .3 });
  } });
}
// magnifying glass: (x, y) lens centre, R lens radius, handle toward ang; inner() draws the magnified view (clipped)
function magnifier(x, y, R, ang, inner) {
  push(); translate(x, y);
  stroke([[Math.cos(ang) * R, Math.sin(ang) * R], [Math.cos(ang) * (R + 150), Math.sin(ang) * (R + 150)]], 22, { line: '#8a5a32' });
  pop();
  const p = tx(x, y), sc = zoom();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.arc(p[0], p[1], R * sc, 0, TAU); g.clip();
  fillOnly(ell(x, y, R + 30, R + 30, 30), '#e8f6ff');
  inner(); g.restore();
  shape(ell(x, y, R, R, 40), { line: INK, lw: 12 });
  stroke(arc(x - R * .2, y - R * .2, R * .6, R * .6, Math.PI * 1.1, Math.PI * 1.45, 8), 6, { line: '#ffffff' });
}
// hand mirror: hp = hand on the handle; the oval glass sits above along ang (default straight up)
function handMirror(hp, s = 1, ang = -Math.PI / 2) {
  push(); translate(hp[0], hp[1]); rotate(ang + Math.PI / 2); scale(s);
  shape(rr(-12, -20, 24, 70, 10), { fill: '#e2453a', lw: 5 });
  shape(ell(0, -80, 52, 64, 24), { fill: '#e2453a', lw: 6 });
  shape(ell(0, -80, 40, 52, 24), { fill: '#cdeefc', lw: 4, shade: () => stroke([[-18, -110], [8, -124]], 5, { line: '#ffffff' }) });
  pop();
}

// —— poses ——
function M(t, o = {}) { const m = talk('mama', t); return { x: 330, y: FLOOR, s: 1, t, look: [.5, .2], mouth: { o: m.o, w: m.w, sm: .25 }, headTilt: m.talking ? (m.o - .3) * .06 : Math.sin(q(t) * 1.6) * .02, sq: 1 + .008 * Math.sin(q(t) * 2.3), blink: blinks(t, 1), ...o }; }
function Bo(t, o = {}) { const m = talk('boltu', t); return { x: 800, y: FLOOR, s: 1, t, look: [-.5, .2], mouth: { o: m.o * 1.15, w: m.w, sm: .1 }, headTilt: m.talking ? (m.o - .3) * .08 : 0, sq: 1 + .012 * Math.sin(q(t) * 3.1), blink: blinks(t, 2), armL: { h: [-14, 104], bend: -12 }, armR: { h: [14, 104], bend: 12 }, ...o }; }
function Bi(t, o = {}) { const m = talk('bithi', t); return { x: 720, y: FLOOR, s: 1, t, look: [-.4, .1], mouth: { o: m.o, w: m.w, sm: .35 }, headTilt: m.talking ? (m.o - .3) * .06 : 0, sq: 1 + .008 * Math.sin(q(t) * 2.1), blink: blinks(t, 3), armL: { h: [-12, 140], bend: -12 }, armR: { h: [12, 140], bend: 12 }, ...o }; }
const lerpArm = (a, b, u) => ({ h: [lerp(a.h[0], b.h[0], u), lerp(a.h[1], b.h[1], u)], bend: lerp(a.bend, b.bend, u), fist: u > .5 ? b.fist : a.fist });
const poseTrack = (tq, keys) => { let p = keys[0][1]; for (let i = 0; i < keys.length - 1; i++) { const [ta, a] = keys[i], [tb, b] = keys[i + 1]; if (tq >= ta && tq < tb) return lerpArm(a, b, ss(seg(tq, ta, Math.min(tb, ta + .3)))); if (tq >= tb) p = b; } return p; };
const walk = (tq, on, amp = 18) => on ? [[Math.sin(tq * 12) * amp, -Math.max(0, Math.cos(tq * 12)) * 12], [-Math.sin(tq * 12) * amp, -Math.max(0, -Math.cos(tq * 12)) * 12]] : [[0, 0], [0, 0]];
// arm vector (front shoulder → world point) for a character at x facing `face`, scale s, standing at y
const reach = (D, x, face, wx, wy, s = 1, y = FLOOR) => { const sx = x + face * D.shW * s, sy = y - D.shY * s; return [(wx - sx) * face / s, (wy - sy) / s]; };
// mouth position in world coords (face = 1 or -1)
const mouthAt = (D, x, s = 1, y = FLOOR, my) => [x, y - my * s];
const MY = { mama: 348, boltu: 244, bithi: 356 };

// —— subtitles + labels ——
const NAME = { mama: ['মামা', '#f5b81c'], boltu: ['বল্টু', '#e2453a'], bithi: ['বিথী', '#2b67c9'] };
function chunks(L) {
  const parts = L.text.split(/(?<=[!?।…])\s+/).filter(Boolean); const tot = parts.reduce((a, p) => a + p.length, 0); let t = L.t0; const d = L.t1 - L.t0;
  return parts.map(p => { const c = { t0: t, t1: t + d * p.length / tot, text: p }; t = c.t1; return c; });
}
const SUBS = TL.lines.flatMap(L => chunks(L).map(c => ({ ...c, who: L.who })));
function subtitle(t) {
  const s = SUBS.find(c => t >= c.t0 - .05 && t < c.t1 + .25); if (!s) return null;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.font = '800 56px "Baloo"'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const words = s.text.split(' '), linesOut = []; let cur = '';
  for (const w of words) { const tr = cur ? cur + ' ' + w : w; if (g.measureText(tr).width > 940 && cur) { linesOut.push(cur); cur = w; } else cur = tr; }
  linesOut.push(cur);
  const y0 = 1440 - (linesOut.length - 1) * 34;
  const [nm, col] = NAME[s.who];
  reset(); shape(rr(540 - 80, y0 - 102, 160, 52, 22), { fill: col, lw: 5 });
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = '800 34px "Baloo"'; g.fillStyle = '#fff'; g.lineWidth = 6; g.strokeStyle = INK; g.strokeText(nm, 540, y0 - 75); g.fillText(nm, 540, y0 - 75);
  g.font = '800 56px "Baloo"';
  linesOut.forEach((l, i) => { const y = y0 + i * 68; g.lineWidth = 11; g.lineJoin = 'round'; g.strokeStyle = INK; g.strokeText(l, 540, y); g.fillStyle = '#fff'; g.fillText(l, 540, y); });
  return { text: s.text, y0: y0 - 102, y1: y0 + linesOut.length * 68 };
}
function tag(str, x, y, { bg = '#1b1422', fg = '#ffd65a', size = 42, w = null } = {}) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = `800 ${size}px "Baloo"`; const tw = w ?? g.measureText(str).width + 50;
  reset(); shape(rr(x - tw / 2, y - size * .75, tw, size * 1.5, 18), { fill: bg, lw: 6 });
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = `800 ${size}px "Baloo"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg; g.fillText(str, x, y + 2);
}
function arrow(x0, y0, x1, y1, col, w = 14) {
  const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
  push(); translate(x0, y0); rotate(a);
  shape([[0, -w / 2], [L - 30, -w / 2], [L - 30, -w * 1.5], [L, 0], [L - 30, w * 1.5], [L - 30, w / 2], [0, w / 2]], { fill: col, lw: 5 });
  pop();
}


// —— shots ——
const SH = {};
const BX = 760, EYE = [BX - 27, FLOOR - 310];            // Boltu stands at BX facing Mama; his near eye in world coords
const candle = (x, y) => { shape(rr(x - 16, y - 90, 32, 90, 6), { fill: '#f4f1ea', lw: 5 }); stroke([[x, y - 90], [x, y - 104]], 3); shape(spline([[x, y - 140], [x + 12, y - 112], [x, y - 100], [x - 12, y - 112]]), { fill: '#ffb000', lw: 4 }); };
SH.open = t => {   // HOOK: frame-1 absurd still in the load-shedding dark: Mama, tongue out, holds a huge magnifier to Boltu's eye by candlelight (the pupil is huge in the lens);
                   // 0.30 s the power returns and the studio lamp blazes; 0.38–0.75 s the pupil in the lens snaps small; 2.4 s cut closer: Mama blames the electricity
  const tq = q(t), on = t >= T.lamp, close = t >= T.close;
  const pu = lerp(34, 12, ss(seg(t, T.shrink[0], T.shrink[1])));
  if (!close) {
    cam(580, 1170, 1.9);
    studio(t, { lampOn: on ? 1 : 0 });
    const B = Bo(t, { x: BX, face: -1, look: [.6, 0], brow: on ? -.8 : .2, lid: on && t < 1.6 ? .45 : 0, mouth: { o: 0, w: .7, sm: on ? -.3 : .1 } }); boltu(B);
    const L0 = [EYE[0] + 4, EYE[1]], ang = 2.55, hp = [L0[0] + Math.cos(ang) * 190, L0[1] + Math.sin(ang) * 190];
    const mt = talk('mama', t), pop1 = t > T.shrink[1];
    mama(M(t, { x: 405, face: 1, lean: .08, look: [.9, -.1], eyeS: pop1 ? 1.3 : 1, pupil: pop1 ? 2.6 : undefined, brow: pop1 ? 1.3 : .3,
      mouth: mt.talking ? { ...mt, sm: .1 } : { o: .2, w: .5, sm: .3 }, armR: { h: reach(MAMA, 405, 1, hp[0], hp[1]), bend: 10 }, armL: { h: [-14, 120], bend: -14 } }));
    magnifier(L0[0], L0[1], 95, ang, () => bigEye(L0[0], L0[1], 52, pu, { rx: 92, ry: 64, lid: on && t < .7 ? .25 : 0 }));
    candle(600, TOP);
    counter(t);
    if (!on) { const c = tx(600, TOP - 120); dim(.5, [c[0], c[1], 560]); }
    flash(t - T.lamp);
    if (t > T.shrink[1] + .1) tag('আলো পেয়ে মণি ছোট!', 540, 300, { bg: '#ffd65a', fg: INK, size: 48 });
  } else {   // closer: Mama points up at the lamp, then at Boltu's eyes ("তোর চোখ কারেন্টে চলে!")
    cam(470, 1060, 2.0);
    studio(t);
    const toB = tq > T.close + 1.0;
    mama(M(t, { x: 380, face: 1, look: toB ? [.9, 0] : [-.6, -.9], brow: 1, eyeS: 1.15, armL: toB ? { h: [-14, 120], bend: -14 } : { h: [-90, -150], bend: -20 },
      armR: toB ? { h: [150, -40], bend: 10 } : { h: [30, 80], bend: 14 } }));
    counter(t);
  }
};
SH.boltuQ = t => {   // two-shot: Boltu, worried, holds his cheeks and looks up at the lamp; Mama nods gravely, finger raised
  const tq = q(t);
  cam(560, 1220, 1.75);
  studio(t);
  const nod = Math.sin(tq * 6) * .05;
  mama(M(t, { x: 370, face: 1, look: [.9, -.2], brow: 1, headTilt: nod, mouth: { o: 0, w: .6, sm: -.2 }, armR: { h: [40, -140], bend: 10 } }));
  boltu(Bo(t, { x: BX, face: -1, look: [.3, -.9], brow: .9, mouth: { ...talk('boltu', t), sm: -.3 }, armL: { h: [-30, -96], bend: -40 }, armR: { h: [30, -96], bend: 40 } }));
  counter(t);
};
SH.enter = t => {   // Bithi walks in from the right; on "দেখো!" she points at Boltu's eye; Mama and Boltu turn to her
  const tq = q(t), u = seg(t, T.shots[2][0], T.shots[2][0] + 1.4), point = tq > LN.t1.t1 - .9;
  cam(700, 1240, 1.55);
  studio(t);
  mama(M(t, { x: 410, face: 1, look: [.9, -.1], brow: .5, mouth: { o: 0, w: .8, sm: -.2 } }));
  boltu(Bo(t, { x: 660, face: 1, look: [.9, -.2], brow: .5, mouth: { o: 0, w: .8, sm: .2 } }));
  const bx = lerp(1300, 950, eo(u));
  bithi(Bi(t, { x: bx, face: -1, look: point ? [.9, .1] : [.7, -.1], brow: .4, legL: walk(tq, u > 0 && u < 1)[0], legR: walk(tq, u > 0 && u < 1)[1],
    armR: point ? { h: reach(BITHI, bx, -1, 820, FLOOR - 360), bend: 10 } : { h: [12, 140], bend: 12 } }));
  counter(t);
};
// —— the demonstration: the iris board (front view of a huge eye) ——
SH.iris = t => {
  const tq = q(t), z = back(clamp((t - T.shots[3][0]) / .4), 1.2);
  const ph = t < T.bright ? 0 : t < T.dark ? 1 : t < T.even ? 2 : 3;     // 0 normal · 1 bright · 2 dark · 3 just right
  const pTarget = [70, 36, 122, 70][ph], pFrom = [70, 70, 36, 122][ph], t0 = [0, T.bright, T.dark, T.even][ph];
  const P = lerp(pFrom, pTarget, ss(clamp((t - t0 - .15) / .6)));
  const bg = ph === 2 ? ['#46406e', '#3d3763', '#353058'] : ph === 1 ? ['#fff4cf', '#fff0c0', '#ffecb2'] : ['#f4ecd8', '#efe5cc', '#eadfc2'];
  cam(540, 960, lerp(.85, 1, z));
  bands(bg, -200, 2200);
  reset(); cam(540, 960, lerp(.85, 1, z));
  const EX = 540, EY = 900, R = 200;
  // lamp icon at the top
  const lit = ph !== 2;
  shape(spline([[EX - 50, 250], [EX - 60, 190], [EX, 140], [EX + 60, 190], [EX + 50, 250]]), { fill: lit ? '#fff3a0' : '#8f8aa0', lw: 6 });
  shape(rr(EX - 34, 250, 68, 40, 8), { fill: '#8a9096', lw: 5 });
  if (ph === 1) for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; stroke([[EX + Math.cos(a) * 80, 200 + Math.sin(a) * 80], [EX + Math.cos(a) * 120, 200 + Math.sin(a) * 120]], 7, { line: '#ffb000' }); }
  // light rays toward the eye: only those that meet the pupil get in
  const nR = ph === 1 ? 11 : ph === 2 ? 3 : 7, rayA = ph === 2 ? .35 : 1;
  for (let i = 0; i < nR; i++) {
    const dx = (i / (nR - 1) - .5) * 2 * R * .95, inP = Math.abs(dx) < P * .9;
    const yEnd = inP ? EY : EY - Math.sqrt(Math.max(0, R * R - dx * dx));
    g.globalAlpha = rayA * (inP ? 1 : .55); stroke([[EX + dx * .25, 300], [EX + dx, yEnd]], inP ? 9 : 6, { line: '#ffcf3a' }); g.globalAlpha = 1;
  }
  bigEye(EX, EY, R, P, { rx: 400, ry: 250, iris: '#8a5a2b', skin: '#e8d6b0' });
  // muscles: ring (sphincter) around the pupil, radial (dilator) spokes
  g.setLineDash([16, 12]); stroke(arc(EX, EY, P + 24, P + 24, 0, TAU, 40), ph === 1 ? 9 : 5, { line: '#e2453a' }); g.setLineDash([]);
  if (ph === 1 && t > T.bright + .1) for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + .78; arrow(EX + Math.cos(a) * (P + 110), EY + Math.sin(a) * (P + 110), EX + Math.cos(a) * (P + 40), EY + Math.sin(a) * (P + 40), '#e2453a', 12); }
  if (ph === 2 && t > T.dark + .1) for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + .5; arrow(EX + Math.cos(a) * (P + 10), EY + Math.sin(a) * (P + 10), EX + Math.cos(a) * (R - 8), EY + Math.sin(a) * (R - 8), '#3f8cff', 12); }
  // labels (all above the subtitle band)
  tag('তারারন্ধ্র (মণি)', 300, 1250, { bg: '#1b1422', fg: '#ffd65a', size: 40 }); stroke([[340, 1215], [EX - 10, EY + 20]], 5, { line: ph === 2 ? '#ffffff' : INK });
  tag('কনীনিকা', 850, 1250, { bg: '#8a5a2b', fg: '#fff', size: 40 }); stroke([[820, 1215], [EX + R * .7, EY + R * .5]], 5, { line: ph === 2 ? '#ffffff' : INK });
  if (ph === 1) { tag('বেশি আলো → মণি ছোট', 540, 470, { bg: '#ffd65a', fg: INK, size: 46 }); if (t > T.bright + .5) tag('গোল পেশি', 860, 640, { bg: '#e2453a', fg: '#fff', size: 36 }); }
  if (ph === 2) { tag('কম আলো → মণি বড়', 540, 470, { bg: '#2b67c9', fg: '#fff', size: 46 }); if (t > T.dark + .5) tag('অরীয় পেশি', 860, 640, { bg: '#3f8cff', fg: '#fff', size: 36 }); }
  if (ph === 3) tag('মাপমতো আলো ঢোকে', 540, 470, { bg: '#2f9b55', fg: '#fff', size: 46 });
};
SH.name = t => {   // three-shot: Bithi names it (tags), then holds a hand mirror out to Boltu, who takes it
  const tq = q(t), C = T.chips, n = C.filter(c => t > c).length;
  cam(650, 1240, 1.55);
  studio(t);
  mama(M(t, { x: 385, face: 1, look: [.9, -.1], brow: .4, mouth: { o: 0, w: .7, sm: 0 } }));
  const pass = tq > T.ayna - .9, mp = [790, FLOOR - 250];
  const Bo1 = Bo(t, { x: 640, face: 1, look: pass ? [.7, .4] : [.9, -.3], brow: .6, mouth: { o: 0, w: .8, sm: .4 }, armR: pass ? { h: reach(BOLTU, 640, 1, mp[0] - 10, mp[1] + 20), bend: 8 } : undefined });
  boltu(Bo1);
  const B = Bi(t, { x: 940, face: -1, look: pass ? [.7, .4] : [.8, -.1], brow: .5, armR: pass ? { h: reach(BITHI, 940, -1, mp[0] + 20, mp[1] + 30), bend: 8 } : { h: [12, 140], bend: 12 } });
  if (!pass) B.holdR = hp => handMirror(hp, .9);
  bithi(B);
  if (pass) handMirror([mp[0], mp[1] + 30], .9);
  counter(t);
  if (n >= 1) { const zz = back(clamp((t - C[0]) / .3), 1.4); tag('প্রতিবর্ত ক্রিয়া', 540, 260, { bg: '#2b67c9', fg: '#fff', size: Math.round(60 * Math.min(1.15, zz)) }); }
  if (n >= 2) tag('নিজে থেকেই হয়', 540, 375, { bg: '#ffd65a', fg: INK, size: 44 });
};
SH.mirror = t => {   // insert: Boltu's face in the hand mirror; his palm covers one eye, slides off on "সরাও"; that pupil shrinks a moment later (the other one a little too)
  const tq = q(t), cov = t >= T.cover - .15 ? clamp((t - T.cover + .15) / .25) : 0, unc = clamp((t - T.uncover) / .2);
  const palm = cov * (1 - unc);
  const sk = ss(clamp((t - T.uncover - .35) / .45));
  const pCov = lerp(t > T.cover ? 46 : 14, 13, sk), pOpen = lerp(t > T.cover ? 19 : 14, 13, sk);
  cam(540, 960, 1);
  bands(['#d6c4e4', '#cfbade', '#c8b1d8'], -200, 2200);
  reset();
  // the mirror (Boltu's hand holds it from below)
  shape(rr(495, 1240, 90, 300, 30), { fill: '#e2453a', lw: 7 });
  shape(ell(540, 760, 430, 520, 48), { fill: '#e2453a', lw: 9 });
  g.save(); { const p = tx(540, 760); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.ellipse(p[0], p[1], 395, 485, 0, 0, TAU); g.clip(); }
  fillOnly(rect(0, 0, 1080, 1600), '#cdeefc');
  // reflection: Boltu's face, big
  shape(ell(540, 860, 330, 330, 48), { fill: PAL.skinB, lw: 8, shade: () => fillOnly(ell(700, 960, 160, 240, 24), PAL.skinBs, { boil: .3 }) });
  const sp = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.05 + .9 * i / 12), r = i % 2 ? 360 : 470; sp.push([540 + Math.cos(a) * r, 800 + Math.sin(a) * r]); }
  shape([[200, 740], ...sp, [880, 740], [700, 610], [540, 580], [380, 610]], { fill: PAL.hair, lw: 7 });
  for (const [ex, p] of [[400, pCov], [680, pOpen]]) {
    shape(ell(ex, 820, 120, 120, 36), { fill: PAL.lens, lw: 7, line: PAL.frame });
    bigEye(ex, 820, 62, p, { rx: 98, ry: 74, look: [.1, 0] });
    shape(ell(ex, 820, 120, 120, 36), { line: PAL.frame, lw: 7 });
  }
  stroke([[520, 820], [560, 820]], 7, { line: PAL.frame });
  mouth(540, 1040, 120, { o: t > T.uncover + .8 ? .5 : 0, w: .9, sm: t > T.uncover + .8 ? .6 : .1, lw: 8 });
  // his palm over the left eye (comes in from the left edge, slides back out)
  if (palm > 0) { const px = lerp(-100, 400, palm); shape(noodle([-200, 1250], [px - 40, 900], 20, 110, 100), { fill: PAL.skinB, lw: 8 }); hand(px, 840, -1.2, 150, PAL.skinB); }
  g.restore();
  shape(ell(540, 760, 395, 485, 48), { line: INK, lw: 8 });
  // labels
  if (t > T.cover + .3 && t < T.uncover) tag('চোখ ঢাকা: অন্ধকার', 540, 180, { bg: '#2b67c9', fg: '#fff', size: 44 });
  if (t > T.uncover + .55) tag('আলো পেল, মণি ছোট!', 540, 180, { bg: '#ffd65a', fg: INK, size: 48 });
  tag('সূর্য বা কড়া আলোর দিকে তাকিয়ো না!', 540, 290, { bg: '#e2453a', fg: '#fff', size: 34 });
};
SH.laugh = t => {   // reaction close-up: Boltu delighted, mirror in his hand
  cam(640, 1180, 3.2);
  studio(t, { lampVis: false });
  const B = Bo(t, { x: 640, face: 1, look: [.6, .1], eyeS: 1.25, pupil: 2.6, brow: -.4, mouth: { ...talk('boltu', t), sm: .8, o: Math.max(.35, talk('boltu', t).o) }, armR: { h: [60, -40], bend: 20 } });
  B.holdR = hp => handMirror(hp, .8, -Math.PI / 2 - .5); boltu(B);
};
SH.order = t => {   // Mama has grabbed the mirror and orders his pupil to grow; nothing happens
  const tq = q(t);
  cam(430, 1060, 2.4);
  studio(t);
  const wag = Math.sin(tq * 12) * 18, done = t > LN.m2.t1 - .1;
  const P = M(t, { x: 380, face: 1, look: [.9, .1], eyeS: 1.2, brow: -1, mouth: { ...talk('mama', t), sm: -.3 }, armR: { h: [80, -70], bend: 20 }, armL: done ? { h: [-14, 120], bend: -14 } : { h: [60 + wag, -150], bend: -20 } });
  P.holdR = hp => handMirror(hp, .9, -Math.PI / 2 - .4); mama(P);
  counter(t);
};
// eyes floating in the dark (load-shedding): white eyes, big pupils
const darkEye = (x, y, r, p, look, lid = 0) => eye(x, y, r, r * 1.08, { pupil: p, look, lid, skin: '#07060c', lw: 2.5 });
SH.dark = t => {   // the power cuts again: black frame, only Mama's eyes; his pupils swell in the dark; cold pause (music cut)
  const a = T.off, sw = ss(clamp((t - a - .35) / .7));
  cam(400, 1000, 2.6);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#07060c'; g.fillRect(0, 0, W, H); reset(); cam(400, 1000, 2.6);
  const blink = t > a + 1.15 && t < a + 1.25;
  for (const sx of [-1, 1]) darkEye(380 + sx * 32, 1076, 22, lerp(4.2, 11, sw), [lerp(.3, 0, sw), lerp(.6, 0, sw)], blink ? 1 : 0);
  if (t > a + .8) tag('অন্ধকারে মণি বড়!', 540, 520, { bg: '#2b67c9', fg: '#fff', size: 48 });
};
SH.deadpan = t => {   // still dark: Mama's half-lidded eyes deliver the line; Boltu's and Bithi's eyes blink on and exchange a look
  const a = LN.m3.t0, others = t > a + .5, look = t > LN.m3.t1 + .05;
  cam(630, 1230, 1.3);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#07060c'; g.fillRect(0, 0, W, H); reset(); cam(630, 1230, 1.3);
  for (const sx of [-1, 1]) darkEye(330 + sx * 32, 1076, 22, 11, [.1, .2], .5);
  if (others) {
    for (const sx of [-1, 1]) darkEye(650 + sx * 27, FLOOR - 310, 18, 8.5, look ? [.8, -.2] : [-.8, 0]);
    for (const sx of [-1, 1]) darkEye(930 + sx * 28, FLOOR - 422, 18, 8.5, look ? [-.8, .2] : [-.8, 0]);
  }
};
SH.puzzle = t => {   // power back (Bithi squints for a beat); thought bubble: a kid walks out of the bright sun into a dark room and sees nothing at first
  const tq = q(t), a = LN.t5.t0;
  cam(470, 1180, 1.6);
  studio(t, { lampVis: false });
  const turn = tq > LN.t5.t1 - 1.6, squint = t < T.back + .45;
  bithi(Bi(t, { x: 300, face: 1, look: turn ? [0, 0] : [.7, -.5], lid: squint ? .6 : undefined, brow: .5, armR: turn ? { h: [12, 140], bend: 12 } : { h: [90, -130], bend: 20 } }));
  counter(t);
  flash(t - T.back);
  if (t > a + .1) tag('ধাঁধা!', 540, 120, { bg: '#ffd65a', fg: INK, size: 64 });
  if (t > a + .7) {
    const z = back(clamp((t - a - .7) / .3), 1.4); reset(); push(); translate(640, 420); scale(z * .85);
    shape(spline([[-340, 0], [-310, -180], [-100, -220], [150, -210], [340, -110], [330, 130], [100, 200], [-230, 180]]), { fill: '#f4f1ea', lw: 7 });
    fillOnly(rect(-300, -160, 280, 300), '#ffe27a'); shape(ell(-210, -90, 40, 40, 16), { fill: '#ffb000', lw: 5 });
    fillOnly(rect(-20, -160, 300, 300), '#1d1a2e'); shape(rect(-20, -160, 300, 300), { line: INK, lw: 5 });
    const cyc = ((t - a - .7) % 2.6) / 2.6, kx = lerp(-230, 150, clamp(cyc / .6)), inDark = kx > -10;
    shape(ell(kx, -40, 26, 26, 14), { fill: inDark ? '#1d1a2e' : PAL.skinB, lw: 5, line: inDark ? '#8f8aa0' : INK });
    stroke([[kx, -14], [kx, 60]], 6, { line: inDark ? '#8f8aa0' : INK }); stroke([[kx, 60], [kx - 20, 110]], 6, { line: inDark ? '#8f8aa0' : INK }); stroke([[kx, 60], [kx + 20, 110]], 6, { line: inDark ? '#8f8aa0' : INK });
    if (inDark) { dot(kx - 9, -44, 7, '#ffffff'); dot(kx + 9, -44, 7, '#ffffff'); text('?', kx + 60, -90, { font: '800 80px "Baloo"', fill: '#ffd65a' }); }
    pop();
    if (t > a + 1.6) tag('প্রথমে কিছুই দেখা যায় না কেন?', 640, 650, { bg: '#e8d9b8', fg: INK, size: 38 });
  }
};
SH.end = t => {
  cam(540, 960, 1);
  bands(['#d6c4e4', '#ddcdea', '#e4d6ef'], -100, 2100);
  const pu0 = back(clamp((t - T.VEND) / .4), 1.6);
  reset(); push(); translate(540, 880); scale(Math.max(.01, pu0) * 1.1); bigEye(0, 0, 90, 20 + 22 * (.5 + .5 * Math.sin(t * 5)), { rx: 170, ry: 110 }); pop();
  reset(); shape(rect(-100, 1560, 1300, 600), { fill: '#8a5a32', lw: 7 });
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = '800 120px "Baloo"'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const kk = Math.floor(t * 12) % 3, jx = [0, 1.5, -1][kk], jy = [0, -1, 1.5][kk];
  const pu = back(clamp((t - T.VEND - .15) / .4), 1.6);
  g.save(); g.translate(540 + jx, 360 + jy); g.scale(pu, pu);
  g.lineWidth = 22; g.lineJoin = 'round'; g.strokeStyle = INK; g.strokeText('সাইন্টিফিক বিথী', 0, 0); g.fillStyle = '#ffd65a'; g.fillText('সাইন্টিফিক বিথী', 0, 0); g.restore();
  reset();
  mama(M(t, { x: 210, y: 1560, s: 1, look: [0, 0], mouth: { o: 0, w: 1, sm: .8 } }));
  bithi(Bi(t, { x: 540, y: 1560, s: 1, look: [0, 0], mouth: { o: 0, w: 1, sm: .8 } }));
  boltu(Bo(t, { x: 870, y: 1560, s: 1.05, look: [0, 0], mouth: { o: 0, w: 1, sm: .8 } }));
};

let lastSub = null;
const THUMB = new URLSearchParams(location.search).get('thumb');
window.render = t => {
  frame(t); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#5fa89a'; g.fillRect(0, 0, W, H);
  if (THUMB) {   // thumbnail cutouts on a flat key colour
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#ff00ff'; g.fillRect(0, 0, W, H); reset(); translate(540, 1700); scale(2.6); translate(-540, -1500);
    const amazed = { look: [.3, -.2], eyeS: 1.25, pupil: 2.8, brow: 1.2, mouth: { o: .75, w: .75, sm: .3 }, armL: { h: [-70, -130], bend: -20 }, armR: { h: [70, -130], bend: 20 }, blink: false };
    if (THUMB === 'bithi') bithi(Bi(0, { x: 540, ...amazed }));
    if (THUMB === 'mama') mama(M(0, { x: 540, look: [.6, -.2], eyeS: 1.35, pupil: 2.8, brow: 1.3, mouth: { o: .6, w: .6, sm: 0 }, blink: false, armL: { h: [-10, -150], bend: -30 }, armR: { h: [70, -60], bend: 14 } }));
    if (THUMB === 'eye') { reset(); g.fillStyle = '#ff00ff'; translate(540, 960); bigEye(0, 0, 330, 70, { rx: 500, ry: 400 }); }
    lastSub = null; return;
  }
  const s = T.shots.find(s => t >= s[0] && t < s[1]) || T.shots[T.shots.length - 1];
  SH[s[2]](t);
  lastSub = (s[2] === 'end') ? null : subtitle(t);
};
window.TEXTS = t => { window.render(t); return lastSub ? [{ id: lastSub.text, text: lastSub.text, x0: 60, y0: lastSub.y0, x1: 1020, y1: lastSub.y1 }] : []; };
window.EV = [];
await document.fonts.load('800 54px "Baloo"', 'সাইন্টিফিক বিথী তারারন্ধ্র কনীনিকা প্রতিবর্ত ক্রিয়া');
await document.fonts.ready;
window.READY = true;
