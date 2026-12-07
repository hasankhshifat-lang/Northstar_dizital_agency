// The Overthinking Pad, episode 2026-12-07: "Why Unfinished Tasks Won't Leave Your Head (Zeigarnik Effect)".
// Storyboard + drawings per scene (purpose, shot, sfx per scene). Row 0 = cold open (payoff first: awake in bed with a
// half-finished task circling your head; the ending glides back to it), rows 1-5 = chapters 1-5.
// Recurring objects: the open loop (a pen circle with a gap that closes in yellow when a plan is made), task slips, the plan
// card (WHEN / WHERE / HOW). Set "Why Your Brain Won't Let It Go" 1/3.
const BW = 1600, BH = 900, GX = 1800, GY = 1150;
const blk = (row, col, w = BW, h = BH) => [1500 + (col - 1) * GX, row * GY, w, h];
const banner = row => [-200, row * GY + 180, 1400, 560];
const WARM = 'rgba(255,205,40,0.42)';

// ---------- shared parts ----------
function tag(L, x, y, text, size, t0, o = {}) {   // dark-outlined label box with text
  const ctx = L.G.ctx; ctx.save(); ctx.font = `${size}px ${o.f || 'KB'}`; const w = ctx.measureText(text).width + size * 1.1; ctx.restore();
  const h = size * 1.5, x0 = o.align === 'left' ? x : x - w / 2;
  L.box(x0, y - h / 2, w, h, t0, 0.22, { r: 14, tint: o.tint || null, shadow: o.shadow ?? true });
  return L.TXT(text, x0 + w / 2, y + size * 0.34, size, { f: o.f || 'KB', align: 'center' }, t0 + 0.2, o.td ?? null);
}
function numDot(L, cx, cy, n, t0, r = 40) { const c = L.ell(cx, cy, r, r, 0, L.TAU, 30); L.FILL(c, t0); L.MRK([c], { col: L.YEL, w: 12 }, t0 + 0.1, 0.1); L.INK_(c, { closed: true, w: 3, amp: 0.5 }, t0, 0.14); return L.TXT(String(n), cx, cy + r * 0.42, r * 1.25, { f: 'KB', align: 'center' }, t0 + 0.14, 0.2); }
function heart(L, hx, hy, t0, w = 7) { L.MST(L.bez([hx, hy + 30], [hx - 40, hy - 20], [hx - 10, hy - 50], [hx, hy - 20]).concat(L.bez([hx, hy - 20], [hx + 10, hy - 50], [hx + 40, hy - 20], [hx, hy + 30])), { w, col: L.YELD }, t0, 0.3); }
// a bed seen from the side, the sleeper on their back. x = headboard, y = floor. returns a person-like {head, end}
function bed(L, x, y, w, t0, o = {}) {
  const k = o.k || 1, s = o.s || 1, r = 44 * s;
  const hb = [[x, y], [x, y - 250 * s], [x + 26 * s, y - 250 * s], [x + 26 * s, y]];
  L.FILL(hb, t0); L.MRK([hb], { col: L.GRY2, w: 10 }, t0 + 0.06, 0.06); L.INK_(hb, { closed: true, w: 3, amp: 0.4 }, t0, 0.12 * k);
  const mat = L.rrect(x + 26 * s, y - 120 * s, w, 46 * s, 12 * s);
  L.FILL(mat, t0 + 0.1); L.INK_(mat, { closed: true, w: 3, amp: 0.6 }, t0 + 0.1, 0.16 * k);
  L.INK_(L.line(x + w + 10 * s, y - 74 * s, x + w + 10 * s, y), { w: 3, amp: 0.3, passes: 1 }, t0 + 0.2, 0.05);
  const hx = x + 100 * s, hy = y - 120 * s - r * 0.8;
  const pil = L.ell(hx - 6 * s, y - 128 * s, 70 * s, 26 * s, 0, L.TAU, 36);
  L.FILL(pil, t0 + 0.2); L.INK_(pil, { closed: true, w: 2.6, amp: 0.5 }, t0 + 0.2, 0.1 * k);
  let t = L.head(hx, hy, r, t0 + 0.28, { hair: o.hair || 'tuft', kind: o.kind || 'neutral', look: o.look || [0, -1], k: 0.8 * k, you: o.you });
  const bl = L.bez([x + 150 * s, y - 120 * s], [x + 170 * s, y - 210 * s], [x + w * 0.6, y - 200 * s], [x + w + 20 * s, y - 150 * s]).concat([[x + w + 30 * s, y - 92 * s], [x + 140 * s, y - 92 * s]]);
  L.FILL(bl, t); L.MRK([bl], { col: o.you ? L.YEL : L.GRY, w: 16 }, t + 0.1, 0.12); L.INK_(bl, { closed: true, w: 3, amp: 0.7 }, t, 0.2 * k);
  for (let i = 0; i < 3; i++) L.INK_(L.quad([x + (260 + i * 120) * s, y - 190 * s + i * 4], [x + (300 + i * 120) * s, y - 150 * s], [x + (290 + i * 120) * s, y - 100 * s]), { w: 1.8, amp: 0.4, passes: 1, alpha: 0.5 }, t + 0.2 + i * 0.04, 0.06);
  return { head: [hx, hy, r], end: t + 0.3 * k };
}
// the projector beam from the head to a "memory screen" on the ceiling; inner(t) draws what plays on it
function memScreen(L, x, y, w, h, t0, o = {}) {
  const b = L.rrect(x, y, w, h, 16);
  L.FILL(b, t0); L.MRK([b], { col: 'rgba(255,205,40,0.16)', w: 18, edge: false }, t0 + 0.1, 0.2);
  L.INK_(b, { closed: true, w: 3, amp: 1, dash: o.dash || null }, t0, 0.24);
  if (o.from) { const [fx, fy] = o.from; L.MRK([[[fx, fy], [x + w * 0.08, y + h], [x + w * 0.92, y + h]]], { col: WARM, w: 24, ang: 1.2, edge: false }, t0 + 0.15, 0.35); }
  if (o.rec !== false) { const c = L.ell(x + 34, y + 30, 11, 11, 0, L.TAU, 16); L.MRK([c], { col: L.YELD, w: 8, edge: false }, t0 + 0.3, 0.05); L.TXT('REPLAY', x + 54, y + 42, 30, { f: 'KB' }, t0 + 0.32, 0.3); }
  return t0 + 0.4;
}
// the party memory: you mid-sentence, a listener reacting (drawn small inside the screen)
function partyMemory(L, x, y, s, t0, o = {}) {
  const A = L.person(x, y, s, t0, { pose: 'wave', you: true, kind: o.kind || 'grin', look: [1, 0], hair: 'tuft', k: 0.6 });
  const B = L.person(x + 170 * s, y, s, t0 + 0.2, { pose: 'hold', kind: 'neutral', look: [-1, 0], hair: 'long', k: 0.6 });
  L.cup(B.hand[1][0], B.hand[1][1] - 14 * s, 0.45 * s, t0 + 0.35);
  L.bubble(x - 40 * s, y - 330 * s, 150 * s, 70 * s, t0 + 0.35, { text: o.text || 'ha... wait', size: 22 * s, tail: [x + 6 * s, y - 210 * s], shadow: false });
  if (o.react !== false) L.react(B, o.react ?? t0 + 0.9, { kind: 'shock', look: [-1, 0] });
  return { A, B };
}
function filmStrip(L, x, y, n, fw, fh, t0, o = {}) {   // a horizontal strip of n frames with sprocket holes
  const W = n * fw + 20, b = [[x, y], [x + W, y], [x + W, y + fh + 40], [x, y + fh + 40]];
  L.FILL(b, t0); L.MRK([b], { col: L.GRY2, w: 12 }, t0 + 0.1, 0.12); L.INK_(b, { closed: true, w: 3, amp: 0.6 }, t0, 0.2);
  for (let i = 0; i < n; i++) {
    const fx = x + 10 + i * fw, fr = L.rrect(fx + 6, y + 20, fw - 12, fh, 6); L.FILL(fr, t0 + 0.2 + i * 0.05); L.INK_(fr, { closed: true, w: 2.2, amp: 0.3, passes: 1 }, t0 + 0.2 + i * 0.05, 0.06);
    for (let q = 0; q < 3; q++) { L.INK_(L.rrect(fx + 10 + q * fw / 3, y + 5, 12, 9, 2), { closed: true, w: 1.6, amp: 0.1, passes: 1 }, t0 + 0.25, 0.02); L.INK_(L.rrect(fx + 10 + q * fw / 3, y + fh + 26, 12, 9, 2), { closed: true, w: 1.6, amp: 0.1, passes: 1 }, t0 + 0.25, 0.02); }
    if (o.frame) o.frame(fx + fw / 2, y + 20 + fh / 2, i, t0 + 0.3 + i * 0.08);
  }
  return t0 + 0.4 + n * 0.08;
}
function keys(L, cx, cy, s, t0) {
  const ring = L.ell(cx, cy, 22 * s, 22 * s, 0, L.TAU, 24); L.INK_(ring, { closed: true, w: 3, amp: 0.3, passes: 1 }, t0, 0.08);
  const kb = L.ell(cx + 40 * s, cy + 24 * s, 18 * s, 18 * s, 0, L.TAU, 20); L.FILL(kb, t0 + 0.08); L.MRK([kb], { col: L.GRY2, w: 8 }, t0 + 0.1, 0.04); L.INK_(kb, { closed: true, w: 2.6, amp: 0.2, passes: 1 }, t0 + 0.08, 0.06);
  L.INK_([[cx + 54 * s, cy + 36 * s], [cx + 110 * s, cy + 84 * s], [cx + 100 * s, cy + 96 * s], [cx + 92 * s, cy + 86 * s], [cx + 84 * s, cy + 92 * s]], { w: 3, amp: 0.2, passes: 1 }, t0 + 0.12, 0.08);
  return t0 + 0.22;
}
// a dial: arc from 180° to 360°, value v in 0..1 sets the needle; optional warning light
function gauge(L, cx, cy, r, t0, o = {}) {
  const v = o.v ?? 0.7;
  const arc = L.ell(cx, cy, r, r, Math.PI, L.TAU, 50); const face = arc.concat([[cx + r, cy], [cx - r, cy]]);
  L.FILL(face, t0); L.dropShadow(face, 8, 9, t0 + 0.2, 0.08); L.INK_(arc, { w: 3.4, amp: 0.5 }, t0, 0.24); L.INK_(L.line(cx - r, cy, cx + r, cy), { w: 3, amp: 0.4, passes: 1 }, t0 + 0.1, 0.1);
  L.MST(L.ell(cx, cy, r * 0.82, r * 0.82, Math.PI * 1.05, Math.PI * 1.32, 20), { w: 12, col: L.GRYD }, t0 + 0.2, 0.15);
  for (let i = 0; i <= 8; i++) { const a = Math.PI + i * Math.PI / 8; L.INK_(L.line(cx + Math.cos(a) * r * 0.86, cy + Math.sin(a) * r * 0.86, cx + Math.cos(a) * r * 0.98, cy + Math.sin(a) * r * 0.98), { w: 2.4, amp: 0.1, passes: 1 }, t0 + 0.2 + i * 0.02, 0.02); }
  if (o.lo) L.TXT(o.lo, cx - r * 0.72, cy - 18, r * 0.16, { f: 'PH', align: 'center', col: L.INK2 }, t0 + 0.3, 0.3);
  if (o.hi) L.TXT(o.hi, cx + r * 0.72, cy - 18, r * 0.16, { f: 'PH', align: 'center', col: L.INK2 }, t0 + 0.35, 0.3);
  const needle = (vv, t, cover) => { const a = Math.PI + vv * Math.PI; if (cover) L.COVER(L.ell(cx, cy - r * 0.32, r * 0.74, r * 0.4, 0, L.TAU, 40).map(([px, py]) => [px, Math.min(py, cy - 6)]), t); L.INK_(L.line(cx, cy, cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72), { w: 5, amp: 0.2, passes: 1 }, t, 0.1); const hub = L.ell(cx, cy, 12, 12, 0, L.TAU, 14); L.FILL(hub, t); L.INK_(hub, { closed: true, w: 3, amp: 0.1, passes: 1 }, t, 0.04); };
  needle(v, t0 + 0.45, false);
  if (o.label) L.TXT(o.label, cx, cy + r * 0.3, r * 0.2, { f: 'KB', align: 'center' }, t0 + 0.5, 0.5);
  return { end: t0 + 0.6, needle: (vv, t) => needle(vv, t, true) };
}
function warnLight(L, cx, cy, r, t0) {
  const c = L.ell(cx, cy, r, r, 0, L.TAU, 28); L.FILL(c, t0); L.INK_(c, { closed: true, w: 3, amp: 0.4 }, t0, 0.1);
  L.MRK([c], { col: L.YEL, w: 14 }, t0 + 0.1, 0.1); L.sparks(cx, cy, r * 1.3, r * 1.8, [-2.4, -1.57, -0.7, 0, 3.14], t0 + 0.2, 0.15);
  return L.TXT('!', cx, cy + r * 0.45, r * 1.3, { f: 'KB', align: 'center' }, t0 + 0.12, 0.15);
}
function phone(L, cx, cy, s, t0, o = {}) {
  const b = L.rrect(cx - 70 * s, cy - 130 * s, 140 * s, 260 * s, 22 * s), sc = L.rrect(cx - 58 * s, cy - 104 * s, 116 * s, 196 * s, 8 * s);
  L.FILL(b, t0); L.MRK([b], { col: L.GRY2, w: 12 }, t0 + 0.08, 0.08); L.dropShadow(b, 8 * s, 9 * s, t0 + 0.16, 0.06); L.INK_(b, { closed: true, w: 3, amp: 0.4 }, t0, 0.14);
  L.FILL(sc, t0 + 0.12); L.INK_(sc, { closed: true, w: 2.2, amp: 0.2, passes: 1 }, t0 + 0.12, 0.08);
  return t0 + 0.24;
}
function fly(L, cx, cy, s, t0) {   // a doodle fly (the fly on the wall)
  for (const sd of [-1, 1]) { const wg = L.ell(cx + sd * 16 * s, cy - 14 * s, 18 * s, 10 * s, 0, L.TAU, 18, sd * 0.6); L.FILL(wg, t0); L.MRK([wg], { col: L.GRY, w: 8, edge: false }, t0 + 0.04, 0.04); L.INK_(wg, { closed: true, w: 2, amp: 0.2, passes: 1 }, t0, 0.05); }
  const bd = L.ell(cx, cy, 10 * s, 16 * s, 0, L.TAU, 18); L.FILL(bd, t0 + 0.05); L.MRK([bd], { col: L.INKM(0.85), w: 6, edge: false, op: 'source-over' }, t0 + 0.08, 0.04); L.INK_(bd, { closed: true, w: 2.2, amp: 0.1, passes: 1 }, t0 + 0.05, 0.04);
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) L.INK_(L.line(cx + sd * 8 * s, cy - 4 * s + i * 8 * s, cx + sd * 20 * s, cy + i * 10 * s), { w: 1.6, amp: 0.1, passes: 1 }, t0 + 0.1, 0.02);
  return t0 + 0.16;
}
function seat(L, x, y, s, t0, o = {}) {   // a cinema seat seen from behind/side (x = centre, y = floor)
  const back = L.rrect(x - 50 * s, y - 170 * s, 100 * s, 120 * s, 18 * s), base = L.rrect(x - 56 * s, y - 70 * s, 112 * s, 30 * s, 8 * s);
  L.FILL(back, t0); L.MRK([back], { col: L.GRY2, w: 12 }, t0 + 0.06, 0.06); L.INK_(back, { closed: true, w: 3, amp: 0.4 }, t0, 0.1);
  L.FILL(base, t0 + 0.06); L.INK_(base, { closed: true, w: 2.6, amp: 0.3, passes: 1 }, t0 + 0.06, 0.06);
  L.INK_(L.line(x - 40 * s, y - 40 * s, x - 40 * s, y), { w: 2.6, amp: 0.2, passes: 1 }, t0 + 0.1, 0.03); L.INK_(L.line(x + 40 * s, y - 40 * s, x + 40 * s, y), { w: 2.6, amp: 0.2, passes: 1 }, t0 + 0.1, 0.03);
  return t0 + 0.14;
}
function spiral(L, cx, cy, r, t0, d = 0.8, o = {}) {   // a tightening loop (the rumination track)
  const P = []; for (let i = 0; i <= 160; i++) { const u = i / 160, a = u * Math.PI * 2 * (o.turns || 3), rr = r * (1 - u * 0.75); P.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * (o.squash || 0.5)]); }
  return L.MST(P, { w: o.w || 7, col: o.col || L.GRYD, amp: 1 }, t0, d);
}
function cloud(L, cx, cy, w, h, t0, o = {}) {
  const P = []; const n = 9; for (let i = 0; i <= n * 8; i++) { const a = i / (n * 8) * L.TAU, bump = 1 + 0.12 * Math.abs(Math.sin(a * n / 2)); P.push([cx + Math.cos(a) * w / 2 * bump, cy + Math.sin(a) * h / 2 * bump]); }
  L.FILL(P, t0); if (o.tint) L.MRK([P], { col: o.tint, w: 16 }, t0 + 0.1, 0.1); L.INK_(P, { closed: true, w: 3, amp: 0.8 }, t0, 0.22);
  if (o.rain) for (let i = 0; i < 5; i++) L.INK_(L.line(cx - w * 0.3 + i * w * 0.15, cy + h * 0.6, cx - w * 0.33 + i * w * 0.15, cy + h * 0.6 + 40), { w: 2.6, amp: 0.2, passes: 1 }, t0 + 0.25 + i * 0.05, 0.05);
  return t0 + 0.3;
}
function card(L, x, y, w, h, t0, o = {}) { L.box(x, y, w, h, t0, 0.28, { r: 20, tint: o.tint || null }); let t = t0 + 0.3; (o.lines || []).forEach(([s, sz, f, col], i) => { t = L.TXT(s, x + w / 2, y + (o.ty || 0) + h * (i + 1) / ((o.lines.length) + 1) + sz * 0.34, sz, { f: f || 'KB', align: 'center', col: col || L.INK }, (o.lt ? o.lt[i] : t), null); }); return t; }
function notepad(L, x, y, w, h, t0, items, o = {}) {
  const p = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; L.FILL(p, t0); L.dropShadow(p, 7, 8, t0 + 0.1, 0.06); L.INK_(p, { closed: true, w: 2.8, amp: 0.4 }, t0, 0.14);
  for (let i = 0; i < 5; i++) L.INK_(L.ell(x + 30 + i * (w - 60) / 4, y, 8, 12, 0, L.TAU, 12), { closed: true, w: 2, amp: 0.1, passes: 1 }, t0 + 0.1, 0.02);
  let t = t0 + 0.2; items.forEach((s, i) => { const yy = y + 80 + i * (o.lh || 64); const bx = L.rrect(x + 26, yy - 30, 30, 30, 4); L.INK_(bx, { closed: true, w: 2.4, amp: 0.2, passes: 1 }, (o.it ? o.it[i] : t), 0.05); if (s) t = L.TXT(s, x + 72, yy, o.size || 38, { f: 'PH' }, (o.it ? o.it[i] : t) + 0.05, null); else L.INK_(L.line(x + 72, yy - 10, x + w - 30, yy - 12), { w: 2, amp: 0.6, passes: 1 }, t, 0.1); });
  return t;
}
function storm(L, P, t0) {   // an angry scribble cloud above a person's head
  const [hx, hy, r] = P.head; cloud(L, hx, hy - r * 2.3, r * 2.6, r * 1.2, t0, { tint: L.GRY2 });
  L.INK_([[hx - r * 0.3, hy - r * 1.8], [hx - r * 0.05, hy - r * 1.45], [hx - r * 0.25, hy - r * 1.4], [hx + r * 0.05, hy - r * 1.05]], { w: 4, amp: 0.2, passes: 1, col: L.YELD }, t0 + 0.3, 0.1);
}
function thermo(L, x, y, h, v, t0, o = {}) {   // a doodle thermometer, filled to v (0..1) with yellow
  const tube = L.rrect(x - 22, y - h, 44, h, 22), bulb = L.ell(x, y + 20, 38, 38, 0, L.TAU, 30);
  L.FILL(tube, t0); L.FILL(bulb, t0); L.INK_(tube, { closed: true, w: 3, amp: 0.3 }, t0, 0.14); L.INK_(bulb, { closed: true, w: 3, amp: 0.3 }, t0 + 0.05, 0.1);
  const fill = [[x - 12, y], [x - 12, y - h * v], [x + 12, y - h * v], [x + 12, y]];
  L.addEl(t0 + 0.3, 0.7, 'marker', p => { const e = L.eo(p), top = y - h * v * e; const c = L.G.ctx; c.save(); c.beginPath(); c.rect(x - 30, top, 60, h * v + 80); c.clip(); L.markerDraw([fill, L.ell(x, y + 20, 28, 28, 0, L.TAU, 24)], { col: L.YELD, w: 16, ang: -0.3 }, 1); c.restore(); }, [x - 40, y - h - 10, x + 40, y + 70]);
  for (let i = 1; i < 5; i++) L.INK_(L.line(x + 22, y - h * i / 5, x + 36, y - h * i / 5), { w: 2, amp: 0.1, passes: 1 }, t0 + 0.2, 0.02);
  if (o.label) L.TXT(o.label, x, y + 110, o.ls || 40, { f: 'KB', align: 'center' }, t0 + 0.4, null);
  return t0 + 1.0;
}
function house(L, cx, y, s, t0) { const b = [[cx - 60 * s, y], [cx - 60 * s, y - 80 * s], [cx, y - 130 * s], [cx + 60 * s, y - 80 * s], [cx + 60 * s, y]]; L.FILL(b, t0); L.MRK([b], { col: L.GRY, w: 10 }, t0 + 0.06, 0.06); L.INK_(b, { closed: true, w: 3, amp: 0.4 }, t0, 0.14); L.INK_(L.rrect(cx - 14 * s, y - 44 * s, 28 * s, 44 * s, 3), { closed: true, w: 2.4, amp: 0.1, passes: 1 }, t0 + 0.12, 0.04); return t0 + 0.2; }
function note(L, cx, cy, s, t0) { L.INK_(L.line(cx, cy, cx, cy - 60 * s), { w: 3, amp: 0.2, passes: 1 }, t0, 0.05); L.INK_(L.quad([cx, cy - 60 * s], [cx + 20 * s, cy - 50 * s], [cx + 26 * s, cy - 30 * s]), { w: 3, amp: 0.2, passes: 1 }, t0 + 0.05, 0.04); const h = L.ell(cx - 10 * s, cy, 12 * s, 9 * s, 0, L.TAU, 14, -0.4); L.FILL(h, t0); L.MRK([h], { col: L.INKM(0.9), w: 6, edge: false, op: 'source-over' }, t0 + 0.02, 0.03); return t0 + 0.12; }
function puzzle(L, cx, cy, s, t0, o = {}) {   // a jigsaw piece (problem solving)
  const P = []; const a = 40 * s;
  const side = (x0, y0, dx, dy, nx, ny, out) => { for (let i = 0; i <= 20; i++) { const u = i / 20; let bx = x0 + dx * u, by = y0 + dy * u; const bump = Math.abs(u - 0.5) < 0.2 ? Math.cos((u - 0.5) / 0.2 * Math.PI / 2) * 18 * s * out : 0; P.push([bx + nx * bump, by + ny * bump]); } };
  side(cx - a, cy - a, 2 * a, 0, 0, -1, 1); side(cx + a, cy - a, 0, 2 * a, 1, 0, 1); side(cx + a, cy + a, -2 * a, 0, 0, 1, -1); side(cx - a, cy + a, 0, -2 * a, -1, 0, -1);
  L.FILL(P, t0); L.MRK([P], { col: o.col || L.GRY2, w: 14 }, t0 + 0.08, 0.08); L.INK_(P, { closed: true, w: 3, amp: 0.4 }, t0, 0.16);
  return t0 + 0.2;
}

// ---------- the long film ----------
// ---------- this episode's parts ----------
function desk(L, x, y, w, t0, o = {}) {   // a desk seen from the front: top at y, legs to y + 150
  const top = [[x, y], [x + w, y], [x + w, y + 22], [x, y + 22]];
  L.FILL(top, t0); L.MRK([top], { col: L.GRY2, w: 10 }, t0 + 0.06, 0.06); L.INK_(top, { closed: true, w: 3, amp: 0.4 }, t0, 0.14);
  L.INK_(L.line(x + 20, y + 22, x + 20, y + (o.h || 150)), { w: 3, amp: 0.2, passes: 1 }, t0 + 0.1, 0.05); L.INK_(L.line(x + w - 20, y + 22, x + w - 20, y + (o.h || 150)), { w: 3, amp: 0.2, passes: 1 }, t0 + 0.12, 0.05);
  return t0 + 0.2;
}
function laptop(L, cx, y, s, t0) {   // y = desk top
  const sc = [[cx - 90 * s, y - 10 * s], [cx - 80 * s, y - 130 * s], [cx + 80 * s, y - 130 * s], [cx + 90 * s, y - 10 * s]];
  L.FILL(sc, t0); L.MRK([sc], { col: L.GRY2, w: 10 }, t0 + 0.06, 0.06); L.INK_(sc, { closed: true, w: 3, amp: 0.3 }, t0, 0.12);
  L.INK_(L.line(cx - 110 * s, y - 4, cx + 110 * s, y - 4), { w: 4, amp: 0.2, passes: 1 }, t0 + 0.1, 0.05);
  return t0 + 0.18;
}
function envelope(L, cx, cy, s, t0, o = {}) {
  const b = L.rrect(cx - 40 * s, cy - 26 * s, 80 * s, 52 * s, 4); L.FILL(b, t0); if (o.tint) L.MRK([b], { col: o.tint, w: 8, edge: false }, t0 + 0.04, 0.04);
  L.INK_(b, { closed: true, w: 2.4, amp: 0.2, passes: 1 }, t0, 0.06); L.INK_([[cx - 40 * s, cy - 26 * s], [cx, cy + 4 * s], [cx + 40 * s, cy - 26 * s]], { w: 2.2, amp: 0.2, passes: 1 }, t0 + 0.05, 0.05);
  return t0 + 0.1;
}
function bench(L, x, y, w, h, t0) {   // a judge's bench (front panel), y = floor
  const b = [[x, y], [x, y - h], [x + w, y - h], [x + w, y]];
  L.FILL(b, t0); L.MRK([b], { col: L.GRY, w: 16, ang: 1.1 }, t0 + 0.08, 0.1); L.INK_(b, { closed: true, w: 3.4, amp: 0.4 }, t0, 0.18);
  L.INK_(L.line(x - 20, y - h, x + w + 20, y - h), { w: 5, amp: 0.3, passes: 1 }, t0 + 0.12, 0.08);
  L.INK_(L.rrect(x + w * 0.2, y - h * 0.75, w * 0.6, h * 0.45, 8), { closed: true, w: 2.4, amp: 0.3, passes: 1, alpha: 0.7 }, t0 + 0.16, 0.08);
  return t0 + 0.26;
}
function gavel(L, cx, cy, s, t0, o = {}) {
  const hd = L.rrect(cx - 40 * s, cy - 20 * s, 80 * s, 40 * s, 8 * s); L.FILL(hd, t0); L.MRK([hd], { col: L.GRYD, w: 10 }, t0 + 0.05, 0.05); L.INK_(hd, { closed: true, w: 3, amp: 0.2, passes: 1 }, t0, 0.08);
  L.INK_(L.line(cx, cy + 20 * s, cx + 30 * s, cy + 110 * s), { w: 6 * s, amp: 0.2, passes: 1 }, t0 + 0.08, 0.06);
  if (o.bang) L.sparks(cx - 10 * s, cy + 40 * s, 40 * s, 70 * s, [2.2, 2.7, 3.2], t0 + 0.15, 0.1);
  return t0 + 0.16;
}
// the famous saw-tooth: 3 sessions, each sliding from 65% to ~0; o.ts = [start of each slide], o.d = slide seconds
function sawChart(L, x, y, w, h, t0, o = {}) {
  L.INK_(L.line(x, y, x + w, y), { w: 3.4, amp: 0.4 }, t0, 0.18); L.INK_(L.line(x, y, x, y - h), { w: 3.4, amp: 0.4 }, t0 + 0.05, 0.18);
  const lv = v => y - h * v / 0.8, sw = w / 3;
  L.INK_(L.line(x - 14, lv(0.65), x + w, lv(0.65)), { w: 1.8, amp: 0.4, passes: 1, dash: [10, 10], alpha: 0.6 }, t0 + 0.2, 0.2);
  L.TXT('65%', x - 24, lv(0.65) + 12, o.ls || 36, { f: 'KB', align: 'right' }, t0 + 0.3, 0.2);
  L.TXT('0', x - 24, y + 10, o.ls || 36, { f: 'KB', align: 'right' }, t0 + 0.3, 0.1);
  if (o.ylab) L.TXT(o.ylab, x + 10, y - h - 24, o.ls || 36, { f: 'PH', col: L.INK2 }, t0 + 0.35, 0.4);
  const ts = o.ts || [t0 + 0.5, t0 + 1.5, t0 + 2.5], n = o.n ?? 3;
  for (let i = 0; i < n; i++) {
    const x0 = x + i * sw + 12, x1 = x + (i + 1) * sw - 36, P = [];
    for (let q = 0; q <= 24; q++) { const u = q / 24; P.push([x0 + (x1 - x0) * u, lv(0.65 - 0.6 * u + 0.03 * Math.sin(q * 1.7))]); }
    L.MST(P, { w: o.lw || 8, col: L.INK, amp: 0.6 }, ts[i], o.d || 1.2);
    if (i < 2 && (o.breaks ?? true)) { const bx = x + (i + 1) * sw - 12; L.INK_(L.line(bx, y - 4, bx, y - h * 0.95), { w: 2, amp: 0.4, passes: 1, dash: [8, 8], alpha: 0.6 }, (o.bt ? o.bt[i] : ts[i] + (o.d || 1.2)), 0.12); if (o.blab !== false) L.TXT(i ? 'lunch' : 'snack', bx, y + 46, (o.ls || 36) * 0.9, { f: 'PH', align: 'center', col: L.INK2 }, (o.bt ? o.bt[i] : ts[i] + (o.d || 1.2)) + 0.1, 0.2); }
  }
  return { lv, sw, end: ts[n - 1] + (o.d || 1.2) };
}
function battery(L, cx, cy, w, h, lvl, t0, o = {}) {
  const b = L.rrect(cx - w / 2, cy - h / 2, w, h, 14), nub = L.rrect(cx + w / 2, cy - h * 0.18, 18, h * 0.36, 4);
  L.FILL(b, t0); L.INK_(b, { closed: true, w: 3.4, amp: 0.4 }, t0, 0.16); L.FILL(nub, t0 + 0.1); L.INK_(nub, { closed: true, w: 3, amp: 0.2, passes: 1 }, t0 + 0.1, 0.05);
  const fx = cx - w / 2 + 12, fw = (w - 24) * lvl, fill = [[fx, cy - h / 2 + 12], [fx + fw, cy - h / 2 + 12], [fx + fw, cy + h / 2 - 12], [fx, cy + h / 2 - 12]];
  if (lvl > 0) L.MRK([fill], { col: o.col || L.YELD, w: 18, ang: 0.4 }, t0 + 0.2, 0.3);
  return t0 + 0.5;
}
function cookie(L, cx, cy, r, t0) {
  const c = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * L.TAU, q = r * (1 + 0.05 * Math.sin(i * 2.7)); c.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); }
  L.FILL(c, t0); L.MRK([c], { col: 'rgba(200,150,80,0.45)', w: 12 }, t0 + 0.05, 0.06); L.INK_(c, { closed: true, w: 2.8, amp: 0.3, passes: 1 }, t0, 0.08);
  for (let i = 0; i < 5; i++) { const a = i * 1.3, d = r * 0.5; const ch = L.ell(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * 0.12, r * 0.1, 0, L.TAU, 10); L.MRK([ch], { col: L.INKM(0.85), w: 5, edge: false, op: 'source-over' }, t0 + 0.08 + i * 0.02, 0.03); }
  return t0 + 0.2;
}
function radish(L, cx, cy, s, t0) {
  const b = L.bez([cx, cy - 30 * s], [cx - 40 * s, cy - 30 * s], [cx - 30 * s, cy + 20 * s], [cx, cy + 50 * s]).concat(L.bez([cx, cy + 50 * s], [cx + 30 * s, cy + 20 * s], [cx + 40 * s, cy - 30 * s], [cx, cy - 30 * s]));
  L.FILL(b, t0); L.MRK([b], { col: 'rgba(214,80,110,0.45)', w: 10 }, t0 + 0.05, 0.05); L.INK_(b, { closed: true, w: 2.6, amp: 0.3, passes: 1 }, t0, 0.08);
  for (const d of [-14, 0, 14]) L.INK_(L.quad([cx, cy - 30 * s], [cx + d * s, cy - 50 * s], [cx + d * 1.6 * s, cy - 70 * s]), { w: 2.6, amp: 0.3, passes: 1 }, t0 + 0.08, 0.04);
  return t0 + 0.16;
}
function lab(L, cx, cy, s, t0, o = {}) {   // a tiny lab: a flask in a box (one lab in a multi-lab study)
  const bx = L.rrect(cx - 34 * s, cy - 34 * s, 68 * s, 68 * s, 8 * s); L.FILL(bx, t0); if (o.tint) L.MRK([bx], { col: o.tint, w: 8, edge: false }, t0 + 0.03, 0.03); L.INK_(bx, { closed: true, w: 2.2, amp: 0.2, passes: 1 }, t0, 0.05);
  L.INK_([[cx - 6 * s, cy - 22 * s], [cx - 6 * s, cy - 4 * s], [cx - 20 * s, cy + 22 * s], [cx + 20 * s, cy + 22 * s], [cx + 6 * s, cy - 4 * s], [cx + 6 * s, cy - 22 * s]], { w: 2.2, amp: 0.2, passes: 1 }, t0 + 0.03, 0.05);
  return t0 + 0.08;
}
function labGrid(L, x, y, n, cols, gap, t0, dt, o = {}) { for (let i = 0; i < n; i++) lab(L, x + (i % cols) * gap, y + Math.floor(i / cols) * gap, o.s || 0.8, t0 + i * dt, o); return t0 + n * dt; }
function crowd(L, x, y, n, cols, gap, t0, dt, o = {}) {   // a block of tiny heads (people in a study)
  for (let i = 0; i < n; i++) { const cx = x + (i % cols) * gap, cy = y + Math.floor(i / cols) * gap, c = L.ell(cx, cy, gap * 0.3, gap * 0.32, 0, L.TAU, 14), t = t0 + i * dt; L.FILL(c, t); L.MRK([c], { col: L.GRY, w: 6, edge: false }, t, 0.02); L.INK_(c, { closed: true, w: 1.6, amp: 0.2, passes: 1 }, t, 0.03); }
  return t0 + n * dt;
}
// the fork: a steep winding "think" path and a flat straight "default" path
function fork(L, x, y, w, t0, o = {}) {
  L.INK_(L.line(x, y, x + w * 0.3, y), { w: 4, amp: 0.4 }, t0, 0.12);
  const hard = L.bez([x + w * 0.3, y], [x + w * 0.5, y - 40], [x + w * 0.45, y - 220], [x + w * 0.7, y - 260]).concat(L.bez([x + w * 0.7, y - 260], [x + w * 0.85, y - 280], [x + w * 0.8, y - 340], [x + w, y - 360]));
  L.INK_(hard, { w: 4, amp: 0.6 }, t0 + 0.15, 0.3); L.TXT(o.hard || 'think it through', x + w * 0.75, y - 400, o.ls || 40, { f: 'PH', align: 'center', col: L.INK2 }, t0 + 0.4, 0.4);
  L.MST(L.line(x + w * 0.3, y, x + w, y), { w: 18, col: o.easyCol || L.YEL }, t0 + (o.easyT || 0.5), 0.3); L.inkArrow([[x + w * 0.3, y], [x + w + 30, y]], { w: 4 }, t0 + (o.easyT || 0.5), 0.25);
  L.TXT(o.easy || 'the default', x + w * 0.8, y + 60, o.ls || 40, { f: 'KB', align: 'center' }, t0 + (o.easyT || 0.5) + 0.2, 0.4);
  return t0 + (o.easyT || 0.5) + 0.6;
}
function soap(L, cx, cy, s, t0) {   // a wall soap dispenser with a sensor dot
  const b = L.rrect(cx - 50 * s, cy - 80 * s, 100 * s, 160 * s, 14 * s); L.FILL(b, t0); L.MRK([b], { col: L.GRY2, w: 12 }, t0 + 0.05, 0.06); L.INK_(b, { closed: true, w: 3, amp: 0.3 }, t0, 0.12);
  L.INK_(L.rrect(cx - 16 * s, cy + 80 * s, 32 * s, 20 * s, 4), { closed: true, w: 2.4, amp: 0.2, passes: 1 }, t0 + 0.1, 0.05);
  const d = L.ell(cx, cy - 40 * s, 10 * s, 10 * s, 0, L.TAU, 14); L.MRK([d], { col: L.YELD, w: 8, edge: false }, t0 + 0.15, 0.05); L.INK_(d, { closed: true, w: 2, amp: 0.1, passes: 1 }, t0 + 0.15, 0.04);
  return t0 + 0.2;
}
function rxPad(L, cx, cy, s, t0) {
  const b = [[cx - 70 * s, cy - 90 * s], [cx + 70 * s, cy - 90 * s], [cx + 70 * s, cy + 90 * s], [cx - 70 * s, cy + 90 * s]]; L.FILL(b, t0); L.dropShadow(b, 6, 7, t0 + 0.08, 0.05); L.INK_(b, { closed: true, w: 2.8, amp: 0.3 }, t0, 0.1);
  L.TXT('Rx', cx - 30 * s, cy - 30 * s, 50 * s, { f: 'KB', align: 'center' }, t0 + 0.1, 0.15);
  for (let i = 0; i < 3; i++) L.INK_(L.line(cx - 50 * s, cy + 10 * s + i * 24 * s, cx + 50 * s, cy + 10 * s + i * 24 * s), { w: 1.8, amp: 0.5, passes: 1, alpha: 0.7 }, t0 + 0.2 + i * 0.04, 0.05);
  return t0 + 0.3;
}
function pill(L, cx, cy, s, t0) { const p = L.rrect(cx - 40 * s, cy - 16 * s, 80 * s, 32 * s, 16 * s); L.FILL(p, t0); L.MRK([[[cx - 40 * s, cy - 16 * s], [cx, cy - 16 * s], [cx, cy + 16 * s], [cx - 40 * s, cy + 16 * s]]], { col: L.YEL, w: 10, edge: false }, t0 + 0.04, 0.04); L.INK_(p, { closed: true, w: 2.6, amp: 0.2, passes: 1 }, t0, 0.06); L.INK_(L.line(cx, cy - 16 * s, cx, cy + 16 * s), { w: 2, amp: 0.1, passes: 1 }, t0 + 0.05, 0.03); return t0 + 0.1; }
function virus(L, cx, cy, r, t0) { const c = L.ell(cx, cy, r, r, 0, L.TAU, 24); L.FILL(c, t0); L.MRK([c], { col: L.GRY, w: 8 }, t0 + 0.04, 0.04); L.INK_(c, { closed: true, w: 2.6, amp: 0.3, passes: 1 }, t0, 0.06); for (let i = 0; i < 8; i++) { const a = i / 8 * L.TAU; L.INK_(L.line(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a) * r * 1.4, cy + Math.sin(a) * r * 1.4), { w: 2.4, amp: 0.1, passes: 1 }, t0 + 0.06 + i * 0.01, 0.02); } return t0 + 0.16; }
function suit(L, cx, cy, s, t0, o = {}) {   // a suit on a hanger
  L.INK_([[cx, cy - 20 * s], [cx, cy - 40 * s], [cx + 12 * s, cy - 50 * s]], { w: 2.4, amp: 0.2, passes: 1 }, t0, 0.04); L.INK_([[cx - 70 * s, cy + 20 * s], [cx, cy - 20 * s], [cx + 70 * s, cy + 20 * s]], { w: 2.8, amp: 0.2, passes: 1 }, t0 + 0.04, 0.05);
  const b = [[cx - 70 * s, cy + 20 * s], [cx - 20 * s, cy + 10 * s], [cx, cy + 90 * s], [cx + 20 * s, cy + 10 * s], [cx + 70 * s, cy + 20 * s], [cx + 66 * s, cy + 180 * s], [cx - 66 * s, cy + 180 * s]];
  L.FILL(b, t0 + 0.08); L.MRK([b], { col: o.col || L.GRY, w: 14 }, t0 + 0.12, 0.08); L.INK_(b, { closed: true, w: 2.8, amp: 0.3 }, t0 + 0.08, 0.12);
  return t0 + 0.24;
}
function moon(L, cx, cy, r, t0) { const P = L.ell(cx, cy, r, r, Math.PI * 0.5, Math.PI * 1.5, 30).concat(L.ell(cx + r * 0.35, cy, r * 0.75, r * 0.95, Math.PI * 1.5, Math.PI * 0.5, 30)); L.FILL(P, t0); L.MRK([P], { col: L.YEL, w: 10 }, t0 + 0.05, 0.05); L.INK_(P, { closed: true, w: 2.6, amp: 0.2, passes: 1 }, t0, 0.1); return t0 + 0.16; }
function plate(L, cx, cy, s, t0) { const o1 = L.ell(cx, cy, 90 * s, 34 * s, 0, L.TAU, 36), o2 = L.ell(cx, cy, 60 * s, 22 * s, 0, L.TAU, 30); L.FILL(o1, t0); L.INK_(o1, { closed: true, w: 2.8, amp: 0.3 }, t0, 0.1); L.INK_(o2, { closed: true, w: 2, amp: 0.2, passes: 1 }, t0 + 0.08, 0.06); L.INK_(L.line(cx - 120 * s, cy - 30 * s, cx - 120 * s, cy + 30 * s), { w: 3, amp: 0.1, passes: 1 }, t0 + 0.1, 0.04); L.INK_(L.line(cx + 120 * s, cy - 30 * s, cx + 120 * s, cy + 30 * s), { w: 3, amp: 0.1, passes: 1 }, t0 + 0.12, 0.04); return t0 + 0.18; }
function spinner(L, cx, cy, r, t0) { for (let i = 0; i < 8; i++) { const a = i / 8 * L.TAU; L.INK_(L.line(cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5, cx + Math.cos(a) * r, cy + Math.sin(a) * r), { w: 5, amp: 0.1, passes: 1, alpha: 0.25 + i * 0.09 }, t0 + i * 0.05, 0.04); } return t0 + 0.45; }
function screen(L, x, y, w, h, t0) { const b = L.rrect(x, y, w, h, 12); L.FILL(b, t0); L.INK_(b, { closed: true, w: 3, amp: 0.4 }, t0, 0.14); L.INK_(L.line(x + w / 2, y + h, x + w / 2, y + h + 50), { w: 3, amp: 0.2, passes: 1 }, t0 + 0.1, 0.04); L.INK_(L.line(x + w / 2 - 60, y + h + 50, x + w / 2 + 60, y + h + 50), { w: 3, amp: 0.2, passes: 1 }, t0 + 0.12, 0.04); return t0 + 0.2; }


// ---------- this episode's parts (2026-11-24, overthinking a text) ----------
// a big phone (front). returns the screen rect [x, y, w, h]
function bigPhone(L, cx, cy, s, t0, o = {}) {
  const w = 300 * s, h = 560 * s, b = L.rrect(cx - w / 2, cy - h / 2, w, h, 40 * s), sc = [cx - w / 2 + 18 * s, cy - h / 2 + 50 * s, w - 36 * s, h - 110 * s];
  L.FILL(b, t0); L.MRK([b], { col: L.GRY2, w: 14 }, t0 + 0.08, 0.1); L.dropShadow(b, 10 * s, 12 * s, t0 + 0.2, 0.06); L.INK_(b, { closed: true, w: 3.4, amp: 0.5 }, t0, 0.2);
  const sp = L.rrect(sc[0], sc[1], sc[2], sc[3], 12 * s); L.FILL(sp, t0 + 0.15); L.INK_(sp, { closed: true, w: 2.4, amp: 0.3, passes: 1 }, t0 + 0.15, 0.1);
  L.INK_(L.line(cx - 30 * s, cy - h / 2 + 26 * s, cx + 30 * s, cy - h / 2 + 26 * s), { w: 3, amp: 0.1, passes: 1 }, t0 + 0.2, 0.04);
  const hb = L.ell(cx, cy + h / 2 - 30 * s, 14 * s, 14 * s, 0, L.TAU, 16); L.INK_(hb, { closed: true, w: 2.2, amp: 0.1, passes: 1 }, t0 + 0.22, 0.04);
  if (o.name) L.TXT(o.name, cx, sc[1] + 40 * s, 30 * s, { f: 'PH', align: 'center', col: L.INK2 }, t0 + 0.25, 0.3);
  return sc;
}
// a chat bubble; mine = right side yellow, theirs = left side grey
function msg(L, x, y, w, h, text, t0, o = {}) {
  const b = L.rrect(x, y, w, h, Math.min(26, h / 2));
  L.FILL(b, t0); L.MRK([b], { col: o.mine ? 'rgba(255,205,40,0.55)' : L.GRY, w: 14, edge: false }, t0 + 0.05, 0.08);
  L.INK_(b, { closed: true, w: 2.6, amp: 0.4, passes: 1 }, t0, 0.12);
  if (o.lines) { for (let i = 0; i < o.lines; i++) L.INK_(L.line(x + 18, y + 22 + i * 22, x + w - 18 - (i === o.lines - 1 ? w * 0.35 : 0), y + 22 + i * 22), { w: 2.4, amp: 0.5, passes: 1, alpha: 0.7 }, t0 + 0.1 + i * 0.05, 0.08); return t0 + 0.2 + o.lines * 0.05; }
  return L.TXT(text, x + w / 2, y + h / 2 + (o.size || 34) * 0.34, o.size || 34, { f: o.f || 'KB', align: 'center' }, t0 + 0.1, o.td ?? 0.25);
}
function buzz(L, cx, cy, r, t0) { for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) L.INK_(L.ell(cx, cy, r + i * 24, r * 1.6 + i * 30, sd < 0 ? Math.PI * 0.8 : -Math.PI * 0.2, sd < 0 ? Math.PI * 1.2 : Math.PI * 0.2, 10), { w: 3, amp: 0.2, passes: 1 }, t0 + i * 0.08, 0.06); return t0 + 0.25; }
function coin(L, cx, cy, r, t0, o = {}) {
  const c = L.ell(cx, cy, r, r * (o.edge ? 0.35 : 1), 0, L.TAU, 36); L.FILL(c, t0); L.MRK([c], { col: L.YEL, w: 12 }, t0 + 0.06, 0.08); L.INK_(c, { closed: true, w: 3, amp: 0.3 }, t0, 0.12);
  if (!o.edge) { L.INK_(L.ell(cx, cy, r * 0.75, r * 0.75, 0, L.TAU, 30), { closed: true, w: 2, amp: 0.2, passes: 1 }, t0 + 0.1, 0.08); L.TXT(o.face || '50%', cx, cy + r * 0.18, r * 0.5, { f: 'KB', align: 'center' }, t0 + 0.15, 0.2); }
  return t0 + 0.3;
}
function recorder(L, cx, cy, s, t0) {   // a tape recorder (the voice channel)
  const b = L.rrect(cx - 110 * s, cy - 60 * s, 220 * s, 120 * s, 12 * s); L.FILL(b, t0); L.MRK([b], { col: L.GRY2, w: 12 }, t0 + 0.06, 0.08); L.INK_(b, { closed: true, w: 3, amp: 0.3 }, t0, 0.14);
  for (const d of [-50, 50]) { const r = L.ell(cx + d * s, cy - 6 * s, 28 * s, 28 * s, 0, L.TAU, 24); L.FILL(r, t0 + 0.1); L.INK_(r, { closed: true, w: 2.4, amp: 0.2, passes: 1 }, t0 + 0.1, 0.06); L.INK_(L.ell(cx + d * s, cy - 6 * s, 8 * s, 8 * s, 0, L.TAU, 12), { closed: true, w: 2, amp: 0.1, passes: 1 }, t0 + 0.14, 0.03); }
  L.INK_(L.line(cx - 50 * s, cy + 22 * s, cx + 50 * s, cy + 22 * s), { w: 2, amp: 0.2, passes: 1 }, t0 + 0.16, 0.04);
  return t0 + 0.24;
}
function wave(L, x, y, w, amp, t0, d = 0.4, o = {}) {   // a voice wave (pitch, pauses, laughs)
  const P = []; for (let i = 0; i <= 80; i++) { const u = i / 80; P.push([x + w * u, y + Math.sin(u * 22) * amp * (0.4 + 0.6 * Math.abs(Math.sin(u * 5)))]); }
  return L.MST(P, { w: o.w || 6, col: o.col || L.INK, amp: 0.6 }, t0, d);
}
function flatline(L, x, y, w, t0, d = 0.3) { return L.MST(L.line(x, y, x + w, y), { w: 6, col: L.INK, amp: 0.3 }, t0, d); }
function stamp(L, cx, cy, text, size, t0, o = {}) {   // a tilted rubber stamp mark
  const ctx = L.G.ctx; ctx.save(); ctx.font = `${size}px KB`; const w = ctx.measureText(text).width + size; ctx.restore();
  const h = size * 1.5, a = o.rot ?? -0.12, c = Math.cos(a), s = Math.sin(a);
  const pts = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([px, py]) => [cx + px * c - py * s, cy + px * s + py * c]);
  L.INK_(pts, { closed: true, w: 5, amp: 0.8, col: o.col || L.YELD }, t0, 0.12); L.MRK([pts], { col: 'rgba(255,205,40,0.35)', w: 14, edge: false }, t0 + 0.05, 0.08);
  return L.TXT(text, cx, cy + size * 0.34, size, { f: 'KB', align: 'center' }, t0 + 0.08, 0.25);
}
function ear(L, cx, cy, s, t0) { const P = L.bez([cx, cy - 50 * s], [cx + 50 * s, cy - 60 * s], [cx + 50 * s, cy + 20 * s], [cx + 10 * s, cy + 50 * s]); L.INK_(P, { w: 3.4, amp: 0.3 }, t0, 0.12); L.INK_(L.bez([cx + 6 * s, cy - 24 * s], [cx + 30 * s, cy - 26 * s], [cx + 28 * s, cy + 4 * s], [cx + 12 * s, cy + 12 * s]), { w: 2.6, amp: 0.3, passes: 1 }, t0 + 0.1, 0.08); return t0 + 0.2; }
function dot(L, cx, cy, r, t0) { const c = L.ell(cx, cy, r, r, 0, L.TAU, 20); L.MRK([c], { col: L.INKM(0.9), w: 8, edge: false, op: 'source-over' }, t0, 0.05); return t0 + 0.08; }
function gift(L, cx, cy, s, t0) { const b = [[cx - 50 * s, cy - 40 * s], [cx + 50 * s, cy - 40 * s], [cx + 50 * s, cy + 50 * s], [cx - 50 * s, cy + 50 * s]]; L.FILL(b, t0); L.MRK([b], { col: L.YEL, w: 12 }, t0 + 0.05, 0.06); L.INK_(b, { closed: true, w: 3, amp: 0.3 }, t0, 0.12); L.INK_(L.line(cx, cy - 40 * s, cx, cy + 50 * s), { w: 3, amp: 0.2, passes: 1 }, t0 + 0.1, 0.04); for (const sd of [-1, 1]) L.INK_(L.ell(cx + sd * 18 * s, cy - 54 * s, 18 * s, 12 * s, 0, L.TAU, 14), { closed: true, w: 2.6, amp: 0.2, passes: 1 }, t0 + 0.14, 0.05); return t0 + 0.22; }
function handPhone(L, P, t0, s = 1) {   // a small phone held in the person's front hand (contact at P.hand[1])
  const [hx, hy] = P.hand[1], b = L.rrect(hx - 22 * s, hy - 74 * s, 44 * s, 80 * s, 8 * s);
  L.FILL(b, t0); L.MRK([b], { col: L.GRY2, w: 8 }, t0 + 0.04, 0.04); L.INK_(b, { closed: true, w: 2.6, amp: 0.2, passes: 1 }, t0, 0.08);
  const hc = L.ell(hx, hy, 6.5 * P.s, 6.5 * P.s, 0, L.TAU, 14); L.FILL(hc, t0 + 0.1); L.INK_(hc, { closed: true, w: 2.4, amp: 0.2, passes: 1 }, t0 + 0.1, 0.03);   // thumb over the phone edge
  return [hx, hy - 34 * s];
}
// the scene "you on the couch with the phone" (cold open + callback)
function couch(L, x, y, w, t0) {
  const seat = L.rrect(x, y - 110, w, 70, 20), back = L.rrect(x - 10, y - 260, w + 20, 160, 30);
  L.FILL(back, t0); L.MRK([back], { col: L.GRY, w: 14 }, t0 + 0.06, 0.08); L.INK_(back, { closed: true, w: 3, amp: 0.5 }, t0, 0.16);
  L.FILL(seat, t0 + 0.08); L.MRK([seat], { col: L.GRY2, w: 12 }, t0 + 0.12, 0.06); L.INK_(seat, { closed: true, w: 3, amp: 0.4 }, t0 + 0.08, 0.12);
  for (const xx of [x + 20, x + w - 20]) L.INK_(L.line(xx, y - 40, xx, y), { w: 3, amp: 0.2, passes: 1 }, t0 + 0.16, 0.04);
  return t0 + 0.22;
}


// ---------- this episode's parts (2026-11-26, impostor feelings) ----------
function star(L, cx, cy, r, t0, o = {}) {   // a five-point star, yellow
  const P = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; P.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  L.FILL(P, t0); L.MRK([P], { col: o.col || L.YEL, w: 12 }, t0 + 0.05, 0.08); L.INK_(P, { closed: true, w: 2.8, amp: 0.3, passes: 1 }, t0, 0.12);
  return t0 + 0.2;
}
// the smiling mask on a stick, held in front of the face (contact: the stick ends in the hand)
function mask(L, cx, cy, s, t0, o = {}) {
  const m = L.ell(cx, cy, 62 * s, 74 * s, 0, L.TAU, 40);
  L.FILL(m, t0); L.MRK([m], { col: o.tint || L.GRY, w: 14 }, t0 + 0.06, 0.08); L.INK_(m, { closed: true, w: 3, amp: 0.3 }, t0, 0.14);
  for (const d of [-1, 1]) { const e = L.ell(cx + d * 22 * s, cy - 14 * s, 12 * s, 7 * s, 0, L.TAU, 14); L.MRK([e], { col: L.INKM(0.85), w: 6, edge: false, op: 'source-over' }, t0 + 0.12, 0.03); }
  L.INK_(L.quad([cx - 30 * s, cy + 22 * s], [cx, cy + 50 * s], [cx + 30 * s, cy + 22 * s]), { w: 3.4, amp: 0.2, passes: 1 }, t0 + 0.15, 0.06);
  if (o.stick) L.INK_(L.line(cx + 10 * s, cy + 74 * s, o.stick[0], o.stick[1]), { w: 4, amp: 0.2, passes: 1 }, t0 + 0.05, 0.06);
  return t0 + 0.24;
}
// the good-news letter: an open envelope with a card and a gold star
function letter(L, cx, cy, s, t0, o = {}) {
  const card0 = [[cx - 70 * s, cy - 110 * s], [cx + 70 * s, cy - 110 * s], [cx + 70 * s, cy + 10 * s], [cx - 70 * s, cy + 10 * s]];
  L.FILL(card0, t0); L.INK_(card0, { closed: true, w: 2.6, amp: 0.3, passes: 1 }, t0, 0.1);
  star(L, cx, cy - 66 * s, 26 * s, t0 + 0.1);
  for (let i = 0; i < 2; i++) L.INK_(L.line(cx - 50 * s, cy - 24 * s + i * 16 * s, cx + 50 * s - i * 30 * s, cy - 24 * s + i * 16 * s), { w: 1.8, amp: 0.4, passes: 1, alpha: 0.7 }, t0 + 0.16, 0.04);
  const b = L.rrect(cx - 90 * s, cy - 20 * s, 180 * s, 110 * s, 6); L.FILL(b, t0 + 0.2); L.MRK([b], { col: L.GRY2, w: 10 }, t0 + 0.22, 0.05); L.INK_(b, { closed: true, w: 2.8, amp: 0.3 }, t0 + 0.2, 0.1);
  L.INK_([[cx - 90 * s, cy - 20 * s], [cx, cy + 40 * s], [cx + 90 * s, cy - 20 * s]], { w: 2.4, amp: 0.2, passes: 1 }, t0 + 0.26, 0.06);
  if (o.text) L.TXT(o.text, cx, cy + 150 * s, 34 * s, { f: 'KB', align: 'center' }, t0 + 0.3, 0.3);
  return t0 + 0.34;
}
// the quiet voice: a small grey scribble figure on the shoulder, with a small speech bubble
function whisper(L, x, y, s, t0, text, o = {}) {
  const h = L.ell(x, y, 22 * s, 24 * s, 0, L.TAU, 24); L.FILL(h, t0); L.MRK([h], { col: L.GRYD, w: 10 }, t0 + 0.04, 0.05); L.INK_(h, { closed: true, w: 2.4, amp: 0.4, passes: 1 }, t0, 0.06);
  const bd = L.bez([x - 16 * s, y + 20 * s], [x - 20 * s, y + 60 * s], [x + 20 * s, y + 60 * s], [x + 16 * s, y + 20 * s]); L.FILL(bd, t0 + 0.05); L.MRK([bd], { col: L.GRYD, w: 10 }, t0 + 0.08, 0.05); L.INK_(bd, { w: 2.4, amp: 0.4, passes: 1 }, t0 + 0.05, 0.06);
  L.INK_(L.line(x - 8 * s, y - 4 * s, x - 4 * s, y - 2 * s), { w: 2, amp: 0.1, passes: 1 }, t0 + 0.1, 0.02); L.INK_(L.line(x + 4 * s, y - 2 * s, x + 8 * s, y - 4 * s), { w: 2, amp: 0.1, passes: 1 }, t0 + 0.1, 0.02);
  if (text) L.bubble(x + (o.bx ?? 40) * s, y - (o.by ?? 150) * s, (o.bw || 300) * s, 70 * s, t0 + 0.2, { text, size: (o.size || 30) * s, tail: [x + 10 * s, y - 26 * s], shadow: false, tint: 'rgba(150,150,150,0.18)' });
  return t0 + 0.4;
}
function trophy(L, cx, y, s, t0) {   // y = base
  const cup0 = L.bez([cx - 60 * s, y - 200 * s], [cx - 60 * s, y - 110 * s], [cx - 20 * s, y - 90 * s], [cx, y - 90 * s]).concat(L.bez([cx, y - 90 * s], [cx + 20 * s, y - 90 * s], [cx + 60 * s, y - 110 * s], [cx + 60 * s, y - 200 * s]));
  L.FILL(cup0, t0); L.MRK([cup0], { col: L.YEL, w: 14 }, t0 + 0.06, 0.08); L.INK_(cup0, { closed: true, w: 3, amp: 0.3 }, t0, 0.14);
  for (const d of [-1, 1]) L.INK_(L.quad([cx + d * 60 * s, y - 185 * s], [cx + d * 100 * s, y - 170 * s], [cx + d * 55 * s, y - 130 * s]), { w: 3, amp: 0.2, passes: 1 }, t0 + 0.12, 0.05);
  L.INK_(L.line(cx, y - 90 * s, cx, y - 40 * s), { w: 4, amp: 0.1, passes: 1 }, t0 + 0.16, 0.04);
  const base = L.rrect(cx - 50 * s, y - 40 * s, 100 * s, 40 * s, 6); L.FILL(base, t0 + 0.18); L.MRK([base], { col: L.GRY2, w: 10 }, t0 + 0.2, 0.05); L.INK_(base, { closed: true, w: 2.8, amp: 0.2, passes: 1 }, t0 + 0.18, 0.06);
  return t0 + 0.26;
}
function scroll(L, cx, cy, s, t0) {   // a rolled diploma with a ribbon
  const b = L.rrect(cx - 90 * s, cy - 18 * s, 180 * s, 36 * s, 18 * s); L.FILL(b, t0); L.INK_(b, { closed: true, w: 2.8, amp: 0.3 }, t0, 0.1);
  L.INK_(L.ell(cx - 90 * s, cy, 8 * s, 18 * s, 0, L.TAU, 14), { closed: true, w: 2, amp: 0.1, passes: 1 }, t0 + 0.08, 0.03);
  L.MST(L.line(cx - 10 * s, cy - 20 * s, cx - 10 * s, cy + 20 * s), { w: 12 * s, col: L.YELD }, t0 + 0.12, 0.06);
  L.INK_([[cx - 10 * s, cy + 18 * s], [cx - 26 * s, cy + 50 * s]], { w: 2.6, amp: 0.2, passes: 1 }, t0 + 0.16, 0.04); L.INK_([[cx - 10 * s, cy + 18 * s], [cx + 8 * s, cy + 50 * s]], { w: 2.6, amp: 0.2, passes: 1 }, t0 + 0.18, 0.04);
  return t0 + 0.22;
}
// a clipboard questionnaire with n numbered rows of 1-5 answer dots
function clipboard(L, x, y, w, h, n, t0, o = {}) {
  const p = L.rrect(x, y, w, h, 12); L.FILL(p, t0); L.MRK([p], { col: L.GRY2, w: 12 }, t0 + 0.06, 0.06); L.dropShadow(p, 8, 9, t0 + 0.1, 0.06); L.INK_(p, { closed: true, w: 3, amp: 0.4 }, t0, 0.14);
  const cl = L.rrect(x + w / 2 - 60, y - 18, 120, 40, 8); L.FILL(cl, t0 + 0.1); L.MRK([cl], { col: L.GRYD, w: 10 }, t0 + 0.12, 0.04); L.INK_(cl, { closed: true, w: 2.6, amp: 0.2, passes: 1 }, t0 + 0.1, 0.05);
  const pp = L.rrect(x + 24, y + 40, w - 48, h - 64, 4); L.FILL(pp, t0 + 0.14); L.INK_(pp, { closed: true, w: 2, amp: 0.2, passes: 1 }, t0 + 0.14, 0.06);
  const lh = (h - 100) / n; let t = t0 + 0.2;
  for (let i = 0; i < n; i++) { const yy = y + 70 + i * lh; L.INK_(L.line(x + 44, yy, x + w * 0.5, yy), { w: 1.6, amp: 0.4, passes: 1, alpha: 0.7 }, t, 0.03); for (let q = 0; q < 5; q++) { const c = L.ell(x + w * 0.58 + q * (w * 0.32 / 4), yy, 6, 6, 0, L.TAU, 10); L.INK_(c, { closed: true, w: 1.6, amp: 0.1, passes: 1 }, t + 0.01, 0.02); if (q === ((i * 3 + 1) % 5) && o.filled) L.MRK([c], { col: L.INKM(0.85), w: 5, edge: false, op: 'source-over' }, t + 0.02, 0.02); } t += o.dt ?? 0.03; }
  return t;
}
// a horizontal 0-100% ruler; returns xAt(v)
function ruler(L, x, y, w, t0, o = {}) {
  L.INK_(L.line(x, y, x + w, y), { w: 3.4, amp: 0.4 }, t0, 0.16);
  for (let i = 0; i <= 10; i++) L.INK_(L.line(x + w * i / 10, y - (i % 5 ? 12 : 22), x + w * i / 10, y + (i % 5 ? 12 : 22)), { w: 2.2, amp: 0.1, passes: 1 }, t0 + 0.1 + i * 0.02, 0.02);
  L.TXT('0%', x, y + 70, o.ls || 36, { f: 'PH', align: 'center', col: L.INK2 }, t0 + 0.3, 0.2); L.TXT('100%', x + w, y + 70, o.ls || 36, { f: 'PH', align: 'center', col: L.INK2 }, t0 + 0.3, 0.2);
  return v => x + w * v / 100;
}
// a polished cardboard cut-out (the "outside" everyone shows): big smile, on a little stand
function cutout(L, cx, y, s, t0, o = {}) {
  const P = L.person(cx, y - 30 * s, s, t0, { pose: o.pose || 'stand', kind: 'grin', look: o.look || [0, 0.2], hair: o.hair || 'cap', k: 0.4 });
  L.INK_(L.line(cx - 50 * s, y, cx + 50 * s, y), { w: 3, amp: 0.2, passes: 1 }, t0 + 0.2, 0.04); L.INK_(L.line(cx, y - 30 * s, cx + 30 * s, y), { w: 2.4, amp: 0.2, passes: 1 }, t0 + 0.22, 0.04);
  L.sparks(cx, y - 168 * s, 50 * s, 70 * s, [-2.6, -0.5], t0 + 0.4, 0.08);
  return P;
}
// scribbles inside a head (the messy "inside")
function scribble(L, cx, cy, r, t0, d = 0.6) { const P = []; for (let i = 0; i <= 90; i++) { const u = i / 90, a = u * 23; P.push([cx + Math.cos(a) * r * (0.3 + 0.6 * Math.abs(Math.sin(u * 7))), cy + Math.sin(a * 1.3) * r * 0.55]); } return L.MST(P, { w: 3, col: L.GRYD, amp: 1.2 }, t0, d); }
// a stethoscope on a person's chest (doctor), drawn from the neck
function stetho(L, P, t0) { const [hx, hy, r] = P.head, ny = hy + r * 1.1; L.INK_(L.bez([hx - r * 0.5, ny], [hx - r * 0.6, ny + r * 1.4], [hx + r * 0.6, ny + r * 1.4], [hx + r * 0.5, ny]), { w: 3, amp: 0.2, passes: 1 }, t0, 0.08); const c = L.ell(hx + r * 0.3, ny + r * 1.55, r * 0.18, r * 0.18, 0, L.TAU, 14); L.FILL(c, t0 + 0.08); L.MRK([c], { col: L.GRY2, w: 6 }, t0 + 0.1, 0.03); L.INK_(c, { closed: true, w: 2.4, amp: 0.1, passes: 1 }, t0 + 0.08, 0.03); return t0 + 0.14; }
// the impostor cycle: a ring of arrows with stations at angles; returns pos(a)
function ring(L, cx, cy, r, t0, d = 1.0) {
  for (let i = 0; i < 4; i++) { const a0 = -Math.PI / 2 + i * Math.PI / 2 + 0.25, a1 = a0 + Math.PI / 2 - 0.5; const P = L.ell(cx, cy, r, r * 0.8, a0, a1, 24); L.inkArrow(P, { w: 4 }, t0 + i * d / 4, d / 4); }
  return a => [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8];
}
function nod(L, cx, cy, s, t0) { for (let i = 0; i < 2; i++) L.INK_(L.quad([cx + 30 * s + i * 14 * s, cy - 20 * s], [cx + 44 * s + i * 14 * s, cy], [cx + 30 * s + i * 14 * s, cy + 20 * s]), { w: 2.6, amp: 0.2, passes: 1 }, t0 + i * 0.06, 0.05); return t0 + 0.16; }
function gaze(L, a, b, t0) { return L.INK_(L.line(a[0], a[1], b[0], b[1]), { w: 2.4, amp: 0.4, passes: 1, dash: [10, 10], alpha: 0.7 }, t0, 0.2); }
function hourglass(L, cx, cy, s, t0) { const P = [[cx - 40 * s, cy - 60 * s], [cx + 40 * s, cy - 60 * s], [cx + 6 * s, cy], [cx + 40 * s, cy + 60 * s], [cx - 40 * s, cy + 60 * s], [cx - 6 * s, cy]]; L.FILL(P, t0); L.INK_(P, { closed: true, w: 3, amp: 0.3 }, t0, 0.12); L.MRK([[[cx - 30 * s, cy + 56 * s], [cx + 30 * s, cy + 56 * s], [cx, cy + 20 * s]]], { col: L.YELD, w: 8, edge: false }, t0 + 0.1, 0.06); L.INK_(L.line(cx - 52 * s, cy - 62 * s, cx + 52 * s, cy - 62 * s), { w: 4, amp: 0.1, passes: 1 }, t0 + 0.14, 0.03); L.INK_(L.line(cx - 52 * s, cy + 62 * s, cx + 52 * s, cy + 62 * s), { w: 4, amp: 0.1, passes: 1 }, t0 + 0.16, 0.03); return t0 + 0.2; }

function neq(L, cx, cy, s, t0) { L.INK_(L.line(cx - 40 * s, cy - 14 * s, cx + 40 * s, cy - 14 * s), { w: 7, amp: 0.2, passes: 1 }, t0, 0.08); L.INK_(L.line(cx - 40 * s, cy + 14 * s, cx + 40 * s, cy + 14 * s), { w: 7, amp: 0.2, passes: 1 }, t0 + 0.08, 0.08); return L.INK_(L.line(cx + 22 * s, cy - 44 * s, cx - 22 * s, cy + 44 * s), { w: 7, amp: 0.2, passes: 1, col: L.YELD }, t0 + 0.16, 0.1); }
const LONG = {};
const def = (F, id, block, o, draw) => { F[id] = { block, ...o, draw }; };
const chapter = (F, id, row, n, title) => {
  const big = title.length > 22, w = Math.max(560, title.length * (big ? 36 : 44)), B = [-200, row * GY + 180, Math.max(1400, 480 + w + 120), 560];
  def(F, id, B, { purpose: `chapter ${n} title`, shot: 'whip across the page to the numbered banner (a jump in thought)', sfx: 'kalimba note', ease: 'q', move: 0.75 }, (S, L) => {
    const [x, y] = B;
    numDot(L, x + 180, y + 280, n, S.t0 + 0.25, 64);
    L.ribbon(x + 400 + w / 2, y + 280, w, 120, title, big ? 56 : 70, S.t0 + 0.45, { d: 0.3, td: 0.9 });
  });
};


// ---------- this episode's parts (2026-11-29, bad is stronger than good) ----------
// the review sheet: n good lines with ticks, then one "needs improvement" line with a grey marker. o.tt = tick times, o.bt = bad line time
function review(L, x, y, w, h, t0, o = {}) {
  const p = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  L.FILL(p, t0); L.dropShadow(p, 9, 10, t0 + 0.1, 0.06); L.INK_(p, { closed: true, w: 3, amp: 0.4 }, t0, 0.14);
  L.TXT(o.head || 'REVIEW', x + w / 2, y + 70 * (w / 600), 48 * (w / 600), { f: 'KB', align: 'center' }, t0 + 0.1, 0.3);
  const n = o.n ?? 9, top = y + 120 * (w / 600), lh = (h - 230 * (w / 600)) / n;
  for (let i = 0; i < n; i++) {
    const yy = top + i * lh + lh * 0.6, t = o.tt ? o.tt + i * (o.dt ?? 0.12) : t0 + 0.2 + i * 0.04;
    L.INK_(L.line(x + w * 0.2, yy, x + w * (0.82 - (i % 3) * 0.08), yy), { w: 2, amp: 0.5, passes: 1, alpha: 0.75 }, t, 0.05);
    L.check(x + w * 0.1, yy - 4, 1.1 * (w / 600), t + 0.04, { col: L.INK });
  }
  const by = y + h - 70 * (w / 600), bt = o.bt ?? t0 + 0.6;
  L.MRK([[[x + w * 0.06, by - 34 * (w / 600)], [x + w * 0.94, by - 34 * (w / 600)], [x + w * 0.94, by + 18 * (w / 600)], [x + w * 0.06, by + 18 * (w / 600)]]], { col: o.badCol || L.GRYD, w: 16, edge: false }, bt, 0.2);
  L.TXT('needs improvement', x + w / 2, by, 38 * (w / 600), { f: 'KB', align: 'center' }, bt + 0.1, 0.4);
  return { bad: [x + w / 2, by], end: bt + 0.5 };
}
function barrel(L, cx, y, s, t0, o = {}) {   // y = base; a wooden barrel, o.fill = tint of the contents seen at the top
  const w = 150 * s, h = 220 * s;
  const sideL = L.quad([cx - w * 0.42, y], [cx - w * 0.56, y - h / 2], [cx - w * 0.42, y - h]), sideR = L.quad([cx + w * 0.42, y - h], [cx + w * 0.56, y - h / 2], [cx + w * 0.42, y]);
  const body = sideL.concat(sideR);
  L.FILL(body, t0); L.MRK([body], { col: 'rgba(170,120,60,0.30)', w: 16 }, t0 + 0.06, 0.1); L.INK_(body, { closed: true, w: 3.2, amp: 0.5 }, t0, 0.18);
  for (const u of [0.18, 0.82]) L.INK_(L.quad([cx - w * 0.5, y - h * u], [cx, y - h * u + 14 * s], [cx + w * 0.5, y - h * u]), { w: 3, amp: 0.3, passes: 1 }, t0 + 0.12, 0.06);
  const lid = L.ell(cx, y - h, w * 0.42, 18 * s, 0, L.TAU, 30); L.FILL(lid, t0 + 0.16); L.MRK([lid], { col: o.fill || L.YEL, w: 12, edge: false }, t0 + 0.2, 0.08); L.INK_(lid, { closed: true, w: 2.6, amp: 0.3, passes: 1 }, t0 + 0.16, 0.08);
  if (o.label) L.TXT(o.label, cx, y - h * 0.42, 34 * s, { f: 'KB', align: 'center' }, t0 + 0.25, 0.3);
  return { top: [cx, y - h], end: t0 + 0.35 };
}
function spoon(L, cx, cy, s, t0, o = {}) {   // a spoon, bowl at [cx,cy], handle up-right; o.col = what's in it
  const b = L.ell(cx, cy, 34 * s, 22 * s, 0, L.TAU, 24, -0.4); L.FILL(b, t0); L.MRK([b], { col: o.col || L.INKM(0.8), w: 10, edge: false, op: o.col ? undefined : 'source-over' }, t0 + 0.05, 0.05); L.INK_(b, { closed: true, w: 2.6, amp: 0.2, passes: 1 }, t0, 0.06);
  L.INK_(L.line(cx + 26 * s, cy - 14 * s, cx + 130 * s, cy - 80 * s), { w: 5 * s, amp: 0.2, passes: 1 }, t0 + 0.05, 0.06);
  return t0 + 0.12;
}
function drip(L, x, y0, y1, t0, col) { L.MST(L.line(x, y0, x, y1), { w: 9, col: col || L.INKM(0.75) }, t0, 0.3); const d = L.ell(x, y1 + 10, 9, 13, 0, L.TAU, 14); L.MRK([d], { col: col || L.INKM(0.75), w: 8, edge: false, op: col ? undefined : 'source-over' }, t0 + 0.3, 0.05); return t0 + 0.36; }
function roach(L, cx, cy, s, t0, o = {}) {   // a doodle cockroach (seen from above), heading right
  const a = o.ang || 0, R = ([px, py]) => [cx + px * Math.cos(a) - py * Math.sin(a), cy + px * Math.sin(a) + py * Math.cos(a)];
  const body = L.ell(0, 0, 40 * s, 20 * s, 0, L.TAU, 28).map(R); L.FILL(body, t0); L.MRK([body], { col: 'rgba(110,70,40,0.55)', w: 10 }, t0 + 0.04, 0.05); L.INK_(body, { closed: true, w: 2.6, amp: 0.3, passes: 1 }, t0, 0.08);
  L.INK_([[-34 * s, 0], [34 * s, 0]].map(R), { w: 1.6, amp: 0.2, passes: 1 }, t0 + 0.06, 0.03);
  const hd = L.ell(46 * s, 0, 10 * s, 9 * s, 0, L.TAU, 14).map(R); L.FILL(hd, t0 + 0.06); L.INK_(hd, { closed: true, w: 2.2, amp: 0.1, passes: 1 }, t0 + 0.06, 0.03);
  for (const sd of [-1, 1]) { for (let i = 0; i < 3; i++) L.INK_([[(-14 + i * 16) * s, sd * 16 * s], [(-24 + i * 20) * s, sd * 34 * s], [(-34 + i * 24) * s, sd * 40 * s]].map(R), { w: 2, amp: 0.2, passes: 1 }, t0 + 0.08 + i * 0.01, 0.03); L.INK_(L.quad([54 * s, sd * 4 * s], [80 * s, sd * 14 * s], [96 * s, sd * 40 * s]).map(R), { w: 1.6, amp: 0.2, passes: 1 }, t0 + 0.1, 0.04); }
  return t0 + 0.16;
}
function meal(L, cx, cy, s, t0) {   // a plate with a steaming dish
  plate(L, cx, cy, s, t0);
  const m = L.ell(cx, cy - 10 * s, 50 * s, 22 * s, Math.PI, L.TAU, 20).concat([[cx + 50 * s, cy - 6 * s], [cx - 50 * s, cy - 6 * s]]); L.FILL(m, t0 + 0.12); L.MRK([m], { col: 'rgba(214,140,60,0.45)', w: 12 }, t0 + 0.14, 0.05); L.INK_(m, { closed: true, w: 2.4, amp: 0.3, passes: 1 }, t0 + 0.12, 0.06);
  for (let i = 0; i < 3; i++) L.INK_(L.bez([cx - 24 * s + i * 24 * s, cy - 40 * s], [cx - 34 * s + i * 24 * s, cy - 60 * s], [cx - 14 * s + i * 24 * s, cy - 76 * s], [cx - 24 * s + i * 24 * s, cy - 96 * s]), { w: 2, amp: 0.3, passes: 1, alpha: 0.6 }, t0 + 0.2 + i * 0.04, 0.06);
  return t0 + 0.32;
}
// a balance scale; returns { tip(t, ang) } which redraws the beam tilted; left/right pans hold drawings via o.left / o.right (called with pan centre)
function balance(L, cx, y, w, t0, o = {}) {   // y = base
  const h = o.h || 300;
  L.INK_(L.line(cx - 80, y, cx + 80, y), { w: 4, amp: 0.2, passes: 1 }, t0, 0.06); L.INK_(L.line(cx, y, cx, y - h), { w: 5, amp: 0.2, passes: 1 }, t0 + 0.05, 0.08);
  const draw = (ang, t, cover) => {
    const dx = Math.cos(ang) * w / 2, dy = Math.sin(ang) * w / 2, bx0 = cx - dx, by0 = y - h - dy, bx1 = cx + dx, by1 = y - h + dy;
    if (cover) L.COVER([[cx - w / 2 - 140, y - h - w * 0.35 - 260], [cx + w / 2 + 140, y - h - w * 0.35 - 260], [cx + w / 2 + 140, y - h + w * 0.35 + 140], [cx - w / 2 - 140, y - h + w * 0.35 + 140]].map(([px, py]) => [px, Math.min(py, y - 12)]), t);
    if (cover) L.INK_(L.line(cx, y - 12, cx, y - h), { w: 5, amp: 0.2, passes: 1 }, t, 0.03);
    L.INK_(L.line(bx0, by0, bx1, by1), { w: 5, amp: 0.2, passes: 1 }, t, 0.08);
    const pans = [[bx0, by0], [bx1, by1]].map(([px, py], i) => {
      L.INK_(L.line(px, py, px - 60, py + 120), { w: 2, amp: 0.2, passes: 1 }, t + 0.05, 0.04); L.INK_(L.line(px, py, px + 60, py + 120), { w: 2, amp: 0.2, passes: 1 }, t + 0.05, 0.04);
      const pan = L.ell(px, py + 120, 80, 18, 0, Math.PI, 20); L.FILL(pan.concat([[px - 80, py + 120]]), t + 0.08); L.INK_(pan, { w: 3, amp: 0.2, passes: 1 }, t + 0.08, 0.05); L.INK_(L.line(px - 80, py + 120, px + 80, py + 120), { w: 3, amp: 0.2, passes: 1 }, t + 0.08, 0.04);
      return [px, py + 118];
    });
    if (o.left) o.left(pans[0][0], pans[0][1], t + 0.12); if (o.right) o.right(pans[1][0], pans[1][1], t + 0.12);
    const hub = L.ell(cx, y - h, 10, 10, 0, L.TAU, 12); L.FILL(hub, t + 0.1); L.INK_(hub, { closed: true, w: 2.6, amp: 0.1, passes: 1 }, t + 0.1, 0.03);
    return t + 0.3;
  };
  draw(o.ang ?? 0, t0 + 0.12, false);
  return { tip: (ang, t) => draw(ang, t, true), end: t0 + 0.5 };
}
function weight(L, cx, by, s, t0, o = {}) {   // a weight block sitting on y = by
  const b = [[cx - 40 * s, by], [cx - 30 * s, by - 60 * s], [cx + 30 * s, by - 60 * s], [cx + 40 * s, by]]; L.FILL(b, t0); L.MRK([b], { col: o.col || L.GRYD, w: 12 }, t0 + 0.04, 0.05); L.INK_(b, { closed: true, w: 2.8, amp: 0.2, passes: 1 }, t0, 0.07);
  if (o.label) L.TXT(o.label, cx, by - 20 * s, 26 * s, { f: 'KB', align: 'center' }, t0 + 0.08, 0.15);
  return t0 + 0.14;
}
function photo(L, x, y, w, h, kind, t0) {   // a small photo card: sun (pleasant), storm cloud (unpleasant), cup (neutral)
  const p = L.rrect(x, y, w, h, 8); L.FILL(p, t0); L.dropShadow(p, 6, 7, t0 + 0.08, 0.05); L.INK_(p, { closed: true, w: 2.6, amp: 0.3, passes: 1 }, t0, 0.08);
  const cx = x + w / 2, cy = y + h / 2;
  if (kind === 'good') { const s = L.ell(cx, cy, h * 0.18, h * 0.18, 0, L.TAU, 20); L.MRK([s], { col: L.YEL, w: 10, edge: false }, t0 + 0.08, 0.05); L.INK_(s, { closed: true, w: 2.4, amp: 0.2, passes: 1 }, t0 + 0.08, 0.05); L.sparks(cx, cy, h * 0.24, h * 0.34, [0, 0.8, 1.6, 2.4, 3.2, 4, 4.8, 5.6], t0 + 0.12, 0.06, L.INK); }
  else if (kind === 'bad') { cloud(L, cx, cy - h * 0.06, w * 0.5, h * 0.36, t0 + 0.08, { tint: L.GRYD, rain: true }); }
  else L.INK_(L.rrect(cx - w * 0.14, cy - h * 0.14, w * 0.28, h * 0.28, 4), { closed: true, w: 2.4, amp: 0.2, passes: 1 }, t0 + 0.08, 0.05);
  return t0 + 0.3;
}
function sensors(L, P, t0) {   // a sensor cap: dots over the head, with wires
  const [hx, hy, r] = P.head;
  for (let i = 0; i < 7; i++) { const a = Math.PI * (1.08 + i * 0.14), px = hx + Math.cos(a) * r * 0.9, py = hy + Math.sin(a) * r * 0.9, d = L.ell(px, py, r * 0.09, r * 0.09, 0, L.TAU, 10); L.MRK([d], { col: L.INKM(0.85), w: 5, edge: false, op: 'source-over' }, t0 + i * 0.03, 0.03); if (i % 2 === 0) L.INK_(L.quad([px, py], [px - r * 0.6, py - r * 0.8], [hx - r * 2.2, hy - r * 1.4 + i * 8]), { w: 1.6, amp: 0.3, passes: 1, alpha: 0.7 }, t0 + 0.1 + i * 0.02, 0.05); }
  return t0 + 0.3;
}
function baby(L, x, y, s, t0, o = {}) {   // a sitting baby: big head, small body; returns {head}
  const r = 40 * s, hy = y - 110 * s;
  const bd = L.ell(x, y - 40 * s, 40 * s, 44 * s, 0, L.TAU, 28); L.FILL(bd, t0); L.MRK([bd], { col: L.GRY, w: 12 }, t0 + 0.04, 0.05); L.INK_(bd, { closed: true, w: 2.8, amp: 0.3, passes: 1 }, t0, 0.08);
  L.INK_(L.quad([x - 30 * s, y - 50 * s], [x - 56 * s, y - 30 * s], [x - 50 * s, y - 6 * s]), { w: 3, amp: 0.3, passes: 1 }, t0 + 0.05, 0.04); L.INK_(L.quad([x + 30 * s, y - 50 * s], [x + 56 * s, y - 30 * s], [x + 50 * s, y - 6 * s]), { w: 3, amp: 0.3, passes: 1 }, t0 + 0.06, 0.04);
  L.head(x, hy, r, t0 + 0.08, { kind: o.kind || 'neutral', look: o.look || [0, 0], hair: 'curly', k: 0.4 });
  return { head: [x, hy, r], end: t0 + 0.4 };
}
function toy(L, cx, y, s, t0) {   // a wind-up toy robot (the new toy)
  const b = L.rrect(cx - 34 * s, y - 80 * s, 68 * s, 60 * s, 8 * s); L.FILL(b, t0); L.MRK([b], { col: L.YEL, w: 10 }, t0 + 0.04, 0.05); L.INK_(b, { closed: true, w: 2.6, amp: 0.2, passes: 1 }, t0, 0.07);
  const hd = L.rrect(cx - 22 * s, y - 120 * s, 44 * s, 36 * s, 6 * s); L.FILL(hd, t0 + 0.06); L.INK_(hd, { closed: true, w: 2.4, amp: 0.2, passes: 1 }, t0 + 0.06, 0.05);
  for (const d of [-8, 8]) dot(L, cx + d * s, y - 104 * s, 4 * s, t0 + 0.1);
  L.INK_(L.line(cx - 16 * s, y - 20 * s, cx - 16 * s, y), { w: 3, amp: 0.1, passes: 1 }, t0 + 0.1, 0.03); L.INK_(L.line(cx + 16 * s, y - 20 * s, cx + 16 * s, y), { w: 3, amp: 0.1, passes: 1 }, t0 + 0.1, 0.03);
  L.INK_(L.line(cx + 34 * s, y - 50 * s, cx + 54 * s, y - 50 * s), { w: 3, amp: 0.1, passes: 1 }, t0 + 0.12, 0.03); L.INK_(L.ell(cx + 60 * s, y - 50 * s, 6 * s, 12 * s, 0, L.TAU, 10), { closed: true, w: 2.2, amp: 0.1, passes: 1 }, t0 + 0.14, 0.03);
  return t0 + 0.2;
}
function bush(L, cx, y, s, t0, o = {}) {   // a round bush; o.berries or o.eyes (something hiding)
  const P = []; for (let i = 0; i <= 64; i++) { const a = Math.PI + i / 64 * Math.PI, bump = 1 + 0.1 * Math.abs(Math.sin(a * 5)); P.push([cx + Math.cos(a) * 120 * s * bump, y + Math.sin(a) * 90 * s * bump]); }
  L.FILL(P, t0); L.MRK([P], { col: 'rgba(90,150,80,0.32)', w: 16 }, t0 + 0.06, 0.08); L.INK_(P, { closed: true, w: 3, amp: 0.6 }, t0, 0.16);
  if (o.berries) for (let i = 0; i < 7; i++) { const b = L.ell(cx - 70 * s + (i % 4) * 46 * s, y - 30 * s - Math.floor(i / 4) * 36 * s, 9 * s, 9 * s, 0, L.TAU, 12); L.MRK([b], { col: 'rgba(200,50,90,0.7)', w: 8, edge: false }, t0 + 0.2 + i * 0.03, 0.03); }
  if (o.eyes) for (const d of [-22, 22]) { const e = L.ell(cx + d * s, y - 44 * s, 12 * s, 8 * s, 0, L.TAU, 14); L.FILL(e, o.eyes); L.MRK([e], { col: L.YEL, w: 8, edge: false }, o.eyes, 0.04); L.INK_(e, { closed: true, w: 2.2, amp: 0.1, passes: 1 }, o.eyes, 0.04); dot(L, cx + d * s, y - 44 * s, 4 * s, o.eyes + 0.05); }
  return t0 + 0.3;
}
function wrench(L, cx, cy, s, t0) { L.INK_(L.line(cx - 60 * s, cy + 60 * s, cx + 30 * s, cy - 30 * s), { w: 10 * s, amp: 0.2, passes: 1 }, t0, 0.08); const j = L.ell(cx + 44 * s, cy - 44 * s, 30 * s, 30 * s, Math.PI * 0.95, Math.PI * 2.55, 20); L.INK_(j, { w: 8 * s, amp: 0.2, passes: 1 }, t0 + 0.08, 0.08); return t0 + 0.18; }
function wheel(L, cx, cy, r, t0) {   // a steering wheel seen from the driver
  const o = L.ell(cx, cy, r, r * 0.8, 0, L.TAU, 40); L.INK_(o, { closed: true, w: 6, amp: 0.3 }, t0, 0.12); L.INK_(L.ell(cx, cy, r * 0.82, r * 0.64, 0, L.TAU, 40), { closed: true, w: 2.4, amp: 0.3, passes: 1 }, t0 + 0.05, 0.08);
  const hb = L.ell(cx, cy + r * 0.05, r * 0.24, r * 0.18, 0, L.TAU, 20); L.FILL(hb, t0 + 0.08); L.MRK([hb], { col: L.GRY2, w: 8 }, t0 + 0.1, 0.04); L.INK_(hb, { closed: true, w: 2.6, amp: 0.2, passes: 1 }, t0 + 0.08, 0.05);
  for (const a of [Math.PI, 0, Math.PI / 2]) L.INK_(L.line(cx + Math.cos(a) * r * 0.24, cy + r * 0.05 + Math.sin(a) * r * 0.18, cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.64), { w: 4, amp: 0.2, passes: 1 }, t0 + 0.12, 0.04);
  return t0 + 0.2;
}
// the two feeling lines over time: grey "bad" drops fast, yellow "good" drops slowly. o.tg / o.tb = start times
function fadeChart(L, x, y, w, h, t0, o = {}) {
  L.INK_(L.line(x, y, x + w, y), { w: 3.4, amp: 0.4 }, t0, 0.16); L.INK_(L.line(x, y, x, y - h), { w: 3.4, amp: 0.4 }, t0 + 0.05, 0.16);
  L.TXT(o.ylab || 'how strong it feels', x + 14, y - h - 24, o.ls || 34, { f: 'PH', col: L.INK2 }, t0 + 0.2, 0.4);
  L.TXT(o.xlab || 'time', x + w - 60, y + 50, o.ls || 34, { f: 'PH', align: 'center', col: L.INK2 }, t0 + 0.25, 0.3);
  const curve = (k, end) => { const P = []; for (let q = 0; q <= 40; q++) { const u = q / 40; P.push([x + 20 + (w - 40) * u, y - h * 0.85 * (end + (1 - end) * Math.exp(-k * u))]); } return P; };
  const tg = o.tg ?? t0 + 0.5, tb = o.tb ?? t0 + 1.2;
  L.MST(curve(1.3, 0.45), { w: o.lw || 10, col: L.YELD, amp: 0.5 }, tg, o.d || 1.2);
  L.MST(curve(4.2, 0.12), { w: o.lw || 10, col: L.GRYD, amp: 0.5 }, tb, o.d || 1.2);
  if (o.labels !== false) { L.TXT('good', x + w - 30, y - h * 0.85 * 0.5 - 20, o.ls || 36, { f: 'KB', align: 'right' }, tg + (o.d || 1.2), 0.3); L.TXT('bad', x + w - 30, y - h * 0.85 * 0.12 - 20, o.ls || 36, { f: 'KB', align: 'right' }, tb + (o.d || 1.2), 0.3); }
  return (o.tb ?? t0 + 1.2) + (o.d || 1.2);
}
function bigNum(L, cx, cy, text, size, t0, o = {}) { const t = L.TXT(text, cx, cy, size, { f: 'KB', align: 'center' }, t0, o.d ?? 0.4); if (o.hl) L.swash(cx - size * text.length * 0.26, cy + size * 0.18, cx + size * text.length * 0.26, t0 + 0.3, 0.25); return t; }
function chair(L, x, y, s, t0, dir = 1) { const b = [[x, y], [x, y - 90 * s], [x + 60 * s * dir, y - 90 * s]]; L.INK_(L.line(x - 20 * s * dir, y - 170 * s, x - 10 * s * dir, y - 90 * s), { w: 3.4, amp: 0.2, passes: 1 }, t0, 0.05); L.INK_(b, { w: 3.4, amp: 0.2, passes: 1 }, t0 + 0.04, 0.06); L.INK_(L.line(x + 60 * s * dir, y - 90 * s, x + 60 * s * dir, y), { w: 3.4, amp: 0.2, passes: 1 }, t0 + 0.08, 0.04); return t0 + 0.14; }
function flow(L, x, y, w, h, t0, d = 0.8) {   // fluid-dynamics streamlines bending round an obstacle
  for (let i = 0; i < 5; i++) { const yy = y + i * h / 4, P = []; for (let q = 0; q <= 40; q++) { const u = q / 40, bend = Math.exp(-Math.pow((u - 0.5) / 0.15, 2)) * (i < 2.5 ? -1 : 1) * (40 - Math.abs(i - 2) * 12); P.push([x + w * u, yy + bend]); } L.MST(P, { w: 4, col: L.INKM(0.6), amp: 0.3 }, t0 + i * 0.08, d); }
  const ob = L.ell(x + w / 2, y + h / 2, 34, 34, 0, L.TAU, 24); L.FILL(ob, t0 + 0.1); L.MRK([ob], { col: L.GRY2, w: 10 }, t0 + 0.12, 0.05); L.INK_(ob, { closed: true, w: 2.8, amp: 0.2, passes: 1 }, t0 + 0.1, 0.06);
  return t0 + d + 0.4;
}
function book(L, cx, cy, s, t0, o = {}) { const b = [[cx - 70 * s, cy - 90 * s], [cx + 70 * s, cy - 90 * s], [cx + 70 * s, cy + 90 * s], [cx - 70 * s, cy + 90 * s]]; L.FILL(b, t0); L.MRK([b], { col: o.col || L.GRY, w: 12 }, t0 + 0.05, 0.06); L.INK_(b, { closed: true, w: 2.8, amp: 0.3 }, t0, 0.1); L.INK_(L.line(cx - 54 * s, cy - 90 * s, cx - 54 * s, cy + 90 * s), { w: 2.2, amp: 0.1, passes: 1 }, t0 + 0.06, 0.04); if (o.text) L.TXT(o.text, cx + 6 * s, cy + 10 * s, 30 * s, { f: 'KB', align: 'center' }, t0 + 0.1, 0.2); return t0 + 0.2; }
function cane(L, P, t0) { const [hx, hy] = P.hand[1]; L.INK_(L.line(hx, hy, hx + 10 * P.s, P.y), { w: 4, amp: 0.2, passes: 1 }, t0, 0.06); L.INK_(L.quad([hx, hy], [hx - 4 * P.s, hy - 20 * P.s], [hx - 22 * P.s, hy - 14 * P.s]), { w: 4, amp: 0.2, passes: 1 }, t0 + 0.05, 0.04); return t0 + 0.1; }


// ---------- this episode's parts (2026-12-03, maximizers vs satisficers) ----------
function sweater(L, cx, cy, s, t0, o = {}) {   // a doodle sweater, centre [cx,cy]; o.col body tint, o.stripe a chest stripe
  const P = [[cx - 70 * s, cy - 90 * s], [cx - 28 * s, cy - 100 * s], [cx, cy - 82 * s], [cx + 28 * s, cy - 100 * s], [cx + 70 * s, cy - 90 * s], [cx + 132 * s, cy - 18 * s], [cx + 104 * s, cy + 8 * s], [cx + 70 * s, cy - 28 * s], [cx + 72 * s, cy + 100 * s], [cx - 72 * s, cy + 100 * s], [cx - 70 * s, cy - 28 * s], [cx - 104 * s, cy + 8 * s], [cx - 132 * s, cy - 18 * s]];
  L.FILL(P, t0); L.MRK([P], { col: o.col || L.GRY, w: 14 }, t0 + 0.06, 0.1); L.dropShadow(P, 6 * s, 7 * s, t0 + 0.14, 0.05); L.INK_(P, { closed: true, w: 3, amp: 0.4 }, t0, 0.18);
  L.INK_(L.line(cx - 70 * s, cy + 80 * s, cx + 70 * s, cy + 80 * s), { w: 2, amp: 0.2, passes: 1 }, t0 + 0.15, 0.05);
  if (o.stripe) L.MST(L.line(cx - 66 * s, cy + 6 * s, cx + 66 * s, cy + 6 * s), { w: 16 * s, col: o.stripe }, t0 + 0.2, 0.1);
  return t0 + 0.3;
}
function magnifier(L, cx, cy, r, t0, o = {}) {   // a magnifying glass, lens centre [cx,cy]
  const c = L.ell(cx, cy, r, r, 0, L.TAU, 36), a = o.ang ?? 0.8;
  L.MRK([c], { col: 'rgba(255,205,40,0.18)', w: 14, edge: false }, t0 + 0.05, 0.1); L.INK_(c, { closed: true, w: 4, amp: 0.3 }, t0, 0.12);
  L.MST(L.line(cx + Math.cos(a) * r * 1.05, cy + Math.sin(a) * r * 1.05, cx + Math.cos(a) * r * 2.1, cy + Math.sin(a) * r * 2.1), { w: 14, col: L.INKM(0.85) }, t0 + 0.1, 0.08);
  return t0 + 0.2;
}
function priceTag(L, cx, cy, text, t0, s = 1) {
  const P = [[cx - 70 * s, cy - 28 * s], [cx + 40 * s, cy - 28 * s], [cx + 68 * s, cy], [cx + 40 * s, cy + 28 * s], [cx - 70 * s, cy + 28 * s]];
  L.FILL(P, t0); L.INK_(P, { closed: true, w: 2.6, amp: 0.2, passes: 1 }, t0, 0.08); L.INK_(L.ell(cx + 38 * s, cy, 5 * s, 5 * s, 0, L.TAU, 10), { closed: true, w: 2, amp: 0.1, passes: 1 }, t0 + 0.05, 0.02);
  return L.TXT(text, cx - 14 * s, cy + 10 * s, 28 * s, { f: 'KB', align: 'center' }, t0 + 0.08, 0.2);
}
function offer(L, x, y, w, h, text, t0, o = {}) {   // a job-offer letter with a salary line
  const p = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  L.FILL(p, t0); L.dropShadow(p, 7, 8, t0 + 0.08, 0.05); if (o.tint) L.MRK([p], { col: o.tint, w: 14 }, t0 + 0.06, 0.1);
  L.INK_(p, { closed: true, w: 2.8, amp: 0.3, dash: o.dash || null }, t0, 0.12);
  L.TXT(o.head || 'JOB OFFER', x + w / 2, y + h * 0.26, h * 0.15, { f: 'KB', align: 'center' }, t0 + 0.1, 0.2);
  for (let i = 0; i < 2; i++) L.INK_(L.line(x + w * 0.15, y + h * (0.42 + i * 0.13), x + w * 0.85, y + h * (0.42 + i * 0.13)), { w: 1.8, amp: 0.3, passes: 1, alpha: 0.6 }, t0 + 0.15, 0.05);
  return text ? L.TXT(text, x + w / 2, y + h * 0.86, h * 0.16, { f: 'KB', align: 'center' }, t0 + 0.2, 0.3) : t0 + 0.3;
}
function cereal(L, cx, y, s, t0, o = {}) {   // a cereal box standing on y
  const b = [[cx - 44 * s, y], [cx - 44 * s, y - 150 * s], [cx + 44 * s, y - 150 * s], [cx + 44 * s, y]];
  L.FILL(b, t0); L.MRK([b], { col: o.col || L.GRY2, w: 12 }, t0 + 0.05, 0.06); L.INK_(b, { closed: true, w: 2.6, amp: 0.3, passes: 1 }, t0, 0.08);
  const bowl = L.ell(cx, y - 50 * s, 28 * s, 12 * s, 0, Math.PI, 16); L.INK_(bowl, { w: 2.2, amp: 0.2, passes: 1 }, t0 + 0.06, 0.04);
  L.INK_(L.line(cx - 30 * s, y - 120 * s, cx + 30 * s, y - 120 * s), { w: 3, amp: 0.2, passes: 1 }, t0 + 0.08, 0.04);
  return t0 + 0.14;
}
function camera(L, cx, cy, s, t0) {
  const b = L.rrect(cx - 80 * s, cy - 50 * s, 160 * s, 100 * s, 12 * s), top = L.rrect(cx - 30 * s, cy - 72 * s, 60 * s, 24 * s, 5 * s);
  L.FILL(top, t0); L.INK_(top, { closed: true, w: 2.4, amp: 0.2, passes: 1 }, t0, 0.05);
  L.FILL(b, t0 + 0.04); L.MRK([b], { col: L.GRY2, w: 12 }, t0 + 0.08, 0.06); L.INK_(b, { closed: true, w: 3, amp: 0.3 }, t0 + 0.04, 0.1);
  const l1 = L.ell(cx, cy, 34 * s, 34 * s, 0, L.TAU, 30), l2 = L.ell(cx, cy, 18 * s, 18 * s, 0, L.TAU, 20);
  L.FILL(l1, t0 + 0.12); L.INK_(l1, { closed: true, w: 3, amp: 0.2, passes: 1 }, t0 + 0.12, 0.06); L.MRK([l2], { col: L.INKM(0.8), w: 8, edge: false, op: 'source-over' }, t0 + 0.16, 0.04);
  return t0 + 0.22;
}
function bag(L, cx, y, s, t0) {   // a shopping bag standing on y
  const b = [[cx - 60 * s, y], [cx - 54 * s, y - 130 * s], [cx + 54 * s, y - 130 * s], [cx + 60 * s, y]];
  L.FILL(b, t0); L.MRK([b], { col: L.GRY, w: 12 }, t0 + 0.05, 0.06); L.INK_(b, { closed: true, w: 2.8, amp: 0.3 }, t0, 0.1);
  L.INK_(L.ell(cx, y - 130 * s, 26 * s, 30 * s, Math.PI, L.TAU, 16), { w: 2.6, amp: 0.2, passes: 1 }, t0 + 0.08, 0.05);
  return t0 + 0.16;
}
function gradCap(L, P, t0) {   // a mortarboard on a person's (or head's) head
  const [hx, hy, r] = P.head || P;
  const top = [[hx - r * 1.3, hy - r * 0.95], [hx, hy - r * 1.35], [hx + r * 1.3, hy - r * 0.95], [hx, hy - r * 0.6]];
  L.FILL(top, t0); L.MRK([top], { col: L.INKM(0.85), w: 8, edge: false, op: 'source-over' }, t0 + 0.03, 0.04); L.INK_(top, { closed: true, w: 2.4, amp: 0.2, passes: 1 }, t0, 0.06);
  L.INK_([[hx, hy - r * 1.0], [hx + r * 1.1, hy - r * 0.8], [hx + r * 1.1, hy - r * 0.3]], { w: 2, amp: 0.2, passes: 1 }, t0 + 0.06, 0.04);
  return t0 + 0.12;
}
function gradCrowd(L, x, y, n, cols, gap, t0, dt, o = {}) {   // tiny graduates (heads with caps)
  for (let i = 0; i < n; i++) { const cx = x + (i % cols) * gap, cy = y + Math.floor(i / cols) * gap, r = gap * 0.28, t = t0 + i * dt, c = L.ell(cx, cy, r, r * 1.05, 0, L.TAU, 14); L.FILL(c, t); L.MRK([c], { col: (o.hl && o.hl.includes(i)) ? L.YEL : L.GRY, w: 6, edge: false }, t, 0.02); L.INK_(c, { closed: true, w: 1.8, amp: 0.1, passes: 1 }, t, 0.03); const top = [[cx - r * 1.3, cy - r * 0.9], [cx, cy - r * 1.3], [cx + r * 1.3, cy - r * 0.9], [cx, cy - r * 0.55]]; L.MRK([top], { col: L.INKM(0.8), w: 4, edge: false, op: 'source-over' }, t + 0.02, 0.02); }
  return t0 + n * dt;
}
function optionGrid(L, x, y, cols, rows, gap, t0, dt, o = {}) {   // a wall of option cards (tiny boxes)
  for (let i = 0; i < cols * rows; i++) { const cx = x + (i % cols) * gap, cy = y + Math.floor(i / cols) * gap, b = L.rrect(cx - gap * 0.36, cy - gap * 0.3, gap * 0.72, gap * 0.6, 5), t = t0 + i * dt; L.FILL(b, t); if (o.tint && o.tint(i)) L.MRK([b], { col: o.tint(i), w: 6, edge: false }, t + 0.02, 0.02); L.INK_(b, { closed: true, w: 1.8, amp: 0.2, passes: 1, alpha: o.alpha ?? 1 }, t, 0.03); }
  return t0 + cols * rows * dt;
}
function medal(L, cx, cy, r, t0) { L.INK_([[cx - r * 0.6, cy - r * 2.2], [cx, cy - r * 0.9], [cx + r * 0.6, cy - r * 2.2]], { w: 3, amp: 0.2, passes: 1 }, t0, 0.06); const c = L.ell(cx, cy, r, r, 0, L.TAU, 30); L.FILL(c, t0 + 0.05); L.MRK([c], { col: L.YEL, w: 12 }, t0 + 0.08, 0.06); L.INK_(c, { closed: true, w: 3, amp: 0.2 }, t0 + 0.05, 0.08); star(L, cx, cy, r * 0.5, t0 + 0.12); return t0 + 0.3; }
function train(L, x, y, s, t0) { const b = L.rrect(x, y - 90 * s, 220 * s, 80 * s, 14 * s); L.FILL(b, t0); L.MRK([b], { col: L.GRY2, w: 10 }, t0 + 0.05, 0.05); L.INK_(b, { closed: true, w: 2.6, amp: 0.3 }, t0, 0.08); for (let i = 0; i < 3; i++) L.INK_(L.rrect(x + 20 * s + i * 66 * s, y - 76 * s, 46 * s, 30 * s, 4), { closed: true, w: 2, amp: 0.1, passes: 1 }, t0 + 0.08 + i * 0.03, 0.03); for (const wx of [40, 180]) { const w = L.ell(x + wx * s, y, 14 * s, 14 * s, 0, L.TAU, 14); L.FILL(w, t0 + 0.14); L.INK_(w, { closed: true, w: 2.4, amp: 0.1, passes: 1 }, t0 + 0.14, 0.03); } L.INK_(L.line(x - 30 * s, y + 16 * s, x + 260 * s, y + 16 * s), { w: 2.4, amp: 0.3, passes: 1 }, t0 + 0.16, 0.05); return t0 + 0.22; }
function upDown(L, x, y, text, up, t0, o = {}) {   // a label with an up/down arrow
  L.TXT(text, x, y, o.size || 44, { f: 'KB', align: 'left' }, t0, 0.3);
  const ax = x - 50, P = up ? [[ax, y + 6], [ax, y - 46]] : [[ax, y - 46], [ax, y + 6]];
  return L.inkArrow(P, { w: 4, head: 16, col: up ? L.YELD : L.INK }, t0 + 0.05, 0.12);
}
function loopArrows(L, cx, cy, r, t0, d = 0.6) {   // two curved arrows chasing each other (back and forth / swap)
  L.inkArrow(L.ell(cx, cy, r, r * 0.7, Math.PI * 1.1, Math.PI * 1.9, 30), { w: 4, head: 16 }, t0, d * 0.5);
  return L.inkArrow(L.ell(cx, cy, r, r * 0.7, Math.PI * 0.1, Math.PI * 0.9, 30), { w: 4, head: 16 }, t0 + d * 0.5, d * 0.5);
}
function shelf(L, x, y, w, t0) { L.INK_(L.line(x, y, x + w, y), { w: 4, amp: 0.3 }, t0, 0.1); L.INK_(L.line(x, y + 14, x + w, y + 14), { w: 2, amp: 0.3, passes: 1 }, t0 + 0.05, 0.08); return t0 + 0.14; }
function target(L, cx, cy, r, t0) { for (let i = 3; i >= 1; i--) { const c = L.ell(cx, cy, r * i / 3, r * i / 3, 0, L.TAU, 36); L.FILL(c, t0 + (3 - i) * 0.05); if (i === 1) L.MRK([c], { col: L.YEL, w: 10, edge: false }, t0 + 0.2, 0.05); L.INK_(c, { closed: true, w: 2.8, amp: 0.3, passes: 1 }, t0 + (3 - i) * 0.05, 0.08); } return t0 + 0.3; }
function treadmill(L, x, y, w, t0) {   // a moving belt under a walker (the endless search)
  const b = L.rrect(x, y - 24, w, 48, 24); L.FILL(b, t0); L.MRK([b], { col: L.GRY2, w: 10 }, t0 + 0.05, 0.06); L.INK_(b, { closed: true, w: 3, amp: 0.3 }, t0, 0.12);
  for (let i = 0; i < 6; i++) L.INK_(L.line(x + 40 + i * (w - 80) / 5, y - 10, x + 30 + i * (w - 80) / 5, y + 10), { w: 2, amp: 0.1, passes: 1 }, t0 + 0.1 + i * 0.02, 0.02);
  L.INK_(L.line(x + w - 30, y - 24, x + w - 10, y - 200), { w: 4, amp: 0.2, passes: 1 }, t0 + 0.15, 0.06);
  return t0 + 0.25;
}
function gear(L, cx, cy, r, t0, o = {}) { const P = []; for (let i = 0; i <= 96; i++) { const a = i / 96 * L.TAU, rr = r * (Math.sin(a * 8) > 0.2 ? 1 : 0.82); P.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } L.FILL(P, t0); L.MRK([P], { col: o.col || L.GRY2, w: 12 }, t0 + 0.05, 0.06); L.INK_(P, { closed: true, w: 2.8, amp: 0.2, passes: 1 }, t0, 0.12); L.INK_(L.ell(cx, cy, r * 0.3, r * 0.3, 0, L.TAU, 20), { closed: true, w: 2.4, amp: 0.1, passes: 1 }, t0 + 0.1, 0.04); return t0 + 0.2; }
function jacket(L, cx, cy, s, t0, o = {}) { sweater(L, cx, cy, s, t0, o); L.INK_(L.line(cx, cy - 82 * s, cx, cy + 100 * s), { w: 2.6, amp: 0.2, passes: 1 }, t0 + 0.22, 0.06); for (let i = 0; i < 3; i++) dot(L, cx + 10 * s, cy - 40 * s + i * 40 * s, 3 * s, t0 + 0.26 + i * 0.02); return t0 + 0.34; }
function houseBig(L, cx, y, s, t0) { return house(L, cx, y, s, t0); }

// ---------- this episode's parts (2026-12-05, regret: action vs inaction) ----------
function bakery(L, x, y, w, t0, o = {}) {   // a little shop front: y = pavement; awning, window with a cake, door, sign
  const h = w * 0.78, k = o.k || 1;
  const wall = [[x, y], [x, y - h], [x + w, y - h], [x + w, y]];
  L.FILL(wall, t0); L.MRK([wall], { col: L.GRY2, w: 14, ang: 1.1 }, t0 + 0.08, 0.1); L.INK_(wall, { closed: true, w: 3.2, amp: 0.5 }, t0, 0.18 * k);
  const sg = L.rrect(x + w * 0.18, y - h + 16, w * 0.64, h * 0.17, 10); L.FILL(sg, t0 + 0.12); L.MRK([sg], { col: o.lit ? L.YEL : L.GRY, w: 12 }, t0 + 0.16, 0.08); L.INK_(sg, { closed: true, w: 2.6, amp: 0.3, passes: 1 }, t0 + 0.12, 0.1);
  L.TXT(o.name || 'BAKERY', x + w / 2, y - h + 16 + h * 0.13, h * 0.11, { f: 'KB', align: 'center' }, t0 + 0.2, 0.3);
  const ay = y - h + h * 0.24, n = 6;
  for (let i = 0; i < n; i++) { const ax = x - 10 + i * (w + 20) / n, P = [[ax, ay], [ax + (w + 20) / n, ay], [ax + (w + 20) / n, ay + 40], [ax, ay + 40]]; L.FILL(P, t0 + 0.25); if (i % 2 === 0) L.MRK([P], { col: L.YEL, w: 10, edge: false }, t0 + 0.28 + i * 0.02, 0.04); L.INK_(P, { closed: true, w: 2.2, amp: 0.3, passes: 1 }, t0 + 0.25 + i * 0.02, 0.05); }
  const win = L.rrect(x + w * 0.08, ay + 70, w * 0.5, h * 0.42, 8); L.FILL(win, t0 + 0.35); L.INK_(win, { closed: true, w: 2.8, amp: 0.4 }, t0 + 0.35, 0.12);
  const cx = x + w * 0.33, cy = ay + 70 + h * 0.32, cake = [[cx - 40, cy], [cx - 40, cy - 40], [cx + 40, cy - 40], [cx + 40, cy]];
  L.FILL(cake, t0 + 0.45); L.MRK([cake], { col: 'rgba(200,150,80,0.45)', w: 10 }, t0 + 0.48, 0.05); L.INK_(cake, { closed: true, w: 2.4, amp: 0.2, passes: 1 }, t0 + 0.45, 0.06);
  L.INK_(L.line(cx, cy - 40, cx, cy - 62), { w: 2.4, amp: 0.1, passes: 1 }, t0 + 0.5, 0.03);
  L.door(x + w * 0.66, y, w * 0.25, h * 0.5, t0 + 0.4, { open: o.open ?? 0, k: 0.6 });
  return t0 + 0.6;
}
function roads(L, x, y, w, t0, o = {}) {   // a path splits: the walked road (solid, footprints) and the road not taken (dashed, it grows)
  L.INK_(L.line(x, y, x + w * 0.3, y), { w: 4, amp: 0.4 }, t0, 0.12);
  const up = L.bez([x + w * 0.3, y], [x + w * 0.5, y - 20], [x + w * 0.65, y - (o.rise || 260)], [x + w, y - (o.rise || 260) - 40]);
  const dn = L.bez([x + w * 0.3, y], [x + w * 0.5, y + 20], [x + w * 0.65, y + 120], [x + w, y + 140]);
  L.INK_(dn, { w: 4, amp: 0.5 }, t0 + 0.15, 0.25);
  for (let i = 0; i < 5; i++) { const p = dn[Math.round(4 + i * 5)]; L.INK_(L.ell(p[0], p[1] - 10, 7, 4, 0, L.TAU, 10), { closed: true, w: 2, amp: 0.1, passes: 1 }, t0 + 0.3 + i * 0.05, 0.03); }
  L.INK_(up, { w: 4, amp: 0.5, dash: [16, 12] }, t0 + (o.upT ?? 0.4), 0.3);
  if (o.glow) L.MST(up, { w: 18, col: L.YEL }, o.glow, 0.5);
  if (o.walked !== false) L.TXT(o.lo || 'the one I took', x + w * 0.8, y + 210, o.ls || 36, { f: 'PH', align: 'center', col: L.INK2 }, t0 + 0.4, 0.4);
  L.TXT(o.hi || 'the one I didn\'t', x + w * 0.78, y - (o.rise || 260) - 100, o.ls || 36, { f: 'KB', align: 'center' }, t0 + (o.upT ?? 0.4) + 0.2, 0.4);
  return t0 + (o.upT ?? 0.4) + 0.6;
}
function stockCard(L, x, y, w, h, label, t0, o = {}) {   // a share certificate with a little line chart
  L.box(x, y, w, h, t0, 0.2, { r: 12, tint: o.tint || null });
  L.TXT(label, x + 50, y + 70, 56, { f: 'KB', align: 'center' }, t0 + 0.15, 0.2);
  const P = []; for (let i = 0; i <= 12; i++) P.push([x + 100 + (w - 130) * i / 12, y + h * 0.62 - (o.up ? i * 0.03 : -i * 0.015) * h - Math.sin(i * 1.9) * 10]);
  L.MST(P, { w: 5, col: L.INK, amp: 0.4 }, t0 + 0.25, 0.3);
  return t0 + 0.55;
}
function pegBoard(L, x, y, w, t0, o = {}) {   // the museum wall: two pegs, ACTION and INACTION
  L.INK_(L.line(x, y, x + w, y), { w: 5, amp: 0.3 }, t0, 0.14);
  [[x + w * 0.25, 'ACTION'], [x + w * 0.75, 'INACTION']].forEach(([px, t], i) => { const pg = L.ell(px, y + 24, 12, 12, 0, L.TAU, 14); L.FILL(pg, t0 + 0.1); L.MRK([pg], { col: L.INKM(0.9), w: 6, edge: false, op: 'source-over' }, t0 + 0.12, 0.04); L.TXT(t, px, y - 30, o.ls || 44, { f: 'KB', align: 'center' }, t0 + 0.15 + i * 0.1, 0.3); });
  return t0 + 0.4;
}
function regCard(L, cx, cy, s, t0, o = {}) {   // a regret card hanging from a peg (string to cy - 70 s)
  L.INK_([[cx, cy - 70 * s], [cx - 30 * s, cy - 40 * s]], { w: 1.8, amp: 0.1, passes: 1 }, t0, 0.03); L.INK_([[cx, cy - 70 * s], [cx + 30 * s, cy - 40 * s]], { w: 1.8, amp: 0.1, passes: 1 }, t0, 0.03);
  const b = L.rrect(cx - 50 * s, cy - 40 * s, 100 * s, 120 * s, 6 * s); L.FILL(b, t0 + 0.03); L.MRK([b], { col: o.col || L.GRY, w: 10, edge: false }, t0 + 0.05, 0.04); L.INK_(b, { closed: true, w: 2.2, amp: 0.2, passes: 1 }, t0 + 0.03, 0.05);
  for (let i = 0; i < 3; i++) L.INK_(L.line(cx - 34 * s, cy - 10 * s + i * 24 * s, cx + 34 * s - (i === 2 ? 24 * s : 0), cy - 10 * s + i * 24 * s), { w: 1.6, amp: 0.4, passes: 1, alpha: 0.7 }, t0 + 0.07 + i * 0.02, 0.03);
  return t0 + 0.14;
}
function busStop(L, x, y, s, t0) { L.INK_(L.line(x, y, x, y - 300 * s), { w: 4, amp: 0.2, passes: 1 }, t0, 0.08); const sg = L.ell(x, y - 330 * s, 40 * s, 40 * s, 0, L.TAU, 24); L.FILL(sg, t0 + 0.08); L.MRK([sg], { col: L.YEL, w: 10 }, t0 + 0.1, 0.05); L.INK_(sg, { closed: true, w: 2.6, amp: 0.2, passes: 1 }, t0 + 0.08, 0.06); L.TXT('BUS', x, y - 320 * s, 26 * s, { f: 'KB', align: 'center' }, t0 + 0.12, 0.1); return t0 + 0.2; }
function washer(L, cx, y, s, t0) { const b = L.rrect(cx - 70 * s, y - 170 * s, 140 * s, 170 * s, 10 * s); L.FILL(b, t0); L.MRK([b], { col: L.GRY2, w: 10 }, t0 + 0.05, 0.05); L.INK_(b, { closed: true, w: 2.8, amp: 0.3 }, t0, 0.1); const d = L.ell(cx, y - 80 * s, 46 * s, 46 * s, 0, L.TAU, 30); L.FILL(d, t0 + 0.08); L.INK_(d, { closed: true, w: 2.6, amp: 0.2, passes: 1 }, t0 + 0.08, 0.08); L.INK_(L.ell(cx, y - 80 * s, 30 * s, 30 * s, 0.4, 2.4, 14), { w: 2, amp: 0.2, passes: 1 }, t0 + 0.14, 0.05); return t0 + 0.2; }
function weekStrip(L, x, y, w, t0, o = {}) {   // a calendar week: 7 boxes
  const cw = w / 7; for (let i = 0; i < 7; i++) { const b = L.rrect(x + i * cw, y, cw - 8, cw * 0.9, 6); L.FILL(b, t0 + i * 0.03); if (o.hl === i) L.MRK([b], { col: L.YEL, w: 10, edge: false }, t0 + 0.2, 0.05); L.INK_(b, { closed: true, w: 2.2, amp: 0.2, passes: 1 }, t0 + i * 0.03, 0.04); L.TXT('MTWTFSS'[i], x + i * cw + cw / 2 - 4, y + cw * 0.58, cw * 0.4, { f: 'KB', align: 'center' }, t0 + 0.05 + i * 0.03, 0.05); }
  return t0 + 0.3;
}
function lifeLine(L, x, y, w, t0, o = {}) {   // a long timeline from "born" to "now", with small ticks
  L.inkArrow([[x, y], [x + w, y]], { w: 4 }, t0, 0.3);
  for (let i = 1; i < 8; i++) L.INK_(L.line(x + w * i / 8, y - 12, x + w * i / 8, y + 12), { w: 2, amp: 0.1, passes: 1 }, t0 + 0.1 + i * 0.02, 0.02);
  L.TXT(o.a || 'born', x, y + 50, 34, { f: 'PH', align: 'center', col: L.INK2 }, t0 + 0.2, 0.2); L.TXT(o.b || 'now', x + w, y + 50, 34, { f: 'PH', align: 'center', col: L.INK2 }, t0 + 0.25, 0.2);
  return t0 + 0.4;
}
function golfClub(L, cx, cy, s, t0) { L.INK_(L.line(cx, cy - 120 * s, cx + 20 * s, cy + 80 * s), { w: 4, amp: 0.1, passes: 1 }, t0, 0.06); const h = [[cx + 20 * s, cy + 80 * s], [cx + 60 * s, cy + 84 * s], [cx + 60 * s, cy + 100 * s], [cx + 14 * s, cy + 98 * s]]; L.FILL(h, t0 + 0.05); L.MRK([h], { col: L.GRYD, w: 6 }, t0 + 0.06, 0.03); L.INK_(h, { closed: true, w: 2.4, amp: 0.1, passes: 1 }, t0 + 0.05, 0.04); const b = L.ell(cx + 90 * s, cy + 92 * s, 10 * s, 10 * s, 0, L.TAU, 14); L.FILL(b, t0 + 0.1); L.INK_(b, { closed: true, w: 2, amp: 0.1, passes: 1 }, t0 + 0.1, 0.03); return t0 + 0.14; }
function postStamp(L, cx, cy, s, t0) { const P = []; const w = 60 * s, h = 76 * s; for (let i = 0; i <= 40; i++) { const u = i / 40, per = u < 0.25 ? [cx - w + 8 * w * u, cy - h] : u < 0.5 ? [cx + w, cy - h + 8 * h * (u - 0.25)] : u < 0.75 ? [cx + w - 8 * w * (u - 0.5), cy + h] : [cx - w, cy + h - 8 * h * (u - 0.75)]; const wob = (i % 2) ? 5 * s : 0; P.push([per[0] + (per[0] > cx ? wob : -wob) * (Math.abs(per[1] - cy) < h - 1 ? 1 : 0), per[1] + (per[1] > cy ? wob : -wob) * (Math.abs(per[0] - cx) < w - 1 ? 1 : 0)]); } L.FILL(P, t0); L.MRK([P], { col: L.YEL, w: 10 }, t0 + 0.04, 0.04); L.INK_(P, { closed: true, w: 2.2, amp: 0.2, passes: 1 }, t0, 0.08); L.INK_(L.ell(cx, cy, 24 * s, 24 * s, 0, L.TAU, 20), { closed: true, w: 2, amp: 0.3, passes: 1 }, t0 + 0.08, 0.05); return t0 + 0.16; }
function lining(L, cx, cy, w, h, t0) { cloud(L, cx, cy, w, h, t0, { tint: L.GRY2 }); const P = L.ell(cx, cy + h * 0.08, w * 0.54, h * 0.56, 0.15 * Math.PI, 0.85 * Math.PI, 30); return L.MST(P, { w: 10, col: L.YELD }, t0 + 0.35, 0.3); }
function ticket(L, cx, cy, s, t0, o = {}) { const b = L.rrect(cx - 60 * s, cy - 34 * s, 120 * s, 68 * s, 8 * s); L.FILL(b, t0); L.MRK([b], { col: o.col || L.GRY2, w: 8, edge: false }, t0 + 0.03, 0.04); L.INK_(b, { closed: true, w: 2.2, amp: 0.2, passes: 1, dash: o.dash || null }, t0, 0.06); L.INK_(L.line(cx + 26 * s, cy - 34 * s, cx + 26 * s, cy + 34 * s), { w: 1.6, amp: 0.1, passes: 1, dash: [5, 5] }, t0 + 0.05, 0.03); if (o.text) L.TXT(o.text, cx - 14 * s, cy + 10 * s, 26 * s, { f: 'KB', align: 'center' }, t0 + 0.06, 0.1); return t0 + 0.12; }


// ---------- this episode's parts (2026-12-07, unfinished tasks / Zeigarnik myth-check) ----------
// the open loop: a pen circle with a gap (unfinished); o.close = time a yellow stroke closes the gap
function openLoop(L, cx, cy, r, t0, o = {}) {
  const gap = o.gap ?? 0.55, a0 = -Math.PI / 2 + gap / 2, a1 = a0 + L.TAU - gap;
  L.INK_(L.ell(cx, cy, r, r, a0, a1, 60), { w: o.w || 5, amp: 0.6 }, t0, o.d ?? 0.4);
  const tip = [cx + Math.cos(a1) * r, cy + Math.sin(a1) * r];
  if (o.arrow !== false) L.arrowHead(tip[0], tip[1], a1 + Math.PI / 2, 18 * (r / 120), { w: o.w || 5 }, t0 + (o.d ?? 0.4));
  if (o.close) L.MST(L.ell(cx, cy, r, r, a1 - 0.05, a1 + gap + 0.1, 16), { w: (o.w || 5) * 3, col: L.YELD }, o.close, 0.3);
  return t0 + (o.d ?? 0.4) + 0.1;
}
// a to-do slip: a small card with a checkbox and text; o.tick = time the box gets a tick; o.half = half-written line
function slip(L, x, y, w, text, t0, o = {}) {
  const h = o.h || 70, b = L.rrect(x, y, w, h, 8), rot = o.rot || 0;
  L.FILL(b, t0); L.MRK([b], { col: o.col || 'rgba(150,150,150,0.14)', w: 10, edge: false }, t0 + 0.04, 0.05); L.dropShadow(b, 5, 6, t0 + 0.08, 0.04);
  L.INK_(b, { closed: true, w: 2.4, amp: 0.3, passes: 1 }, t0, 0.08);
  const bx = L.rrect(x + 16, y + h / 2 - 15, 30, 30, 4); L.INK_(bx, { closed: true, w: 2.4, amp: 0.2, passes: 1 }, t0 + 0.06, 0.04);
  if (text) L.TXT(text, x + 60, y + h / 2 + (o.size || 30) * 0.34, o.size || 30, { f: 'PH' }, t0 + 0.1, o.td ?? 0.3);
  if (o.half && !text) L.INK_(L.line(x + 60, y + h / 2, x + 60 + (w - 90) * 0.5, y + h / 2), { w: 2, amp: 0.6, passes: 1 }, t0 + 0.1, 0.1);
  if (o.half && text) L.INK_(L.line(x + w - 70, y + h / 2 + 6, x + w - 24, y + h / 2 + 6), { w: 2, amp: 0.3, passes: 1, dash: [6, 6] }, t0 + 0.3, 0.06);
  if (o.tick) L.check(x + 31, y + h / 2, 0.9, o.tick);
  return t0 + 0.3;
}
// a café table seen from the front (top at y), with a chair each side
function cafeTable(L, cx, y, w, t0) {
  const top = L.rrect(cx - w / 2, y - 12, w, 24, 8); L.FILL(top, t0); L.MRK([top], { col: L.GRY2, w: 10 }, t0 + 0.05, 0.05); L.INK_(top, { closed: true, w: 3, amp: 0.4 }, t0, 0.12);
  L.INK_(L.line(cx, y + 12, cx, y + 170), { w: 4, amp: 0.2, passes: 1 }, t0 + 0.1, 0.05); L.INK_(L.line(cx - 70, y + 170, cx + 70, y + 170), { w: 4, amp: 0.2, passes: 1 }, t0 + 0.14, 0.05);
  return t0 + 0.2;
}
// a waiter: a person with an apron and a little notepad tucked away (no pen notes: he keeps it in his head)
function waiter(L, x, y, s, t0, o = {}) {
  const P = L.person(x, y, s, t0, { pose: o.pose || 'stand', kind: o.kind || 'smile', look: o.look || [1, 0], hair: 'tuft', k: 0.5, dir: o.dir || 1, reach2: o.reach2 });
  const ap = [[x - 26 * s, y - 100 * s], [x + 26 * s, y - 100 * s], [x + 30 * s, y - 40 * s], [x - 30 * s, y - 40 * s]];
  L.FILL(ap, P.end); L.MRK([ap], { col: 'rgba(255,255,255,0.0)', w: 2 }, P.end, 0.01); L.INK_(ap, { closed: true, w: 2.4, amp: 0.3, passes: 1 }, P.end, 0.06);
  L.INK_(L.line(x - 30 * s, y - 104 * s, x + 30 * s, y - 104 * s), { w: 2.4, amp: 0.2, passes: 1 }, P.end + 0.04, 0.03);
  // bow tie
  const [hx, hy, r] = P.head; L.INK_([[hx - 10 * s, hy + r * 1.1], [hx + 10 * s, hy + r * 1.3], [hx + 10 * s, hy + r * 1.1], [hx - 10 * s, hy + r * 1.3], [hx - 10 * s, hy + r * 1.1]], { w: 2.2, amp: 0.1, passes: 1 }, P.end + 0.05, 0.04);
  return P;
}
function tray(L, hx, hy, s, t0) {   // a round tray balanced on a hand, a glass and a cup on it
  const tr = L.ell(hx, hy - 6 * s, 70 * s, 12 * s, 0, L.TAU, 30); L.FILL(tr, t0); L.MRK([tr], { col: L.GRY2, w: 8 }, t0 + 0.04, 0.04); L.INK_(tr, { closed: true, w: 2.6, amp: 0.2, passes: 1 }, t0, 0.08);
  const gl = [[hx - 40 * s, hy - 16 * s], [hx - 34 * s, hy - 70 * s], [hx - 14 * s, hy - 70 * s], [hx - 18 * s, hy - 16 * s]]; L.FILL(gl, t0 + 0.06); L.INK_(gl, { closed: true, w: 2.2, amp: 0.1, passes: 1 }, t0 + 0.06, 0.05);
  L.cup(hx + 24 * s, hy - 44 * s, 0.7 * s, t0 + 0.1, { k: 0.5 });
  return t0 + 0.3;
}
// a clay dog (one of Zeigarnik's tasks), half modelled when o.half
function clayDog(L, cx, cy, s, t0, o = {}) {
  const body = L.ell(cx, cy, 60 * s, 30 * s, 0, L.TAU, 30); L.FILL(body, t0); L.MRK([body], { col: 'rgba(170,120,80,0.35)', w: 10 }, t0 + 0.05, 0.05); L.INK_(body, { closed: true, w: 2.6, amp: 0.5 }, t0, 0.1);
  const hd = L.ell(cx + 64 * s, cy - 30 * s, 26 * s, 22 * s, 0, L.TAU, 24); L.FILL(hd, t0 + 0.08); L.MRK([hd], { col: 'rgba(170,120,80,0.35)', w: 8 }, t0 + 0.1, 0.04); L.INK_(hd, { closed: true, w: 2.6, amp: 0.4 }, t0 + 0.08, 0.08);
  const legs = o.half ? 2 : 4; for (let i = 0; i < legs; i++) L.INK_(L.line(cx - 40 * s + i * 26 * s, cy + 26 * s, cx - 42 * s + i * 26 * s, cy + 58 * s), { w: 5 * s, amp: 0.2, passes: 1 }, t0 + 0.14 + i * 0.03, 0.04);
  if (o.half) for (let i = 0; i < 2; i++) L.INK_(L.ell(cx + 20 * s + i * 26 * s, cy + 70 * s, 9 * s, 6 * s, 0, L.TAU, 12), { closed: true, w: 2, amp: 0.3, passes: 1, dash: [5, 5] }, t0 + 0.2, 0.04);
  L.INK_(L.quad([cx - 58 * s, cy - 10 * s], [cx - 90 * s, cy - 30 * s], [cx - 86 * s, cy - 50 * s]), { w: 4 * s, amp: 0.2, passes: 1 }, t0 + 0.22, 0.04);
  return t0 + 0.3;
}
function cardBox(L, cx, cy, s, t0, o = {}) {   // a flat-pack cardboard box; o.half = one flap still open
  const f = [[cx - 60 * s, cy - 30 * s], [cx + 40 * s, cy - 30 * s], [cx + 40 * s, cy + 50 * s], [cx - 60 * s, cy + 50 * s]];
  const sd = [[cx + 40 * s, cy - 30 * s], [cx + 70 * s, cy - 50 * s], [cx + 70 * s, cy + 30 * s], [cx + 40 * s, cy + 50 * s]];
  L.FILL(f, t0); L.MRK([f], { col: 'rgba(190,150,90,0.35)', w: 10 }, t0 + 0.04, 0.05); L.INK_(f, { closed: true, w: 2.6, amp: 0.3 }, t0, 0.08);
  L.FILL(sd, t0 + 0.06); L.MRK([sd], { col: 'rgba(150,110,60,0.35)', w: 10 }, t0 + 0.08, 0.04); L.INK_(sd, { closed: true, w: 2.6, amp: 0.3 }, t0 + 0.06, 0.08);
  if (o.half) L.INK_([[cx - 60 * s, cy - 30 * s], [cx - 40 * s, cy - 80 * s], [cx + 50 * s, cy - 80 * s], [cx + 40 * s, cy - 30 * s]], { w: 2.4, amp: 0.3, passes: 1, dash: [8, 6] }, t0 + 0.14, 0.08);
  else L.INK_([[cx - 60 * s, cy - 30 * s], [cx - 30 * s, cy - 50 * s], [cx + 70 * s, cy - 50 * s]], { w: 2.6, amp: 0.3, passes: 1 }, t0 + 0.14, 0.06);
  return t0 + 0.24;
}
// a ratio dial: a number line from lo to hi with a tick at 1 (a tie); returns xAt(v)
function ratioLine(L, x, y, w, t0, o = {}) {
  const lo = o.lo ?? 0.5, hi = o.hi ?? 2.0, xAt = v => x + (v - lo) / (hi - lo) * w;
  L.inkArrow([[x, y], [x + w, y]], { w: 4 }, t0, 0.3);
  for (let v = Math.ceil(lo * 2) / 2; v <= hi + 1e-6; v += 0.5) { L.INK_(L.line(xAt(v), y - 14, xAt(v), y + 14), { w: 2.4, amp: 0.1, passes: 1 }, t0 + 0.2, 0.03); L.TXT(v.toFixed(1), xAt(v), y + 56, o.ls || 32, { f: 'PH', align: 'center', col: L.INK2 }, t0 + 0.25, 0.2); }
  L.INK_(L.line(xAt(1), y - 70, xAt(1), y + 20), { w: 3, amp: 0.2, passes: 1, dash: [10, 8] }, t0 + 0.3, 0.1);
  L.TXT('tie', xAt(1), y - 84, o.ls || 32, { f: 'KB', align: 'center' }, t0 + 0.35, 0.2);
  return xAt;
}
function pin(L, px, y, label, t0, o = {}) {   // a marker pin standing on the ratio line
  const c = L.ell(px, y - 60, 22, 22, 0, L.TAU, 20); L.INK_(L.line(px, y - 40, px, y), { w: 3, amp: 0.1, passes: 1 }, t0, 0.04);
  L.FILL(c, t0 + 0.04); L.MRK([c], { col: o.col || L.YEL, w: 10 }, t0 + 0.06, 0.05); L.INK_(c, { closed: true, w: 2.6, amp: 0.2, passes: 1 }, t0 + 0.04, 0.06);
  if (label) L.TXT(label, px, o.below ? y + 130 : y - 100, o.ls || 40, { f: 'KB', align: 'center' }, t0 + 0.1, 0.3);
  return t0 + 0.3;
}
function paperStack(L, x, y, n, t0, dt = 0.06, o = {}) {   // a stack of papers (studies); y = bottom
  for (let i = 0; i < n; i++) { const p = [[x + i * 3, y - i * 14 - 120], [x + 200 + i * 3, y - i * 14 - 120], [x + 200 + i * 3, y - i * 14], [x + i * 3, y - i * 14]]; L.FILL(p, t0 + i * dt); L.INK_(p, { closed: true, w: 2, amp: 0.3, passes: 1 }, t0 + i * dt, 0.04); }
  return t0 + n * dt;
}
// a plan card: WHEN / WHERE / HOW lines being filled in
function planCard(L, x, y, w, h, t0, o = {}) {
  L.box(x, y, w, h, t0, 0.25, { r: 16, tint: o.tint || null });
  const rows = o.rows || ['WHEN', 'WHERE', 'HOW']; let t = t0 + 0.3;
  rows.forEach((r, i) => { const yy = y + 90 + i * (h - 120) / rows.length; L.TXT(r, x + 40, yy, o.size || 40, { f: 'KB' }, o.rt ? o.rt[i] : t, 0.2); L.INK_(L.line(x + 40 + (o.size || 40) * 3.6, yy, x + w - 40, yy), { w: 2, amp: 0.6, passes: 1 }, (o.rt ? o.rt[i] : t) + 0.2, 0.2); if (o.vals) L.TXT(o.vals[i], x + 50 + (o.size || 40) * 3.6, yy - 8, (o.size || 40) * 0.85, { f: 'PH', col: L.INK2 }, (o.rt ? o.rt[i] : t) + 0.3, 0.3); t += 0.4; });
  return t;
}
function zzz(L, cx, cy, s, t0) { ['z', 'z', 'Z'].forEach((c, i) => L.TXT(c, cx + i * 30 * s, cy - i * 34 * s, (30 + i * 12) * s, { f: 'KB', align: 'center' }, t0 + i * 0.2, 0.15)); return t0 + 0.6; }
// a detective novel shown open, with one big word in a window (read one word at a time)
function wordReader(L, x, y, w, h, word, t0, o = {}) {
  const sc = L.rrect(x, y, w, h, 14); L.FILL(sc, t0); L.MRK([sc], { col: L.GRY, w: 12 }, t0 + 0.05, 0.06); L.INK_(sc, { closed: true, w: 3, amp: 0.4 }, t0, 0.14);
  L.TXT(word, x + w / 2, y + h / 2 + (o.size || 60) * 0.34, o.size || 60, { f: 'KB', align: 'center' }, t0 + 0.2, 0.2);
  L.TXT('space bar → next word', x + w / 2, y + h + 50, 30, { f: 'PH', align: 'center', col: L.INK2 }, t0 + 0.3, 0.3);
  return t0 + 0.4;
}
function typewriter(L, cx, y, s, t0) {   // y = desk; a typewriter with a half-typed page
  const b = L.rrect(cx - 120 * s, y - 90 * s, 240 * s, 90 * s, 14 * s); L.FILL(b, t0); L.MRK([b], { col: L.GRY2, w: 12 }, t0 + 0.05, 0.06); L.INK_(b, { closed: true, w: 3, amp: 0.3 }, t0, 0.12);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const k = L.ell(cx - 90 * s + i * 30 * s, y - 60 * s + r * 26 * s, 9 * s, 7 * s, 0, L.TAU, 10); L.INK_(k, { closed: true, w: 1.8, amp: 0.1, passes: 1 }, t0 + 0.1 + (r * 7 + i) * 0.008, 0.02); }
  const pg = [[cx - 80 * s, y - 90 * s], [cx - 80 * s, y - 260 * s], [cx + 80 * s, y - 260 * s], [cx + 80 * s, y - 90 * s]]; L.FILL(pg, t0 + 0.2); L.INK_(pg, { closed: true, w: 2.4, amp: 0.3, passes: 1 }, t0 + 0.2, 0.08);
  for (let i = 0; i < 4; i++) L.INK_(L.line(cx - 64 * s, y - 236 * s + i * 22 * s, cx + (i === 3 ? -10 : 64) * s, y - 236 * s + i * 22 * s), { w: 1.6, amp: 0.4, passes: 1, alpha: 0.7 }, t0 + 0.26 + i * 0.03, 0.04);
  return t0 + 0.4;
}
function jigsawTable(L, x, y, w, t0, o = {}) {   // a half-finished jigsaw on a table top (y = table top)
  const top = L.rrect(x, y - 10, w, 20, 6); L.FILL(top, t0); L.INK_(top, { closed: true, w: 3, amp: 0.3 }, t0, 0.1);
  L.INK_(L.line(x + 30, y + 10, x + 30, y + 160), { w: 3.4, amp: 0.2, passes: 1 }, t0 + 0.06, 0.04); L.INK_(L.line(x + w - 30, y + 10, x + w - 30, y + 160), { w: 3.4, amp: 0.2, passes: 1 }, t0 + 0.08, 0.04);
  const fr = [[x + 40, y - 14], [x + w - 40, y - 14], [x + w - 70, y - 70], [x + 70, y - 70]]; L.FILL(fr, t0 + 0.1); L.INK_(fr, { closed: true, w: 2.4, amp: 0.3, passes: 1 }, t0 + 0.1, 0.08);
  for (let i = 0; i < 9; i++) { const px = x + 90 + (i % 5) * (w - 180) / 5, py = y - 54 + Math.floor(i / 5) * 24; const c = L.rrect(px, py, (w - 180) / 5 - 6, 18, 3); L.MRK([c], { col: i % 3 ? L.GRY2 : L.YEL, w: 6, edge: false }, t0 + 0.16 + i * 0.03, 0.03); }
  return t0 + 0.5;
}

// ===== cold open (EXP-overthinkingpad-002 TREATMENT: payoff first) =====
def(LONG, 'hook1', blk(0, 1), { purpose: 'payoff first: if you\'ve lain awake with a half-finished task circling your head, the research says your brain doesn\'t keep a perfect list, it pulls you back; and a plan can quiet the pull without finishing anything', shot: 'opens close on "you" awake in bed with an unfinished slip circling the head (drawn before frame 0); on "pull" a slow move right to a big open loop with an arrow; on "quiet" settle wide as a plan card closes the loop in yellow', sfx: 'a soft pen tap on frame 0; pen on the slips; a warm pluck when the loop closes', noAutoCam: true }, (S, L) => {
  const B = blk(0, 1), [x, y] = B, c = S.fit(B);
  S.cam(S.t0 - 0.01, x + 380, y + 470, 1.5, 0.01); S.cam(S.at('research') - 0.5, x + 700, y + 450, c.z * 1.12, 1.8, 'io'); S.cam(S.at('quiet') - 0.6, c.x, c.y, c.z * 1.02, 1.6, 'io');
  moon(L, x + 110, y + 120, 42, S.t0 - 1.5); L.INK_(L.rrect(x + 30, y + 50, 190, 160, 8), { closed: true, w: 2.6, amp: 0.4, passes: 1 }, S.t0 - 1.55, 0.1);
  const P = bed(L, x + 140, y + 800, 520, S.t0 - 1.4, { you: true, kind: 'worry', look: [0.3, -1], k: 0.5 });
  const [hx, hy] = P.head;
  L.INK_(L.ell(hx + 40, hy - 150, 170, 60, 0, L.TAU, 50), { w: 2.2, amp: 0.5, passes: 1, dash: [12, 10], alpha: 0.7 }, S.t0 - 0.7, 0.2);
  slip(L, hx + 150, hy - 230, 230, 'send email', S.t0 - 0.5, { size: 28, rot: 0.1 });
  slip(L, hx - 160, hy - 160, 230, 'finish form', S.at('form') - 0.4, { size: 28, half: false });
  L.TXT('half finished', hx + 40, hy - 300, 40, { f: 'KB', align: 'center' }, S.at('half') - 0.3, 0.3);
  stamp(L, x + 800, y + 140, 'NOT A PERFECT LIST', 40, S.at('perfect') - 0.4, { rot: -0.06 });
  openLoop(L, x + 1050, y + 450, 170, S.at('pull') - 0.6, { d: 0.6 });
  L.inkArrow(L.quad([x + 880, y + 470], [x + 780, y + 560], [x + 640, y + 560]), { w: 5 }, S.at('toward') - 0.3, 0.25); L.TXT('pulls you back', x + 1050, y + 460, 40, { f: 'KB', align: 'center' }, S.at('toward'), 0.3);
  planCard(L, x + 1180, y + 600, 380, 250, S.at('simple') - 0.4, { size: 32, rt: [S.at('simple') - 0.1, S.at('quiet') - 0.4, S.at('without') - 0.6] });
  openLoop(L, x + 1050, y + 450, 170, S.end + 10, { d: 0.01, arrow: false, close: S.at('thing') - 0.5 });
  L.react(P, S.at('thing'), { kind: 'content', look: [0, -1] });
});
def(LONG, 'hook2', blk(0, 2), { purpose: 'the famous claim (the Zeigarnik effect: unfinished tasks stick in memory better) is everywhere; when researchers pooled almost a century of attempts, the memory part mostly vanished', shot: 'pan right; a brain with a sticky note "unfinished = remembered"; three sources (book, blog, video play button); then a stack of papers 1927 → 2025 and the sticky note fades to grey with a question mark; push on the question mark', sfx: 'pen; a soft paper tap per source; a low pluck on "vanished"' }, (S, L) => {
  const [x, y] = blk(0, 2);
  tag(L, x + 360, y + 110, 'the Zeigarnik effect', 52, S.at('zeigarnik') - 0.5, { tint: L.YEL });
  L.head(x + 260, y + 420, 110, S.at('idea') - 0.6, { kind: 'think', look: [1, -0.3], hair: 'tuft', k: 0.5 });
  slip(L, x + 400, y + 330, 330, 'unfinished = remembered', S.at('unfinished') - 0.3, { size: 28 });
  book(L, x + 180, y + 730, 0.9, S.at('books') - 0.4, { text: 'GET IT DONE' });
  L.box(x + 330, y + 640, 200, 150, S.at('blogs') - 0.4, 0.2, { r: 10 }); for (let i = 0; i < 3; i++) L.INK_(L.line(x + 350, y + 680 + i * 30, x + 510 - i * 30, y + 680 + i * 30), { w: 2, amp: 0.4, passes: 1, alpha: 0.7 }, S.at('blogs') - 0.2 + i * 0.03, 0.04);
  L.box(x + 570, y + 640, 200, 150, S.at('videos') - 0.4, 0.2, { r: 10 }); L.INK_([[x + 650, y + 680], [x + 650, y + 750], [x + 705, y + 715], [x + 650, y + 680]], { w: 3, amp: 0.2, passes: 1 }, S.at('videos') - 0.2, 0.06);
  L.INK_(L.line(x + 860, y + 120, x + 860, y + 820), { w: 2, amp: 0.4, passes: 1, dash: [10, 10] }, S.at('problem') - 0.3, 0.15);
  paperStack(L, x + 980, y + 600, 12, S.at('pooled') - 0.5, 0.05);
  L.TXT('1927', x + 990, y + 680, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('century') - 0.4, 0.2); L.TXT('2025', x + 1210, y + 680, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('century') - 0.2, 0.2);
  L.inkArrow([[x + 1040, y + 668], [x + 1150, y + 668]], { w: 3 }, S.at('century'), 0.2);
  L.TXT('memory part:', x + 1300, y + 260, 46, { f: 'KB', align: 'center' }, S.at('memory') - 0.3, 0.3);
  L.qmark(x + 1300, y + 420, 140, S.at('vanished') - 0.4);
});
def(LONG, 'hook3', blk(0, 3), { purpose: 'promise: where the idea came from, the part that held up, a few things to try tonight', shot: 'pan right; a notepad with three stops (a café, a check mark, a moon); push on the notepad', sfx: 'pen; three ticks' }, (S, L) => {
  const [x, y] = blk(0, 3);
  notepad(L, x + 300, y + 120, 1000, 680, S.at('today') - 0.6, ['where the idea came from', 'the part that held up', 'things to try tonight'], { size: 48, lh: 170, it: [S.at('where') - 0.3, S.at('part') - 0.3, S.at('try') - 0.4] });
  L.cup(x + 1180, y + 290, 1.0, S.at('came') - 0.2); L.check(x + 1180, y + 460, 1.4, S.at('held') - 0.1); moon(L, x + 1180, y + 630, 40, S.at('tonight') - 0.2);
});
def(LONG, 'sting', blk(0, 4, 1300, 600), { purpose: 'channel sting (≤ 2 s, after the hook)', shot: 'quick move right across empty dots to the banner', sfx: 'one kalimba note', ease: 'q', move: 0.6 }, (S, L) => {
  const [x, y] = blk(0, 4, 1300, 600);
  L.ribbon(x + 650, y + 280, 860, 120, 'THE OVERTHINKING PAD', 64, S.t0 + 0.2, { d: 0.35, td: 0.9 });
  openLoop(L, x + 650, y + 470, 50, S.t0 + 1.1, { d: 0.35, w: 4 });
});

// ===== chapter 1: the waiter who forgot =====
chapter(LONG, 'ch1', 1, 1, 'THE WAITER WHO FORGOT');
def(LONG, 'c1a', blk(1, 1), { purpose: 'the usual origin story: a Berlin restaurant, 1920s; Kurt Lewin and his students talking for a long time; the waiter keeps every order in his head, no notes', shot: 'pan right; "Berlin, 1920s" tag; a café table with three talkers; the waiter beside them with a thought bubble holding the orders (cup, cake, soup); push on the bubble', sfx: 'a low café murmur (real place sound) under "restaurant"; pen' }, (S, L) => {
  const [x, y] = blk(1, 1);
  tag(L, x + 240, y + 100, 'Berlin, 1920s', 54, S.at('berlin') - 0.5, { tint: L.YEL });
  cafeTable(L, x + 560, y + 640, 420, S.at('restaurant') - 0.3);
  const A = L.person(x + 330, y + 800, 1.05, S.at('kurt') - 0.4, { pose: 'sit', dir: 1, kind: 'grin', look: [1, 0], hair: 'messy', k: 0.4 });
  L.TXT('Kurt Lewin', x + 330, y + 860, 34, { f: 'KB', align: 'center' }, S.at('lewin') - 0.2, 0.3);
  L.person(x + 790, y + 800, 1.05, S.at('students') - 0.4, { pose: 'sit', dir: -1, kind: 'smile', look: [-1, 0], hair: 'bun', k: 0.4 });
  L.person(x + 640, y + 800, 0.95, S.at('students') - 0.2, { pose: 'sit', dir: -1, kind: 'think', look: [-1, 0], hair: 'cap', k: 0.4 });
  L.bubble(x + 380, y + 330, 130, 64, S.at('talking') - 0.3, { text: 'and so...', size: 24, tail: [x + 340, y + 600], shadow: false });
  const W = waiter(L, x + 1150, y + 800, 1.25, S.at('waiter') - 0.5, { look: [-1, 0] });
  L.bubble(x + 1100, y + 150, 420, 230, S.at('head') - 0.6, { thought: true, tail: [W.head[0] + 20, W.head[1] - 50] });
  L.cup(x + 1180, y + 280, 0.8, S.at('orders') - 0.3, { k: 0.5 }); cookie(L, x + 1300, y + 270, 30, S.at('orders') - 0.1); plate(L, x + 1420, y + 290, 0.45, S.at('orders') + 0.1);
  L.TXT('no notes', x + 1380, y + 520, 44, { f: 'KB', align: 'center' }, S.at('notes') - 0.3, 0.3); L.cross(x + 1250, y + 520, 0.8, S.at('notes') - 0.1);
});
def(LONG, 'c1b', blk(1, 2), { purpose: 'after the bill is paid, Lewin calls him back and asks what they had: the waiter doesn\'t know anymore; paid and gone', shot: 'pan right; the bill with a PAID stamp; the waiter\'s thought bubble now empty; his face goes blank (react); push on the empty bubble', sfx: 'a coin clink on "paid"; a stamp thump' }, (S, L) => {
  const [x, y] = blk(1, 2);
  L.box(x + 120, y + 260, 300, 420, S.at('bill') - 0.4, 0.25, { r: 10 }); for (let i = 0; i < 4; i++) L.INK_(L.line(x + 150, y + 330 + i * 60, x + 390, y + 330 + i * 60), { w: 2, amp: 0.4, passes: 1, alpha: 0.7 }, S.at('bill') - 0.1 + i * 0.04, 0.04);
  stamp(L, x + 270, y + 470, 'PAID', 70, S.at('paid') - 0.2, { rot: -0.2 });
  coin(L, x + 470, y + 640, 30, S.at('paid'));
  const L1 = L.person(x + 640, y + 800, 1.2, S.at('called') - 0.4, { pose: 'point', kind: 'think', look: [1, 0], hair: 'messy', k: 0.4 });
  L.bubble(x + 560, y + 260, 330, 80, S.at('asked') - 0.3, { text: 'what did we have?', size: 30, tail: [x + 650, y + 560] });
  const W = waiter(L, x + 1200, y + 800, 1.25, S.at('back') - 0.4, { look: [-1, 0], kind: 'smile' });
  L.bubble(x + 1080, y + 120, 400, 220, S.at('know') - 0.6, { thought: true, tail: [W.head[0], W.head[1] - 50], dash: [12, 10] });
  L.TXT('...', x + 1280, y + 250, 70, { f: 'KB', align: 'center', col: L.INK2 }, S.at('anymore') - 0.2, 0.3);
  L.react(W, S.at("didn't") - 0.1, { kind: 'shock', look: [-1, 0] });
  openLoop(L, x + 1330, y + 700, 60, S.at('gone') - 0.5, { d: 0.25, arrow: false, close: S.at('gone') - 0.2, w: 4 });
  L.TXT('closed', x + 1330, y + 810, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('gone'), 0.2);
});
def(LONG, 'c1c', blk(1, 3), { purpose: 'it\'s a lovely story but it comes in at least two versions told years later, details don\'t match; a legend, not evidence', shot: 'pan right; two storybook cards "version 1: the total" and "version 2: the orders" with a ≠ between them; a LEGEND ribbon; EVIDENCE crossed out; push on the ≠', sfx: 'pen; a scratch on "not as evidence"' }, (S, L) => {
  const [x, y] = blk(1, 3);
  card(L, x + 120, y + 180, 480, 330, S.at('two') - 0.4, { lines: [['version 1', 44], ['he forgot the bill', 34, 'PH', L.INK2]] });
  card(L, x + 900, y + 180, 480, 330, S.at('versions') - 0.2, { lines: [['version 2', 44], ['he forgot the orders', 34, 'PH', L.INK2]] });
  neq(L, x + 750, y + 345, 1.2, S.at('match') - 0.4);
  L.TXT('told years later', x + 750, y + 600, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('later') - 0.3, 0.3);
  tag(L, x + 450, y + 750, 'a legend', 56, S.at('legend') - 0.3, { tint: L.YEL });
  tag(L, x + 1060, y + 750, 'evidence', 56, S.at('evidence') - 0.6, { tint: 'rgba(150,150,150,0.2)' }); L.INK_(L.line(x + 930, y + 760, x + 1190, y + 740), { w: 6, amp: 0.3, passes: 1, col: L.YELD }, S.at('evidence') - 0.1, 0.1);
});
def(LONG, 'c1d', blk(1, 4), { purpose: 'Lewin\'s theory: setting out to do something creates tension; finishing releases it; interruption leaves it', shot: 'pan right; three panels: a coiled spring labelled START (tension), a relaxed loose spring with a check (FINISH), a still-coiled spring with a broken-off task (INTERRUPTED); push on the coiled spring', sfx: 'pen; a soft spring boing (the object on screen) on "lets go"' }, (S, L) => {
  const [x, y] = blk(1, 4);
  const spring = (cx, cy, tight, t0) => { const P = []; const n = tight ? 7 : 3, h = tight ? 160 : 260; for (let i = 0; i <= 140; i++) { const u = i / 140; P.push([cx + Math.sin(u * n * L.TAU) * 40, cy - u * h]); } return L.INK_(P, { w: 3.4, amp: 0.3, passes: 1 }, t0, 0.3); };
  L.TXT('Lewin\'s theory', x + 800, y + 90, 54, { f: 'KB', align: 'center' }, S.at('theory') - 0.4, 0.3);
  spring(x + 260, y + 600, true, S.at('tension') - 0.6); L.TXT('set out', x + 260, y + 680, 44, { f: 'KB', align: 'center' }, S.at('set') - 0.2, 0.3); L.TXT('tension', x + 260, y + 380, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('tension') - 0.2, 0.3); L.sparks(x + 260, y + 520, 70, 100, [-2.6, -0.5], S.at('tension'), 0.12);
  spring(x + 800, y + 600, false, S.at('finish') - 0.3); L.TXT('finish', x + 800, y + 680, 44, { f: 'KB', align: 'center' }, S.at('finish') - 0.1, 0.3); L.check(x + 800, y + 270, 1.4, S.at('go') - 0.3);
  spring(x + 1340, y + 600, true, S.at('interrupted') - 0.4); L.TXT('interrupted', x + 1340, y + 680, 44, { f: 'KB', align: 'center' }, S.at('interrupted') - 0.1, 0.3);
  L.MRK([L.ell(x + 1340, y + 520, 80, 110, 0, L.TAU, 30)], { col: 'rgba(255,205,40,0.3)', w: 16, edge: false }, S.at('stays') - 0.3, 0.2); L.TXT('stays', x + 1340, y + 380, 38, { f: 'KB', align: 'center' }, S.at('stays') - 0.1, 0.3);
});
def(LONG, 'c1e', blk(1, 5), { purpose: 'Bluma Zeigarnik tests it: 18-22 small tasks (clay figure, cardboard box, puzzles, arithmetic), half of them interrupted midway', shot: 'pan right; Zeigarnik (a simple head, name tag) at a desk; a row of task objects drawn one by one; a hand-drawn STOP sign drops onto every second task; push on a half-made clay dog', sfx: 'pen; a soft tap per task; a tiny bell (the experimenter\'s stop) on "stopped"' }, (S, L) => {
  const [x, y] = blk(1, 5);
  L.head(x + 220, y + 260, 80, S.at('bluma') - 0.5, { kind: 'think', look: [1, 0.3], hair: 'bun', k: 0.5 }); L.TXT('Bluma Zeigarnik', x + 220, y + 420, 40, { f: 'KB', align: 'center' }, S.at('zeigarnik') - 0.2, 0.4);
  L.TXT('18–22 small tasks', x + 900, y + 140, 54, { f: 'KB', align: 'center' }, S.at('eighteen') - 0.3, 0.4);
  clayDog(L, x + 520, y + 560, 1.0, S.at('clay') - 0.3, { half: true });
  cardBox(L, x + 790, y + 560, 1.1, S.at('cardboard') - 0.3, { half: false });
  puzzle(L, x + 1050, y + 560, 1.0, S.at('puzzles') - 0.3);
  L.TXT('7 × 8 =', x + 1330, y + 580, 54, { f: 'KB', align: 'center' }, S.at('arithmetic') - 0.3, 0.3);
  stamp(L, x + 520, y + 760, 'STOP', 46, S.at('stopped') - 0.2, { rot: -0.12 }); stamp(L, x + 1330, y + 760, 'STOP', 46, S.at('half') - 0.2, { rot: 0.1 });
  L.check(x + 790, y + 760, 1.1, S.at('half') - 0.4); L.check(x + 1050, y + 760, 1.1, S.at('tasks', 2) - 0.2);
});
def(LONG, 'c1f', blk(1, 6), { purpose: 'she asked "what were the tasks?"; first group of 32: interrupted tasks recalled ~90% better; 26 of 32 remembered unfinished tasks best', shot: 'pan right; the question in a bubble; two bars: finished 1.0 vs interrupted 1.9; then 32 heads, 26 fill yellow; push on +90%', sfx: 'pen; two plucks, the second higher; quick taps as heads fill' }, (S, L) => {
  const [x, y] = blk(1, 6);
  L.bubble(x + 120, y + 100, 560, 110, S.at('asked') - 0.4, { text: 'what were the tasks?', size: 40, tail: [x + 200, y + 300] });
  L.bars(x + 140, y + 760, 560, 360, [{ v: 0.5, label: 'finished', top: '1×', t: S.at('finished') - 0.4 }, { v: 0.95, label: 'interrupted', col: L.YEL, top: '1.9×', t: S.at('ninety') - 0.6 }], S.at('thirty') - 0.3, { ls: 34, ts: 50 });
  L.TXT('+90%', x + 470, y + 300, 70, { f: 'KB', align: 'center' }, S.at('percent') - 0.2, 0.3);
  L.TXT('first 32 people', x + 1150, y + 160, 44, { f: 'KB', align: 'center' }, S.at('group') - 0.3, 0.3);
  crowd(L, x + 900, y + 260, 32, 8, 70, S.at('thirty') - 0.1, 0.02);
  for (let i = 0; i < 26; i++) { const cx = x + 900 + (i % 8) * 70, cy = y + 260 + Math.floor(i / 8) * 70; L.MRK([L.ell(cx, cy, 21, 22, 0, L.TAU, 14)], { col: L.YEL, w: 8, edge: false }, S.at('twenty') - 0.3 + i * 0.03, 0.03); }
  L.TXT('26 of 32: unfinished best', x + 1150, y + 640, 42, { f: 'KB', align: 'center' }, S.at('remembered') - 0.3, 0.4);
});
def(LONG, 'c1g', blk(1, 7), { purpose: 'it became famous: used to explain cliffhangers, the open browser tab, the email that follows you to bed; or at least, that\'s the story', shot: 'pan right; a big FAMOUS ribbon; a TV with "to be continued...", a browser with many tabs, an envelope floating over a bed; then a small pen question mark at the end; push on the question mark', sfx: 'pen; a soft TV click (object on screen) on "cliffhangers"' }, (S, L) => {
  const [x, y] = blk(1, 7);
  L.ribbon(x + 800, y + 120, 900, 110, 'THE ZEIGARNIK EFFECT', 56, S.at('famous') - 0.4, { d: 0.3, td: 0.6 });
  screen(L, x + 140, y + 330, 360, 240, S.at('cliffhangers') - 0.5); L.TXT('to be continued...', x + 320, y + 460, 30, { f: 'KB', align: 'center' }, S.at('cliffhangers') - 0.2, 0.3);
  const br = L.rrect(x + 600, y + 330, 420, 260, 12); L.FILL(br, S.at('browser') - 0.4); L.INK_(br, { closed: true, w: 3, amp: 0.3 }, S.at('browser') - 0.4, 0.12);
  for (let i = 0; i < 7; i++) { const tb = L.rrect(x + 612 + i * 57, y + 340, 52, 34, 6); L.FILL(tb, S.at('tab') - 0.3 + i * 0.04); L.MRK([tb], { col: i === 6 ? L.YEL : L.GRY, w: 6, edge: false }, S.at('tab') - 0.28 + i * 0.04, 0.02); L.INK_(tb, { closed: true, w: 1.8, amp: 0.1, passes: 1 }, S.at('tab') - 0.3 + i * 0.04, 0.03); }
  bed(L, x + 1120, y + 720, 360, S.at('email') - 0.6, { kind: 'worry', look: [0.3, -1], k: 0.4, s: 0.7 });
  envelope(L, x + 1340, y + 400, 1.0, S.at('follows') - 0.3);
  L.qmark(x + 800, y + 790, 80, S.at('story') - 0.3);
});

// ===== chapter 2: the effect that wouldn't return =====
chapter(LONG, 'ch2', 2, 2, "IT WOULDN'T COME BACK");
def(LONG, 'c2a', blk(2, 1), { purpose: 'the part usually left out: over the decades many researchers tried to repeat the memory finding, and it kept wobbling', shot: 'pan right; a timeline 1930s → 1960s with many small lab flasks; a wobbly line above them going up and down around a dashed "tie" line; push on the wobble', sfx: 'pen; small taps per lab' }, (S, L) => {
  const [x, y] = blk(2, 1);
  L.TXT('the part that gets left out', x + 800, y + 110, 54, { f: 'KB', align: 'center' }, S.at('left') - 0.5, 0.4);
  lifeLine(L, x + 150, y + 760, 1300, S.at('decades') - 0.4, { a: '1930s', b: '1960s' });
  labGrid(L, x + 250, y + 680, 10, 10, 120, S.at('researchers') - 0.4, 0.06, { s: 0.6 });
  L.INK_(L.line(x + 150, y + 430, x + 1450, y + 430), { w: 2.4, amp: 0.2, passes: 1, dash: [12, 10] }, S.at('repeat') - 0.3, 0.2); L.TXT('tie', x + 110, y + 440, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('repeat') - 0.1, 0.2);
  const P = []; for (let i = 0; i <= 120; i++) { const u = i / 120; P.push([x + 200 + u * 1200, y + 430 - Math.sin(u * 23) * 90 * (1 - u * 0.4) - Math.sin(u * 7.3) * 40]); }
  L.MST(P, { w: 7, col: L.YELD }, S.at('wobbling') - 0.8, 1.0);
});
def(LONG, 'c2b', blk(2, 2), { purpose: '1960s: van Bergen copies the experiment as exactly as she can; 34 people, mostly students; 20 remembered finished tasks better, only 9 favoured unfinished', shot: 'pan right; "1960s" tag; a researcher (simple head) with a copy of the original paper; 34 small heads split: 20 grey (finished better), 9 yellow (unfinished), 5 blank (equal); push on the split', sfx: 'pen; quick taps as heads sort' }, (S, L) => {
  const [x, y] = blk(2, 2);
  tag(L, x + 200, y + 100, '1960s', 54, S.at('sixties') - 0.5, { tint: L.YEL });
  L.head(x + 230, y + 330, 76, S.at('bergen') - 0.5, { kind: 'think', look: [1, 0], hair: 'long', k: 0.5 }); L.TXT('A. van Bergen', x + 230, y + 470, 38, { f: 'KB', align: 'center' }, S.at('bergen') - 0.2, 0.3);
  L.sheet(x + 400, y + 240, 170, 220, S.at('copy') - 0.4, { lines: 6 }); L.sheet(x + 600, y + 240, 170, 220, S.at('exactly') - 0.4, { lines: 6 }); L.TXT('=', x + 585, y + 365, 50, { f: 'KB', align: 'center' }, S.at('exactly') - 0.1, 0.1);
  L.TXT('34 people', x + 1150, y + 130, 46, { f: 'KB', align: 'center' }, S.at('thirty') - 0.3, 0.3);
  crowd(L, x + 880, y + 220, 34, 9, 64, S.at('people') - 0.2, 0.02);
  for (let i = 0; i < 34; i++) { const cx = x + 880 + (i % 9) * 64, cy = y + 220 + Math.floor(i / 9) * 64; const col = i < 20 ? L.GRYD : i < 29 ? L.YEL : null; if (col) L.MRK([L.ell(cx, cy, 19, 20, 0, L.TAU, 14)], { col, w: 8, edge: false }, (i < 20 ? S.at('twenty') - 0.3 : S.at('nine') - 0.3) + (i % 20) * 0.025, 0.03); }
  tag(L, x + 1000, y + 620, '20: finished better', 40, S.at('finished') - 0.4, { tint: 'rgba(150,150,150,0.25)' });
  tag(L, x + 1300, y + 740, '9: unfinished', 40, S.at('unfinished') - 0.4, { tint: L.YEL });
  L.TXT('(5 equal)', x + 1000, y + 750, 30, { f: 'PH', align: 'center', col: L.INK2 }, S.at('ones') - 0.2, 0.2);
});
def(LONG, 'c2b2', blk(2, 3), { purpose: 'she copied another classic version (from 1938): unfinished didn\'t win; with a new experimenter: same result', shot: 'pan right; a 1938 paper card; two bars (finished vs unfinished) with unfinished not winning; a second researcher swaps in; the same bars again; push on SAME RESULT', sfx: 'pen; two plucks; a stamp thump on "same"' }, (S, L) => {
  const [x, y] = blk(2, 3);
  card(L, x + 120, y + 140, 380, 240, S.at('classic') - 0.4, { lines: [['1938 version', 42], ['another classic', 32, 'PH', L.INK2]] });
  L.bars(x + 600, y + 640, 400, 300, [{ v: 0.62, label: 'finished', t: S.at('win') - 0.8 }, { v: 0.55, label: 'unfinished', t: S.at('win') - 0.6 }], S.at('tasks') - 0.3, { ls: 30 });
  L.cross(x + 900, y + 260, 1.0, S.at("didn't") - 0.1);
  const A = L.person(x + 1150, y + 640, 0.9, S.at('experimenter') - 0.6, { pose: 'stand', kind: 'neutral', look: [1, 0], hair: 'long', k: 0.4 });
  const B = L.person(x + 1380, y + 640, 0.9, S.at('experimenter') - 0.3, { pose: 'wave', kind: 'smile', look: [-1, 0], hair: 'cap', k: 0.4 });
  L.TXT('new experimenter', x + 1380, y + 720, 32, { f: 'PH', align: 'center', col: L.INK2 }, S.at('new') - 0.1, 0.3);
  stamp(L, x + 1000, y + 820, 'SAME RESULT', 48, S.at('same') - 0.2, { rot: -0.05 });
});
def(LONG, 'c2c', blk(2, 4), { purpose: 'seven experiments in her doctoral work, none showed it; her review of published attempts: fewer than a third found it', shot: 'pan right; seven small lab flasks each with a cross; then a stack of 44 papers, under a third highlighted; "< 1/3" written; push on "< 1/3"', sfx: 'seven soft scratches; pen' }, (S, L) => {
  const [x, y] = blk(2, 4);
  L.TXT('7 experiments', x + 420, y + 130, 50, { f: 'KB', align: 'center' }, S.at('seven') - 0.3, 0.3);
  for (let i = 0; i < 7; i++) { lab(L, x + 140 + (i % 4) * 180, y + 300 + Math.floor(i / 4) * 200, 0.9, S.at('experiments') - 0.3 + i * 0.06); L.cross(x + 170 + (i % 4) * 180, y + 280 + Math.floor(i / 4) * 200, 0.6, S.at('show') - 0.4 + i * 0.07); }
  L.TXT('published attempts', x + 1180, y + 130, 46, { f: 'KB', align: 'center' }, S.at('published') - 0.3, 0.3);
  for (let i = 0; i < 44; i++) { const cx = x + 930 + (i % 11) * 46, cy = y + 230 + Math.floor(i / 11) * 70, p = L.rrect(cx, cy, 36, 52, 3); L.FILL(p, S.at('attempts') - 0.2 + i * 0.012); if (i < 13) L.MRK([p], { col: L.YEL, w: 6, edge: false }, S.at('third') - 0.3 + i * 0.02, 0.02); L.INK_(p, { closed: true, w: 1.6, amp: 0.1, passes: 1 }, S.at('attempts') - 0.2 + i * 0.012, 0.02); }
  L.TXT('fewer than 1 in 3 found it', x + 1180, y + 600, 46, { f: 'KB', align: 'center' }, S.at('found') - 0.4, 0.4);
});
def(LONG, 'c2d', blk(2, 5), { purpose: '2025: Romain Ghibellini and Beat Meier (University of Bern) pull the whole history together: a meta-analysis of 59 publications back to the 1920s', shot: 'pan right; "2025" tag; two heads with names; a funnel collecting papers from a long timeline into one number; "59 publications"; push on the funnel', sfx: 'pen; paper taps into the funnel' }, (S, L) => {
  const [x, y] = blk(2, 5);
  tag(L, x + 200, y + 100, '2025', 60, S.at('twenty') - 0.4, { tint: L.YEL });
  L.head(x + 200, y + 330, 64, S.at('romain') - 0.4, { kind: 'think', look: [1, 0], hair: 'tuft', k: 0.5 }); L.TXT('Romain Ghibellini', x + 200, y + 450, 34, { f: 'KB', align: 'center' }, S.at('ghibellini') - 0.2, 0.3);
  L.head(x + 480, y + 330, 64, S.at('beat') - 0.4, { kind: 'smile', look: [-1, 0], hair: 'messy', k: 0.5 }); L.TXT('Beat Meier', x + 480, y + 450, 34, { f: 'KB', align: 'center' }, S.at('meier') - 0.2, 0.3);
  L.TXT('University of Bern', x + 340, y + 530, 32, { f: 'PH', align: 'center', col: L.INK2 }, S.at('bern') - 0.3, 0.3);
  const fn = [[x + 800, y + 220], [x + 1400, y + 220], [x + 1160, y + 520], [x + 1160, y + 680], [x + 1040, y + 680], [x + 1040, y + 520]];
  L.FILL(fn, S.at('meta') - 0.6); L.MRK([fn], { col: L.GRY, w: 14 }, S.at('meta') - 0.5, 0.1); L.INK_(fn, { closed: true, w: 3, amp: 0.4 }, S.at('meta') - 0.6, 0.2);
  L.TXT('META-ANALYSIS', x + 1100, y + 320, 44, { f: 'KB', align: 'center' }, S.at('analysis') - 0.3, 0.3);
  for (let i = 0; i < 10; i++) { const p = L.rrect(x + 820 + i * 56, y + 130 - (i % 3) * 20, 40, 56, 3); L.FILL(p, S.at('fifty') - 0.3 + i * 0.04); L.INK_(p, { closed: true, w: 1.8, amp: 0.1, passes: 1 }, S.at('fifty') - 0.3 + i * 0.04, 0.03); }
  L.TXT('59 publications', x + 1100, y + 780, 52, { f: 'KB', align: 'center' }, S.at('publications') - 0.3, 0.3); L.TXT('1920s → 2020s', x + 1100, y + 850, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('twenties') - 0.3, 0.3);
});
def(LONG, 'c2e', blk(2, 6), { purpose: 'memory: across 37 studies, interrupted ≈ finished; ratio 0.99 (1 = tie); interrupted tasks were about 49% of what people recalled', shot: 'pan right; a ratio line 0.5–2.0 with a dashed "tie" at 1; a grey pin at 1.9 (1927) and a yellow pin landing at 0.99; then a half-split circle 49/51; push on the 0.99 pin', sfx: 'pen; a low pluck when the pin lands' }, (S, L) => {
  const [x, y] = blk(2, 6);
  L.TXT('37 studies: memory', x + 800, y + 100, 52, { f: 'KB', align: 'center' }, S.at('thirty') - 0.4, 0.3);
  const xAt = ratioLine(L, x + 150, y + 470, 1300, S.at('remembered') - 0.6, { lo: 0.5, hi: 2.0 });
  pin(L, xAt(1.9), y + 470, '1927: 1.9', S.at('interrupted') - 0.3, { col: L.GRY2, ls: 36 });
  pin(L, xAt(0.99), y + 470, '0.99', S.at('ratio') - 0.2, { ls: 56, below: true });
  L.TXT('1 = a perfect tie', x + 560, y + 720, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('perfect') - 0.4, 0.3);
  const cx = x + 1200, cy = y + 720, r = 100, half = L.ell(cx, cy, r, r, Math.PI / 2, Math.PI * 1.5 + 0.03, 30).concat([[cx, cy]]);
  L.INK_(L.ell(cx, cy, r, r, 0, L.TAU, 40), { closed: true, w: 3, amp: 0.3 }, S.at('forty') - 0.5, 0.15); L.MRK([half], { col: L.YEL, w: 12, edge: false }, S.at('forty') - 0.2, 0.15);
  L.TXT('49%', x + 1000, y + 740, 52, { f: 'KB', align: 'center' }, S.at('nine', 2) - 0.2, 0.3); L.TXT('basically half', x + 1200, y + 870, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('basically') - 0.2, 0.3);
});
def(LONG, 'c2f', blk(2, 7), { purpose: 'part of the original result may be the math: averaging a ratio per person lets a few extreme people pull the average up; the authors called the original numbers inflated', shot: 'pan right; a row of small ratio cards per person (1.0, 0.9, 1.1, 6.0); a see-saw average pulled up by the one big card; a balloon labelled 1927 inflating; push on the balloon', sfx: 'pen; a balloon squeak (object on screen) on "inflated"' }, (S, L) => {
  const [x, y] = blk(2, 7);
  L.TXT('the math', x + 800, y + 100, 56, { f: 'KB', align: 'center' }, S.at('math') - 0.3, 0.3);
  ['1.0', '0.9', '1.1', '0.8', '6.0'].forEach((v, i) => { card(L, x + 120 + i * 190, y + 220, 160, 140, S.at('person') - 0.4 + i * 0.12, { lines: [[v, 46]], tint: i === 4 ? L.YEL : null }); L.head(x + 200 + i * 190, y + 450, 32, S.at('averaged') - 0.3 + i * 0.08, { kind: i === 4 ? 'grin' : 'neutral', look: [0, -1], hair: ['tuft', 'bun', 'cap', 'long', 'messy'][i], k: 0.3 }); });
  L.TXT('average → 2.0', x + 510, y + 620, 50, { f: 'KB', align: 'center' }, S.at('pull') - 0.3, 0.3); L.inkArrow([[x + 1000, y + 450], [x + 700, y + 600]], { w: 4 }, S.at('extreme') - 0.2, 0.2);
  const bal = L.ell(x + 1300, y + 380, 130, 160, 0, L.TAU, 40); L.FILL(bal, S.at('called') - 0.4); L.MRK([bal], { col: L.YEL, w: 16 }, S.at('inflated') - 0.4, 0.4); L.INK_(bal, { closed: true, w: 3, amp: 0.5 }, S.at('called') - 0.4, 0.2);
  L.INK_(L.quad([x + 1300, y + 540], [x + 1280, y + 650], [x + 1310, y + 760]), { w: 2.4, amp: 0.3, passes: 1 }, S.at('called'), 0.08); L.TXT('1927', x + 1300, y + 395, 56, { f: 'KB', align: 'center' }, S.at('original', 2) - 0.2, 0.3);
  L.TXT('"inflated"', x + 1300, y + 830, 44, { f: 'KB', align: 'center' }, S.at('inflated') - 0.1, 0.3);
});
def(LONG, 'c2g', blk(2, 8), { purpose: 'setting matters: relaxed informal experiments gave unfinished tasks a slight edge, pressure didn\'t; not a law of the mind; at best it shows up sometimes', shot: 'pan right; two little lab rooms: RELAXED (beanbag, cup) with a small yellow +, PRESSURE (a ticking clock, a judge-like clipboard) with an =; then a LAW tablet crossed out → "sometimes"; push on "sometimes"', sfx: 'pen; a clock tick (object on screen) in the pressure room' }, (S, L) => {
  const [x, y] = blk(2, 8);
  L.box(x + 100, y + 120, 600, 420, S.at('relaxed') - 0.6, 0.25, { r: 18 }); L.TXT('relaxed', x + 400, y + 190, 48, { f: 'KB', align: 'center' }, S.at('relaxed') - 0.3, 0.3);
  L.person(x + 300, y + 500, 0.9, S.at('informal') - 0.4, { pose: 'sit', dir: 1, kind: 'content', look: [1, 0], hair: 'tuft', k: 0.4 }); L.cup(x + 470, y + 430, 0.8, S.at('informal') - 0.1, { k: 0.5 });
  L.TXT('slight edge', x + 560, y + 330, 38, { f: 'KB', align: 'center' }, S.at('edge') - 0.3, 0.3); L.TXT('+', x + 560, y + 270, 60, { f: 'KB', align: 'center', col: L.YELD }, S.at('slight') - 0.2, 0.2);
  L.box(x + 900, y + 120, 600, 420, S.at('pressure') - 0.6, 0.25, { r: 18 }); L.TXT('pressure', x + 1200, y + 190, 48, { f: 'KB', align: 'center' }, S.at('pressure') - 0.3, 0.3);
  L.person(x + 1100, y + 500, 0.9, S.at('pressure') - 0.2, { pose: 'sit', dir: 1, kind: 'worry', look: [1, -0.3], hair: 'bun', k: 0.4 }); L.clock(x + 1320, y + 330, 60, S.at('pressure'));
  L.TXT('no edge', x + 1360, y + 470, 38, { f: 'KB', align: 'center' }, S.at("didn't") - 0.2, 0.3);
  tag(L, x + 500, y + 720, 'a law of the mind', 46, S.at('law') - 0.4, { tint: 'rgba(150,150,150,0.2)' }); L.INK_(L.line(x + 290, y + 730, x + 710, y + 710), { w: 6, amp: 0.3, passes: 1, col: L.YELD }, S.at('mind') - 0.1, 0.1);
  tag(L, x + 1150, y + 720, 'shows up sometimes', 50, S.at('sometimes') - 0.5, { tint: L.YEL });
});
def(LONG, 'c2h', blk(2, 9), { purpose: 'the fair question: if it isn\'t stored better, why does the half-done task still feel like it\'s tapping you on the shoulder?', shot: 'pan right; "you" at a desk; a half-done task slip grows a little hand that taps your shoulder; your face turns; push on the tapping hand', sfx: 'two soft taps (the tap on screen) on "tapping"' }, (S, L) => {
  const [x, y] = blk(2, 9);
  const P = L.person(x + 600, y + 760, 1.6, S.at('storing') - 0.6, { pose: 'stand', you: true, kind: 'think', look: [1, 0.3], hair: 'tuft', k: 0.5 });
  slip(L, x + 980, y + 260, 330, 'half done', S.at('half') - 0.4, { size: 34, half: true });
  const hp = L.bez([x + 1000, y + 330], [x + 900, y + 360], [x + 780, y + 320], [P.head[0] + 70, P.head[1] + 80]);
  L.INK_(hp, { w: 3, amp: 0.4, passes: 1 }, S.at('tapping') - 0.5, 0.2);
  const hd = L.ell(P.head[0] + 70, P.head[1] + 80, 12, 12, 0, L.TAU, 14); L.FILL(hd, S.at('tapping') - 0.3); L.INK_(hd, { closed: true, w: 2.4, amp: 0.2, passes: 1 }, S.at('tapping') - 0.3, 0.04);
  L.sparks(P.head[0] + 70, P.head[1] + 80, 24, 44, [-2.4, -1.6, -0.8], S.at('shoulder') - 0.3, 0.1);
  L.react(P, S.at('shoulder') - 0.1, { kind: 'worry', look: [1, -0.2] });
  L.qmark(x + 1350, y + 640, 110, S.at('feel') - 0.3);
});

// ===== chapter 3: the part that held up =====
chapter(LONG, 'ch3', 3, 3, 'THE PART THAT HELD UP');
def(LONG, 'c3a', blk(3, 1), { purpose: 'Lewin\'s tension idea again; another student, Maria Ovsiankina, asks a different question: not "do people remember?" but "do they go back?"', shot: 'pan right; the coiled spring callback; Ovsiankina (simple head, name); two question cards: REMEMBER? (grey, crossed) and GO BACK? (yellow); push on GO BACK?', sfx: 'pen' }, (S, L) => {
  const [x, y] = blk(3, 1);
  const P = []; for (let i = 0; i <= 140; i++) { const u = i / 140; P.push([x + 200 + Math.sin(u * 7 * L.TAU) * 40, y + 600 - u * 160]); } L.INK_(P, { w: 3.4, amp: 0.3, passes: 1 }, S.at('tension') - 0.4, 0.3); L.TXT('tension', x + 200, y + 680, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('tension'), 0.3);
  L.head(x + 560, y + 330, 80, S.at('maria') - 0.4, { kind: 'think', look: [1, 0], hair: 'long', k: 0.5 }); L.TXT('Maria Ovsiankina', x + 560, y + 480, 40, { f: 'KB', align: 'center' }, S.at('ovsiankina') - 0.2, 0.3);
  card(L, x + 820, y + 180, 600, 200, S.at('remember') - 0.5, { lines: [['do people remember?', 44]], tint: 'rgba(150,150,150,0.15)' });
  L.INK_(L.line(x + 840, y + 290, x + 1400, y + 270), { w: 6, amp: 0.3, passes: 1, col: L.YELD }, S.at('but') - 0.2, 0.1);
  card(L, x + 820, y + 480, 600, 220, S.at('go') - 0.5, { lines: [['do they go back?', 52]], tint: L.YEL });
});
def(LONG, 'c3b', blk(3, 2), { purpose: 'she interrupted people mid-task and left them alone with free time; nobody said continue; very often they picked the task back up', shot: 'pan right; a person at a table with a half-finished box; the experimenter leaves through a door; a clock; the person reaches for the box again (hand contact); push on the hand on the box', sfx: 'a door click (real action) on "alone"; a soft cardboard tap when the hand meets the box' }, (S, L) => {
  const [x, y] = blk(3, 2);
  desk(L, x + 460, y + 640, 520, S.at('interrupted') - 0.6);
  cardBox(L, x + 760, y + 590, 1.0, S.at('middle') - 0.4, { half: true });
  chair(L, x + 300, y + 790, 1.4, S.at('interrupted') - 0.5, 1);
  const E = L.person(x + 1250, y + 800, 1.1, S.at('interrupted') - 0.3, { pose: 'walk', dir: 1, kind: 'neutral', look: [1, 0], hair: 'bun', k: 0.4 });
  L.door(x + 1350, y + 800, 180, 420, S.at('left') - 0.4, { open: 0.6 });
  L.clock(x + 1000, y + 220, 70, S.at('free') - 0.3); L.TXT('free time', x + 1000, y + 340, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('time') - 0.2, 0.3);
  L.bubble(x + 140, y + 160, 380, 80, S.at('nobody') - 0.3, { text: '(no instructions)', size: 30, dash: [10, 8], shadow: false });
  const P = L.person(x + 330, y + 790, 1.5, S.at('often') - 0.6, { pose: 'sit', dir: 1, kind: 'think', look: [1, 0.3], hair: 'tuft', k: 0.5, reach2: [x + 710, y + 590] });
  L.react(P, S.at('picked') - 0.2, { kind: 'content', look: [1, 0.3] });
  L.inkArrow(L.quad([x + 520, y + 380], [x + 680, y + 330], [x + 740, y + 470]), { w: 3 }, S.at('back') - 0.3, 0.2);
});
def(LONG, 'c3b2', blk(3, 3), { purpose: 'a relatable example (labelled "imagine"): walking past a half-finished jigsaw and adding just one more piece', shot: 'pan right; "imagine" tag; a half-done jigsaw on a table; "you" walking past, turning back, hand placing a yellow piece (contact); push on the piece', sfx: 'footsteps; a small click as the piece goes in' }, (S, L) => {
  const [x, y] = blk(3, 3);
  tag(L, x + 220, y + 100, 'imagine', 50, S.at('imagine') - 0.4);
  jigsawTable(L, x + 300, y + 600, 700, S.at('jigsaw') - 0.6);
  const P = L.person(x + 1150, y + 780, 1.5, S.at('walking') - 0.4, { pose: 'walk', dir: -1, you: true, kind: 'neutral', look: [-1, 0.3], hair: 'tuft', k: 0.5, reach: [x + 980, y + 560] });
  puzzle(L, x + 980, y + 548, 0.35, S.at('piece') - 0.5, { col: L.YEL });
  L.react(P, S.at('somehow') - 0.1, { kind: 'grin', look: [-1, 0.3] });
  L.TXT('just one more piece', x + 800, y + 860, 44, { f: 'KB', align: 'center' }, S.at('one') - 0.2, 0.4);
});
def(LONG, 'c3c', blk(3, 4), { purpose: 'the Ovsiankina effect held up in the 2025 meta-analysis: across 21 publications people resumed interrupted tasks about 67% of the time, well above the 50% chance level', shot: 'pan right; a stamp HELD UP; a bar 67% next to a dashed 50% chance line; "21 publications"; push on 67%', sfx: 'a stamp thump; a rising pluck on the bar' }, (S, L) => {
  const [x, y] = blk(3, 4);
  tag(L, x + 360, y + 110, 'the Ovsiankina effect', 52, S.at('ovsiankina') - 0.5, { tint: L.YEL });
  stamp(L, x + 1200, y + 120, 'HELD UP', 60, S.at('held') - 0.3, { rot: -0.08 });
  L.TXT('21 publications', x + 360, y + 300, 46, { f: 'KB', align: 'center' }, S.at('publications') - 0.3, 0.3);
  L.bars(x + 700, y + 780, 600, 480, [{ v: 0.5, label: 'chance', top: '50%', t: S.at('chance') - 0.6 }, { v: 0.67, label: 'went back', col: L.YEL, top: '67%', t: S.at('sixty') - 0.6 }], S.at('went') - 0.3, { ls: 34, ts: 56 });
  L.INK_(L.line(x + 680, y + 540, x + 1320, y + 540), { w: 2.4, amp: 0.2, passes: 1, dash: [12, 10] }, S.at('chance') - 0.2, 0.15);
  L.TXT('well above chance', x + 360, y + 600, 46, { f: 'KB', align: 'center' }, S.at('above') - 0.2, 0.3);
});
def(LONG, 'c3d', blk(3, 5), { purpose: 'the honest version: an unfinished task isn\'t necessarily stored better; it pulls; it leaves an urge to get back to it', shot: 'pan right; a filing cabinet labelled STORED BETTER crossed out; a magnet labelled PULL drawing a little task slip toward "you"; push on the magnet', sfx: 'pen; a magnetic clink (the slip snaps on screen)' }, (S, L) => {
  const [x, y] = blk(3, 5);
  L.TXT('the honest version', x + 800, y + 90, 54, { f: 'KB', align: 'center' }, S.at('honest') - 0.4, 0.3);
  const cab = L.rrect(x + 160, y + 220, 300, 420, 10); L.FILL(cab, S.at('stored') - 0.5); L.MRK([cab], { col: L.GRY2, w: 12 }, S.at('stored') - 0.4, 0.06); L.INK_(cab, { closed: true, w: 3, amp: 0.3 }, S.at('stored') - 0.5, 0.12);
  for (let i = 0; i < 3; i++) L.INK_(L.rrect(x + 190, y + 250 + i * 130, 240, 100, 6), { closed: true, w: 2.4, amp: 0.2, passes: 1 }, S.at('stored') - 0.3 + i * 0.05, 0.05);
  L.TXT('stored better', x + 310, y + 720, 42, { f: 'KB', align: 'center' }, S.at('better') - 0.3, 0.3); L.cross(x + 310, y + 430, 1.6, S.at('necessarily') - 0.1);
  const M = L.ell(x + 900, y + 450, 110, 110, Math.PI * 0.15, Math.PI * 0.85, 30).map(([px, py]) => [px, py]);
  L.MST(M, { w: 40, col: L.YELD }, S.at('pulls') - 0.5, 0.3); L.TXT('PULL', x + 900, y + 620, 50, { f: 'KB', align: 'center' }, S.at('pulls') - 0.2, 0.3);
  slip(L, x + 1080, y + 280, 260, 'unfinished', S.at('urge') - 0.8, { size: 30 });
  L.motion(x + 1080, y + 320, 80, 3, S.at('urge') - 0.3);
  const P = L.person(x + 1350, y + 780, 1.2, S.at('get') - 0.5, { pose: 'stand', you: true, kind: 'think', look: [-1, -0.3], hair: 'tuft', k: 0.4 });
});
def(LONG, 'c3e', blk(3, 6), { purpose: '2011, E. J. Masicampo and Roy Baumeister: 73 students each think of two important tasks due in the next few days that they haven\'t planned yet', shot: 'pan right; "2011" tag; two heads with names; 73 small heads; one student holding two task slips with dashed edges (unplanned); push on the slips', sfx: 'pen' }, (S, L) => {
  const [x, y] = blk(3, 6);
  tag(L, x + 200, y + 100, '2011', 60, S.at('eleven') - 0.4, { tint: L.YEL });
  L.head(x + 190, y + 320, 60, S.at('masicampo') - 0.4, { kind: 'think', look: [1, 0], hair: 'tuft', k: 0.5 }); L.TXT('E. J. Masicampo', x + 190, y + 440, 32, { f: 'KB', align: 'center' }, S.at('masicampo') - 0.1, 0.3);
  L.head(x + 470, y + 320, 60, S.at('roy') - 0.4, { kind: 'smile', look: [-1, 0], hair: 'messy', k: 0.5 }); L.TXT('Roy Baumeister', x + 470, y + 440, 32, { f: 'KB', align: 'center' }, S.at('baumeister') - 0.1, 0.3);
  L.TXT('73 students', x + 330, y + 560, 44, { f: 'KB', align: 'center' }, S.at('seventy') - 0.3, 0.3); crowd(L, x + 120, y + 640, 30, 10, 48, S.at('students') - 0.3, 0.015);
  const P = L.person(x + 900, y + 800, 1.6, S.at('think') - 0.5, { pose: 'hold', kind: 'worry', look: [1, -0.3], hair: 'bun', k: 0.4 });
  slip(L, x + 1040, y + 260, 360, 'important task #1', S.at('two') - 0.2, { size: 30 }); slip(L, x + 1040, y + 380, 360, 'important task #2', S.at('important') - 0.1, { size: 30 });
  L.TXT('next few days', x + 1220, y + 520, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('days') - 0.2, 0.3);
  stamp(L, x + 1220, y + 640, 'NOT PLANNED', 40, S.at('planned') - 0.3, { rot: 0.06 });
});
def(LONG, 'c3f', blk(3, 7), { purpose: 'everyone reads the opening of a detective novel one word at a time; pop-up checks: was your mind on the story or somewhere else?', shot: 'pan right; a screen showing one word at a time (THE · CASE · OF...) with a magnifying-glass novel cover beside it; a pop-up card ON STORY / ELSEWHERE; push on the pop-up', sfx: 'a key tap per word (space bar on screen); a soft chime on the pop-up' }, (S, L) => {
  const [x, y] = blk(3, 7);
  book(L, x + 240, y + 450, 1.6, S.at('detective') - 0.5, { text: 'MYSTERY' }); magnifier(L, x + 330, y + 560, 50, S.at('novel') - 0.2);
  wordReader(L, x + 560, y + 230, 560, 260, 'the', S.at('word') - 0.6, { size: 80 });
  ['case', 'of', 'the'].forEach((w, i) => { L.COVER(L.rrect(x + 600, y + 280, 480, 160, 10), S.at('time') - 0.3 + i * 0.4); L.TXT(w, x + 840, y + 387, 80, { f: 'KB', align: 'center' }, S.at('time') - 0.28 + i * 0.4, 0.1); });
  L.box(x + 1000, y + 540, 520, 300, S.at('question') - 0.4, 0.25, { r: 16, tint: L.YEL });
  L.TXT('your mind was...', x + 1260, y + 610, 40, { f: 'KB', align: 'center' }, S.at('popped') - 0.2, 0.3);
  L.box(x + 1040, y + 650, 210, 90, S.at('story') - 0.3, 0.15, { r: 12 }); L.TXT('on the story', x + 1145, y + 708, 28, { f: 'KB', align: 'center' }, S.at('story') - 0.2, 0.2);
  L.box(x + 1270, y + 650, 210, 90, S.at('somewhere') - 0.3, 0.15, { r: 12 }); L.TXT('somewhere else', x + 1375, y + 708, 26, { f: 'KB', align: 'center' }, S.at('else') - 0.2, 0.2);
});
def(LONG, 'c3g', blk(3, 8), { purpose: 'students with unplanned tasks said the tasks kept intruding; about 65% zoned out at least once', shot: 'pan right; a reader whose thought bubbles keep filling with the task slips; a bar fills to 65%; push on the bar', sfx: 'pen; small taps as slips intrude; a pluck on "sixty five"' }, (S, L) => {
  const [x, y] = blk(3, 8);
  const P = L.person(x + 340, y + 760, 1.5, S.at('students') - 0.5, { pose: 'hold', kind: 'neutral', look: [1, 0.3], hair: 'bun', k: 0.4 });
  book(L, P.hand[1][0] + 30, P.hand[1][1] - 30, 0.7, S.at('students') - 0.2, {});
  L.bubble(x + 120, y + 120, 460, 220, S.at('intruding') - 0.8, { thought: true, tail: [P.head[0], P.head[1] - 40] });
  slip(L, x + 160, y + 160, 200, 'task #1', S.at('kept') - 0.3, { size: 26, h: 56 }); slip(L, x + 360, y + 240, 200, 'task #2', S.at('intruding') - 0.3, { size: 26, h: 56 });
  L.react(P, S.at('zoned') - 0.4, { kind: 'bored', look: [-0.3, -1] });
  L.TXT('unplanned group', x + 1150, y + 160, 46, { f: 'KB', align: 'center' }, S.at('unplanned') - 0.3, 0.3);
  L.bars(x + 950, y + 760, 400, 460, [{ v: 0.652, label: 'zoned out', col: L.GRYD, top: '65%', t: S.at('sixty') - 0.6 }], S.at('about') - 0.3, { ls: 34, ts: 64 });
  L.TXT('at least once', x + 1150, y + 860, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('once') - 0.3, 0.3);
});
def(LONG, 'c3h', blk(3, 9), { purpose: 'one group wrote when, where and how they\'d do each task first (didn\'t do them, just planned): about 33% zoned out, roughly half as many', shot: 'pan right; the plan card WHEN / WHERE / HOW filled in; a JUST PLANNED tag; bars 65% (grey) vs 33% (yellow); push on 33%', sfx: 'pen writing the three lines; a soft pluck; a lower pluck on "half"' }, (S, L) => {
  const [x, y] = blk(3, 9);
  planCard(L, x + 120, y + 140, 640, 420, S.at('extra') - 0.4, { rt: [S.at('when') - 0.3, S.at('where') - 0.3, S.at('how') - 0.3], vals: ['Tue, 9 a.m.', 'library', 'outline first'], size: 44 });
  tag(L, x + 440, y + 680, "didn't do them: just planned", 40, S.at('plan') - 0.6, { tint: L.YEL });
  L.bars(x + 920, y + 780, 560, 480, [{ v: 0.652, label: 'no plan', col: L.GRYD, top: '65%', t: S.at('group', 2) - 0.6 }, { v: 0.333, label: 'plan', col: L.YEL, top: '33%', t: S.at('thirty') - 0.6 }], S.at('group', 2) - 0.8, { ls: 34, ts: 58 });
  L.TXT('roughly half as many', x + 1200, y + 880, 42, { f: 'KB', align: 'center' }, S.at('half') - 0.3, 0.4);
});
def(LONG, 'c3i', blk(3, 10), { purpose: 'the researchers\' reading: a specific plan tells your mind it\'s handled for now; not finished, parked; caveat: small lab studies with students, a strong hint not the final word', shot: 'pan right; the open loop gets a little "parking" P sign and closes in yellow; a "not finished" crossed tick; a caveat box with a small flask "small lab studies"; push on the parked loop', sfx: 'pen; a warm pluck when the loop closes' }, (S, L) => {
  const [x, y] = blk(3, 10);
  openLoop(L, x + 420, y + 400, 190, S.at('plan') - 0.6, { d: 0.5, close: S.at('ease') - 0.4 });
  L.TXT('handled for now', x + 420, y + 410, 44, { f: 'KB', align: 'center' }, S.at('handled') - 0.3, 0.4);
  L.box(x + 640, y + 140, 120, 120, S.at('parked') - 0.6, 0.15, { r: 14, tint: L.YEL }); L.TXT('P', x + 700, y + 230, 90, { f: 'KB', align: 'center' }, S.at('parked') - 0.4, 0.2);
  L.TXT('not finished... parked', x + 420, y + 700, 44, { f: 'PH', align: 'center', col: L.INK2 }, S.at('finished') - 0.3, 0.5);
  L.box(x + 900, y + 260, 560, 420, S.at('caveat') - 0.5, 0.25, { r: 16, tint: 'rgba(150,150,150,0.12)' });
  L.TXT('caveat', x + 1180, y + 330, 46, { f: 'KB', align: 'center' }, S.at('caveat') - 0.2, 0.3);
  lab(L, x + 1050, y + 500, 1.2, S.at('small') - 0.3); crowd(L, x + 1160, y + 450, 9, 3, 60, S.at('college') - 0.3, 0.02);
  L.TXT('a strong hint, not the final word', x + 1180, y + 630, 32, { f: 'PH', align: 'center', col: L.INK2 }, S.at('hint') - 0.3, 0.4);
});

// ===== chapter 4: when it follows you home =====
chapter(LONG, 'ch4', 4, 4, 'WHEN IT FOLLOWS YOU HOME');
def(LONG, 'c4a', blk(4, 1, 1400, 800), { purpose: 'take the pull out of the lab and into a Friday afternoon', shot: 'pan right; a lab flask on the left, an office window with "FRI 5:00 PM" on the right, a dotted arrow between; slow push on the Friday clock', sfx: 'pen; a clock tick' }, (S, L) => {
  const [x, y] = blk(4, 1);
  lab(L, x + 260, y + 420, 2.0, S.at('lab') - 0.5); L.inkArrow([[x + 420, y + 420], [x + 820, y + 420]], { w: 4, dash: [14, 10] }, S.at('into') - 0.3, 0.3);
  L.box(x + 880, y + 180, 420, 460, S.at('friday') - 0.6, 0.25, { r: 14 }); L.clock(x + 1090, y + 380, 110, S.at('friday') - 0.3);
  L.TXT('FRI 5:00 PM', x + 1090, y + 580, 50, { f: 'KB', align: 'center' }, S.at('afternoon') - 0.3, 0.3);
});
def(LONG, 'c4b', blk(4, 2), { purpose: '2017, a team led by Christine Syrek followed 59 employees for 12 weeks; Fridays: unfinished work; Mondays: weekend sleep', shot: 'pan right; "2017" tag; a lead researcher head with name; 59 small heads; a 12-week calendar with F and M marked; a Friday slip pile and a Monday bed icon; push on the calendar', sfx: 'pen; a tick per week' }, (S, L) => {
  const [x, y] = blk(4, 2);
  tag(L, x + 200, y + 100, '2017', 60, S.at('seventeen') - 0.4, { tint: L.YEL });
  L.head(x + 200, y + 320, 64, S.at('christine') - 0.4, { kind: 'think', look: [1, 0], hair: 'long', k: 0.5 }); L.TXT('Christine Syrek', x + 200, y + 440, 34, { f: 'KB', align: 'center' }, S.at('syrek') - 0.2, 0.3);
  L.TXT('59 employees', x + 200, y + 560, 40, { f: 'KB', align: 'center' }, S.at('fifty') - 0.3, 0.3); crowd(L, x + 60, y + 640, 24, 8, 40, S.at('employees') - 0.3, 0.015);
  L.TXT('12 weeks', x + 900, y + 110, 50, { f: 'KB', align: 'center' }, S.at('twelve') - 0.3, 0.3);
  for (let w = 0; w < 12; w++) { const bx = x + 480 + (w % 6) * 140, by = y + 180 + Math.floor(w / 6) * 120; const b = L.rrect(bx, by, 120, 90, 8); L.INK_(b, { closed: true, w: 2, amp: 0.2, passes: 1 }, S.at('weeks') - 0.3 + w * 0.04, 0.03); L.TXT('F', bx + 30, by + 60, 34, { f: 'KB', align: 'center' }, S.at('fridays') - 0.2 + w * 0.03, 0.05); L.TXT('M', bx + 90, by + 60, 34, { f: 'KB', align: 'center', col: L.INK2 }, S.at('mondays') - 0.2 + w * 0.03, 0.05); }
  slip(L, x + 520, y + 520, 300, 'still unfinished', S.at('unfinished') - 0.3, { size: 30, half: true }); slip(L, x + 540, y + 610, 300, 'still unfinished', S.at('unfinished') - 0.1, { size: 30 });
  bed(L, x + 1000, y + 790, 420, S.at('slept') - 0.6, { kind: 'neutral', look: [0, -1], k: 0.4, s: 0.8 }); L.TXT('the weekend', x + 1250, y + 520, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('weekend') - 0.3, 0.3);
});
def(LONG, 'c4c', blk(4, 3), { purpose: 'weeks with more unfinished tasks → worse sleep; the link ran through affective rumination (going over unfinished work with an upset, stuck feeling)', shot: 'pan right; three linked boxes: UNFINISHED TASKS → (a grey spiral with a frowning head) AFFECTIVE RUMINATION → WORSE SLEEP (a bed with open eyes); push on the middle box', sfx: 'pen; a low pluck on "rumination"' }, (S, L) => {
  const [x, y] = blk(4, 3);
  card(L, x + 60, y + 240, 380, 220, S.at('more') - 0.4, { lines: [['more unfinished', 40], ['tasks', 40]] });
  L.inkArrow([[x + 460, y + 350], [x + 560, y + 350]], { w: 4 }, S.at('link') - 0.3, 0.15);
  L.box(x + 580, y + 140, 440, 520, S.at('thinking') - 0.4, 0.25, { r: 18, tint: 'rgba(150,150,150,0.14)' });
  const H = L.head(x + 800, y + 330, 80, S.at('going') - 0.4, { kind: 'worry', look: [0, -0.5], hair: 'tuft', k: 0.5 });
  spiral(L, x + 800, y + 190, 110, S.at('stuck') - 0.6, 0.6, { w: 5 });
  L.TXT('affective', x + 800, y + 520, 42, { f: 'KB', align: 'center' }, S.at('affective') - 0.3, 0.3); L.TXT('rumination', x + 800, y + 580, 42, { f: 'KB', align: 'center' }, S.at('rumination') - 0.3, 0.3);
  L.inkArrow([[x + 1040, y + 350], [x + 1140, y + 350]], { w: 4 }, S.at('sleep') - 0.2, 0.15);
  bed(L, x + 1150, y + 520, 380, S.at('worse') - 0.4, { kind: 'worry', look: [0, -1], k: 0.4, s: 0.7 }); L.TXT('worse sleep', x + 1350, y + 620, 44, { f: 'KB', align: 'center' }, S.at('sleep') - 0.1, 0.3);
  L.TXT('upset, stuck, looping', x + 800, y + 760, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('upset') - 0.2, 0.4);
});
def(LONG, 'c4d', blk(4, 4), { purpose: 'the other kind of thinking, calmly working a problem through, wasn\'t tied to worse sleep: it\'s the stuck, looping kind that seemed to hurt', shot: 'pan right; two heads: left with a calm straight arrow through a puzzle piece (problem-solving) and a sleeping face; right with the grey spiral and an open-eyed face; a tick under the left, a cross under the right; push on the spiral', sfx: 'pen; a soft tick and a scratch' }, (S, L) => {
  const [x, y] = blk(4, 4);
  L.TXT('two kinds of thinking', x + 800, y + 90, 54, { f: 'KB', align: 'center' }, S.at('other') - 0.4, 0.3);
  L.head(x + 400, y + 380, 110, S.at('calmly') - 0.5, { kind: 'think', look: [1, 0], hair: 'tuft', k: 0.5 });
  puzzle(L, x + 640, y + 300, 0.8, S.at('problem') - 0.4); L.inkArrow([[x + 540, y + 300], [x + 760, y + 300]], { w: 4 }, S.at('working') - 0.3, 0.2);
  L.TXT('calm problem-solving', x + 450, y + 600, 42, { f: 'KB', align: 'center' }, S.at('working') - 0.1, 0.3); L.check(x + 450, y + 700, 1.4, S.at("wasn't") - 0.1); L.TXT('not tied to worse sleep', x + 450, y + 800, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('sleep') - 0.2, 0.3);
  const H = L.head(x + 1180, y + 380, 110, S.at('stuck') - 0.6, { kind: 'worry', look: [0, -0.5], hair: 'tuft', k: 0.5, you: true });
  spiral(L, x + 1180, y + 210, 120, S.at('looping') - 0.6, 0.6, { w: 6, col: L.YELD });
  L.TXT('stuck, looping', x + 1180, y + 600, 42, { f: 'KB', align: 'center' }, S.at('looping') - 0.2, 0.3); L.cross(x + 1180, y + 700, 1.2, S.at('kind', 2) - 0.1);
});
def(LONG, 'c4e', blk(4, 5), { purpose: '2018: Michael Scullin and colleagues bring 57 healthy young adults into a sleep lab; before lights out everyone writes for five minutes', shot: 'pan right; "2018" tag; a head with name; a sleep lab bed with sensor wires; a person sitting on the bed writing on a pad with a 5:00 timer; push on the pad', sfx: 'pen on paper; a timer tick' }, (S, L) => {
  const [x, y] = blk(4, 5);
  tag(L, x + 200, y + 100, '2018', 60, S.at('eighteen') - 0.4, { tint: L.YEL });
  L.head(x + 200, y + 320, 64, S.at('michael') - 0.4, { kind: 'smile', look: [1, 0], hair: 'cap', k: 0.5 }); L.TXT('Michael Scullin', x + 200, y + 440, 34, { f: 'KB', align: 'center' }, S.at('scullin') - 0.2, 0.3);
  L.TXT('57 healthy young adults', x + 260, y + 560, 36, { f: 'KB', align: 'center' }, S.at('fifty') - 0.3, 0.3);
  L.TXT('sleep lab', x + 1000, y + 120, 52, { f: 'KB', align: 'center' }, S.at('lab') - 0.3, 0.3);
  const P = bed(L, x + 560, y + 800, 480, S.at('sleep') - 0.6, { kind: 'neutral', look: [1, 0.2], k: 0.4 });
  sensors(L, { head: P.head }, S.at('lab') - 0.1);
  L.box(x + 1180, y + 300, 300, 360, S.at('wrote') - 0.5, 0.2, { r: 10 }); for (let i = 0; i < 4; i++) L.INK_(L.line(x + 1210, y + 380 + i * 60, x + 1450 - i * 40, y + 380 + i * 60), { w: 2, amp: 0.5, passes: 1 }, S.at('wrote') - 0.2 + i * 0.3, 0.25);
  L.TXT('5:00', x + 1330, y + 730, 56, { f: 'KB', align: 'center' }, S.at('five') - 0.3, 0.3); L.TXT('lights out', x + 1000, y + 220, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('lights') - 0.3, 0.3);
});
def(LONG, 'c4f', blk(4, 6), { purpose: 'half wrote a to-do list for the next few days; the other half wrote about tasks already finished', shot: 'pan right; two notepads side by side: TO-DO (empty boxes) and DONE (ticked boxes); a person behind each; push between them', sfx: 'pen; ticks on the done list' }, (S, L) => {
  const [x, y] = blk(4, 6);
  notepad(L, x + 120, y + 160, 600, 520, S.at('half') - 0.4, ['email the invoice', 'call the dentist', 'buy a gift'], { size: 38, lh: 110 });
  L.TXT('TO-DO', x + 420, y + 120, 54, { f: 'KB', align: 'center' }, S.at('list') - 0.3, 0.3);
  notepad(L, x + 880, y + 160, 600, 520, S.at('other') - 0.4, ['sent the report', 'paid the rent', 'cleaned up'], { size: 38, lh: 110 });
  for (let i = 0; i < 3; i++) L.check(x + 921, y + 225 + i * 110, 0.9, S.at('finished') - 0.4 + i * 0.12);
  L.TXT('DONE', x + 1180, y + 120, 54, { f: 'KB', align: 'center' }, S.at('already') - 0.3, 0.3);
  L.TXT('(example lists)', x + 800, y + 790, 32, { f: 'PH', align: 'center', col: L.INK2 }, S.at('tasks') - 0.2, 0.3);
});
def(LONG, 'c4g', blk(4, 7), { purpose: 'the to-do group fell asleep faster, about 9 minutes on average; the more specific the list, the faster they fell asleep', shot: 'pan right; two clocks/bars of time-to-sleep: DONE longer, TO-DO shorter with "−9 min"; a specificity slider moving right with a sleeping face; push on −9 min', sfx: 'pen; a soft pluck; a sleepy chime on "faster"' }, (S, L) => {
  const [x, y] = blk(4, 7);
  L.TXT('time to fall asleep', x + 480, y + 110, 48, { f: 'KB', align: 'center' }, S.at('asleep') - 0.4, 0.3);
  L.bars(x + 160, y + 720, 640, 480, [{ v: 0.85, label: 'done list', col: L.GRYD, t: S.at('group') - 0.4 }, { v: 0.55, label: 'to-do list', col: L.YEL, t: S.at('faster') - 0.4 }], S.at('group') - 0.6, { ls: 34 });
  L.TXT('about 9 min faster', x + 480, y + 840, 46, { f: 'KB', align: 'center' }, S.at('nine') - 0.3, 0.4);
  L.TXT('more specific →', x + 1170, y + 250, 46, { f: 'KB', align: 'center' }, S.at('specific') - 0.4, 0.3);
  L.inkArrow([[x + 950, y + 330], [x + 1400, y + 330]], { w: 4 }, S.at('specific') - 0.2, 0.2);
  L.head(x + 1000, y + 500, 70, S.at('specific') - 0.1, { kind: 'neutral', look: [0, -1], hair: 'tuft', k: 0.4 }); L.head(x + 1350, y + 500, 70, S.at('faster', 2) - 0.4, { kind: 'content', hair: 'tuft', k: 0.4 }); zzz(L, x + 1420, y + 400, 1.2, S.at('fell', 2) - 0.2);
});
def(LONG, 'c4h', blk(4, 8), { purpose: 'caveat: one study, young people without sleep problems, a hint not a cure; the pattern: writing down what\'s still open helped more than writing what was done', shot: 'pan right; a "1 study" card with a small crowd of young heads and "no sleep problems"; NOT A CURE stamp; then the open loop with a pen writing it onto paper; push on the paper', sfx: 'pen; a stamp thump on "cure"' }, (S, L) => {
  const [x, y] = blk(4, 8);
  card(L, x + 100, y + 140, 520, 300, S.at('study') - 0.4, { lines: [['one study', 48], ['young, no sleep problems', 32, 'PH', L.INK2]] });
  stamp(L, x + 360, y + 560, 'A HINT, NOT A CURE', 40, S.at('cure') - 0.4, { rot: -0.06 });
  openLoop(L, x + 900, y + 400, 120, S.at('pattern') - 0.4, { d: 0.4 });
  L.inkArrow([[x + 1040, y + 400], [x + 1140, y + 400]], { w: 4 }, S.at('writing') - 0.3, 0.15);
  L.box(x + 1160, y + 260, 300, 300, S.at('down') - 0.3, 0.2, { r: 10, tint: L.YEL }); for (let i = 0; i < 3; i++) slip(L, x + 1180, y + 290 + i * 84, 260, '', S.at('open') - 0.3 + i * 0.1, { h: 60 });
  L.TXT("what's still open", x + 1310, y + 640, 40, { f: 'KB', align: 'center' }, S.at('open') - 0.1, 0.3);
  L.TXT('> what was already done', x + 1090, y + 740, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('done') - 0.3, 0.3);
});

// ===== chapter 5: how to close the loop =====
chapter(LONG, 'ch5', 5, 5, 'HOW TO CLOSE THE LOOP');
def(LONG, 'c5a', blk(5, 1, 1300, 700), { purpose: 'four ideas from the research; information, not a prescription', shot: 'pan right; four numbered dots written in a row; an Rx pad crossed out; slow push', sfx: 'four ticks; a scratch on "not"' }, (S, L) => {
  const [x, y] = blk(5, 1, 1300, 700);
  for (let i = 0; i < 4; i++) numDot(L, x + 200 + i * 300, y + 250, i + 1, S.at('four') - 0.3 + i * 0.15, 56);
  L.TXT('information', x + 380, y + 520, 52, { f: 'KB', align: 'center' }, S.at('information') - 0.3, 0.3);
  rxPad(L, x + 950, y + 500, 1.1, S.at('prescription') - 0.5); L.cross(x + 950, y + 500, 1.4, S.at('prescription') - 0.1);
});
def(LONG, 'c5b', blk(5, 2), { purpose: 'idea 1: when a task keeps tapping you, give it a plan, not more worry (when, where, first step); it worked best when the plan was real: people who carried out their plans were the ones whose intrusions dropped', shot: 'pan right; numDot 1; "you" with a tapping slip; a worry cloud crossed out; the plan card filled WHEN / WHERE / FIRST STEP; then the loop closes with a tick next to "carried out"; push on the plan card', sfx: 'pen; a warm pluck when the loop closes' }, (S, L) => {
  const [x, y] = blk(5, 2);
  numDot(L, x + 120, y + 100, 1, S.t0 + 0.1, 50); L.TXT('give it a plan', x + 440, y + 120, 56, { f: 'KB', align: 'center' }, S.at('plan') - 0.4, 0.3);
  const P = L.person(x + 280, y + 760, 1.4, S.at('tapping') - 0.5, { pose: 'hold', you: true, kind: 'worry', look: [1, -0.3], hair: 'tuft', k: 0.4 });
  cloud(L, x + 280, y + 300, 240, 120, S.at('worry') - 0.5, { tint: L.GRY2 }); L.cross(x + 280, y + 300, 1.2, S.at('worry') - 0.1);
  planCard(L, x + 560, y + 240, 560, 400, S.at('write') - 0.4, { rows: ['WHEN', 'WHERE', 'STEP 1'], rt: [S.at('when') - 0.3, S.at('where') - 0.3, S.at('first') - 0.3], vals: ['Thu, 8 a.m.', 'kitchen table', 'open the form'], size: 42 });
  L.react(P, S.at('studies') - 0.3, { kind: 'content', look: [1, -0.2] });
  openLoop(L, x + 1320, y + 450, 120, S.at('real') - 0.6, { d: 0.4, close: S.at('carried') - 0.3 });
  L.TXT('plans people actually', x + 1320, y + 680, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('carried') - 0.3, 0.3); L.TXT('carried out', x + 1320, y + 730, 40, { f: 'KB', align: 'center' }, S.at('out') - 0.2, 0.3);
});
def(LONG, 'c5c', blk(5, 3), { purpose: 'idea 2: a five-minute to-do list for tomorrow before bed; specific (not "sort out work" but "email the invoice at nine"); specific lists went with falling asleep faster', shot: 'pan right; numDot 2; a bedside table with a lamp and a notepad; a vague slip "sort out work" crossed, a specific slip "email the invoice, 9:00" ticked; a moon and zzz; push on the specific slip', sfx: 'pen; a scratch, then a tick' }, (S, L) => {
  const [x, y] = blk(5, 3);
  numDot(L, x + 120, y + 100, 2, S.t0 + 0.1, 50); L.TXT('a 5-minute list before bed', x + 640, y + 120, 52, { f: 'KB', align: 'center' }, S.at('bed') - 0.4, 0.4);
  const tb = [[x + 160, y + 600], [x + 520, y + 600], [x + 520, y + 800], [x + 160, y + 800]]; L.FILL(tb, S.at('try') - 0.4); L.MRK([tb], { col: L.GRY2, w: 12 }, S.at('try') - 0.3, 0.06); L.INK_(tb, { closed: true, w: 3, amp: 0.3 }, S.at('try') - 0.4, 0.12);
  L.lamp(x + 240, y + 520, S.at('try') - 0.2); L.INK_(L.line(x + 240, y + 520, x + 240, y + 600), { w: 3, amp: 0.1, passes: 1 }, S.at('try') - 0.1, 0.04);
  L.box(x + 330, y + 470, 160, 120, S.at('tomorrow') - 0.3, 0.15, { r: 6 });
  moon(L, x + 1400, y + 240, 50, S.at('minute') - 0.2);
  slip(L, x + 620, y + 330, 520, 'sort out work', S.at('sort') - 0.3, { size: 36, h: 90 }); L.cross(x + 1060, y + 375, 0.9, S.at('but') - 0.1);
  slip(L, x + 620, y + 500, 620, 'email the invoice, 9:00', S.at('email') - 0.3, { size: 36, h: 90, col: 'rgba(255,205,40,0.3)', tick: S.at('nine') });
  L.TXT('specific lists → asleep faster', x + 930, y + 720, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('lists') - 0.3, 0.4); zzz(L, x + 1330, y + 690, 1.0, S.at('faster') - 0.2);
});
def(LONG, 'c5d', blk(5, 4), { purpose: 'idea 3: use the pull on purpose; stop for the day at a point where you know exactly what comes next; Hemingway gave writers similar advice; tomorrow\'s first step is already waiting', shot: 'pan right; numDot 3; a typewriter with a half-typed page and a yellow "next:" note clipped to it; a small "Hemingway, paraphrased" label (no face); an arrow from the note to a sunrise "tomorrow"; push on the note', sfx: 'a few typewriter key taps (object on screen); pen' }, (S, L) => {
  const [x, y] = blk(5, 4);
  numDot(L, x + 120, y + 100, 3, S.t0 + 0.1, 50); L.TXT('use the pull on purpose', x + 600, y + 120, 54, { f: 'KB', align: 'center' }, S.at('purpose') - 0.4, 0.3);
  openLoop(L, x + 300, y + 420, 110, S.at('tug') - 0.6, { d: 0.4 }); L.fatArrow(x + 460, y + 420, x + 330, S.at('back') - 0.3, {});
  desk(L, x + 560, y + 700, 520, S.at('stop') - 0.6); typewriter(L, x + 820, y + 700, 1.3, S.at('stop') - 0.4);
  slip(L, x + 960, y + 360, 320, 'next: the storm', S.at('exactly') - 0.3, { size: 30, col: 'rgba(255,205,40,0.35)' });
  L.TXT("Hemingway's writing advice", x + 820, y + 850, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('hemingway') - 0.2, 0.3); L.TXT('(paraphrased)', x + 820, y + 895, 28, { f: 'PH', align: 'center', col: L.INK2 }, S.at('advice') - 0.1, 0.3);
  const sun = L.ell(x + 1400, y + 620, 60, 60, Math.PI, L.TAU, 24); L.MST(sun, { w: 12, col: L.YELD }, S.at("tomorrow's") - 0.4, 0.2); L.INK_(L.line(x + 1310, y + 620, x + 1490, y + 620), { w: 3, amp: 0.2, passes: 1 }, S.at("tomorrow's") - 0.4, 0.06); L.sparks(x + 1400, y + 620, 80, 110, [-2.6, -2.0, -1.57, -1.1, -0.5], S.at("tomorrow's") - 0.2, 0.12);
  L.inkArrow(L.quad([x + 1280, y + 400], [x + 1380, y + 440], [x + 1400, y + 540]), { w: 3 }, S.at('waiting') - 0.4, 0.2); L.TXT('first step waiting', x + 1400, y + 730, 34, { f: 'KB', align: 'center' }, S.at('waiting') - 0.2, 0.3);
});
def(LONG, 'c5e', blk(5, 5), { purpose: 'idea 4: close the week on paper (list what\'s open and when you\'ll pick each up); our suggestion from the Friday study + plan studies, not a tested routine', shot: 'pan right; numDot 4; a Friday calendar page with a short list and dates next to each line; an "our suggestion" tag and a "not tested as a routine" note; push on the list', sfx: 'pen; three soft ticks' }, (S, L) => {
  const [x, y] = blk(5, 5);
  numDot(L, x + 120, y + 100, 4, S.t0 + 0.1, 50); L.TXT('close the week on paper', x + 600, y + 120, 54, { f: 'KB', align: 'center' }, S.at('paper') - 0.4, 0.3);
  notepad(L, x + 160, y + 220, 760, 560, S.at('weekend') - 0.6, ['report draft → Mon 10:00', 'reply to Jo → Mon 2:00', 'tax form → Tue'], { size: 40, lh: 140, it: [S.at('list') - 0.2, S.at('open') - 0.1, S.at('pick') - 0.3] });
  L.TXT('FRI', x + 820, y + 300, 46, { f: 'KB', align: 'center' }, S.at('weekend') - 0.3, 0.3);
  tag(L, x + 1230, y + 380, 'our suggestion', 48, S.at('suggestion') - 0.5, { tint: L.YEL });
  L.TXT('built from:', x + 1230, y + 500, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('built') - 0.2, 0.3); L.TXT('the Friday study', x + 1230, y + 560, 36, { f: 'KB', align: 'center' }, S.at('friday') - 0.2, 0.3); L.TXT('+ the plan studies', x + 1230, y + 615, 36, { f: 'KB', align: 'center' }, S.at('making') - 0.2, 0.3);
  L.TXT('not tested as a routine', x + 1230, y + 730, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('tested') - 0.3, 0.3);
});
def(LONG, 'c5f', blk(5, 6, 1300, 700), { purpose: 'safety line: if worry or sleeplessness goes on for weeks or gets in the way, talk to a doctor or licensed therapist; a list is a tool, not a treatment', shot: 'pan right; "you" on the edge of a bed at night with a heavy cloud; a helper with a clipboard sits beside and the cloud shrinks; a TOOL tag on the list; slow push', sfx: 'pen; a soft warm chord' }, (S, L) => {
  const [x, y] = blk(5, 6, 1300, 700);
  const bn = L.rrect(x + 250, y + 500, 260, 24, 6); L.FILL(bn, S.at('worry') - 0.6); L.MRK([bn], { col: L.GRY2, w: 10 }, S.at('worry') - 0.55, 0.05); L.INK_(bn, { closed: true, w: 3, amp: 0.3 }, S.at('worry') - 0.6, 0.1); L.INK_(L.line(x + 270, y + 524, x + 270, y + 600), { w: 3, amp: 0.2, passes: 1 }, S.at('worry') - 0.5, 0.04); L.INK_(L.line(x + 490, y + 524, x + 490, y + 600), { w: 3, amp: 0.2, passes: 1 }, S.at('worry') - 0.5, 0.04);
  const P = L.person(x + 340, y + 600, 1.4, S.at('worry') - 0.4, { pose: 'sit', dir: 1, you: true, kind: 'sad', look: [1, 0.2], hair: 'tuft', k: 0.4 });
  cloud(L, x + 360, y + 160, 280, 130, S.at('sleeplessness') - 0.4, { tint: L.GRY2 });
  const H = L.person(x + 700, y + 600, 1.4, S.at('doctor') - 0.5, { pose: 'hold', kind: 'smile', look: [-1, 0], hair: 'bun', k: 0.4 }); stetho(L, H, S.at('doctor') - 0.1);
  L.react(P, S.at('therapist') - 0.1, { kind: 'smile', look: [1, 0] });
  L.TXT('a doctor or licensed therapist', x + 520, y + 680, 38, { f: 'KB', align: 'center' }, S.at('licensed') - 0.4, 0.4);
  slip(L, x + 900, y + 260, 300, 'my list', S.at('list') - 0.3, { size: 32 }); tag(L, x + 1050, y + 420, 'a tool', 44, S.at('tool') - 0.3, { tint: L.YEL });
  L.TXT('not a treatment', x + 1050, y + 520, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('treatment') - 0.3, 0.3);
});

// ===== ending: glide back to the opening bed (the payoff), then the lines to remember =====
def(LONG, 'end1', blk(0, 1), { purpose: 'payoff: back to the half-finished task circling your head at night; your brain isn\'t keeping a perfect record, it\'s nudging you; it needs to know when you\'ll come back', shot: 'a long glide back up the page to the opening bed (silent), then a slow push on the closed loop and the plan card', sfx: 'the soft pen tap of the opening returns (no transition sound)', noAutoCam: true }, (S, L) => {
  const B = blk(0, 1), [x, y] = B, c = S.fit(B);
  S.cam(S.t0 - 0.2, (x + 800 + blk(5, 6)[0] + 650) / 2, (y + 450 + 5 * GY + 350) / 2, 0.13, 1.1, 'io');
  S.cam(S.t0 + 0.9, c.x, c.y, c.z, 1.2, 'io');
  S.cam(S.at('know') - 0.8, x + 1150, y + 560, c.z * 1.4, Math.max(1, S.end - S.at('know') + 0.8), 'sin');
});
def(LONG, 'end2', blk(0, 5), { purpose: 'the lines to remember: the famous memory effect mostly didn\'t hold up; the pull did; a plan is often enough to quiet it', shot: 'move right; a grey MEMORY card with a cross; a yellow PULL card with a tick; the open loop closing next to the plan card; push on the closed loop', sfx: 'pen; a scratch; a tick; a warm pluck', ease: 'q' }, (S, L) => {
  const [x, y] = blk(0, 5);
  card(L, x + 100, y + 130, 560, 220, S.at('memory') - 0.5, { lines: [['the memory effect', 44], ['mostly didn\'t hold up', 34, 'PH', L.INK2]], tint: 'rgba(150,150,150,0.15)' }); L.cross(x + 720, y + 240, 1.2, S.at("didn't") - 0.1);
  card(L, x + 100, y + 450, 560, 220, S.at('pull') - 0.5, { lines: [['the pull back', 44], ['held up', 34, 'PH', L.INK2]], tint: L.YEL }); L.check(x + 720, y + 560, 1.4, S.at('part') - 0.1);
  planCard(L, x + 900, y + 470, 520, 340, S.at('plan') - 0.4, { size: 36, rt: [S.at('plan') - 0.1, S.at('often') - 0.2, S.at('enough') - 0.2] });
  openLoop(L, x + 1160, y + 250, 140, S.at('plan') - 0.3, { d: 0.4, close: S.at('quiet') - 0.4 });
});
def(LONG, 'end3', blk(0, 6), { purpose: 'one specific comment question + one subscribe line', shot: 'pan right; the question card fills the frame', sfx: 'pen; a kalimba on "subscribe"' }, (S, L) => {
  const [x, y] = blk(0, 6);
  L.bubble(x + 160, y + 120, 1280, 330, S.t0 + 0.2, { tint: 'rgba(255,205,40,0.25)', tail: [x + 400, y + 560] });
  L.TXT("What's one unfinished thing that's been", x + 800, y + 250, 56, { f: 'KB', align: 'center' }, S.at('unfinished') - 0.6, 0.9);
  L.TXT('tapping you on the shoulder this week?', x + 800, y + 350, 56, { f: 'KB', align: 'center' }, S.at('tapping') - 0.6, 0.8);
  L.TXT('psychology, with the sources attached', x + 800, y + 560, 48, { f: 'PH', align: 'center', col: L.INK2 }, S.at('sources') - 0.4, 0.8);
  L.box(x + 560, y + 660, 480, 120, S.at('subscribe') - 0.4, 0.3, { r: 30, tint: L.YEL });
  L.TXT('SUBSCRIBE', x + 800, y + 742, 60, { f: 'KB', align: 'center' }, S.at('subscribe') - 0.2, 0.5);
});
def(LONG, 'card', blk(0, 7, 1400, 700), { purpose: 'end card (last ~20 s kept clear of key info for the YouTube end screen)', shot: 'pan right to the card, then hold', sfx: 'closing chord (harp, glockenspiel, vibraphone)', push: 0.02 }, (S, L) => {
  const [x, y] = blk(0, 7, 1400, 700);
  L.ribbon(x + 700, y + 230, 860, 120, 'THE OVERTHINKING PAD', 62, S.t0 + 0.2, { d: 0.35, td: 0.9 });
  L.TXT('why your brain does this, on one page', x + 700, y + 420, 48, { f: 'PH', align: 'center', col: L.INK2 }, S.t0 + 1.3, 1.0);
  L.TXT('new pages Mon · Tue · Thu · Sat', x + 700, y + 520, 50, { f: 'KB', align: 'center' }, S.t0 + 2.4, 1.0);
  L.loop(x + 700, y + 230, 520, 110, S.t0 + 3.6, 0.6);
});

// ---------- the Short (9:16): blocks are tall, 900 × 1150 ----------
const SBW = 900, SBH = 1150, sblk = i => [i * 1050, 0, SBW, SBH];
const SHORT = {};
def(SHORT, 's1', sblk(0), { purpose: 'hook in the first second (EXP-overthinkingpad-001 CONTROL: study first): a student with two unplanned task slips, a "mind wandering?" meter, drawn on frame 0', shot: 'opens close on the student\'s face and the two slips from frame 0; pull back to "73 students" and the meter', sfx: 'a soft pen tap on frame 0', noAutoCam: true }, (S, L) => {
  const B = sblk(0), [x, y] = B, c = S.fit(B);
  S.cam(S.t0, x + 520, y + 560, c.z * 1.3, 0.01); S.cam(S.at('seventy') - 0.4, c.x, c.y, c.z * 1.03, 1.6, 'io');
  const P = L.person(x + 300, y + 820, 1.7, S.t0 - 1.2, { pose: 'hold', kind: 'worry', look: [1, -0.4], hair: 'bun', k: 0.5 });
  slip(L, x + 450, y + 300, 380, 'task #1: not planned', S.t0 - 0.7, { size: 28 }); slip(L, x + 450, y + 400, 380, 'task #2: not planned', S.t0 - 0.5, { size: 28 });
  L.TXT('73 students', x + 450, y + 160, 64, { f: 'KB', align: 'center' }, S.at('seventy') - 0.3, 0.3);
  const g = gauge(L, x + 660, y + 760, 150, S.at('measured') - 0.5, { v: 0.15, lo: 'focused', hi: 'wandering' }); g.needle(0.75, S.at('wandered') - 0.2);
});
def(SHORT, 's2', sblk(1), { purpose: 'set-up: everyone reads a detective novel one word at a time with pop-up checks: mind on the story or elsewhere?', shot: 'pan right; the one-word reader window with "the · case"; the pop-up card ON THE STORY / SOMEWHERE ELSE; push on the pop-up', sfx: 'key taps per word; a soft chime on the pop-up' }, (S, L) => {
  const [x, y] = sblk(1);
  book(L, x + 450, y + 230, 1.3, S.at('detective') - 0.4, { text: 'MYSTERY' });
  wordReader(L, x + 150, y + 420, 600, 220, 'the', S.at('word') - 0.5, { size: 80 });
  L.COVER(L.rrect(x + 180, y + 450, 540, 160, 10), S.at('time') - 0.1); L.TXT('case', x + 450, y + 557, 80, { f: 'KB', align: 'center' }, S.at('time'), 0.1);
  L.box(x + 120, y + 760, 660, 330, S.at('checks') - 0.4, 0.25, { r: 16, tint: L.YEL });
  L.TXT('your mind was...', x + 450, y + 840, 46, { f: 'KB', align: 'center' }, S.at('mind') - 0.3, 0.3);
  L.box(x + 160, y + 900, 280, 110, S.at('story') - 0.3, 0.15, { r: 12 }); L.TXT('on the story', x + 300, y + 970, 36, { f: 'KB', align: 'center' }, S.at('story') - 0.2, 0.2);
  L.box(x + 460, y + 900, 280, 110, S.at('somewhere') - 0.3, 0.15, { r: 12 }); L.TXT('elsewhere', x + 600, y + 970, 36, { f: 'KB', align: 'center' }, S.at('else') - 0.2, 0.2);
});
def(SHORT, 's3', sblk(2), { purpose: 'result: with unplanned tasks on their mind, about 65% zoned out at least once', shot: 'pan right; the reader with intruding task slips in a thought bubble; a tall bar 65%; push on 65%', sfx: 'pen; a pluck on "sixty five"' }, (S, L) => {
  const [x, y] = sblk(2);
  const P = L.person(x + 260, y + 560, 1.4, S.at('unplanned') - 0.5, { pose: 'hold', kind: 'bored', look: [-0.3, -1], hair: 'bun', k: 0.4 });
  L.bubble(x + 380, y + 90, 460, 260, S.at('tasks') - 0.6, { thought: true, tail: [P.head[0] + 30, P.head[1] - 40] });
  slip(L, x + 420, y + 130, 240, 'task #1', S.at('tasks') - 0.3, { size: 28, h: 60 }); slip(L, x + 560, y + 230, 240, 'task #2', S.at('mind') - 0.3, { size: 28, h: 60 });
  L.bars(x + 200, y + 1080, 500, 380, [{ v: 0.652, label: 'zoned out', col: L.GRYD, top: '65%', t: S.at('sixty') - 0.6 }], S.at('about') - 0.3, { ls: 36, ts: 72 });
});
def(SHORT, 's4', sblk(3), { purpose: 'one group first wrote when, where and how; didn\'t do them, just planned; only about 33% zoned out', shot: 'pan right; the plan card WHEN / WHERE / HOW filled in; JUST PLANNED tag; bars 65 (grey) vs 33 (yellow); push on 33%', sfx: 'pen; a soft pluck on "thirty three"' }, (S, L) => {
  const [x, y] = sblk(3);
  planCard(L, x + 120, y + 70, 660, 400, S.at('group') - 0.4, { rt: [S.at('when') - 0.3, S.at('where') - 0.3, S.at('how') - 0.3], vals: ['Tue, 9 a.m.', 'library', 'outline first'], size: 44 });
  tag(L, x + 450, y + 560, 'just planned', 50, S.at('planned') - 0.4, { tint: L.YEL });
  L.bars(x + 150, y + 1060, 600, 380, [{ v: 0.652, label: 'no plan', col: L.GRYD, top: '65%', t: S.at('only') - 0.8 }, { v: 0.333, label: 'plan', col: L.YEL, top: '33%', t: S.at('thirty') - 0.6 }], S.at('only') - 1.0, { ls: 36, ts: 60 });
});
def(SHORT, 's5', sblk(4), { purpose: 'the twist: the famous claim (unfinished tasks remembered better) mostly failed to replicate; but unfinished things do pull at you, and a specific plan can quiet the pull', shot: 'pan right; MEMORY EFFECT card crossed ("didn\'t replicate"); a PULL magnet with a slip; the open loop closing in yellow; push on the closed loop', sfx: 'pen; a scratch; a warm pluck when the loop closes' }, (S, L) => {
  const [x, y] = sblk(4);
  stamp(L, x + 450, y + 90, 'THE TWIST', 60, S.at('twist') - 0.2);
  card(L, x + 120, y + 190, 660, 220, S.at('famous') - 0.4, { lines: [['"remembered better"', 46], ["mostly didn't replicate", 36, 'PH', L.INK2]], tint: 'rgba(150,150,150,0.15)' });
  L.cross(x + 450, y + 300, 1.6, S.at('replicate') - 0.2);
  tag(L, x + 450, y + 520, 'but it does pull at you', 46, S.at('pull') - 0.4, { tint: L.YEL });
  openLoop(L, x + 450, y + 800, 170, S.at('unfinished', 2) - 0.4, { d: 0.5, close: S.at('quiet') - 0.4 });
  L.TXT('+ a specific plan', x + 450, y + 815, 34, { f: 'KB', align: 'center' }, S.at('specific') - 0.3, 0.3);
});
def(SHORT, 's6', sblk(5), { purpose: 'one comment question: what\'s one unfinished thing that\'s been tapping you on the shoulder this week?', shot: 'pan right; "you" with a slip tapping the shoulder; hold on the question bubble', sfx: 'two soft taps; closing kalimba' }, (S, L) => {
  const [x, y] = sblk(5);
  const P = L.person(x + 300, y + 1000, 1.6, S.t0 + 0.05, { pose: 'stand', you: true, kind: 'think', look: [1, -0.3], hair: 'tuft', k: 0.5 });
  L.bubble(x + 60, y + 100, 780, 360, S.t0 + 0.2, { tint: 'rgba(255,205,40,0.25)', tail: [x + 300, y + 620] });
  L.TXT("what's one unfinished", x + 450, y + 230, 52, { f: 'KB', align: 'center' }, S.at('unfinished') - 0.3, 0.5);
  L.TXT('thing tapping you on', x + 450, y + 320, 52, { f: 'KB', align: 'center' }, S.at('tapping') - 0.3, 0.5);
  L.TXT('the shoulder this week?', x + 450, y + 410, 52, { f: 'KB', align: 'center' }, S.at('shoulder') - 0.3, 0.5);
  slip(L, x + 520, y + 560, 300, 'half done', S.at('thing') - 0.3, { size: 32, half: true });
  const hp = L.bez([x + 560, y + 620], [x + 520, y + 700], [x + 440, y + 720], [P.head[0] + 60, P.head[1] + 70]); L.INK_(hp, { w: 3, amp: 0.4, passes: 1 }, S.at('tapping') - 0.2, 0.2);
  L.sparks(P.head[0] + 60, P.head[1] + 70, 24, 44, [-2.4, -1.6, -0.8], S.at('shoulder') - 0.2, 0.1);
});

export default { long: { scenes: LONG }, short: { scenes: SHORT } };
