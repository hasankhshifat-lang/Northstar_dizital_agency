// Scientific Bithi Short 23 × Sci-Fi Sitcom Toon (9:16): "আকাশ নীল কেন?" — white sunlight holds all colours; air molecules scatter blue light
// far more than red, and that scattered blue reaches our eyes from every part of the sky (demonstrated with a drop of milk in water lit from the side by a torch).
// No scientist. Setting: the upper deck canteen of a river launch at midday (open sky, railing, lifebuoy, the far bank, a sail boat).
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
const FLOOR = 1500;                                    // the cast stand behind the launch canteen counter; its front hides their legs
const CT = 1372;                                       // counter top
const GX = 560;                                        // the water glass for the demonstration
const TX = 700;                                        // the torch lying on the counter, pointing left at the glass
const BKX = 470;                                       // Mama's blue paint bucket
const MX = 260, BIX = 760, BOX = 980;

// —— upper deck of a river launch at midday (Sadarghat–Barishal route): open sky, railing, lifebuoy, the far bank, a sail boat ——
function deck(t) {
  bands(['#4fa8ea', '#5cb2ee', '#6bbcf1', '#7cc6f4', '#8ed0f6'], -1400, 905);              // the real sky: clear and blue
  for (const [cx, cy, s] of [[120, 380, 1], [900, 260, .8]]) {                              // two slow clouds
    const x = cx + Math.sin(q(t) * .2 + cy) * 12;
    shape(spline([[x - 120 * s, cy + 20 * s], [x - 90 * s, cy - 30 * s], [x - 20 * s, cy - 50 * s], [x + 50 * s, cy - 40 * s], [x + 120 * s, cy + 10 * s], [x + 60 * s, cy + 36 * s], [x - 60 * s, cy + 36 * s]]), { fill: '#ffffff', lw: 6, shade: () => fillOnly(ell(x + 10 * s, cy + 24 * s, 90 * s, 12 * s, 16), '#dbe9f3', { boil: .2 }) });
  }
  // far bank: green line with palms and a tin-roof hut
  shape(rect(-1500, 880, 4200, 30), { fill: '#5aa34a', lw: 6 });
  for (const x of [-120, 60, 640, 1180]) { stroke([[x, 882], [x + 6, 820]], 5, { line: '#6e4520' }); shape(ell(x + 6, 815, 30, 12, 12), { fill: '#3f8a3a', lw: 4 }); }
  shape([[300, 882], [300, 850], [360, 836], [420, 850], [420, 882]], { fill: '#c9ced4', lw: 4 });
  // river
  bands(['#7aa392', '#729b89', '#6a9380'], 910, 1080);
  const bx = 820 - ((q(t) * 6) % 900);                                                       // a small sail boat drifting
  shape([[bx - 50, 940], [bx + 50, 940], [bx + 34, 956], [bx - 34, 956]], { fill: '#8a5a2b', lw: 4 });
  shape([[bx, 938], [bx, 880], [bx + 36, 936]], { fill: '#f4f1ea', lw: 4 });
  for (let k = 0; k < 6; k++) { const wx = ((k * 230 + q(t) * 20) % 1600) - 200; stroke([[wx, 1000 + k % 3 * 22], [wx + 40, 1000 + k % 3 * 22]], 3, { line: '#a9c9bb' }); }
  // deck railing (white posts, green rails) + a lifebuoy
  stroke([[-1500, 960], [2700, 960]], 12, { line: '#2f9b55' }); stroke([[-1500, 1020], [2700, 1020]], 8, { line: '#2f9b55' });
  for (let x = -1400; x < 2700; x += 120) shape(rect(x, 950, 14, 140), { fill: '#f4f1ea', lw: 4 });
  shape(ell(110, 1010, 56, 56, 24), { fill: '#e2453a', lw: 6, shade: () => { for (const a of [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2]) fillOnly(arc(110, 1010, 56, 56, a + .25, a + .75, 6).concat(arc(110, 1010, 30, 30, a + .75, a + .25, 6)), '#ffffff'); } });
  shape(ell(110, 1010, 30, 30, 20), { fill: '#7aa392', lw: 5 });
  // deck floor behind the counter + the canteen awning (red-white) top right
  shape(rect(-1500, 1090, 4200, 300), { fill: '#c9b48a', lw: 6 });
  for (let k = 0; k < 9; k++) { const x0 = 620 + k * 80; shape([[x0, 470], [x0 + 80, 470], [x0 + 80, 520], [x0 + 40, 545], [x0, 520]], { fill: k % 2 ? '#ffffff' : '#e2453a', lw: 5 }); }
  stroke([[620, 470], [1400, 470]], 8);
}
// the canteen counter: top strip + green front (drawn after the characters, hides their legs)
function counter(t) {
  shape(rect(-1500, CT, 4200, 40), { fill: '#d9a862', lw: 7, shade: () => fillOnly(rect(-1500, CT, 4200, 10), '#e8c088', { boil: .2 }) });
  shape(rect(-1500, CT + 40, 4200, 700), { fill: '#2f8a55', lw: 7, shade: () => { for (let x = -1400; x < 2700; x += 160) stroke([[x, CT + 60], [x, CT + 700]], 4, { line: '#226b41' }); } });
  // a dented aluminium tea kettle on the far right of the counter
  shape(spline([[1120, CT], [1110, CT - 70], [1150, CT - 100], [1210, CT - 100], [1250, CT - 70], [1240, CT]]), { fill: '#c9ced4', lw: 6 });
  stroke(spline([[1110, CT - 60], [1070, CT - 90], [1050, CT - 110]], false), 9, { line: '#9aa0a8' });
}
function bucket(x = BKX, y = CT, { splat = false } = {}) {   // Mama's small tin of sky-blue paint
  shape([[x - 52, y - 110], [x + 52, y - 110], [x + 44, y], [x - 44, y]], { fill: '#c9ced4', lw: 6, shade: () => { fillOnly(rect(x - 30, y - 80, 60, 46), '#4fa8ea'); fillOnly(rect(x + 18, y - 106, 22, 104), '#a9b0b8', { boil: .2 }); } });
  shape(ell(x, y - 110, 52, 12, 20), { fill: '#3d8fd6', lw: 5 });
  stroke(spline([[x - 52, y - 108], [x, y - 190], [x + 52, y - 108]], false), 4, { line: '#3b3b46' });
  if (splat) shape(spline([[x + 70, y - 2], [x + 90, y - 12], [x + 120, y - 6], [x + 140, y - 14], [x + 150, y - 2]]), { fill: '#3d8fd6', lw: 4 });
}
// paint roller on a long bamboo pole: p0 = bottom end, p1 = roller centre
const along = (p0, p1, u) => [lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u)];
function roller(p0, p1) {
  stroke([p0, p1], 14, { line: '#c9a24a' }); stroke([p0, p1], 4, { line: '#a07d2c' });
  push(); translate(p1[0], p1[1]); rotate(Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) + Math.PI / 2);
  shape(rr(-70, -26, 140, 44, 18), { fill: '#3d8fd6', lw: 6, shade: () => fillOnly(rr(-60, -24, 120, 12, 6), '#7cc0f2', { boil: .2 }) });
  stroke([[0, 18], [0, 34]], 6); pop();
}
function blob(x, y, s = 1) { shape(spline([[x, y - 22 * s], [x + 13 * s, y + 4 * s], [x, y + 16 * s], [x - 13 * s, y + 4 * s]]), { fill: '#3d8fd6', lw: 4 }); }
// tall water glass; milk 0..1 = cloudiness; glow 0..1 = torch on (scattered blue from the side)
function glass(x = GX, y = CT, { milk = 0, glow = 0, drop = -1, halo = true } = {}) {
  const h = 190, wt = 62, wb = 50, wl = y - h * .82;
  if (glow > 0 && halo) { g.globalAlpha = .35 * glow; fillOnly(ell(x, y - h * .42, 120, 130, 28), '#7fb8ff'); g.globalAlpha = 1; }
  const water = glow > 0 ? '#9cc4ff' : milk > 0 ? '#d7ebf3' : '#bfe6f7';
  fillOnly([[x - wt + 6, wl], [x + wt - 6, wl], [x + wb - 6, y - 8], [x - wb + 6, y - 8]], water);
  if (milk > 0 && glow === 0) { g.globalAlpha = .5 * milk; for (let k = 0; k < 5; k++) fillOnly(ell(x - 20 + k * 10, wl + 40 + (k % 2) * 40, 22, 14, 12), '#ffffff'); g.globalAlpha = 1; }
  if (glow > 0) { g.globalAlpha = .6 * glow; for (let k = 0; k < 4; k++) fillOnly(ell(x - 18 + k * 12, wl + 30 + (k % 2) * 50, 18, 12, 12), '#5f9cff'); g.globalAlpha = 1; }
  if (drop >= 0 && drop < 1) dot(x + 8, lerp(y - 225, wl, drop), 8, '#ffffff');
  shape([[x - wt, y - h], [x + wt, y - h], [x + wb, y], [x - wb, y]], { line: INK, lw: 6 });
  stroke([[x - wt + 14, y - h + 20], [x - wb + 12, y - 30]], 5, { line: '#ffffff' });
}
function torch(x = TX, y = CT, on = false) {   // a black plastic torch lying on the counter, lens facing left
  if (on) { g.globalAlpha = .28; fillOnly([[x - 60, y - 52], [GX - 160, y - 120], [GX - 160, y + 4], [x - 60, y - 22]], '#fff3b0'); g.globalAlpha = .22; fillOnly([[GX - 60, y - 110], [GX - 300, y - 150], [GX - 300, y + 10], [GX - 60, y - 10]], '#ffb36b'); g.globalAlpha = 1; }
  shape(rr(x - 60, y - 60, 120, 44, 12), { fill: '#1d1a24', lw: 5, shade: () => fillOnly(rr(x - 10, y - 56, 20, 10, 4), on ? '#ffd65a' : '#e2453a') });
  shape(ell(x - 62, y - 38, 10, 24, 12), { fill: on ? '#fff6c2' : '#c9ced4', lw: 4 });
}
const spoonL = (hp, tip = 0) => { push(); translate(hp[0], hp[1] + 6); rotate(.2 + tip); shape(rr(0, -5, 90, 10, 5), { fill: '#c9ced4', lw: 4 }); shape(ell(104, 0, 20, 13, 14), { fill: '#c9ced4', lw: 4, shade: () => fillOnly(ell(104, 0, 12, 7, 10), '#ffffff') }); pop(); };   // held by a left-facing character (local space is mirrored)
const spoon = (hp, tip = 0) => { push(); translate(hp[0], hp[1] + 6); rotate(Math.PI + .2 - tip); shape(rr(0, -5, 90, 10, 5), { fill: '#c9ced4', lw: 4 }); shape(ell(104, 0, 20, 13, 14), { fill: '#c9ced4', lw: 4, shade: () => fillOnly(ell(104, 0, 12, 7, 10), '#ffffff') }); pop(); };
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
}
// —— shots ——
const SH = {};
const P0 = [290, 1400];                                         // the bamboo pole's bottom end (behind the counter)
const poleTip = (t, sway = 0) => [430 + sway, 560];
SH.open = t => {   // HOOK: frame-1 absurd still: Mama on the launch deck pushing a paint roller on a long bamboo pole up at the sky, a fat blue drop already falling;
                   // 0.30 s it splats on the counter beside his paint tin; he talks from 0.45 s, proud; on "রং কইরা দিই" he rolls the roller across the sky
  const tq = q(t), sway = t > T.paint - .2 && t < T.paint + 1 ? Math.sin((tq - T.paint) * 9) * 50 : 0, mt = talk('mama', t);
  cam(470, 1060, 1.5);
  deck(t);
  const p1 = poleTip(t, sway);
  roller(P0, p1);
  const P = M(t, { x: MX, face: 1, lean: -.03, look: t < T.pop + .1 ? [.4, .9] : [.3, -.9], brow: .6, mouth: mt.talking ? { ...mt, sm: .5 } : { o: .05, w: 1, sm: .6 },
    armR: { h: reach(MAMA, MX, 1, ...along(P0, p1, .38)), bend: 10, fist: true }, armL: { h: reachB(MAMA, MX, 1, ...along(P0, p1, .24)), bend: -8, fist: true } });
  mama(P);
  counter(t);
  bucket(BKX, CT, { splat: t >= T.pop });
  if (t < T.pop) blob(BKX + 110 - 60 * (1 - t / T.pop), lerp(600, CT - 14, (t / T.pop) ** 2), 1);
  if (t > T.pop + .5) tag('আকাশ রং করছেন?!', 540, 360, { bg: '#ffd65a', fg: INK, size: 50 });
};
function mamaPole(t, o = {}, p1 = poleTip(t)) {   // Mama resting the roller pole in his right hand
  roller(P0, p1);
  return M(t, { x: MX, face: 1, armR: { h: reach(MAMA, MX, 1, ...along(P0, p1, .3)), bend: 10, fist: true }, ...o });
}
SH.boltuQ = t => {   // two-shot: Boltu looks up at the sky, then at Mama: "রাতে রংটা যায় কোথায়?" — a bubble shows the same sky at night
  const tq = q(t), a = LN.b1.t0, toM = tq > a + .5;
  cam(640, 1080, 1.3);
  deck(t);
  mama(mamaPole(t, { look: [.9, -.1], brow: .4, mouth: { o: 0, w: .9, sm: .5 } }));
  boltu(Bo(t, { x: BOX, face: -1, look: toM ? [.9, -.1] : [.2, -.9], brow: .8, armR: { h: [40, -120], bend: 18 } }));
  counter(t);
  bucket(BKX, CT, { splat: true });
  if (t > T.night - .2) bubble(820, 560, 360, 260, back(clamp((t - T.night + .2) / .3), 1.4), () => {
    fillOnly(ell(0, 0, 160, 110, 30), '#16204a');
    shape(ell(60, -40, 26, 26, 16), { fill: '#fff6c2', lw: 4 }); fillOnly(ell(72, -46, 22, 22, 16), '#16204a');
    for (const [sx, sy] of [[-90, -30], [-40, 30], [10, -60], [-110, 40], [100, 40]]) dot(sx, sy, 5, '#ffffff');
    text('?', 130, -90, { font: '800 80px "Baloo"', fill: '#e2453a' });
  });
};
SH.dew = t => {   // close on Mama: he thinks (eyes up, "উমম…"), then a finger goes up: "শিশিরে ধুইয়া যায়!" — his bubble: dew washes the blue off the sky in drips
  const tq = q(t), aha = t >= T.dew - .25, mt = talk('mama', t);
  cam(330, 1060, 1.9);
  deck(t);
  mama(mamaPole(t, { look: aha ? [.5, -.3] : [-.3, -.9], brow: aha ? 1.1 : -.3, headTilt: aha ? 0 : -.06, mouth: mt.talking ? { ...mt, sm: aha ? .6 : 0 } : { o: 0, w: .7, sm: -.1 },
    armL: aha ? { h: [-60, -170], bend: -20 } : { h: [-20, 120], bend: -14 } }));
  counter(t);
  if (aha) bubble(700, 600, 420, 300, back(clamp((t - T.dew + .25) / .3), 1.4), () => {
    fillOnly(ell(0, 0, 190, 130, 30), '#4fa8ea');
    for (let k = 0; k < 6; k++) { const x = -120 + k * 48, u = ((t * 1.2 + k * .37) % 1); stroke([[x, -60], [x, -60 + u * 120]], 10, { line: '#2b67c9' }); dot(x, -50 + u * 130, 9, '#bfe9ff'); }
  });
  if (aha && t > T.dew + .4) tag('শিশিরে ধোয়া?!', 700, 330, { bg: '#ffd65a', fg: INK, size: 44 });
};
SH.enter = t => {   // Bithi walks in from the right behind the counter, stops between them: "মামা, আকাশে কোনো রং নেই!" and points up at the sun
  const tq = q(t), a = T.shots[3][0], u = seg(t, a, a + 1.0), pt = tq > a + 1.1;
  cam(640, 1080, 1.3);
  deck(t);
  mama(mamaPole(t, { look: [.9, -.1], brow: .5, mouth: { o: 0, w: .8, sm: -.1 } }));
  const bx = lerp(1320, BIX, eo(u)), wk = walk(tq, u > 0 && u < 1);
  bithi(Bi(t, { x: bx, face: -1, look: pt ? [.3, -.8] : [.8, -.1], brow: .4, legL: wk[0], legR: wk[1], armR: pt ? { h: [30, -150], bend: 10 } : { h: [20, 130], bend: 12 } }));
  boltu(Bo(t, { x: BOX, face: -1, look: [.9, -.3], brow: .5, mouth: { o: 0, w: .8, sm: .2 } }));
  counter(t);
  bucket(BKX, CT, { splat: true });
  glass(GX, CT); torch(TX + 40, CT);
};
// —— demonstration board 1: white sunlight is all the colours mixed ——
const RAIN = ['#e2453a', '#f08a24', '#f5d01c', '#2f9b55', '#2b67c9', '#24459a', '#8e44ad'];
SH.white = t => {
  const z = back(clamp((t - T.shots[4][0]) / .4), 1.2), sp = ss(clamp((t - T.split) / .5));
  cam(540, 960, lerp(.85, 1, z)); bands(['#1d2a4a', '#1a2644', '#17223e'], -200, 2200); reset(); cam(540, 960, lerp(.85, 1, z));
  shape(ell(200, 420, 120, 120, 32), { fill: '#ffd65a', lw: 7 });
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + t * .3; stroke([[200 + Math.cos(a) * 140, 420 + Math.sin(a) * 140], [200 + Math.cos(a) * 180, 420 + Math.sin(a) * 180]], 8, { line: '#ffd65a' }); }
  shape([[300, 520], [560, 900], [520, 940], [260, 560]], { fill: '#ffffff', lw: 6 });                 // the white beam
  for (let k = 0; k < 7; k++) {                                                                          // fans into its colours
    const a0 = .62 + (k - 3) * .07 * sp, L = 520 * sp;
    if (sp > 0) shape([[540, 920], [540 + Math.cos(a0) * L, 920 + Math.sin(a0) * L], [540 + Math.cos(a0 + .06 * sp) * L, 920 + Math.sin(a0 + .06 * sp) * L]], { fill: RAIN[k], lw: 4 });
  }
  tag('সূর্যের সাদা আলো', 540, 220, { bg: '#ffffff', fg: INK, size: 48 });
  if (sp > .5) tag('সাদা আলো = সব রঙের মিশ্রণ', 540, 1160, { bg: '#ffd65a', fg: INK, size: 46 });
};
SH.demo = t => {   // at the counter: Bithi tips one drop of milk from a spoon into the water glass, lays the spoon down, clicks the torch on from the side:
                   // seen from the side, the water glows bluish; Boltu leans in amazed; Mama stares, the roller pole forgotten on his shoulder
  const tq = q(t), a = T.shots[5][0], dropU = clamp((t - T.milk + .25) / .25), milkU = clamp((t - T.milk) / .8), on = t >= T.torch, glowU = clamp((t - T.torch) / .35);
  const spoonDown = t > T.milk + .55, toTorch = t > T.torch - .45;
  cam(660, 1180, 1.5);
  deck(t);
  mama(mamaPole(t, { look: [.8, .6], brow: on ? 1 : .5, eyeS: on ? 1.2 : 1, mouth: on ? { o: .45, w: .6, sm: 0 } : { o: 0, w: .8, sm: 0 } }));
  const hx = toTorch ? TX + 40 : spoonDown ? GX + 100 : GX + 110, hy = toTorch ? CT - 70 : spoonDown ? CT - 16 : CT - 250;
  const P = Bi(t, { x: BIX, face: -1, look: on ? [.6, .5] : [.7, .7], brow: .4, armR: { h: reach(BITHI, BIX, -1, hx, hy), bend: 8 } });
  if (!spoonDown) P.holdR = hp => spoonL(hp, dropU > 0 ? .35 : 0);
  bithi(P);
  const b2 = t > LN.b2.t0 - .3;
  boltu(Bo(t, { x: BOX, face: -1, lean: b2 ? .08 : 0, look: [.7, .5], eyeS: b2 ? 1.25 : 1, pupil: b2 ? 2.8 : undefined, brow: b2 ? 1.1 : .4, mouth: b2 ? { ...talk('boltu', t), sm: .5 } : { o: 0, w: .8, sm: .2 } }));
  counter(t);
  bucket(BKX - 200, CT, { splat: true });
  if (spoonDown) spoon([GX + 100, CT - 16], .15);
  glass(GX, CT, { milk: milkU, glow: on ? glowU : 0, drop: dropU < 1 && t > T.milk - .25 ? dropU : -1 });
  torch(TX + 40, CT, on);
  if (t > T.milk) tag('এক ফোঁটা দুধ', 330, 560, { bg: '#ffffff', fg: INK, size: 40 });
  if (on && t > T.torch + .4) tag('পাশ থেকে দেখলে: নীলচে!', 560, 420, { bg: '#2b67c9', fg: '#fff', size: 46 });
};
// —— demonstration board 2: small particles scatter blue far more than red; in the sky, air molecules do it, and scattered blue reaches the eye from every direction ——
SH.scatter = t => {
  const tq = q(t), z = back(clamp((t - T.shots[6][0]) / .4), 1.2), skyOn = t >= T.air;
  cam(540, 960, lerp(.85, 1, z)); bands(['#eef4f8', '#e6eff5', '#dde9f2'], -200, 2200); reset(); cam(540, 960, lerp(.85, 1, z));
  if (!skyOn) {   // milk particles in a beam of white light
    const Y = 860;
    shape(rect(60, Y - 40, 300, 80), { fill: '#ffffff', lw: 6 });                                   // incoming white beam
    arrow(60, Y, 380, Y, '#ffffff', 50);
    const PT = [[520, 790], [600, 900], [680, 820], [560, 980], [720, 940], [640, 720]];
    for (const [x, y] of PT) shape(ell(x + Math.sin(t * 3 + x) * 3, y, 26, 26, 16), { fill: '#f4f1ea', lw: 5 });
    tag('দুধের ছোট্ট কণা', 620, 600, { bg: '#1b1422', fg: '#ffd65a', size: 40 });
    if (t > T.red) { const u = ss(clamp((t - T.red) / .5)); arrow(400, Y, 400 + 600 * u, Y, '#e2453a', 16); if (u > .6) tag('লাল: প্রায় সোজা চলে যায়', 760, Y + 120, { bg: '#e2453a', fg: '#fff', size: 38 }); }
    if (t > T.blue) {
      const u = ss(clamp((t - T.blue) / .5)), sp = t > T.spread ? ss(clamp((t - T.spread) / .6)) : 0;
      const dirs = [[-.2, -1], [.5, -.9], [-.9, -.4], [.9, .5], [-.6, .8], [.2, 1], [1, -.3], [-1, .2]];
      dirs.slice(0, 2 + Math.round(6 * sp)).forEach(([dx, dy], i) => { const [x, y] = PT[i % PT.length]; arrow(x + dx * 30, y + dy * 30, x + dx * (30 + 170 * u), y + dy * (30 + 170 * u), '#2b67c9', 12); });
      if (u > .6) tag('নীল: চারদিকে ছড়িয়ে যায়', 540, 1140, { bg: '#2b67c9', fg: '#fff', size: 44 });
    }
  } else {        // the sky: sunlight passes through the air; molecules scatter blue; blue comes to the eye from all over the sky
    const fillU = ss(clamp((t - T.sky) / .6));
    shape(rect(40, 380, 1000, 760), { fill: fillU > 0 ? `rgb(${Math.round(lerp(238, 79, fillU))},${Math.round(lerp(244, 168, fillU))},${Math.round(lerp(248, 234, fillU))})` : '#eef4f8', lw: 7 });
    shape(ell(140, 460, 60, 60, 24), { fill: '#ffd65a', lw: 6 });
    arrow(190, 500, 900, 820, '#ffffff', 26);                                                          // the sunbeam crossing the air
    const MOL = [[300, 620], [460, 540], [520, 760], [700, 620], [820, 900], [380, 900], [640, 980], [880, 560]];
    for (const [x, y] of MOL) { shape(ell(x - 12, y, 15, 15, 12), { fill: '#7f8c9a', lw: 4 }); shape(ell(x + 12, y, 15, 15, 12), { fill: '#7f8c9a', lw: 4 }); }
    tag('বাতাসের অণু', 760, 430, { bg: '#1b1422', fg: '#ffd65a', size: 40 });
    // the ground and a viewer looking up
    shape(rect(40, 1140, 1000, 120), { fill: '#5aa34a', lw: 7 });
    const EX = 540, EY = 1110; shape(ell(EX, EY, 40, 40, 20), { fill: PAL.skinT, lw: 5 }); eye(EX - 10, EY - 8, 12, 13, { look: [0, -.9] }); eye(EX + 14, EY - 8, 12, 13, { look: [0, -.9] });
    if (t > T.air + .4) for (const [x, y] of MOL.slice(0, 5)) { const u = ss(clamp((t - T.air - .4) / .5)); arrow(x, y, x + 60 * u, y - 50 * u, '#2b67c9', 9); }
    if (t > T.eyes) { const u = ss(clamp((t - T.eyes) / .6)); for (const [x, y] of [[300, 620], [460, 540], [700, 620], [880, 560], [380, 900]]) arrow(x, y, lerp(x, EX, .85 * u), lerp(y, EY - 50, .85 * u), '#2b67c9', 10); if (t < T.sky) tag('সব দিক থেকে নীল আসে চোখে', 540, 290, { bg: '#2b67c9', fg: '#fff', size: 40 }); }
    if (t > T.sky) tag('তাই আকাশ নীল!', 540, 290, { bg: '#ffd65a', fg: INK, size: 60 });
  }
};
// —— board 3: no air, nothing to scatter: the sky above the atmosphere is black ——
SH.space = t => {
  const tq = q(t), a = T.shots[7][0], up = ss(clamp((t - T.space + .2) / 1.2));
  const cy = lerp(1500, 700, up);
  reset(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#05060f'; g.fillRect(0, 0, W, H);
  cam(540, cy, 1);
  for (let k = 0; k < 60; k++) dot(hash(k * 3.1) * 1080, -400 + hash(k * 7.7) * 1500, 3 + (k % 3), '#ffffff');
  shape(spline([[-600, 1500], [540, 1150], [1680, 1500], [1680, 2600], [-600, 2600]]), { fill: '#4fa8ea', lw: 0 });   // the thin air layer (blue)
  shape(spline([[-600, 1700], [540, 1380], [1680, 1700], [1680, 2600], [-600, 2600]]), { fill: '#3f8a3a', lw: 7 });  // the Earth
  reset();
  if (t > T.space + .4) tag('মহাকাশ: বাতাস নেই, আকাশ কালো', 540, 360, { bg: '#ffffff', fg: INK, size: 42 });
  if (t > T.right) tag('একদম ঠিক!', 540, 560, { bg: '#2f9b55', fg: '#fff', size: 64 });
};
SH.deadpan = t => {   // three-shot: Mama looks sadly at his paint tin ("তাইলে আমার রঙের বালতি…"), the roller held above his head;
                      // a fat drop falls from it onto his moustache: music cut, cold pause; Boltu, deadpan: "গোঁফে পড়ছে, মামা।"
  const tq = q(t), fall = clamp((t - T.drip + .35) / .35), hit = t >= T.drip, b4 = t > LN.b4.t0 - .2;
  cam(600, 1060, 1.25);
  deck(t);
  const p1 = [250, 640], mt = talk('mama', t);
  roller([330, 1400], p1);
  const P = M(t, { x: MX, face: 1, look: hit ? [-.1, -.6] : [.6, .8], lid: hit ? .45 : .3, brow: hit ? .2 : -.4, mustCol: hit ? '#3d8fd6' : undefined,
    mouth: mt.talking ? { ...mt, sm: -.4 } : { o: 0, w: .6, sm: -.3 }, armR: { h: reach(MAMA, MX, 1, ...along([330, 1400], p1, .3)), bend: 10, fist: true } });
  mama(P);
  if (fall > 0 && !hit) blob(258, lerp(680, FLOOR - 372, fall ** 2), .9);
  bithi(Bi(t, { x: BIX, face: -1, look: hit ? (b4 ? [-.8, -.1] : [.9, -.2]) : [.8, .2], brow: hit ? .8 : .4, mouth: { o: 0, w: .8, sm: hit ? (t > LN.b4.t1 ? .5 : 0) : .1 } }));
  boltu(Bo(t, { x: BOX, face: -1, look: hit ? [.9, -.2] : [.9, -.1], lid: b4 ? .4 : 0, brow: .3, mouth: b4 ? { ...talk('boltu', t), sm: 0 } : { o: 0, w: .7, sm: 0 } }));
  counter(t);
  bucket(BKX, CT, { splat: true });
};
SH.puzzle = t => {   // Bithi beside the glass and the torch; a callout: an eye looks through the glass straight at the torch, and the light looks orange: "?"
  const tq = q(t), a = LN.t5.t0, turn = tq > LN.t5.t1 - 1.4;
  cam(680, 1160, 1.5);
  deck(t);
  bithi(Bi(t, { x: BIX, face: -1, look: turn ? [0, 0] : [.7, .6], brow: .5, armR: turn ? { h: [12, 140], bend: 12 } : { h: reach(BITHI, BIX, -1, GX + 70, CT - 160), bend: 10 } }));
  counter(t);
  glass(GX, CT, { glow: 1 }); torch(TX + 40, CT, true);
  if (t > a + .1) tag('ধাঁধা!', 540, 110, { bg: '#ffd65a', fg: INK, size: 64 });
  if (t > a + .8) {
    const z = back(clamp((t - a - .8) / .3), 1.4); reset(); push(); translate(540, 370); scale(Math.max(.01, z) * .85);
    shape(rr(-420, -200, 840, 400, 40), { fill: '#f4f1ea', lw: 7 });
    eye(-320, 0, 40, 44, { look: [1, 0] });                                                                   // the eye at the far end
    shape([[-120, -110], [40, -110], [30, 110], [-110, 110]], { fill: '#9cc4ff', lw: 6 });                   // the glass, seen end-on along the beam
    shape(rr(220, -40, 160, 80, 14), { fill: '#1d1a24', lw: 5 }); shape(ell(216, 0, 14, 36, 12), { fill: '#fff6c2', lw: 4 });
    g.globalAlpha = .5; fillOnly([[200, -30], [-260, -10], [-260, 10], [200, 30]], '#ffb36b'); g.globalAlpha = 1;
    fillOnly(ell(-40, 0, 46, 46, 18), t > T.orange ? '#f08a24' : '#fff6c2');
    text('?', 330, -110, { font: '800 100px "Baloo"', fill: '#e2453a' });
    pop();
    if (t > T.orange) tag('সোজা তাকালে কমলা কেন?', 540, 590, { bg: '#e8d9b8', fg: INK, size: 44 });
  }
};
SH.end = t => {
  cam(540, 960, 1);
  bands(['#4fa8ea', '#5cb2ee', '#6bbcf1'], -100, 2100);
  reset(); shape(rect(-100, 1560, 1300, 600), { fill: '#c9b48a', lw: 7 });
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
    if (THUMB === 'mama') mama(M(0, { x: 540, look: [.3, -.9], brow: .8, mouth: { o: .3, w: 1, sm: .6 }, blink: false, mustCol: '#3d8fd6' }));
    if (THUMB === 'glass') {   // opaque version for keying: solid beam + blue glow rays, no translucent fills
      reset(); translate(470, 1150); scale(2.6); translate(-GX, -CT);
      shape([[TX - 60, CT - 52], [GX + 40, CT - 110], [GX + 40, CT + 4], [TX - 60, CT - 22]], { fill: '#fff3b0', lw: 4 });
      for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; stroke([[GX + Math.cos(a) * 95, CT - 80 + Math.sin(a) * 110], [GX + Math.cos(a) * 125, CT - 80 + Math.sin(a) * 140]], 9, { line: '#5f9cff' }); }
      glass(GX, CT, { glow: 1, halo: false }); torch(TX, CT, true);
    }
    lastSub = null; return;
  }
  const s = T.shots.find(s => t >= s[0] && t < s[1]) || T.shots[T.shots.length - 1];
  SH[s[2]](t);
  lastSub = (s[2] === 'end') ? null : subtitle(t);
};
window.TEXTS = t => { window.render(t); return lastSub ? [{ id: lastSub.text, text: lastSub.text, x0: 60, y0: lastSub.y0, x1: 1020, y1: lastSub.y1 }] : []; };
window.EV = [];
await document.fonts.load('800 54px "Baloo"', 'সাইন্টিফিক বিথী আকাশ নীল সাদা আলো দুধ কণা বাতাসের অণু মহাকাশ কালো ধাঁধা কমলা শিশিরে');
await document.fonts.ready;
window.READY = true;
