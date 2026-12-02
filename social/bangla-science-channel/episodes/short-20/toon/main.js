// Scientific Bithi Short 20 × Sci-Fi Sitcom Toon (9:16): "বরফ পানিতে ডোবে না কেন?" — water expands when it freezes, so ice is less dense than water and floats, with about 9/10 under the water line.
// No scientist. Setting: a fish arot (মাছের আড়ত) on a river ghat at dawn: brick ghat wall, country boat drifting, ice blocks on jute sacks, fish baskets, a blue water drum, orange fish crates.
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
const FLOOR = 1500, TOP = 1400;                       // the cast stand behind a row of fish crates; the crates hide everything below TOP
const DX = 560, DW = 320, RY = 1240, WL = RY + 6;      // the blue water drum (brim-full): centre x, width, rim y, water line
const BW = 210, REST = 30;                             // the ice block: width; height above water at rest (1/10 of its 300 px height)
const BN = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);

// —— the fish arot (মাছের আড়ত) on a river ghat at dawn ——
function arot(t, { sun = true } = {}) {
  bands(['#ffd9a8', '#ffcaa2', '#f9b8a4'], -900, 660);
  if (sun) shape(ell(930, 640, 90, 90, 30), { fill: '#ffe27a', lw: 6 });
  shape(rect(-1500, 630, 4200, 30), { fill: '#6fae5a', lw: 6 });                       // far bank
  shape(rect(-1500, 660, 4200, 300), { fill: '#7fb8d6', lw: 6, shade: () => {
    for (let i = 0; i < 14; i++) { const x = ((i * 233 + t * 18) % 2400) - 900, y = 700 + (i % 5) * 50; stroke([[x, y], [x + 70, y]], 4, { line: '#a9d4ea' }); }
  } });
  // a country boat (নৌকা) with a bamboo canopy drifting on the river (ambient)
  const bx = 1000 - t * 7;
  shape(spline([[bx - 170, 790], [bx - 120, 840], [bx + 120, 840], [bx + 170, 790], [bx, 815]]), { fill: '#7a4a28', lw: 6 });
  shape(spline([[bx - 70, 812], [bx - 60, 752], [bx + 50, 752], [bx + 60, 812]]), { fill: '#c9a25a', lw: 5, shade: () => { for (let k = -50; k <= 40; k += 22) stroke([[bx + k, 758], [bx + k + 4, 810]], 3, { line: '#a8833f' }); } });
  // the ghat's brick wall and the wet concrete floor of the arot
  shape(rect(-1500, 960, 4200, 340), { fill: '#c2704a', lw: 7, shade: () => {
    for (let y = 1000; y < 1300; y += 44) stroke([[-1500, y], [2700, y]], 3, { line: '#a35a38' });
    for (let y = 980, r = 0; y < 1300; y += 44, r++) for (let x = -1500 + (r % 2) * 50; x < 2700; x += 100) stroke([[x, y - 20], [x, y + 22]], 3, { line: '#a35a38' });
  } });
  shape(rect(-1500, 1300, 4200, 1200), { fill: '#9aa3a8', lw: 7 });
  // stacked ice blocks on jute sacks (right) and round bamboo baskets of silver fish (left)
  shape(rect(860, 1150, 420, 60), { fill: '#c9a25a', lw: 6 });
  for (const [x, y] of [[880, 1060], [1000, 1060], [1120, 1060], [940, 970], [1060, 970]]) shape(rr(x, y, 112, 90, 8), { fill: '#d4f0fb', lw: 6, shade: () => stroke([[x + 18, y + 18], [x + 50, y + 18]], 5, { line: '#ffffff' }) });
  for (const x of [-120, 120]) {
    shape(ell(x, 1200, 120, 34, 30), { fill: '#b88a4a', lw: 6 });
    for (let k = -3; k <= 3; k++) shape(ell(x + k * 28, 1186 - Math.abs(k) * 2, 30, 9, 12, .3), { fill: '#c9d3da', lw: 3.5 });
  }
  // a bamboo pole with a bulb still on from the night
  stroke([[1200, 300], [1200, 1300]], 22, { line: '#c9a25a' }); stroke([[1200, 300], [1200, 1300]], 4);
  stroke([[1200, 520], [1110, 520], [1110, 580]], 4); shape(ell(1110, 600, 22, 26, 14), { fill: '#fff6b0', lw: 5 });
}
// a row of orange plastic fish crates in front (drawn after the characters, hides their legs)
function crates(t) {
  for (let x = -1500; x < 2700; x += 260) {
    shape(rr(x, TOP + 10, 250, 400, 10), { fill: '#e0602f', lw: 7, shade: () => { for (let k = 0; k < 4; k++) shape(rr(x + 30 + k * 50, TOP + 60, 30, 90, 8), { fill: '#b8461d', lw: 4 }); } });
    shape(ell(x + 70, TOP + 8, 36, 12, 12, -.3), { fill: '#c9d3da', lw: 4 }); shape([[x + 100, TOP + 0], [x + 124, TOP - 14], [x + 122, TOP + 12]], { fill: '#c9d3da', lw: 4 });
  }
}
// the water drum: back (inside + water surface) and the front wall
function drumBack(t) {
  shape(ell(DX, RY, DW / 2, 26, 40), { fill: '#1f5aa0', lw: 7 });
  shape(ell(DX, WL, DW / 2 - 10, 21, 40), { fill: '#4fa3d1', lw: 3, shade: () => stroke([[DX - 110, WL + 4], [DX - 70, WL + 4]], 3, { line: '#a9d4ea' }) });
}
function drumFront(t) {
  shape([...arc(DX, RY, DW / 2, 26, 0, Math.PI, 24), [DX - DW / 2, 1700], [DX + DW / 2, 1700]], { fill: '#2f7fd1', lw: 7, shade: () => {
    for (const y of [RY + 70, RY + 140]) stroke(arc(DX, y, DW / 2, 24, .1, Math.PI - .1, 20), 5, { line: '#1f5aa0' });
    fillOnly(rect(DX + 70, RY + 30, 60, 400), '#256cb8', { boil: .2 });
  } });
  stroke(arc(DX, RY, DW / 2, 26, 0, Math.PI, 24), 7);
}
// the ice block in the drum: only the part above water is drawn (hv = height above the water line); ring = ripple strength
function ice(t, hv, { cx = DX, rough = false, ring = 0 } = {}) {
  if (hv > 0.5) {
    const x0 = cx - BW / 2, x1 = cx + BW / 2, y = WL - hv;
    const top = rough ? [[x0, y + 4], [x0 + 40, y - 3], [x0 + 80, y + 5], [x0 + 130, y - 2], [x0 + 170, y + 4], [x1, y]] : [[x0, y], [x1, y]];
    shape([[x0, WL], ...top, [x1, WL]], { fill: '#cfefff', lw: 6, shade: () => { fillOnly(rect(x1 - 50, y, 50, hv), '#a6dcf5', { boil: .2 }); stroke([[x0 + 22, y + 10], [x0 + 22, Math.min(WL - 4, y + 40)]], 5, { line: '#ffffff' }); } });
    shape([[x0, y], [x1, y], [x1 + 18, y - 13], [x0 + 18, y - 13]], { fill: '#e8f8ff', lw: 5 });
  }
  if (ring > .02) for (const k of [1, 2]) { g.globalAlpha = ring / k; stroke(arc(cx, WL + 4, BW / 2 + 20 * k * (1 + ring), 9 + 4 * k, .15, Math.PI - .15, 16), 4, { line: '#ffffff' }); g.globalAlpha = 1; }
}
// height above water after a push or a chop: big bob that settles to REST
const bobUp = (u, A = 170) => u < 0 ? 0 : REST + A * Math.exp(-3.5 * u) * Math.sin(8 * u) - REST * Math.exp(-7 * u);
const idle = t => REST + 2.5 * Math.sin(q(t) * 2.2);
// splash drops: from (x0,y0) toward (x1,y1) over d seconds starting at t0
function splash(t, t0, x0, y0, x1, y1, d = .45, n = 7) {
  const u = (t - t0) / d; if (u < 0 || u > 1) return;
  for (let i = 0; i < n; i++) {
    const s = .7 + hash(i * 3.1) * .6, x = lerp(x0, x1 + (hash(i) - .5) * 80, u * s), y = lerp(y0, y1 + (hash(i + 5) - .5) * 60, u * s) - Math.sin(Math.PI * Math.min(1, u * s)) * (90 + 50 * hash(i + 9));
    shape(spline([[x, y - 14], [x + 8, y + 3], [x, y + 11], [x - 8, y + 3]]), { fill: '#bfe9ff', lw: 4 });
  }
}
const drip = (x, y, u) => shape(spline([[x, y + u * 40 - 12], [x + 7, y + u * 40 + 3], [x, y + u * 40 + 10], [x - 7, y + u * 40 + 3]]), { fill: '#bfe9ff', lw: 4 });
// props
const cube = (hp, s = 1) => { push(); translate(hp[0] + 6, hp[1] - 26); scale(s); shape(rr(-24, -24, 48, 48, 6), { fill: '#cfefff', lw: 5, shade: () => stroke([[-12, -12], [4, -12]], 4, { line: '#fff' }) }); pop(); };
function bottle(x, y, s = 1, { frozen = 0, level = .62 } = {}) {   // (x, y) = bottle base centre; frozen 0..1 bulges the walls and raises the level
  push(); translate(x, y); scale(s);
  const bw = 70 + 10 * frozen, H0 = 250, lv = level + .08 * frozen;
  const body = spline([[-bw, 0], [-bw - 6 * frozen, -H0 * .5], [-bw + 4, -H0 * .82], [-28, -H0 * .95], [-26, -H0 * 1.1], [26, -H0 * 1.1], [28, -H0 * .95], [bw - 4, -H0 * .82], [bw + 6 * frozen, -H0 * .5], [bw, 0]]);
  shape(body, { fill: '#eaf6ff', lw: 6, shade: () => fillOnly(rect(-bw - 10, -H0 * lv, (bw + 10) * 2, H0 * lv), frozen > .5 ? '#d6f1ff' : '#5fb2e0', { boil: .2 }) });
  if (frozen > .5) for (let k = 0; k < 5; k++) stroke([[-40 + k * 20, -20 - k * 30], [-20 + k * 20, -40 - k * 30]], 4, { line: '#ffffff' });
  shape(rr(-30, -H0 * 1.2, 60, 30, 6), { fill: '#e2453a', lw: 5 });
  g.setLineDash([12, 10]); stroke([[-bw - 30, -H0 * .62], [bw + 30, -H0 * .62]], 4, { line: '#e2453a' }); g.setLineDash([]);
  pop();
}
function hammer(hp, a) {   // ice hammer: wooden handle from the hand along angle a, steel head with a spike at the end
  push(); translate(hp[0], hp[1]); rotate(a);
  shape(rr(-14, -9, 130, 18, 8), { fill: '#a0703a', lw: 5 });
  shape([[110, -34], [136, -34], [136, 30], [150, 44], [124, 30], [110, 30]], { fill: '#9aa3ad', lw: 5 });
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
const MX = 330;                                        // Mama stands left of the drum facing right
SH.open = t => {   // HOOK: frame-1 absurd still: Mama, teeth gritted, pressing the ice block under the water with his palm; 0.30 s it shoots up and splashes his face;
                   // 2.6 s cut closer: he knocks on the floating block, listening for the "balloon" inside
  const tq = q(t), up = t >= T.pop, close = t >= T.close, mt = talk('mama', t);
  const hv = up ? bobUp(t - T.pop) : 0;
  if (!close) {
    cam(520, 1150, 2.0);
    arot(t, { sun: false });
    drumBack(t); ice(t, hv, { ring: up ? Math.exp(-(t - T.pop) * 2) : 0 });
    const shut = up && t < T.pop + .7;
    const press = { h: reach(MAMA, MX, 1, 500, WL - hv - 4), bend: 10 }, brace = { h: [100, -60], bend: -20 };
    mama(M(t, { x: MX, face: 1, lean: up ? 0 : .06, look: [.8, .5], lid: shut ? .85 : undefined, brow: up ? .9 : -1, eyeS: up && !shut ? 1.3 : 1, pupil: up && !shut ? 2.6 : undefined,
      mouth: mt.talking ? { ...mt, sm: -.2 } : up ? { o: .5, w: .6, sm: -.2 } : { o: .15, w: 1.1, sm: -.5 },
      armR: up ? { h: [70, -150], bend: 20 } : press, armL: up ? { h: [-50, -150], bend: -20 } : brace, sweat: up ? undefined : (t * 2) % 1 }));
    splash(t, T.pop, 520, WL - 60, 390, 1090, .45);
    if (t > T.pop + .45) for (let i = 0; i < 3; i++) drip(360 + i * 26, 1060 + i * 18, ((t - T.pop - .45 + i * .3) % 1.2) / 1.2);
    drumFront(t); crates(t);
    if (t > T.pop + .6) tag('চাপ দিলেও ভেসে ওঠে!', 540, 320, { bg: '#ffd65a', fg: INK, size: 48 });
  } else {
    cam(470, 1080, 2.4);
    arot(t, { sun: false });
    drumBack(t); const h = bobUp(t - T.pop); ice(t, h);
    const kn = [T.close + .35, T.close + .75, T.close + 1.15].some(k => tq >= k && tq < k + .17);
    mama(M(t, { x: MX, face: 1, look: [.8, .6], brow: -.6, headTilt: .12, mouth: { ...mt, sm: -.1 },
      armR: { h: reach(MAMA, MX, 1, 470, WL - h - (kn ? 6 : 40)), bend: 10, fist: true }, armL: { h: [-14, 120], bend: -14 } }));
    for (let i = 0; i < 2; i++) drip(360 + i * 26, 1060 + i * 18, ((t + i * .4) % 1.2) / 1.2);
    drumFront(t); crates(t);
  }
};
SH.boltuQ = t => {   // two-shot across the drum: Boltu turns a small ice cube in his fingers, looks at it, then asks Mama; Mama turns to him, drying his face with the gamchha end
  const tq = q(t), a = LN.b1.t0, toM = tq > a + 1.4;
  cam(590, 1170, 1.65);
  arot(t);
  drumBack(t); ice(t, idle(t));
  mama(M(t, { x: MX, face: 1, look: [.9, -.1], brow: .3, mouth: { o: 0, w: .7, sm: -.1 }, armL: { h: [60, -170], bend: -30 } }));
  const B = Bo(t, { x: 830, face: -1, look: toM ? [.8, -.1] : [.3, -.6], brow: .7, armR: { h: [40, -100], bend: 30 } });
  B.holdR = hp => cube(hp, 1); boltu(B);
  drumFront(t); crates(t);
};
SH.enter = t => {   // Bithi walks in from the right carrying a frozen bottle; on "দেখো!" she holds it up; Mama and Boltu turn to her
  const tq = q(t), u = seg(t, T.shots[2][0], T.shots[2][0] + 1.4), show = tq > T.dekho - .3;
  cam(660, 1220, 1.35);
  arot(t);
  drumBack(t); ice(t, idle(t));
  mama(M(t, { x: MX, face: 1, look: [.9, -.1], brow: .5, mouth: { o: 0, w: .8, sm: -.2 } }));
  boltu(Bo(t, { x: 790, face: 1, look: [.9, -.2], brow: .5, mouth: { o: 0, w: .8, sm: .2 } }));
  const bx = lerp(1300, 960, eo(u)), wk = walk(tq, u > 0 && u < 1);
  const B = Bi(t, { x: bx, face: -1, look: show ? [.2, -.7] : [.7, -.1], brow: .4, legL: wk[0], legR: wk[1], armR: show ? { h: [50, -130], bend: 16 } : { h: [20, 130], bend: 12 } });
  B.holdR = hp => bottle(hp[0], hp[1] + (show ? 40 : 120), .38, { frozen: 1 }); bithi(B);
  drumFront(t); crates(t);
};
// —— demonstration 1: two identical bottles on a balance; one frozen (volume up, same weight); then molecules (density) ——
SH.board = t => {
  const tq = q(t), z = back(clamp((t - T.shots[3][0]) / .4), 1.2), fz = ss(clamp((t - T.vol - .1) / .7));
  cam(540, 960, lerp(.85, 1, z)); bands(['#eaf4f8', '#e2eff5', '#d9eaf2'], -200, 2200); reset(); cam(540, 960, lerp(.85, 1, z));
  // balance: pivot, beam (level), two pans
  shape([[540, 640], [600, 860], [480, 860]], { fill: '#8a5a32', lw: 6 }); shape(rr(400, 860, 280, 30, 8), { fill: '#8a5a32', lw: 6 });
  stroke([[230, 640], [850, 640]], 14, { line: '#8a5a32' }); stroke([[230, 640], [850, 640]], 4); dot(540, 640, 12);
  for (const x of [270, 810]) { stroke([[x - 60, 760], [x, 640], [x + 60, 760]], 4); shape(spline([[x - 110, 760], [x + 110, 760], [x + 70, 800], [x - 70, 800]]), { fill: '#c9a25a', lw: 6 }); }
  bottle(270, 760, .9, {});
  bottle(810, 760, .9, { frozen: fz });
  tag('পানি', 270, 820 + 20, { bg: '#2b67c9', fg: '#fff', size: 38 });
  tag(fz > .5 ? 'জমে বরফ' : 'পানি', 810, 840, { bg: fz > .5 ? '#7ec4f2' : '#2b67c9', fg: fz > .5 ? INK : '#fff', size: 38 });
  if (t > T.weight + .1) tag('একই ওজন', 540, 950, { bg: '#ffd65a', fg: INK, size: 44 });
  if (t > T.vol + .6) { tag('আয়তন বাড়ে!', 810, 330, { bg: '#e2453a', fg: '#fff', size: 44 }); arrow(810, 470, 810, 395, '#e2453a', 12); }
  tag('কাচের বোতলে পানি জমিয়ো না: ফেটে যায়!', 540, 140, { bg: '#1b1422', fg: '#ffd65a', size: 34 });
  if (t > T.dens) {   // molecule boxes: water packed close, ice in an open lattice with gaps
    const zz = back(clamp((t - T.dens) / .3), 1.3); push(); translate(540, 1150); scale(zz); translate(-540, -1150);
    for (const [x, ic] of [[290, false], [790, true]]) {
      shape(rr(x - 170, 1020, 340, 230, 16), { fill: ic ? '#e8f8ff' : '#cfe8f7', lw: 6 });
      if (!ic) for (let i = 0; i < 24; i++) dot(x - 140 + (i % 6) * 56 + (hash(i) - .5) * 14, 1050 + Math.floor(i / 6) * 50 + (hash(i + 3) - .5) * 12, 16, '#2b67c9');
      else for (const [cx, cy] of [[x - 80, 1135], [x + 80, 1135]]) for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, b = (k + 1) / 6 * TAU; stroke([[cx + Math.cos(a) * 62, cy + Math.sin(a) * 62], [cx + Math.cos(b) * 62, cy + Math.sin(b) * 62]], 4, { line: '#7ec4f2' }); dot(cx + Math.cos(a) * 62, cy + Math.sin(a) * 62, 16, '#2b67c9'); }
    }
    pop();
    tag('পানি: ঘন', 290, 1290 - 20, { bg: '#2b67c9', fg: '#fff', size: 34 }); tag('বরফ: ফাঁকা ফাঁকা', 790, 1270, { bg: '#7ec4f2', fg: INK, size: 34 });
  }
  if (t > T.dens + .5) tag(t > T.flo ? 'ঘনত্ব কম → পানিতে ভাসে' : 'বরফের ঘনত্ব কম', 540, 245, { bg: '#2f9b55', fg: '#fff', size: 44 });
};
// —— demonstration 2: a glass of water, an ice block floating with 9 of 10 parts under the water line ——
SH.tenth = t => {
  const tq = q(t), z = back(clamp((t - T.shots[4][0]) / .4), 1.2), bob = Math.sin(q(t) * 2.4) * 3;
  cam(540, 960, lerp(.85, 1, z)); bands(['#f4ecd8', '#efe5cc', '#eadfc2'], -200, 2200); reset(); cam(540, 960, lerp(.85, 1, z));
  const WY = 700, X0 = 410, BH = 400, top = WY - 40 + bob;
  shape(rect(260, 300, 560, 980), { fill: '#f4fbff', lw: 8 });
  fillOnly(rect(268, WY, 544, 572), '#7fc4e8'); stroke([[260, WY], [820, WY]], 5, { line: '#2b67c9' });
  const n = t < T.nine ? 0 : Math.min(10, 1 + Math.floor((t - T.nine) / .12));
  shape(rect(X0, top, 260, BH), { fill: '#d8f3ff', lw: 6 });
  for (let k = 0; k < 10; k++) {
    if (k >= n) continue; const y = top + k * 40;
    fillOnly(rect(X0 + 4, y + 3, 252, 34), k === 0 ? '#ffd65a' : 'rgba(43,103,201,.45)', { boil: .2 });
    stroke([[X0, y + 40], [X0 + 260, y + 40]], 3); text(BN(k === 0 ? 1 : k), X0 + 130, y + 21, { font: '800 30px "Baloo"', fill: k === 0 ? INK : '#fff' });
  }
  shape(rect(X0, top, 260, BH), { line: INK, lw: 6 });
  if (n >= 10) { tag('উপরে ১ ভাগ', 690, 520, { bg: '#ffd65a', fg: INK, size: 40 }); arrow(690, 560, 640, top + 14, '#ffb000', 10); tag('পানির নিচে ৯ ভাগ', 540, 1180, { bg: '#2b67c9', fg: '#fff', size: 44 }); }
  tag('বরফ পুরোটা ভাসে না', 540, 200, { bg: '#1b1422', fg: '#ffd65a', size: 44 });
};
SH.tip = t => {   // back at the drum, close: Boltu bends over the drum and peeks at the little tip above the water, delighted
  cam(620, 1160, 2.2);
  arot(t);
  drumBack(t); ice(t, idle(t));
  boltu(Bo(t, { x: 830, face: -1, lean: .1, look: [.7, .8], eyeS: 1.25, pupil: 2.6, brow: .9, mouth: { ...talk('boltu', t), sm: .7 }, armR: { h: reach(BOLTU, 830, -1, 705, RY + 2), bend: 8 }, armL: { h: [-20, 100], bend: -12 } }));
  drumFront(t); crates(t);
  if (t > LN.b2.t0 + .4) tag('মাথাটুকুই উপরে!', 600, 840, { bg: '#ffd65a', fg: INK, size: 40 });
};
SH.chop = t => {   // Mama raises the ice hammer (scheming), knocks the tip off at T.chop (music cut); the block bobs up and a NEW tip rises; his grin drains
  const tq = q(t), struck = t >= T.chop;
  const hv = !struck ? idle(t) : t < T.rise ? 0 : REST * .9 * ss(clamp((t - T.rise) / .6)) + 2 * Math.sin((t - T.rise) * 9) * Math.exp(-(t - T.rise) * 3);
  cam(520, 1110, 1.9);
  arot(t);
  drumBack(t); ice(t, hv, { rough: struck, ring: struck ? Math.exp(-(t - T.chop) * 2.5) : 0 });
  const wind = tq > T.chop - .4 && !struck, hit = struck && t < T.chop + .5;
  const after = struck && !hit, hp = hit ? [470, 1225] : wind ? [380, 930] : after ? [430, 1190] : [420, 990];
  const P = M(t, { x: MX, face: 1, look: hit || struck ? [.8, .6] : [.9, -.1], eyeS: t > T.rise + .3 ? 1.3 : 1, pupil: t > T.rise + .3 ? 2.6 : undefined,
    brow: struck ? (t > T.rise + .3 ? 1.2 : -.5) : -.8, mouth: talk('mama', t).talking ? { ...talk('mama', t), sm: .5 } : t > T.rise + .3 ? { o: 0, w: .5, sm: -.1 } : { o: .1, w: 1.1, sm: .8 },
    armR: { h: reach(MAMA, MX, 1, hp[0], hp[1]), bend: 12, fist: true }, armL: { h: [-14, 120], bend: -14 } });
  P.holdR = h => hammer(h, hit ? -.1 : after ? Math.PI / 2 - .2 : -Math.PI / 2 - (wind ? .9 : .3)); mama(P);
  if (struck) {   // the knocked-off tip flies right and away
    const u = t - T.chop, cx = 600 + u * 700, cy = WL - 60 - 500 * u + 900 * u * u;
    if (cy < 1500) { push(); translate(cx, cy); rotate(u * 9); shape(rr(-50, -18, 100, 36, 6), { fill: '#e8f8ff', lw: 5 }); pop(); }
    if (u < .2) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; stroke([[540 + Math.cos(a) * 30, WL - 30 + Math.sin(a) * 30], [540 + Math.cos(a) * 60, WL - 30 + Math.sin(a) * 60]], 5, { line: '#ffffff' }); }
  }
  drumFront(t); crates(t);
  if (t > T.rise + .7) tag('আবার ১ ভাগ উপরে!', 540, 760, { bg: '#ffd65a', fg: INK, size: 46 });
};
SH.deadpan = t => {   // three-shot: Mama, hammer hanging, half-lidded deadpan; Boltu and Bithi look at him, then at each other
  const a = LN.m3.t0, swap = t > LN.m3.t1 + .1;
  cam(620, 1200, 1.45);
  arot(t);
  drumBack(t); ice(t, idle(t) * .9, { rough: true });
  const P = M(t, { x: MX, face: 1, look: [.3, .5], lid: .55, brow: -.2, mouth: { ...talk('mama', t), sm: -.3 }, armR: { h: [24, 130], bend: 10 } });
  P.holdR = h => hammer(h, Math.PI / 2 - .2); mama(P);
  boltu(Bo(t, { x: 800, face: -1, look: swap ? [-.8, -.1] : [.8, -.1], brow: .6, mouth: { o: 0, w: .7, sm: swap ? .5 : 0 } }));
  bithi(Bi(t, { x: 950, face: -1, look: swap ? [.8, .2] : [.8, -.1], brow: .5, mouth: { o: 0, w: .8, sm: swap ? .5 : .1 } }));
  drumFront(t); crates(t);
};
SH.puzzle = t => {   // Bithi at the arot; thought bubble: a frozen pond in winter, ice on top, fish swimming below; "?"
  const tq = q(t), a = LN.t5.t0;
  cam(470, 1180, 1.6);
  arot(t);
  const turn = tq > LN.t5.t1 - 1.6;
  bithi(Bi(t, { x: 300, face: 1, look: turn ? [0, 0] : [.7, -.5], brow: .5, armR: turn ? { h: [12, 140], bend: 12 } : { h: [90, -130], bend: 20 } }));
  crates(t);
  if (t > a + .1) tag('ধাঁধা!', 540, 120, { bg: '#ffd65a', fg: INK, size: 64 });
  if (t > a + .7) {
    const z = back(clamp((t - a - .7) / .3), 1.4); reset(); push(); translate(650, 440); scale(z * .85);
    shape(spline([[-340, 0], [-310, -190], [-100, -230], [150, -220], [340, -120], [330, 140], [100, 210], [-230, 190]]), { fill: '#f4f1ea', lw: 7 });
    fillOnly(rect(-290, -170, 580, 330), '#2f5f9a');
    fillOnly(rect(-290, -170, 580, 60), '#d8f3ff'); stroke([[-290, -110], [290, -110]], 4);
    fillOnly(spline([[-290, -170], [-200, -200], [-120, -170]]), '#ffffff'); fillOnly(spline([[120, -170], [210, -205], [290, -170]]), '#ffffff');
    for (let i = 0; i < 3; i++) { const fx = -200 + ((t * 60 + i * 170) % 400), fy = -20 + i * 50; shape(ell(fx, fy, 30, 14, 14), { fill: '#f08a24', lw: 4 }); shape([[fx - 28, fy], [fx - 50, fy - 14], [fx - 50, fy + 14]], { fill: '#f08a24', lw: 4 }); }
    text('?', 240, 40, { font: '800 90px "Baloo"', fill: '#ffd65a' });
    pop();
    if (t > a + 1.6) tag('নিচের মাছ বাঁচে কেন?', 650, 690, { bg: '#e8d9b8', fg: INK, size: 40 });
  }
};
SH.end = t => {
  cam(540, 960, 1);
  bands(['#ffd9a8', '#ffcaa2', '#f9b8a4'], -100, 2100);
  const pu0 = back(clamp((t - T.VEND) / .4), 1.6);
  reset(); push(); translate(540, 900); scale(Math.max(.01, pu0));
  shape(spline([[-230, -40], [230, -40], [190, 120], [-190, 120]]), { fill: '#2f7fd1', lw: 7 });
  shape(ell(0, -40, 230, 30, 30), { fill: '#4fa3d1', lw: 6 });
  const b = Math.sin(t * 5) * 6; shape(rr(-60, -100 + b, 120, 64, 8), { fill: '#d8f3ff', lw: 6 });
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
    if (THUMB === 'ice') { reset(); translate(540, 1150); scale(2.4); translate(-DX, -RY); drumBack(0); ice(0, 150, { ring: .8 }); splash(.2, 0, DX - 40, WL - 150, DX - 220, WL - 260, .45, 9); splash(.2, 0, DX + 40, WL - 150, DX + 220, WL - 260, .45, 9); drumFront(0); }
    lastSub = null; return;
  }
  const s = T.shots.find(s => t >= s[0] && t < s[1]) || T.shots[T.shots.length - 1];
  SH[s[2]](t);
  lastSub = (s[2] === 'end') ? null : subtitle(t);
};
window.TEXTS = t => { window.render(t); return lastSub ? [{ id: lastSub.text, text: lastSub.text, x0: 60, y0: lastSub.y0, x1: 1020, y1: lastSub.y1 }] : []; };
window.EV = [];
await document.fonts.load('800 54px "Baloo"', 'সাইন্টিফিক বিথী বরফ পানি ঘনত্ব আয়তন ভাগ ধাঁধা ০১২৩৪৫৬৭৮৯');
await document.fonts.ready;
window.READY = true;
