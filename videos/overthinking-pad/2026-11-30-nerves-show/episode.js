// The Overthinking Pad, episode 2026-11-30: "Why You Look Calmer Than You Feel: The Illusion of Transparency".
// Storyboard + drawings per scene (purpose, shot, sfx per scene). Row 0 = cold open (PAYOFF-FIRST: the pounding heart at the
// podium and the answer "they mostly can't"; the ending whips back to the podium), rows 1-5 = chapters 1-5.
// Recurring objects: the podium + pounding heart, the window vs the wall, the tapper's melody vs knocks, the briefing envelopes.
// the two fading feeling lines (grey bad drops fast, yellow good drops slowly).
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
// visuals lead the voice a little (0.35 s), never before the scene starts
const def = (F, id, block, o, draw) => { F[id] = { block, ...o, draw: (S, L) => { const at0 = S.at; S.at = (k, n = 1, off = 0) => Math.max(S.t0 + 0.15, at0(k, n, off) - 0.35); return draw(S, L); } }; };
const chapter = (F, id, row, n, title) => {
  const big = title.length > 22, w = Math.max(560, title.length * (big ? 36 : 44)), B = [-200, row * GY + 180, Math.max(1400, 480 + w + 120), 560];
  def(F, id, B, { purpose: `chapter ${n} title`, shot: 'whip across the page to the numbered banner (a jump in thought)', sfx: 'paper whoosh, kalimba note', ease: 'q', move: 0.75 }, (S, L) => {
    const [x, y] = B;
    numDot(L, x + 180, y + 280, n, S.t0 + 0.25, 64);
    L.ribbon(x + 400 + w / 2, y + 280, w, 120, title, big ? 56 : 70, S.t0 + 0.45, { d: 0.3, td: 0.9 });
  });
};

// ---------- this episode's parts (2026-11-30, the illusion of transparency) ----------
// a lectern seen from the front; x = centre, y = floor. returns the top edge (where hands rest)
function podium(L, cx, y, s, t0, o = {}) {
  const P = [[cx - 110 * s, y - 230 * s], [cx + 110 * s, y - 230 * s], [cx + 80 * s, y], [cx - 80 * s, y]];
  L.FILL(P, t0); L.MRK([P], { col: L.GRY2, w: 14, ang: 1.1 }, t0 + 0.08, 0.08); L.dropShadow(P, 8, 9, t0 + 0.12, 0.05); L.INK_(P, { closed: true, w: 3.2, amp: 0.5 }, t0, 0.16);
  const top = [[cx - 130 * s, y - 250 * s], [cx + 130 * s, y - 250 * s], [cx + 120 * s, y - 228 * s], [cx - 120 * s, y - 228 * s]];
  L.FILL(top, t0 + 0.1); L.INK_(top, { closed: true, w: 3, amp: 0.3 }, t0 + 0.1, 0.1);
  if (o.mic) { L.INK_(L.quad([cx + 60 * s, y - 250 * s], [cx + 70 * s, y - 300 * s], [cx + 40 * s, y - 330 * s]), { w: 3, amp: 0.2, passes: 1 }, t0 + 0.18, 0.06); const m = L.ell(cx + 34 * s, y - 338 * s, 12 * s, 16 * s, 0, L.TAU, 14, -0.6); L.FILL(m, t0 + 0.22); L.MRK([m], { col: L.GRYD, w: 8 }, t0 + 0.24, 0.04); L.INK_(m, { closed: true, w: 2.6, amp: 0.1, passes: 1 }, t0 + 0.22, 0.04); }
  return { top: y - 250 * s, end: t0 + 0.3 };
}
// a pounding heart on the chest of person P, with beat marks (o.n beats starting at o.bt)
function pound(L, P, t0, o = {}) {
  const s = P.s, hx = P.x - 8 * s, hy = P.y - 118 * s;
  const H = L.bez([hx, hy + 14 * s], [hx - 22 * s, hy - 6 * s], [hx - 8 * s, hy - 26 * s], [hx, hy - 12 * s]).concat(L.bez([hx, hy - 12 * s], [hx + 8 * s, hy - 26 * s], [hx + 22 * s, hy - 6 * s], [hx, hy + 14 * s]));
  L.FILL(H, t0); L.MRK([H], { col: L.YELD, w: 10, edge: false }, t0 + 0.04, 0.06); L.INK_(H, { closed: true, w: 2.6, amp: 0.2, passes: 1 }, t0, 0.1);
  const n = o.n ?? 3, bt = o.bt ?? t0 + 0.2;
  for (let i = 0; i < n; i++) L.sparks(hx, hy - 2 * s, 26 * s, 38 * s, [-2.9, -2.5, -0.65, -0.25], bt + i * 0.55, 0.12, L.YELD);
  return t0 + 0.2;
}
// sweat drops beside a head
function sweat(L, P, t0) { const [hx, hy, r] = P.head; for (let i = 0; i < 2; i++) { const dx = hx + r * (1.15 + i * 0.25), dy = hy - r * 0.2 + i * r * 0.4; const d = L.bez([dx, dy - 14], [dx - 8, dy], [dx + 8, dy], [dx, dy - 14]).concat(L.ell(dx, dy + 2, 7, 7, 0, Math.PI, 10)); L.FILL(d, t0 + i * 0.08); L.INK_(d, { closed: true, w: 2, amp: 0.1, passes: 1 }, t0 + i * 0.08, 0.05); } return t0 + 0.2; }
// shaking-hand marks near a point
function shake(L, cx, cy, t0) { for (const sd of [-1, 1]) L.INK_(L.ell(cx, cy, 26, 18, sd < 0 ? Math.PI * 0.7 : -Math.PI * 0.3, sd < 0 ? Math.PI * 1.3 : Math.PI * 0.3, 10), { w: 2.4, amp: 0.2, passes: 1 }, t0, 0.06); return t0 + 0.1; }
// a window (see-through) vs a wall (blocked)
function windowPane(L, x, y, w, h, t0) { const b = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; L.FILL(b, t0); L.MRK([b], { col: 'rgba(160,200,230,0.18)', w: 16, edge: false }, t0 + 0.1, 0.1); L.INK_(b, { closed: true, w: 4, amp: 0.4 }, t0, 0.14); L.INK_(L.line(x + w / 2, y, x + w / 2, y + h), { w: 3, amp: 0.2, passes: 1 }, t0 + 0.12, 0.06); L.INK_(L.line(x, y + h / 2, x + w, y + h / 2), { w: 3, amp: 0.2, passes: 1 }, t0 + 0.16, 0.06); for (let i = 0; i < 2; i++) L.INK_(L.line(x + 20 + i * 24, y + 60, x + 60 + i * 24, y + 20), { w: 2, amp: 0.1, passes: 1, alpha: 0.6 }, t0 + 0.2, 0.04); return t0 + 0.26; }
function wall(L, x, y, w, h, t0) { const b = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; L.FILL(b, t0); L.MRK([b], { col: L.GRY, w: 16 }, t0 + 0.1, 0.1); L.INK_(b, { closed: true, w: 4, amp: 0.4 }, t0, 0.14); const rows = 6, bh = h / rows; for (let r = 1; r < rows; r++) L.INK_(L.line(x, y + r * bh, x + w, y + r * bh), { w: 2, amp: 0.3, passes: 1 }, t0 + 0.15 + r * 0.02, 0.04); for (let r = 0; r < rows; r++) for (let c = 1; c < 4; c++) { const bx = x + (c - (r % 2) * 0.5) * w / 3.5; if (bx > x + 10 && bx < x + w - 10) L.INK_(L.line(bx, y + r * bh, bx, y + (r + 1) * bh), { w: 2, amp: 0.2, passes: 1 }, t0 + 0.25 + r * 0.02, 0.03); } return t0 + 0.4; }
// people sitting in a circle (seen from above-ish): returns their head positions
function circle(L, cx, cy, n, rad, t0, o = {}) {
  const T = L.ell(cx, cy, rad * 0.55, rad * 0.32, 0, L.TAU, 40); L.FILL(T, t0); L.MRK([T], { col: L.GRY, w: 12 }, t0 + 0.06, 0.06); L.INK_(T, { closed: true, w: 3, amp: 0.4 }, t0, 0.14);
  const H = [];
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * L.TAU / n, hx = cx + Math.cos(a) * rad, hy = cy + Math.sin(a) * rad * 0.62; const k = (o.kinds && o.kinds[i]) || 'neutral'; L.head(hx, hy, o.r || 46, t0 + 0.12 + i * 0.1, { kind: k, look: [-Math.cos(a) * 0.8, -Math.sin(a) * 0.6], hair: ['tuft', 'long', 'cap', 'bun', 'curly', 'messy'][i % 6], k: 0.4, you: o.you === i }); H.push([hx, hy, o.r || 46]); }
  return H;
}
// a hidden card ("LIE") held face-down, with a peek
function secretCard(L, cx, cy, s, t0, text = 'LIE') { const b = L.rrect(cx - 50 * s, cy - 34 * s, 100 * s, 68 * s, 8 * s); L.FILL(b, t0); L.MRK([b], { col: L.YEL, w: 10 }, t0 + 0.05, 0.05); L.INK_(b, { closed: true, w: 2.6, amp: 0.2, passes: 1 }, t0, 0.08); return L.TXT(text, cx, cy + 12 * s, 34 * s, { f: 'KB', align: 'center' }, t0 + 0.1, 0.2); }
// a drinking glass; o.bad = grey murky drink with stink lines
function glass(L, cx, y, s, t0, o = {}) { const g = [[cx - 26 * s, y - 80 * s], [cx + 26 * s, y - 80 * s], [cx + 20 * s, y], [cx - 20 * s, y]]; L.FILL(g, t0); const liq = [[cx - 24 * s, y - 56 * s], [cx + 24 * s, y - 56 * s], [cx + 20 * s, y - 2], [cx - 20 * s, y - 2]]; L.MRK([liq], { col: o.bad ? 'rgba(110,120,80,0.55)' : 'rgba(255,205,40,0.4)', w: 10, edge: false }, t0 + 0.04, 0.05); L.INK_(g, { closed: true, w: 2.6, amp: 0.2, passes: 1 }, t0, 0.08); if (o.bad) for (let i = 0; i < 3; i++) L.INK_(L.bez([cx - 14 * s + i * 14 * s, y - 92 * s], [cx - 22 * s + i * 14 * s, y - 108 * s], [cx - 6 * s + i * 14 * s, y - 118 * s], [cx - 14 * s + i * 14 * s, y - 134 * s], 10), { w: 2, amp: 0.3, passes: 1, alpha: 0.75 }, t0 + 0.1 + i * 0.03, 0.05); return t0 + 0.14; }
// a video camera on a tripod, lens facing left (dir -1) or right (dir 1)
function camera(L, cx, cy, s, t0, dir = -1) { const b = L.rrect(cx - 60 * s, cy - 40 * s, 120 * s, 80 * s, 10 * s); L.FILL(b, t0); L.MRK([b], { col: L.GRY2, w: 10 }, t0 + 0.05, 0.05); L.INK_(b, { closed: true, w: 3, amp: 0.3 }, t0, 0.1); const ln = [[cx + dir * 60 * s, cy - 20 * s], [cx + dir * 100 * s, cy - 36 * s], [cx + dir * 100 * s, cy + 36 * s], [cx + dir * 60 * s, cy + 20 * s]]; L.FILL(ln, t0 + 0.08); L.INK_(ln, { closed: true, w: 2.8, amp: 0.2, passes: 1 }, t0 + 0.08, 0.06); for (const dx of [-50, 0, 50]) L.INK_(L.line(cx, cy + 40 * s, cx + dx * s, cy + 190 * s), { w: 2.8, amp: 0.2, passes: 1 }, t0 + 0.12, 0.05); const rec = L.ell(cx - dir * 36 * s, cy - 18 * s, 8 * s, 8 * s, 0, L.TAU, 12); L.MRK([rec], { col: L.YELD, w: 8, edge: false }, t0 + 0.18, 0.04); return t0 + 0.22; }
// expected vs actual bars with a dashed chance line
function guessBars(L, x, y, w, h, exp, act, chance, t0, o = {}) {
  const tE = o.tE ?? t0, tA = o.tA ?? t0 + 0.8;
  L.bars(x, y, w, h, [{ v: exp, label: o.l1 || 'they expected', top: o.t1, col: L.GRY2, t: tE }, { v: act, label: o.l2 || 'actually', top: o.t2, col: L.YEL, t: tA }], t0, { ls: 36, ts: 54 });
  if (chance != null) { const cy = y - h * chance; L.INK_(L.line(x - 20, cy, x + w + 20, cy), { w: 2.6, amp: 0.3, passes: 1, dash: [12, 10] }, o.tC ?? tA + 0.4, 0.3); L.TXT(o.lc || 'pure guessing', x + w + 30, cy + 12, 34, { f: 'PH', col: L.INK2 }, (o.tC ?? tA + 0.4) + 0.2, 0.4); }
  return tA + 1;
}
// a hand knocking on a table (knuckles at cx,cy) with knock marks
function knock(L, cx, cy, s, t0, o = {}) { const f = L.rrect(cx - 34 * s, cy - 40 * s, 68 * s, 46 * s, 16 * s); L.FILL(f, t0); L.INK_(f, { closed: true, w: 2.8, amp: 0.3, passes: 1 }, t0, 0.08); L.INK_(L.line(cx - 30 * s, cy - 36 * s, cx - 60 * s, cy - 110 * s), { w: 2.8, amp: 0.3, passes: 1 }, t0 + 0.06, 0.05); L.INK_(L.line(cx + 30 * s, cy - 34 * s, cx + 40 * s, cy - 110 * s), { w: 2.8, amp: 0.3, passes: 1 }, t0 + 0.08, 0.05); const n = o.n ?? 3; for (let i = 0; i < n; i++) { const kt = (o.kt ? o.kt[i] : t0 + 0.2 + i * 0.4); L.sparks(cx, cy + 10 * s, 20 * s, 40 * s, [0.5, 1.57, 2.6], kt, 0.1, L.INK); } return t0 + 0.2; }
function tableTop(L, x, y, w, t0) { const T = [[x, y], [x + w, y], [x + w - 30, y + 30], [x + 30, y + 30]]; L.FILL(T, t0); L.MRK([T], { col: L.GRY2, w: 10, edge: false }, t0 + 0.05, 0.05); L.INK_(T, { closed: true, w: 3, amp: 0.3 }, t0, 0.1); L.INK_(L.line(x + 40, y + 30, x + 40, y + 200), { w: 3, amp: 0.2, passes: 1 }, t0 + 0.08, 0.05); L.INK_(L.line(x + w - 40, y + 30, x + w - 40, y + 200), { w: 3, amp: 0.2, passes: 1 }, t0 + 0.1, 0.05); return t0 + 0.16; }
// a chalkboard with anagram letter tiles
function chalkboard(L, x, y, w, h, t0, words = []) { const b = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; L.FILL(b, t0); L.MRK([b], { col: 'rgba(60,70,64,0.35)', w: 18 }, t0 + 0.06, 0.1); L.INK_(b, { closed: true, w: 4, amp: 0.3 }, t0, 0.14); words.forEach((wd, i) => L.TXT(wd, x + w / 2, y + 70 + i * 70, 48, { f: 'KB', align: 'center' }, t0 + 0.2 + i * 0.2, 0.3)); return t0 + 0.3; }
// a megaphone pointing right
function megaphone(L, cx, cy, s, t0) { const b = [[cx - 60 * s, cy - 20 * s], [cx + 50 * s, cy - 60 * s], [cx + 50 * s, cy + 60 * s], [cx - 60 * s, cy + 20 * s]]; L.FILL(b, t0); L.MRK([b], { col: L.YEL, w: 12 }, t0 + 0.05, 0.06); L.INK_(b, { closed: true, w: 3, amp: 0.3 }, t0, 0.1); L.INK_(L.rrect(cx - 80 * s, cy - 20 * s, 22 * s, 40 * s, 4), { closed: true, w: 2.6, amp: 0.1, passes: 1 }, t0 + 0.08, 0.04); for (let i = 0; i < 3; i++) L.INK_(L.ell(cx + 60 * s, cy, (30 + i * 22) * s, (50 + i * 22) * s, -0.7, 0.7, 10), { w: 2.6, amp: 0.2, passes: 1 }, t0 + 0.12 + i * 0.06, 0.05); return t0 + 0.3; }
// a briefing envelope with a short line on it
function briefing(L, cx, cy, s, text, t0, o = {}) { const b = [[cx - 150 * s, cy - 90 * s], [cx + 150 * s, cy - 90 * s], [cx + 150 * s, cy + 90 * s], [cx - 150 * s, cy + 90 * s]]; L.FILL(b, t0); L.dropShadow(b, 7, 8, t0 + 0.1, 0.05); if (o.tint) L.MRK([b], { col: o.tint, w: 14 }, t0 + 0.08, 0.08); L.INK_(b, { closed: true, w: 3, amp: 0.3 }, t0, 0.12); L.INK_([[cx - 150 * s, cy - 90 * s], [cx, cy - 10 * s], [cx + 150 * s, cy - 90 * s]], { w: 2.6, amp: 0.2, passes: 1 }, t0 + 0.1, 0.06); if (text) L.TXT(text, cx, cy + 50 * s, (o.size || 34) * s, { f: 'KB', align: 'center' }, t0 + 0.2, 0.4); return t0 + 0.6; }
function judgeStars(L, x, y, n, t0, dt = 0.12, r = 26) { for (let i = 0; i < 5; i++) { if (i < n) star(L, x + i * r * 2.4, y, r, t0 + i * dt); else L.INK_(L.ell(x + i * r * 2.4, y, r * 0.5, r * 0.5, 0, L.TAU, 12), { closed: true, w: 2, amp: 0.1, passes: 1, alpha: 0.5 }, t0 + i * dt, 0.04); } return t0 + 5 * dt; }

function drip(L, x, y0, y1, t0, col) { L.MST(L.line(x, y0, x, y1), { w: 9, col: col || L.INKM(0.75) }, t0, 0.3); const d = L.ell(x, y1 + 10, 9, 13, 0, L.TAU, 14); L.MRK([d], { col: col || L.INKM(0.75), w: 8, edge: false, op: col ? undefined : 'source-over' }, t0 + 0.3, 0.05); return t0 + 0.36; }
function bigNum(L, cx, cy, text, size, t0, o = {}) { const t = L.TXT(text, cx, cy, size, { f: 'KB', align: 'center' }, t0, o.d ?? 0.4); if (o.hl) L.swash(cx - size * text.length * 0.26, cy + size * 0.18, cx + size * text.length * 0.26, t0 + 0.3, 0.25); return t; }
function chair(L, x, y, s, t0, dir = 1) { const b = [[x, y], [x, y - 90 * s], [x + 60 * s * dir, y - 90 * s]]; L.INK_(L.line(x - 20 * s * dir, y - 170 * s, x - 10 * s * dir, y - 90 * s), { w: 3.4, amp: 0.2, passes: 1 }, t0, 0.05); L.INK_(b, { w: 3.4, amp: 0.2, passes: 1 }, t0 + 0.04, 0.06); L.INK_(L.line(x + 60 * s * dir, y - 90 * s, x + 60 * s * dir, y), { w: 3.4, amp: 0.2, passes: 1 }, t0 + 0.08, 0.04); return t0 + 0.14; }


// ===== row 0: cold open (PAYOFF-FIRST, EXP-overthinkingpad-002 treatment #2) =====
def(LONG, 'hook1', blk(0, 1), { purpose: 'payoff first: the pounding heart before a speech, and the answer straight away ("they mostly can\'t")', shot: 'opens close on "you" at the podium from frame 0 with the heart already pounding; pull back right to the audience rows, faces calm, while "they mostly can\'t" is written; slow push on the calm faces', sfx: 'heartbeat thumps from frame 0 (soft); a pen scratch on "can\'t"', noAutoCam: true }, (S, L) => {
  const B = blk(0, 1), [x, y] = B, c = S.fit(B);
  S.cam(S.t0 - 0.01, x + 420, y + 420, 1.5, 0.01); S.cam(S.at('room') - 0.4, c.x, c.y, c.z * 1.02, 1.6, 'io');
  const ptop = y + 860 - 250 * 1.1;
  const P = L.person(x + 420, y + 860, 2.75, S.t0 - 1.4, { pose: 'hold', you: true, kind: 'worry', look: [1, 0], hair: 'tuft', k: 0.5, reach: [x + 300, ptop + 4], reach2: [x + 540, ptop + 4] });
  const pd = podium(L, x + 420, y + 860, 1.1, S.t0 - 0.7);
  pound(L, P, S.t0 - 0.4, { n: 4, bt: S.t0 - 0.3 });
  sweat(L, P, S.at('pounding') - 0.2); shake(L, x + 300, pd.top - 10, S.at('speak') - 0.2); shake(L, x + 540, pd.top - 10, S.at('speak'));
  [0, 1, 2, 3].forEach(i => { const H = L.person(x + 900 + i * 170, y + 860, 1.25, S.at('everyone') - 0.5 + i * 0.12, { pose: 'sit', kind: 'neutral', look: [-1, 0], hair: ['long', 'cap', 'bun', 'curly'][i], k: 0.35, dir: -1 }); });
  L.bubble(x + 820, y + 120, 600, 120, S.at('see') - 0.5, { text: 'they can all see it', size: 44, thought: true, tail: [P.head[0] + 40, P.head[1] - P.head[2] * 1.2], tint: 'rgba(150,150,150,0.18)' });
  L.TXT("they mostly can't.", x + 1120, y + 440, 64, { f: 'KB', align: 'center' }, S.at('mostly') - 0.3, 0.6); L.swash(x + 880, y + 470, x + 1360, S.at("can't") + 0.2);
});
def(LONG, 'hook2', blk(0, 2), { purpose: 'the promise: inside vs outside; three kinds of people all thought their feelings leaked; one fact before a speech helped', shot: 'pan right; a person split in two: the inside (storm, heart) vs the outside (a calm outline); three small icons (liar card, awful drink, podium) each get a leak arrow that stops short; an envelope with a star; push on the envelope', sfx: 'pen; three soft drips that stop; a bright pluck on "rated better"' }, (S, L) => {
  const [x, y] = blk(0, 2);
  cloud(L, x + 300, y + 230, 380, 220, S.at('nerves') - 0.4, { tint: L.GRY2, rain: true }); L.TXT('what you feel', x + 300, y + 245, 42, { f: 'KB', align: 'center' }, S.at('nerves') - 0.2, 0.4);
  const P = L.person(x + 300, y + 820, 1.9, S.t0 + 0.2, { pose: 'stand', kind: 'neutral', look: [0.6, 0], hair: 'tuft', you: true, k: 0.4 });
  L.TXT('what they see', x + 300, y + 880, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('feel') + 0.2, 0.4);
  [[secretCard, 'lying'], [null, 'hiding'], [null, 'speech']].forEach(([fn, w], i) => {
    const cx = x + 720 + i * 250, cy = y + 300, t = S.at(w) - 0.4;
    if (i === 0) secretCard(L, cx, cy, 1.1, t); else if (i === 1) glass(L, cx, cy + 50, 1.1, t, { bad: true }); else podium(L, cx, cy + 90, 0.5, t, { mic: false });
    L.inkArrow([[cx, cy + 90], [cx, cy + 190]], { w: 3, dash: [8, 8] }, t + 0.3, 0.2);
  });
  L.TXT('"it shows!"', x + 970, y + 560, 46, { f: 'KB', align: 'center' }, S.at('leaking') - 0.3, 0.4); L.TXT('mostly, it didn\'t', x + 970, y + 640, 46, { f: 'KB', align: 'center' }, S.at("weren't") - 0.3, 0.4);
  briefing(L, x + 1320, y + 380, 0.8, 'one fact', S.at('fact') - 0.5, { tint: 'rgba(255,205,40,0.25)' });
  judgeStars(L, x + 1180, y + 600, 4, S.at('better') - 0.5, 0.1, 22);
});
def(LONG, 'hook3', blk(0, 3), { purpose: 'the three questions this video answers', shot: 'pan right; a notepad with three questions written as they are asked; slow push', sfx: 'pen; three ticks' }, (S, L) => {
  const [x, y] = blk(0, 3);
  notepad(L, x + 260, y + 120, 1080, 620, S.t0, ['why does it feel so obvious?', 'when does it cost you?', 'how can you use it?'], { size: 54, lh: 170, it: [S.at('obvious') - 0.8, S.at('cost') - 0.6, S.at('use') - 0.5] });
  shake(L, x + 1260, y + 640, S.at('shaking') - 0.2);
});
def(LONG, 'sting', blk(0, 4, 1300, 600), { purpose: 'channel sting (≤ 2 s, after the hook)', shot: 'whip right across empty dots to the banner', sfx: 'paper whoosh + one kalimba note', ease: 'q', move: 0.6 }, (S, L) => {
  const [x, y] = blk(0, 4, 1300, 600);
  L.ribbon(x + 650, y + 280, 860, 120, 'THE OVERTHINKING PAD', 64, S.t0 + 0.2, { d: 0.35, td: 0.9 });
  L.MST(L.bez([x + 520, y + 420], [x + 600, y + 520], [x + 740, y + 380], [x + 800, y + 470]), { w: 4, col: L.INK, amp: 1 }, S.t0 + 1.2, 0.4);
});

// ===== chapter 1: the liar's game =====
chapter(LONG, 'ch1', 1, 1, "THE LIAR'S GAME");
def(LONG, 'c1a', blk(1, 1), { purpose: 'who, when: Gilovich, Savitsky, Medvec, Cornell, 1998; a simple party game', shot: 'pan right from the banner; the year tag, three researcher heads, a game box with dice; push on the box', sfx: 'pen; a dice rattle on "game"' }, (S, L) => {
  const [x, y] = blk(1, 1);
  tag(L, x + 260, y + 120, '1998', 72, S.at('nineteen') - 0.4, { tint: L.YEL });
  tag(L, x + 600, y + 120, 'Cornell', 52, S.at('cornell') - 0.4);
  ['Gilovich', 'Savitsky', 'Medvec'].forEach((n, i) => { L.head(x + 240 + i * 260, y + 380, 62, S.at(n.toLowerCase()) - 0.5, { kind: i === 1 ? 'grin' : 'think', look: [0.4, 0], hair: ['tuft', 'cap', 'long'][i], k: 0.4 }); L.TXT(n, x + 240 + i * 260, y + 510, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at(n.toLowerCase()) - 0.2, 0.4); });
  box(L, x + 1000, y + 300, 460, 320, S.at('party') - 0.5); L.TXT('PARTY GAME', x + 1230, y + 400, 50, { f: 'KB', align: 'center' }, S.at('party') - 0.2, 0.4);
  [0, 1].forEach(i => { const d = L.rrect(x + 1110 + i * 140, y + 470, 80, 80, 12); L.FILL(d, S.at('game') - 0.1 + i * 0.1); L.INK_(d, { closed: true, w: 3, amp: 0.2, passes: 1 }, S.at('game') - 0.1 + i * 0.1, 0.06); for (let k = 0; k < 3 + i; k++) dot(L, x + 1130 + i * 140 + (k % 2) * 40, y + 490 + Math.floor(k / 2) * 30 + (k === 4 ? 0 : 0), 6, S.at('game') + 0.05 + k * 0.03); });
  function box(L, bx, by, w, h, t) { L.box(bx, by, w, h, t, 0.3, { r: 16, tint: 'rgba(255,205,40,0.2)' }); }
});
def(LONG, 'c1b', blk(1, 2), { purpose: 'the set-up: a circle of students, each reads a statement; one player secretly lies', shot: 'pan right; the circle drawn, a speech bubble "I have met David Letterman" from one player; a face-down LIE card slides to one head; push on the card', sfx: 'pen; a card slide on "secretly"' }, (S, L) => {
  const [x, y] = blk(1, 2);
  const H = circle(L, x + 560, y + 470, 5, 330, S.t0 + 0.2, { kinds: ['neutral', 'neutral', 'smile', 'neutral', 'neutral'] });
  L.bubble(x + 980, y + 120, 560, 120, S.at('letterman') - 1.0, { text: '"I have met David Letterman"', size: 34, tail: [H[1][0] + 30, H[1][1] - 40] });
  secretCard(L, H[2][0] + 90, H[2][1] - 20, 1.0, S.at('secretly') - 0.2);
  L.TXT('one player lies', x + 1260, y + 600, 50, { f: 'KB', align: 'center' }, S.at('lie') - 0.3, 0.4);
  L.inkArrow([[x + 1150, y + 610], [H[2][0] + 150, H[2][1] - 10]], { w: 3 }, S.at('lie') + 0.1, 0.3);
});
def(LONG, 'c1c', blk(1, 3), { purpose: 'the two guesses (liar: how many will catch me? others: who is it?) and the odds told in advance: 1 in 4 by luck', shot: 'pan right; the liar with a sweaty "how many?" bubble, four others pointing; a big "1 in 4" card with a dice icon; push on the card', sfx: 'pen; four little pointing taps; a dice rattle on "luck"' }, (S, L) => {
  const [x, y] = blk(1, 3);
  const P = L.person(x + 260, y + 800, 1.8, S.at('liar') - 0.6, { pose: 'stand', kind: 'worry', look: [1, -0.2], hair: 'cap', k: 0.4 });
  sweat(L, P, S.at('through') - 0.2);
  L.bubble(x + 80, y + 120, 420, 110, S.at('guessed') - 0.3, { text: 'how many know?', size: 40, thought: true, tail: [P.head[0], P.head[1] - P.head[2] * 1.2] });
  [0, 1, 2, 3].forEach(i => { const Q = L.person(x + 560 + i * 140, y + 800, 1.1, S.at('others') - 0.4 + i * 0.1, { pose: 'point', kind: 'think', look: [-1, 0], hair: ['long', 'tuft', 'bun', 'curly'][i], k: 0.3, dir: -1 }); });
  L.TXT('who lied?', x + 770, y + 520, 44, { f: 'KB', align: 'center' }, S.at('who') - 0.2, 0.3);
  card(L, x + 1120, y + 220, 380, 300, S.at('odds') - 0.4, { lines: [['by luck', 40, 'PH'], ['1 in 4', 90]], tint: 'rgba(255,205,40,0.25)' });
  L.TXT('(told before they started)', x + 1310, y + 600, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('started') - 0.2, 0.4);
});
def(LONG, 'c1d', blk(1, 4), { purpose: 'the result: liars expected ~half to catch them (48.8%); ~a quarter did (25.6%) = chance; repeated with new groups', shot: 'pan right; two bars grow: "they expected" to half, "actually" to a quarter, landing on the dashed chance line; small repeat marks ×3; push on the gap', sfx: 'a rising pluck per bar; a soft thud as the second bar stops at the line; three ticks on "kept coming back"' }, (S, L) => {
  const [x, y] = blk(1, 4);
  guessBars(L, x + 220, y + 760, 700, 640, 0.488, 0.256, 0.25, S.at('liars') - 0.4, { tE: S.at('half') - 0.6, tA: S.at('quarter') - 0.5, tC: S.at('guessing') - 0.4, t1: '49%', t2: '26%' });
  L.TXT('Study 1, 1998', x + 570, y + 70, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('liars') - 0.2, 0.4);
  [0, 1, 2].forEach(i => { card(L, x + 1250, y + 160 + i * 190, 280, 150, S.at('again') - 0.3 + i * 0.35, { lines: [[`game ${i + 1}`, 34, 'PH'], ['gap again', 40]] }); });
});
def(LONG, 'c1d2', blk(1, 5), { purpose: 'the telling detail: when the same players told the truth, they expected far fewer to point at them (34% vs 49%) → it is the lie, the feeling, that seems to show', shot: 'pan right; the same player twice: honest (calm, few arrows) vs lying (heart pounding, many arrows); push on the pounding heart', sfx: 'pen; a single heartbeat on "feeling"' }, (S, L) => {
  const [x, y] = blk(1, 5);
  const A = L.person(x + 340, y + 820, 1.9, S.t0 + 0.2, { pose: 'stand', kind: 'smile', look: [0.5, 0], hair: 'cap', k: 0.4 });
  L.TXT('telling the truth', x + 340, y + 160, 46, { f: 'KB', align: 'center' }, S.at('truth') - 0.3, 0.4); L.TXT('"34% will pick me"', x + 340, y + 240, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('fewer') - 0.3, 0.4);
  [0, 1].forEach(i => L.inkArrow([[x + 120 + i * 440, y + 340], [x + 260 + i * 150, y + 440]], { w: 2.4, dash: [8, 8] }, S.at('point') - 0.2 + i * 0.1, 0.2));
  const B = L.person(x + 1160, y + 820, 1.9, S.t0 + 0.4, { pose: 'stand', kind: 'worry', look: [-0.5, 0], hair: 'cap', k: 0.4 });
  L.TXT('telling the lie', x + 1160, y + 160, 46, { f: 'KB', align: 'center' }, S.at('lie') - 0.3, 0.4); L.TXT('"49% will pick me"', x + 1160, y + 240, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('lie') + 0.3, 0.4);
  [0, 1, 2, 3].forEach(i => L.inkArrow([[x + 860 + i * 200, y + 330], [x + 1080 + i * 50, y + 450]], { w: 2.8 }, S.at('feeling') - 0.3 + i * 0.08, 0.15));
  pound(L, B, S.at('feeling') - 0.2, { n: 3 });
  L.TXT('the feeling seems to show', x + 760, y + 880, 44, { f: 'KB', align: 'center' }, S.at('showing') - 0.4, 0.5);
});
def(LONG, 'c1e', blk(1, 6), { purpose: 'the taste test: a row of drinks on camera, most fine, a few awful; keep a straight face', shot: 'pan right; a camera on a tripod faces a taster; a row of glasses, the awful ones grey with stink lines; the taster sips with a straight face; push on the face', sfx: 'camera beep; a sip; a tiny gulp' }, (S, L) => {
  const [x, y] = blk(1, 6);
  camera(L, x + 1340, y + 380, 1.2, S.t0 + 0.3, -1);
  for (let i = 0; i < 8; i++) glass(L, x + 140 + i * 110, y + 860, 0.9, S.at('row') - 0.3 + i * 0.06, { bad: i === 2 || i === 6 });
  L.TXT('mostly fine', x + 520, y + 640, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('fine') - 0.2, 0.4); L.TXT('a few: awful', x + 520, y + 700, 44, { f: 'KB', align: 'center' }, S.at('awful') - 0.2, 0.4);
  const P = L.person(x + 820, y + 600, 1.6, S.t0 + 0.1, { pose: 'hold', kind: 'neutral', look: [1, 0], hair: 'bun', k: 0.4 });
  glass(L, P.hand[1][0] + 10, P.hand[1][1] + 30, 0.8, S.at('job') - 0.4, { bad: true });
  L.react(P, S.at('awful') + 0.2, { kind: 'bored', look: [1, 0] });
  L.TXT('straight face', x + 820, y + 150, 50, { f: 'KB', align: 'center' }, S.at('straight') - 0.3, 0.4);
});
def(LONG, 'c1f', blk(1, 7), { purpose: 'result: tasters expected ~half of watchers to spot the awful drinks (4.9 of 10); ~a third did (3.6), chance was 3.3', shot: 'pan right; ten little watcher heads; first half highlighted as the guess, then only a third highlighted; dashed chance line; push on the gap', sfx: 'pluck per head; soft thud' }, (S, L) => {
  const [x, y] = blk(1, 7);
  guessBars(L, x + 220, y + 760, 700, 640, 0.491, 0.356, 0.333, S.at('tasters') - 0.4, { tE: S.at('half') - 0.6, tA: S.at('third') - 0.5, tC: S.at('chance') - 0.4, t1: '4.9 / 10', t2: '3.6 / 10' });
  crowd(L, x + 1150, y + 250, 10, 5, 70, S.t0 + 0.2, 0.05);
  L.TXT('10 watchers per tape', x + 1290, y + 450, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('tape') - 0.2, 0.4);
});
def(LONG, 'c1g', blk(1, 8), { purpose: 'the name: the illusion of transparency; we feel like a window, others see a wall', shot: 'pan right; the term lettered big; a window (storm visible inside) beside a brick wall; push on the wall', sfx: 'pen; a glassy ting on "window"; a dull knock on "wall"' }, (S, L) => {
  const [x, y] = blk(1, 8);
  windowPane(L, x + 260, y + 380, 380, 380, S.t0 + 0.2); L.TXT('THE ILLUSION OF', x + 800, y + 130, 80, { f: 'KB', align: 'center' }, S.at('illusion') - 0.4, 0.5); L.TXT('TRANSPARENCY', x + 800, y + 240, 96, { f: 'KB', align: 'center' }, S.at('transparency') - 0.3, 0.5); L.swash(x + 470, y + 270, x + 1130, S.at('transparency') + 0.4);
  cloud(L, x + 450, y + 540, 220, 130, S.at('window') - 0.2, { tint: L.GRY2, rain: true });
  L.TXT('how you feel', x + 450, y + 830, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('feel') - 0.2, 0.4);
  wall(L, x + 960, y + 380, 380, 380, S.at('wall') - 0.6); L.TXT('what they see', x + 1150, y + 830, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('wall') - 0.2, 0.4);
});
def(LONG, 'c1h', blk(1, 9, 1300, 800), { purpose: 'bridge: if faces give so little away, why does it feel so obvious?', shot: 'pan right; a face in a mirror, a big question mark; hold', sfx: 'a rising pluck' }, (S, L) => {
  const [x, y] = blk(1, 9, 1300, 800);
  L.mirror(x + 450, y + 400, 360, 480, S.at('faces') - 0.5);
  L.head(x + 450, y + 380, 90, S.at('faces') - 0.2, { kind: 'neutral', look: [0, 0], hair: 'tuft', you: true, k: 0.4 });
  L.qmark(x + 950, y + 520, 300, S.at('obvious') - 0.4);
});

// ===== chapter 2: why it feels obvious =====
chapter(LONG, 'ch2', 2, 2, 'WHY IT FEELS OBVIOUS');
def(LONG, 'c2a', blk(2, 1), { purpose: 'what you can access when nervous: racing heart, heat in the face, the inner voice "they know"', shot: 'pan right; a big "you" close; three labels pop with leader lines: heart, warm face (blush hatching), a whisper bubble "they know"; push on the bubble', sfx: 'heartbeat; a warm swell; a whisper hiss' }, (S, L) => {
  const [x, y] = blk(2, 1);
  const P = L.person(x + 560, y + 900, 3.2, S.t0, { pose: 'stand', you: true, kind: 'worry', look: [0.4, -0.2], hair: 'tuft', k: 0.5 });
  pound(L, P, S.at('heart') - 0.4, { n: 3 });
  const [hx, hy, r] = P.head; for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) L.INK_(L.line(hx + sd * r * 0.6 - 10 + i * 8, hy + r * 0.25, hx + sd * r * 0.6 + i * 8, hy + r * 0.1), { w: 2.4, amp: 0.1, passes: 1, col: L.YELD }, S.at('heat') - 0.2 + i * 0.03, 0.03);
  L.TXT('racing heart', x + 1080, y + 600, 50, { f: 'KB' }, S.at('racing') - 0.3, 0.4); L.inkArrow([[x + 1070, y + 590], [x + 640, y + 560]], { w: 3 }, S.at('racing'), 0.2);
  L.TXT('hot face', x + 1080, y + 330, 50, { f: 'KB' }, S.at('face') - 0.3, 0.4); L.inkArrow([[x + 1070, y + 320], [hx + r * 0.9, hy + r * 0.3]], { w: 3 }, S.at('face'), 0.2);
  L.bubble(x + 1000, y + 80, 420, 110, S.at('they') - 0.4, { text: '"they know."', size: 46, tint: 'rgba(150,150,150,0.18)', tail: [hx + r * 0.9, hy - r * 0.6] });
});
def(LONG, 'c2b', blk(2, 2), { purpose: 'what the audience gets: a face, a voice, a pause; the storm stays inside; only a little weather reaches out', shot: 'pan right; the audience view: just the calm outline of "you" with three small labels; then a cross-section: a big storm inside a body outline, only one drop escaping through the skin line; push on the drop', sfx: 'pen; a rumble inside; one small drip' }, (S, L) => {
  const [x, y] = blk(2, 2);
  const P = L.person(x + 300, y + 850, 2.2, S.t0 + 0.2, { pose: 'stand', kind: 'neutral', look: [0.3, 0], hair: 'tuft', k: 0.4 });
  [['a face', 'face'], ['a voice', 'voice'], ['a pause', 'pause']].forEach(([t, w], i) => tag(L, x + 640, y + 260 + i * 120, t, 40, S.at(w) - 0.3));
  const body = L.ell(x + 1180, y + 470, 260, 330, 0, L.TAU, 60); L.FILL(body, S.at('storm') - 0.6); L.INK_(body, { closed: true, w: 4, amp: 0.6 }, S.at('storm') - 0.6, 0.2);
  cloud(L, x + 1180, y + 420, 320, 200, S.at('storm') - 0.3, { tint: L.GRYD, rain: true });
  L.TXT('inside', x + 1180, y + 640, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('inside') - 0.2, 0.3);
  drip(L, x + 1440, y + 520, y + 640, S.at('weather') - 0.3); L.TXT('a little weather', x + 1300, y + 860, 40, { f: 'KB', align: 'center' }, S.at('weather') - 0.1, 0.4);
  L.TXT('never gets past your skin', x + 1180, y + 120, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('skin') - 0.4, 0.5);
});
def(LONG, 'c2c', blk(2, 3), { purpose: 'the explanation: anchoring and insufficient adjustment; start from how you feel, adjust, not enough; stronger feeling = stronger anchor', shot: 'pan right; an anchor labelled "how I feel" on a seabed; a rope up to a boat "how I look"; the boat drifts toward "how they see me" but the rope stops it short; push on the gap', sfx: 'a heavy chain clank; a creak as the rope pulls tight' }, (S, L) => {
  const [x, y] = blk(2, 3);
  L.anchor(x + 420, y + 720, 1.6, S.t0 + 0.2);
  L.TXT('how I feel', x + 440, y + 860, 44, { f: 'KB', align: 'center' }, S.at('feel') - 0.3, 0.4);
  L.INK_(L.quad([x + 420, y + 620], [x + 460, y + 400], [x + 640, y + 260]), { w: 3.4, amp: 0.4, passes: 1 }, S.at('guess') - 0.2, 0.3);
  L.TXT('my guess: how I look', x + 760, y + 200, 42, { f: 'KB', align: 'center' }, S.at('look') - 0.3, 0.4); L.MST(L.bez([x + 560, y + 270], [x + 640, y + 300], [x + 760, y + 300], [x + 860, y + 270]), { w: 6, col: L.INK }, S.at('look') - 0.1, 0.3);
  L.TXT('how they really see you', x + 1280, y + 200, 42, { f: 'KB', align: 'center' }, S.at('adjust') - 0.3, 0.4); L.INK_(L.line(x + 1280, y + 230, x + 1280, y + 760), { w: 2.4, amp: 0.3, passes: 1, dash: [12, 10] }, S.at('adjust'), 0.3);
  L.inkArrow([[x + 900, y + 300], [x + 1100, y + 300]], { w: 3 }, S.at('adjust', 2) - 0.2, 0.3);
  L.TXT('not enough', x + 1060, y + 400, 50, { f: 'KB', align: 'center' }, S.at('enough') - 0.3, 0.3); L.swash(x + 920, y + 420, x + 1200, S.at('enough'));
  L.TXT('stronger feeling = heavier anchor', x + 860, y + 620, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('stronger') - 0.3, 0.6);
});
def(LONG, 'c2c2', blk(2, 4), { purpose: 'callback to our spotlight effect episode: noticing you (the shirt) vs reading inside you (the storm)', shot: 'pan right; left card: a spotlight on "you" in a printed shirt ("spotlight effect: what they notice"); right card: a window into a head with a storm ("transparency: what they can read"); push on the right card', sfx: 'a lamp click; a glassy ting' }, (S, L) => {
  const [x, y] = blk(2, 4);
  L.box(x + 80, y + 120, 680, 660, S.t0 + 0.2, 0.3, { r: 20 });
  L.spotlight(x + 420, y + 200, x + 420, y + 640, 300, S.at('spotlight') - 0.3);
  const P = L.person(x + 420, y + 640, 1.6, S.at('notice') - 0.5, { pose: 'stand', kind: 'worry', look: [0, -0.3], hair: 'tuft', you: true, k: 0.4 });
  L.shirtPrint(x + 420, y + 560, 1.6, S.at('shirt') - 0.2, 'face');
  L.TXT('spotlight effect', x + 420, y + 720, 44, { f: 'KB', align: 'center' }, S.at('spotlight', 2) - 0.3, 0.4);
  L.box(x + 840, y + 120, 680, 660, S.at('transparency') - 0.6, 0.3, { r: 20, tint: 'rgba(255,205,40,0.18)' });
  L.head(x + 1180, y + 420, 170, S.at('transparency') - 0.4, { kind: 'neutral', look: [0, 0], hair: 'tuft', k: 0.4 });
  windowPane(L, x + 1100, y + 230, 160, 120, S.at('read') - 0.4); cloud(L, x + 1180, y + 290, 90, 50, S.at('read') - 0.2, { tint: L.GRYD });
  L.TXT('illusion of transparency', x + 1180, y + 720, 42, { f: 'KB', align: 'center' }, S.at('transparency') - 0.1, 0.5);
});
def(LONG, 'c2d', blk(2, 5), { purpose: 'a close cousin: Elizabeth Newton, Stanford, 1990: tap the rhythm of a well-known song (Happy Birthday)', shot: 'pan right; year tag; the tapper at a table, knuckles knocking, music notes in a thought bubble; push on the knuckles', sfx: 'three knocks on the table, in rhythm' }, (S, L) => {
  const [x, y] = blk(2, 5);
  tag(L, x + 240, y + 110, '1990', 72, S.at('nineteen') - 0.4, { tint: L.YEL }); tableTop(L, x + 300, y + 680, 900, S.t0 + 0.2); tag(L, x + 580, y + 110, 'Stanford', 50, S.at('stanford') - 0.4);
  L.TXT('Elizabeth Newton', x + 400, y + 240, 46, { f: 'KB', align: 'center' }, S.at('newton') - 0.4, 0.4);
  tableTop(L, x + 300, y + 680, 900, S.at('tap') - 0.6);
  const P = L.person(x + 520, y + 860, 2.0, S.at('tap') - 0.8, { pose: 'hold', kind: 'smile', look: [1, 0.3], hair: 'long', k: 0.4, reach2: [x + 720, y + 660] });
  knock(L, x + 740, y + 680, 1.1, S.at('rhythm') - 0.3, { kt: [S.at('rhythm'), S.at('song') - 0.1, S.at('table') - 0.1] });
  L.bubble(x + 860, y + 300, 520, 200, S.at('birthday') - 1.0, { thought: true, tail: [P.head[0] + 50, P.head[1] - 40] });
  [0, 1, 2, 3].forEach(i => note(L, x + 960 + i * 100, y + 440 - (i % 2) * 40, 1.1, S.at('happy') - 0.3 + i * 0.1));
  L.TXT('"Happy Birthday"', x + 1120, y + 560, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('birthday') - 0.2, 0.4);
});
def(LONG, 'c2e', blk(2, 6), { purpose: 'result: tappers predicted listeners would name ~half; out of 120 songs, listeners named 3 (2.5%)', shot: 'pan right; a 12×10 grid of song dots fills in; tappers\' guess highlights half; then only 3 dots go yellow; push on the 3', sfx: 'a quick riffle of plucks; three bright notes' }, (S, L) => {
  const [x, y] = blk(2, 6);
  for (let i = 0; i < 120; i++) { const cx = x + 160 + (i % 15) * 56, cy = y + 230 + Math.floor(i / 15) * 56; const c = L.ell(cx, cy, 14, 14, 0, L.TAU, 12); L.INK_(c, { closed: true, w: 1.8, amp: 0.1, passes: 1 }, S.t0 + 0.2 + i * 0.008, 0.02); if (i % 15 < 7.5) L.MRK([c], { col: L.GRY, w: 8, edge: false }, S.at('half') - 0.2 + i * 0.002, 0.02); }
  [17, 64, 101].forEach((i, k) => { const cx = x + 160 + (i % 15) * 56, cy = y + 230 + Math.floor(i / 15) * 56; const c = L.ell(cx, cy, 16, 16, 0, L.TAU, 14); L.MRK([c], { col: L.YELD, w: 10, edge: false }, S.at('three') - 0.2 + k * 0.15, 0.06); L.loop(cx, cy, 30, 30, S.at('three') + k * 0.15, 0.2); });
  L.TXT('guess: about half', x + 1300, y + 300, 44, { f: 'KB', align: 'center' }, S.at('half') - 0.3, 0.4);
  L.TXT('120 songs', x + 1300, y + 450, 44, { f: 'PH', align: 'center', col: L.INK2 }, S.at('hundred') - 0.2, 0.4);
  bigNum(L, x + 1300, y + 680, '3', 200, S.at('three') - 0.3, { hl: true });
});
def(LONG, 'c2f', blk(2, 7), { purpose: 'the gap: the tapper hears the melody; the listener hears knock, knock, knock; you hear your melody, others hear tapping', shot: 'pan right; tapper (notes in the head) and listener (just knock marks and a "?") face each other across the table; push on the listener\'s "?"', sfx: 'knock, knock, knock (on the words); a soft confused pluck' }, (S, L) => {
  const [x, y] = blk(2, 7);
  tableTop(L, x + 500, y + 700, 600, S.t0);
  const A = L.person(x + 360, y + 880, 2.0, S.t0 + 0.1, { pose: 'hold', kind: 'grin', look: [1, 0], hair: 'long', k: 0.4, reach2: [x + 560, y + 680] });
  L.bubble(x + 160, y + 160, 420, 180, S.at('melody') - 0.6, { thought: true, tail: [A.head[0], A.head[1] - 80] }); [0, 1, 2].forEach(i => note(L, x + 270 + i * 100, y + 300 - (i % 2) * 30, 1.0, S.at('melody') - 0.3 + i * 0.1));
  const B = L.person(x + 1240, y + 880, 2.0, S.t0 + 0.2, { pose: 'stand', kind: 'think', look: [-1, 0], hair: 'cap', k: 0.4, dir: -1 });
  knock(L, x + 580, y + 700, 1.0, S.at('knock') - 0.2, { kt: [S.at('knock'), S.at('knock', 2), S.at('knock', 3)] });
  [0, 1, 2].forEach(i => L.TXT('knock', x + 1100 + i * 90, y + 280 + i * 70, 40, { f: 'KB', align: 'center' }, S.at('knock', i + 1), 0.2));
  L.qmark(x + 1420, y + 560, 140, S.at('gap') - 0.2);
  L.TXT('your melody  vs  their tapping', x + 800, y + 120, 46, { f: 'KB', align: 'center' }, S.at('tapping') - 0.6, 0.6);
});
def(LONG, 'c2g', blk(2, 8, 1300, 800), { purpose: 'bridge: sounds like good news, but the same gap has a downside', shot: 'pan right; a thumbs-up card flips to show a crack; hold', sfx: 'a light pluck; a small crack' }, (S, L) => {
  const [x, y] = blk(2, 8, 1300, 800);
  card(L, x + 160, y + 160, 440, 420, S.t0 + 0.2, { lines: [['good news', 54]], tint: 'rgba(255,205,40,0.25)' });
  card(L, x + 700, y + 160, 440, 420, S.at('downside') - 0.6, { lines: [['the downside', 54]] });
  L.INK_([[x + 860, y + 160], [x + 900, y + 300], [x + 860, y + 380], [x + 920, y + 580]], { w: 3, amp: 0.3, passes: 1 }, S.at('downside') - 0.1, 0.2);
});

// ===== chapter 3: when it backfires =====
chapter(LONG, 'ch3', 3, 3, 'WHEN IT BACKFIRES');
def(LONG, 'c3a', blk(3, 1), { purpose: 'the staged crisis (1998 study 3a): groups solving anagrams, a confederate keeps breaking the rules, threatening to ruin the study; context: the 1960s bystander studies', shot: 'pan right; a "1960s: bystander studies" tag fades in; a chalkboard with anagrams, four students facing it; the rule-breaker (grey shirt) scribbles on the board; push on the rule-breaker', sfx: 'chalk tapping; a sharp scribble on "breaking the rules"' }, (S, L) => {
  const [x, y] = blk(3, 1);
  tag(L, x + 300, y + 90, 'late 1960s: bystander studies', 38, S.at('sixties') - 0.6); L.TXT('why are groups slow to help?', x + 1250, y + 90, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('help') - 0.4, 0.5);
  chalkboard(L, x + 520, y + 170, 640, 300, S.t0 + 0.2, ['TPALEN = ?', 'RGNEAO = ?']);
  [0, 1, 2, 3].forEach(i => L.person(x + 240 + i * 200, y + 870, 1.3, S.t0 + 0.6 + i * 0.15, { pose: 'sit', kind: 'neutral', look: [0.3, -0.6], hair: ['tuft', 'long', 'bun', 'curly'][i], k: 0.35 }));
  const R = L.person(x + 1300, y + 870, 1.6, S.at('person') - 0.5, { pose: 'point', kind: 'grin', look: [-1, -0.4], hair: 'messy', k: 0.4, dir: -1, shirt: 'stain' });
  L.MST(L.bez([x + 1000, y + 300], [x + 1080, y + 220], [x + 1120, y + 420], [x + 1150, y + 330]), { w: 5, col: L.INK, amp: 1.5 }, S.at('breaking') - 0.2, 0.3);
  L.TXT('breaks the rules', x + 1300, y + 560, 40, { f: 'KB', align: 'center' }, S.at('rules') - 0.3, 0.4);
  L.TXT('(secretly part of the study)', x + 1300, y + 620, 32, { f: 'PH', align: 'center', col: L.INK2 }, S.at('secretly') - 0.2, 0.4);
});
def(LONG, 'c3b', blk(3, 2), { purpose: 'the three ratings: how concerned I felt / I looked / each other person looked', shot: 'pan right; a questionnaire with three 1–7 scales filled in as named; push on the third scale', sfx: 'pen; three ticks' }, (S, L) => {
  const [x, y] = blk(3, 2);
  const p = [[x + 300, y + 80], [x + 1300, y + 80], [x + 1300, y + 820], [x + 300, y + 820]]; L.FILL(p, S.t0); L.dropShadow(p, 8, 9, S.t0 + 0.1, 0.05); L.INK_(p, { closed: true, w: 3, amp: 0.3 }, S.t0, 0.14);
  [['how worried did I feel?', 'felt', 6], ['how worried did I look?', 'looked', 5], ['how worried did they look?', 'everyone', 2]].forEach(([q, w, v], i) => {
    const yy = y + 220 + i * 210, t = S.at(w) - 0.6;
    L.TXT(q, x + 360, yy, 46, { f: 'PH' }, t, 0.5);
    L.INK_(L.line(x + 380, yy + 70, x + 1220, yy + 70), { w: 2.4, amp: 0.2, passes: 1 }, t + 0.3, 0.1);
    for (let k = 0; k < 7; k++) L.TXT(String(k + 1), x + 400 + k * 135, yy + 120, 30, { f: 'PH', align: 'center', col: L.INK2 }, t + 0.35, 0.1);
    const c = L.ell(x + 400 + (v - 1) * 135, yy + 70, 24, 24, 0, L.TAU, 16); L.MRK([c], { col: i === 2 ? L.GRYD : L.YELD, w: 10, edge: false }, t + 0.5, 0.06);
  });
});
def(LONG, 'c3c', blk(3, 3), { purpose: 'result: each thought their concern showed more than others rated; everyone else looked calm', shot: 'pan right; four students side by side, each with a big grey worry cloud inside a thought bubble but a calm face outside; little "they look fine" labels over the neighbours; push on the row', sfx: 'four soft rumbles; a calm pluck' }, (S, L) => {
  const [x, y] = blk(3, 3);
  [0, 1, 2, 3].forEach(i => {
    const cx = x + 230 + i * 380, t = S.at('person') - 0.4 + i * 0.15;
    const P = L.person(cx, y + 860, 1.6, S.t0 + 0.2 + i * 0.15, { pose: 'sit', kind: 'neutral', look: [i < 2 ? 1 : -1, 0], hair: ['tuft', 'long', 'bun', 'curly'][i], k: 0.35, you: i === 1 });
    cloud(L, cx, y + 330, 220, 130, S.at('showing') - 0.4 + i * 0.1, { tint: L.GRYD });
    L.TXT('worried!', cx, y + 340, 34, { f: 'KB', align: 'center' }, S.at('showing') - 0.2 + i * 0.1, 0.3);
  });
  L.TXT('...and everyone else looks calm', x + 800, y + 140, 50, { f: 'KB', align: 'center' }, S.at('calm') - 0.6, 0.6);
});
def(LONG, 'c3d', blk(3, 4), { purpose: 'how a room freezes: I\'m worried, they look relaxed, so maybe it\'s nothing; everyone thinks it → one reason groups are slow to act (one among several)', shot: 'pan right; a loop diagram: "I\'m worried" → "they look relaxed" → "maybe it\'s fine" → back; the same loop multiplied over four heads; a "one reason, not the whole story" label; push on the label', sfx: 'pen; a slow looping whoosh' }, (S, L) => {
  const [x, y] = blk(3, 4);
  const pts = [[x + 300, y + 200, "I'm worried", 'worried'], [x + 820, y + 200, 'they look relaxed', 'relaxed'], [x + 560, y + 520, "maybe it's fine", 'problem']];
  crowd(L, x + 1100, y + 180, 4, 2, 120, S.t0 + 0.2, 0.1); pts.forEach(([px, py, t, w]) => tag(L, px, py, t, 42, S.at(w) - 0.4));
  L.inkArrow([[x + 460, y + 200], [x + 640, y + 200]], { w: 3 }, S.at('relaxed') - 0.2, 0.2);
  L.inkArrow([[x + 820, y + 250], [x + 660, y + 470]], { w: 3 }, S.at('problem') - 0.2, 0.2);
  L.inkArrow([[x + 440, y + 480], [x + 300, y + 250]], { w: 3 }, S.at('same') - 0.2, 0.2);
  [0, 1, 2, 3].forEach(i => L.loop(x + 1100 + (i % 2) * 120, y + 180 + Math.floor(i / 2) * 120, 50, 50, S.at('thinking') - 0.2 + i * 0.1, 0.2, { col: L.GRYD, w: 3 }));
  L.TXT('slow to act in an emergency', x + 800, y + 720, 50, { f: 'KB', align: 'center' }, S.at('emergency') - 0.5, 0.5);
  L.TXT('one reason among several', x + 800, y + 820, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('several') - 0.4, 0.5);
});
def(LONG, 'c3e', blk(3, 5), { purpose: 'romance: 2003 Canadian studies, fear of rejection → people think their small hints come across loud; to the other person they barely register (signal amplification bias)', shot: 'pan right; year tag; "you" with a huge heart in a thought bubble says a tiny "hi :)"; the other person hears only a faint dot; push on the tiny bubble', sfx: 'a big heartbeat; then a tiny squeak' }, (S, L) => {
  const [x, y] = blk(3, 5);
  tag(L, x + 260, y + 100, '2003', 72, S.at('thousand') - 0.4, { tint: L.YEL });
  const A = L.person(x + 420, y + 860, 2.0, S.t0 + 0.2, { pose: 'stand', kind: 'smile', look: [1, 0], hair: 'tuft', you: true, k: 0.4 });
  L.bubble(x + 160, y + 220, 520, 260, S.at('rejection') - 0.4, { thought: true, tail: [A.head[0], A.head[1] - 80] });
  heart(L, x + 420, y + 380, S.at('hints') - 0.4, 12); L.TXT('loud and clear!', x + 420, y + 450, 38, { f: 'KB', align: 'center' }, S.at('loud') - 0.3, 0.4);
  L.bubble(x + 640, y + 520, 110, 60, S.at('hints') - 0.1, { text: 'hi :)', size: 24, tail: [A.head[0] + 50, A.head[1] + 10] });
  const B = L.person(x + 1200, y + 860, 2.0, S.at('person') - 0.5, { pose: 'stand', kind: 'neutral', look: [-1, 0], hair: 'long', k: 0.4, dir: -1 });
  L.bubble(x + 1080, y + 300, 240, 110, S.at('registered') - 0.5, { text: '...?', size: 40, thought: true, tail: [B.head[0], B.head[1] - 80] });
  L.TXT('signal amplification bias', x + 800, y + 140, 46, { f: 'KB', align: 'center' }, S.at('barely') - 0.6, 0.6);
});
def(LONG, 'c3f', blk(3, 6), { purpose: 'negotiators: hiding goals, they thought the goals leaked out more than they did; experienced negotiators signalling preferences overestimated how well they were picked up', shot: 'pan right; a table with two negotiators, cards held close; a dashed "leak" arrow from one card that stops halfway; then a flag waved that the other side barely sees; push on the half arrow', sfx: 'card shuffle; a faint whistle that fades' }, (S, L) => {
  const [x, y] = blk(3, 6);
  tableTop(L, x + 400, y + 640, 800, S.t0 + 0.2);
  const A = L.person(x + 300, y + 860, 2.0, S.at('negotiators') - 0.5, { pose: 'hold', kind: 'think', look: [1, 0], hair: 'cap', k: 0.4 });
  const B = L.person(x + 1300, y + 860, 2.0, S.at('negotiators') - 0.4, { pose: 'hold', kind: 'neutral', look: [-1, 0], hair: 'bun', k: 0.4, dir: -1 });
  secretCard(L, A.hand[1][0] + 30, A.hand[1][1] - 20, 1.0, S.at('hide') - 0.3, 'GOAL');
  L.inkArrow([[x + 450, y + 470], [x + 700, y + 420]], { w: 3, dash: [10, 10] }, S.at('leaked') - 0.3, 0.3); L.cross(x + 760, y + 420, 1.4, S.at('actually') - 0.1);
  L.TXT('"they can tell what I want"', x + 800, y + 160, 44, { f: 'KB', align: 'center' }, S.at('goals') - 0.4, 0.5);
  L.TXT('even experienced negotiators', x + 800, y + 300, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('experienced') - 0.3, 0.5);
});
def(LONG, 'c3g', blk(3, 7, 1400, 800), { purpose: 'the two-way lesson: nerves hidden, but also interest, worry, hopes; back to the speech', shot: 'pan right; the window/wall pair again with four labels hidden behind the wall (nerves, interest, worry, hopes); push toward the podium sketch at the right edge', sfx: 'four soft taps; a whoosh on "speech"' }, (S, L) => {
  const [x, y] = blk(3, 7, 1400, 800);
  wall(L, x + 120, y + 160, 700, 480, S.at('cuts') - 0.4);
  [['nerves', 'nerves'], ['interest', 'interest'], ['worry', 'worry'], ['hopes', 'hoping']].forEach(([t, w], i) => tag(L, x + 300 + (i % 2) * 340, y + 300 + Math.floor(i / 2) * 200, t, 42, S.at(w) - 0.3, i === 0 ? { tint: L.YEL } : {}));
  podium(L, x + 1120, y + 700, 0.9, S.at('speech') - 0.5);
});

// ===== chapter 4: the speech experiment =====
chapter(LONG, 'ch4', 4, 4, 'THE SPEECH EXPERIMENT');
def(LONG, 'c4a', blk(4, 1), { purpose: '2003: Savitsky & Gilovich go after public speaking, where the feeling hurts most', shot: 'pan right; year tag, two researcher heads; a stage with an audience; push on the stage', sfx: 'pen; a murmur of an audience' }, (S, L) => {
  const [x, y] = blk(4, 1);
  tag(L, x + 260, y + 110, '2003', 72, S.at('thousand') - 0.4, { tint: L.YEL });
  L.stage(x + 700, y + 520, 800, S.t0 + 0.2, { rows: 2, per: 6 }); ['tuft', 'cap'].forEach((h, i) => L.head(x + 240 + i * 200, y + 330, 60, S.at('same') - 0.4 + i * 0.3, { kind: 'think', look: [0.5, 0], hair: h, k: 0.4 }));
  L.TXT('Savitsky & Gilovich', x + 340, y + 460, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('researchers') - 0.2, 0.4);
  podium(L, x + 1100, y + 520, 0.7, S.at('public') - 0.4);
  L.TXT('PUBLIC SPEAKING', x + 1100, y + 160, 64, { f: 'KB', align: 'center' }, S.at('public') - 0.2, 0.4);
});
def(LONG, 'c4b', blk(4, 2), { purpose: 'study 1: impromptu speeches in pairs; speakers thought they looked more nervous than partners said', shot: 'pan right; two students, one speaking, the other listening; two needle gauges "how nervous I looked" (high) vs "partner\'s rating" (lower); push on the gap', sfx: 'pen; two gauge ticks' }, (S, L) => {
  const [x, y] = blk(4, 2);
  const A = L.person(x + 260, y + 860, 1.8, S.t0 + 0.2, { pose: 'wave', kind: 'worry', look: [1, 0], hair: 'tuft', k: 0.4 });
  const B = L.person(x + 560, y + 860, 1.8, S.t0 + 0.4, { pose: 'stand', kind: 'neutral', look: [-1, 0], hair: 'long', k: 0.4, dir: -1 });
  L.TXT('almost no time to prepare', x + 410, y + 200, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('prepare') - 0.4, 0.5);
  gauge(L, x + 960, y + 480, 165, S.at('speakers') - 0.4, { v: 0.78, label: 'I looked', lo: 'calm', hi: 'nervous' });
  gauge(L, x + 1360, y + 480, 165, S.at('partners') - 0.4, { v: 0.45, label: 'partner saw', lo: 'calm', hi: 'nervous' });
  L.TXT('noticeably more', x + 1160, y + 720, 44, { f: 'KB', align: 'center' }, S.at('noticeably') - 0.2, 0.4);
});
def(LONG, 'c4c', blk(4, 3), { purpose: 'the self-feeding loop: nervous → they see it → more nervous → they must really see it', shot: 'pan right; a spiral tightening with four labels around it; push into the centre', sfx: 'a rising, tightening whoosh' }, (S, L) => {
  const [x, y] = blk(4, 3);
  spiral(L, x + 800, y + 460, 330, S.t0 + 0.2, 2.5);
  [["I'm nervous", 'nervous', -1, -1], ['they can see it', 'see', 1, -1], ['more nervous', 'more', 1, 1], ['they must REALLY see it', 'really', -1, 1]].forEach(([t, w, sx, sy]) => tag(L, x + 800 + sx * 470, y + 460 + sy * 300, t, 40, S.at(w) - 0.3));
});
def(LONG, 'c4d', blk(4, 4), { purpose: 'study 2: three briefings before a short speech: nothing / reassured ("normal, don\'t worry") / informed ("your nerves are much less visible than you think")', shot: 'pan right; three envelopes open one by one with their lines; the third gets the yellow highlight; push on the third', sfx: 'three paper rips; a bright pluck on the third' }, (S, L) => {
  const [x, y] = blk(4, 4);
  briefing(L, x + 280, y + 340, 1.0, '', S.t0 + 0.2); briefing(L, x + 800, y + 340, 1.0, '', S.t0 + 0.4); briefing(L, x + 1320, y + 340, 1.0, '', S.t0 + 0.6); L.TXT('(nothing)', x + 280, y + 390, 34, { f: 'KB', align: 'center' }, S.at('nothing') - 0.3, 0.3);
  briefing(L, x + 800, y + 340, 1.0, 'relax, it\'s normal', S.at('reassured') - 0.5, { size: 28 });
  briefing(L, x + 1320, y + 340, 1.0, 'they see less than you feel', S.at('illusion') - 0.5, { size: 26, tint: 'rgba(255,205,40,0.3)' });
  ['control', 'reassured', 'informed'].forEach((t, i) => L.TXT(t, x + 280 + i * 520, y + 560, 46, { f: 'KB', align: 'center' }, [S.at('nothing'), S.at('reassured'), S.at('transparency')][i] - 0.2, 0.4));
  L.TXT('"Your nerves are much less visible than you think."', x + 800, y + 760, 42, { f: 'PH', align: 'center' }, S.at('visible') - 0.8, 0.9);
});
def(LONG, 'c4e', blk(4, 5), { purpose: 'results: informed felt calmer and rated their speeches higher; blind observers also rated their speeches better', shot: 'pan right; the informed speaker relaxes at the podium (face redraw); thermometer drops; then three observer heads behind a "didn\'t know who got what" blindfold strip hold up star cards; push on the stars', sfx: 'a relieved pluck; three card flips' }, (S, L) => {
  const [x, y] = blk(4, 5);
  const P = L.person(x + 320, y + 860, 2.5, S.t0 + 0.1, { pose: 'hold', kind: 'worry', look: [1, 0], hair: 'tuft', you: true, k: 0.4, reach: [x + 230, y + 614], reach2: [x + 410, y + 614] });
  podium(L, x + 320, y + 860, 1.0, S.t0 + 0.4);
  L.react(P, S.at('calmer') - 0.2, { kind: 'smile', look: [1, 0] });
  thermo(L, x + 640, y + 560, 300, 0.35, S.at('calmer') - 0.3, { label: 'nerves' });
  [0, 1, 2].forEach(i => { const H = L.person(x + 960 + i * 200, y + 860, 1.3, S.at('watching') - 0.5 + i * 0.1, { pose: 'sit', kind: 'think', look: [-1, 0], hair: ['long', 'cap', 'bun'][i], k: 0.35, dir: -1 }); });
  L.MST(L.line(x + 900, y + 600, x + 1440, y + 600), { w: 26, col: L.GRYD }, S.at('know') - 0.3, 0.3); L.TXT("didn't know who got what", x + 1170, y + 560, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('know') - 0.1, 0.4);
  judgeStars(L, x + 960, y + 300, 4, S.at('better') - 0.5, 0.1, 28);
  L.TXT('strangers could see a difference', x + 1160, y + 180, 42, { f: 'KB', align: 'center' }, S.at('difference') - 0.5, 0.5);
});
def(LONG, 'c4f', blk(4, 6), { purpose: 'honest footnotes: small college samples; a later Canadian study (~100 speakers, real audiences of classmates) found the illusion again, bigger in more anxious speakers', shot: 'pan right; a small "small studies" note pinned; a classroom audience in rows with a speaker; two bars (speaker\'s guess vs audience rating) and a slope arrow labelled "more anxious → bigger gap"; push on the arrow', sfx: 'a pin tap; an audience murmur; a pluck' }, (S, L) => {
  const [x, y] = blk(4, 6);
  card(L, x + 80, y + 80, 420, 200, S.t0 + 0.2, { lines: [['footnotes', 50], ['small studies, students', 32, 'PH']] });
  L.stage(x + 80, y + 470, 640, S.at('audiences') - 0.6, { rows: 2, per: 5 });
  podium(L, x + 400, y + 470, 0.6, S.at('speakers') - 0.3);
  L.TXT('~100 speakers, real classmates', x + 400, y + 760, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('hundred') - 0.3, 0.5);
  guessBars(L, x + 860, y + 700, 440, 460, 0.7, 0.5, null, S.at('thought') - 0.4, { tE: S.at('thought') - 0.2, tA: S.at('reported') - 0.4, l1: 'speakers guessed', l2: 'audience saw' });
  L.TXT('more anxious → bigger gap', x + 1180, y + 160, 40, { f: 'KB', align: 'center' }, S.at('gap') - 0.5, 0.5);
});
def(LONG, 'c4g', blk(4, 7), { purpose: 'but a small 2011 follow-up with very anxious students found no boost from the briefing → illusion well supported; the trick promising, not proven', shot: 'pan right; year tag; a briefing envelope with a dashed "no boost" line; two labels: WELL SUPPORTED (yellow ring) vs PROMISING (dashed) / PROVEN (crossed); push on the labels', sfx: 'pen; a flat pluck on "did not"; a tap on "promising"' }, (S, L) => {
  const [x, y] = blk(4, 7);
  tag(L, x + 260, y + 110, '2011', 72, S.at('thousand') - 0.4, { tint: L.YEL });
  briefing(L, x + 420, y + 400, 0.9, 'they see less...', S.t0 + 0.3, { size: 30 });
  L.TXT('very anxious students', x + 420, y + 610, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('anxious') - 0.3, 0.4);
  stamp(L, x + 420, y + 730, 'NO BOOST', 48, S.at('boost') - 0.2);
  tag(L, x + 1150, y + 260, 'the illusion: well supported', 44, S.at('supported') - 0.4, { tint: L.YEL });
  tag(L, x + 1000, y + 480, 'the trick: promising', 44, S.at('promising') - 0.3);
  L.TXT('proven', x + 1300, y + 500, 50, { f: 'KB', align: 'center' }, S.at('proven') - 0.3, 0.3); L.INK_(L.line(x + 1220, y + 490, x + 1380, y + 480), { w: 5, amp: 0.3, passes: 1 }, S.at('proven') + 0.1, 0.12);
});

// ===== chapter 5: what you can try =====
chapter(LONG, 'ch5', 5, 5, 'WHAT YOU CAN TRY');
def(LONG, 'c5a', blk(5, 1, 1300, 800), { purpose: 'framing: a few things to try; not a cure, not a guarantee', shot: 'pan right; a toolbox with three tools; two small labels "not a cure", "not a guarantee"; push on the labels', sfx: 'a toolbox clink' }, (S, L) => {
  const [x, y] = blk(5, 1, 1300, 800);
  const b = [[x + 300, y + 360], [x + 1000, y + 360], [x + 1000, y + 640], [x + 300, y + 640]]; L.FILL(b, S.t0); L.MRK([b], { col: L.YEL, w: 16 }, S.t0 + 0.1, 0.1); L.INK_(b, { closed: true, w: 3.4, amp: 0.4 }, S.t0, 0.14);
  L.INK_(L.quad([x + 550, y + 360], [x + 650, y + 240], [x + 750, y + 360]), { w: 4, amp: 0.3, passes: 1 }, S.t0 + 0.15, 0.1);
  [1, 2, 3].forEach(i => numDot(L, x + 420 + (i - 1) * 230, y + 500, i, S.at('few') - 0.2 + i * 0.12, 46));
  tag(L, x + 450, y + 740, 'not a cure', 40, S.at('cure') - 0.3); tag(L, x + 880, y + 740, 'not a guarantee', 40, S.at('guarantee') - 0.3);
});
def(LONG, 'c5b', blk(5, 2), { purpose: 'tip 1 (Savitsky & Gilovich 2003): before a speech/interview/hard talk, tell yourself the actual finding "they see far less than I feel" (not "don\'t be nervous")', shot: 'pan right; "you" holds a pocket card with the line; "don\'t be nervous" is written then crossed out; push on the card', sfx: 'a card snap; a pen strike-through' }, (S, L) => {
  const [x, y] = blk(5, 2);
  numDot(L, x + 120, y + 120, 1, S.t0 + 0.1, 56);
  const P = L.person(x + 380, y + 880, 2.2, S.t0 + 0.3, { pose: 'hold', you: true, kind: 'think', look: [1, -0.2], hair: 'tuft', k: 0.4 });
  const c = [[P.hand[1][0] - 10, P.hand[1][1] - 160], [P.hand[1][0] + 520, P.hand[1][1] - 180], [P.hand[1][0] + 530, P.hand[1][1] + 40], [P.hand[1][0], P.hand[1][1] + 30]];
  L.FILL(c, S.at('finding') - 0.5); L.MRK([c], { col: 'rgba(255,205,40,0.3)', w: 16 }, S.at('finding') - 0.4, 0.1); L.INK_(c, { closed: true, w: 3, amp: 0.3 }, S.at('finding') - 0.5, 0.12);
  L.TXT('They see far less', P.hand[1][0] + 260, P.hand[1][1] - 90, 44, { f: 'KB', align: 'center' }, S.at('far') - 0.3, 0.4); L.TXT('than I feel.', P.hand[1][0] + 260, P.hand[1][1] - 20, 44, { f: 'KB', align: 'center' }, S.at('feel') - 0.3, 0.4);
  L.TXT("don't be nervous", x + 1200, y + 200, 46, { f: 'PH', align: 'center', col: L.INK2 }, S.at("don't") - 0.2, 0.4); L.INK_(L.line(x + 1020, y + 190, x + 1380, y + 180), { w: 5, amp: 0.3, passes: 1 }, S.at('order') - 0.2, 0.12);
  L.TXT('(helped more than plain reassurance, 2003)', x + 1080, y + 840, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('reassurance') - 0.5, 0.6);
});
def(LONG, 'c5c', blk(5, 3), { purpose: 'tip 2: when you want something seen, make it bigger than feels necessary; say it in plain words; shouting inside lands as a whisper', shot: 'pan right; "you" with a megaphone; a huge inner shout bubble vs the tiny bubble that reaches the other person; then the plain-words bubble at full size; push on it', sfx: 'a megaphone crackle; a tiny squeak; a clear pluck' }, (S, L) => {
  const [x, y] = blk(5, 3);
  numDot(L, x + 120, y + 120, 2, S.t0 + 0.1, 56);
  const P = L.person(x + 300, y + 880, 2.0, S.t0 + 0.3, { pose: 'hold', you: true, kind: 'grin', look: [1, 0], hair: 'tuft', k: 0.4 });
  megaphone(L, P.hand[1][0] + 80, P.hand[1][1] - 20, 1.0, S.at('bigger') - 0.2);
  [['interested', 'interested'], ['worried', 'worried'], ['I want it', 'job']].forEach(([t, w], i) => tag(L, x + 680 + i * 280, y + 200, t, 38, S.at(w) - 0.3));
  L.bubble(x + 640, y + 320, 820, 140, S.at('plain') - 0.4, { text: 'say it in plain words', size: 54, tint: 'rgba(255,205,40,0.25)', tail: [P.hand[1][0] + 140, P.hand[1][1] - 20] });
  L.TXT('inside: SHOUTING', x + 820, y + 640, 48, { f: 'KB', align: 'center' }, S.at('shouting') - 0.3, 0.4); L.TXT('outside: a whisper', x + 1240, y + 720, 32, { f: 'PH', align: 'center', col: L.INK2 }, S.at('whisper') - 0.3, 0.4);
});
def(LONG, 'c5d', blk(5, 4), { purpose: 'tip 3: when a room looks calm and something feels wrong, everyone\'s alarm is hidden too; be the one who asks', shot: 'pan right; a meeting table with calm faces each hiding a small grey cloud; "you" raises a hand with a bubble "is everyone okay with this?"; the others\' faces redraw to relief; push on the bubble', sfx: 'a chair creak; a soft chord as faces change' }, (S, L) => {
  const [x, y] = blk(5, 4);
  numDot(L, x + 120, y + 120, 3, S.t0 + 0.1, 56);
  tableTop(L, x + 300, y + 680, 1000, S.at('room') - 0.6);
  const F = [0, 1, 2].map(i => { const P = L.person(x + 860 + i * 210, y + 860, 1.5, S.t0 + 0.3 + i * 0.1, { pose: 'sit', kind: 'neutral', look: [-1, 0], hair: ['long', 'cap', 'bun'][i], k: 0.35, dir: -1 }); cloud(L, x + 860 + i * 210, y + 380, 140, 80, S.at('hidden') - 0.3 + i * 0.1, { tint: L.GRYD }); return P; });
  const Y = L.person(x + 480, y + 860, 1.8, S.t0 + 0.6, { pose: 'arms_up', you: true, kind: 'think', look: [1, -0.2], hair: 'tuft', k: 0.4 });
  L.bubble(x + 160, y + 200, 600, 120, S.at('asks') - 0.3, { text: 'is everyone okay with this?', size: 40, tint: 'rgba(255,205,40,0.25)', tail: [Y.head[0] + 20, Y.head[1] - 60] });
  F.forEach((P, i) => L.react(P, S.at('only') - 0.4 + i * 0.12, { kind: 'smile', look: [-1, 0] }));
  L.TXT('not the only one', x + 1070, y + 230, 40, { f: 'KB', align: 'center' }, S.at('only') - 0.2, 0.4);
});
def(LONG, 'c5e', blk(5, 5), { purpose: 'mental-health line: if nerves stop you doing what you care about, talk to a doctor or licensed therapist; social anxiety is common and help works', shot: 'pan right; two chairs facing each other, a calm conversation doodle; the text written; slow push', sfx: 'a warm, soft chord' }, (S, L) => {
  const [x, y] = blk(5, 5);
  chair(L, x + 520, y + 760, 1.6, S.t0 + 0.2); chair(L, x + 1080, y + 760, 1.6, S.t0 + 0.3, -1);
  L.person(x + 560, y + 760, 1.6, S.at('talking') - 0.5, { pose: 'sit', kind: 'neutral', look: [1, 0], hair: 'tuft', you: true, k: 0.35 });
  L.person(x + 1040, y + 760, 1.6, S.at('talking') - 0.3, { pose: 'sit', kind: 'smile', look: [-1, 0], hair: 'bun', k: 0.35, dir: -1 });
  L.TXT('a doctor or a licensed therapist', x + 800, y + 160, 50, { f: 'KB', align: 'center' }, S.at('doctor') - 0.3, 0.6);
  L.TXT('social anxiety is common. help works.', x + 800, y + 260, 42, { f: 'PH', align: 'center', col: L.INK2 }, S.at('common') - 0.3, 0.6);
});

// ===== ending (row 0 again) =====
def(LONG, 'end1', blk(0, 1), { purpose: 'payoff: whip back to the opening podium (callback to hook1)', shot: 'a long whip back up the page to the opening podium, then a slow push on the shaking hands', sfx: 'long paper whoosh; the heartbeat returns, softer', noAutoCam: true }, (S, L) => {
  const B = blk(0, 1), [x, y] = B, c = S.fit(B);
  S.cam(S.t0 - 0.2, (x + 800 + blk(5, 5)[0] + 800) / 2, (y + 450 + 5 * GY + 450) / 2, 0.13, 1.1, 'io');
  S.cam(S.t0 + 0.9, c.x, c.y, c.z, 1.2, 'io');
  S.cam(S.at('shaking') - 0.6, x + 420, y + 520, c.z * 1.4, Math.max(1, S.end - S.at('shaking') + 0.6), 'sin');
});
def(LONG, 'end2', blk(0, 5), { purpose: 'what they see: a person doing fine; your melody vs their tapping; this closes the set (impostor feelings, negativity bias)', shot: 'whip right; "you" at the podium from the audience\'s view, calm face, a "doing fine" tag; melody notes vs knock marks; three set cards (1, 2, 3 ticked); push on card 3', sfx: 'whoosh; a few notes then knocks; three taps' }, (S, L) => {
  const [x, y] = blk(0, 5);
  const P = L.person(x + 360, y + 860, 2.75, S.t0 - 0.2, { pose: 'hold', you: true, kind: 'smile', look: [1, 0], hair: 'tuft', k: 0.4, reach: [x + 250, y + 589], reach2: [x + 470, y + 589] });
  podium(L, x + 360, y + 860, 1.1, S.t0 + 0.2);
  tag(L, x + 360, y + 160, 'doing fine', 46, S.at('fine') - 0.3, { tint: L.YEL });
  [0, 1, 2].forEach(i => note(L, x + 700 + i * 70, y + 300 - (i % 2) * 30, 1.0, S.at('melody') - 0.3 + i * 0.08));
  [0, 1, 2].forEach(i => L.TXT('knock', x + 1000 + i * 60, y + 300 + i * 30, 30, { f: 'KB', align: 'center' }, S.at('tapping') - 0.2 + i * 0.1, 0.15));
  [['impostor feelings', 'impostor'], ['negativity bias', 'negativity'], ['transparency', 'set']].forEach(([t, w], i) => { card(L, x + 660 + i * 300, y + 480, 260, 200, S.at(w) - 0.4, { lines: [[String(i + 1), 54], [t, 26, 'PH']], tint: i === 2 ? 'rgba(255,205,40,0.25)' : null }); L.check(x + 900 + i * 300, y + 500, 1.4, S.at(w) - 0.1); });
  L.TXT('why you doubt yourself', x + 1110, y + 780, 40, { f: 'KB', align: 'center' }, S.at('doubt') - 0.4, 0.5);
});
def(LONG, 'end3', blk(0, 6), { purpose: 'one specific comment question + one subscribe line', shot: 'pan right; the question card fills the frame', sfx: 'pen; a kalimba on "subscribe"' }, (S, L) => {
  const [x, y] = blk(0, 6);
  L.bubble(x + 160, y + 120, 1280, 330, S.t0 + 0.2, { tint: 'rgba(255,205,40,0.25)', tail: [x + 400, y + 560] });
  L.TXT('Where do you feel most sure', x + 800, y + 250, 58, { f: 'KB', align: 'center' }, S.at('where') - 0.4, 0.9);
  L.TXT('everyone can see your nerves?', x + 800, y + 350, 58, { f: 'KB', align: 'center' }, S.at('nerves') - 0.8, 0.8);
  L.TXT('psychology, with the receipts', x + 800, y + 560, 50, { f: 'PH', align: 'center', col: L.INK2 }, S.at('receipts') - 0.4, 0.8);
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
// EXP-overthinkingpad-001 CONTROL (study-first; arms alternate, 11-29 was a treatment)
const SBW = 900, SBH = 1150, sblk = i => [i * 1050, 0, SBW, SBH];
const SHORT = {};
def(SHORT, 's1', sblk(0), { purpose: 'hook in the first second (study-first): a nervous speaker gets one envelope; the audience holds up stars', shot: 'opens close on the envelope in the speaker\'s hand from frame 0; pull back to the speaker at the podium and the stars', sfx: 'a paper flick on frame 0; a bright pluck on "better"', noAutoCam: true }, (S, L) => {
  const B = sblk(0), [x, y] = B, c = S.fit(B);
  S.cam(S.t0, x + 600, y + 480, c.z * 1.7, 0.01); S.cam(S.at('speech') - 0.3, c.x, c.y, c.z * 1.03, 1.4, 'io');
  const P = L.person(x + 330, y + 1080, 2.6, S.t0 - 1.4, { pose: 'hold', you: true, kind: 'worry', look: [1, -0.3], hair: 'tuft', k: 0.5, reach: [x + 230, y + 834], reach2: [x + 490, y + 560] });
  podium(L, x + 330, y + 1080, 1.0, S.t0 - 0.7);
  pound(L, P, S.t0 - 0.5, { n: 3, bt: S.t0 });
  briefing(L, x + 620, y + 520, 0.8, 'one fact', S.t0 - 0.5, { size: 40, tint: 'rgba(255,205,40,0.3)' });
  L.TXT('1 fact', x + 450, y + 120, 84, { f: 'KB', align: 'center' }, S.at('single') - 0.3, 0.4);
  judgeStars(L, x + 230, y + 260, 5, S.at('better') - 0.6, 0.1, 30);
});
def(SHORT, 's2', sblk(1), { purpose: '2003, Cornell: three groups; nothing / "don\'t worry, nerves are normal"', shot: 'pan right; year tag; three envelopes stacked, the first two open', sfx: 'pen; two paper rips' }, (S, L) => {
  const [x, y] = sblk(1);
  tag(L, x + 450, y + 100, '2003 · Cornell', 56, S.t0 + 0.1, { tint: L.YEL });
  L.TXT('3 groups', x + 450, y + 260, 70, { f: 'KB', align: 'center' }, S.at('three') - 0.3, 0.3);
  briefing(L, x + 450, y + 470, 1.0, '(nothing)', S.at('nothing') - 0.5);
  briefing(L, x + 450, y + 760, 1.0, 'relax, it\'s normal', S.at('worry') - 0.5, { size: 28 });
  briefing(L, x + 450, y + 1030, 0.6, '?', S.at('normal') + 0.1);
});
def(SHORT, 's3', sblk(2), { purpose: 'the third group\'s fact: "your nerves are much less visible than you think"', shot: 'pan right; the third envelope opens big; the line in the yellow card; push', sfx: 'a paper rip; a bright pluck' }, (S, L) => {
  const [x, y] = sblk(2);
  briefing(L, x + 450, y + 300, 1.6, '', S.t0);
  card(L, x + 60, y + 520, 780, 380, S.at('nerves') - 0.4, { lines: [['Your nerves are', 58], ['much less visible', 58], ['than you think.', 58]], tint: 'rgba(255,205,40,0.3)', lt: [S.at('nerves') - 0.2, S.at('visible') - 0.4, S.at('think') - 0.4] });
});
def(SHORT, 's4', sblk(3), { purpose: 'proof it\'s true: liars expected half the room to catch them; about a quarter did = chance', shot: 'pan right; the liar\'s card; two bars land on the chance line; push on the gap', sfx: 'two plucks; a soft thud' }, (S, L) => {
  const [x, y] = sblk(3);
  secretCard(L, x + 450, y + 130, 1.5, S.t0 + 0.05); L.TXT("it's true", x + 450, y + 260, 56, { f: 'KB', align: 'center' }, S.t0 + 0.2, 0.3); L.check(x + 640, y + 240, 2.2, S.t0 + 0.5);
  guessBars(L, x + 120, y + 900, 600, 600, 0.488, 0.256, 0.25, S.at('liars') - 0.2, { tE: S.at('half') - 0.5, tA: S.at('quarter') - 0.4, tC: S.at('chance') - 0.4, t1: '49%', t2: '26%', lc: 'chance' });
});
def(SHORT, 's5', sblk(4), { purpose: 'result + honesty: informed speakers felt calmer, observers rated them higher; small study, one follow-up didn\'t find the boost; the illusion holds up', shot: 'pan right; the speaker relaxes (face redraw), stars; a footnote card "small study · 1 follow-up: no boost"; push on "the illusion holds up"', sfx: 'a relieved pluck; a soft tap' }, (S, L) => {
  const [x, y] = sblk(4);
  const P = L.person(x + 250, y + 700, 2.4, S.t0, { pose: 'stand', you: true, kind: 'worry', look: [1, 0], hair: 'tuft', k: 0.4 });
  L.react(P, S.at('calmer') - 0.2, { kind: 'smile', look: [1, 0] });
  judgeStars(L, x + 460, y + 260, 4, S.at('higher') - 0.6, 0.1, 30);
  card(L, x + 80, y + 760, 740, 200, S.at('small') - 0.4, { lines: [['small study', 44, 'PH'], ['1 follow-up: no boost', 44, 'PH']] });
  L.TXT('the illusion holds up', x + 450, y + 1060, 56, { f: 'KB', align: 'center' }, S.at('holds') - 0.4, 0.5);
});
def(SHORT, 's6', sblk(5), { purpose: 'loop back: the same speaker, the line "they see far less than you feel"; the comment question', shot: 'pan right; the podium again (callback to s1), calm face; the question bubble; hold', sfx: 'the opening paper flick (loop); a warm pluck' }, (S, L) => {
  const [x, y] = sblk(5);
  const P = L.person(x + 450, y + 1080, 2.6, S.t0 - 0.2, { pose: 'hold', you: true, kind: 'smile', look: [0, -0.4], hair: 'tuft', k: 0.4, reach: [x + 340, y + 834], reach2: [x + 560, y + 834] });
  podium(L, x + 450, y + 1080, 1.0, S.t0 + 0.2);
  card(L, x + 60, y + 40, 780, 220, S.at('far') - 0.5, { lines: [['they see far less', 54], ['than you feel', 54]], tint: 'rgba(255,205,40,0.3)' });
  L.bubble(x + 100, y + 310, 700, 150, S.at('where') - 0.4, { text: 'where do yours feel most obvious?', size: 36, tail: [x + 450, y + 540] });
});

export default { long: { scenes: LONG }, short: { scenes: SHORT } };
