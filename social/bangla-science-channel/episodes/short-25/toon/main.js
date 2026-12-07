// Scientific Bithi Short 25 × Sci-Fi Sitcom Toon (9:16): "বৃষ্টির মেঘ কালো কেন?" — a cloud is countless tiny water droplets that scatter every
// colour of sunlight about equally, so a thin cloud looks white; a rain cloud is very thick, most light is scattered back out of its top and sides and
// little reaches its base, so from below it looks grey-dark (demonstrated with a torch behind a white handkerchief: one layer bright, folded many times grey).
// No scientist. Setting: a dhobi ghat by a pond in a Sylhet tea-garden village in the afternoon (tea hills, a clothesline of drying saris and lungis).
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
const FLOOR = 1500;                                    // the cast stand behind the brick ghat wall; its front hides their legs
const CT = 1372;                                       // wall top (the washing slab)
const MX = 260, BIX = 760, BOX = 980;
const HOR = 880;                                       // the far pond bank
const CLX = 600, CLY = CT - 250;                       // the handkerchief on a little wooden peg stand on the slab (centre)
const mix = (a, b, u) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], u)).toString(16).padStart(2, '0')).join(''); };
const rainU = t => ss(clamp((t - T.rain) / 1.2));      // 0 = dry, 1 = raining
const CLOUD = t => [330 + q(t) * 2.2, 400];            // the big rain cloud drifting slowly right over the hills

// the rain cloud: overlapping puffs, lit top, dark base (base darkness k 0..1)
function rainCloud(cx, cy, s = 1, k = .7) {
  const P = [[-230, 40, 120], [-120, -40, 150], [30, -80, 170], [170, -30, 140], [250, 50, 110], [0, 60, 200]];
  for (const [dx, dy, r] of P) shape(ell(cx + dx * s, cy + dy * s, r * s, r * .8 * s, 30), { fill: mix('#8d95a2', '#6b7280', k), lw: 6, shade: () => fillOnly(ell(cx + dx * s, cy + (dy + r * .5) * s, r * 1.1 * s, r * .5 * s, 24), mix('#5d6470', '#3a3f4a', k), { boil: .2 }) });
  fillOnly(rect(cx - 300 * s, cy + 70 * s, 600 * s, 60 * s), mix('#5d6470', '#3a3f4a', k), { boil: .3 });
  stroke(spline([[cx - 330 * s, cy + 110 * s], [cx, cy + 140 * s], [cx + 330 * s, cy + 100 * s]], false), 6);
}
function puff(cx, cy, s = 1, col = '#ffffff') {
  shape(spline([[cx - 120 * s, cy + 30 * s], [cx - 90 * s, -20 * s + cy], [cx - 30 * s, cy - 60 * s], [cx + 40 * s, cy - 50 * s], [cx + 110 * s, cy - 5 * s], [cx + 130 * s, cy + 30 * s]]), { fill: col, lw: 6, shade: () => fillOnly(rect(cx - 140 * s, cy + 14 * s, 280 * s, 20 * s), '#dfe8ef', { boil: .2 }) });
}
const CLOTHES = [[60, '#d8343c', 120, 150], [230, '#2b67c9', 110, 170], [390, '#2f9b55', 90, 120], [520, '#f5d01c', 130, 160], [700, '#ffffff', 100, 120], [850, '#e2453a', 120, 170], [1000, '#7a4ab0', 110, 150]];
function ghat(t, { line = true } = {}) {
  const r = rainU(t);
  bands(['#8ec9ee', '#a5d6f2', '#bfe2f5', '#d6edf7'].map(c => mix(c, '#8a96a6', r * .8)), -1400, HOR + 5);
  if (r < 1) { puff(860, 300, .9, mix('#ffffff', '#b8c0ca', r)); puff(690, 560, .6, mix('#ffffff', '#b8c0ca', r)); }
  const [cx, cy] = CLOUD(t); rainCloud(cx, cy, 1, .55 + .35 * r);
  // tea-garden hills with rows of tea bushes
  shape(spline([[-300, 1010], [-100, 760], [250, 700], [560, 800], [700, 1010]]), { fill: '#5f9e4a', lw: 6, shade: () => { for (let k = 0; k < 5; k++) stroke(arc(220, 1060, 420 - k * 70, 300 - k * 60, Math.PI * 1.1, Math.PI * 1.9, 18), 9, { line: '#3f7a32' }); } });
  shape(spline([[450, 1010], [650, 780], [950, 720], [1300, 820], [1400, 1010]]), { fill: '#4f8a3c', lw: 6, shade: () => { for (let k = 0; k < 5; k++) stroke(arc(950, 1070, 420 - k * 70, 320 - k * 60, Math.PI * 1.1, Math.PI * 1.9, 18), 9, { line: '#33682a' }); } });
  // the pond
  bands([mix('#6aa9b8', '#56808c', r), mix('#5d9aaa', '#4c7480', r)], 1000, 1100);
  for (let k = 0; k < 4; k++) { const wx = 540 + ((k * 330 + q(t) * 30) % 1400) - 700; stroke([[wx - 70, 1040 + k * 12], [wx + 70, 1040 + k * 12]], 4, { line: '#cfe8ee' }); }
  if (r > 0) for (let k = 0; k < 7; k++) { const u = (q(t) * 1.3 + hash(k * 5.1)) % 1; stroke(ell(lerp(-50, 1130, hash(k * 2.7)), 1020 + hash(k * 1.3) * 70, 12 + 50 * u, 4 + 12 * u, 16), 3, { line: '#e8f4f6', alpha: (1 - u) * r }); }
  fillOnly(rect(-1500, 1100, 4200, 300), '#7fae5a');                      // grass bank
  if (line) clothesline(t);
}
function clothesline(t) {
  stroke([[-40, 1380], [-40, 820]], 12, { line: '#9a7a3a' }); stroke([[1120, 1380], [1120, 820]], 12, { line: '#9a7a3a' });
  const yAt = x => 840 + 60 * Math.sin(Math.PI * clamp((x + 40) / 1160));
  stroke(spline([[-40, 840], [270, 890], [540, 900], [810, 890], [1120, 840]], false), 4);
  const r = rainU(t);
  for (const [x, col, w, h] of CLOTHES) {
    const y = yAt(x), sw = Math.sin(q(t) * 1.7 + x) * 6 * (1 - r);
    shape([[x - w / 2, y], [x + w / 2, y], [x + w / 2 + sw, y + h], [x - w / 2 + sw, y + h]], { fill: col, lw: 5, shade: () => fillOnly(rect(x, y, w, h + 10), 'rgba(0,0,0,.12)', { boil: .2 }) });
    if (r > .3) for (let k = 0; k < 3; k++) dot(x - w / 3 + k * w / 3, y + h * (.5 + .4 * ((q(t) * .7 + k * .3) % 1)), 5, 'rgba(40,60,90,.5)');   // wet spots
    dot(x - w / 2 + 10, y, 6, '#c9954f'); dot(x + w / 2 - 10, y, 6, '#c9954f');                                                                  // pegs
  }
}
function rain(t, a = 1) {
  const r = rainU(t) * a; if (r <= 0) return;
  for (let k = 0; k < 46; k++) { const x = hash(k * 3.1) * 1300 - 110, sp = 900 + hash(k * 7.7) * 400, y = ((q(t) * sp + hash(k * 1.9) * 2400) % 2400) - 300; stroke([[x, y], [x - 10, y + 46]], 4, { line: '#dceaf5', alpha: .8 * r }); }
}
// the brick ghat wall with its washing slab (drawn after the characters, hides their legs)
function wall(t) {
  shape(rect(-1500, CT, 4200, 44), { fill: '#7d7a76', lw: 7, shade: () => fillOnly(rect(-1500, CT, 4200, 10), '#9c9893', { boil: .2 }) });
  shape(rect(-1500, CT + 44, 4200, 700), { fill: '#b5533c', lw: 7, shade: () => { for (let y = CT + 80, k = 0; y < CT + 700; y += 46, k++) { stroke([[-1500, y], [2700, y]], 4, { line: '#8a3a28' }); for (let x = -1400 + (k % 2) * 60; x < 2700; x += 120) stroke([[x, y - 46], [x, y]], 4, { line: '#8a3a28' }); } } });
  // a blue bucket of soapy water + a soap bar on the left of the slab
  shape([[40, CT], [24, CT - 130], [176, CT - 130], [160, CT]], { fill: '#2f8fd8', lw: 6, shade: () => fillOnly(rect(110, CT - 130, 70, 130), '#2370ad', { boil: .3 }) });
  for (let k = 0; k < 5; k++) shape(ell(40 + k * 30, CT - 136 - (k % 2) * 10, 22, 16, 12), { fill: '#f4f8fb', lw: 4 });
  shape(rr(200, CT - 34, 70, 34, 8), { fill: '#7fd3c4', lw: 5 });
}
// Mama's long bamboo pole with a scrubbing brush at the top; hp = his fist (world), tip = brush (world)
function pole(hp, tip, { suds = 1 } = {}) {
  const a = Math.atan2(tip[1] - hp[1], tip[0] - hp[0]), e = [hp[0] - Math.cos(a) * 120, hp[1] - Math.sin(a) * 120];
  stroke([e, tip], 14, { line: '#c9a24a' }); stroke([e, tip], 4, { line: '#e8c88a' });
  push(); translate(tip[0], tip[1]); rotate(a + Math.PI / 2);
  shape(rr(-60, -36, 120, 36, 10), { fill: '#8a5a2b', lw: 6 }); for (let k = -4; k <= 4; k++) stroke([[k * 13, -36], [k * 13, -62]], 5, { line: '#e8c070' });
  if (suds > 0) for (let k = 0; k < 6; k++) shape(ell(-50 + k * 20, -66 - (k % 2) * 12, 16, 12, 12), { fill: '#f4f8fb', lw: 4, alpha: suds });
  pop();
  hand(hp[0], hp[1], a, 19, PAL.skinM, { fist: true });
}
const splat = (x, y, u) => { for (let k = 0; k < 10; k++) { const a = -Math.PI + k * .35, rr_ = 30 + 260 * u; shape(ell(x + Math.cos(a) * rr_, y + Math.sin(a) * rr_ * .7 + 300 * u * u, 16 * (1 - u * .5), 12 * (1 - u * .5), 12), { fill: '#f4f8fb', lw: 4 }); } };
// the handkerchief on its peg stand; layers 1..8, lit 0..1 (torch behind it, its beam toward the camera)
function hanky(t, { layers = 1, lit = 0, foldU = 0 } = {}) {
  const w = 270 * (layers >= 4 ? .7 : 1), h = 270 * (layers >= 2 ? .6 : 1) * (layers >= 8 ? .75 : 1);
  stroke([[CLX, CT], [CLX, CLY - 150]], 10, { line: '#8a5a2b' }); shape(rr(CLX - 20, CLY - 170, 40, 26, 6), { fill: '#c9954f', lw: 5 });
  // torch standing behind the cloth: only its base shows under the cloth
  shape(rr(CLX + 40, CT - 90, 56, 90, 10), { fill: '#1d1a24', lw: 5, shade: () => fillOnly(rr(CLX + 58, CT - 70, 20, 10, 4), lit > 0 ? '#ffd65a' : '#e2453a') });
  const top = CLY - 150, x0 = CLX - w / 2;
  const grey = layers <= 1 ? 0 : clamp(Math.log2(layers) / 3, 0, 1);
  const col = lit > 0 ? mix('#f2f2ee', mix('#fffdf2', '#8e9298', grey), lit) : '#f2f2ee';
  shape(rect(x0, top, w, h), { fill: col, lw: 6, shade: () => {
    if (lit > 0 && layers <= 1) { g.globalAlpha = lit; fillOnly(ell(CLX + 20, top + h * .55, 80, 70, 24), '#fff8c8'); fillOnly(ell(CLX + 20, top + h * .55, 40, 36, 18), '#ffffff'); g.globalAlpha = 1; }
    if (lit > 0 && layers > 1) { g.globalAlpha = lit * (1 - grey) * .9; fillOnly(ell(CLX, top + h * .55, w * .3, h * .3, 18), '#fff4c0'); g.globalAlpha = 1; }
    for (let k = 1; k < Math.min(layers, 8); k++) stroke([[x0, top + h - k * 5], [x0 + w, top + h - k * 5]], 2.5, { line: '#7a7e86' });
  } });
  if (lit > 0 && layers <= 1) for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; stroke([[CLX + 20 + Math.cos(a) * 130, top + h * .55 + Math.sin(a) * 120], [CLX + 20 + Math.cos(a) * 160, top + h * .55 + Math.sin(a) * 148]], 5, { line: '#ffe27a', alpha: lit }); }
  return { top, x0, w, h };
}

function bubble(x, y, w, h, z, draw) {   // thought bubble with a little trail, screen space
  reset(); push(); translate(x, y); scale(Math.max(.01, z));
  for (const [dx, dy, r] of [[-w * .45, h * .62, 18], [-w * .55, h * .8, 11]]) shape(ell(dx, dy, r, r, 12), { fill: '#f4f1ea', lw: 5 });
  shape(ell(0, 0, w / 2, h / 2, 40), { fill: '#f4f1ea', lw: 7 });
  draw(); pop();
}


// —— subtitles + labels ——
const NAME = { mama: ['মামা', '#f5b81c'], boltu: ['বল্টু', '#e2453a'], bithi: ['বিথী', '#2b67c9'] };
function chunks(L) {
  const parts = L.text.split(/(?<=[!?।…])\s+/).filter(Boolean).flatMap(p => p.length > 58 ? p.split(/(?<=,)\s+/) : [p]); const tot = parts.reduce((a, p) => a + p.length, 0); let t = L.t0; const d = L.t1 - L.t0;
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
  pop();}

// —— poses ——
function M(t, o = {}) { const m = talk('mama', t); return { x: MX, y: FLOOR, s: 1, t, look: [.5, .2], mouth: { o: m.o, w: m.w, sm: .25 }, headTilt: m.talking ? (m.o - .3) * .06 : Math.sin(q(t) * 1.6) * .02, sq: 1 + .008 * Math.sin(q(t) * 2.3), blink: blinks(t, 1), ...o }; }
function Bo(t, o = {}) { const m = talk('boltu', t); return { x: BOX, y: FLOOR, s: 1, t, look: [-.5, .2], mouth: { o: m.o * 1.15, w: m.w, sm: .1 }, headTilt: m.talking ? (m.o - .3) * .08 : 0, sq: 1 + .012 * Math.sin(q(t) * 3.1), blink: blinks(t, 2), armL: { h: [-14, 104], bend: -12 }, armR: { h: [14, 104], bend: 12 }, ...o }; }
function Bi(t, o = {}) { const m = talk('bithi', t); return { x: BIX, y: FLOOR, s: 1, t, look: [-.4, .1], mouth: { o: m.o, w: m.w, sm: .35 }, headTilt: m.talking ? (m.o - .3) * .06 : 0, sq: 1 + .008 * Math.sin(q(t) * 2.1), blink: blinks(t, 3), armL: { h: [-12, 140], bend: -12 }, armR: { h: [12, 140], bend: 12 }, ...o }; }
const walk = (tq, on, amp = 18) => on ? [[Math.sin(tq * 12) * amp, -Math.max(0, Math.cos(tq * 12)) * 12], [-Math.sin(tq * 12) * amp, -Math.max(0, -Math.cos(tq * 12)) * 12]] : [[0, 0], [0, 0]];
// arm vector (front shoulder → world point) for a character at x facing `face`, scale s, standing at y
const reach = (D, x, face, wx, wy, s = 1, y = FLOOR) => { const sx = x + face * D.shW * s, sy = y - D.shY * s; return [(wx - sx) * face / s, (wy - sy) / s]; };
// Mama holding the pole: fist at H0 (world), brush at tip
function poleMama(t, H0, tip, o = {}, po = {}) {
  if (!H0) { leanPole(); mama(M(t, { face: 1, ...o })); return; }
  const P = M(t, { face: 1, lean: 0, armR: { h: reach(MAMA, MX, 1, H0[0], H0[1]), bend: 10, fist: true }, ...o });
  mama(P); pole(H0, tip, po);
}
// after the hook Mama leans the pole against the clothesline post at the far left (hands free)
const leanPole = () => { stroke([[-10, CT], [70, 620]], 14, { line: '#c9a24a' }); push(); translate(70, 620); rotate(Math.atan2(-752, 80) + Math.PI / 2); shape(rr(-60, -36, 120, 36, 10), { fill: '#8a5a2b', lw: 6 }); for (let k = -4; k <= 4; k++) stroke([[k * 13, -36], [k * 13, -62]], 5, { line: '#e8c070' }); pop(); };
const restPole = t => [null, null];
// —— shots ——
const SH = {};
SH.open = t => {   // HOOK: frame-1 absurd still: Mama behind the ghat wall pushes a scrubbing brush on a long bamboo pole up against the dark rain cloud;
                   // 0.30 s a scrub stroke flings a splat of soap suds; he talks from 0.45 s, determined
  const tq = q(t), mt = talk('mama', t), [cx, cy] = CLOUD(t);
  cam(430, 960, 1.25);
  ghat(t, { line: false });
  const scrub = t < T.pop ? 0 : Math.sin((tq - T.pop) * 9) * 40;
  const tip = [cx + 40 + scrub, cy + 118], H0 = [MX + 130, 1080 + scrub * .2];
  poleMama(t, H0, tip, { look: [.4, -.9], brow: .8, mouth: mt.talking ? { ...mt, sm: .4 } : { o: .05, w: 1, sm: .5 }, armL: { h: reach(MAMA, MX, 1, H0[0] - 20, H0[1] + 130).map((v, i) => i ? v : -v), bend: -10 } });
  wall(t);
  if (t >= T.pop && t < T.pop + 1.1) splat(tip[0], tip[1] - 30, (t - T.pop) / 1.1);
  if (t > T.pop + .5) tag('মেঘ ধুচ্ছেন?!', 760, 250, { bg: '#ffd65a', fg: INK, size: 54 });
};
SH.boltuQ = t => {   // two-shot: Boltu holds out his palm, then turns to Mama: "বৃষ্টির পানি তো কালো না!" — bubble: clear raindrops filling a glass
  const tq = q(t), toM = tq > T.clear + .5, [a, b] = restPole(t);
  cam(640, 1040, 1.25);
  ghat(t);
  poleMama(t, a, b, { look: [.9, -.1], brow: .4, mouth: { o: 0, w: .9, sm: .4 } }, { suds: .8 });
  boltu(Bo(t, { face: -1, look: toM ? [.9, -.1] : [.3, -.8], brow: .8, armR: toM ? { h: [40, 60], bend: 12 } : { h: [60, -60], bend: 14 } }));
  wall(t);
  if (t > T.clear - .2) bubble(790, 560, 360, 270, back(clamp((t - T.clear + .2) / .3), 1.4), () => {
    shape([[-50, -40], [50, -40], [40, 80], [-40, 80]], { fill: '#e8f6ff', lw: 5, shade: () => fillOnly(rect(-60, 20, 120, 70), '#bfe6f7') });
    for (let k = 0; k < 4; k++) { const y = -100 + ((q(t) * 120 + k * 40) % 120); shape(spline([[k * 26 - 40, y - 14], [k * 26 - 32, y + 4], [k * 26 - 40, y + 10], [k * 26 - 48, y + 4]]), { fill: '#bfe6f7', lw: 3 }); }
    text('বৃষ্টি = পরিষ্কার', 0, 112, { font: '800 28px "Baloo"', fill: INK });
  });
};
SH.ink = t => {   // close on Mama: eyes up ("উমম…"), then a finger up: "তাইলে নিশ্চয়ই মেঘে কেউ কালি ঢালছে!" — bubble: an ink pot pouring onto a cloud
  const tq = q(t), aha = t >= T.aha - .2, mt = talk('mama', t), [a, b] = restPole(t);
  cam(330, 1030, 1.85);
  ghat(t);
  poleMama(t, a, b, { look: aha ? [.5, -.3] : [-.3, -.9], brow: aha ? 1.1 : -.3, headTilt: aha ? 0 : -.06, mouth: mt.talking ? { ...mt, sm: aha ? .6 : 0 } : { o: 0, w: .7, sm: -.1 },
    armL: aha ? { h: [-60, -170], bend: -20 } : { h: [-20, 120], bend: -14 } }, { suds: .8 });
  wall(t);
  if (aha) bubble(700, 600, 420, 300, back(clamp((t - T.aha + .2) / .3), 1.4), () => {
    shape(spline([[-130, 60], [-110, 0], [-40, -30], [40, -24], [120, 10], [140, 60]]), { fill: '#3a3f4a', lw: 6 });
    push(); translate(60, -90); rotate(2.2); shape(rr(-30, -40, 60, 80, 10), { fill: '#1d2a6a', lw: 5 }); shape(rr(-14, -58, 28, 20, 4), { fill: '#1d1a24', lw: 4 }); pop();
    for (let k = 0; k < 3; k++) dot(30 - k * 6, -40 + k * 22 + (q(t) * 60) % 20, 8, '#1d2a6a');
  });
  if (aha && t > T.aha + .5) tag('মেঘে কালি?!', 640, 300, { bg: '#ffd65a', fg: INK, size: 48 });
};
SH.enter = t => {   // Bithi walks in from the right behind the wall, stops between them, points up at the dark cloud: "মামা, মেঘে কালি নেই!"
  const tq = q(t), a = T.shots[3][0], u = seg(t, a, a + .9), pt = tq > a + 1.0, [p0, p1] = restPole(t);
  cam(640, 1040, 1.25);
  ghat(t);
  poleMama(t, p0, p1, { look: [.9, -.1], brow: .5, mouth: { o: 0, w: .8, sm: -.1 } }, { suds: .8 });
  const bx = lerp(1320, BIX, eo(u)), wk = walk(tq, u > 0 && u < 1);
  bithi(Bi(t, { x: bx, face: -1, look: pt ? [.7, -.7] : [.8, -.1], brow: .4, legL: wk[0], legR: wk[1], armR: pt ? { h: [100, -100], bend: 10 } : { h: [20, 130], bend: 12 } }));
  boltu(Bo(t, { face: -1, look: [.9, -.3], brow: .5, mouth: { o: 0, w: .8, sm: .2 } }));
  wall(t);
  hanky(t);
  if (t > T.noink) tag('মেঘে কালি নেই!', 560, 250, { bg: '#ffffff', fg: INK, size: 50 });
};
function foldLayers(t) { const k = Math.floor(clamp((t - T.fold) / .45, 0, 3.99)); return t < T.fold ? 1 : [2, 4, 8, 8][k]; }
SH.demo = t => {   // at the slab: Bithi clicks on the torch standing behind a white handkerchief: one layer glows bright white;
                   // then she folds it again and again (1 → 2 → 4 → 8 layers): the same white cloth now looks grey from the front
  const tq = q(t), on = t >= T.torch, litU = clamp((t - T.torch) / .3), L8 = foldLayers(t), folding = t > T.fold - .3 && t < T.fold + 1.6;
  cam(640, 1150, 1.4);
  ghat(t);
  const [p0, p1] = restPole(t);
  poleMama(t, p0, p1, { look: [.9, .3], brow: on ? 1 : .5, eyeS: L8 >= 8 ? 1.2 : 1, mouth: L8 >= 8 ? { o: .45, w: .6, sm: 0 } : { o: 0, w: .8, sm: 0 } }, { suds: .8 });
  const H = hanky(t, { layers: L8, lit: on ? litU : 0 });
  const toSwitch = t > T.torch - .5 && t < T.torch + .35;
  const hx = folding ? CLX + H.w / 2 - 10 : CLX + 68, hy = folding ? H.top + 6 : CT - 70;
  const useArm = toSwitch || folding;
  bithi(Bi(t, { face: -1, look: [.8, .5], brow: .4, armR: useArm ? { h: reach(BITHI, BIX, -1, hx, hy), bend: 8 } : { h: [12, 140], bend: 12 } }));
  const b2 = t > LN.b2.t0 - .3;
  boltu(Bo(t, { face: -1, lean: b2 ? .08 : 0, look: [.9, .3], eyeS: b2 ? 1.25 : 1, pupil: b2 ? 2.8 : undefined, brow: b2 ? 1.1 : .4, mouth: b2 ? { ...talk('boltu', t), sm: .5 } : { o: 0, w: .8, sm: .2 } }));
  wall(t);
  hanky(t, { layers: L8, lit: on ? litU : 0 });   // redrawn over the wall top so the stand stays in front of the cast
  if (on && t < T.fold) tag('১ ভাঁজ: ঝকঝকে সাদা', 600, 330, { bg: '#ffffff', fg: INK, size: 44 });
  if (t >= T.fold) tag(`${['', '১', '২', '', '৪', '', '', '', '৮'][L8]} ভাঁজ`, 600, 330, { bg: '#ffffff', fg: INK, size: 44 });
  if (t > LN.b2.t0 + 1.0) tag('একই কাপড়, এখন ধূসর!', 600, 450, { bg: '#5d6470', fg: '#fff', size: 44 });
};
// —— board: a cloud is countless tiny water droplets; each scatters every colour about equally → a thin cloud is white ——
SH.board = t => {
  const a = T.shots[5][0], z = back(clamp((t - a) / .4), 1.2);
  cam(540, 960, lerp(.85, 1, z)); bands(['#101a3a', '#0e1834', '#0c152e'], -200, 2200); reset(); cam(540, 960, lerp(.85, 1, z));
  // the cloud with a magnifier on it
  puff(300, 420, 1.4, '#ffffff');
  const mz = ss(clamp((t - T.drops + .2) / .5));
  if (mz > 0) {
    stroke([[380, 450], [580, 560]], 14, { line: '#c9954f' });
    shape(ell(720, 600, 190 * mz, 190 * mz, 50), { fill: '#e8f4ff', lw: 10, shade: () => { for (let k = 0; k < 18; k++) shape(ell(720 + (hash(k * 2.1) - .5) * 300, 600 + (hash(k * 3.7) - .5) * 300, 18, 18, 12), { fill: '#7fc4ff', lw: 4 }); } });
    if (t > T.drops + .4 && t < T.allc) tag('পানির অসংখ্য ছোট্ট ফোঁটা', 540, 230, { bg: '#2b67c9', fg: '#fff', size: 44 });
  }
  if (t > T.allc) {   // one droplet scatters all colours in every direction
    const u = ss(clamp((t - T.allc) / .6)), C = ['#e2453a', '#f08a24', '#f5d01c', '#2f9b55', '#2b67c9', '#7a4ab0'];
    arrow(200, 1020, 480, 1020, '#ffffff', 16);
    shape(ell(540, 1020, 40, 40, 20), { fill: '#7fc4ff', lw: 5 });
    for (let k = 0; k < 12; k++) { const an = k / 12 * TAU; arrow(540 + Math.cos(an) * 50, 1020 + Math.sin(an) * 50, 540 + Math.cos(an) * (60 + 150 * u), 1020 + Math.sin(an) * (60 + 150 * u), C[k % 6], 9); }
    if (t < T.thin) tag('সব রঙের আলো সমানভাবে ছড়ায়', 540, 230, { bg: '#ffd65a', fg: INK, size: 42 });
  }
  if (t > T.thin) tag('সব রং মিলে = সাদা মেঘ', 540, 230, { bg: '#ffffff', fg: INK, size: 46 });
};
// —— the real rain cloud over the ghat: very thick; most light goes back out of its top, little reaches the base → grey-dark from below ——
SH.sky = t => {
  const tq = q(t), [cx, cy] = CLOUD(t), bk = ss(clamp((t - T.grey) / .8));
  cam(540, 820, 1.0);
  ghat(t, { line: false });
  rainCloud(cx, cy, 1.15, .55 + .4 * bk);                                // drawn bigger over the setting's cloud
  shape(ell(980, -40, 110, 110, 30), { fill: '#ffd65a', lw: 7 });       // the sun above, off to the right
  const ub = ss(clamp((t - T.back) / .6));
  for (let k = 0; k < 5; k++) {                                          // sunlight coming down onto the top
    const x = cx - 220 + k * 110; arrow(x + 120, -80, x + 40, cy - 170, '#fff6c2', 14);
    if (ub > 0) arrow(x + 40, cy - 170, x + 40 - 60 + k * 30, cy - 170 - 260 * ub, '#fff6c2', 11);   // scattered back up
  }
  if (t > T.little) { g.globalAlpha = .45; arrow(cx + 20, cy + 170, cx + 60, cy + 470, '#fff6c2', 8); g.globalAlpha = 1; }
  boltu(Bo(t, { face: -1, x: 900, look: [-.6, -.9], brow: .8, mouth: { o: .2, w: .7, sm: 0 } }));
  bithi(Bi(t, { face: -1, x: 700, look: [-.7, -.8], armR: { h: [90, -110], bend: 10 } }));
  wall(t);
  if (t < T.back) tag('বৃষ্টির মেঘ: অনেক পুরু', 540, 1640 - 1000 + 300, { bg: '#5d6470', fg: '#fff', size: 46 });
  else if (t < T.grey) tag(t < T.little ? 'আলো ওপরেই ফিরে যায়' : 'নিচে আসে খুব কম আলো', 540, 940, { bg: '#ffd65a', fg: INK, size: 46 });
  else tag('তাই নিচ থেকে ধূসর-কালো', 540, 940, { bg: '#3a3f4a', fg: '#fff', size: 48 });
};
SH.deadpan = t => {   // wide three-shot: Mama, pole lowered, hopeful: "তাইলে মেঘটা আর ধোয়া লাগবো না?" — music cut, cold pause: the first raindrops fall,
                      // the laundry gets wet spots, a drop lands on Mama's bald head (he blinks up); Boltu, half-lidded: "উল্টো, মেঘই এখন তোমার কাপড় ধুয়ে দিচ্ছে, মামা।"
  const tq = q(t), wet = t > T.rain + .5, hit = t > T.rain + .9, b4 = t > LN.b4.t0 - .2, mt = talk('mama', t), [p0, p1] = restPole(t);
  cam(600, 1060, 1.15);
  ghat(t);
  poleMama(t, p0, p1, { look: hit ? [0, -1] : [.6, -.1], lid: hit ? .35 : .15, brow: hit ? -.4 : .6, blink: hit && tq < T.rain + 1.1, mouth: mt.talking ? { ...mt, sm: .5 } : (hit ? { o: .15, w: .5, sm: -.4 } : { o: 0, w: .9, sm: .5 }) }, { suds: .6 });
  if (hit && tq < T.rain + 1.4) { const u = (tq - T.rain - .9) / .5; for (let k = 0; k < 5; k++) dot(MX + Math.cos(k * 1.3 - 2.8) * 40 * u, FLOOR - 510 - Math.sin(k * 1.3) * 30 * u, 7, '#bfe6f7'); }
  bithi(Bi(t, { face: -1, look: wet ? (b4 ? [-.6, -.1] : [-.4, -.9]) : [-.7, -.1], brow: .6, mouth: { o: 0, w: .8, sm: t > LN.b4.t1 ? .6 : .1 } }));
  boltu(Bo(t, { face: -1, look: wet ? [.9, -.2] : [-.3, -.4], lid: b4 ? .45 : 0, brow: .3, mouth: b4 ? { ...talk('boltu', t), sm: 0 } : { o: 0, w: .7, sm: 0 }, armR: wet && !b4 ? { h: [50, 40], bend: 10 } : { h: [14, 104], bend: 12 } }));
  wall(t);
  rain(t);
};
SH.puzzle = t => {   // Bithi in the light rain points up at the cloud; a callout: droplets hanging in the cloud + "?" — "মেঘ আকাশ থেকে পড়ে যায় না কেন?"
  const tq = q(t), a = LN.t5.t0, turn = tq > LN.t5.t1 - 1.4;
  cam(700, 1140, 1.45);
  ghat(t);
  bithi(Bi(t, { face: -1, look: turn ? [0, 0] : [.5, -.7], brow: .5, armR: turn ? { h: [12, 140], bend: 12 } : { h: [90, -110], bend: 10 } }));
  wall(t);
  rain(t, .5);
  if (t > a + .1) tag('ধাঁধা!', 540, 110, { bg: '#ffd65a', fg: INK, size: 64 });
  if (t > a + .7) {
    const z = back(clamp((t - a - .7) / .3), 1.4); reset(); push(); translate(540, 400); scale(Math.max(.01, z) * .85);
    shape(rr(-420, -210, 840, 420, 40), { fill: '#f4f1ea', lw: 7 });
    fillOnly(rr(-400, -190, 800, 380, 30), '#a5d6f2');
    puff(0, -40, 1.6, '#ffffff');
    for (let k = 0; k < 7; k++) shape(ell(-150 + k * 50, -40 + (k % 2) * 30, 12, 12, 10), { fill: '#7fc4ff', lw: 3 });
    if (t > T.fall) { arrow(0, 70, 0, 170, '#e2453a', 14); text('?', 90, 130, { font: '800 110px "Baloo"', fill: '#e2453a' }); }
    pop();
    if (t > T.fall) tag('মেঘ পড়ে না কেন?', 540, 640, { bg: '#e8d9b8', fg: INK, size: 48 });
  }
};
SH.end = t => {
  cam(540, 960, 1);
  bands(['#8ec9ee', '#a5d6f2', '#bfe2f5', '#d6edf7'], -100, 2100);
  reset(); puff(250, 700, 1.2); puff(820, 620, .9);
  shape(rect(-100, 1560, 1300, 600), { fill: '#7fae5a', lw: 7 });
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = '800 120px "Baloo"'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const kk = Math.floor(t * 12) % 3, jx = [0, 1.5, -1][kk], jy = [0, -1, 1.5][kk];
  const pu = back(clamp((t - T.VEND - .1) / .35), 1.6);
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
  frame(t); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#8ec9ee'; g.fillRect(0, 0, W, H);
  if (THUMB) {   // thumbnail cutouts on a flat key colour
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#ff00ff'; g.fillRect(0, 0, W, H); reset(); translate(540, 1700); scale(2.6); translate(-540, -1500);
    const amazed = { look: [.3, -.2], eyeS: 1.3, pupil: 2.8, brow: 1.3, mouth: { o: 1, w: 1.15, sm: .3 }, armL: { h: [-70, -130], bend: -20 }, armR: { h: [70, -130], bend: 20 }, blink: false };
    if (THUMB === 'bithi') bithi(Bi(0, { x: 540, ...amazed }));
    if (THUMB === 'cloud') { reset(); translate(540, 900); scale(1.3); translate(-330, -400); rainCloud(330, 400, 1, .8); pole([280, 1700], [370, 560], { suds: 1 }); splat(370, 520, .35); }
    lastSub = null; return;
  }
  const s = T.shots.find(s => t >= s[0] && t < s[1]) || T.shots[T.shots.length - 1];
  SH[s[2]](t);
  lastSub = (s[2] === 'end') ? null : subtitle(t);
};
window.TEXTS = t => { window.render(t); return lastSub ? [{ id: lastSub.text, text: lastSub.text, x0: 60, y0: lastSub.y0, x1: 1020, y1: lastSub.y1 }] : []; };
window.EV = [];
await document.fonts.load('800 54px "Baloo"', 'সাইন্টিফিক বিথী মেঘ ধুচ্ছেন কালি নেই বৃষ্টি পরিষ্কার ভাঁজ ঝকঝকে সাদা একই কাপড় ধূসর পানির অসংখ্য ছোট্ট ফোঁটা সব রঙের আলো সমানভাবে ছড়ায় পুরু ওপরেই ফিরে যায় নিচে খুব কম কালো ধাঁধা পড়ে না কেন ১ ২ ৪ ৮');
await document.fonts.ready;
window.READY = true;
