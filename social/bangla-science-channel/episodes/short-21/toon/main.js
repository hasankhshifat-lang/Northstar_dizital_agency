// Scientific Bithi Short 21 × Sci-Fi Sitcom Toon (9:16): "প্রেশার কুকারে রান্না তাড়াতাড়ি হয় কেন?" — the locked lid keeps the steam in, the pressure rises,
// and higher pressure raises water's boiling point (about 120 °C instead of 100 °C), so rice cooks faster; the whistle weight holds the vent shut and lifts to let extra steam out.
// No scientist. Setting: a Dhaka bachelor mess kitchen at night: cream tiles, green wall, window grille with city lights, tube light, two-burner gas stove on a concrete counter.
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

// —— layout ——
const FLOOR = 1500, TOP = 1400;                       // the cast stand behind the kitchen counter; its front hides everything below TOP
const CT = 1372;                                       // counter top surface (stove feet)
const DX = 560, SB = CT - 46;                          // pressure cooker: centre x, base y (on the burner)
const PX = 800;                                        // open aluminium pot (ডেকচি) on the second burner
const KX = 130;                                        // the kettle on a small single burner left of Mama
const BN = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);

// —— the bachelor mess kitchen at night ——
function kitchen(t) {
  bands(['#8fc9a0', '#86c198', '#7cb88f'], -900, 980);                                  // green painted wall
  // window with a grille: night city, lit windows, a tiny moving rickshaw light far below
  shape(rect(640, 380, 360, 300), { fill: '#1f2a4a', lw: 7, shade: () => {
    for (const [x, y, w, h] of [[660, 520, 70, 160], [750, 470, 90, 210], [860, 540, 60, 140], [930, 500, 60, 180]]) {
      fillOnly(rect(x, y, w, h), '#2e3a5e', { boil: .2 });
      for (let k = 0; k < 6; k++) if (hash(x + k) > .45) fillOnly(rect(x + 10 + (k % 2) * 30, y + 14 + Math.floor(k / 2) * 40, 14, 18), '#ffd86b', { boil: .2 });
    }
    dot(990 - ((t * 30) % 330), 660, 5, '#ff7a3a');
  } });
  for (let x = 660; x < 1000; x += 40) stroke([[x, 380], [x, 680]], 5, { line: '#3b3b46' });
  stroke([[640, 530], [1000, 530]], 5, { line: '#3b3b46' });
  // tube light
  shape(rr(120, 300, 360, 26, 12), { fill: '#fbfff0', lw: 6 }); shape(rr(100, 292, 30, 42, 6), { fill: '#d9d9d0', lw: 5 }); shape(rr(470, 292, 30, 42, 6), { fill: '#d9d9d0', lw: 5 });
  // wall calendar + shelf with steel plates and a spare cooker whistle
  shape(rect(-260, 420, 200, 260), { fill: '#fbfbf6', lw: 6, shade: () => { fillOnly(rect(-250, 430, 180, 90), '#e2453a', { boil: .2 }); for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) dot(-235 + c * 30, 560 + r * 30, 5, '#8a8a8a'); } });
  shape(rect(80, 760, 420, 22), { fill: '#a0703a', lw: 6 });
  for (const x of [120, 170, 220]) shape(ell(x, 720, 24, 44, 20), { fill: '#d4d8de', lw: 5 });
  shape(rr(300, 700, 70, 60, 8), { fill: '#e2453a', lw: 5 }); shape(rr(400, 690, 60, 70, 8), { fill: '#f5b81c', lw: 5 });   // spice tins
  // tiles behind the stove
  shape(rect(-1500, 980, 4200, 400), { fill: '#f1e6c8', lw: 7, shade: () => {
    for (let y = 1030; y < 1380; y += 60) stroke([[-1500, y], [2700, y]], 3, { line: '#d8c9a0' });
    for (let x = -1500; x < 2700; x += 60) stroke([[x, 980], [x, 1380]], 3, { line: '#d8c9a0' });
  } });
}
// the counter: top strip + front face (drawn after the characters, hides their legs); the stove sits on it
function counter(t) {
  shape(rect(-1500, CT, 4200, 40), { fill: '#b9bcc0', lw: 7 });
  shape(rect(-1500, CT + 40, 4200, 700), { fill: '#8e9296', lw: 7, shade: () => { fillOnly(rect(-1500, CT + 40, 4200, 18), '#777b80', { boil: .2 }); } });
  // printed cloth curtain under the counter (hides the gas cylinder)
  shape(rect(200, CT + 70, 760, 500), { fill: '#d8343c', lw: 6, shade: () => { for (let x = 230; x < 960; x += 70) for (let y = CT + 110; y < CT + 560; y += 70) dot(x, y, 9, '#f5b81c'); } });
}
function stove(t) {   // two-burner gas stove on the counter, flames under the cooker and the pot
  shape(rr(390, CT - 40, 600, 44, 10), { fill: '#2c2c34', lw: 6 });
  for (const x of [DX, PX]) for (let k = -2; k <= 2; k++) { const h = 16 + 6 * Math.sin(q(t) * 14 + k + x); shape(spline([[x + k * 22 - 8, CT - 40], [x + k * 22, CT - 40 - h], [x + k * 22 + 8, CT - 40]]), { fill: '#4fa3ff', lw: 3 }); }
  shape(rr(KX - 70, CT - 34, 140, 38, 8), { fill: '#2c2c34', lw: 6 });
  for (let k = -1; k <= 1; k++) { const h = 14 + 5 * Math.sin(q(t) * 13 + k); shape(spline([[KX + k * 22 - 7, CT - 34], [KX + k * 22, CT - 34 - h], [KX + k * 22 + 7, CT - 34]]), { fill: '#4fa3ff', lw: 3 }); }
}
// steam puffs rising from (x, y): amt 0..1 strength, d = drift direction
function steam(t, x, y, amt, { d = 0, n = 6, sp = 160, jet = false } = {}) {
  if (amt < .02) return;
  for (let i = 0; i < n; i++) {
    const u = ((t * (jet ? 2.6 : 1) + i / n) % 1), r = (jet ? 14 : 18) + u * (jet ? 40 : 46);
    const px = x + d * u * 120 + Math.sin(u * 6 + i) * 10 * u, py = y - u * sp * (jet ? 2.2 : 1);
    g.globalAlpha = THUMB ? 1 : amt * (1 - u) * .95; shape(ell(px, py, r, r * .85, 14), { fill: '#ffffff', lw: 3, line: '#c9d6de' }); g.globalAlpha = 1;
  }
}
// pressure cooker (x, base y): lift = whistle weight lift in px; jet = steam out of the vent
function cooker(t, x = DX, y = SB, { lift = 0, jet = 0 } = {}) {
  shape(rr(x - 120, y - 140, 240, 140, 30), { fill: '#c9ced4', lw: 7, shade: () => { fillOnly(rr(x + 50, y - 132, 60, 124, 20), '#a9b0b8', { boil: .2 }); stroke([[x - 96, y - 110], [x - 96, y - 40]], 6, { line: '#ffffff' }); } });
  shape(rr(x - 196, y - 150, 80, 28, 12), { fill: '#2c2c34', lw: 6 });                   // short handle stub (towards Mama)
  shape(spline([[x - 118, y - 138], [x - 80, y - 168], [x + 80, y - 168], [x + 118, y - 138]]), { fill: '#d9dde2', lw: 6 });   // lid
  shape(rr(x - 190, y - 176, 80, 24, 10), { fill: '#2c2c34', lw: 6 });                   // lid handle locked over the body handle
  shape(rect(x - 8, y - 190, 16, 24), { fill: '#9aa0a8', lw: 5 });                         // vent pipe
  push(); translate(x, y - 190 - lift);
  shape(rr(-20, -44, 40, 44, 10), { fill: '#2c2c34', lw: 6 }); shape(ell(0, -48, 10, 8, 12), { fill: '#2c2c34', lw: 5 });   // the whistle weight
  pop();
  if (jet > .02) steam(t, x, y - 196, jet, { jet: true, n: 8 });
}
function pot(t, x = PX, y = CT - 40) {   // open aluminium pot: water with bubbles, steam escaping freely
  shape(rr(x - 110, y - 120, 220, 120, 18), { fill: '#bfc5cc', lw: 7, shade: () => fillOnly(rr(x + 40, y - 112, 56, 104, 14), '#a2a9b2', { boil: .2 }) });
  shape(ell(x, y - 120, 110, 22, 30), { fill: '#e9f2f6', lw: 6, shade: () => { for (let i = 0; i < 5; i++) { const u = (t * 1.5 + i * .2) % 1; dot(x - 70 + i * 34, y - 124 + Math.sin(u * 6) * 3, 6 + u * 4, '#ffffff'); } } });
  steam(t, x + 40, y - 130, .5, { n: 5, sp: 140, d: .35 });
}
function kettle(t, x = KX, y = CT - 34, { whistle = false } = {}) {   // aluminium kettle; steam leaves freely from the open spout
  shape(spline([[x - 70, y], [x - 78, y - 70], [x - 46, y - 112], [x + 46, y - 112], [x + 78, y - 70], [x + 70, y]]), { fill: '#c9ced4', lw: 7, shade: () => fillOnly(rect(x + 30, y - 108, 40, 104), '#a9b0b8', { boil: .2 }) });
  shape([[x - 60, y - 60], [x - 130, y - 120], [x - 142, y - 110], [x - 76, y - 36]], { fill: '#c9ced4', lw: 6 });   // spout (points away from Mama)
  shape(arc(x, y - 112, 56, 70, Math.PI, TAU, 18), { line: INK, lw: 7 });                  // wire handle
  shape(ell(x, y - 114, 40, 10, 16), { fill: '#d9dde2', lw: 5 }); shape(ell(x, y - 124, 9, 7, 10), { fill: '#2c2c34', lw: 4 });   // lid + knob
  if (whistle) { push(); translate(x, y - 128); shape(rr(-20, -44, 40, 44, 10), { fill: '#2c2c34', lw: 6 }); shape(ell(0, -48, 10, 8, 12), { fill: '#2c2c34', lw: 5 }); pop(); }
  steam(t, x - 140, y - 120, .8, { n: 6, sp: 150, d: -.4 });
}
const spareWhistle = hp => { push(); translate(hp[0] + 4, hp[1] - 10); shape(rr(-20, -44, 40, 44, 10), { fill: '#2c2c34', lw: 6 }); shape(ell(0, -48, 10, 8, 12), { fill: '#2c2c34', lw: 5 }); pop(); };
const ladle = (hp, a = -.6) => { push(); translate(hp[0], hp[1]); rotate(a); shape(rr(-10, -6, 150, 12, 6), { fill: '#b9bcc0', lw: 5 }); shape(ell(166, 0, 30, 24, 16), { fill: '#c9ced4', lw: 6 }); pop(); };
const spoon = (hp, a = -.5, grain = 'hard') => {
  push(); translate(hp[0], hp[1]); rotate(a); shape(rr(-6, -5, 110, 10, 5), { fill: '#b9bcc0', lw: 4 }); shape(ell(122, 0, 24, 16, 14), { fill: '#d4d8de', lw: 5 });
  if (grain === 'hard') shape(ell(122, -10, 12, 6, 10), { fill: '#fffdf4', lw: 4 }); pop();
};
// whistle timing: blasts at the hook, again during the grain shot, and once as a callback on Boltu's line
const blast = (t, t0, d = .9) => { const u = (t - t0) / d; return u < 0 || u > 1 ? { lift: 0, jet: 0 } : { lift: 14 * Math.sin(Math.PI * Math.min(1, u * 1.4)), jet: Math.sin(Math.PI * u) }; };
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
const MX = 260, BX = 960, BIX = 710;                   // Mama left of the cooker facing right; Boltu right of the pot; Bithi stops behind the counter between them
const VENT = [DX, SB - 196];
SH.open = t => {   // HOOK: frame-1 absurd still: Mama "interviews" the cooker with a steel ladle like a microphone; 0.30 s the whistle lifts and blasts steam;
                   // he jerks back, eyes huge, then talks to Boltu (offscreen) from 0.45 s; 2.2 s cut closer: proud finger "সিটি দিলেই রান্না ফাস্ট!"
  const tq = q(t), up = t >= T.pop, close = t >= T.close, mt = talk('mama', t), b = blast(t, T.pop, 1.1);
  if (!close) {
    cam(470, 1120, 2.0);
    kitchen(t); 
    const P = M(t, { x: MX, face: 1, lean: up ? -.08 : .07, look: up ? [.6, -.6] : [.8, .2], brow: up ? 1.1 : .2, eyeS: up ? 1.3 : 1, pupil: up ? 2.6 : undefined,
      mouth: mt.talking ? { ...mt, sm: .3 } : up ? { o: .55, w: .6, sm: -.1 } : { o: .1, w: .9, sm: .4 },
      armR: { h: up ? [70, -60] : reach(MAMA, MX, 1, 440, 1110), bend: 14, fist: true }, armL: { h: [-14, 120], bend: -14 } });
    P.holdR = hp => ladle(hp, up ? -1.1 : -.2);          // the ladle held as a microphone toward the cooker
    mama(P);
    stove(t); cooker(t, DX, SB, b); counter(t);
    if (t > T.pop + .5) tag('কুকার কি কথা বলে?', 540, 330, { bg: '#ffd65a', fg: INK, size: 50 });
  } else {
    cam(400, 1100, 2.5);
    kitchen(t);
    const fing = tq > T.close + .25;
    const P = M(t, { x: MX, face: 1, look: [.2, -.3], brow: .9, headTilt: -.06, mouth: { ...mt, sm: .5 },
      armR: { h: fing ? [40, -170] : [70, -60], bend: 20, fist: true }, armL: { h: [-14, 120], bend: -14 } });
    P.holdR = hp => { if (fing) { stroke([[hp[0], hp[1] - 14], [hp[0], hp[1] - 52]], 14, { line: INK }); stroke([[hp[0], hp[1] - 14], [hp[0], hp[1] - 52]], 8, { line: PAL.skinM }); } else ladle(hp, -1.1); };
    mama(P);
    stove(t); cooker(t); counter(t);
  }
};
SH.boltuQ = t => {   // two-shot: Boltu at the open pot lifts a grain on a spoon, taps it (still hard, "tok"), then turns to Mama and asks
  const tq = q(t), a = LN.b1.t0, toM = tq > a + 1.6, tap = [a + .4, a + .8].some(k => tq >= k && tq < k + .17);
  cam(720, 1150, 1.6);
  kitchen(t);
  mama(M(t, { x: MX, face: 1, look: [.9, -.1], brow: .4, mouth: { o: 0, w: .8, sm: .4 } }));
  const sp = reach(BOLTU, BX, -1, 880, tap ? 1150 : 1130);
  const B = Bo(t, { x: BX, face: -1, look: toM ? [.9, -.2] : [.6, .4], brow: toM ? .8 : -.3, armR: { h: sp, bend: 10 } });
  B.holdR = hp => spoon(hp, 0, 'hard'); boltu(B);
  stove(t); cooker(t); pot(t); counter(t);
  if (tq > a + .5 && tq < a + 1.6) tag('এখনো শক্ত!', 870, 900, { bg: '#ffd65a', fg: INK, size: 40 });
};
SH.enter = t => {   // Bithi walks in from the right behind Boltu; "জাদু না মামা!"; on "ঢাকনা আটকানো" she points at the locked lid handle (arrow label)
  const tq = q(t), u = seg(t, T.shots[2][0], T.shots[2][0] + 1.2), pt = tq > T.lid - .2;
  cam(640, 1180, 1.32);
  kitchen(t);
  mama(M(t, { x: MX, face: 1, look: [.9, -.1], brow: .5, mouth: { o: 0, w: .8, sm: -.1 } }));
  const bx = lerp(1300, BIX, eo(u)), wk = walk(tq, u > 0 && u < 1);
  bithi(Bi(t, { x: bx, face: -1, look: pt ? [.7, .5] : [.7, -.1], brow: .4, legL: wk[0], legR: wk[1], armR: pt ? { h: reach(BITHI, BIX, -1, 610, 1120), bend: 10 } : { h: [20, 130], bend: 12 } }));
  boltu(Bo(t, { x: BX, face: -1, look: [.9, -.3], brow: .5, mouth: { o: 0, w: .8, sm: .2 } }));
  stove(t); cooker(t); pot(t); counter(t);
  if (pt) { tag('শক্ত করে আটকানো', 330, 900, { bg: '#ffd65a', fg: INK, size: 40 }); arrow(330, 945, 405, 1150, '#e2453a', 12); }
};
// —— demonstration 1: cut-away of the open pot vs the cooker: steam escapes vs trapped, pressure arrows; then thermometers 100 vs 120 ——
function therm(x, y, frac, lab, col) {   // thermometer: bulb at (x, y), column height 360
  shape(rr(x - 22, y - 400, 44, 400, 22), { fill: '#ffffff', lw: 6 });
  fillOnly(rect(x - 10, y - 20 - 360 * frac, 20, 360 * frac + 20), col);
  shape(ell(x, y, 38, 38, 20), { fill: col, lw: 6 });
  for (let k = 1; k < 8; k++) stroke([[x + 22, y - 20 - k * 45], [x + 36, y - 20 - k * 45]], 3);
  if (lab) tag(lab, x, y - 430 - 360 * 0, { bg: col, fg: '#fff', size: 40 });
}
SH.board = t => {
  const tq = q(t), z = back(clamp((t - T.shots[3][0]) / .4), 1.2);
  cam(540, 960, lerp(.85, 1, z)); bands(['#eaf4f8', '#e2eff5', '#d9eaf2'], -200, 2200); reset(); cam(540, 960, lerp(.85, 1, z));
  const Y = 1180, thermOn = t > T.bp;
  for (const [x, closed] of [[290, false], [790, true]]) {
    // vessel cut-away
    shape(rr(x - 170, Y - 300, 340, 300, 24), { fill: '#e9eef2', lw: 7 });
    fillOnly(rect(x - 160, Y - 150, 320, 140), '#7fc4e8');
    for (let i = 0; i < 7; i++) { const u = (t * 1.3 + i / 7) % 1; dot(x - 130 + i * 44, Y - 30 - u * 110, 7 + u * 5, '#ffffff'); }
    if (closed) {
      shape(spline([[x - 176, Y - 296], [x - 120, Y - 340], [x + 120, Y - 340], [x + 176, Y - 296]]), { fill: '#d9dde2', lw: 7 });
      shape(rect(x - 8, Y - 366, 16, 30), { fill: '#9aa0a8', lw: 5 }); shape(rr(x - 20, Y - 410, 40, 44, 10), { fill: '#2c2c34', lw: 6 });
      // steam dots bounce around under the lid
      const n = 8 + Math.floor(clamp((t - T.steam) / 1.5) * 10);
      for (let i = 0; i < n; i++) { const px = x - 140 + ((hash(i) * 280 + t * (90 + 60 * hash(i + 2)) * (i % 2 ? 1 : -1)) % 280 + 280) % 280, py = Y - 290 + ((hash(i + 7) * 120 + t * 70 * (1 + hash(i))) % 120); dot(px, py, 9, '#ffffff'); }
      const pr = ss(clamp((t - T.press) / .6));
      if (pr > 0) for (const [ax, ay, bx2, by2] of [[x - 120, Y - 230, x - 200, Y - 230], [x + 120, Y - 230, x + 200, Y - 230], [x, Y - 280, x, Y - 330]]) arrow(ax, ay, lerp(ax, bx2, pr), lerp(ay, by2, pr), '#e2453a', 10);
      if (t > T.press + .3) tag('চাপ বাড়ে', x, Y + 80, { bg: '#e2453a', fg: '#fff', size: 42 });
    } else {
      for (let i = 0; i < 6; i++) { const u = (t * .8 + i / 6) % 1; g.globalAlpha = 1 - u; shape(ell(x - 90 + i * 36 + Math.sin(u * 5 + i) * 14, Y - 170 - u * 330, 16 + u * 22, 14 + u * 18, 12), { fill: '#ffffff', lw: 3, line: '#c9d6de' }); g.globalAlpha = 1; }
      tag('বাষ্প বেরিয়ে যায়', x, Y + 80, { bg: '#2b67c9', fg: '#fff', size: 40 });
    }
    tag(closed ? 'প্রেশার কুকার' : 'খোলা পাতিল', x, 470, { bg: '#1b1422', fg: '#ffd65a', size: 40 });
  }
  if (thermOn) {   // thermometers slide in beside each vessel: the open pot stops at 100, the cooker climbs to about 120
    const f1 = 0.75 * ss(clamp((t - T.bp - .2) / (T.open100 - T.bp))), f2 = t < T.open100 ? f1 : .75 + .2 * ss(clamp((t - T.open100) / (T.c120 - T.open100 + .2)));
    therm(470, 1050, f1, t > T.open100 - .2 ? '১০০°' : null, '#2b67c9');
    therm(985, 1050, f2, t > T.c120 ? '১২০°' : null, '#e2453a');
    tag('চাপ বাড়লে স্ফুটনাঙ্ক বাড়ে', 540, 250, { bg: '#2f9b55', fg: '#fff', size: 46 });
  }
  tag('চাপ থাকতে কুকারের ঢাকনা খুলবে না!', 540, 130, { bg: '#1b1422', fg: '#ffd65a', size: 34 });
};
SH.grain = t => {   // kitchen: Boltu bites his open-pot grain (crunch, pained face) while the cooker whistles; labels compare 100° and 120°
  const tq = q(t), bite = tq > T.grain + .5, b = blast(t, T.grain + .9, 1.0), crunch = tq > T.grain + .6 && tq < T.grain + 1.2;
  cam(720, 1150, 1.7);
  kitchen(t);
  mama(M(t, { x: MX, face: 1, look: [.9, -.6], brow: .3, mouth: { o: 0, w: .8, sm: .2 } }));
  bithi(Bi(t, { x: BIX, face: -1, look: [.9, -.1], brow: .4, armR: { h: [24, 130], bend: 12 } }));
  const B = Bo(t, { x: BX, face: -1, look: bite ? [.4, -.2] : [.6, .3], eyeS: crunch ? .6 : 1, lid: crunch ? .8 : undefined, brow: crunch ? -1 : .2,
    mouth: crunch ? { o: .2, w: 1.2, sm: -.6 } : bite ? { o: .1, w: .9, sm: -.3 } : { o: 0, w: .8, sm: .2 }, armR: { h: bite ? reach(BOLTU, BX, -1, BX - 30, FLOOR - 244 + 4) : reach(BOLTU, BX, -1, 900, 1140), bend: 12 } });
  B.holdR = hp => spoon(hp, bite ? Math.PI - .2 : 0, bite && !crunch ? 'none' : 'hard'); boltu(B);
  stove(t); cooker(t, DX, SB, b); pot(t); counter(t);
  tag('১০০°: ধীরে সেদ্ধ', 860, 880, { bg: '#2b67c9', fg: '#fff', size: 38 });
  if (t > T.soft - .3) tag('১২০°: তাড়াতাড়ি!', 470, 880, { bg: '#e2453a', fg: '#fff', size: 40 });
};
// —— demonstration 2: close cut-away of the vent: the weight presses the vent shut; pressure grows, lifts it, the extra steam escapes, it drops back ——
SH.whistle = t => {
  const tq = q(t), z = back(clamp((t - T.shots[5][0]) / .4), 1.2);
  cam(540, 960, lerp(.85, 1, z)); bands(['#f4ecd8', '#efe5cc', '#eadfc2'], -200, 2200); reset(); cam(540, 960, lerp(.85, 1, z));
  push(); translate(540, 650); scale(1.3); translate(-540, -900);
  const Y = 1100, pr = clamp((t - T.more) / .9), cyc = t > T.lift ? ((t - T.lift) % 1.6) / 1.6 : -1;
  const lift = cyc < 0 ? 0 : 60 * Math.sin(Math.PI * Math.min(1, cyc * 1.8)) * (cyc < .55 ? 1 : 0);
  // lid cross-section + vent pipe
  shape(spline([[100, Y], [260, Y - 120], [820, Y - 120], [980, Y]]), { fill: '#d9dde2', lw: 8 });
  fillOnly(rect(120, Y, 840, 260), '#e8f6ff');
  for (let i = 0; i < 14 + Math.floor(pr * 14); i++) { const px = 140 + ((hash(i) * 800 + t * (120 + 80 * hash(i + 1)) * (i % 2 ? 1 : -1)) % 800 + 800) % 800, py = Y + 20 + ((hash(i + 3) * 220 + t * 90) % 220); dot(px, py, 10, '#9fd3f0'); }
  shape(rect(510, Y - 260, 60, 150), { fill: '#9aa0a8', lw: 6, shade: () => fillOnly(rect(530, Y - 262, 20, 154), '#e8f6ff') });
  push(); translate(540, Y - 260 - lift); shape(rr(-70, -150, 140, 150, 24), { fill: '#2c2c34', lw: 7 }); shape(ell(0, -160, 30, 22, 14), { fill: '#2c2c34', lw: 6 }); pop();
  if (t > T.weight) { arrow(720, Y - 470 - lift, 620, Y - 360 - lift, '#1b1422', 10); tag('সিটির ভার', 800, 245, { bg: '#1b1422', fg: '#ffd65a', size: 40 }); }
  if (pr > 0) for (const x of [440, 540, 640]) arrow(x, Y + 200, x, Y + 200 - 150 * ss(pr), '#e2453a', 10);
  if (t > T.more + .2) tag('চাপ বেশি', 540, 1250, { bg: '#e2453a', fg: '#fff', size: 42 });
  if (lift > 5) steam(t, 540, Y - 270, clamp(lift / 40), { jet: true, n: 8, d: 0 });
  pop();
  if (t > T.vent) tag('বাড়তি বাষ্প বের হয়', 300, 560, { bg: '#2b67c9', fg: '#fff', size: 40 });
  tag('সিটি বা ভাল্ভ কখনো আটকে রেখো না!', 540, 130, { bg: '#1b1422', fg: '#ffd65a', size: 34 });
};
SH.react = t => {   // three-shot: Boltu delighted "ও!"; the cooker whistles once more behind them (callback); Mama scratches his head
  const tq = q(t), b = blast(t, LN.b2.t1 - .9, 1.0);
  cam(660, 1170, 1.4);
  kitchen(t);
  const scr = Math.floor(tq * 6) % 2;
  mama(M(t, { x: MX, face: 1, look: [.9, -.1], brow: -.4, mouth: { o: 0, w: .7, sm: -.2 }, headTilt: .08, armL: { h: [40 + scr * 6, -200], bend: -30 } }));
  bithi(Bi(t, { x: BIX, face: 1, look: [.9, -.1], brow: .4, mouth: { o: 0, w: .9, sm: .5 } }));
  boltu(Bo(t, { x: BX, face: -1, look: [.9, -.3], eyeS: 1.2, pupil: 2.8, brow: 1, mouth: { ...talk('boltu', t), sm: .7 }, armR: { h: [40, -150], bend: 20 } }));
  stove(t); cooker(t, DX, SB, b); pot(t); counter(t);
  if (t > LN.b2.t0 + .9) tag('শব্দ নয়, গরম!', 660, 860, { bg: '#ffd65a', fg: INK, size: 44 });
};
SH.kettle = t => {   // Mama turns to the kettle with a spare whistle, sets it on the kettle lid on "বসাই", grins and waits (music cut): steam pours out of the open spout, the whistle never moves; his grin drains
  const tq = q(t), placed = t >= T.place, waited = t > T.cut + .4;
  cam(240, 1140, 1.9);
  kitchen(t);
  const P = M(t, { x: MX, face: -1, look: placed ? [.9, .5] : [.6, -.2], brow: waited ? 1 : -.6, eyeS: waited ? 1.2 : 1,
    mouth: talk('mama', t).talking ? { ...talk('mama', t), sm: .6 } : waited ? { o: 0, w: .5, sm: -.1 } : { o: .1, w: 1.1, sm: .8 },
    armR: placed ? (t < T.place + .5 ? { h: reach(MAMA, MX, -1, KX + 4, CT - 34 - 128 - 10), bend: 10 } : { h: [16, 140], bend: 14 }) : { h: [60, -80], bend: 20 }, armL: { h: [-14, 120], bend: -14 } });
  if (!placed) P.holdR = hp => spareWhistle(hp);
  else if (t < T.place + .5) P.holdR = hp => {};
  mama(P);
  stove(t); kettle(t, KX, CT - 34, { whistle: placed }); cooker(t); counter(t);
  if (waited) tag('মুখ খোলা: চাপ জমে না', 300, 860, { bg: '#ffd65a', fg: INK, size: 40 });
};
SH.deadpan = t => {   // three-shot: Mama half-lidded deadpan next to the steaming kettle; Boltu and Bithi look at him, then at each other
  const swap = t > LN.m3.t1 + .1;
  cam(600, 1170, 1.35);
  kitchen(t);
  mama(M(t, { x: MX, face: -1, look: [.6, .3], lid: .55, brow: -.2, mouth: { ...talk('mama', t), sm: -.3 } }));
  bithi(Bi(t, { x: BIX, face: -1, look: swap ? [-.8, -.1] : [.8, -.1], brow: .5, mouth: { o: 0, w: .8, sm: swap ? .5 : .1 } }));
  boltu(Bo(t, { x: BX, face: -1, look: swap ? [.8, .1] : [.9, -.1], brow: .6, mouth: { o: 0, w: .7, sm: swap ? .5 : 0 } }));
  stove(t); kettle(t, KX, CT - 34, { whistle: true }); cooker(t); pot(t); counter(t);
};
SH.puzzle = t => {   // Bithi; thought bubble: a mountain peak with a pot of boiling water and a thermometer with "?"
  const tq = q(t), a = LN.t5.t0, turn = tq > LN.t5.t1 - 1.4;
  cam(760, 1160, 1.6);
  kitchen(t);
  bithi(Bi(t, { x: BIX, face: -1, look: turn ? [0, 0] : [.7, -.5], brow: .5, armR: turn ? { h: [12, 140], bend: 12 } : { h: [90, -130], bend: 20 } }));
  stove(t); pot(t); counter(t);
  if (t > a + .1) tag('ধাঁধা!', 540, 120, { bg: '#ffd65a', fg: INK, size: 64 });
  if (t > a + .6) {
    const z = back(clamp((t - a - .6) / .3), 1.4); reset(); push(); translate(560, 470); scale(z * .85);
    shape(spline([[-340, 0], [-310, -190], [-100, -230], [150, -220], [340, -120], [330, 140], [100, 210], [-230, 190]]), { fill: '#f4f1ea', lw: 7 });
    fillOnly(rect(-290, -170, 580, 330), '#bfe3f5');
    shape([[-280, 160], [-60, -150], [160, 160]], { fill: '#8a9aa8', lw: 6 }); shape([[-120, -66], [-60, -150], [0, -66], [-40, -80], [-80, -70]], { fill: '#ffffff', lw: 5 });
    shape([[40, 160], [200, -40], [300, 160]], { fill: '#9aaab6', lw: 6 });
    shape(rr(-110, 60, 100, 60, 10), { fill: '#bfc5cc', lw: 5 }); for (let i = 0; i < 3; i++) { const u = (t + i / 3) % 1; g.globalAlpha = 1 - u; shape(ell(-70 + i * 16, 50 - u * 80, 10 + u * 10, 8 + u * 8, 10), { fill: '#fff', lw: 3 }); g.globalAlpha = 1; }
    shape(rr(220, -150, 26, 200, 13), { fill: '#fff', lw: 5 }); shape(ell(233, 60, 22, 22, 14), { fill: '#e2453a', lw: 5 });
    text('?', 140, -60, { font: '800 90px "Baloo"', fill: '#e2453a' });
    pop();
    if (t > a + 1.4) tag('১০০°-এর আগে, না পরে?', 560, 720, { bg: '#e8d9b8', fg: INK, size: 42 });
  }
};
SH.end = t => {
  cam(540, 960, 1);
  bands(['#8fc9a0', '#86c198', '#7cb88f'], -100, 2100);
  const pu0 = back(clamp((t - T.VEND) / .4), 1.6);
  reset(); push(); translate(540, 900); scale(Math.max(.01, pu0));
  pop();
  reset(); shape(rect(-100, 1560, 1300, 600), { fill: '#9aa3a8', lw: 7 });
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
    if (THUMB === 'cooker') { reset(); translate(540, 1150); scale(3.0); translate(-DX, -SB + 60); cooker(.3, DX, SB, { lift: 14, jet: 1 }); }
    lastSub = null; return;
  }
  const s = T.shots.find(s => t >= s[0] && t < s[1]) || T.shots[T.shots.length - 1];
  SH[s[2]](t);
  lastSub = (s[2] === 'end') ? null : subtitle(t);
};
window.TEXTS = t => { window.render(t); return lastSub ? [{ id: lastSub.text, text: lastSub.text, x0: 60, y0: lastSub.y0, x1: 1020, y1: lastSub.y1 }] : []; };
window.EV = [];
await document.fonts.load('800 54px "Baloo"', 'সাইন্টিফিক বিথী কুকার চাপ বাষ্প স্ফুটনাঙ্ক সিটি ধাঁধা ০১২৩৪৫৬৭৮৯°');
await document.fonts.ready;
window.READY = true;
