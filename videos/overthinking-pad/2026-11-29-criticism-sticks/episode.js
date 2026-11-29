// The Overthinking Pad, episode 2026-11-29: "Negativity Bias: Why Your Brain Holds On to Criticism" (bad is stronger than good).
// Storyboard + drawings per scene (purpose, shot, sfx per scene). Row 0 = cold open (scene first: the review sheet with nine ticks
// and one "needs improvement" line, then the drive home; the ending whips back to the sheet), rows 1-5 = chapters 1-5.
// Recurring objects: the review sheet (9 ticks + 1 grey line), the honey barrel + spoonful of tar, the balance scale,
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
const def = (F, id, block, o, draw) => { F[id] = { block, ...o, draw }; };
const chapter = (F, id, row, n, title) => {
  const big = title.length > 22, w = Math.max(560, title.length * (big ? 36 : 44)), B = [-200, row * GY + 180, Math.max(1400, 480 + w + 120), 560];
  def(F, id, B, { purpose: `chapter ${n} title`, shot: 'whip across the page to the numbered banner (a jump in thought)', sfx: 'paper whoosh, kalimba note', ease: 'q', move: 0.75 }, (S, L) => {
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

// ===== cold open (EXP-overthinkingpad-002 CONTROL: scene first) =====
def(LONG, 'hook1', blk(0, 1), { purpose: 'scene first: the review with nine ticks and one "needs improvement"; then the drive home and which line replays', shot: 'opens close on the review sheet from frame 0 (ticks already being written); the grey bad line lands, then pull back right to "you" at the wheel with the bad line floating in a thought bubble', sfx: 'pen ticks on frame 0; a dull thud on "needs improvement"; a soft engine hum on "drive"', noAutoCam: true }, (S, L) => {
  const B = blk(0, 1), [x, y] = B, c = S.fit(B);
  S.cam(S.t0 - 0.01, x + 330, y + 450, 1.45, 0.01); S.cam(S.at('night') - 0.5, c.x, c.y, c.z * 1.02, 1.6, 'io');
  const R = review(L, x + 60, y + 90, 540, 740, S.t0 - 1.2, { tt: S.t0 - 0.9, dt: S.vdur ? Math.max(0.12, (S.at('line') - S.t0 + 0.6) / 9) : 0.12, bt: S.at('needs') - 0.3 });
  L.TXT('9', x + 700, y + 300, 120, { f: 'KB', align: 'center' }, S.at('nine') - 0.2, 0.3); L.check(x + 790, y + 260, 2.6, S.at('nine'));
  const P = L.person(x + 1180, y + 940, 1.9, S.at('drive') - 0.8, { pose: 'hold', you: true, kind: 'worry', look: [-0.6, -0.4], hair: 'tuft', k: 0.5, reach: [x + 1085, y + 760], reach2: [x + 1275, y + 760] });
  wheel(L, x + 1180, y + 780, 120, S.at('drive') - 0.3);
  L.bubble(x + 780, y + 80, 640, 110, S.at('playing') - 0.4, { text: 'needs improvement...', size: 44, thought: true, tail: [P.head[0] - 20, P.head[1] - P.head[2] * 1.2], tint: 'rgba(150,150,150,0.18)' });
  L.TXT('not the nine', x + 700, y + 470, 46, { f: 'PH', align: 'center', col: L.INK2 }, S.at('not') - 0.2, 0.4);
});
def(LONG, 'hook2', blk(0, 2), { purpose: 'the name and the promise: "bad is stronger than good"; a magic number the journal took back; memory is on your side', shot: 'pan right; the title is written big, a stamp-crossed "magic number" card, and a memory cloud that fades; slow push on the cloud', sfx: 'pen; a stamp thump on "took part of it back"; a soft rising pluck on "memory"' }, (S, L) => {
  const [x, y] = blk(0, 2);
  L.TXT('BAD IS STRONGER', x + 800, y + 140, 84, { f: 'KB', align: 'center' }, S.at('bad') - 0.3, 0.6);
  L.TXT('THAN GOOD', x + 800, y + 250, 84, { f: 'KB', align: 'center' }, S.at('good') - 0.2, 0.4); L.swash(x + 560, y + 280, x + 1040, S.at('everywhere') - 0.3);
  card(L, x + 100, y + 420, 560, 260, S.at('magic') - 0.4, { lines: [['the magic number', 46], ['= ?', 70]] });
  stamp(L, x + 380, y + 760, 'TAKEN BACK', 50, S.at('back') - 0.2);
  cloud(L, x + 1180, y + 560, 460, 260, S.at('memory') - 0.4, { tint: L.GRY2 });
  L.TXT('the sting fades', x + 1180, y + 575, 44, { f: 'KB', align: 'center' }, S.at('quietly') - 0.2, 0.5);
  L.TXT('(most people never hear this)', x + 1180, y + 800, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('never') - 0.2, 0.5);
});
def(LONG, 'hook3', blk(0, 3), { purpose: 'the four questions this video answers, ticked off as they are asked', shot: 'pan right; a notepad with four questions written one by one; slow push', sfx: 'pen; four ticks' }, (S, L) => {
  const [x, y] = blk(0, 3);
  notepad(L, x + 260, y + 80, 1080, 720, S.t0, ['why 1 criticism > 10 compliments?', "what's going on in your brain?", 'is there a magic ratio?', 'what can you do?'], { size: 50, lh: 150, it: [S.at('criticism') - 0.6, S.at('brain') - 0.6, S.at('ratio') - 0.5, S.at('do') - 0.5] });
});
def(LONG, 'sting', blk(0, 4, 1300, 600), { purpose: 'channel sting (≤ 2 s, after the hook)', shot: 'whip right across empty dots to the banner', sfx: 'paper whoosh + one kalimba note', ease: 'q', move: 0.6 }, (S, L) => {
  const [x, y] = blk(0, 4, 1300, 600);
  L.ribbon(x + 650, y + 280, 860, 120, 'THE OVERTHINKING PAD', 64, S.t0 + 0.2, { d: 0.35, td: 0.9 });
  L.MST(L.bez([x + 520, y + 420], [x + 600, y + 520], [x + 740, y + 380], [x + 800, y + 470]), { w: 4, col: L.INK, amp: 1 }, S.t0 + 1.2, 0.4);
});

// ===== chapter 1: bad is stronger than good =====
chapter(LONG, 'ch1', 1, 1, 'BAD IS STRONGER THAN GOOD');
def(LONG, 'c1a', blk(1, 1), { purpose: 'who, when: Baumeister + 3 colleagues, 2001 review; a title like a fortune cookie', shot: 'pan right from the banner; the year tag, four little researcher heads, then a fortune cookie cracks open with the paper slip; push on the slip', sfx: 'pen; a crisp crack on "fortune cookie"' }, (S, L) => {
  const [x, y] = blk(1, 1);
  tag(L, x + 260, y + 110, '2001', 72, S.at('thousand') - 0.4, { tint: L.YEL });
  [0, 1, 2, 3].forEach(i => L.head(x + 180 + i * 150, y + 340, 50, S.at('baumeister') - 0.4 + i * 0.15, { kind: i ? 'neutral' : 'think', look: [0.5, 0], hair: ['tuft', 'long', 'cap', 'bun'][i], k: 0.4 }));
  L.TXT('Roy Baumeister + 3 colleagues', x + 400, y + 470, 40, { f: 'KB', align: 'center' }, S.at('colleagues') - 0.4, 0.5);
  const ck = L.bez([x + 880, y + 520], [x + 920, y + 300], [x + 1180, y + 300], [x + 1220, y + 520]).concat([[x + 1050, y + 470]]); L.FILL(ck, S.at('fortune') - 0.4); L.MRK([ck], { col: 'rgba(214,160,70,0.45)', w: 14 }, S.at('fortune') - 0.35, 0.08); L.INK_(ck, { closed: true, w: 3, amp: 0.4 }, S.at('fortune') - 0.4, 0.14);
  L.sparks(x + 1050, y + 440, 50, 90, [-2.4, -1.6, -0.8], S.at('cookie'), 0.1);
  const sl = [[x + 700, y + 600], [x + 1440, y + 600], [x + 1440, y + 720], [x + 700, y + 720]]; L.FILL(sl, S.at('bad') - 0.4); L.dropShadow(sl, 6, 7, S.at('bad') - 0.3, 0.05); L.INK_(sl, { closed: true, w: 2.6, amp: 0.3 }, S.at('bad') - 0.4, 0.1);
  L.TXT('Bad is stronger than good.', x + 1070, y + 680, 50, { f: 'KB', align: 'center' }, S.at('bad') - 0.2, 0.7);
});
def(LONG, 'c1b', blk(1, 2), { purpose: 'scope: everyday life, relationships, feedback, learning, first impressions; bad hits harder and lasts longer than good of the same size', shot: 'pan right; five topic icons appear in a row as they are named; then two equal-size events (a sun, a cloud) and the cloud\'s impact ring grows bigger and stays; push on the rings', sfx: 'a pluck per topic; a low thud for the cloud' }, (S, L) => {
  const [x, y] = blk(1, 2);
  const items = [['everyday life', 'everyday'], ['relationships', 'relationships'], ['feedback', 'feedback'], ['learning', 'learning'], ['first impressions', 'impressions']];
  items.forEach(([t, w], i) => { const cx = x + 180 + i * 310; L.box(cx - 130, y + 90, 260, 110, S.at(w) - 0.3, 0.22, { r: 18 }); L.TXT(t, cx, y + 158, t.length > 13 ? 30 : 36, { f: 'KB', align: 'center' }, S.at(w) - 0.15, 0.3); });
  photo(L, x + 280, y + 380, 260, 200, 'good', S.at('event') - 0.4); photo(L, x + 1060, y + 380, 260, 200, 'bad', S.at('event') - 0.2);
  L.TXT('same size', x + 800, y + 490, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('size') - 0.4, 0.4);
  L.INK_(L.ell(x + 410, y + 480, 170, 130, 0, L.TAU, 40), { closed: true, w: 2.4, amp: 0.6, passes: 1, alpha: 0.6 }, S.at('harder') - 0.2, 0.2);
  for (let i = 0; i < 3; i++) L.INK_(L.ell(x + 1190, y + 480, 180 + i * 50, 140 + i * 40, 0, L.TAU, 40), { closed: true, w: 3, amp: 0.6, passes: 1 }, S.at('harder') + i * 0.2, 0.2);
  L.TXT('hits harder · lasts longer', x + 800, y + 820, 50, { f: 'KB', align: 'center' }, S.at('longer') - 0.3, 0.5);
});
def(LONG, 'c1c', blk(1, 3), { purpose: 'examples: bad first impressions form faster and stick; bad feedback gets more attention; hurtful acts predict more in relationships', shot: 'pan right; three panels drawn in turn (a handshake with a frown, a feedback sheet with a magnifier on the bad line, a couple with one hurtful bubble outweighing kind ones); push on the third panel', sfx: 'pen; a magnifier squeak; a soft thud' }, (S, L) => {
  const [x, y] = blk(1, 3);
  const A = L.person(x + 140, y + 600, 1.3, S.at('impressions') - 0.5, { pose: 'point', kind: 'smile', look: [1, 0], hair: 'cap', k: 0.3 });
  const B = L.person(x + 330, y + 600, 1.3, S.at('impressions') - 0.3, { kind: 'neutral', look: [-1, 0], hair: 'long', dir: -1, k: 0.3 });
  L.react(B, S.at('undo') - 0.5, { kind: 'angry', look: [-1, 0] }); L.TXT('fast, and sticks', x + 240, y + 700, 40, { f: 'KB', align: 'center' }, S.at('undo') - 0.3, 0.4);
  review(L, x + 560, y + 160, 300, 420, S.at('feedback') - 0.5, { bt: S.at('attention') - 0.4 });
  L.INK_(L.ell(x + 710, y + 545, 70, 70, 0, L.TAU, 30), { closed: true, w: 4, amp: 0.2, passes: 1 }, S.at('attention') - 0.1, 0.1); L.INK_(L.line(x + 760, y + 595, x + 830, y + 670), { w: 8, amp: 0.2, passes: 1 }, S.at('attention'), 0.06);
  L.TXT('more attention', x + 710, y + 740, 40, { f: 'KB', align: 'center' }, S.at('attention') + 0.1, 0.4);
  const C = L.person(x + 1080, y + 600, 1.3, S.at('close') - 0.4, { kind: 'neutral', look: [1, 0], hair: 'tuft', k: 0.3 });
  const D = L.person(x + 1300, y + 600, 1.3, S.at('close') - 0.2, { kind: 'neutral', look: [-1, 0], hair: 'bun', dir: -1, k: 0.3 });
  ['kind', 'kind', 'kind'].forEach((t, i) => L.bubble(x + 1330 + (i % 2) * 40, y + 160 + i * 70, 120, 56, S.at('kind') - 0.6 + i * 0.12, { text: t, size: 26, shadow: false }));
  L.bubble(x + 900, y + 170, 220, 110, S.at('hurtful') - 0.3, { text: 'hurtful', size: 40, tint: L.GRY2, tail: [C.head[0], C.head[1] - 40] });
  L.react(D, S.at('predicted'), { kind: 'sad', look: [-1, 0] });
  L.TXT('predicted more', x + 1190, y + 740, 40, { f: 'KB', align: 'center' }, S.at('predicted') - 0.1, 0.4);
});
def(LONG, 'c1d', blk(1, 4), { purpose: 'hardly any areas where good reliably wins; one of the most cited papers (10,000+ citations)', shot: 'pan right; a tally board "good wins" stays almost empty; a paper stack grows into a tower with 10,000+ on it; push on the number', sfx: 'an empty tap; a fast riffle of pages' }, (S, L) => {
  const [x, y] = blk(1, 4);
  L.box(x + 80, y + 120, 600, 520, S.at('review') - 0.4, 0.3, { r: 20 });
  L.TXT('where GOOD reliably wins', x + 380, y + 200, 40, { f: 'KB', align: 'center' }, S.at('areas') - 0.4, 0.5);
  L.TXT('...hardly any', x + 380, y + 420, 56, { f: 'PH', align: 'center', col: L.INK2 }, S.at('hardly') - 0.1, 0.5);
  for (let i = 0; i < 12; i++) L.sheet(x + 900 + (i % 2) * 14, y + 760 - i * 46, 360, 40, S.at('cited') - 0.6 + i * 0.06, { lines: 1 });
  bigNum(L, x + 1180, y + 200, '10,000+', 96, S.at('ten') - 0.3, { hl: true });
  L.TXT('citations', x + 1180, y + 290, 44, { f: 'PH', align: 'center', col: L.INK2 }, S.at('citations') - 0.2, 0.4);
});
def(LONG, 'c1e', blk(1, 5), { purpose: 'Rozin & colleague (Penn) named it the negativity bias; the old proverb: a spoonful of tar spoils a barrel of honey, not the other way', shot: 'pan right; the term is lettered; a honey barrel, a spoonful of tar drips in and the honey turns grey; then a tar barrel with a spoon of honey that changes nothing; push on the grey barrel', sfx: 'pen; a slow drip; a dull plop' }, (S, L) => {
  const [x, y] = blk(1, 5);
  tag(L, x + 400, y + 100, 'the negativity bias', 54, S.at('negativity') - 0.4, { tint: L.YEL });
  L.TXT('Paul Rozin · University of Pennsylvania', x + 400, y + 200, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('rozin') - 0.3, 0.6);
  L.TXT('an old Russian proverb', x + 1140, y + 110, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('proverb') - 0.4, 0.5);
  const H = barrel(L, x + 420, y + 820, 1.7, S.at('honey') - 0.6, { fill: L.YEL, label: 'honey' });
  spoon(L, x + 420, y + 330, 1.3, S.at('spoonful') - 0.4); drip(L, x + 420, y + 360, y + 430, S.at('spoil') - 0.5);
  L.MRK([L.ell(x + 420, y + 820 - 374, 106, 30, 0, L.TAU, 30)], { col: L.GRYD, w: 14, edge: false }, S.at('spoil'), 0.3);
  L.TXT('spoiled', x + 420, y + 880, 44, { f: 'KB', align: 'center' }, S.at('spoil') + 0.2, 0.4);
  barrel(L, x + 1180, y + 820, 1.7, S.at('tar', 2) - 0.6, { fill: L.INKM(0.6), label: 'tar' });
  spoon(L, x + 1180, y + 330, 1.3, S.at('honey', 2) - 0.4, { col: L.YEL }); drip(L, x + 1180, y + 360, y + 430, S.at('nothing') - 0.6, L.YELD);
  L.TXT('nothing', x + 1180, y + 880, 44, { f: 'KB', align: 'center' }, S.at('nothing') - 0.1, 0.4);
});
def(LONG, 'c1f', blk(1, 6), { purpose: 'the cockroach example: a brief touch ruins a meal; nothing makes a plate of cockroaches tasty; there is no anti-cockroach', shot: 'pan right; the meal steams, a cockroach walks across it and the steam stops; a plate of cockroaches with a "?" spoon; ANTI-COCKROACH written and crossed out; push on the cross', sfx: 'tiny skitter; a sad trombone pluck; a pen scratch' }, (S, L) => {
  const [x, y] = blk(1, 6);
  meal(L, x + 380, y + 420, 1.9, S.at('meal') - 0.5);
  roach(L, x + 240 + 0, y + 380, 1.1, S.at('cockroach') - 0.2); L.motion(x + 110, y + 370, 70, 3, S.at('briefly') - 0.2);
  L.TXT('ruined', x + 380, y + 640, 54, { f: 'KB', align: 'center' }, S.at('ruined') - 0.2, 0.4);
  plate(L, x + 1160, y + 420, 1.9, S.at('plate') - 0.4);
  [[-60, -20, 0.3], [30, -30, -0.4], [-10, 10, 2.8], [70, 6, 2]].forEach(([dx, dy, a], i) => roach(L, x + 1160 + dx, y + 400 + dy, 0.8, S.at('cockroaches') - 0.2 + i * 0.08, { ang: a }));
  L.TXT('tasty? never', x + 1160, y + 640, 48, { f: 'KB', align: 'center' }, S.at('tasty') - 0.2, 0.4);
  L.TXT('the anti-cockroach', x + 800, y + 820, 60, { f: 'KB', align: 'center' }, S.at('anti') - 0.4, 0.5);
  L.INK_(L.line(x + 520, y + 800, x + 1080, y + 790), { w: 6, amp: 0.4, passes: 1, col: L.YELD }, S.at('anti') + 0.5, 0.15);
  L.TXT("doesn't exist", x + 800, y + 900, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('anti') + 0.7, 0.4);
});
def(LONG, 'c1g', blk(1, 7), { purpose: 'connect back: one bad thing spoils a lot of good; the review = nine good lines + one spoonful of tar', shot: 'pan right; the review sheet again, the bad line becomes a spoon of tar dripping over the nine ticks; push on the drip', sfx: 'pen; the slow drip again' }, (S, L) => {
  const [x, y] = blk(1, 7);
  const R = review(L, x + 520, y + 80, 520, 680, S.at('review') - 0.6, { bt: S.at('review') - 0.2 });
  spoon(L, x + 1180, y + 640, 1.6, S.at('spoonful') - 0.4); drip(L, x + 1160, y + 670, y + 780, S.at('tar') - 0.2);
  L.TXT('one bad', x + 280, y + 300, 54, { f: 'KB', align: 'center' }, S.at('bad') - 0.2, 0.3); L.TXT('spoils a lot of good', x + 280, y + 380, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('spoil') - 0.2, 0.5);
  L.loop(R.bad[0], R.bad[1] - 10, 240, 50, S.at('one', 2) - 0.2, 0.4);
});
def(LONG, 'c1h', blk(1, 8, 1300, 800), { purpose: 'bridge: is it just a story, or can you see it in the brain?', shot: 'pan right; a head in profile with a dashed brain outline and a big question mark; hold', sfx: 'a rising pluck' }, (S, L) => {
  const [x, y] = blk(1, 8, 1300, 800);
  L.head(x + 500, y + 420, 200, S.t0 + 0.1, { kind: 'think', look: [1, -0.3], hair: 'tuft', k: 0.6 });
  L.INK_(L.bez([x + 380, y + 330], [x + 420, y + 230], [x + 600, y + 230], [x + 630, y + 330]), { w: 2.4, amp: 0.4, passes: 1, dash: [10, 10] }, S.at('brain') - 0.6, 0.3);
  L.qmark(x + 980, y + 500, 260, S.at('see') - 0.4, { col: L.YELD });
  L.TXT('just a story?', x + 980, y + 650, 44, { f: 'PH', align: 'center', col: L.INK2 }, S.at('story') - 0.2, 0.4);
});

// ===== chapter 2: your brain on bad news =====
chapter(LONG, 'ch2', 2, 2, 'YOUR BRAIN ON BAD NEWS');
def(LONG, 'c2a', blk(2, 1), { purpose: 'Ito et al. 1998, Ohio State: sensors on the head, a stream of pleasant / unpleasant / neutral photos', shot: 'pan right; year tag; a person in a sensor cap faces a screen, photos flip past (sun, storm, cup); push on the screen', sfx: 'pen; soft clicks as each photo flips' }, (S, L) => {
  const [x, y] = blk(2, 1);
  tag(L, x + 260, y + 100, '1998', 72, S.at('nineteen') - 0.4, { tint: L.YEL }); L.TXT('Ohio State', x + 260, y + 200, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('ohio') - 0.2, 0.4);
  const P = L.person(x + 300, y + 860, 1.8, S.at('sensors') - 0.6, { pose: 'sit', kind: 'neutral', look: [1, 0], hair: 'tuft', k: 0.4 }); sensors(L, P, S.at('heads') - 0.2);
  screen(L, x + 700, y + 170, 700, 420, S.at('photos') - 0.6);
  photo(L, x + 740, y + 230, 190, 150, 'good', S.at('pleasant') - 0.2); photo(L, x + 955, y + 230, 190, 150, 'bad', S.at('unpleasant') - 0.2); photo(L, x + 1170, y + 230, 190, 150, 'n', S.at('neutral') - 0.2);
  ['pleasant', 'unpleasant', 'neutral'].forEach((t, i) => L.TXT(t, x + 835 + i * 215, y + 430, 30, { f: 'PH', align: 'center', col: L.INK2 }, S.at(t) + 0.1, 0.3));
  L.TXT('bad vs good?', x + 1050, y + 800, 52, { f: 'KB', align: 'center' }, S.at('differently') - 0.2, 0.4);
});
def(LONG, 'c2b', blk(2, 2), { purpose: 'result: emotional > neutral; unpleasant > equally extreme pleasant; paper title "Negative information weighs more heavily on the brain"', shot: 'pan right; three bars grow on cue (neutral small, pleasant taller, unpleasant tallest); the paper title is written under them; push on the tallest bar', sfx: 'three rising bar plucks; pen' }, (S, L) => {
  const [x, y] = blk(2, 2);
  L.TXT('brain response', x + 420, y + 90, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('response') - 0.4, 0.4);
  L.bars(x + 80, y + 600, 700, 420, [{ v: 0.3, label: 'neutral', t: S.at('neutral') - 0.3 }, { v: 0.62, label: 'pleasant', t: S.at('pleasant') - 0.2, col: L.YEL }, { v: 0.9, label: 'unpleasant', t: S.at('unpleasant', 2) - 0.2, col: L.GRYD }], S.at('both') - 0.4, { ls: 34 });
  L.TXT('just as extreme', x + 1200, y + 260, 44, { f: 'KB', align: 'center' }, S.at('extreme') - 0.3, 0.4);
  photo(L, x + 980, y + 330, 190, 150, 'good', S.at('extreme') - 0.2); L.TXT('=', x + 1200, y + 425, 70, { f: 'KB', align: 'center' }, S.at('extreme'), 0.2); photo(L, x + 1230, y + 330, 190, 150, 'bad', S.at('extreme'));
  L.box(x + 820, y + 660, 740, 170, S.at('title') - 0.4, 0.3, { r: 16 });
  L.TXT('"Negative information weighs', x + 1190, y + 730, 40, { f: 'PH', align: 'center' }, S.at('negative') - 0.3, 0.6); L.TXT('more heavily on the brain"', x + 1190, y + 790, 40, { f: 'PH', align: 'center' }, S.at('heavily') - 0.4, 0.6);
});
def(LONG, 'c2c', blk(2, 3), { purpose: 'babies: Vaish et al. 2008 review; by ~age one, infants are often more swayed by negative signals; scared parent → baby holds back more than a smiling parent draws them in', shot: 'pan right; year tag; a baby on the floor with a new toy; the parent\'s face turns scared and the baby leans back (big move); then the parent smiles and the baby leans in only a little (small move); push on the two arrows', sfx: 'a wind-up toy whirr; a gasp pluck; a soft giggle pluck' }, (S, L) => {
  const [x, y] = blk(2, 3);
  tag(L, x + 260, y + 100, '2008 review', 56, S.at('eight') - 0.4, { tint: L.YEL });
  L.TXT('around the first birthday', x + 300, y + 200, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('birthday') - 0.4, 0.5);
  const Bb = baby(L, x + 700, y + 800, 1.6, S.at('infants') - 0.5, { kind: 'neutral', look: [1, 0] });
  toy(L, x + 1000, y + 800, 1.6, S.at('toy') - 0.4);
  const Pa = L.person(x + 300, y + 860, 2.0, S.at('parent') - 0.6, { kind: 'neutral', look: [1, 0.3], hair: 'long', k: 0.4 });
  L.react(Pa, S.at('scared') - 0.2, { kind: 'shock', look: [1, 0.3] }); L.react({ head: Bb.head }, S.at('scared') + 0.3, { kind: 'worry', look: [-1, 0] });
  L.fatArrow(x + 820, y + 470, x + 560, S.at('back') - 0.4, { col: L.GRY2 }); L.TXT('holds back: a lot', x + 690, y + 410, 38, { f: 'KB', align: 'center' }, S.at('back') - 0.2, 0.4);
  L.react(Pa, S.at('smiles') - 0.3, { kind: 'smile', look: [1, 0.3] });
  L.inkArrow([[x + 1060, y + 560], [x + 1160, y + 560]], { w: 4 }, S.at('closer') - 0.2, 0.2); L.TXT('moves closer: a little', x + 1220, y + 500, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('closer') - 0.1, 0.4);
});
def(LONG, 'c2d', blk(2, 4), { purpose: 'the survival explanation: missing a good thing (berries, warm afternoon) = small loss; missing a danger = the last mistake', shot: 'pan right; an ancestor doodle walks past a berry bush (small shrug), then a second bush with glowing eyes; the ancestor freezes; push on the eyes', sfx: 'footsteps; a rustle; a low drone on "danger"' }, (S, L) => {
  const [x, y] = blk(2, 4);
  L.TXT('survival?', x + 800, y + 100, 60, { f: 'KB', align: 'center' }, S.at('survival') - 0.3, 0.4);
  bush(L, x + 320, y + 700, 1.6, S.at('berry') - 0.5, { berries: true });
  const A = L.person(x + 640, y + 780, 1.6, S.at('ancestors') - 0.4, { pose: 'shrug', kind: 'content', look: [-1, 0], hair: 'messy', k: 0.4 });
  L.TXT('small loss', x + 470, y + 430, 46, { f: 'KB', align: 'center' }, S.at('loss') - 0.3, 0.4);
  L.MRK([L.ell(x + 1050, y + 300, 90, 60, 0, L.TAU, 30)], { col: L.YEL, w: 12, edge: false }, S.at('afternoon') - 0.3, 0.1); L.TXT('warm afternoon', x + 1050, y + 400, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('afternoon') - 0.1, 0.4);
  bush(L, x + 1260, y + 780, 1.5, S.at('danger') - 0.5, { eyes: S.at('danger') });
  L.react(A, S.at('danger') + 0.2, { kind: 'shock', look: [1, 0] });
  L.TXT('the last mistake', x + 1260, y + 560, 46, { f: 'KB', align: 'center' }, S.at('last') - 0.2, 0.4);
});
def(LONG, 'c2e', blk(2, 5), { purpose: 'so heavier weighting of bad may have kept people alive; plausible but hard to test → a likely explanation, not a proven fact', shot: 'pan right; a little crowd of ancestors with a scale tipped to "bad"; a label LIKELY gets a yellow ring, PROVEN gets a dashed line; push on the labels', sfx: 'pen; a gentle tap on "likely"' }, (S, L) => {
  const [x, y] = blk(2, 5);
  crowd(L, x + 120, y + 200, 12, 4, 80, S.at('alive') - 0.8, 0.05);
  L.TXT('kept more people alive?', x + 260, y + 520, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('alive') - 0.3, 0.5);
  balance(L, x + 900, y + 760, 420, S.at('heavier') - 0.6, { ang: 0.28, h: 320, left: (px, py, t) => weight(L, px, py, 0.8, t, { col: L.YEL }), right: (px, py, t) => weight(L, px, py, 1.3, t, { label: 'bad' }) });
  card(L, x + 1180, y + 160, 380, 140, S.at('likely') - 0.4, { lines: [['likely', 56]], tint: 'rgba(255,205,40,0.35)' });
  L.box(x + 1180, y + 380, 380, 140, S.at('proven') - 0.4, 0.3, { r: 20, dash: [12, 10] }); L.TXT('proven', x + 1370, y + 470, 50, { f: 'KB', align: 'center', col: L.INK2 }, S.at('proven') - 0.2, 0.3);
  L.TXT('hard to test', x + 1370, y + 620, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('test') - 0.2, 0.4);
});
def(LONG, 'c2f', blk(2, 6), { purpose: 'simpler reason: bad = something needs fixing; compliment = keep going, criticism = change something; brain flags and replays it', shot: 'pan right; a green-light arrow "keep going" vs a wrench "change something"; a flag plants on the wrench and a small replay loop circles it; push on the flag', sfx: 'a light pluck; a clank; a flag flap' }, (S, L) => {
  const [x, y] = blk(2, 6);
  L.bubble(x + 120, y + 160, 560, 120, S.at('compliment') - 0.4, { text: 'nice work!', size: 50, tint: 'rgba(255,205,40,0.25)' });
  L.fatArrow(x + 160, y + 470, x + 640, S.at('going') - 0.4); L.TXT('keep going', x + 400, y + 590, 50, { f: 'KB', align: 'center' }, S.at('going') - 0.2, 0.4);
  L.bubble(x + 900, y + 160, 560, 120, S.at('criticism') - 0.4, { text: 'this part is weak', size: 46, tint: L.GRY2 });
  wrench(L, x + 1180, y + 480, 1.8, S.at('fixing') - 0.4); L.TXT('change something', x + 1180, y + 650, 50, { f: 'KB', align: 'center' }, S.at('change') - 0.2, 0.4);
  L.INK_(L.line(x + 1340, y + 380, x + 1340, y + 560), { w: 4, amp: 0.2, passes: 1 }, S.at('flags') - 0.3, 0.06); L.MST([[x + 1340, y + 380], [x + 1440, y + 410], [x + 1340, y + 440]], { w: 16, col: L.YEL }, S.at('flags') - 0.2, 0.15);
  L.loop(x + 1180, y + 480, 220, 140, S.at('replays') - 0.3, 0.6);
});
def(LONG, 'c2g', blk(2, 7, 1300, 800), { purpose: 'bridge: how many good things balance one bad? the "magic number"', shot: 'pan right; an empty balance scale, one grey weight drops in the right pan; a question mark over the empty left pan; hold', sfx: 'a heavy clunk; a rising pluck' }, (S, L) => {
  const [x, y] = blk(2, 7, 1300, 800);
  const Bl = balance(L, x + 650, y + 720, 520, S.t0, { ang: 0, h: 360 });
  Bl.tip(0.32, S.at('bad', 2) - 0.2);
  weight(L, x + 650 + Math.cos(0.32) * 260, y + 720 - 360 + Math.sin(0.32) * 260 + 118, 1.4, S.at('bad', 2), { label: 'bad' });
  L.qmark(x + 650 - Math.cos(0.32) * 260, y + 720 - 360 - Math.sin(0.32) * 260 + 60, 130, S.at('many') - 0.2);
  L.TXT('a magic number?', x + 650, y + 100, 60, { f: 'KB', align: 'center' }, S.at('magic') - 0.3, 0.4);
});

// ===== chapter 3: the magic ratio check =====
chapter(LONG, 'ch3', 3, 3, 'THE MAGIC RATIO CHECK');
def(LONG, 'c3a', blk(3, 1), { purpose: '5:1 from John Gottman, who filmed couples working through a disagreement', shot: 'pan right; "5 : 1" is written big; a camera on a tripod films a couple on a couch mid-disagreement; push on the couple', sfx: 'pen; a camera beep' }, (S, L) => {
  const [x, y] = blk(3, 1);
  bigNum(L, x + 300, y + 230, '5 : 1', 150, S.at('five') - 0.3, { hl: true });
  L.TXT('John Gottman', x + 300, y + 360, 48, { f: 'KB', align: 'center' }, S.at('gottman') - 0.3, 0.4);
  const cam = L.rrect(x + 160, y + 520, 160, 110, 14); L.FILL(cam, S.at('filmed') - 0.4); L.MRK([cam], { col: L.GRY2, w: 10 }, S.at('filmed') - 0.35, 0.05); L.INK_(cam, { closed: true, w: 3, amp: 0.2 }, S.at('filmed') - 0.4, 0.1);
  L.INK_(L.ell(x + 330, y + 575, 34, 34, 0, L.TAU, 20), { closed: true, w: 3, amp: 0.2 }, S.at('filmed') - 0.3, 0.06);
  for (const d of [-40, 0, 40]) L.INK_(L.line(x + 240, y + 630, x + 240 + d, y + 860), { w: 3, amp: 0.2, passes: 1 }, S.at('filmed') - 0.2, 0.05);
  couch(L, x + 700, y + 860, 700, S.at('couples') - 0.6);
  const A = L.person(x + 880, y + 800, 1.5, S.at('couples') - 0.4, { pose: 'sit', kind: 'angry', look: [1, 0], hair: 'tuft', k: 0.3 });
  const B = L.person(x + 1220, y + 800, 1.5, S.at('couples') - 0.2, { pose: 'sit', kind: 'worry', look: [-1, 0], hair: 'long', dir: -1, k: 0.3 });
  L.bubble(x + 820, y + 300, 460, 100, S.at('disagreement') - 0.4, { text: 'you always...', size: 40, tail: [A.head[0], A.head[1] - 40] });
});
def(LONG, 'c3b', blk(3, 2), { purpose: 'stable couples: ~5 positive moments (joke, smile, nod) per negative during conflict; divorce-bound couples closer to 1:1', shot: 'pan right; a tally board: five yellow marks with tiny icons (joke, smile, nod) vs one grey mark; below, a second board 1 vs 1 labelled "headed for divorce"; push on the 1:1', sfx: 'five quick tally scratches; one low scratch' }, (S, L) => {
  const [x, y] = blk(3, 2);
  L.TXT('stayed together', x + 380, y + 100, 46, { f: 'KB', align: 'center' }, S.at('together') - 0.3, 0.4);
  for (let i = 0; i < 5; i++) L.MST(L.line(x + 120 + i * 60, y + 170, x + 130 + i * 60, y + 320), { w: 14, col: L.YELD }, S.at('positive') - 0.3 + i * 0.1, 0.08);
  L.TXT('joke · smile · nod', x + 270, y + 380, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('joke') - 0.2, 0.6);
  L.MST(L.line(x + 560, y + 170, x + 570, y + 320), { w: 14, col: L.GRYD }, S.at('negative') - 0.2, 0.08); L.TXT(':', x + 470, y + 270, 80, { f: 'KB', align: 'center' }, S.at('every') - 0.1, 0.1);
  L.TXT('headed for divorce', x + 1100, y + 500, 46, { f: 'KB', align: 'center' }, S.at('divorce') - 0.3, 0.4);
  L.MST(L.line(x + 1000, y + 580, x + 1010, y + 720), { w: 14, col: L.YELD }, S.at('closer') - 0.2, 0.08); L.TXT(':', x + 1100, y + 670, 80, { f: 'KB', align: 'center' }, S.at('closer'), 0.1); L.MST(L.line(x + 1190, y + 580, x + 1200, y + 720), { w: 14, col: L.GRYD }, S.at('closer') + 0.1, 0.08);
  bigNum(L, x + 1100, y + 860, '≈ 1 : 1', 70, S.at('one') - 0.2);
});
def(LONG, 'c3c', blk(3, 3), { purpose: 'what 5:1 is and isn\'t: an average from couples arguing in a lab; not a rule of five compliments per criticism at work', shot: 'pan right; the 5:1 sits inside a lab frame "couples arguing"; an office scene beside it with "5 compliments = 1 criticism" crossed out; push on the cross', sfx: 'pen; a hard scratch' }, (S, L) => {
  const [x, y] = blk(3, 3);
  L.box(x + 80, y + 140, 640, 520, S.at('average') - 0.6, 0.3, { r: 20 });
  L.TXT('an average', x + 400, y + 260, 56, { f: 'KB', align: 'center' }, S.at('average') - 0.3, 0.4);
  L.TXT('couples, arguing, in a lab', x + 400, y + 360, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('lab') - 0.4, 0.5);
  bigNum(L, x + 400, y + 560, '5 : 1', 100, S.at('real') - 0.3);
  desk(L, x + 920, y + 600, 560, S.at('work') - 1.0);
  laptop(L, x + 1200, y + 600, 1.2, S.at('work') - 0.8);
  L.TXT('5 compliments = 1 criticism', x + 1200, y + 260, 44, { f: 'KB', align: 'center' }, S.at('compliments') - 0.4, 0.6);
  L.INK_(L.line(x + 920, y + 250, x + 1480, y + 240), { w: 6, amp: 0.4, passes: 1, col: L.YELD }, S.at('never') - 0.1, 0.12);
  L.TXT('never the rule', x + 1200, y + 380, 44, { f: 'PH', align: 'center', col: L.INK2 }, S.at('rule') - 0.2, 0.4);
});
def(LONG, 'c3d', blk(3, 4), { purpose: '2005: the "positivity ratio": flourishing people have about 3 positive emotions per negative (2.9013)', shot: 'pan right; year tag; a flourishing plant beside "≈ 3 : 1"; then "2.9013" written precisely with a magnifier; push on the decimals', sfx: 'pen; a squeaky precise tick per digit' }, (S, L) => {
  const [x, y] = blk(3, 4);
  tag(L, x + 260, y + 100, '2005', 72, S.at('thousand') - 0.4, { tint: L.YEL });
  L.TXT('"the positivity ratio"', x + 820, y + 120, 54, { f: 'KB', align: 'center' }, S.at('positivity') - 0.4, 0.6);
  const pot = [[x + 220, y + 820], [x + 200, y + 680], [x + 400, y + 680], [x + 380, y + 820]]; L.FILL(pot, S.at('flourish') - 0.5); L.MRK([pot], { col: 'rgba(190,110,70,0.4)', w: 12 }, S.at('flourish') - 0.45, 0.06); L.INK_(pot, { closed: true, w: 3, amp: 0.3 }, S.at('flourish') - 0.5, 0.1);
  L.INK_(L.bez([x + 300, y + 680], [x + 290, y + 560], [x + 320, y + 480], [x + 300, y + 380]), { w: 4, amp: 0.3, passes: 1 }, S.at('flourish') - 0.4, 0.15);
  for (let i = 0; i < 4; i++) { const lf = L.ell(x + 300 + (i % 2 ? 50 : -50), y + 600 - i * 60, 50, 22, 0, L.TAU, 20, i % 2 ? -0.5 : 0.5); L.FILL(lf, S.at('flourish') - 0.2 + i * 0.06); L.MRK([lf], { col: 'rgba(90,150,80,0.4)', w: 10 }, S.at('flourish') - 0.15 + i * 0.06, 0.04); L.INK_(lf, { closed: true, w: 2.4, amp: 0.2, passes: 1 }, S.at('flourish') - 0.2 + i * 0.06, 0.05); }
  bigNum(L, x + 820, y + 400, '≈ 3 : 1', 110, S.at('three') - 0.3);
  L.TXT('positive : negative', x + 820, y + 480, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('emotions') - 0.2, 0.4);
  bigNum(L, x + 1180, y + 720, '2.9013', 120, S.at('point') - 0.4, { hl: true }); L.TXT('exactly?', x + 1180, y + 820, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('exact') - 0.2, 0.3);
});
def(LONG, 'c3e', blk(3, 5), { purpose: 'the number came from fluid-dynamics math (moving air and water); it spread everywhere (books, workshops, talks)', shot: 'pan right; streamlines bend round an obstacle; then the number hops onto a book, a workshop flipchart and a stage; push on the stage', sfx: 'a whoosh of air; three paper slaps' }, (S, L) => {
  const [x, y] = blk(3, 5);
  flow(L, x + 100, y + 160, 700, 320, S.at('fluid') - 0.5, 1.0);
  L.TXT('fluid dynamics: air + water', x + 450, y + 600, 44, { f: 'KB', align: 'center' }, S.at('water') - 0.6, 0.6);
  book(L, x + 1000, y + 300, 1.3, S.at('books') - 0.4, { text: '2.9' });
  const fc = [[x + 1180, y + 180], [x + 1380, y + 180], [x + 1380, y + 420], [x + 1180, y + 420]]; L.FILL(fc, S.at('workshops') - 0.4); L.INK_(fc, { closed: true, w: 2.8, amp: 0.3 }, S.at('workshops') - 0.4, 0.1); L.TXT('2.9 : 1', x + 1280, y + 320, 44, { f: 'KB', align: 'center' }, S.at('workshops') - 0.2, 0.2);
  L.INK_(L.line(x + 1220, y + 420, x + 1200, y + 520), { w: 3, amp: 0.2, passes: 1 }, S.at('workshops') - 0.3, 0.04); L.INK_(L.line(x + 1340, y + 420, x + 1360, y + 520), { w: 3, amp: 0.2, passes: 1 }, S.at('workshops') - 0.3, 0.04);
  L.stage(x + 900, y + 820, 600, S.at('talks') - 0.5);
  L.person(x + 1200, y + 720, 1.2, S.at('talks') - 0.3, { pose: 'point', kind: 'grin', look: [0, 0.3], hair: 'cap', k: 0.3 });
  L.TXT('everywhere', x + 1180, y + 110, 48, { f: 'KB', align: 'center' }, S.at('everywhere') - 0.2, 0.4);
});
def(LONG, 'c3f', blk(3, 6), { purpose: '2013: a part-time grad student, a physicist and a psychologist checked the math; the equations didn\'t fit emotions; no real support', shot: 'pan right; year tag; three people around a chalkboard of equations, one with a pencil behind the ear; red-pen (yellow) marks circle the equations; NO SUPPORT stamp; push on the stamp', sfx: 'chalk taps; a stamp thump' }, (S, L) => {
  const [x, y] = blk(3, 6);
  tag(L, x + 260, y + 100, '2013', 72, S.at('thirteen') - 0.4, { tint: L.YEL });
  const bd = [[x + 760, y + 120], [x + 1460, y + 120], [x + 1460, y + 520], [x + 760, y + 520]]; L.FILL(bd, S.at('math') - 0.6, 'rgba(60,70,64,0.92)'); L.INK_(bd, { closed: true, w: 3.4, amp: 0.3 }, S.at('math') - 0.6, 0.12);
  ['dx/dt = a(y - x)', 'dy/dt = rx - y - xz', 'dz/dt = xy - bz'].forEach((t, i) => L.TXT(t, x + 1110, y + 230 + i * 100, 46, { f: 'PH', align: 'center', col: '#f4f1e8' }, S.at('math') - 0.3 + i * 0.2, 0.4));
  [['grad student', 'student', 'curly'], ['physicist', 'physicist', 'messy'], ['psychologist', 'psychologist', 'bun']].forEach(([t, w, hair], i) => { L.person(x + 180 + i * 220, y + 820, 1.3, S.at(w) - 0.4, { pose: i === 1 ? 'point' : 'stand', kind: 'think', look: [1, -0.3], hair, k: 0.3 }); L.TXT(t, x + 180 + i * 220, y + 880, 32, { f: 'PH', align: 'center', col: L.INK2 }, S.at(w) - 0.2, 0.3); });
  L.loop(x + 1110, y + 330, 360, 160, S.at('verdict') - 0.2, 0.5);
  stamp(L, x + 1110, y + 720, 'NO REAL SUPPORT', 54, S.at('support') - 0.4);
});
def(LONG, 'c3g', blk(3, 7), { purpose: 'the journal withdrew the modelling part; one author agreed the model was wrong, still argues more positive emotion tends to be better', shot: 'pan right; the 2005 paper drawn with its model section torn out and labelled WITHDRAWN; an author doodle nods at "model wrong" and points to "more positive ≈ better"; push on the torn section', sfx: 'a paper tear; a soft pluck on "better"' }, (S, L) => {
  const [x, y] = blk(3, 7);
  const pp = [[x + 120, y + 120], [x + 620, y + 120], [x + 620, y + 820], [x + 120, y + 820]]; L.FILL(pp, S.at('journal') - 0.5); L.dropShadow(pp, 8, 9, S.at('journal') - 0.4, 0.06); L.INK_(pp, { closed: true, w: 3, amp: 0.3 }, S.at('journal') - 0.5, 0.12);
  L.TXT('2005 paper', x + 370, y + 190, 40, { f: 'KB', align: 'center' }, S.at('journal') - 0.3, 0.3);
  for (let i = 0; i < 4; i++) L.INK_(L.line(x + 160, y + 250 + i * 40, x + 580 - (i % 2) * 60, y + 250 + i * 40), { w: 1.8, amp: 0.4, passes: 1, alpha: 0.7 }, S.at('journal') - 0.2 + i * 0.03, 0.04);
  const tear = [[x + 140, y + 440], [x + 600, y + 440], [x + 580, y + 470], [x + 600, y + 500], [x + 590, y + 700], [x + 140, y + 700]]; L.INK_(tear, { closed: true, w: 2.6, amp: 0.8, passes: 1, dash: [12, 10] }, S.at('withdrew') - 0.3, 0.2);
  L.MRK([tear], { col: L.GRY2, w: 14, edge: false }, S.at('withdrew') - 0.1, 0.15); L.TXT('the model', x + 370, y + 560, 44, { f: 'KB', align: 'center' }, S.at('model') - 0.3, 0.3);
  stamp(L, x + 370, y + 640, 'WITHDRAWN', 48, S.at('withdrew') + 0.2);
  const A = L.person(x + 960, y + 840, 1.7, S.at('authors') - 0.5, { pose: 'point', kind: 'neutral', look: [1, -0.2], hair: 'long', k: 0.3 });
  L.bubble(x + 820, y + 250, 420, 100, S.at('wrong') - 0.4, { text: 'the model was wrong', size: 38, tail: [A.head[0], A.head[1] - 40] });
  L.react(A, S.at('argues') - 0.3, { kind: 'smile', look: [1, -0.2] });
  card(L, x + 1140, y + 420, 420, 200, S.at('positive') - 0.4, { lines: [['more positive', 42], ['tends to be better', 34, 'PH']] });
});
def(LONG, 'c3h', blk(3, 8), { purpose: 'honest summary: direction solid (bad weighs more); the exchange rate depends on the situation; nobody can sell one precise number', shot: 'pan right; SOLID arrow pointing to the heavy side; an exchange-rate board with "?" flipping in each row (work, family, friends); a price tag "1 magic number" crossed; push on the board', sfx: 'a firm tap; split-flap clicks; a scratch' }, (S, L) => {
  const [x, y] = blk(3, 8);
  card(L, x + 80, y + 120, 520, 200, S.at('direction') - 0.4, { lines: [['the direction:', 36, 'PH'], ['SOLID', 70]], tint: 'rgba(255,205,40,0.35)' });
  L.TXT('bad usually weighs more', x + 340, y + 400, 40, { f: 'KB', align: 'center' }, S.at('weighs') - 0.3, 0.5);
  const bd = [[x + 760, y + 120], [x + 1460, y + 120], [x + 1460, y + 560], [x + 760, y + 560]]; L.FILL(bd, S.at('exchange') - 0.5); L.MRK([bd], { col: L.GRY2, w: 14 }, S.at('exchange') - 0.45, 0.08); L.INK_(bd, { closed: true, w: 3, amp: 0.3 }, S.at('exchange') - 0.5, 0.12);
  L.TXT('EXCHANGE RATE', x + 1110, y + 190, 44, { f: 'KB', align: 'center' }, S.at('rate') - 0.3, 0.4);
  ['at work', 'at home', 'with friends'].forEach((t, i) => { L.TXT(t, x + 900, y + 290 + i * 90, 38, { f: 'PH', align: 'left' }, S.at('situation') - 0.4 + i * 0.12, 0.3); L.TXT('? : 1', x + 1330, y + 290 + i * 90, 44, { f: 'KB', align: 'center' }, S.at('situation') - 0.2 + i * 0.12, 0.2); });
  const tg = [[x + 300, y + 620], [x + 700, y + 620], [x + 760, y + 690], [x + 700, y + 760], [x + 300, y + 760]]; L.FILL(tg, S.at('selling') - 0.4); L.INK_(tg, { closed: true, w: 3, amp: 0.3 }, S.at('selling') - 0.4, 0.12);
  L.TXT('one precise number', x + 510, y + 705, 40, { f: 'KB', align: 'center' }, S.at('precise') - 0.3, 0.4);
  L.INK_(L.line(x + 280, y + 720, x + 760, y + 660), { w: 6, amp: 0.4, passes: 1, col: L.YELD }, S.at('deliver') - 0.4, 0.12);
});
def(LONG, 'c3i', blk(3, 9, 1300, 800), { purpose: 'bridge: one place where good wins over time: your memory', shot: 'pan right; the balance scale slowly tips the other way; a memory cloud above; hold', sfx: 'a slow creak; a bright pluck on "memory"' }, (S, L) => {
  const [x, y] = blk(3, 9, 1300, 800);
  const Bl = balance(L, x + 650, y + 760, 500, S.t0, { ang: 0.3, h: 330, right: (px, py, t) => weight(L, px, py, 1.3, t, { label: 'bad' }), left: (px, py, t) => weight(L, px, py, 1.0, t, { col: L.YEL, label: 'good' }) });
  Bl.tip(-0.25, S.at('wins') - 0.3);
  cloud(L, x + 650, y + 130, 520, 170, S.at('memory') - 0.6, { tint: 'rgba(255,205,40,0.25)' }); L.TXT('memory', x + 650, y + 150, 56, { f: 'KB', align: 'center' }, S.at('memory') - 0.3, 0.3);
});

// ===== chapter 4: why the sting fades =====
chapter(LONG, 'ch4', 4, 4, 'WHY THE STING FADES');
def(LONG, 'c4a', blk(4, 1), { purpose: 'Walker + 2 colleagues, 2003: studies where people wrote down real events and rated the feelings, then and later', shot: 'pan right; year tag; a person writing in a diary; two rating sliders "then" and "later" appear beside the page; push on the sliders', sfx: 'pen on paper; two slider clicks' }, (S, L) => {
  const [x, y] = blk(4, 1);
  tag(L, x + 260, y + 100, '2003', 72, S.at('three') - 0.4, { tint: L.YEL }); L.TXT('Richard Walker + 2 colleagues', x + 360, y + 200, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('walker') - 0.2, 0.5);
  desk(L, x + 100, y + 680, 640, S.at('wrote') - 1.0);
  const P = L.person(x + 300, y + 860, 1.8, S.at('wrote') - 0.8, { pose: 'sit', kind: 'think', look: [1, 0.3], hair: 'bun', k: 0.4, reach2: [x + 470, y + 660] });
  const dy = [[x + 450, y + 640], [x + 640, y + 640], [x + 660, y + 676], [x + 430, y + 676]]; L.FILL(dy, S.at('wrote') - 0.4); L.INK_(dy, { closed: true, w: 2.6, amp: 0.2, passes: 1 }, S.at('wrote') - 0.4, 0.08);
  L.TXT('real events', x + 550, y + 560, 40, { f: 'KB', align: 'center' }, S.at('events') - 0.2, 0.3);
  [['at the time', 'time', 0.85], ['later', 'later', 0.45]].forEach(([t, w, v], i) => { const yy = y + 340 + i * 220; L.TXT(t, x + 1100, yy - 50, 40, { f: 'KB', align: 'center' }, S.at(w) - 0.3, 0.3); L.INK_(L.line(x + 860, yy, x + 1340, yy), { w: 3, amp: 0.3, passes: 1 }, S.at(w) - 0.2, 0.08); const k = L.ell(x + 860 + 480 * v, yy, 22, 22, 0, L.TAU, 18); L.FILL(k, S.at(w)); L.MRK([k], { col: L.YEL, w: 10 }, S.at(w) + 0.04, 0.04); L.INK_(k, { closed: true, w: 2.6, amp: 0.1, passes: 1 }, S.at(w), 0.05); });
  L.TXT('how strong?', x + 1100, y + 800, 44, { f: 'PH', align: 'center', col: L.INK2 }, S.at('strong') - 0.2, 0.3);
});
def(LONG, 'c4b', blk(4, 2), { purpose: 'both faded; bad feelings faded faster than good ones', shot: 'pan right; the fading chart: axes, then the yellow good line falls slowly and the grey bad line falls fast (drawn on "faster"); push on the gap', sfx: 'two long marker strokes, the second quicker' }, (S, L) => {
  const [x, y] = blk(4, 2);
  fadeChart(L, x + 160, y + 780, 1280, 620, S.at('both') - 0.5, { tg: S.at('faded') - 0.3, tb: S.at('faster') - 0.6, d: 1.4, ls: 40, lw: 12 });
});
def(LONG, 'c4c', blk(4, 3), { purpose: 'the name: fading affect bias (affect = feeling); the memory stays, the sting drains faster than the warmth', shot: 'pan right; the term is lettered with "affect = feeling" footnote; the review sheet stays sharp while a grey sting-cloud above it drains away; a warm sun memory keeps its glow; push on the draining cloud', sfx: 'pen; a slow drain gurgle' }, (S, L) => {
  const [x, y] = blk(4, 3);
  tag(L, x + 800, y + 110, 'the fading affect bias', 62, S.at('fading') - 0.4, { tint: L.YEL });
  L.TXT('affect = feeling', x + 800, y + 220, 42, { f: 'PH', align: 'center', col: L.INK2 }, S.at('affect', 2) - 0.2, 0.4);
  review(L, x + 200, y + 420, 300, 420, S.at('remember') - 0.6, { bt: S.at('review') - 0.3 });
  cloud(L, x + 350, y + 330, 280, 120, S.at('sting') - 0.4, { tint: L.GRYD });
  L.addEl(S.at('drains') - 0.2, 1.2, 'fill', p => { const c = L.G.ctx; c.save(); c.globalAlpha = L.eo(p) * 0.85; c.fillStyle = L.PAPER; c.beginPath(); c.ellipse(x + 350, y + 330, 165, 80, 0, 0, L.TAU); c.fill(); c.restore(); }, [x + 170, y + 240, x + 530, y + 420]);
  L.INK_(L.ell(x + 350, y + 330, 150, 70, 0, L.TAU, 30), { closed: true, w: 2, amp: 0.8, passes: 1, dash: [8, 10], alpha: 0.5 }, S.at('drains') + 1.0, 0.2);
  L.TXT('memory stays', x + 350, y + 900, 40, { f: 'KB', align: 'center' }, S.at('still') - 0.2, 0.4);
  photo(L, x + 1000, y + 420, 340, 260, 'good', S.at('warmth') - 0.5); L.MRK([L.ell(x + 1170, y + 550, 220, 170, 0, L.TAU, 30)], { col: 'rgba(255,205,40,0.25)', w: 18, edge: false }, S.at('warmth') - 0.2, 0.3);
  L.TXT('the warmth lasts longer', x + 1170, y + 780, 40, { f: 'KB', align: 'center' }, S.at('day') - 0.4, 0.5);
});
def(LONG, 'c4d', blk(4, 4), { purpose: 'their paper title "Life is pleasant—and memory helps to keep it that way!"; later studies, different methods, same pattern', shot: 'pan right; the paper title written on a card; then four small study cards each with the same mini fade-chart pop in; push on the row', sfx: 'pen; four ticks' }, (S, L) => {
  const [x, y] = blk(4, 4);
  L.box(x + 140, y + 120, 1320, 260, S.at('title') - 0.4, 0.3, { r: 20, tint: 'rgba(255,205,40,0.25)' });
  L.TXT('"Life is pleasant... and memory', x + 800, y + 230, 54, { f: 'KB', align: 'center' }, S.at('life') - 0.3, 0.7); L.TXT('helps to keep it that way!"', x + 800, y + 320, 54, { f: 'KB', align: 'center' }, S.at('helps') - 0.3, 0.6);
  for (let i = 0; i < 4; i++) { const cx = x + 260 + i * 360, t = S.at('studies') - 0.3 + i * 0.25; L.box(cx - 150, y + 480, 300, 260, t, 0.2, { r: 14 }); fadeChart(L, cx - 120, y + 700, 240, 180, t + 0.1, { labels: false, ylab: ' ', xlab: ' ', d: 0.5, lw: 6, tg: t + 0.15, tb: t + 0.25 }); L.check(cx, y + 800, 1.6, S.at('pattern') - 0.2 + i * 0.1); }
  L.TXT('different methods, same pattern', x + 800, y + 880, 42, { f: 'PH', align: 'center', col: L.INK2 }, S.at('methods') - 0.2, 0.6);
});
def(LONG, 'c4e', blk(4, 5), { purpose: 'caveat: with symptoms of depression the fading is weaker; bad memories hold their sting longer → persistent low mood deserves real help', shot: 'pan right; the fade chart redrawn with the grey line staying high (dashed); a figure under a small grey cloud; a support hand reaches in; push on the support', sfx: 'a low note; a warm chord on "help"' }, (S, L) => {
  const [x, y] = blk(4, 5);
  L.TXT('a caveat', x + 300, y + 110, 54, { f: 'KB', align: 'center' }, S.at('caveat') - 0.3, 0.4);
  L.INK_(L.line(x + 120, y + 640, x + 760, y + 640), { w: 3.4, amp: 0.4 }, S.at('depression') - 0.6, 0.14); L.INK_(L.line(x + 120, y + 640, x + 120, y + 240), { w: 3.4, amp: 0.4 }, S.at('depression') - 0.5, 0.14);
  const P = []; for (let q = 0; q <= 40; q++) { const u = q / 40; P.push([x + 140 + 600 * u, y + 640 - 360 * (0.55 + 0.45 * Math.exp(-1.2 * u))]); } L.MST(P, { w: 10, col: L.GRYD, amp: 0.5 }, S.at('weaker') - 0.4, 1.2);
  L.TXT('the sting stays longer', x + 440, y + 740, 40, { f: 'KB', align: 'center' }, S.at('longer') - 0.3, 0.5);
  const F = L.person(x + 1100, y + 820, 1.7, S.at('symptoms') - 0.3, { kind: 'sad', look: [0, 0.4], hair: 'tuft', k: 0.4 });
  cloud(L, F.head[0], F.head[1] - 150, 220, 90, S.at('mood') - 0.5, { tint: L.GRY2 });
  const H = L.person(x + 1380, y + 820, 1.7, S.at('help') - 1.0, { pose: 'point', kind: 'smile', look: [-1, 0], hair: 'long', dir: -1, k: 0.4, reach2: [F.x + 50, F.y - 130 * 1.7] });
  L.TXT('real help', x + 1240, y + 900, 44, { f: 'KB', align: 'center' }, S.at('help') - 0.2, 0.3);
});
def(LONG, 'c4f', blk(4, 6), { purpose: 'second twist: with age, attention and memory lean positive (the positivity effect); one explanation: when time feels shorter, focus on what is meaningful', shot: 'pan right; an older person with a cane looks at a photo wall where the sunny photos get bigger; an hourglass with less sand on top; push on the sunny photos', sfx: 'a gentle pluck per photo; sand trickle' }, (S, L) => {
  const [x, y] = blk(4, 6);
  tag(L, x + 800, y + 100, 'the positivity effect', 58, S.at('positivity') - 0.4, { tint: L.YEL });
  const O = L.person(x + 300, y + 860, 1.9, S.at('older') - 0.5, { pose: 'stand', kind: 'content', look: [1, -0.3], hair: 'messy', k: 0.4 }); cane(L, O, S.at('older') - 0.2);
  [['good', 0.2, 1.2], ['bad', 0.5, 0.8], ['good', 0.75, 1.3], ['good', 0.95, 1.0]].forEach(([k, u, sc], i) => photo(L, x + 560 + u * 500, y + 260 + (i % 2) * 260, 180 * sc, 140 * sc, k, S.at('attention') - 0.4 + i * 0.15));
  L.TXT('leaning positive', x + 900, y + 760, 42, { f: 'KB', align: 'center' }, S.at('leaning') - 0.3, 0.4);
  hourglass(L, x + 1420, y + 620, 1.8, S.at('shorter') - 0.5);
  L.TXT('time feels shorter: focus on what matters', x + 1000, y + 900, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('meaningful') - 0.8, 0.8);
});
def(LONG, 'c4g', blk(4, 7), { purpose: 'sum-up: bad is stronger in the moment (grab, flag, replay); with time the weight comes off; the review line will feel different in a year', shot: 'pan right; three verbs stamp in a row; then the review sheet on a calendar flipping forward 12 months while its grey line fades to light; push on the faded line', sfx: 'three taps; calendar flips; a soft exhale pluck' }, (S, L) => {
  const [x, y] = blk(4, 7);
  ['grabs', 'flags', 'replays'].forEach((w, i) => tag(L, x + 240 + i * 300, y + 130, w, 50, S.at(w) - 0.2));
  L.TXT('in the moment', x + 540, y + 250, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('moment') - 0.3, 0.4);
  for (let i = 0; i < 4; i++) { const c = [[x + 900 + i * 12, y + 300 - i * 12], [x + 1260 + i * 12, y + 300 - i * 12], [x + 1260 + i * 12, y + 600 - i * 12], [x + 900 + i * 12, y + 600 - i * 12]]; L.FILL(c, S.at('time') - 0.3 + i * 0.15); L.INK_(c, { closed: true, w: 2.6, amp: 0.3, passes: 1 }, S.at('time') - 0.3 + i * 0.15, 0.06); }
  L.TXT('+12 months', x + 1126, y + 470, 50, { f: 'KB', align: 'center' }, S.at('year') - 0.5, 0.4);
  const R = review(L, x + 200, y + 360, 360, 500, S.at('needs') - 1.2, { bt: S.at('needs') - 0.6, badCol: 'rgba(120,120,120,0.18)' });
  L.TXT('lighter', x + 720, y + 790, 50, { f: 'KB', align: 'center' }, S.at('weight') - 0.2, 0.3); L.inkArrow([[x + 640, y + 800], [x + 580, y + 800]], { w: 4 }, S.at('weight'), 0.15);
});
def(LONG, 'c4h', blk(4, 8, 1300, 800), { purpose: 'bridge: you don\'t have to just wait; a few research-backed things', shot: 'pan right; a waiting chair with a clock, then a small toolkit opens; hold', sfx: 'a clock tick; a latch click' }, (S, L) => {
  const [x, y] = blk(4, 8, 1300, 800);
  chair(L, x + 300, y + 700, 1.8, S.t0 + 0.1); L.clock(x + 300, y + 220, 90, S.at('wait') - 0.4);
  L.INK_(L.line(x + 180, y + 360, x + 420, y + 600), { w: 6, amp: 0.4, passes: 1, col: L.YELD }, S.at('wait') + 0.2, 0.12);
  const tb = [[x + 700, y + 700], [x + 700, y + 480], [x + 1160, y + 480], [x + 1160, y + 700]]; L.FILL(tb, S.at('few') - 0.4); L.MRK([tb], { col: L.YEL, w: 14 }, S.at('few') - 0.35, 0.08); L.INK_(tb, { closed: true, w: 3, amp: 0.3 }, S.at('few') - 0.4, 0.12);
  L.INK_(L.quad([x + 860, y + 480], [x + 930, y + 400], [x + 1000, y + 480]), { w: 4, amp: 0.2, passes: 1 }, S.at('few') - 0.2, 0.06);
  L.TXT('what the research points to', x + 930, y + 790, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('points') - 0.3, 0.5);
});

// ===== chapter 5: what you can try =====
chapter(LONG, 'ch5', 5, 5, 'WHAT YOU CAN TRY');
def(LONG, 'c5a', blk(5, 1, 1300, 800), { purpose: 'honest note: ideas grounded in research, not a cure, not a guarantee', shot: 'pan right; a notepad with three blank numbered lines; "not a cure · not a guarantee" underneath; slow push', sfx: 'pen' }, (S, L) => {
  const [x, y] = blk(5, 1, 1300, 800);
  notepad(L, x + 300, y + 80, 700, 440, S.at('ideas') - 0.6, ['idea 1', 'idea 2', 'idea 3'], { size: 44, lh: 110 });
  L.TXT('not a cure · not a guarantee', x + 650, y + 680, 50, { f: 'KB', align: 'center' }, S.at('cure') - 0.5, 0.7);
});
def(LONG, 'c5b', blk(5, 2), { purpose: 'idea 1: name the weight; the comment isn\'t bigger, just heavier on your scale; is something useful in it? keep that part, else let it be just weight', shot: 'pan right; "you" holds the bad-comment weight; it is placed on a scale and labelled "extra weight"; a sieve keeps one useful nugget, the rest drops away; push on the nugget', sfx: 'a clunk; a sieve shake; a bright pluck on "keep"' }, (S, L) => {
  const [x, y] = blk(5, 2);
  numDot(L, x + 120, y + 100, 1, S.at('one') - 0.3, 44); L.TXT('name the weight', x + 480, y + 120, 60, { f: 'KB', align: 'center' }, S.at('name') - 0.2, 0.4);
  const P = L.person(x + 300, y + 860, 1.9, S.at('criticism') - 0.6, { pose: 'hold', kind: 'think', look: [1, 0], hair: 'tuft', you: true, k: 0.4 });
  weight(L, (P.hand[0][0] + P.hand[1][0]) / 2, P.hand[0][1] + 10, 0.9, S.at('drowning') - 0.4); L.TXT('one comment', P.head[0], P.head[1] - P.head[2] * 1.6, 38, { f: 'KB', align: 'center' }, S.at('drowning') - 0.2, 0.4);
  balance(L, x + 820, y + 860, 380, S.at('heavier') - 0.8, { ang: 0.3, h: 300, right: (px, py, t) => weight(L, px, py, 1.3, t, { label: '+extra' }) });
  L.TXT('not bigger, just heavier', x + 820, y + 320, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('bigger') - 0.2, 0.5);
  L.bubble(x + 1040, y + 200, 500, 100, S.at('useful') - 0.6, { text: 'anything useful in it?', size: 38 });
  const sv = L.ell(x + 1300, y + 520, 140, 40, 0, L.TAU, 30); L.FILL(sv, S.at('yes') - 0.4); L.INK_(sv, { closed: true, w: 3, amp: 0.3 }, S.at('yes') - 0.4, 0.1);
  for (let i = -3; i <= 3; i++) L.INK_(L.line(x + 1300 + i * 36, y + 500, x + 1300 + i * 36, y + 540), { w: 1.6, amp: 0.1, passes: 1, alpha: 0.6 }, S.at('yes') - 0.3, 0.03);
  star(L, x + 1300, y + 500, 30, S.at('keep') - 0.2); L.TXT('keep that part', x + 1300, y + 640, 40, { f: 'KB', align: 'center' }, S.at('keep') - 0.1, 0.4);
  for (let i = 0; i < 4; i++) L.INK_(L.line(x + 1240 + i * 40, y + 570, x + 1236 + i * 40, y + 640 + i * 10), { w: 2, amp: 0.2, passes: 1, dash: [6, 8], alpha: 0.6 }, S.at('weight', 2) - 0.2, 0.1);
  L.TXT('the rest: just weight', x + 1300, y + 760, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('weight', 2) - 0.1, 0.4);
});
def(LONG, 'c5c', blk(5, 3), { purpose: 'idea 2: share good news; Gable et al. 2004: telling someone boosted good feelings beyond the event itself, especially with an enthusiastic listener', shot: 'pan right; year tag; "you" tells a friend "I got the job!"; the friend lights up "tell me everything!"; a feeling meter over "you" rises past the event mark; push on the meter', sfx: 'pen; a bright pluck on "enthusiasm"' }, (S, L) => {
  const [x, y] = blk(5, 3);
  numDot(L, x + 120, y + 100, 2, S.at('two') - 0.3, 44); L.TXT("don't let good news pass in silence", x + 700, y + 120, 50, { f: 'KB', align: 'center' }, S.at('silence') - 0.5, 0.6);
  tag(L, x + 260, y + 240, '2004', 56, S.at('four') - 0.4, { tint: L.YEL }); L.TXT('Shelly Gable + colleagues', x + 300, y + 330, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('gable') - 0.2, 0.5);
  const A = L.person(x + 600, y + 860, 1.7, S.at('told') - 0.6, { pose: 'wave', kind: 'grin', look: [1, 0], hair: 'tuft', you: true, k: 0.4 });
  const B = L.person(x + 920, y + 860, 1.7, S.at('told') - 0.4, { kind: 'neutral', look: [-1, 0], hair: 'long', dir: -1, k: 0.4 });
  L.bubble(x + 380, y + 420, 340, 90, S.at('good', 2) - 0.4, { text: 'I got the job!', size: 38, tail: [A.head[0], A.head[1] - 40] });
  L.react(B, S.at('enthusiasm') - 0.4, { kind: 'grin', look: [-1, 0] });
  L.bubble(x + 840, y + 420, 380, 90, S.at('enthusiasm') - 0.3, { text: 'tell me everything!', size: 36, tint: 'rgba(255,205,40,0.25)', tail: [B.head[0], B.head[1] - 40] });
  thermo(L, x + 1350, y + 700, 360, 0.9, S.at('better') - 0.4, { label: 'how good it feels' });
  L.INK_(L.line(x + 1300, y + 700 - 360 * 0.55, x + 1460, y + 700 - 360 * 0.55), { w: 2, amp: 0.3, passes: 1, dash: [8, 8] }, S.at('beyond') - 0.2, 0.1); L.TXT('the event', x + 1500, y + 700 - 360 * 0.55 + 10, 30, { f: 'PH', col: L.INK2 }, S.at('event') - 0.1, 0.3);
});
def(LONG, 'c5d', blk(5, 4), { purpose: 'so: tell someone; when a friend shares good news, react like it matters, ask a question; gives the good thing more weight', shot: 'pan right; roles swap: the friend shares, "you" lean in with a question bubble; a small yellow weight drops onto the good side of a scale; push on the scale', sfx: 'a soft pluck; a light clink' }, (S, L) => {
  const [x, y] = blk(5, 4);
  const A = L.person(x + 300, y + 860, 1.7, S.at('friend') - 0.5, { pose: 'wave', kind: 'grin', look: [1, 0], hair: 'long', k: 0.4 });
  const B = L.person(x + 620, y + 860, 1.7, S.at('react') - 0.6, { pose: 'point', kind: 'smile', look: [-1, 0], hair: 'tuft', you: true, dir: -1, k: 0.4 });
  L.bubble(x + 80, y + 380, 360, 90, S.at('shares') - 0.3, { text: 'we got the house!', size: 36, tail: [A.head[0], A.head[1] - 40] });
  L.bubble(x + 520, y + 260, 420, 90, S.at('question') - 0.4, { text: 'how did it happen?!', size: 36, tint: 'rgba(255,205,40,0.25)', tail: [B.head[0], B.head[1] - 40] });
  balance(L, x + 1200, y + 820, 420, S.at('moment') - 0.6, { ang: 0.12, h: 320, left: (px, py, t) => { weight(L, px, py, 0.9, t, { col: L.YEL, label: 'good' }); weight(L, px, py - 54, 0.6, S.at('weight') - 0.2, { col: L.YEL, label: '+' }); }, right: (px, py, t) => weight(L, px, py, 1.1, t, { label: 'bad' }) });
  L.TXT('a little more weight', x + 1200, y + 330, 44, { f: 'KB', align: 'center' }, S.at('weight') - 0.1, 0.4);
});
def(LONG, 'c5e', blk(5, 5), { purpose: 'idea 3: write the good down; 2005 study: three good things each night for a week → happier for months; later studies smaller effects; a cheap way to add honey', shot: 'pan right; a bedside notebook gets three lines on seven nights (tally of moons); a calendar of months with small smiles; a "smaller effects" dashed note; the honey barrel gets one spoonful of honey back; push on the spoon', sfx: 'pen; a soft drip of honey' }, (S, L) => {
  const [x, y] = blk(5, 5);
  numDot(L, x + 120, y + 100, 3, S.at('three') - 0.3, 44); L.TXT('write the good down', x + 520, y + 120, 56, { f: 'KB', align: 'center' }, S.at('down') - 0.2, 0.4);
  tag(L, x + 260, y + 240, '2005', 56, S.at('five') - 0.4, { tint: L.YEL });
  notepad(L, x + 120, y + 330, 520, 420, S.at('wrote') - 0.6, ['went well', 'went well', 'went well'], { size: 40, lh: 100, it: [S.at('things') - 0.2, S.at('went') - 0.1, S.at('well') - 0.05] });
  for (let i = 0; i < 7; i++) moon(L, x + 720 + i * 70, y + 330, 22, S.at('night') - 0.2 + i * 0.06);
  L.TXT('7 nights', x + 930, y + 410, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('week') - 0.2, 0.3);
  L.TXT('happier for months', x + 930, y + 520, 44, { f: 'KB', align: 'center' }, S.at('months') - 0.4, 0.5);
  L.TXT('(later studies: smaller effects)', x + 930, y + 620, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('smaller') - 0.3, 0.5);
  barrel(L, x + 1350, y + 860, 1.5, S.at('honey') - 0.8, { fill: L.YEL, label: 'honey' });
  spoon(L, x + 1350, y + 440, 1.2, S.at('honey') - 0.4, { col: L.YEL }); drip(L, x + 1350, y + 470, y + 520, S.at('barrel') - 0.2, L.YELD);
});
def(LONG, 'c5f', blk(5, 6), { purpose: 'safety line: if the bad isn\'t fading (weeks of low mood, replaying that won\'t stop) → doctor or licensed therapist; taking the signal seriously', shot: 'pan right; two people talking calmly in two chairs; a small signal light turns on and is answered; slow push', sfx: 'soft pen; a gentle chord' }, (S, L) => {
  const [x, y] = blk(5, 6);
  chair(L, x + 300, y + 840, 1.7, S.at('talk') - 0.8); chair(L, x + 1300, y + 840, 1.7, S.at('talk') - 0.7, -1);
  const A = L.person(x + 320, y + 860, 1.8, S.at('talk') - 0.6, { pose: 'sit', kind: 'worry', look: [1, 0], hair: 'tuft', k: 0.4 });
  const B = L.person(x + 1280, y + 860, 1.8, S.at('doctor') - 0.5, { pose: 'sit', kind: 'smile', look: [-1, 0], hair: 'bun', dir: -1, k: 0.4 });
  L.TXT('doctor · licensed therapist', x + 800, y + 160, 50, { f: 'KB', align: 'center' }, S.at('therapist') - 0.5, 0.6);
  L.TXT('weeks of low mood · replaying that won\'t let up', x + 800, y + 260, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('weeks') - 0.3, 0.8);
  warnLight(L, x + 800, y + 440, 50, S.at('signal') - 0.4);
  L.react(A, S.at('seriously') - 0.2, { kind: 'content', look: [1, 0] });
  L.TXT('taking the signal seriously', x + 800, y + 600, 44, { f: 'KB', align: 'center' }, S.at('seriously') - 0.2, 0.5);
});

// ===== ending =====
def(LONG, 'end1', blk(0, 1), { purpose: 'payoff: whip back to the opening review and the drive home (callback to hook1)', shot: 'a long whip back up the page to the opening review sheet, then a slow push on the grey "needs improvement" line', sfx: 'long paper whoosh; the dull thud of the bad line returns', noAutoCam: true }, (S, L) => {
  const B = blk(0, 1), [x, y] = B, c = S.fit(B);
  S.cam(S.t0 - 0.2, (x + 800 + blk(5, 6)[0] + 800) / 2, (y + 450 + 5 * GY + 450) / 2, 0.13, 1.1, 'io');
  S.cam(S.t0 + 0.9, c.x, c.y, c.z, 1.2, 'io');
  S.cam(S.at('needs') - 0.8, x + 330, y + 700, c.z * 1.35, Math.max(1, S.end - S.at('needs') + 0.8), 'sin');
});
def(LONG, 'end2', blk(0, 5), { purpose: 'the lines to remember: weighed heavier, ancestors, ratios shaky, sting fades; the nine were real too', shot: 'whip right; four short tags appear; then the review sheet again with the nine ticks getting the yellow highlight one by one and the grey line drawn smaller; push on the nine', sfx: 'whoosh; four taps; nine light plucks', ease: 'q' }, (S, L) => {
  const [x, y] = blk(0, 5);
  [['weighs bad heavier', 'heavier'], ['ancestors', 'ancestors'], ['ratios: shaky', 'shakier'], ['sting fades', 'fades']].forEach(([t, w], i) => tag(L, x + 220 + (i % 2) * 420, y + 140 + Math.floor(i / 2) * 120, t, 38, S.at(w) - 0.3, i === 3 ? { tint: L.YEL } : {}));
  const R = review(L, x + 1000, y + 80, 520, 720, S.at('nine') - 1.4, { bt: S.at('nine') - 0.8, badCol: 'rgba(120,120,120,0.16)', tt: S.at('nine') - 1.2, dt: 0.04 });
  for (let i = 0; i < 9; i++) { const yy = y + 80 + 120 * (520 / 600) + i * ((720 - 230 * (520 / 600)) / 9) + ((720 - 230 * (520 / 600)) / 9) * 0.6; L.MRK([[[x + 1030, yy - 20], [x + 1440, yy - 20], [x + 1440, yy + 10], [x + 1030, yy + 10]]], { col: 'rgba(255,205,40,0.45)', w: 12, edge: false }, S.at('real') - 0.4 + i * 0.07, 0.08); }
  const P = L.person(x + 560, y + 900, 1.8, S.at('loud') - 0.5, { pose: 'stand', kind: 'think', look: [1, -0.2], hair: 'tuft', you: true, k: 0.4 });
  L.react(P, S.at('real') + 0.3, { kind: 'smile', look: [1, -0.2] });
  L.TXT('the nine were real too', x + 560, y + 520, 46, { f: 'KB', align: 'center' }, S.at('real') - 0.2, 0.5);
});
def(LONG, 'end3', blk(0, 6), { purpose: 'one specific comment question + one subscribe line', shot: 'pan right; the question card fills the frame', sfx: 'pen; a kalimba on "subscribe"' }, (S, L) => {
  const [x, y] = blk(0, 6);
  L.bubble(x + 160, y + 120, 1280, 330, S.t0 + 0.2, { tint: 'rgba(255,205,40,0.25)', tail: [x + 400, y + 560] });
  L.TXT("What's one piece of criticism", x + 800, y + 250, 58, { f: 'KB', align: 'center' }, S.at('criticism') - 0.6, 0.9);
  L.TXT('you still remember word for word?', x + 800, y + 350, 58, { f: 'KB', align: 'center' }, S.at('word') - 0.6, 0.8);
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
const SBW = 900, SBH = 1150, sblk = i => [i * 1050, 0, SBW, SBH];
const SHORT = {};
def(SHORT, 's1', sblk(0), { purpose: 'hook in the first second (EXP-overthinkingpad-001 TREATMENT: your-moment-first): "you" wince at a memory from five years ago, drawn in a thought cloud with a grey sting', shot: 'opens close on the wincing face from frame 0 (memory cloud already there); pull back as "5 years ago" is written and the question appears', sfx: 'a soft paper flick on frame 0; a low sting note', noAutoCam: true }, (S, L) => {
  const B = sblk(0), [x, y] = B, c = S.fit(B);
  S.cam(S.t0, x + 450, y + 560, c.z * 1.8, 0.01); S.cam(S.at('ago') - 0.3, c.x, c.y, c.z * 1.03, 1.4, 'io');
  const P = L.person(x + 450, y + 1050, 2.4, S.t0 - 1.2, { pose: 'hide', you: true, kind: 'worry', look: [0.3, -0.6], hair: 'tuft', k: 0.5 });
  cloud(L, x + 450, y + 260, 620, 300, S.t0 - 0.6, { tint: L.GRY2 });
  const A = L.person(x + 380, y + 360, 0.7, S.t0 - 0.4, { pose: 'arms_up', kind: 'shock', look: [1, 0], hair: 'tuft', k: 0.3 });
  cup(L, x + 520, y + 330, 0.5, S.t0 - 0.3); L.motion(x + 560, y + 300, 40, 3, S.t0 - 0.2);
  L.TXT('5 years ago', x + 450, y + 80, 56, { f: 'KB', align: 'center' }, S.at('five') - 0.3, 0.4);
  L.TXT('still stings?', x + 450, y + 560, 64, { f: 'KB', align: 'center' }, S.at('sting') - 0.3, 0.4);
});
def(SHORT, 's2', sblk(1), { purpose: 'probably not; the study: people wrote down real events, rated the feelings, then again later', shot: 'pan right; a diary with event lines; two rating sliders (then / later) slide down; push on the sliders', sfx: 'pen; two slider clicks' }, (S, L) => {
  const [x, y] = sblk(1);
  L.TXT('probably not', x + 450, y + 90, 60, { f: 'KB', align: 'center' }, S.at('probably') - 0.2, 0.4);
  notepad(L, x + 140, y + 160, 620, 400, S.at('psychologists') - 0.5, ['real event', 'real event', 'real event'], { size: 40, lh: 100, it: [S.at('write') - 0.3, S.at('real') - 0.2, S.at('events') - 0.1] });
  [['then', 'feelings', 0.85], ['later', 'later', 0.45]].forEach(([t, w, v], i) => { const yy = y + 700 + i * 200; L.TXT(t, x + 140, yy + 14, 44, { f: 'KB' }, S.at(w) - 0.3, 0.3); L.INK_(L.line(x + 320, yy, x + 780, yy), { w: 3, amp: 0.3, passes: 1 }, S.at(w) - 0.2, 0.08); const k = L.ell(x + 320 + 460 * v, yy, 24, 24, 0, L.TAU, 18); L.FILL(k, S.at(w)); L.MRK([k], { col: L.YEL, w: 10 }, S.at(w) + 0.04, 0.04); L.INK_(k, { closed: true, w: 2.6, amp: 0.1, passes: 1 }, S.at(w), 0.05); });
});
def(SHORT, 's3', sblk(2), { purpose: 'result: both faded, bad faded faster', shot: 'pan right; the fade chart: yellow good line falls slowly, grey bad line falls fast on "faster"; push on the gap', sfx: 'two marker strokes, the second quicker' }, (S, L) => {
  const [x, y] = sblk(2);
  fadeChart(L, x + 100, y + 820, 720, 620, S.at('both') - 0.4, { tg: S.at('faded') - 0.3, tb: S.at('faster') - 0.5, d: 1.1, ls: 40, lw: 12 });
  L.TXT('bad fades faster', x + 450, y + 960, 56, { f: 'KB', align: 'center' }, S.at('good') - 0.3, 0.4);
});
def(SHORT, 's4', sblk(3), { purpose: 'the name: fading affect bias; memory stays, the sting drains quicker than the warmth', shot: 'pan right; the term lettered; the grey sting cloud over the memory drains while the warm photo keeps its glow; push on the draining cloud', sfx: 'pen; a slow drain' }, (S, L) => {
  const [x, y] = sblk(3);
  tag(L, x + 450, y + 100, 'fading affect bias', 54, S.at('fading') - 0.4, { tint: L.YEL });
  cloud(L, x + 250, y + 420, 320, 200, S.at('remember') - 0.5, { tint: L.GRYD });
  L.addEl(S.at('drains') - 0.2, 1.0, 'fill', p => { const c = L.G.ctx; c.save(); c.globalAlpha = L.eo(p) * 0.85; c.fillStyle = L.PAPER; c.beginPath(); c.ellipse(x + 250, y + 420, 185, 120, 0, 0, L.TAU); c.fill(); c.restore(); }, [x + 50, y + 290, x + 450, y + 550]);
  L.TXT('the sting', x + 250, y + 640, 44, { f: 'KB', align: 'center' }, S.at('sting') - 0.2, 0.3);
  photo(L, x + 520, y + 330, 300, 220, 'good', S.at('warmth') - 0.5); L.MRK([L.ell(x + 670, y + 440, 200, 150, 0, L.TAU, 30)], { col: 'rgba(255,205,40,0.25)', w: 18, edge: false }, S.at('warmth') - 0.2, 0.3);
  L.TXT('the warmth', x + 670, y + 640, 44, { f: 'KB', align: 'center' }, S.at('warmth') - 0.1, 0.3);
});
def(SHORT, 's5', sblk(4), { purpose: 'in the moment bad weighs heavier; with time memory takes your side; if a bad memory isn\'t fading, talk to someone', shot: 'pan right; a balance tipped to bad; it slowly tips back (time); a small "talk to someone" card with two chairs; push on the card', sfx: 'a creak; a gentle chord' }, (S, L) => {
  const [x, y] = sblk(4);
  const Bl = balance(L, x + 450, y + 560, 440, S.at('moment') - 0.4, { ang: 0.3, h: 300, right: (px, py, t) => weight(L, px, py, 1.2, t, { label: 'bad' }), left: (px, py, t) => weight(L, px, py, 0.9, t, { col: L.YEL, label: 'good' }) });
  L.TXT('in the moment', x + 450, y + 90, 50, { f: 'KB', align: 'center' }, S.at('moment') - 0.2, 0.3);
  Bl.tip(-0.12, S.at('time') - 0.2);
  L.TXT('memory takes your side', x + 450, y + 660, 46, { f: 'KB', align: 'center' }, S.at('side') - 0.4, 0.5);
  chair(L, x + 240, y + 980, 1.0, S.at('talking') - 0.6); chair(L, x + 660, y + 980, 1.0, S.at('talking') - 0.5, -1);
  L.TXT('not fading? talk to someone', x + 450, y + 800, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('fading') - 0.3, 0.6);
});
def(SHORT, 's6', sblk(5), { purpose: 'loop back to the hook: the same memory cloud, now light; "you" relax', shot: 'pan right; the same memory cloud (spilled cup) drawn faint, the face changes from wince to a small smile; push on the face', sfx: 'the opening paper flick (loop); a warm pluck' }, (S, L) => {
  const [x, y] = sblk(5);
  const P = L.person(x + 450, y + 1050, 2.4, S.t0, { pose: 'stand', you: true, kind: 'worry', look: [0.3, -0.6], hair: 'tuft', k: 0.5 });
  L.INK_(L.ell(x + 450, y + 260, 300, 140, 0, L.TAU, 40), { closed: true, w: 2.4, amp: 1.2, passes: 1, dash: [10, 10], alpha: 0.6 }, S.t0 + 0.2, 0.3);
  const A = L.person(x + 380, y + 360, 0.7, S.t0 + 0.3, { pose: 'arms_up', kind: 'grin', look: [1, 0], hair: 'tuft', k: 0.3 }); cup(L, x + 520, y + 330, 0.5, S.t0 + 0.4);
  L.react(P, S.at('lighter') - 0.3, { kind: 'smile', look: [0, -0.4] });
  L.TXT('lighter', x + 450, y + 560, 72, { f: 'KB', align: 'center' }, S.at('lighter') - 0.2, 0.3);
});
def(SHORT, 's7', sblk(6), { purpose: 'one comment question', shot: 'pan right; hold on the question bubble', sfx: 'pen; closing kalimba' }, (S, L) => {
  const [x, y] = sblk(6);
  L.head(x + 450, y + 230, 90, S.t0 + 0.05, { you: true, kind: 'grin', look: [0, 0.3], hair: 'tuft', k: 0.5 });
  L.bubble(x + 60, y + 400, 780, 320, S.t0 + 0.2, { tint: 'rgba(255,205,40,0.25)', tail: [x + 450, y + 330] });
  L.TXT('a memory that used to sting...', x + 450, y + 520, 44, { f: 'KB', align: 'center' }, S.at('sting') - 0.4, 0.5);
  L.TXT('...and now makes you laugh?', x + 450, y + 620, 44, { f: 'KB', align: 'center' }, S.at('laugh') - 0.4, 0.6);
});

export default { long: { scenes: LONG }, short: { scenes: SHORT } };
