// Scientific Bithi Short 18 × Sci-Fi Sitcom Toon (9:16): "হাতের কি নিজের মগজ আছে?" — reflex action (প্রতিবর্ত ক্রিয়া): the spinal cord orders the hand away before the brain feels the pain.
// No scientist. Setting: a neighbourhood ironing shop (ইস্ত্রির দোকান) in the morning: pale blue plaster, shelves of folded clothes, shirts on a line, a padded ironing table, a smoking coal iron, a doorway onto the lane.
import { clamp, lerp, seg, ss, eo, ei, back, hash, TAU } from '/core/lib.js';
import { W, H, INK, init, frame, g, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, rr, rect, spline, dot, text, reset, bands, noodle } from './toon.js';
import { mama, bithi, boltu, eye, hand, PAL, MAMA, BOLTU, BITHI } from './chars.js';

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
const FLOOR = 1500, TOP = 1330;                       // characters stand behind the ironing table; the table hides everything below TOP
const SKY = '#f6e7b8';

// —— the neighbourhood ironing shop (ইস্ত্রির দোকান) ——
function shop(t, { door = true, line = true } = {}) {
  // pale blue plaster wall, darker dado band, a few cracks
  shape(rect(-1500, -600, 4200, 1700), { fill: '#a9cfdc', lw: 7, shade: () => { stroke([[60, 300], [90, 360], [70, 420]], 3, { line: '#86b0bf' }); stroke([[1000, 820], [1040, 880]], 3, { line: '#86b0bf' }); } });
  shape(rect(-1500, 1100, 4200, 300), { fill: '#6f9fb3', lw: 7 });
  // wooden shelves with stacks of folded clothes (left)
  for (const [sy, cols] of [[620, ['#e2453a', '#f4f1ea', '#2b67c9', '#f5b81c']], [860, ['#2f9b55', '#f4f1ea', '#c98a5a', '#7a4a28']]]) {
    shape(rect(-260, sy, 560, 26), { fill: '#8a5a32', lw: 6 });
    cols.forEach((c, i) => { for (let k = 0; k < 3; k++) shape(rr(-230 + i * 130, sy - 34 - k * 34, 110, 32, 8), { fill: k % 2 ? c : (i % 2 ? '#f4f1ea' : c), lw: 5 }); });
  }
  // clothesline with shirts on hangers (they sway a little: ambient)
  if (line) {
    stroke([[-400, 380], [1700, 400]], 5, { line: '#5a4a3a' });
    [[420, '#f4f1ea'], [640, '#f08aa0'], [880, '#7ec4f2']].forEach(([x, c], i) => {
      push(); translate(x, 386); rotate(Math.sin(q(t) * 2 + i) * .04);
      stroke(arc(0, -14, 14, 14, Math.PI, Math.PI * 2.2, 8), 4, { line: '#8a9096' });
      shape([[-70, 10], [0, -2], [70, 10], [110, 60], [80, 80], [70, 60], [66, 200], [-66, 200], [-70, 60], [-80, 80], [-110, 60]], { fill: c, lw: 6, shade: () => fillOnly(rect(20, 0, 100, 210), 'rgba(0,0,0,.12)', { boil: .2 }) });
      for (const yy of [50, 100, 150]) dot(0, yy, 5, '#8a9096');
      pop();
    });
  }
  // doorway on the right: the bright lane outside, a rickshaw wheel passing
  if (door) {
    shape(rect(1180, 300, 380, 1100), { fill: SKY, lw: 8, shade: () => {
      fillOnly(rect(1180, 980, 380, 420), '#b9b2a2', { boil: .3 });
      const rx = 1180 + ((t * 160) % 700) - 150; stroke(arc(rx, 1060, 70, 70, 0, TAU, 20), 6); stroke([[rx - 70, 1060], [rx + 70, 1060]], 3); stroke([[rx, 990], [rx, 1130]], 3);
    } });
  }
  // a bare bulb on its wire
  stroke([[1040, -600], [1040, 250]], 4); shape(ell(1040, 285, 26, 34, 16), { fill: '#fff3b0', lw: 5 }); shape(rr(1026, 238, 28, 24, 4), { fill: '#8a9096', lw: 4 });
}
// the padded ironing table in front of the cast (drawn after the characters, so it hides their legs)
function table(t, { gam = true } = {}) {
  shape(rect(-1500, TOP, 4200, 40), { fill: '#f4f1ea', lw: 7, shade: () => { for (let x = -1500; x < 2700; x += 60) fillOnly(rect(x, TOP, 12, 40), '#9cc0e8', { boil: .2 }); } });
  shape(rect(-1500, TOP + 40, 4200, 700), { fill: '#8a5a32', lw: 7, shade: () => { for (let x = -1500; x < 2700; x += 160) stroke([[x, TOP + 40], [x, TOP + 740]], 3, { line: '#74492a' }); } });
  if (gam) shape([[420, TOP + 2], [600, TOP + 2], [595, TOP + 105], [560, TOP + 95], [520, TOP + 112], [470, TOP + 96], [425, TOP + 108]], {   // Mama's red-check gamchha draped over the edge
    fill: PAL.gam, lw: 6, shade: () => { for (let k = 0; k < 4; k++) fillOnly(rect(420, TOP + 20 + k * 26, 190, 5), '#ffffff', { boil: .2 }); for (let k = 0; k < 4; k++) fillOnly(rect(440 + k * 46, TOP, 5, 120), '#ffffff', { boil: .2 }); } });
}
// coal iron (কয়লার ইস্ত্রি): (x, y) = centre of the sole on the table; the wooden grip centre is at (x - 5, y - 115)
function iron(x, y, s = 1, { glow = 1, smoke = true, t = 0 } = {}) {
  push(); translate(x, y); scale(s);
  if (smoke) for (let i = 0; i < 2; i++) { const u = (t * .45 + i / 2) % 1; g.globalAlpha = .45 * (1 - u); stroke(spline([[-40 + i * 30, -90 - u * 160], [-25 + i * 30 + Math.sin(u * 6) * 14, -150 - u * 160], [-40 + i * 30, -210 - u * 160]], false), 6, { line: '#d9d4c8' }); g.globalAlpha = 1; }
  shape(rect(-96, -14, 206, 14), { fill: '#2a2a30', lw: 6 });
  shape(spline([[-92, -14], [112, -14], [70, -50], [-60, -78], [-92, -66]]), { fill: '#55555e', lw: 7, shade: () => fillOnly(rect(-100, -40, 220, 30), '#3f3f47', { boil: .3 }) });
  for (const vx of [-50, -10, 30]) shape(ell(vx, -36, 9, 9, 10), { fill: (Math.floor(t * 6 + vx) % 2) ? '#ff7a1a' : '#ffb000', lw: 4 });
  stroke([[-58, -74], [-52, -118]], 7); stroke([[44, -54], [42, -118]], 7);
  shape(rr(-66, -132, 122, 28, 12), { fill: '#a8742f', lw: 6 });
  pop();
}
const GRIP = (x, y, s = 1) => [x - 5 * s, y - 118 * s];
function newspaper(hp, ang = 0, s = 1) {   // rolled newspaper held in the middle; the soft end points along ang
  push(); translate(hp[0], hp[1]); rotate(ang); scale(s);
  shape(rr(-60, -30, 200, 60, 22), { fill: '#efeadb', lw: 6, shade: () => { fillOnly(rect(-10, -30, 60, 26), '#55555e', { boil: .2 }); for (const yy of [8, 18]) for (const xx of [-40, 10, 60, 100]) fillOnly(rect(xx, yy, 34, 5), '#8a8478', { boil: .2 }); fillOnly(rect(70, -24, 50, 22), '#9a9488', { boil: .2 }); } });
  shape(ell(140, 0, 14, 30, 14), { fill: '#d9d2bf', lw: 5, shade: () => stroke(arc(140, 0, 7, 16, 0, TAU, 10), 3) });
  pop();
}
const paperTip = (hp, ang, s = 1) => [hp[0] + Math.cos(ang) * 145 * s, hp[1] + Math.sin(ang) * 145 * s];
function shirt(hp, s = 1) {   // a folded shirt carried flat in one hand
  push(); translate(hp[0], hp[1]); scale(s);
  shape(rr(-70, -16, 140, 34, 8), { fill: '#7ec4f2', lw: 5, shade: () => fillOnly(rect(-70, 6, 140, 12), '#5aa6d8', { boil: .2 }) });
  shape([[-20, -16], [0, -4], [20, -16]], { fill: '#f4f1ea', lw: 4 });
  pop();
}
function speed(x, y, ang, k) {   // speed lines behind a snapping hand
  if (k < 0 || k > .35) return; g.globalAlpha = 1 - k / .35;
  for (let i = -1; i <= 1; i++) { const ox = Math.cos(ang + Math.PI / 2) * i * 26, oy = Math.sin(ang + Math.PI / 2) * i * 26; stroke([[x + ox - Math.cos(ang) * 40, y + oy - Math.sin(ang) * 40], [x + ox - Math.cos(ang) * 170, y + oy - Math.sin(ang) * 170]], 6); }
  g.globalAlpha = 1;
}
function sizzle(x, y, k) {   // little hot "ছ্যাঁৎ" burst at the contact point
  if (k < 0 || k > .5) return; const s = 1 - k / .5;
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, d = 20 + 60 * (1 - s); stroke([[x + Math.cos(a) * d, y + Math.sin(a) * d], [x + Math.cos(a) * (d + 30 * s), y + Math.sin(a) * (d + 30 * s)]], 6, { line: '#ff7a1a' }); }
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

// back-shoulder version of reach() (the arm drawn behind the body)
const reachB = (D, x, face, wx, wy, s = 1, y = FLOOR) => { const sx = x - face * D.shW * s, sy = y - D.shY * s; return [(wx - sx) * face / s, (wy - sy) / s]; };
const IX = 600;                                          // where the iron stands on the table in the shop shots

// —— shots ——
const SH = {};
SH.open = t => {   // HOOK: frame-1 absurd still (Mama, tongue out, pressing his gamchha with a huge smoking coal iron); 0.28 s his flattening fingers touch the iron's side,
                   // 0.36 s the hand SNAPS back while his face still hasn't noticed; 0.8 s the face catches up ("উফ!"); 2.9 s cut closer: he glares at his own hand
  const tq = q(t), touched = t >= T.touch, jerked = t >= T.jerk, felt = t >= T.feel, close = t >= 2.9;
  const ix = touched ? IX + 18 : IX + Math.sin(t * 9) * 18;
  if (!close) cam(440, 1140, 1.7); else cam(400, 1040, 2.25);
  shop(t);
  iron(ix, TOP, 1, { t });
  const touchPt = [ix - 96, TOP - 36];
  let armL;
  if (!touched) armL = { h: reachB(MAMA, 360, 1, lerp(ix - 240, touchPt[0] - 8, ss(clamp(t / T.touch))), TOP - 20), bend: -10 };
  else if (!jerked) armL = { h: reachB(MAMA, 360, 1, touchPt[0] - 8, touchPt[1]), bend: -10 };
  else if (!close) armL = { h: [-130, -110], bend: -30 };
  else armL = { h: [-120, -150], bend: -20 };          // holds the guilty hand up beside his head
  const armR = close ? { h: [40, 70], bend: 14, fist: true } : { h: reach(MAMA, 360, 1, ...GRIP(ix, TOP)), bend: 16 };
  const mt = talk('mama', t);
  const P = M(t, { x: 360, look: close ? [-.9, -.6] : (felt ? [-.6, -.6] : [.7, .7]), eyeS: felt && !close ? 1.35 : 1, pupil: felt && !close ? 2.8 : undefined, brow: close ? -1 : (felt ? 1.3 : -.3),
    headTilt: felt && !close ? -.06 : .04, mouth: mt.talking ? { ...mt, sm: close ? -.3 : 0 } : (felt ? { o: .5, w: .6, sm: 0 } : { o: .18, w: .55, sm: .4 }), armL, armR,
    nerv: felt && !close ? .5 : 0 });
  mama(P);
  table(t);
  if (!close) { speed(360 - 74 - 130, FLOOR - 318 - 110, -Math.PI * .75, t - T.jerk); sizzle(touchPt[0], touchPt[1], t - T.touch); }
  if (!close && t > T.jerk && t < 2.9) tag('আগে হাত সরল…', 540, 300, { bg: '#f4f1ea', fg: INK, size: 46 });
  if (!close && t > T.feel + .3 && t < 2.9) tag('…পরে ব্যথা!', 540, 400, { bg: '#e2453a', fg: '#fff', size: 46 });
};
SH.boltuQ = t => {   // two-shot: Boltu, carrying a folded shirt, points at Mama's hand and teases; Mama blows on his fingers and turns to him
  const tq = q(t);
  cam(570, 1200, 1.45);
  shop(t);
  iron(IX - 40, TOP, .9, { t });
  const blow = Math.sin(tq * 9) > 0;
  const P = M(t, { x: 300, face: 1, look: [.9, -.1], brow: .4, armL: { h: [70, -140], bend: -30 }, mouth: { o: blow ? .1 : 0, w: .35, sm: 0 } }); mama(P);
  const B = Bo(t, { x: 820, face: -1, look: [.9, -.1], brow: .8, mouth: { ...talk('boltu', t), sm: .5 }, armL: { h: [150, -40], bend: 10 }, armR: { h: [30, 70], bend: 10 } });
  B.holdR = hp => shirt(hp, .9); boltu(B);
  table(t);
};
SH.enter = t => {   // Bithi walks in from the lane with a rolled newspaper; on "দেখো!" she points at Mama's hand
  const tq = q(t), u = seg(t, T.shots[2][0], T.shots[2][0] + 1.4), point = tq > LN.t1.t1 - .9;
  cam(700, 1230, 1.3);
  shop(t);
  iron(IX - 40, TOP, .9, { t });
  const P = M(t, { x: 300, face: 1, look: [.9, -.1], brow: .5, armL: { h: [40, -120], bend: -30 }, mouth: { o: 0, w: .8, sm: -.2 } }); mama(P);
  boltu(Bo(t, { x: 640, face: 1, look: [.9, -.2], brow: .5, mouth: { o: 0, w: .8, sm: .4 } }));
  const bx = lerp(1420, 980, eo(u));
  const B = Bi(t, { x: bx, face: -1, look: [.7, -.1], brow: .4, legL: walk(tq, u > 0 && u < 1)[0], legR: walk(tq, u > 0 && u < 1)[1],
    armR: point ? { h: [150, -60], bend: 10 } : { h: [12, 140], bend: 12 } });
  B.holdL = hp => newspaper(hp, 1.6, .8); bithi(B);
  table(t);
};
// —— the demonstration: the reflex arc board ——
function along(pts, u) {   // point at fraction u along a polyline
  const L = []; let tot = 0; for (let i = 0; i < pts.length - 1; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); L.push(d); tot += d; }
  let d = clamp(u) * tot; for (let i = 0; i < L.length; i++) { if (d <= L[i]) { const k = d / L[i]; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } d -= L[i]; }
  return pts[pts.length - 1];
}
function pulse(pts, t, a, b, col) {
  if (t < a) return; const u = clamp((t - a) / (b - a));
  for (let j = 0; j < 4; j++) { const p = along(pts, u - j * .035); if (u - j * .035 < 0) break; shape(ell(p[0], p[1], 20 - j * 4, 20 - j * 4, 14), { fill: col, lw: 4, alpha: 1 - j * .22 }); }
}
const SENS = spline([[185, 1062], [300, 1120], [450, 1020], [540, 905]], false, 10);
const MOTO = spline([[540, 840], [470, 770], [390, 820], [345, 905]], false, 10);
const UP = [[540, 880], [540, 360]];
SH.arc = t => {
  const tq = q(t), z = back(clamp((t - T.shots[3][0]) / .4), 1.2);
  cam(540, 960, lerp(.85, 1, z));
  bands(['#f4ecd8', '#efe5cc', '#eadfc2'], -200, 2200);
  reset(); cam(540, 960, lerp(.85, 1, z));
  // brain
  const flash = t > T.pain && Math.floor(tq * 8) % 2 === 0;
  shape(spline([[400, 260], [430, 180], [520, 150], [620, 160], [690, 220], [690, 310], [600, 350], [470, 345]]), { fill: flash ? '#ffd65a' : '#f2a7b8', lw: 7, shade: () => {
    for (const p of [[[450, 220], [500, 260], [470, 300]], [[540, 180], [560, 240], [520, 300]], [[610, 200], [640, 260], [600, 320]]]) stroke(spline(p, false), 5, { line: '#c9708a' }); } });
  // backbone + spinal cord
  for (let y = 390; y < 1250; y += 92) shape(rr(486, y, 108, 72, 18), { fill: '#e8d6b0', lw: 6 });
  shape(rr(522, 350, 36, 900, 16), { fill: '#f7e3a1', lw: 6 });
  shape(spline([[505, 860], [540, 838], [575, 860], [575, 900], [540, 912], [505, 900]]), { fill: '#c9b8d8', lw: 5 });   // grey matter where the message turns round
  // nerves (drawn as dashed paths)
  g.setLineDash([18, 14]); stroke(SENS, 9, { line: '#2b67c9', boil: .3 }); stroke(MOTO, 9, { line: '#e2453a', boil: .3 }); g.setLineDash([]);
  // the arm and the hot iron
  iron(150, 1185, .8, { t, smoke: true });
  const yk = clamp((t - T.yank) / .12), hx = lerp(200, 255, yk), hy = lerp(1045, 880, yk);
  shape(noodle([450, 880], [hx, hy], lerp(-20, 20, yk), 74, 58), { fill: PAL.skinT, lw: 7 });
  const mus = t > T.m1 && t < T.m1 + .8;
  shape(ell(lerp(345, 355, yk), lerp(915, 870, yk), 52, 30, 20, lerp(-.65, -1.4, yk)), { fill: mus ? '#ff4d6d' : '#e46a7e', lw: 6 });
  hand(hx, hy, Math.atan2(hy - 880, hx - 450), 32, PAL.skinT);
  speed(hx, hy, -Math.PI / 2 + .3, t - T.yank);
  if (t > T.skin && t < T.yank) sizzle(185, 1075, (t - T.skin) % .5);
  // messages
  pulse(SENS, t, T.s0, T.s1, '#3f8cff');
  pulse(MOTO, t, T.m0, T.m1, '#ff5a4d');
  if (t > T.b0) { const u = clamp((t - T.b0) / (T.b1 - T.b0)); const p = along(UP, u); if (u < 1) shape(ell(p[0], p[1], 16, 16, 12), { fill: '#f5b81c', lw: 4 }); }
  // labels (screen space)
  tag('মগজ', 830, 250, { bg: '#f2a7b8', fg: INK, size: 44 });
  if (t > T.skin) tag('চামড়া: গরম!', 250, 1265, { bg: '#ffd65a', fg: INK, size: 40 });
  if (t > T.s0) tag('স্নায়ু', 300, 1180, { bg: '#2b67c9', fg: '#fff', size: 38 });
  if (t > T.s1 - .4) tag('সুষুম্নাকাণ্ড', 820, 870, { bg: '#f7e3a1', fg: INK, size: 42 });
  if (t > T.m0) tag('পেশি', 250, 800, { bg: '#e46a7e', fg: '#fff', size: 38 });
  if (t > T.yank) { const zz = back(clamp((t - T.yank) / .3), 1.4); tag('হাত সরাও!', 300, 640, { bg: '#e2453a', fg: '#fff', size: Math.round(54 * Math.min(1.15, zz)) }); }
  if (t > T.pain) { const zz = back(clamp((t - T.pain) / .3), 1.4); tag('উফ! ব্যথা!', 300, 400, { bg: '#ffd65a', fg: INK, size: Math.round(48 * Math.min(1.15, zz)) }); }
};
SH.name = t => {   // three-shot: Bithi names it and counts three facts on her fingers; Mama shakes his stinging hand; Boltu watches Bithi
  const tq = q(t), C = T.chips, n = C.filter(c => t > c).length;
  cam(620, 1230, 1.3);
  shop(t);
  iron(IX - 60, TOP, .85, { t, smoke: false });
  const shake = Math.sin(tq * 14) * 30;
  mama(M(t, { x: 300, face: 1, look: [.9, -.1], brow: .6, armL: { h: [40 + shake, -110], bend: -30 }, mouth: { o: 0, w: .7, sm: -.1 } }));
  boltu(Bo(t, { x: 640, face: 1, look: [.9, -.3], brow: .6, mouth: { o: 0, w: .8, sm: .5 } }));
  const B = Bi(t, { x: 940, face: -1, look: [.8, -.1], brow: .5, armR: n >= 2 ? { h: [70, -120], bend: 14 } : { h: [12, 140], bend: 12 } });
  B.holdL = hp => newspaper(hp, 1.6, .8); bithi(B);
  table(t);
  if (n >= 1) { const zz = back(clamp((t - C[0]) / .3), 1.4); tag('প্রতিবর্ত ক্রিয়া', 540, 230, { bg: '#2b67c9', fg: '#fff', size: Math.round(60 * Math.min(1.15, zz)) }); }
  if (n >= 2) tag('খুব দ্রুত', 540, 345, { bg: '#ffd65a', fg: INK, size: 42 });
  if (n >= 3) tag('ইচ্ছার বাইরে', 540, 440, { bg: '#f4f1ea', fg: INK, size: 42 });
  if (n >= 4) tag('বিপদ থেকে বাঁচায়', 540, 535, { bg: '#2f9b55', fg: '#fff', size: 42 });
  if (t > C[3] + .5) tag('গরম জিনিস ছুঁয়ে পরীক্ষা কোরো না!', 540, 640, { bg: '#e2453a', fg: '#fff', size: 34 });
};
SH.ask = t => {   // Boltu turns to Bithi and asks; she lifts the rolled newspaper ("আলতো টোকা")
  const tq = q(t), lift = tq > LN.t4.t0 + .3;
  cam(790, 1130, 2.3);
  shop(t);
  boltu(Bo(t, { x: 640, face: 1, look: [.9, -.3], brow: .7, mouth: { ...talk('boltu', t), sm: .3 }, armR: { h: [40, 20], bend: 20 } }));
  const B = Bi(t, { x: 930, face: -1, look: [.8, .1], brow: .4, armL: lift ? { h: [40, -150], bend: -16 } : { h: [-12, 140], bend: -12 } });
  B.holdL = hp => newspaper(hp, lift ? -1.2 : 1.6, .8); bithi(B);
  table(t, { gam: false });
};
// —— knee-jerk inserts: side view of a leg hanging from the bench, Bithi's hand taps just below the kneecap ——
function kneeShot(t, tap, who) {
  const k = t - tap, kickA = (who === 'mama' ? .95 : .7) * (k > .06 ? Math.exp(-(k - .06) * 2.5) * Math.sin(Math.PI * clamp((k - .06) / .55)) * (k < .61 ? 1 : 0) + (k > .61 ? -.08 * Math.exp(-(k - .61) * 4) * Math.sin((k - .61) * 12) : 0) : 0);
  const KZ = 1.45; cam(600, 900, KZ);
  bands(['#a9cfdc', '#a9cfdc', '#6f9fb3'], -400, 2400);
  reset(); cam(600, 900, KZ);
  shape(rect(-200, 880, 1400, 60), { fill: '#a8742f', lw: 7 }); shape(rect(-200, 940, 1400, 50), { fill: '#8a5a32', lw: 7 });   // the bench
  for (const x of [120, 900]) shape(rect(x, 990, 50, 600), { fill: '#74492a', lw: 6 });
  const knee = [560, 820], L = 430, skin = who === 'mama' ? PAL.skinM : PAL.skinB, skinS = who === 'mama' ? PAL.skinMs : PAL.skinBs;
  const foot = [knee[0] + Math.sin(kickA) * L, knee[1] + Math.cos(kickA) * L];
  shape(noodle(knee, foot, 0, 96, 70), { fill: skin, lw: 7, shade: () => fillOnly(rect(knee[0] + 10, 0, 200, 2000), skinS, { boil: .3 }) });
  // foot + sandal (Mama's flies off at the top of his kick)
  const fang = kickA, flyK = who === 'mama' ? clamp((k - .22) / .9) : 0;
  push(); translate(foot[0], foot[1]); rotate(-fang);
  shape(spline([[-36, -20], [20, -26], [96, -8], [100, 16], [-40, 18]]), { fill: skin, lw: 6 });
  pop();
  if (flyK <= 0 || flyK >= 1) { if (flyK <= 0) { push(); translate(foot[0], foot[1]); rotate(-fang); shape(rr(-46, 14, 156, 18, 8), { fill: PAL.sandal, lw: 6 }); pop(); } }
  else { push(); translate(lerp(foot[0], 1250, flyK), lerp(foot[1], 200, flyK) - Math.sin(flyK * Math.PI) * 300); rotate(flyK * 12); shape(rr(-80, -14, 160, 28, 12), { fill: PAL.sandal, lw: 6 }); stroke(arc(10, -14, 40, 26, Math.PI, TAU, 10), 8, { line: '#5a3418' }); pop(); }
  // thigh on the bench, covered by shorts (Boltu) or the checked lungi pulled up to just above the knee (Mama)
  shape(noodle([-150, 830], knee, 0, 120, 110), { fill: skin, lw: 7 });
  shape(ell(knee[0] + 30, knee[1] + 10, 34, 40, 16), { fill: skin, lw: 6 });   // kneecap
  if (who === 'mama') shape(rect(-200, 760, 680, 130), { fill: PAL.lungiG, lw: 7, shade: () => { for (let x = -200; x < 480; x += 26) fillOnly(rect(x, 760, 12, 130), PAL.lungiR, { boil: .2 }); for (let y = 770; y < 890; y += 26) fillOnly(rect(-200, y, 680, 7), '#f2e2c4', { boil: .2 }); } });
  else shape(rect(-200, 768, 620, 124), { fill: PAL.shorts, lw: 7, shade: () => fillOnly(rect(-200, 850, 620, 42), PAL.shortsS, { boil: .3 }) });
  // Bithi's hand with the rolled newspaper: raised → down to the soft spot below the kneecap → straight back up
  const contact = [knee[0] + 62, knee[1] + 70], ang = 2.45;
  const down = k < -.45 ? 0 : k < 0 ? ss((k + .45) / .45) : Math.max(0, 1 - k / .25);
  const tip = [lerp(contact[0] + 140, contact[0], down), lerp(contact[1] - 230, contact[1], down)];
  const hp = [tip[0] - Math.cos(ang) * 145 * .9, tip[1] - Math.sin(ang) * 145 * .9];
  shape(noodle([1250, 300], hp, 30, 44, 36), { fill: PAL.skinT, lw: 6 });
  shape(noodle([1250, 300], [lerp(1250, hp[0], .45), lerp(300, hp[1], .45)], 14, 60, 56), { fill: PAL.shirt, lw: 6 });
  newspaper(hp, ang, .9);
  hand(hp[0], hp[1], Math.atan2(hp[1] - 300, hp[0] - 1250), 26, PAL.skinT, { fist: true });
  if (k > -.05 && k < .25) sizzle(contact[0], contact[1], k + .25);
  tag('আলতো টোকা', 820, 1080, { bg: '#f4f1ea', fg: INK, size: 40 });
  if (k > .25) tag(who === 'mama' ? 'ইচ্ছার বাইরে!' : 'পা নিজেই লাফাল!', 540, 250, { bg: '#ffd65a', fg: INK, size: 50 });
}
SH.kneeB = t => kneeShot(t, T.tapB, 'boltu');
SH.kneeM = t => kneeShot(t, T.tapM, 'mama');
SH.laugh = t => {   // reaction close-up: Boltu delighted by his own jumping leg
  cam(640, 1190, 4.0);
  shop(t, { line: false });
  boltu(Bo(t, { x: 640, face: 1, look: [-.3, .6], eyeS: 1.3, pupil: 2.6, brow: -.6, mouth: { o: .75, w: 1, sm: .9 } }));
};
SH.order = t => {   // Mama (seated, framed from the chest up) leans over and orders his own knee not to move, finger wagging down
  const tq = q(t);
  cam(400, 1080, 2.8);
  shop(t, { door: false });
  const wag = Math.sin(tq * 12) * 20;
  mama(M(t, { x: 380, face: 1, lean: .12, look: [.6, .9], brow: -1, mouth: { ...talk('mama', t), sm: -.3 }, armR: { h: [130 + wag, 90], bend: -10 }, armL: { h: [-20, 104], bend: -14 } }));
};
SH.pause = t => {   // cold pause (music cut): big close-up, Mama stares down at the knee that disobeyed, then slowly up to camera
  const tq = q(t), a = T.shots.find(s => s[2] === 'pause')[0], up = ss(clamp((t - a - .5) / .6));
  cam(390, 1000, 2.6);
  shop(t, { door: false, line: false });
  mama(M(t, { x: 380, face: 1, look: [lerp(.5, 0, up), lerp(.9, 0, up)], eyeS: 1.1, brow: .3, mouth: { o: 0, w: .7, sm: -.2 }, armR: { h: [16, 150], bend: 14 } }));
};
SH.deadpan = t => {   // "…হাঁটুটাও মগজওয়ালা।" Mama flat, half-lidded; Boltu and Bithi exchange a look; the flown sandal drops onto his head
  cam(630, 1230, 1.3);
  shop(t);
  iron(IX - 60, TOP, .85, { t, smoke: false });
  const look = t > LN.m3.t1 - .1, dk = clamp((t - LN.m3.t1 - .05) / .35);
  mama(M(t, { x: 330, face: 1, look: [.5, .4], lid: .55, brow: -.3, mouth: { ...talk('mama', t), sm: -.5 }, sq: dk > .95 && dk < 1 ? .95 : 1 }));
  if (dk > 0) { push(); translate(330, lerp(-200, FLOOR - 410 - 104, ei(dk))); rotate(dk >= 1 ? .15 : dk * 6); shape(rr(-80, -14, 160, 28, 12), { fill: PAL.sandal, lw: 6 }); stroke(arc(10, -14, 40, 26, Math.PI, TAU, 10), 8, { line: '#5a3418' }); pop(); }
  boltu(Bo(t, { x: 650, face: 1, look: look ? [.9, -.4] : [-.8, 0], lid: .4, mouth: { o: 0, w: .7, sm: .2 } }));
  const B = Bi(t, { x: 930, face: -1, look: look ? [.9, .3] : [.9, 0], lid: .3, mouth: { o: 0, w: .8, sm: .5 } }); B.holdL = hp => newspaper(hp, 1.6, .8); bithi(B);
  table(t);
};
SH.puzzle = t => {   // Bithi asks the puzzle; thought bubble: a paper ball flies at an eye and the eyelid snaps shut by itself
  const tq = q(t), a = LN.t5.t0;
  cam(440, 1150, 1.5);
  shop(t, { door: false, line: false });
  const turn = tq > LN.t5.t1 - 1.6;
  const B = Bi(t, { x: 300, face: 1, look: turn ? [0, 0] : [.7, -.5], brow: .5, armR: turn ? { h: [12, 140], bend: 12 } : { h: [90, -130], bend: 20 } }); B.holdL = hp => newspaper(hp, 1.6, .7); bithi(B);
  table(t, { gam: false });
  if (t > a + .1) tag('ধাঁধা!', 540, 120, { bg: '#ffd65a', fg: INK, size: 64 });
  if (t > a + .8) {
    const z = back(clamp((t - a - .8) / .3), 1.4); reset(); push(); translate(640, 410); scale(z * .85);
    shape(spline([[-330, 0], [-300, -170], [-100, -210], [140, -200], [330, -110], [320, 120], [100, 190], [-220, 170]]), { fill: '#f4f1ea', lw: 7 });
    const cyc = ((t - a - .8) % 2.2) / 2.2, bx = lerp(260, -40, clamp(cyc / .55)), shut = cyc > .42 && cyc < .7;
    push(); translate(-120, -10);
    shape(ell(0, 0, 120, 70, 30), { fill: '#fff', lw: 6, shade: () => { dot(10, 0, 30, '#5a3a1a'); dot(10, 0, 14); if (shut) fillOnly(rect(-140, -90, 280, 180), PAL.skinT, { boil: .3 }); } });
    if (shut) stroke(arc(0, 0, 120, 70, .15, Math.PI - .15, 18), 6);
    for (let i = -2; i <= 2; i++) stroke([[i * 40, -70], [i * 46, -95]], 5);
    pop();
    if (cyc < .62) shape(spline([[bx - 34, -10], [bx - 10, -36], [bx + 26, -26], [bx + 34, 6], [bx + 6, 32], [bx - 28, 22]]), { fill: '#efeadb', lw: 5 });
    text('?', 220, -110, { font: '800 100px "Baloo"', fill: '#e2453a' });
    pop();
    if (t > a + 1.6) tag('এটাও কি প্রতিবর্ত ক্রিয়া?', 660, 640, { bg: '#e8d9b8', fg: INK, size: 40 });
  }
};
SH.end = t => {
  cam(540, 960, 1);
  bands(['#a9cfdc', '#b6d7e2', '#c4dfe8'], -100, 2100);
  const pu0 = back(clamp((t - T.VEND) / .4), 1.6);
  reset(); push(); translate(540, 900); scale(Math.max(.01, pu0) * 1.8); iron(0, 0, 1, { t }); pop();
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
    if (THUMB === 'mama') mama(M(0, { x: 540, look: [-.6, -.6], eyeS: 1.35, pupil: 2.8, brow: 1.3, mouth: { o: .6, w: .6, sm: 0 }, blink: false, armL: { h: [-10, -150], bend: -30 }, armR: { h: [70, -60], bend: 14 } }));
    if (THUMB === 'iron') { reset(); translate(540, 1200); scale(3.2); iron(0, 0, 1, { t: .3, smoke: true }); }
    lastSub = null; return;
  }
  const s = T.shots.find(s => t >= s[0] && t < s[1]) || T.shots[T.shots.length - 1];
  SH[s[2]](t);
  lastSub = (s[2] === 'end') ? null : subtitle(t);
};
window.TEXTS = t => { window.render(t); return lastSub ? [{ id: lastSub.text, text: lastSub.text, x0: 60, y0: lastSub.y0, x1: 1020, y1: lastSub.y1 }] : []; };
window.EV = [];
await document.fonts.load('800 54px "Baloo"', 'সাইন্টিফিক বিথী সুষুম্নাকাণ্ড প্রতিবর্ত ক্রিয়া');
await document.fonts.ready;
window.READY = true;
