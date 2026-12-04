// Scientific Bithi Short 22 × Sci-Fi Sitcom Toon (9:16): "সুই পানিতে ভাসে কেন?" — water's surface acts like a stretched skin (surface tension, পৃষ্ঠটান):
// surface particles are pulled only sideways and down, so a light needle laid gently dents the film without breaking it; a touch of soap lowers the tension and the needle sinks.
// No scientist. Setting: an old-Dhaka tailor shop in the evening (Eid rush): fabric rolls, hanging kurtas, a pedal sewing machine, the cutting table with a steel bowl of water for damping cloth.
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
const FLOOR = 1500;                                    // the cast stand behind the tailor's cutting table; its front hides their legs
const TT = 1372;                                       // table top surface
const BW = 540;                                        // steel bowl of water (for damping cloth) on the table: centre x
const GX = 870;                                        // Boltu's water glass
const B2 = 30;                                         // a second, bigger bowl of clean water at the left end (Mama's scissors test)
const WS = TT - 62;                                    // water surface y in the bowl

// —— the old-Dhaka tailor shop in the evening ——
function shop(t) {
  bands(['#7fbfb6', '#76b6ad', '#6cada4'], -900, 1000);                                 // painted teal wall
  // hanging rod with finished kurtas / punjabis (Eid orders)
  stroke([[-300, 330], [1300, 330]], 8, { line: '#7a4a28' });
  for (const [x, c, cs] of [[60, '#e2453a', '#b52e26'], [200, '#f5b81c', '#d6950b'], [700, '#2b67c9', '#1f4c99'], [850, '#2f9b55', '#227544'], [990, '#f08aa8', '#cf6488']]) {
    stroke([[x, 330], [x, 352]], 4, { line: '#3b3b46' });
    shape([[x - 50, 360], [x + 50, 360], [x + 64, 420], [x + 46, 430], [x + 44, 600], [x - 44, 600], [x - 46, 430], [x - 64, 420]], { fill: c, lw: 6, shade: () => { fillOnly(rect(x + 10, 365, 34, 232), cs, { boil: .2 }); stroke([[x, 362], [x, 470]], 3, { line: '#ffffff' }); } });
  }
  // shelf of fabric rolls (left)
  shape(rect(-260, 640, 560, 330), { fill: '#a0703a', lw: 7, shade: () => fillOnly(rect(-260, 800, 560, 14), '#7e5520', { boil: .2 }) });
  const cols = ['#e2453a', '#2b67c9', '#f5b81c', '#ffffff', '#2f9b55', '#9b59b6', '#f08a24', '#24459a'];
  for (let r = 0; r < 2; r++) for (let k = 0; k < 7; k++) { const x = -240 + k * 76, y = 660 + r * 162; shape(rr(x, y, 68, 130, 10), { fill: cols[(k + r * 3) % 8], lw: 5, shade: () => fillOnly(ell(x + 34, y + 10, 26, 8, 12), '#00000022', { boil: .2 }) }); }
  // mirror + a bare bulb
  shape(rr(380, 430, 180, 300, 20), { fill: '#d9eef3', lw: 7, shade: () => { stroke([[410, 680], [520, 470]], 6, { line: '#ffffff' }); } });
  stroke([[620, 0], [620, 380]], 3, { line: '#3b3b46' }); shape(ell(620, 400, 22, 26, 16), { fill: '#fff6c2', lw: 5 });
  // pedal sewing machine on the back bench (right)
  shape(rect(760, 860, 400, 30), { fill: '#a0703a', lw: 6 });
  shape(spline([[800, 860], [800, 770], [830, 740], [1010, 740], [1030, 770], [1030, 800], [900, 800], [900, 860]]), { fill: '#1d1a24', lw: 6, shade: () => { stroke([[830, 760], [1000, 760]], 4, { line: '#d9a862' }); } });
  shape(ell(1050, 800, 28, 28, 16), { fill: '#3b3b46', lw: 5 }); shape(rect(1000, 800, 14, 50), { fill: '#9aa0a8', lw: 4 });
  // a measuring tape hanging from a nail
  shape(spline([[300, 870], [290, 920], [300, 990], [312, 920]], false), { line: '#f5e04a', lw: 9 });
}
// the cutting table: top strip + front face (drawn after the characters, hides their legs)
function table(t) {
  shape(rect(-1500, TT, 4200, 40), { fill: '#c9954f', lw: 7, shade: () => fillOnly(rect(-1500, TT, 4200, 10), '#d9a862', { boil: .2 }) });
  shape(rect(-1500, TT + 40, 4200, 700), { fill: '#8a5a2b', lw: 7, shade: () => { for (let x = -1400; x < 2700; x += 160) stroke([[x, TT + 60], [x, TT + 700]], 4, { line: '#6e4520' }); } });
  // a folded cloth and chalk on the table edge
  shape(rr(260, TT - 22, 150, 22, 6), { fill: '#f08aa8', lw: 5 });
}
// steel bowl (x, table y): needle = 1 floating, 0 none; sink 0..1 = needle sinking; ring = ripple age (s) or -1; soapX = ring origin
function bowl(t, x = BW, y = TT, { needle = 0, sink = 0, ring = -1, rx0 = 0, dent = 1, w = 120 } = {}) {
  const ws = y - 62, wr = w - 12;
  shape([...arc(x, y - 70, w, 22, Math.PI, 0, 24), [x + w * .78, y], [x - w * .78, y]], { fill: '#c9ced4', lw: 7, shade: () => { fillOnly(rect(x + w * .25, y - 66, w * .45, 64), '#a9b0b8', { boil: .2 }); stroke([[x - w * .6, y - 54], [x - w * .55, y - 12]], 5, { line: '#ffffff' }); } });
  shape(ell(x, ws, wr, 18, 30), { fill: '#bfe6f7', lw: 5, line: '#7aa8c0', shade: () => {
    if (ring >= 0 && ring < 1.4) { const r = 10 + ring * 140; g.globalAlpha = Math.max(0, 1 - ring / 1.4); stroke(ell(x + rx0, ws, Math.min(r, wr * 1.6), Math.min(r, wr * 1.6) * .16, 24), 3, { line: '#ffffff' }); g.globalAlpha = 1; }
  } });
  if (needle && sink < 1) {
    push(); translate(x - 6, ws - 3 + sink * 26); rotate(-.06 + sink * .5);
    g.globalAlpha = 1 - sink;
    if (dent && sink === 0) fillOnly(ell(0, 4, 62, 6, 16), '#8fc3dc');   // the dent in the surface film under the needle
    shape(rr(-56, -3, 112, 6, 3), { fill: '#4a4f5a', lw: 3 }); shape(ell(48, 0, 6, 3.5, 10), { fill: '#bfe6f7', lw: 2 });   // needle with its eye
    g.globalAlpha = 1; pop();
  }
  // front rim over the water
  shape(arc(x, y - 70, w, 22, 0, Math.PI, 24), { line: INK, lw: 7 });
}
function glass(t, x = GX, y = TT, { nail = -1, full = .8, dome = false } = {}) {   // tall water glass; nail = drop progress 0..1 (-1 none)
  const h = 170, wt = 56, wb = 46, wl = y - h * full;
  fillOnly([[x - wt + 6, wl], [x + wt - 6, wl], [x + wb - 6, y - 8], [x - wb + 6, y - 8]], '#bfe6f7');
  if (dome) { shape(spline([[x - wt + 2, y - h + 2], [x - wt * .6, y - h - 16], [x + wt * .6, y - h - 16], [x + wt - 2, y - h + 2]], false), { line: '#7aa8c0', lw: 5 }); fillOnly(spline([[x - wt + 4, y - h + 4], [x - wt * .6, y - h - 12], [x + wt * .6, y - h - 12], [x + wt - 4, y - h + 4]]), '#bfe6f7'); }
  if (nail >= 0) { const ny = lerp(y - h - 40, y - 26, Math.min(1, nail)); push(); translate(x + 6, ny); rotate(.3 + Math.min(1, nail) * 1.1); shape(rr(-4, -32, 8, 60, 3), { fill: '#6b6f78', lw: 3 }); shape(rr(-11, -36, 22, 7, 3), { fill: '#6b6f78', lw: 3 }); pop(); }
  shape([[x - wt, y - h], [x + wt, y - h], [x + wb, y], [x - wb, y]], { line: INK, lw: 6 });
  stroke([[x - wt + 14, y - h + 20], [x - wb + 12, y - 30]], 5, { line: '#ffffff' });
}
const needleH = (hp, a = 0) => { push(); translate(hp[0], hp[1] + 18); rotate(a); shape(rr(-56, -3, 112, 6, 3), { fill: '#4a4f5a', lw: 3 }); pop(); };
const soapBar = hp => { push(); translate(hp[0] + 10, hp[1] + 8); rotate(.3); shape(rr(-22, -12, 44, 24, 8), { fill: '#f4f1ea', lw: 5, shade: () => fillOnly(rr(2, -10, 18, 20, 6), '#ddd8c8', { boil: .2 }) }); pop(); };
function scissors(x, y, a = 0, s = 1) {   // big tailor's scissors, closed, lying along a
  push(); translate(x, y); rotate(a); scale(s);
  shape([[-10, -8], [150, -3], [160, 0], [150, 3], [-10, 8]], { fill: '#c9ced4', lw: 5 });
  shape(ell(-40, -14, 30, 16, 16), { fill: '#1d1a24', lw: 5, shade: () => fillOnly(ell(-40, -14, 16, 7, 12), '#c9b28a') });
  shape(ell(-44, 16, 26, 14, 16), { fill: '#1d1a24', lw: 5, shade: () => fillOnly(ell(-44, 16, 13, 6, 12), '#c9b28a') });
  dot(0, 0, 6, '#3b3b46'); pop();
}
function bug(x, y, s = 1, t = 0) {   // a pond bug resting on the surface film: long thin legs, small dents under each foot
  push(); translate(x, y); scale(s);
  for (const fx of [-120, -60, 60, 130]) fillOnly(ell(fx, 6, 22, 5, 12), '#8fc3dc');
  for (const [fx, kx, ky] of [[-120, -60, -40], [-60, -30, -30], [60, 30, -30], [130, 70, -42]]) stroke(spline([[0, -24], [kx, ky - 20], [fx, 4]], false), 5);
  shape(ell(0, -30, 46, 14, 18), { fill: '#5a3a24', lw: 5 }); shape(ell(40, -34, 12, 10, 12), { fill: '#5a3a24', lw: 5 });
  dot(46, -38, 3, '#ffffff'); pop();
}
const bubbles = (t, x, y, t0, n = 4) => { for (let i = 0; i < n; i++) { const u = (t - t0 - i * .12); if (u > 0 && u < 1) dot(x + Math.sin(i * 2 + u * 6) * 8, y - u * 40, 5 + i % 2 * 3, '#ffffff'); } };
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
const MX = 260, BOX = 1000, BIX = 720;
SH.open = t => {   // HOOK: frame-1 absurd still: Mama bent over the bowl, tape round his neck, lowering a needle flat between two fingers;
                   // 0.30 s he lets go: it lands, a ring ripples out, and it floats; eyes pop; he talks from 0.45 s; at "নিচে" cut closer: he knocks on the bowl looking for glass
  const tq = q(t), up = t >= T.pop, close = t >= T.close, mt = talk('mama', t);
  if (!close) {
    cam(470, 1180, 2.1);
    shop(t);
    const drop = clamp((t - T.pop) / .08);
    bowl(t, BW, TT, { needle: up ? 1 : 0, ring: up ? t - T.pop : -1, dent: drop >= 1 });
    const P = M(t, { x: MX, face: 1, lean: up ? -.04 : .1, look: up ? [.8, .7] : [.8, .6], brow: up ? 1.1 : .3, eyeS: up ? 1.3 : 1, pupil: up ? 2.6 : undefined,
      mouth: mt.talking ? { ...mt, sm: .3 } : up ? { o: .5, w: .6, sm: 0 } : { o: .05, w: .8, sm: .1 },
      armR: { h: up ? reach(MAMA, MX, 1, 450, 1240) : reach(MAMA, MX, 1, BW - 6, WS - 26), bend: 12 }, armL: { h: [-14, 120], bend: -14 } });
    if (!up) P.holdR = hp => needleH(hp, -.06);
    mama(P);
    table(t);
    if (t > T.pop + .6) tag('লোহার সুই ভাসছে!', 540, 380, { bg: '#ffd65a', fg: INK, size: 50 });
  } else {
    cam(420, 1170, 2.5);
    shop(t);
    bowl(t, BW, TT, { needle: 1 });
    const kn = [T.close + .3, T.close + .55].some(k => tq >= k && tq < k + .12);
    const P = M(t, { x: MX, face: 1, look: [.7, .7], brow: .9, headTilt: .05, mouth: { ...mt, sm: .2 },
      armR: { h: reach(MAMA, MX, 1, BW - 128 + (kn ? 4 : -14), TT - 40), bend: 10, fist: true }, armL: { h: [-14, 120], bend: -14 } });
    mama(P);
    table(t);
    if (tq > T.close + .3) tag('নিচে কাঁচ?', 760, 300, { bg: '#ffd65a', fg: INK, size: 44 });
  }
};
SH.boltuQ = t => {   // two-shot: Boltu drops an iron nail into his glass: it sinks to the bottom (plink); then turns to Mama and asks
  const tq = q(t), a = LN.b1.t0, toM = tq > a + 1.6, nail = t < a + .25 ? -1 : clamp((t - a - .25) / .45);
  cam(760, 1180, 1.6);
  shop(t);
  bowl(t, BW, TT, { needle: 1 });
  mama(M(t, { x: MX, face: 1, look: [.9, .1], brow: .4, mouth: { o: 0, w: .8, sm: .4 } }));
  const B = Bo(t, { x: BOX, face: -1, look: toM ? [.9, -.2] : [.5, .6], brow: toM ? .8 : 0, armR: nail < 0 ? { h: reach(BOLTU, BOX, -1, GX + 4, TT - 230), bend: 10 } : { h: [14, 104], bend: 12 } });
  boltu(B);
  glass(t, GX, TT, { nail: nail < 0 ? -1 : nail });
  if (nail < 0) { push(); translate(GX + 6, TT - 236); rotate(.3); shape(rr(-4, -32, 8, 60, 3), { fill: '#6b6f78', lw: 3 }); pop(); }   // the nail pinched in his fingers
  table(t);
  if (tq > a + .8) tag('লোহার পেরেক: টুপ!', 600, 300, { bg: '#ffd65a', fg: INK, size: 40 });
};
SH.enter = t => {   // Bithi walks in from the right behind Boltu: "কাঁচ না মামা!" and points at the water surface in the bowl
  const tq = q(t), u = seg(t, T.shots[2][0], T.shots[2][0] + 1.0), pt = tq > T.shots[2][0] + 1.1;
  cam(640, 1200, 1.32);
  shop(t);
  bowl(t, BW, TT, { needle: 1 });
  mama(M(t, { x: MX, face: 1, look: [.9, -.1], brow: .5, mouth: { o: 0, w: .8, sm: -.1 } }));
  const bx = lerp(1300, BIX, eo(u)), wk = walk(tq, u > 0 && u < 1);
  bithi(Bi(t, { x: bx, face: -1, look: pt ? [.7, .6] : [.7, -.1], brow: .4, legL: wk[0], legR: wk[1], armR: pt ? { h: reach(BITHI, BIX, -1, BW + 90, WS - 40), bend: 10 } : { h: [20, 130], bend: 12 } }));
  boltu(Bo(t, { x: BOX, face: -1, look: [.9, -.3], brow: .5, mouth: { o: 0, w: .8, sm: .2 } }));
  glass(t, GX, TT, { nail: 1 });
  table(t);
};
// —— demonstration 1 (board): the magnified surface under the needle (a stretched film), then the particle view: inside vs surface pulls ——
function film(x0, x1, y, cx, depth, col = '#2b67c9') {   // surface curve dipping by `depth` around cx
  const P = []; for (let x = x0; x <= x1; x += 10) { const d = depth * Math.exp(-(((x - cx) / 110) ** 2)); P.push([x, y + d]); } return P;
}
SH.board = t => {
  const tq = q(t), z = back(clamp((t - T.shots[3][0]) / .4), 1.2), molOn = t >= T.mol;
  cam(540, 960, lerp(.85, 1, z)); bands(['#eaf4f8', '#e2eff5', '#d9eaf2'], -200, 2200); reset(); cam(540, 960, lerp(.85, 1, z));
  let Y = 760;
  if (!molOn) {   // the film: a big cut-away; the needle (seen end-on, a dark disc) sits in a shallow dent
    const S = film(40, 1040, Y, 540, 46);
    shape([...S, [1040, 1500], [40, 1500]], { fill: '#9fd3f0', lw: 7 });
    stroke(S, 10, { line: '#2b67c9' });
    shape(ell(540, Y + 20, 34, 34, 20), { fill: '#4a4f5a', lw: 6 });
    for (const [x, d] of [[380, -1], [700, 1]]) arrow(x, Y + 30, x + d * 150, Y - 4, '#e2453a', 10);   // the film pulls sideways, holding the needle up
    tag('সুই', 540, Y - 90, { bg: '#1b1422', fg: '#fff', size: 40 });
    tag('পানির ওপরের স্তর: টানটান চামড়া', 540, 300, { bg: '#2b67c9', fg: '#fff', size: 44 });
    if (t > T.skin) tag('পৃষ্ঠটান', 540, 1200, { bg: '#e2453a', fg: '#fff', size: 72 });
  } else { Y = 520;       // particle view: a grid of water particles; one inside is pulled every way; one on top only sideways and down
    shape(rect(40, Y, 1000, 600), { fill: '#d6eefa', lw: 7 });
    const R = 44, pts = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) pts.push([100 + c * 110 + (r % 2) * 22 + Math.sin(t * 3 + r + c) * 3, Y + 50 + r * 110 + Math.cos(t * 2.6 + c) * 3]);
    for (const [x, y] of pts) shape(ell(x, y, R, R, 18), { fill: '#7fc4e8', lw: 5 });
    const IN = [540 + 22, Y + 50 + 3 * 110], TOP = [540, Y + 50];
    shape(ell(IN[0], IN[1], R, R, 18), { fill: '#2b67c9', lw: 6 });
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) arrow(IN[0] + dx * 50, IN[1] + dy * 50, IN[0] + dx * 120, IN[1] + dy * 120, '#1b1422', 9);
    tag('ভেতরের কণা: সব দিকে টান', 540, Y + 655, { bg: '#1b1422', fg: '#ffd65a', size: 38 });
    if (t > T.top) {
      shape(ell(TOP[0], TOP[1], R + 4, R + 4, 18), { fill: '#ffd65a', lw: 7 });
      if (t > T.side) { const u = ss(clamp((t - T.side) / .4)); arrow(TOP[0] - 50, TOP[1], TOP[0] - 50 - 90 * u, TOP[1], '#e2453a', 11); arrow(TOP[0] + 50, TOP[1], TOP[0] + 50 + 90 * u, TOP[1], '#e2453a', 11); }
      if (t > T.down) { const u = ss(clamp((t - T.down) / .4)); arrow(TOP[0], TOP[1] + 50, TOP[0], TOP[1] + 50 + 90 * u, '#e2453a', 11); }
      tag('ওপরের কণা: ওপরে কেউ নেই', 540, Y - 80, { bg: '#e2453a', fg: '#fff', size: 40 });
      if (t > T.down + .5) tag('তাই স্তরটা টানটান!', 540, 290, { bg: '#2f9b55', fg: '#fff', size: 48 });
    }
    tag('পানির কণা', 540, 170, { bg: '#1b1422', fg: '#ffd65a', size: 44 });
  }
};
SH.dimple = t => {   // back at the table: Bithi points at the floating needle; a magnifier callout shows the film dented under it, not torn
  const tq = q(t);
  cam(600, 1190, 1.8);
  shop(t);
  bowl(t, BW, TT, { needle: 1 });
  mama(M(t, { x: MX, face: 1, lean: .06, look: [.8, .7], brow: .7, mouth: { o: .12, w: .7, sm: 0 } }));
  bithi(Bi(t, { x: BIX, face: -1, look: [.7, .7], brow: .4, armR: { h: reach(BITHI, BIX, -1, BW + 80, WS - 50), bend: 10 } }));
  glass(t, GX, TT, { nail: 1 });
  table(t);
  // magnifier callout (screen space)
  const z = back(clamp((t - T.shots[4][0] - .2) / .35), 1.3);
  reset(); push(); translate(400, 430); scale(Math.max(.01, z) * .8);
  shape(ell(0, 0, 300, 300, 40), { fill: '#eaf6fc', lw: 9, shade: () => {
    const dep = 18 + 22 * ss(clamp((t - T.dip) / .5)); const S = film(-300, 300, 0, 0, dep);
    fillOnly([...S, [300, 320], [-300, 320]], '#9fd3f0'); stroke(S, 8, { line: '#2b67c9' });
    shape(rr(-150, -10 + dep - 18, 300, 16, 8), { fill: '#4a4f5a', lw: 5 });
  } });
  pop();
  if (t > T.dip) tag('একটু দেবে যায়', 400, 120, { bg: '#2b67c9', fg: '#fff', size: 42 });
  if (t > T.notear) tag('ছেঁড়ে না!', 400, 740, { bg: '#e2453a', fg: '#fff', size: 52 });
};
SH.soap = t => {   // Bithi touches the tailor's marking soap to the water's edge: a ring spreads, the film weakens, the needle tilts and sinks
  const tq = q(t), touched = t >= T.touch, sk = clamp((t - T.sinkN) / .5), gone = t > T.sinkN + .2;
  cam(640, 1180, 1.45);
  shop(t);
  bowl(t, BW, TT, { needle: 1, sink: sk, ring: touched ? t - T.touch : -1, rx0: 96 });
  mama(M(t, { x: MX, face: 1, look: [.8, .7], eyeS: gone ? 1.3 : 1, pupil: gone ? 2.6 : undefined, brow: gone ? 1.2 : .5, mouth: gone ? { o: .5, w: .6, sm: 0 } : { o: 0, w: .8, sm: 0 } }));
  const hx = BW + 104, hy = WS - (touched ? 18 : 70);
  const P = Bi(t, { x: BIX, face: -1, look: [.7, .7], brow: .4, armR: { h: reach(BITHI, BIX, -1, hx, hy), bend: 8 } });
  P.holdR = hp => soapBar(hp); bithi(P);
  boltu(Bo(t, { x: BOX, face: -1, look: [.9, .5], eyeS: gone ? 1.25 : 1, pupil: gone ? 2.6 : undefined, brow: gone ? 1 : .4, mouth: gone ? { o: .55, w: .6, sm: 0 } : { o: 0, w: .8, sm: .2 } }));
  if (sk > 0) bubbles(t, BW, WS, T.sinkN + .1);
  glass(t, GX, TT, { nail: 1 });
  table(t);
  tag('সুই সাবধানে ধরো', 540, 120, { bg: '#1b1422', fg: '#ffd65a', size: 34 });
  if (t > T.lower) tag('সাবান: টান কমে যায়', 540, 250, { bg: '#2b67c9', fg: '#fff', size: 42 });
  if (gone) tag('টুপ! ডুবে গেল', 300, 380, { bg: '#ffd65a', fg: INK, size: 44 });
};
SH.react = t => {   // Boltu delighted; thought bubble: a pond bug standing on the film, little dents under its feet; Bithi smiles; Mama scratches his head
  const tq = q(t), scr = Math.floor(tq * 6) % 2;
  cam(660, 1190, 1.4);
  shop(t);
  bowl(t, BW, TT, {});
  mama(M(t, { x: MX, face: 1, look: [.9, -.1], brow: -.4, mouth: { o: 0, w: .7, sm: -.2 }, headTilt: .08, armL: { h: [40 + scr * 6, -200], bend: -30 } }));
  bithi(Bi(t, { x: BIX, face: 1, look: [.9, -.1], brow: .4, mouth: { o: 0, w: .9, sm: .5 } }));
  boltu(Bo(t, { x: BOX, face: -1, look: [.9, -.3], eyeS: 1.2, pupil: 2.8, brow: 1, mouth: { ...talk('boltu', t), sm: .7 }, armR: { h: [40, -150], bend: 20 } }));
  glass(t, GX, TT, { nail: 1 });
  table(t);
  if (t > T.bug - .3) {
    const z = back(clamp((t - T.bug + .3) / .3), 1.4); reset(); push(); translate(560, 520); scale(Math.max(.01, z) * .9);
    shape(spline([[-360, 0], [-320, -200], [-80, -250], [200, -230], [360, -110], [340, 150], [80, 220], [-260, 200]]), { fill: '#f4f1ea', lw: 7 });
    fillOnly(rect(-320, 0, 640, 170), '#9fd3f0'); stroke([[-320, 0], [320, 0]], 6, { line: '#2b67c9' });
    bug(Math.sin(q(t) * 1.5) * 40, 0, 1, t);
    pop();
    if (t > T.bug + .3) tag('পা রাখে পানির চামড়ায়', 560, 130, { bg: '#ffd65a', fg: INK, size: 40 });
  }
};
SH.scissors = t => {   // Mama turns to the big bowl of clean water with his tailor's scissors, lays them on the water on "ভাসাই", grins and waits (music cut):
                       // they plunge straight to the bottom with bubbles; his grin drains
  const tq = q(t), placed = t >= T.place, sk = clamp((t - T.place - .2) / .35), waited = t > T.cut + .3;
  cam(220, 1180, 1.9);
  shop(t);
  bowl(t, B2, TT, { ring: placed ? t - T.place - .2 : -1, w: 150 });
  const mt = talk('mama', t);
  const P = M(t, { x: MX, face: -1, look: placed ? [.9, .6] : [.6, -.2], brow: waited ? 1 : -.6, eyeS: waited ? 1.2 : 1,
    mouth: mt.talking ? { ...mt, sm: .6 } : waited ? { o: 0, w: .5, sm: -.1 } : { o: .1, w: 1.1, sm: .8 },
    armR: placed ? (t < T.place + .3 ? { h: reach(MAMA, MX, -1, B2 + 70, TT - 72), bend: 10 } : { h: [16, 140], bend: 14 }) : { h: [70, -10], bend: 20 }, armL: { h: [-14, 120], bend: -14 } });
  if (!placed) P.holdR = hp => scissors(hp[0] - 60, hp[1] + 10, Math.PI, .8);
  mama(P);
  if (placed && sk < 1) { g.globalAlpha = 1 - sk; scissors(B2 + 40, TT - 64 + sk * 40, Math.PI + sk * .3, .8); g.globalAlpha = 1; }
  if (sk > 0) bubbles(t, B2, TT - 62, T.place + .3, 6);
  shape(arc(B2, TT - 70, 150, 22, 0, Math.PI, 24), { line: INK, lw: 7 });
  table(t);
  if (waited) tag('ভারী কাঁচি: চামড়া ছিঁড়ে ডুবে যায়', 540, 300, { bg: '#ffd65a', fg: INK, size: 36 });
};
SH.deadpan = t => {   // three-shot: Mama half-lidded, his wet hand dripping; Boltu and Bithi look at him, then at each other
  const swap = t > LN.m3.t1 + .1;
  cam(620, 1200, 1.2);
  shop(t);
  bowl(t, BW, TT, {});
  const P = M(t, { x: MX, face: -1, look: [.6, .3], lid: .55, brow: -.2, mouth: { ...talk('mama', t), sm: -.3 }, armR: { h: [40, 40], bend: 10 } });
  P.holdR = hp => { const u = (t * 1.6) % 1; dot(hp[0], hp[1] + 20 + u * 60, 6, '#9fd3f0'); };
  mama(P);
  bithi(Bi(t, { x: BIX, face: -1, look: swap ? [-.8, -.1] : [.8, -.1], brow: .5, mouth: { o: 0, w: .8, sm: swap ? .5 : .1 } }));
  boltu(Bo(t, { x: BOX, face: -1, look: swap ? [.8, .1] : [.9, -.1], brow: .6, mouth: { o: 0, w: .7, sm: swap ? .5 : 0 } }));
  glass(t, GX, TT, { nail: 1 });
  table(t);
};
SH.puzzle = t => {   // Bithi beside a brim-full glass on the table; a callout shows the water standing in a little dome above the rim with "?"
  const tq = q(t), a = LN.t5.t0, turn = tq > LN.t5.t1 - 1.4;
  cam(760, 1180, 1.6);
  shop(t);
  bithi(Bi(t, { x: BIX, face: -1, look: turn ? [0, 0] : [.7, .6], brow: .5, armR: turn ? { h: [12, 140], bend: 12 } : { h: reach(BITHI, BIX, -1, 610, TT - 200), bend: 10 } }));
  glass(t, 560, TT, { full: 1, dome: true });
  table(t);
  if (t > a + .1) tag('ধাঁধা!', 540, 110, { bg: '#ffd65a', fg: INK, size: 64 });
  if (t > a + .8) {
    const z = back(clamp((t - a - .8) / .3), 1.4); reset(); push(); translate(560, 430); scale(Math.max(.01, z) * .85);
    shape(ell(0, 0, 260, 230, 36), { fill: '#f4f1ea', lw: 7 });
    const h = 200, wt = 110, y = 160;
    fillOnly([[-wt + 8, y - h], [wt - 8, y - h], [wt - 22, y - 6], [-wt + 22, y - 6]], '#bfe6f7');
    fillOnly(spline([[-wt + 6, y - h + 2], [-wt * .6, y - h - 34], [wt * .6, y - h - 34], [wt - 6, y - h + 2]]), '#bfe6f7');
    stroke(spline([[-wt + 4, y - h], [-wt * .6, y - h - 36], [wt * .6, y - h - 36], [wt - 4, y - h]], false), 6, { line: '#2b67c9' });
    shape([[-wt, y - h], [wt, y - h], [wt - 14, y], [-wt + 14, y]], { line: INK, lw: 7 });
    text('?', 170, -80, { font: '800 100px "Baloo"', fill: '#e2453a' });
    pop();
    if (t > a + 1.5) tag('উপচে পড়ে না কেন?', 560, 670, { bg: '#e8d9b8', fg: INK, size: 44 });
  }
};
SH.end = t => {
  cam(540, 960, 1);
  bands(['#7fbfb6', '#76b6ad', '#6cada4'], -100, 2100);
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
    if (THUMB === 'needle') { reset(); translate(540, 960); scale(4.2); fillOnly(ell(0, 6, 66, 9, 20), '#8fc3dc'); for (const r of [90, 115]) stroke(ell(0, 4, r, r * .16, 30), 2.5, { line: '#ffffff' }); shape(rr(-58, -4, 116, 8, 4), { fill: '#4a4f5a', lw: 3 }); shape(ell(49, 0, 6, 3.5, 10), { fill: '#8fc3dc', lw: 2 }); }
    lastSub = null; return;
  }
  const s = T.shots.find(s => t >= s[0] && t < s[1]) || T.shots[T.shots.length - 1];
  SH[s[2]](t);
  lastSub = (s[2] === 'end') ? null : subtitle(t);
};
window.TEXTS = t => { window.render(t); return lastSub ? [{ id: lastSub.text, text: lastSub.text, x0: 60, y0: lastSub.y0, x1: 1020, y1: lastSub.y1 }] : []; };
window.EV = [];
await document.fonts.load('800 54px "Baloo"', 'সাইন্টিফিক বিথী সুই পানি পৃষ্ঠটান চামড়া সাবান কাঁচি ধাঁধা কণা টান');
await document.fonts.ready;
window.READY = true;
