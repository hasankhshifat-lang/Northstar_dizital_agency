// Scientific Bithi Short 24 × Sci-Fi Sitcom Toon (9:16): "সূর্যাস্তে আকাশ লাল হয় কেন?" — at sunrise/sunset sunlight crosses a much longer path of air,
// the blue is scattered out on the way and mostly red-orange reaches the eye (demonstrated with a torch shining along a long bottle of water with a little milk).
// No scientist. Setting: a jhalmuri cart on Cox's Bazar beach at sunset (the sun sinking into the Bay of Bengal, a striped umbrella, a seagull).
import { clamp, lerp, seg, ss, eo, ei, back, hash, TAU } from '/core/lib.js';
import { W, H, INK, init, frame, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, rr, rect, spline, dot, text, reset, bands, noodle, tx, zoom } from './toon.js';
import { mama, bithi, boltu, eye, hand, mouth, PAL, MAMA, BOLTU, BITHI } from './chars.js';
const reachB = (D, x, face, wx, wy, s = 1, y = FLOOR) => { const sx = x - face * D.shW * s, sy = y - D.shY * s; return [(wx - sx) * face / s, (wy - sy) / s]; };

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
const FLOOR = 1500;                                    // the cast stand behind the jhalmuri cart; its front hides their legs
const CT = 1372;                                       // cart top
const BX0 = 470, BX1 = 790;                            // the long clear bottle lying on the cart (torch end left, cap end right)
const TX = 400;                                        // the torch, lens facing right into the bottle's base
const CARD = 860;                                      // a white paper card standing beyond the cap end (catches the light that gets through)
const MX = 260, BIX = 760, BOX = 980;
const HOR = 880;
const AXIS = 630;                                      // the bottle set-up is drawn mirrored about this x: torch at x≈860 (right), card at x≈400 (left)                                       // the sea horizon

// the sun's height over the sea: a slow sink through the film, then it slips under the horizon in the cold pause
const sunY = t => t < T.sink ? lerp(700, 790, clamp(t / T.sink)) : lerp(790, 980, ss(clamp((t - T.sink) / 1.3)));
const dark = t => ss(clamp((t - T.sink) / 1.6));      // 0 = sunset, 1 = dusk

// —— Cox's Bazar beach at sunset: orange sky, the sun low over the Bay of Bengal, a striped beach umbrella, a lone seagull ——
const mix = (a, b, u) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], u)).toString(16).padStart(2, '0')).join(''); };
function beach(t) {
  const d = dark(t);
  const SKY = ['#5b3f8c', '#a8517a', '#e2704a', '#f39a3e', '#f7c25a'], DUSK = ['#1d1b46', '#2e2858', '#4a3466', '#6b3f62', '#8a4a58'];
  bands(SKY.map((c, i) => mix(c, DUSK[i], d)), -1400, HOR + 5);
  for (const [cx, cy, s] of [[160, 430, 1], [880, 300, .8]]) {                                     // two thin clouds lit orange from below
    const x = cx + Math.sin(q(t) * .2 + cy) * 10;
    shape(spline([[x - 130 * s, cy + 10 * s], [x - 60 * s, cy - 24 * s], [x + 40 * s, cy - 26 * s], [x + 130 * s, cy + 6 * s], [x + 40 * s, cy + 22 * s], [x - 60 * s, cy + 22 * s]]), { fill: mix('#ffb36b', '#6b4a72', d), lw: 6, shade: () => fillOnly(ell(x, cy + 16 * s, 110 * s, 8 * s, 16), mix('#f08a24', '#4a3466', d), { boil: .2 }) });
  }
  const sy = sunY(t);
  if (sy < HOR + 75) shape(ell(540, sy, 75, 75, 40), { fill: '#f25a2c', lw: 7, shade: () => fillOnly(ell(560, sy - 14, 46, 46, 24), '#ff8a3c', { boil: .2 }) });
  // a seagull gliding (a slow drift, no flapping cycle)
  const gx = 980 - ((q(t) * 14) % 1300), gy = 520 + Math.sin(q(t) * .8) * 10;
  stroke(spline([[gx - 30, gy], [gx - 14, gy - 12], [gx, gy], [gx + 14, gy - 12], [gx + 30, gy]], false), 5);
  // the sea (drawn over the sun so it sinks into it) with the sun's road of light
  bands([mix('#c8613f', '#2c2a55', d), mix('#a8534a', '#25234a', d), mix('#8a4a58', '#1f1d40', d)], HOR, 1080);
  if (sy < HOR + 60) for (let k = 0; k < 6; k++) { const yy = HOR + 18 + k * 30, ww = 60 - k * 4 + Math.sin(q(t) * 2 + k) * 10; stroke([[540 - ww, yy], [540 + ww, yy]], 6, { line: '#ffb36b' }); }
  for (let k = 0; k < 4; k++) { const wx = 540 + ((k * 300 + q(t) * 40) % 1400) - 700; stroke(spline([[wx - 120, 1060], [wx, 1048], [wx + 120, 1060]], false), 5, { line: '#f4f1ea' }); }   // surf lines
  shape(rect(-1500, 1070, 4200, 330), { fill: mix('#e8c48a', '#7a6a7a', d * .7), lw: 6, shade: () => fillOnly(rect(-1500, 1070, 4200, 20), mix('#d8b07a', '#6a5a6a', d * .7), { boil: .2 }) });
  // a red-yellow striped beach umbrella top left, stuck in the sand
  stroke([[-60, 1240], [40, 760]], 9, { line: '#6e4520' });
  for (let k = 0; k < 6; k++) { const a0 = Math.PI + k * Math.PI / 6, a1 = a0 + Math.PI / 6; shape([[40, 760]].concat(arc(40, 760, 260, 110, a0, a1, 8)), { fill: k % 2 ? '#f5d01c' : '#e2453a', lw: 5 }); }
}
// the jhalmuri cart: wooden top + red front (drawn after the characters, hides their legs)
function cart(t) {
  shape(rect(-1500, CT, 4200, 40), { fill: '#d9a862', lw: 7, shade: () => fillOnly(rect(-1500, CT, 4200, 10), '#e8c088', { boil: .2 }) });
  shape(rect(-1500, CT + 40, 4200, 700), { fill: '#c8352c', lw: 7, shade: () => { for (let x = -1400; x < 2700; x += 160) stroke([[x, CT + 60], [x, CT + 700]], 4, { line: '#9e2a23' }); } });
  // the muri tin + a cone of jhalmuri on the left of the cart
  shape([[60, CT], [60, CT - 120], [180, CT - 120], [180, CT]], { fill: '#c9ced4', lw: 6, shade: () => fillOnly(rect(60, CT - 120, 120, 14), '#f4e2b0') });
  shape([[1130, CT - 6], [1200, CT - 120], [1260, CT - 6]], { fill: '#f4f1ea', lw: 5, shade: () => fillOnly(ell(1200, CT - 112, 34, 10, 12), '#e8c48a') });
}
// Mama's palm-leaf hand fan (তালপাখা), held in his fist at hp, swinging angle a
function palmFan(hp, a) {
  push(); translate(hp[0], hp[1]); rotate(a);
  stroke([[0, 0], [0, -70]], 10, { line: '#a07d2c' });
  shape(ell(0, -150, 80, 95, 30), { fill: '#e8c070', lw: 6, shade: () => { for (let k = -3; k <= 3; k++) stroke([[0, -64], [k * 26, -236]], 3, { line: '#b88a3a' }); } });
  pop();
}
const muri = (x, y, u) => { for (let k = 0; k < 12; k++) { const a = -2.2 + k * .2, r = 40 + 300 * u; shape(ell(x + Math.cos(a) * r + k * 4, y + Math.sin(a) * r + 420 * u * u, 13, 9, 10), { fill: '#f4e2b0', lw: 4 }); } };
// the long clear bottle lying on the cart; cloud 0..1 = milk mixed in; on 0..1 = torch lit
function bottle(t, o = {}) { push(); translate(2 * AXIS, 0); scale(-1, 1); bottleR(t, o); pop(); }   // mirrored: torch on the right (Bithi's side), cap + card on the left
function bottleR(t, { cloud = 1, on = 0, card = true } = {}) {
  const y = CT - 70, h = 54;
  // water: near the torch the side glow is bluish, toward the far end it turns yellow-orange (the blue has been scattered out on the way)
  const n = 10;
  for (let k = 0; k < n; k++) {
    const u = k / (n - 1), x0 = lerp(BX0 + 6, BX1 - 60, k / n), x1 = lerp(BX0 + 6, BX1 - 60, (k + 1) / n) + 1;
    const base = cloud > 0 ? mix('#cfe6f2', '#eef3f6', cloud) : '#bfe6f7';
    const lit = u < .45 ? mix('#8fb6ff', '#d8e6ff', u / .45) : u < .75 ? mix('#d8e6ff', '#ffd27a', (u - .45) / .3) : mix('#ffd27a', '#ff9a3c', (u - .75) / .25);
    fillOnly(rect(x0, y - h + 6, x1 - x0, 2 * h - 12), on > 0 ? mix(base, lit, on) : base);
  }
  shape(spline([[BX0, y - h], [BX1 - 70, y - h], [BX1 - 30, y - 26], [BX1, y - 24], [BX1, y + 24], [BX1 - 30, y + 26], [BX1 - 70, y + h], [BX0, y + h]]), { line: INK, lw: 6 });
  shape(rr(BX1, y - 26, 26, 52, 6), { fill: '#2b67c9', lw: 5 });                             // the blue cap
  stroke([[BX0 + 20, y - h + 14], [BX1 - 90, y - h + 14]], 5, { line: '#ffffff' });
  if (card) {   // a white card standing beyond the cap: an orange spot when the light that got through lands on it
    shape(rect(CARD, CT - 170, 16, 170), { fill: '#f4f1ea', lw: 5 });
    shape(rr(CARD - 30, CT - 170, 76, 170, 6), { fill: '#f4f1ea', lw: 5 });
    if (on > 0) { g.globalAlpha = on; fillOnly(ell(CARD + 8, y, 22, 26, 16), '#ff8a2c'); g.globalAlpha = 1; }
  }
}
function torch(on = false) { push(); translate(2 * AXIS, 0); scale(-1, 1); torchR(on); pop(); }
function torchR(on = false) {   // a black torch lying on the cart, lens facing into the bottle's base
  const y = CT - 70;
  shape(rr(TX - 70, y - 22, 110, 44, 12), { fill: '#1d1a24', lw: 5, shade: () => fillOnly(rr(TX - 30, y - 18, 20, 10, 4), on ? '#ffd65a' : '#e2453a') });
  shape(ell(TX + 42, y, 10, 26, 12), { fill: on ? '#fff6c2' : '#c9ced4', lw: 4 });
}
function bubble(x, y, w, h, z, draw) {   // thought bubble with a little trail, screen space
  reset(); push(); translate(x, y); scale(Math.max(.01, z));
  for (const [dx, dy, r] of [[-w * .45, h * .62, 18], [-w * .55, h * .8, 11]]) shape(ell(dx, dy, r, r, 12), { fill: '#f4f1ea', lw: 5 });
  shape(ell(0, 0, w / 2, h / 2, 40), { fill: '#f4f1ea', lw: 7 });
  draw(); pop();
}

// —— poses ——
function M(t, o = {}) { const m = talk('mama', t); return { x: 260, y: FLOOR, s: 1, t, look: [.5, .2], mouth: { o: m.o, w: m.w, sm: .25 }, headTilt: m.talking ? (m.o - .3) * .06 : Math.sin(q(t) * 1.6) * .02, sq: 1 + .008 * Math.sin(q(t) * 2.3), blink: blinks(t, 1), ...o }; }
function Bo(t, o = {}) { const m = talk('boltu', t); return { x: 960, y: FLOOR, s: 1, t, look: [-.5, .2], mouth: { o: m.o * 1.15, w: m.w, sm: .1 }, headTilt: m.talking ? (m.o - .3) * .08 : 0, sq: 1 + .012 * Math.sin(q(t) * 3.1), blink: blinks(t, 2), armL: { h: [-14, 104], bend: -12 }, armR: { h: [14, 104], bend: 12 }, ...o }; }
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
}// —— shots ——
const SH = {};
const fanSwing = (t, speed = 9, amp = .55) => -.35 + Math.sin(q(t) * speed) * amp;
function fanMama(t, o = {}, { speed = 9, amp = .55, hp = null } = {}) {   // Mama fanning toward the sun with the palm fan in his raised right fist
  const a = speed === 0 ? .35 : fanSwing(t, speed, amp), H0 = hp || [MX + 150, 1000 + Math.sin(q(t) * speed) * 14];
  const P = M(t, { x: MX, face: 1, armR: { h: reach(MAMA, MX, 1, H0[0], H0[1]), bend: 10, fist: true }, ...o });
  P.holdR = h => palmFan(h, a);
  return P;
}
SH.open = t => {   // HOOK: frame-1 absurd still: Mama behind a jhalmuri cart on the beach, fanning the setting sun with a palm-leaf fan;
                   // 0.30 s a big swing blows a puff of muri off the cart's tin; he talks from 0.45 s, proud
  const tq = q(t), mt = talk('mama', t);
  cam(470, 1040, 1.45);
  beach(t);
  mama(fanMama(t, { lean: .04, look: [.6, -.5], brow: .7, mouth: mt.talking ? { ...mt, sm: .5 } : { o: .05, w: 1, sm: .6 } }, { speed: t < .6 ? 0 : 9, hp: t < T.pop ? [MX + 120, 1060] : null }));
  cart(t);
  if (t >= T.pop && t < T.pop + 1.2) muri(150, CT - 130, (t - T.pop) / 1.2);
  if (t > T.pop + .6) tag('সূর্যকে বাতাস দিচ্ছেন?!', 560, 330, { bg: '#ffd65a', fg: INK, size: 50 });
};
SH.boltuQ = t => {   // two-shot: Boltu points at the sun, then turns to Mama: "সকালেও তো সূর্য লাল থাকে!" — bubble: the red sun rising over a village at dawn
  const tq = q(t), toM = tq > T.morning + .4;
  cam(640, 1060, 1.3);
  beach(t);
  mama(fanMama(t, { look: [.9, -.1], brow: .4, mouth: { o: 0, w: .9, sm: .5 } }, { speed: 6, amp: .3 }));
  boltu(Bo(t, { x: BOX, face: -1, look: toM ? [.9, -.1] : [.6, -.6], brow: .8, armR: toM ? { h: [14, 104], bend: 12 } : { h: [60, -100], bend: 14 } }));
  cart(t);
  if (t > T.morning - .2) bubble(800, 560, 380, 270, back(clamp((t - T.morning + .2) / .3), 1.4), () => {
    fillOnly(ell(0, 0, 170, 115, 30), '#f7c25a');
    shape(ell(0, 30, 50, 50, 20), { fill: '#f25a2c', lw: 5 });
    fillOnly(rect(-170, 40, 340, 80), '#5aa34a'); stroke([[-150, 40], [150, 40]], 5);
    shape([[-120, 40], [-120, 0], [-90, -20], [-60, 0], [-60, 40]], { fill: '#c9b48a', lw: 4 });   // a village hut
    text('সকাল', 80, -60, { font: '800 44px "Baloo"', fill: INK });
    text('?', 140, 10, { font: '800 80px "Baloo"', fill: '#e2453a' });
  });
};
SH.eyes = t => {   // close on Mama: he stops fanning, eyes up ("উমম…"), then a finger up: "ঘুম থেইকা উঠলে চোখ লাল হয় না?" — bubble: a sleepy sun with red eyes yawning
  const tq = q(t), aha = t >= T.aha - .25, mt = talk('mama', t);
  cam(330, 1040, 1.9);
  beach(t);
  const P = fanMama(t, { look: aha ? [.5, -.3] : [-.3, -.9], brow: aha ? 1.1 : -.3, headTilt: aha ? 0 : -.06, mouth: mt.talking ? { ...mt, sm: aha ? .6 : 0 } : { o: 0, w: .7, sm: -.1 },
    armL: aha ? { h: [-60, -170], bend: -20 } : { h: [-20, 120], bend: -14 } }, { speed: 0, amp: 0, hp: [MX + 230, 1300] });
  mama(P);
  cart(t);
  if (aha) bubble(720, 580, 420, 300, back(clamp((t - T.aha + .25) / .3), 1.4), () => {
    shape(ell(0, 0, 110, 110, 30), { fill: '#f25a2c', lw: 6 });
    for (const ex of [-40, 40]) { shape(ell(ex, -20, 30, 18, 16), { fill: '#ffffff', lw: 4 }); stroke([[ex - 22, -22], [ex - 8, -18]], 3, { line: '#e2453a' }); stroke([[ex + 22, -24], [ex + 8, -18]], 3, { line: '#e2453a' }); fillOnly(rect(ex - 32, -40, 64, 18), '#f25a2c'); stroke([[ex - 30, -22], [ex + 30, -22]], 5); }
    shape(ell(0, 45, 26, 30, 16), { fill: '#6b2a2a', lw: 5 });                       // yawn
    text('Z', 120, -90, { font: '800 60px "Baloo"', fill: INK });
  });
  if (aha && t > T.aha + .5) tag('ঘুমে লাল চোখ?!', 700, 320, { bg: '#ffd65a', fg: INK, size: 44 });
};
SH.enter = t => {   // Bithi walks in from the right behind the cart, stops between them, points at the sun: "সূর্যের রং বদলায় না, বদলায় আলোর পথ!"
  const tq = q(t), a = T.shots[3][0], u = seg(t, a, a + 1.0), pt = tq > a + 1.1;
  cam(640, 1060, 1.3);
  beach(t);
  mama(fanMama(t, { look: [.9, -.1], brow: .5, mouth: { o: 0, w: .8, sm: -.1 } }, { speed: 0, amp: 0, hp: [MX + 230, 1300] }));
  const bx = lerp(1320, BIX, eo(u)), wk = walk(tq, u > 0 && u < 1);
  bithi(Bi(t, { x: bx, face: -1, look: pt ? [.6, -.6] : [.8, -.1], brow: .4, legL: wk[0], legR: wk[1], armR: pt ? { h: [80, -110], bend: 10 } : { h: [20, 130], bend: 12 } }));
  boltu(Bo(t, { x: BOX, face: -1, look: [.9, -.3], brow: .5, mouth: { o: 0, w: .8, sm: .2 } }));
  cart(t);
  bottle(t, { cloud: 0 }); torch(false);
  if (t > T.path) tag('রং নয়, বদলায় আলোর পথ', 560, 330, { bg: '#ffffff', fg: INK, size: 46 });
};
SH.demo = t => {   // at the cart: Bithi rests her hand on the long bottle and rocks it so the milk clouds the water, then clicks the torch at its base:
                   // from the side the water near the torch glows bluish, toward the far end yellow-orange, and the light that gets through makes an orange spot on the card
  const tq = q(t), cloudU = clamp((t - T.milk + .2) / .8), on = t >= T.torch, onU = clamp((t - T.torch) / .4);
  const rock = t > T.milk - .2 && t < T.milk + .8 ? Math.sin((t - T.milk) * 18) * 4 : 0, toTorch = t > T.torch - .45, done = t > T.torch + .4;
  cam(610, 1180, 1.45);
  beach(t);
  mama(fanMama(t, { look: [.8, .6], brow: on ? 1 : .5, eyeS: on ? 1.2 : 1, mouth: on ? { o: .45, w: .6, sm: 0 } : { o: 0, w: .8, sm: 0 } }, { speed: 0, amp: 0, hp: [MX + 230, 1300] }));
  const hx = toTorch ? 850 : 600, hy = toTorch ? CT - 92 : CT - 124 + rock;
  bithi(Bi(t, { x: BIX, face: -1, look: on ? [.6, .5] : [.7, .7], brow: .4, armR: done ? { h: [12, 140], bend: 12 } : { h: reach(BITHI, BIX, -1, hx, hy), bend: 8 } }));
  const b2 = t > LN.b2.t0 - .3;
  boltu(Bo(t, { x: BOX, face: -1, lean: b2 ? .08 : 0, look: b2 && t > T.torch + 2.6 ? [.8, .2] : [.7, .5], eyeS: b2 ? 1.25 : 1, pupil: b2 ? 2.8 : undefined, brow: b2 ? 1.1 : .4, mouth: b2 ? { ...talk('boltu', t), sm: .5 } : { o: 0, w: .8, sm: .2 } }));
  cart(t);
  push(); translate(0, rock * .5); bottle(t, { cloud: cloudU, on: on ? onU : 0 }); pop();
  if (cloudU > 0 && cloudU < 1) for (let k = 0; k < 6; k++) dot(lerp(BX0 + 40, BX1 - 80, hash(k * 3.3)), CT - 70 + Math.sin(t * 6 + k) * 22, 7, '#ffffff');
  torch(on);
  if (t > T.milk && !on) tag('পানি + একটু দুধ', 600, 440, { bg: '#ffffff', fg: INK, size: 40 });
  if (on && t > LN.b2.t0 + .4) tag('কাছে নীলচে', 800, 440, { bg: '#2b67c9', fg: '#fff', size: 42 });
  if (on && t > LN.b2.t0 + 2.2) tag('দূরে কমলা!', 330, 440, { bg: '#f08a24', fg: INK, size: 42 });
};
// —— board: noon = short path through the air; sunrise/sunset = a long path, the blue is scattered away on the way, red-orange reaches the eye ——
SH.path = t => {
  const tq = q(t), z = back(clamp((t - T.shots[5][0]) / .4), 1.2), du = ss(clamp((t - T.dusk) / 1.0));
  cam(540, 960, lerp(.85, 1, z)); bands(['#101a3a', '#0e1834', '#0c152e'], -200, 2200); reset(); cam(540, 960, lerp(.85, 1, z));
  // the Earth (big arc) with its thin air layer; the viewer stands on top
  const EC = [540, 2700], ER = 1500, AR = 1720;
  shape(ell(EC[0], EC[1], AR, AR, 120), { fill: '#3a6fb8', lw: 0 });
  g.globalAlpha = 1; shape(ell(EC[0], EC[1], ER, ER, 120), { fill: '#3f8a3a', lw: 7 });
  const EX = 540, EY = EC[1] - ER;                                   // the viewer
  shape(ell(EX, EY - 36, 34, 34, 18), { fill: PAL.skinT, lw: 5 }); stroke([[EX, EY - 2], [EX, EY - 30]], 8);
  tag('বাতাসের স্তর', 900, EY - 140, { bg: '#1b1422', fg: '#ffd65a', size: 36 });
  // sun position: overhead at noon → down at the horizon
  const ang = lerp(-Math.PI / 2, -Math.PI + .2, du), SR = 760, sx = EX + Math.cos(ang) * SR * lerp(1, .62, du), sy = EY - 36 + Math.sin(ang) * SR * lerp(1, .32, du);
  const red = ss(clamp((t - T.eyered) / .5));
  shape(ell(sx, sy, 60, 60, 24), { fill: mix('#ffd65a', '#f25a2c', Math.max(du * .3, red)), lw: 6 });
  // the beam from the sun to the viewer; where it is inside the air layer it glows
  const ex = EX - 30 * du, ey = EY - 50;
  const L = ss(clamp((t - T.long) / .6));
  arrow(sx, sy, ex, ey, du < .5 ? '#ffffff' : mix('#ffffff', '#ff8a3c', red), 18);
  if (du < .3) tag('দুপুর: অল্প পথ', 540, 230, { bg: '#ffffff', fg: INK, size: 46 });
  if (du > .7) tag('সকাল-সন্ধ্যা: অনেক লম্বা পথ', 540, 230, { bg: '#ffd65a', fg: INK, size: 44 });
  if (du < .3 && t > T.shots[5][0] + 1.2) { g.globalAlpha = .6; arrow(EX, EY - 300, ex, ey, '#fff6c2', 34); g.globalAlpha = 1; }   // noon: only a short stretch of the beam is inside the air
  if (L > 0 && du > .9) {                                                     // sunset: the whole long stretch is inside the air
    g.globalAlpha = .6 * L; arrow(sx + 60, sy, ex, ey, '#fff6c2', 34); g.globalAlpha = 1;
  }
  if (t > T.scat) {                                                           // blue scattered out of the beam all along the path
    const u = ss(clamp((t - T.scat) / .6));
    for (let k = 0; k < 6; k++) { const f = .4 + k * .1, px = lerp(sx, ex, f), py = lerp(sy, ey, f), dx = [0, .7, -.5, .4, -.8, .2][k], dy = [-1, -.6, -.8, .9, .3, -1][k]; arrow(px, py, px + dx * 120 * u, py + dy * 120 * u, '#2b67c9', 10); }
    if (u > .5 && t < T.eyered) tag('পথেই নীল ছড়িয়ে যায়', 540, 380, { bg: '#2b67c9', fg: '#fff', size: 42 });
  }
  if (t > T.eyered) tag('চোখে আসে লাল-কমলা!', 540, 380, { bg: '#f08a24', fg: INK, size: 50 });
};
SH.callback = t => {   // two-shot: Boltu snaps his fingers, a bubble shows yesterday's glass + torch glowing orange: "আগের ধাঁধায় টর্চটা কমলা দেখাচ্ছিল!" — Bithi nods: "ঠিক ধরেছ!"
  const tq = q(t), a = LN.b3.t0;
  cam(820, 1080, 1.4);
  beach(t);
  bithi(Bi(t, { x: BIX, face: -1, look: [.9, -.1], brow: t > T.right ? .9 : .5, mouth: talk('bithi', t).talking ? { ...talk('bithi', t), sm: .7 } : { o: 0, w: .9, sm: .5 }, headTilt: t > T.right ? Math.sin((tq - T.right) * 10) * .05 * (tq < T.right + .6) : 0 }));
  boltu(Bo(t, { x: BOX, face: -1, look: [.9, -.2], brow: 1, armR: tq < a + 1.2 ? { h: [50, -120], bend: 14, fist: true } : { h: [14, 104], bend: 12 }, mouth: talk('boltu', t).talking ? { ...talk('boltu', t), sm: .6 } : { o: 0, w: .8, sm: .5 } }));
  cart(t);
  bottle(t, { cloud: 1, on: 1 }); torch(true);
  if (t > a + .3) bubble(860, 560, 360, 260, back(clamp((t - a - .3) / .3), 1.4), () => {
    fillOnly(ell(0, 0, 160, 110, 30), '#e8eef4');
    shape([[-40, -60], [40, -60], [32, 50], [-32, 50]], { fill: '#9cc4ff', lw: 5 });   // yesterday's glass
    shape(rr(70, -10, 70, 34, 8), { fill: '#1d1a24', lw: 4 });
    fillOnly(ell(-100, 4, 26, 26, 14), '#f08a24'); eye(-140, 4, 16, 18, { look: [1, 0] });
    text('কাল', -40, -84, { font: '800 36px "Baloo"', fill: INK });
  });
  if (t > T.right) tag('ঠিক ধরেছ!', 700, 330, { bg: '#2f9b55', fg: '#fff', size: 60 });
};
SH.deadpan = t => {   // wide three-shot: Mama fans slower and slower ("তাইলে আমার পাখার বাতাস…"); the sun slips under the sea: music cut, cold pause;
                      // he keeps fanning the empty horizon, then stops; Boltu, half-lidded: "সূর্য তো ডুবে গেছে, মামা।"
  const tq = q(t), gone = t > T.sink + 1.0, stop = t > T.sink + 1.5, b4 = t > LN.b4.t0 - .2, mt = talk('mama', t);
  cam(600, 1040, 1.2);
  beach(t);
  mama(fanMama(t, { look: gone ? [.4, -.1] : [.6, -.4], lid: stop ? .45 : .2, brow: stop ? -.4 : .3, mouth: mt.talking ? { ...mt, sm: -.2 } : { o: 0, w: .6, sm: -.3 } }, stop ? { speed: 0, amp: 0, hp: [MX + 230, 1300] } : { speed: 5, amp: .35 }));
  bithi(Bi(t, { x: BIX, face: -1, look: gone ? (b4 ? [-.6, -.1] : [-.9, -.2]) : [-.5, -.5], brow: .6, mouth: { o: 0, w: .8, sm: t > LN.b4.t1 ? .5 : 0 } }));
  boltu(Bo(t, { x: BOX, face: -1, look: gone ? [.9, -.2] : [-.3, -.5], lid: b4 ? .4 : 0, brow: .3, mouth: b4 ? { ...talk('boltu', t), sm: 0 } : { o: 0, w: .7, sm: 0 } }));
  cart(t);
};
SH.puzzle = t => {   // Bithi at the cart at dusk; a callout: a white cloud at noon vs the same cloud orange at sunset, with a "?"
  const tq = q(t), a = LN.t5.t0, turn = tq > LN.t5.t1 - 1.4;
  cam(700, 1160, 1.5);
  beach(t);
  bithi(Bi(t, { x: BIX, face: -1, look: turn ? [0, 0] : [.5, -.6], brow: .5, armR: turn ? { h: [12, 140], bend: 12 } : { h: [80, -110], bend: 10 } }));
  cart(t);
  bottle(t, { cloud: 1, on: 1 }); torch(true);
  if (t > a + .1) tag('ধাঁধা!', 540, 110, { bg: '#ffd65a', fg: INK, size: 64 });
  if (t > a + .8) {
    const z = back(clamp((t - a - .8) / .3), 1.4); reset(); push(); translate(540, 380); scale(Math.max(.01, z) * .85);
    shape(rr(-420, -200, 840, 400, 40), { fill: '#f4f1ea', lw: 7 });
    const cl = (x, col) => shape(spline([[x - 130, 30], [x - 100, -30], [x - 30, -60], [x + 50, -50], [x + 130, 10], [x + 60, 50], [x - 60, 50]]), { fill: col, lw: 6 });
    fillOnly(rr(-400, -180, 380, 360, 30), '#8ed0f6'); cl(-210, '#ffffff');
    fillOnly(rr(20, -180, 380, 360, 30), '#e2704a'); cl(210, t > T.orange ? '#ffb36b' : '#ffffff');
    text('দুপুর', -210, 130, { font: '800 44px "Baloo"', fill: INK }); text('সূর্যাস্ত', 210, 130, { font: '800 44px "Baloo"', fill: INK });
    text('?', 380, -150, { font: '800 100px "Baloo"', fill: '#e2453a' });
    pop();
    if (t > T.orange) tag('সাদা মেঘ কমলা কেন?', 540, 600, { bg: '#e8d9b8', fg: INK, size: 46 });
  }
};
SH.end = t => {
  cam(540, 960, 1);
  bands(['#5b3f8c', '#a8517a', '#e2704a', '#f39a3e'], -100, 2100);
  reset(); shape(rect(-100, 1560, 1300, 600), { fill: '#e8c48a', lw: 7 });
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
    if (THUMB === 'bottle') { reset(); translate(540, 1100); scale(1.6); translate(-AXIS, -(CT - 70)); bottle(0, { cloud: 1, on: 1 }); torch(true); }
    lastSub = null; return;
  }
  const s = T.shots.find(s => t >= s[0] && t < s[1]) || T.shots[T.shots.length - 1];
  SH[s[2]](t);
  lastSub = (s[2] === 'end') ? null : subtitle(t);
};
window.TEXTS = t => { window.render(t); return lastSub ? [{ id: lastSub.text, text: lastSub.text, x0: 60, y0: lastSub.y0, x1: 1020, y1: lastSub.y1 }] : []; };
window.EV = [];
await document.fonts.load('800 54px "Baloo"', 'সাইন্টিফিক বিথী সূর্যাস্ত লাল কমলা নীলচে পানি দুধ বাতাসের স্তর পথ দুপুর সকাল সন্ধ্যা ধাঁধা মেঘ ঘুমে চোখ কাল');
await document.fonts.ready;
window.READY = true;
