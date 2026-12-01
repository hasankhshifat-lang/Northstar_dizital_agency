// The Overthinking Pad, episode 2026-12-01: "Choice Overload: Why More Options Make Deciding Harder".
// Storyboard + drawings per scene (purpose, shot, sfx per scene). Row 0 = cold open (SCENE-FIRST, EXP-overthinkingpad-002
// control: Friday night, the couch and the TV grid of show tiles; the ending whips back to the couch), rows 1-5 = chapters 1-5.
// Recurring objects: the TV grid, the jam table (6 vs 24 jars), the four condition dials, the shortlist of three.
// Sound rule (owner, 2026-12-01): no whoosh / swoosh / paper rustle / riser transitions; camera moves stay silent or carry the music.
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
  def(F, id, B, { purpose: `chapter ${n} title`, shot: 'whip across the page to the numbered banner (a jump in thought)', sfx: 'silent move; one kalimba note', ease: 'q', move: 0.75 }, (S, L) => {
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



// ---------- this episode's parts (2026-12-01, choice overload) ----------
const JAM = 'rgba(120,110,120,0.32)';
// a jam jar standing on y (base), centre cx. o.hi = yellow jam (the one that matters)
function jar(L, cx, y, s, t0, o = {}) {
  const b = L.rrect(cx - 22 * s, y - 56 * s, 44 * s, 56 * s, 8 * s), lid = L.rrect(cx - 25 * s, y - 68 * s, 50 * s, 14 * s, 4 * s);
  L.FILL(b, t0); L.MRK([b], { col: o.hi ? L.YEL : (o.col || JAM), w: 10, edge: false }, t0 + 0.03, 0.04); L.INK_(b, { closed: true, w: 2.2, amp: 0.2, passes: 1 }, t0, 0.05);
  L.FILL(lid, t0 + 0.03); L.MRK([lid], { col: L.GRY2, w: 6, edge: false }, t0 + 0.05, 0.03); L.INK_(lid, { closed: true, w: 2, amp: 0.1, passes: 1 }, t0 + 0.03, 0.03);
  const lb = L.rrect(cx - 15 * s, y - 40 * s, 30 * s, 18 * s, 3 * s); L.FILL(lb, t0 + 0.06); L.INK_(lb, { closed: true, w: 1.6, amp: 0.1, passes: 1 }, t0 + 0.06, 0.03);
  return t0 + 0.08;
}
// a tasting table with n jars on top (6 = one row, 24 = two rows of 12). y = table top. returns end time
function jamTable(L, x, y, w, n, t0, o = {}) {
  tableTop(L, x, y, w, t0);
  const rows = n > 12 ? 2 : 1, per = Math.ceil(n / rows), s = o.s || (n > 12 ? 0.9 : 1.3), dt = o.dt ?? (n > 12 ? 0.03 : 0.08);
  let t = t0 + 0.15;
  for (let r = rows - 1; r >= 0; r--) for (let i = 0; i < per; i++) { const k = r * per + i; if (k >= n) continue; const cx = x + 60 + (w - 120) * (per === 1 ? 0.5 : i / (per - 1)) + (r ? 14 : 0), yy = y - (r ? 0 : -6) - (rows === 2 && r === 1 ? 44 : 0); jar(L, cx, yy + 4, s, t0 + 0.15 + k * dt, { hi: o.hi === k }); t = t0 + 0.2 + k * dt; }
  if (o.label) L.TXT(o.label, x + w / 2, y + 100, o.ls || 46, { f: 'KB', align: 'center' }, o.lt ?? t + 0.1, 0.4);
  return t + 0.1;
}
// a TV with a grid of show tiles; returns tile centre fn and tile size
function tvGrid(L, x, y, w, h, t0, o = {}) {
  const b = L.rrect(x, y, w, h, 14); L.FILL(b, t0); L.MRK([b], { col: L.INKM(0.08), w: 16, edge: false, op: 'source-over' }, t0 + 0.05, 0.05); L.INK_(b, { closed: true, w: 3.4, amp: 0.4 }, t0, 0.14);
  if (o.stand !== false) { L.INK_(L.line(x + w / 2, y + h, x + w / 2, y + h + 40), { w: 3, amp: 0.2, passes: 1 }, t0 + 0.1, 0.04); L.INK_(L.line(x + w / 2 - 70, y + h + 40, x + w / 2 + 70, y + h + 40), { w: 3, amp: 0.2, passes: 1 }, t0 + 0.12, 0.04); }
  const R = o.rows || 4, C = o.cols || 5, pad = 18, tw = (w - pad * (C + 1)) / C, th = (h - pad * (R + 1)) / R, dt = o.dt ?? 0.025;
  const pos = (r, c) => [x + pad + c * (tw + pad) + tw / 2, y + pad + r * (th + pad) + th / 2];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const [cx, cy] = pos(r, c), t = t0 + 0.15 + (r * C + c) * dt, tl = L.rrect(cx - tw / 2, cy - th / 2, tw, th, 6); L.FILL(tl, t); L.MRK([tl], { col: (r + c) % 3 ? L.GRY2 : L.GRY, w: 10, edge: false }, t + 0.02, 0.03); L.INK_(tl, { closed: true, w: 2, amp: 0.2, passes: 1 }, t, 0.04); if (o.play) L.INK_([[cx - 8, cy - 10], [cx + 10, cy], [cx - 8, cy + 10], [cx - 8, cy - 10]], { w: 1.8, amp: 0.1, passes: 1, alpha: 0.6 }, t + 0.03, 0.03); }
  return { pos, tw, th, end: t0 + 0.2 + R * C * dt };
}
function hiTile(L, g, r, c, t0, text) { const [cx, cy] = g.pos(r, c), tl = L.rrect(cx - g.tw / 2 - 6, cy - g.th / 2 - 6, g.tw + 12, g.th + 12, 8); L.MRK([tl], { col: L.YEL, w: 14 }, t0, 0.1); L.INK_(tl, { closed: true, w: 3.4, amp: 0.4 }, t0, 0.1); if (text) L.TXT(text, cx, cy + 14, 38, { f: 'KB', align: 'center' }, t0 + 0.1, 0.2); return t0 + 0.2; }
function remote(L, P, t0) { const [hx, hy] = P.hand[1], b = L.rrect(hx - 12, hy - 50, 24, 62, 8); L.FILL(b, t0); L.MRK([b], { col: L.GRY2, w: 8, edge: false }, t0 + 0.03, 0.03); L.INK_(b, { closed: true, w: 2.4, amp: 0.2, passes: 1 }, t0, 0.06); dot(L, hx, hy - 36, 4, t0 + 0.06); const hc = L.ell(hx, hy, 6.5 * P.s, 6.5 * P.s, 0, L.TAU, 14); L.FILL(hc, t0 + 0.08); L.INK_(hc, { closed: true, w: 2.4, amp: 0.2, passes: 1 }, t0 + 0.08, 0.03); return [hx, hy - 50]; }
function scrollMarks(L, x, y, h, t0, n = 3) { for (let i = 0; i < n; i++) L.inkArrow([[x + i * 26, y], [x + i * 26, y + h]], { w: 3 }, t0 + i * 0.12, 0.15); return t0 + n * 0.12 + 0.15; }
function coupon(L, cx, cy, s, t0) { const b = L.rrect(cx - 80 * s, cy - 40 * s, 160 * s, 80 * s, 6); L.FILL(b, t0); L.MRK([b], { col: L.YEL, w: 10, edge: false }, t0 + 0.04, 0.05); L.INK_(b, { closed: true, w: 2.4, amp: 0.2, passes: 1, dash: [8, 6] }, t0, 0.1); return L.TXT('$1 OFF', cx, cy + 14 * s, 38 * s, { f: 'KB', align: 'center' }, t0 + 0.1, 0.2); }
// a tray of chocolates (n round chocolates in a grid)
function chocTray(L, x, y, w, n, t0, o = {}) {
  const cols = n > 12 ? 6 : 3, rows = Math.ceil(n / cols), cell = (w - 30) / cols, h = rows * cell + 30, b = L.rrect(x, y, w, h, 14);
  L.FILL(b, t0); L.MRK([b], { col: L.GRY2, w: 12 }, t0 + 0.05, 0.06); L.INK_(b, { closed: true, w: 3, amp: 0.3 }, t0, 0.12);
  for (let i = 0; i < n; i++) { const cx = x + 15 + cell * (i % cols + 0.5), cy = y + 15 + cell * (Math.floor(i / cols) + 0.5), c = L.ell(cx, cy, cell * 0.34, cell * 0.34, 0, L.TAU, 16), t = t0 + 0.12 + i * (o.dt ?? 0.02); L.FILL(c, t); L.MRK([c], { col: o.hi === i ? L.YEL : 'rgba(110,80,60,0.45)', w: 8, edge: false }, t + 0.02, 0.03); L.INK_(c, { closed: true, w: 2, amp: 0.1, passes: 1 }, t, 0.03); }
  return { end: t0 + 0.2 + n * (o.dt ?? 0.02), h };
}
// a store front with an awning and shelves inside
function storeFront(L, x, y, w, h, t0, o = {}) {
  const b = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; L.FILL(b, t0); L.INK_(b, { closed: true, w: 3.2, amp: 0.4 }, t0, 0.14);
  for (let i = 0; i < 6; i++) { const aw = [[x + i * w / 6, y], [x + (i + 1) * w / 6, y], [x + (i + 0.5) * w / 6, y + 50]]; L.FILL(aw, t0 + 0.1 + i * 0.03); L.MRK([aw], { col: i % 2 ? L.YEL : L.GRY2, w: 10, edge: false }, t0 + 0.12 + i * 0.03, 0.03); L.INK_(aw, { closed: true, w: 2.2, amp: 0.2, passes: 1 }, t0 + 0.1 + i * 0.03, 0.04); }
  for (let r = 0; r < 3; r++) { const sy = y + 110 + r * (h - 140) / 3; L.INK_(L.line(x + 30, sy, x + w - 30, sy), { w: 2.4, amp: 0.3, passes: 1 }, t0 + 0.3 + r * 0.05, 0.05); for (let i = 0; i < (o.n || 12); i++) { const p = L.rrect(x + 40 + i * (w - 80) / (o.n || 12), sy - 34, (w - 80) / (o.n || 12) - 8, 32, 3); L.INK_(p, { closed: true, w: 1.6, amp: 0.1, passes: 1, alpha: 0.7 }, t0 + 0.35 + r * 0.05 + i * 0.01, 0.02); } }
  if (o.sign) L.TXT(o.sign, x + w / 2, y - 24, o.ss || 44, { f: 'KB', align: 'center' }, t0 + 0.2, 0.4);
  return t0 + 0.6;
}
// a pile of n small cards (experiments) fanned in a block
function cardPile(L, x, y, n, cols, gap, t0, dt) { for (let i = 0; i < n; i++) { const cx = x + (i % cols) * gap, cy = y + Math.floor(i / cols) * gap * 0.8, b = L.rrect(cx - gap * 0.38, cy - gap * 0.28, gap * 0.76, gap * 0.56, 4), t = t0 + i * dt; L.FILL(b, t); L.INK_(b, { closed: true, w: 1.8, amp: 0.2, passes: 1 }, t, 0.03); L.INK_(L.line(cx - gap * 0.25, cy - gap * 0.06, cx + gap * 0.25, cy - gap * 0.06), { w: 1.4, amp: 0.2, passes: 1, alpha: 0.6 }, t + 0.02, 0.02); } return t0 + n * dt; }
// a see-saw (cx = pivot, y = ground); tilt -1..1 (left down < 0)
function seesaw(L, cx, y, w, tilt, t0, o = {}) {
  const piv = [[cx - 40, y], [cx + 40, y], [cx, y - 70]]; L.FILL(piv, t0); L.MRK([piv], { col: L.GRY2, w: 10 }, t0 + 0.04, 0.05); L.INK_(piv, { closed: true, w: 3, amp: 0.3 }, t0, 0.1);
  const dy = tilt * w * 0.12, a = [cx - w / 2, y - 70 - dy], b = [cx + w / 2, y - 70 + dy];
  L.INK_(L.line(a[0], a[1], b[0], b[1]), { w: 6, amp: 0.3, passes: 1 }, t0 + 0.1, 0.12);
  if (o.l) L.TXT(o.l, a[0] + 90, a[1] - 30, o.ls || 40, { f: 'KB', align: 'center' }, o.lt ?? t0 + 0.25, 0.4);
  if (o.r) L.TXT(o.r, b[0] - 90, b[1] - 30, o.ls || 40, { f: 'KB', align: 'center' }, o.rt ?? t0 + 0.35, 0.4);
  return { a, b, end: t0 + 0.5 };
}
// a condition dial with a number and label; returns the gauge (needle(v, t) to turn it)
function cond(L, cx, cy, r, n, label, t0, o = {}) { const g = gauge(L, cx, cy, r, t0, { v: o.v ?? 0.15, lo: 'low', hi: 'high' }); numDot(L, cx - r - 20, cy - r * 0.9, n, t0 + 0.1, r * 0.22); L.TXT(label, cx, cy + r * 0.45, o.ls || r * 0.22, { f: 'KB', align: 'center' }, t0 + 0.3, 0.4); return g; }
function arrowSign(L, cx, cy, dir, t0, s = 1) { const L2 = 70 * s; if (dir === 0) L.inkArrow([[cx - L2, cy], [cx + L2, cy]], { w: 5 }, t0, 0.2); else L.inkArrow([[cx, cy + dir * L2], [cx, cy - dir * L2]], { w: 5 }, t0, 0.2); return t0 + 0.25; }
function medal(L, cx, cy, s, t0, text = 'BEST') { L.INK_([[cx - 30 * s, cy - 120 * s], [cx, cy - 40 * s], [cx + 30 * s, cy - 120 * s]], { w: 3, amp: 0.2, passes: 1 }, t0, 0.06); const c = L.ell(cx, cy, 46 * s, 46 * s, 0, L.TAU, 26); L.FILL(c, t0 + 0.06); L.MRK([c], { col: L.YEL, w: 12 }, t0 + 0.1, 0.06); L.INK_(c, { closed: true, w: 3, amp: 0.2, passes: 1 }, t0 + 0.06, 0.08); return L.TXT(text, cx, cy + 10 * s, 26 * s, { f: 'KB', align: 'center' }, t0 + 0.14, 0.2); }
function magnifier(L, cx, cy, r, t0) { const c = L.ell(cx, cy, r, r, 0, L.TAU, 30); L.FILL(c, t0, 'rgba(255,255,255,0.0)'); L.MRK([c], { col: 'rgba(160,200,230,0.18)', w: 12, edge: false }, t0 + 0.05, 0.05); L.INK_(c, { closed: true, w: 4, amp: 0.2, passes: 1 }, t0, 0.1); L.INK_(L.line(cx + r * 0.7, cy + r * 0.7, cx + r * 1.5, cy + r * 1.5), { w: 9, amp: 0.1, passes: 1 }, t0 + 0.1, 0.06); return t0 + 0.2; }
function piggy(L, cx, cy, s, t0) { const b = L.ell(cx, cy, 90 * s, 64 * s, 0, L.TAU, 36); L.FILL(b, t0); L.MRK([b], { col: L.YEL, w: 14 }, t0 + 0.05, 0.06); L.INK_(b, { closed: true, w: 3, amp: 0.3 }, t0, 0.14); L.INK_(L.rrect(cx + 80 * s, cy - 14 * s, 26 * s, 28 * s, 8), { closed: true, w: 2.6, amp: 0.1, passes: 1 }, t0 + 0.1, 0.04); L.INK_(L.line(cx - 20 * s, cy - 64 * s, cx + 20 * s, cy - 64 * s), { w: 4, amp: 0.1, passes: 1 }, t0 + 0.12, 0.03); for (const d of [-50, 40]) L.INK_(L.line(cx + d * s, cy + 56 * s, cx + d * s, cy + 86 * s), { w: 4, amp: 0.1, passes: 1 }, t0 + 0.14, 0.03); dot(L, cx + 50 * s, cy - 20 * s, 5, t0 + 0.16); return t0 + 0.2; }
function cone(L, cx, cy, s, t0, hi) { const c = [[cx - 26 * s, cy], [cx + 26 * s, cy], [cx, cy + 80 * s]]; L.FILL(c, t0); L.MRK([c], { col: 'rgba(200,150,80,0.45)', w: 8, edge: false }, t0 + 0.03, 0.03); L.INK_(c, { closed: true, w: 2.4, amp: 0.2, passes: 1 }, t0, 0.05); const sc = L.ell(cx, cy - 18 * s, 30 * s, 26 * s, 0, L.TAU, 20); L.FILL(sc, t0 + 0.05); L.MRK([sc], { col: hi ? L.YEL : L.GRY2, w: 8, edge: false }, t0 + 0.07, 0.03); L.INK_(sc, { closed: true, w: 2.4, amp: 0.2, passes: 1 }, t0 + 0.05, 0.05); return t0 + 0.12; }
function planCard(L, x, y, s, t0) { const b = L.rrect(x, y, 150 * s, 190 * s, 10); L.FILL(b, t0); L.INK_(b, { closed: true, w: 2.4, amp: 0.2, passes: 1 }, t0, 0.06); for (let i = 0; i < 4; i++) { const yy = y + 40 * s + i * 38 * s; (i + Math.round(x / 7)) % 2 ? L.check(x + 30 * s, yy, 0.8, t0 + 0.08 + i * 0.03) : L.cross(x + 30 * s, yy, 0.6, t0 + 0.08 + i * 0.03); L.INK_(L.line(x + 56 * s, yy, x + 130 * s, yy), { w: 1.6, amp: 0.3, passes: 1, alpha: 0.6 }, t0 + 0.1 + i * 0.03, 0.03); } return t0 + 0.24; }
function catBox(L, x, y, w, h, label, t0, n, dt = 0.05) { L.box(x, y, w, h, t0, 0.25, { r: 16, tint: 'rgba(255,205,40,0.14)' }); L.TXT(label, x + w / 2, y - 18, 40, { f: 'KB', align: 'center' }, t0 + 0.15, 0.3); for (let i = 0; i < n; i++) { const tl = L.rrect(x + 24 + (i % 3) * (w - 48) / 3, y + 24 + Math.floor(i / 3) * 70, (w - 48) / 3 - 14, 56, 6), t = t0 + 0.35 + i * dt; L.FILL(tl, t); L.MRK([tl], { col: L.GRY2, w: 8, edge: false }, t + 0.02, 0.03); L.INK_(tl, { closed: true, w: 2, amp: 0.2, passes: 1 }, t, 0.04); } return t0 + 0.4 + n * dt; }
function sticky(L, x, y, w, h, lines, t0, o = {}) { const b = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; L.FILL(b, t0); L.MRK([b], { col: 'rgba(255,205,40,0.45)', w: 16 }, t0 + 0.05, 0.08); L.dropShadow(b, 6, 7, t0 + 0.1, 0.05); L.INK_(b, { closed: true, w: 2.6, amp: 0.3 }, t0, 0.1); let t = t0 + 0.2; lines.forEach((s, i) => { t = L.TXT(s, x + w / 2, y + 70 + i * (o.lh || 58), o.size || 40, { f: i ? 'PH' : 'KB', align: 'center' }, o.lt ? o.lt[i] : t, null); }); return t; }

// ===== row 0: cold open (SCENE-FIRST, EXP-overthinkingpad-002 control) =====
def(LONG, 'hook1', blk(0, 1), { purpose: 'scene first: Friday night, a streaming app, rows of shows, endless scrolling, and the familiar rewatch', shot: 'opens close on the TV grid of show tiles (already drawn on frame 0); pull back to "you" on the couch with the remote while the scroll arrows and the 40-minute clock appear; slow push on the old favourite tile', sfx: 'soft remote clicks on "scroll"; a clock tick on "forty"; a pen scratch on "ten times"', noAutoCam: true }, (S, L) => {
  const B = blk(0, 1), [x, y] = B, c = S.fit(B);
  S.cam(S.t0 - 0.01, x + 1150, y + 330, 1.45, 0.01); S.cam(S.at('scroll') - 0.4, c.x, c.y, c.z * 1.02, 1.8, 'io');
  const g = tvGrid(L, x + 820, y + 90, 680, 440, S.t0 - 1.6, { dt: 0.02, play: true });
  couch(L, x + 90, y + 860, 560, S.t0 - 0.6);
  const P = L.person(x + 330, y + 800, 2.0, S.t0 - 0.4, { pose: 'sit', you: true, kind: 'neutral', look: [1, -0.3], hair: 'tuft', k: 0.4, reach2: [x + 470, y + 640] });
  remote(L, P, S.at('open') - 0.2);
  L.TXT('FRIDAY NIGHT', x + 330, y + 120, 54, { f: 'KB', align: 'center' }, S.t0 + 0.2, 0.5);
  scrollMarks(L, x + 1540, y + 120, 300, S.at('scroll') - 0.2); scrollMarks(L, x + 1540, y + 120, 300, S.at('scroll', 2) - 0.2);
  L.react(P, S.at('trailer') - 0.2, { kind: 'think', look: [1, -0.3] });
  L.clock(x + 700, y + 160, 60, S.at('forty') - 0.4); tag(L, x + 700, y + 280, '40 min', 40, S.at('forty') - 0.2);
  hiTile(L, g, 0, 0, S.at('rewatching') - 0.3, '10×');
  L.react(P, S.at('ten') - 0.1, { kind: 'bored', look: [1, -0.3] });
});
def(LONG, 'hook2', blk(0, 2), { purpose: 'the famous study (24 jams draw a crowd, few buy; 6 sell more) and the twist (50 experiments average ≈ 0)', shot: 'pan right; the big table with a crowd of heads, a tiny "bought" count; the small table with ticks; then a pile of 50 cards collapses into a flat average line "≈ 0"; push on the flat line', sfx: 'pen; a cash-register ding (small) on "sold"; a flat soft tap on "zero"' }, (S, L) => {
  const [x, y] = blk(0, 2);
  jamTable(L, x + 80, y + 420, 620, 24, S.at('twenty') - 0.5, { label: '24 jams', lt: S.at('crowd') });
  crowd(L, x + 160, y + 160, 12, 6, 80, S.at('crowd') - 0.3, 0.03);
  L.TXT('bought: few', x + 390, y + 620, 42, { f: 'PH', align: 'center', col: L.INK2 }, S.at('bought') - 0.3, 0.4);
  jamTable(L, x + 840, y + 420, 320, 6, S.at('six') - 0.5, { label: '6 jams' });
  [0, 1, 2].forEach(i => L.check(x + 900 + i * 90, y + 250, 1.6, S.at('sold') - 0.2 + i * 0.1)); L.TXT('sold more', x + 1000, y + 620, 42, { f: 'PH', align: 'center', col: L.INK2 }, S.at('sold'), 0.4);
  L.TXT('"too many choices → we freeze"', x + 640, y + 720, 40, { f: 'KB', align: 'center' }, S.at('freeze') - 0.6, 0.6);
  cardPile(L, x + 1260, y + 180, 50, 5, 54, S.at('fifty') - 0.5, 0.02);
  L.INK_(L.line(x + 1220, y + 780, x + 1520, y + 780), { w: 3, amp: 0.3, passes: 1 }, S.at('average') - 0.3, 0.1);
  L.MST(L.line(x + 1230, y + 760, x + 1510, y + 760), { w: 12, col: L.YEL }, S.at('average') - 0.1, 0.3);
  L.TXT('≈ 0', x + 1370, y + 860, 64, { f: 'KB', align: 'center' }, S.at('zero') - 0.3, 0.3);
});
def(LONG, 'hook3', blk(0, 3), { purpose: 'the honest answer (sometimes) and the four things this page covers', shot: 'pan right; "SOMETIMES" lettered, then a notepad with four items ticked as they are named; slow push', sfx: 'pen; four ticks' }, (S, L) => {
  const [x, y] = blk(0, 3);
  L.TXT('real or myth?', x + 800, y + 90, 56, { f: 'KB', align: 'center' }, S.t0 + 0.2, 0.4);
  L.TXT('SOMETIMES.', x + 800, y + 190, 80, { f: 'KB', align: 'center' }, S.at('sometimes') - 0.3, 0.4); L.swash(x + 560, y + 210, x + 1040, S.at('when') - 0.2);
  notepad(L, x + 300, y + 280, 1000, 580, S.at('page') - 0.4, ['what the jam study found', "why it didn't hold up", 'the 4 conditions', 'what you can do'], { size: 50, lh: 120, it: [S.at('found') - 0.5, S.at('hold') - 0.6, S.at('four') - 0.4, S.at('do') - 0.5] });
});
def(LONG, 'sting', blk(0, 4, 1300, 600), { purpose: 'channel sting (≤ 2 s, after the hook)', shot: 'quick move right across empty dots to the banner', sfx: 'silent move; one kalimba note', ease: 'q', move: 0.6 }, (S, L) => {
  const [x, y] = blk(0, 4, 1300, 600);
  L.ribbon(x + 650, y + 280, 860, 120, 'THE OVERTHINKING PAD', 64, S.t0 + 0.2, { d: 0.35, td: 0.9 });
  L.MST(L.bez([x + 520, y + 420], [x + 600, y + 520], [x + 740, y + 380], [x + 800, y + 470]), { w: 4, col: L.INK, amp: 1 }, S.t0 + 1.2, 0.4);
});

// ===== chapter 1: the jam table =====
chapter(LONG, 'ch1', 1, 1, 'THE JAM TABLE');
def(LONG, 'c1a', blk(1, 1), { purpose: 'who, when, where: Iyengar & Lepper, published 2000; a tasting booth in a Menlo Park grocery store known for its huge selection', shot: 'pan right from the banner; the year tag, two researcher heads, the store front with packed shelves; push on the shelves', sfx: 'pen; a shop door bell on "store"' }, (S, L) => {
  const [x, y] = blk(1, 1);
  tag(L, x + 220, y + 110, '2000', 72, S.at('thousand') - 0.4, { tint: L.YEL });
  [['Iyengar', 'iyengar', 'long'], ['Lepper', 'lepper', 'cap']].forEach(([n, k, h], i) => { L.head(x + 200 + i * 260, y + 380, 66, S.at(k) - 0.5, { kind: 'think', look: [0.5, 0], hair: h, k: 0.4 }); L.TXT(n, x + 200 + i * 260, y + 510, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at(k) - 0.2, 0.4); });
  storeFront(L, x + 760, y + 230, 760, 520, S.at('booth') - 0.4, { sign: 'Menlo Park, California', n: 14 });
  L.TXT('huge selection', x + 1140, y + 830, 46, { f: 'KB', align: 'center' }, S.at('huge') - 0.3, 0.4); L.swash(x + 990, y + 850, x + 1290, S.at('selection'));
});
def(LONG, 'c1b', blk(1, 2), { purpose: 'the set-up: two Saturdays, British jams, the table switches every hour between 6 and 24; taste + a $1 coupon', shot: 'pan right; the small table and the big table side by side with a swap arrow and an hourglass between; the coupon drops in front; push on the coupon', sfx: 'pen; a soft tick on "every hour"; a paper tear on "coupon"' }, (S, L) => {
  const [x, y] = blk(1, 2);
  tag(L, x + 800, y + 90, '2 Saturdays', 50, S.at('saturdays') - 0.4);
  jamTable(L, x + 60, y + 480, 420, 6, S.at('six') - 0.6, { label: '6 flavors' });
  hourglass(L, x + 800, y + 360, 1.1, S.at('hour') - 0.4); L.inkArrow(L.bez([x + 520, y + 300], [x + 650, y + 220], [x + 950, y + 220], [x + 1080, y + 300]), { w: 3.4 }, S.at('switched') - 0.2, 0.3); L.TXT('every hour', x + 800, y + 520, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('hour') - 0.1, 0.4);
  jamTable(L, x + 1000, y + 480, 560, 24, S.at('twenty') - 0.6, { label: '24 flavors' });
  coupon(L, x + 800, y + 760, 1.2, S.at('coupon') - 0.4);
});
def(LONG, 'c1b2', blk(1, 3), { purpose: 'careful design: tables took turns at different hours on both days; tasting checked: no difference, most tasted one or two', shot: 'pan right; two clock faces with alternating 6/24 labels; a spoon count "1–2" under both tables; push on the equal sign', sfx: 'pen; two clock ticks; two spoon clinks' }, (S, L) => {
  const [x, y] = blk(1, 3);
  L.TXT('careful design', x + 800, y + 100, 56, { f: 'KB', align: 'center' }, S.at('design') - 0.3, 0.4);
  ['10am: 6 · 11am: 24', '10am: 24 · 11am: 6'].forEach((s, i) => { L.clock(x + 300 + i * 500, y + 300, 70, S.at('turns') - 0.3 + i * 0.3); L.TXT(s, x + 300 + i * 500, y + 430, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('hours') - 0.2 + i * 0.3, 0.5); L.TXT(i ? 'day 2' : 'day 1', x + 300 + i * 500, y + 200, 36, { f: 'KB', align: 'center' }, S.at('days') - 0.3 + i * 0.2, 0.3); });
  L.TXT('(example times)', x + 550, y + 490, 28, { f: 'PH', align: 'center', col: L.INK2 }, S.at('explain') - 0.2, 0.3);
  L.TXT('tasted at 24:', x + 1300, y + 280, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('tasting') - 0.3, 0.3); L.TXT('1.5 jams', x + 1300, y + 340, 50, { f: 'KB', align: 'center' }, S.at('sample') - 0.3, 0.3);
  L.TXT('tasted at 6:', x + 1300, y + 470, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('sample') - 0.1, 0.3); L.TXT('1.4 jams', x + 1300, y + 530, 50, { f: 'KB', align: 'center' }, S.at('sample') + 0.1, 0.3);
  card(L, x + 500, y + 620, 600, 200, S.at('tasted') - 0.5, { lines: [['most tasted', 40, 'PH'], ['just 1 or 2', 56]], tint: 'rgba(255,205,40,0.25)' });
});
def(LONG, 'c1c', blk(1, 4), { purpose: 'first result: the big table wins attention (60% of passers stopped vs 40%)', shot: 'pan right; two bars grow: 24 jams to 60%, 6 jams to 40%; a crowd of heads over the taller bar; push on "more attention"', sfx: 'a rising pluck per bar' }, (S, L) => {
  const [x, y] = blk(1, 4);
  L.TXT('stopped to look', x + 560, y + 90, 50, { f: 'KB', align: 'center' }, S.t0 + 0.2, 0.4);
  L.bars(x + 200, y + 760, 720, 560, [{ v: 0.6, label: '24 jams', top: '60%', col: L.YEL, t: S.at('sixty') - 0.5 }, { v: 0.4, label: '6 jams', top: '40%', col: L.GRY2, t: S.at('forty') - 0.5 }], S.t0 + 0.2, { ls: 40, ts: 60 });
  crowd(L, x + 1140, y + 260, 15, 5, 70, S.at('sixty') - 0.2, 0.03);
  L.TXT('145 of 242 passers', x + 1280, y + 560, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('sixty') + 0.2, 0.4);
  L.TXT('more variety, more attention', x + 1280, y + 700, 44, { f: 'KB', align: 'center' }, S.at('attention') - 0.8, 0.6);
});
def(LONG, 'c1d', blk(1, 5), { purpose: 'the twist: of those who stopped, ~30% bought at 6, ~3% at 24 (31 buyers vs 4)', shot: 'pan right; two bars: 6 jams up to 30%, 24 jams barely off the line at 3%; then the big "31 vs 4" lettered with jars; push on the 3%', sfx: 'a bright pluck on "thirty"; a dull low pluck on "three"' }, (S, L) => {
  const [x, y] = blk(1, 5);
  L.TXT('then bought a jar', x + 560, y + 90, 50, { f: 'KB', align: 'center' }, S.at('twist') - 0.3, 0.4);
  L.bars(x + 200, y + 760, 720, 560, [{ v: 0.6, label: '6 jams', top: '30%', col: L.YEL, t: S.at('thirty') - 0.5 }, { v: 0.06, label: '24 jams', top: '3%', col: L.GRY2, t: S.at('three') - 0.5 }], S.t0 + 0.2, { ls: 40, ts: 60 });
  L.TXT('(of those who stopped)', x + 560, y + 870, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('stopped') - 0.2, 0.4);
  [0, 1, 2, 3, 4].forEach(i => jar(L, x + 1080 + i * 70, y + 380, 1.1, S.at('buyers') - 0.6 + i * 0.05, { hi: true })); L.TXT('31', x + 1220, y + 480, 90, { f: 'KB', align: 'center' }, S.at('buyers') - 0.5, 0.3);
  L.TXT('vs', x + 1220, y + 570, 44, { f: 'PH', align: 'center', col: L.INK2 }, S.at('against') - 0.2, 0.2);
  [0, 1, 2, 3].forEach(i => jar(L, x + 1110 + i * 70, y + 720, 1.0, S.at('four') - 0.4 + i * 0.05)); L.TXT('4', x + 1220, y + 820, 90, { f: 'KB', align: 'center' }, S.at('four') - 0.2, 0.3);
});
def(LONG, 'c1e', blk(1, 6), { purpose: 'study 2: Stanford students, extra-credit essay with 6 or 30 topics; 74% vs 60% turned it in; smaller list → better essays', shot: 'pan right; a short topic list and a long topic list; two sheets handed in with tags; a star on the short-list essay; push on the star', sfx: 'pen; paper slide on "turned"; a bright pluck on "better"' }, (S, L) => {
  const [x, y] = blk(1, 6);
  tag(L, x + 800, y + 90, 'Stanford · extra credit essay', 46, S.at('stanford') - 0.4);
  L.sheet(x + 120, y + 200, 300, 280, S.at('six') - 0.5, { lines: 6 }); L.TXT('6 topics', x + 270, y + 540, 44, { f: 'KB', align: 'center' }, S.at('six') - 0.2, 0.3);
  L.sheet(x + 520, y + 180, 300, 560, S.at('thirty') - 0.5, { lines: 30 }); L.TXT('30 topics', x + 670, y + 800, 44, { f: 'KB', align: 'center' }, S.at('thirty') - 0.2, 0.3);
  L.bars(x + 920, y + 700, 560, 460, [{ v: 0.74, label: '6 topics', top: '74%', col: L.YEL, t: S.at('seventy') - 0.5 }, { v: 0.6, label: '30 topics', top: '60%', col: L.GRY2, t: S.at('sixty') - 0.5 }], S.at('turned') - 0.6, { ls: 36, ts: 52 });
  L.TXT('turned it in', x + 1200, y + 210, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('turned') - 0.3, 0.3);
  star(L, x + 380, y + 640, 50, S.at('rated') - 0.3); L.TXT('better essays', x + 270, y + 740, 40, { f: 'KB', align: 'center' }, S.at('better') - 0.3, 0.4);
});
def(LONG, 'c1f', blk(1, 7), { purpose: 'study 3: chocolates, 6 vs 30: choosing more fun but harder and frustrating; less satisfied; $5 or chocolates: 48% vs 12% took chocolates', shot: 'pan right; a small tray and a big tray; the chooser at the big tray grins then frowns after tasting; a "$5 or chocolates?" card; two bars; push on the 12%', sfx: 'pen; a crinkle on "tasting"; two plucks' }, (S, L) => {
  const [x, y] = blk(1, 7);
  chocTray(L, x + 60, y + 120, 240, 6, S.at('six') - 0.5); L.TXT('6', x + 180, y + 90, 50, { f: 'KB', align: 'center' }, S.at('six') - 0.3, 0.2);
  chocTray(L, x + 360, y + 120, 420, 30, S.at('thirty') - 0.5, { dt: 0.01 }); L.TXT('30', x + 570, y + 90, 50, { f: 'KB', align: 'center' }, S.at('thirty') - 0.3, 0.2);
  const P = L.person(x + 570, y + 860, 1.6, S.at('fun') - 0.8, { pose: 'stand', kind: 'grin', look: [0, -1], hair: 'bun', k: 0.4 });
  L.TXT('fun!', x + 720, y + 560, 46, { f: 'KB', align: 'center' }, S.at('fun') - 0.2, 0.3); L.TXT('...but harder', x + 760, y + 630, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('harder') - 0.2, 0.3);
  L.react(P, S.at('satisfied') - 0.4, { kind: 'sad', look: [0, -1] });
  card(L, x + 900, y + 110, 600, 170, S.at('payment') - 1.6, { lines: [['$5 or a box of chocolates?', 40]] });
  L.bars(x + 960, y + 780, 500, 420, [{ v: 0.48, label: 'chose from 6', top: '48%', col: L.YEL, t: S.at('forty') - 0.5 }, { v: 0.12, label: 'chose from 30', top: '12%', col: L.GRY2, t: S.at('twelve') - 0.5 }], S.at('forty') - 0.7, { ls: 32, ts: 52 });
  L.TXT('took the chocolates', x + 1210, y + 860, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('chocolates', 2) - 0.2, 0.4);
});
def(LONG, 'c1g', blk(1, 8), { purpose: 'the idea took off: books, talks, business advice; "more choice = less happy; cut the menu, sales go up"', shot: 'pan right; a stack of books, a talk podium with a speech bubble, a menu with scissors; the slogan lettered; push on the slogan', sfx: 'pen; a scissor snip on "cut"' }, (S, L) => {
  const [x, y] = blk(1, 8);
  [0, 1, 2].forEach(i => { const b = L.rrect(x + 160 - i * 10, y + 560 - i * 60, 300, 56, 6); L.FILL(b, S.at('books') - 0.4 + i * 0.1); L.MRK([b], { col: i === 1 ? L.YEL : L.GRY2, w: 10, edge: false }, S.at('books') - 0.35 + i * 0.1, 0.05); L.INK_(b, { closed: true, w: 2.6, amp: 0.2, passes: 1 }, S.at('books') - 0.4 + i * 0.1, 0.06); });
  podium(L, x + 640, y + 620, 0.7, S.at('talks') - 0.4, { mic: true }); L.bubble(x + 520, y + 220, 300, 100, S.at('talks') - 0.2, { text: 'jam study!', size: 36, tail: [x + 640, y + 400] });
  L.sheet(x + 940, y + 200, 260, 400, S.at('advice') - 0.4, { lines: 12 }); L.TXT('MENU', x + 1070, y + 180, 40, { f: 'KB', align: 'center' }, S.at('advice') - 0.2, 0.3);
  L.INK_(L.line(x + 930, y + 420, x + 1210, y + 420), { w: 3, amp: 0.3, passes: 1, dash: [12, 10] }, S.at('cut') - 0.3, 0.2);
  L.TXT('more choice = less happy', x + 800, y + 790, 58, { f: 'KB', align: 'center' }, S.at('happy') - 1.0, 0.8);
  L.TXT('sales ↑?', x + 1360, y + 420, 50, { f: 'KB', align: 'center' }, S.at('sales') - 0.2, 0.3);
});
def(LONG, 'c1h', blk(1, 9, 1300, 800), { purpose: 'bridge: one study, two Saturdays, one store = a small base for a big idea; others went looking', shot: 'pan right; a tiny table balancing a huge idea balloon; a magnifier arrives; hold', sfx: 'a wobble creak; a rising pluck' }, (S, L) => {
  const [x, y] = blk(1, 9, 1300, 800);
  card(L, x + 80, y + 80, 520, 260, S.t0 + 0.2, { lines: [['1 study', 46], ['2 Saturdays', 46], ['1 store', 46]], lt: [S.at('one') - 0.3, S.at('saturdays') - 0.4, S.at('store') - 0.3] });
  jamTable(L, x + 760, y + 640, 200, 6, S.at('small') - 0.5, { s: 0.6 });
  cloud(L, x + 860, y + 300, 560, 300, S.at('idea') - 0.6, { tint: 'rgba(255,205,40,0.25)' }); L.TXT('BIG IDEA', x + 860, y + 320, 60, { f: 'KB', align: 'center' }, S.at('idea') - 0.3, 0.3);
  L.INK_(L.line(x + 860, y + 450, x + 860, y + 560), { w: 2.4, amp: 0.4, passes: 1 }, S.at('idea') - 0.1, 0.1);
  magnifier(L, x + 320, y + 560, 90, S.at('looking') - 0.5); L.TXT('others check', x + 320, y + 760, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('looking') - 0.2, 0.4);
});

// ===== chapter 2: the twist =====
chapter(LONG, 'ch2', 2, 2, 'THE TWIST');
def(LONG, 'c2a', blk(2, 1), { purpose: 'who, when: Scheibehenne, Greifeneder & Todd, 2010; every experiment they could find, published and unpublished; 50 experiments, 5,000+ people', shot: 'pan right; year tag, three heads, a pile of 50 small cards filling in; push on the count', sfx: 'pen; a quick riffle of plucks as the cards land' }, (S, L) => {
  const [x, y] = blk(2, 1);
  tag(L, x + 220, y + 110, '2010', 72, S.at('ten') - 0.4, { tint: L.YEL });
  [['Scheibehenne', 'tuft'], ['Greifeneder', 'curly'], ['Todd', 'cap']].forEach(([n, h], i) => { L.head(x + 180 + i * 240, y + 340, 58, S.at(n.toLowerCase()) - 0.5, { kind: 'think', look: [0.5, 0], hair: h, k: 0.4 }); L.TXT(n, x + 180 + i * 240, y + 460, 32, { f: 'PH', align: 'center', col: L.INK2 }, S.at(n.toLowerCase()) - 0.2, 0.4); });
  L.TXT('published + unpublished', x + 420, y + 640, 42, { f: 'KB', align: 'center' }, S.at('published') - 0.3, 0.5);
  cardPile(L, x + 900, y + 180, 50, 10, 64, S.at('fifty') - 0.6, 0.02);
  L.TXT('50 experiments', x + 1190, y + 640, 56, { f: 'KB', align: 'center' }, S.at('experiments') - 0.3, 0.3); L.TXT('5,000+ people', x + 1190, y + 730, 50, { f: 'KB', align: 'center' }, S.at('thousand') - 0.4, 0.3);
});
def(LONG, 'c2b', blk(2, 2), { purpose: 'mixed results: some less choosing, some nothing, some the opposite (more buying, more satisfaction)', shot: 'pan right; three columns of cards, each with an arrow: down, flat, up; push on the up arrow', sfx: 'pen; a low pluck, a flat tap, a high pluck' }, (S, L) => {
  const [x, y] = blk(2, 2);
  [['more options →', 'less choosing', -1, 'less'], ['more options →', 'no change', 0, 'nothing'], ['more options →', 'more buying', 1, 'opposite']].forEach(([a, b, d, k], i) => {
    const cx = x + 280 + i * 520, t = S.at(k) - 0.6; cardPile(L, cx - 80, y + 160, 9, 3, 80, t, 0.02);
    arrowSign(L, cx, y + 470, d, t + 0.3, 1.1); L.TXT(a, cx, y + 640, 36, { f: 'PH', align: 'center', col: L.INK2 }, t + 0.4, 0.3); L.TXT(b, cx, y + 720, 48, { f: 'KB', align: 'center' }, t + 0.5, 0.3);
  });
  L.MST(L.line(x + 1100, y + 750, x + 1460, y + 750), { w: 14, col: L.YEL }, S.at('satisfaction') - 0.4, 0.3);
});
def(LONG, 'c2c', blk(2, 3), { purpose: 'averaged: the overall effect of more options was close to zero', shot: 'pan right; dots scattered above and below a zero line; the yellow average line drawn flat on zero; "≈ 0" big; push on the line', sfx: 'pen; dots tap in; a soft flat tone on "zero"' }, (S, L) => {
  const [x, y] = blk(2, 3);
  L.INK_(L.line(x + 140, y + 160, x + 140, y + 780), { w: 3, amp: 0.3 }, S.t0 + 0.1, 0.12);
  L.TXT('helped', x + 200, y + 190, 36, { f: 'PH', col: L.INK2 }, S.t0 + 0.2, 0.3); L.TXT('hurt', x + 200, y + 770, 36, { f: 'PH', col: L.INK2 }, S.t0 + 0.25, 0.3);
  L.INK_(L.line(x + 140, y + 470, x + 1460, y + 470), { w: 2.4, amp: 0.3, passes: 1, dash: [12, 10] }, S.at('averaged') - 0.4, 0.2);
  const ys = [-180, 120, -60, 220, -240, 40, 160, -110, 260, -200, 80, -30, 190, -150, 10, -260, 230, -90, 140, -40];
  ys.forEach((v, i) => dot(L, x + 260 + i * 60, y + 470 + v, 11, S.at('averaged') - 0.3 + i * 0.04));
  L.MST(L.line(x + 200, y + 470, x + 1440, y + 470), { w: 16, col: L.YEL }, S.at('zero') - 0.5, 0.5);
  L.TXT('average ≈ 0', x + 1180, y + 410, 64, { f: 'KB', align: 'center' }, S.at('zero') - 0.2, 0.4);
  L.TXT('basically nothing, on average', x + 800, y + 870, 44, { f: 'KB', align: 'center' }, S.at('basically') - 0.3, 0.6);
});
def(LONG, 'c2d', blk(2, 4), { purpose: 'members of that team reported their own attempts to repeat the jam and chocolate results didn\'t find the effect', shot: 'pan right; a jar card and a chocolate card, each with "tried again" and a cross; push on the crosses', sfx: 'pen; two soft taps on the crosses' }, (S, L) => {
  const [x, y] = blk(2, 4);
  L.TXT('tried again', x + 800, y + 110, 56, { f: 'KB', align: 'center' }, S.at('repeat') - 0.4, 0.4);
  L.box(x + 240, y + 220, 460, 460, S.at('jam') - 0.5, 0.3, { r: 20 }); jamTable(L, x + 290, y + 470, 360, 24, S.at('jam') - 0.3, { s: 0.6 }); L.TXT('jam result', x + 470, y + 620, 44, { f: 'KB', align: 'center' }, S.at('jam'), 0.3);
  L.box(x + 900, y + 220, 460, 460, S.at('chocolate') - 0.5, 0.3, { r: 20 }); chocTray(L, x + 1000, y + 270, 260, 30, S.at('chocolate') - 0.3, { dt: 0.008 }); L.TXT('chocolate result', x + 1130, y + 620, 44, { f: 'KB', align: 'center' }, S.at('chocolate'), 0.3);
  L.cross(x + 640, y + 280, 2.4, S.at('effect') - 0.4); L.cross(x + 1300, y + 280, 2.4, S.at('effect') - 0.2);
  L.TXT('no effect found (reported)', x + 800, y + 800, 46, { f: 'KB', align: 'center' }, S.at('effect') - 0.1, 0.5);
});
def(LONG, 'c2d2', blk(2, 5), { purpose: 'the counts were small: 31 vs 4 can swing from day to day, store to store, crowd to crowd', shot: 'pan right; "31 vs 4" small; three little day cards with a wobbling scale; push on "small counts swing"', sfx: 'pen; a light wobble creak' }, (S, L) => {
  const [x, y] = blk(2, 5);
  L.TXT('31 buyers vs 4', x + 800, y + 140, 70, { f: 'KB', align: 'center' }, S.at('buyers') - 0.4, 0.4);
  seesaw(L, x + 800, y + 560, 700, -0.6, S.at('small') - 0.4, {}); seesaw(L, x + 800, y + 560, 700, 0.6, S.at('swing') - 0.2, {});
  [['next day', 'day'], ['another store', 'store'], ['new crowd', 'crowd']].forEach(([s, k], i) => { card(L, x + 180 + i * 440, y + 640, 360, 150, S.at(k) - 0.4, { lines: [[s, 40, 'PH'], ['?', 50]] }); });
  L.TXT('small counts swing', x + 800, y + 300, 50, { f: 'PH', align: 'center', col: L.INK2 }, S.at('swing') - 0.3, 0.4);
});
def(LONG, 'c2e', blk(2, 6), { purpose: 'not wrong, not faked: a real result on those days; the famous version ("more choice is always bad") was too simple', shot: 'pan right; a "REAL RESULT" stamp on the jam table card; then the slogan card gets a "TOO SIMPLE" stamp; push on the stamp', sfx: 'two rubber-stamp thumps' }, (S, L) => {
  const [x, y] = blk(2, 6);
  L.box(x + 120, y + 140, 600, 460, S.t0 + 0.1, 0.3, { r: 20 }); jamTable(L, x + 170, y + 420, 500, 6, S.t0 + 0.3, { s: 1.0 }); L.TXT('those days, that table', x + 420, y + 540, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('days') - 0.2, 0.4);
  stamp(L, x + 420, y + 240, 'REAL RESULT', 52, S.at('real') - 0.3, { rot: -0.1 });
  L.TXT('not wrong · not faked', x + 420, y + 720, 44, { f: 'KB', align: 'center' }, S.at('faked') - 0.4, 0.4);
  card(L, x + 860, y + 200, 620, 260, S.at('famous') - 0.4, { lines: [['"more choice is', 50], ['ALWAYS bad"', 56]] });
  stamp(L, x + 1170, y + 600, 'TOO SIMPLE', 60, S.at('simple') - 0.3, { rot: 0.08 });
});
def(LONG, 'c2e2', blk(2, 7), { purpose: 'how we actually shop: people travel to the biggest selection, pick the long menu; if more choice always repelled, those places wouldn\'t exist', shot: 'pan right; a road with a little car heading to a big store "BIGGEST SELECTION"; a long menu; push on the store', sfx: 'a small car hum; a shop bell' }, (S, L) => {
  const [x, y] = blk(2, 7);
  storeFront(L, x + 760, y + 220, 760, 480, S.at('store') - 0.5, { sign: 'BIGGEST SELECTION', n: 16 });
  L.INK_(L.line(x + 80, y + 780, x + 760, y + 780), { w: 3, amp: 0.4, passes: 1 }, S.at('drive') - 0.4, 0.15);
  const car = L.rrect(x + 200, y + 700, 200, 70, 20); L.FILL(car, S.at('drive') - 0.2); L.MRK([car], { col: L.GRY2, w: 10, edge: false }, S.at('drive') - 0.15, 0.05); L.INK_(car, { closed: true, w: 3, amp: 0.3 }, S.at('drive') - 0.2, 0.1);
  [240, 360].forEach(cx => { const w = L.ell(x + cx, y + 772, 22, 22, 0, L.TAU, 16); L.FILL(w, S.at('drive')); L.INK_(w, { closed: true, w: 3, amp: 0.1, passes: 1 }, S.at('drive'), 0.05); });
  L.inkArrow([[x + 440, y + 740], [x + 720, y + 740]], { w: 4 }, S.at('across') - 0.2, 0.3);
  L.sheet(x + 120, y + 160, 220, 420, S.at('menu') - 0.4, { lines: 14 }); L.TXT('long menu', x + 230, y + 630, 40, { f: 'KB', align: 'center' }, S.at('menu') - 0.2, 0.3);
  L.TXT('they still exist', x + 1140, y + 830, 46, { f: 'KB', align: 'center' }, S.at('exist') - 0.4, 0.4);
});
def(LONG, 'c2f', blk(2, 8, 1300, 800), { purpose: 'an average near zero can hide two opposite effects cancelling out; so the real question became "when?"', shot: 'pan right; a level see-saw with "overload" on one end and "more is better" on the other; "WHEN?" lettered big; hold', sfx: 'a balanced creak; a rising pluck on "when"' }, (S, L) => {
  const [x, y] = blk(2, 8, 1300, 800);
  seesaw(L, x + 650, y + 520, 900, 0, S.at('cancel') - 0.5, { l: 'overload', r: 'more is better', lt: S.at('overload') - 0.3, rt: S.at('better') - 0.3, ls: 46 });
  L.TXT('= 0 on average', x + 650, y + 620, 44, { f: 'PH', align: 'center', col: L.INK2 }, S.at('others') - 0.2, 0.4);
  L.TXT('WHEN?', x + 650, y + 220, 120, { f: 'KB', align: 'center' }, S.at('when') - 0.3, 0.4); L.swash(x + 470, y + 250, x + 830, S.at('when') + 0.3);
});

// ===== chapter 3: when it's real =====
chapter(LONG, 'ch3', 3, 3, "WHEN IT'S REAL");
def(LONG, 'c3a', blk(3, 1), { purpose: 'who, when: Chernev, Bockenholt & Goodman, 2015; 99 results, 7,000+ people; what did the overload studies share?', shot: 'pan right; year tag, three heads, a pile of cards with a magnifier over the yellow ones; push on the magnifier', sfx: 'pen; a soft riffle' }, (S, L) => {
  const [x, y] = blk(3, 1);
  tag(L, x + 220, y + 110, '2015', 72, S.at('fifteen') - 0.4, { tint: L.YEL });
  [['Chernev', 'chernev', 'cap'], ['Bockenholt', 'ulf', 'tuft'], ['Goodman', 'goodman', 'messy']].forEach(([n, k, h], i) => { L.head(x + 180 + i * 240, y + 340, 58, S.at(k) - 0.5, { kind: 'think', look: [0.5, 0], hair: h, k: 0.4 }); L.TXT(n, x + 180 + i * 240, y + 460, 32, { f: 'PH', align: 'center', col: L.INK2 }, S.at(k) - 0.2, 0.4); });
  cardPile(L, x + 880, y + 160, 40, 8, 70, S.at('ninety') - 0.6, 0.02);
  L.TXT('99 results · 7,000+ people', x + 420, y + 620, 44, { f: 'KB', align: 'center' }, S.at('seven') - 0.6, 0.5);
  magnifier(L, x + 1200, y + 330, 110, S.at('common') - 0.6); L.TXT('what do they share?', x + 1150, y + 720, 46, { f: 'KB', align: 'center' }, S.at('common') - 0.3, 0.5);
});
def(LONG, 'c3b', blk(3, 2), { purpose: 'condition 1: a complicated set (hard to compare, many features, no obvious best)', shot: 'pan right; four dial outlines numbered 1–4 along the top (the recurring dials); dial 1 turns up; option cards with crossing feature arrows; push on dial 1', sfx: 'pen; a dial click as it turns' }, (S, L) => {
  const [x, y] = blk(3, 2);
  [1, 2, 3, 4].forEach(n => { const g = cond(L, x + 220 + (n - 1) * 380, y + 260, 120, n, ['complex options', 'hard task', 'unsure what I want', 'goal: the best'][n - 1], S.at('four') - 0.6 + n * 0.12, { ls: 30 }); if (n === 1) g.needle(0.85, S.at('complicated') - 0.3); });
  [0, 1, 2, 3].forEach(i => planCard(L, x + 220 + i * 300, y + 520, 1.1, S.at('compare') - 0.6 + i * 0.1));
  L.TXT('no obvious best', x + 800, y + 860, 46, { f: 'KB', align: 'center' }, S.at('obvious') - 0.3, 0.4);
});
def(LONG, 'c3b2', blk(3, 3), { purpose: 'example: phone plans (each wins and loses on something) vs ice cream flavours (just pick)', shot: 'pan right; a grid of plan cards with ticks and crosses, heavy; a light row of ice cream cones; push on the plans', sfx: 'pen; a light pluck on "ice cream"' }, (S, L) => {
  const [x, y] = blk(3, 3);
  L.TXT('picture this', x + 300, y + 90, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.t0 + 0.1, 0.3);
  for (let i = 0; i < 6; i++) planCard(L, x + 80 + (i % 3) * 200, y + 160 + Math.floor(i / 3) * 230, 1.05, S.at('phone') - 0.3 + i * 0.12);
  L.TXT('12 phone plans', x + 380, y + 680, 48, { f: 'KB', align: 'center' }, S.at('twelve') - 0.3, 0.3); L.TXT('heavy', x + 380, y + 760, 44, { f: 'PH', align: 'center', col: L.INK2 }, S.at('heavier') - 0.3, 0.3);
  for (let i = 0; i < 6; i++) cone(L, x + 900 + i * 100, y + 380, 1.2, S.at('ice') - 0.4 + i * 0.06, i === 2);
  L.TXT('12 ice creams', x + 1150, y + 680, 48, { f: 'KB', align: 'center' }, S.at('flavors') - 0.3, 0.3); L.TXT('just pick one', x + 1150, y + 760, 44, { f: 'PH', align: 'center', col: L.INK2 }, S.at('pick') - 0.3, 0.3);
});
def(LONG, 'c3c', blk(3, 4), { purpose: 'condition 2: a hard task (little time, lots of effort, a confusing layout)', shot: 'pan right; dial 2 turns up; an hourglass running low; a sweaty chooser; tiles scattered at odd angles; push on the tiles', sfx: 'a dial click; sand trickle on "time"' }, (S, L) => {
  const [x, y] = blk(3, 4);
  const g = cond(L, x + 260, y + 260, 140, 2, 'hard task', S.t0 + 0.1); g.needle(0.85, S.at('second') - 0.1);
  hourglass(L, x + 260, y + 620, 1.4, S.at('time') - 0.4); L.TXT('little time', x + 260, y + 790, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('time') - 0.1, 0.3);
  const P = L.person(x + 700, y + 820, 1.8, S.at('effort') - 0.6, { pose: 'shrug', kind: 'worry', look: [1, 0], hair: 'curly', k: 0.4 }); sweat(L, P, S.at('effort') - 0.2);
  const rot = [0.2, -0.3, 0.1, 0.4, -0.2, 0.3, -0.1, 0.25];
  rot.forEach((a, i) => { const cx = x + 1000 + (i % 4) * 130, cy = y + 300 + Math.floor(i / 4) * 200 + (i % 2) * 40, w = 90, h = 60, c = Math.cos(a), s = Math.sin(a); const p = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([px, py]) => [cx + px * c - py * s, cy + px * s + py * c]); const t = S.at('confusing') - 0.5 + i * 0.04; L.FILL(p, t); L.MRK([p], { col: L.GRY2, w: 8, edge: false }, t + 0.02, 0.03); L.INK_(p, { closed: true, w: 2, amp: 0.2, passes: 1 }, t, 0.04); });
  L.TXT('confusing layout', x + 1200, y + 760, 44, { f: 'KB', align: 'center' }, S.at('confusing') - 0.2, 0.4);
});
def(LONG, 'c3d', blk(3, 5), { purpose: 'condition 3: not knowing what you want (each option is one more to weigh) vs knowing you love strawberry (a big table helps)', shot: 'pan right; dial 3 turns up; a chooser with a "?" cloud in front of 24 jars; then a second chooser with a heart-strawberry thought, the yellow jar found; push on the found jar', sfx: 'a dial click; a bright pluck when the jar is found' }, (S, L) => {
  const [x, y] = blk(3, 5);
  const g = cond(L, x + 230, y + 220, 120, 3, 'unsure what I want', S.t0 + 0.1, { ls: 28 }); g.needle(0.85, S.at('third') - 0.1);
  const A = L.person(x + 230, y + 820, 1.6, S.at('favorite') - 0.8, { pose: 'stand', kind: 'worry', look: [1, -0.2], hair: 'long', k: 0.4 });
  L.bubble(x + 120, y + 380, 220, 110, S.at('favorite') - 0.4, { text: '?', size: 70, thought: true, tail: [A.head[0], A.head[1] - A.head[2] * 1.2] });
  jamTable(L, x + 420, y + 660, 520, 24, S.at('weigh') - 0.6, { s: 0.75 });
  const B2 = L.person(x + 1320, y + 820, 1.6, S.at('know') - 0.5, { pose: 'point', kind: 'smile', look: [-1, 0], hair: 'cap', k: 0.4, dir: -1 });
  L.bubble(x + 1200, y + 360, 300, 120, S.at('strawberry') - 0.5, { text: 'strawberry!', size: 40, thought: true, tail: [B2.head[0], B2.head[1] - B2.head[2] * 1.2] });
  jamTable(L, x + 980, y + 660, 200, 6, S.at('strawberry') - 0.3, { s: 0.75, hi: 2 }); L.TXT('easier to find', x + 1080, y + 790, 40, { f: 'KB', align: 'center' }, S.at('easier') - 0.3, 0.4);
});
def(LONG, 'c3e', blk(3, 6), { purpose: 'condition 4: your goal; trying to pick the one best option hurts more than browsing', shot: 'pan right; dial 4 turns up; a medal "THE BEST" over a chooser frowning; a relaxed browser strolling; push on the medal', sfx: 'a dial click; a small chime on "best"' }, (S, L) => {
  const [x, y] = blk(3, 6);
  const g = cond(L, x + 260, y + 260, 140, 4, 'goal: the best', S.t0 + 0.1); g.needle(0.85, S.at('fourth') - 0.1);
  const A = L.person(x + 760, y + 820, 1.8, S.at('pick') - 0.6, { pose: 'stand', kind: 'worry', look: [0, -1], hair: 'tuft', k: 0.4 }); medal(L, x + 760, y + 300, 1.3, S.at('best') - 0.4, 'THE BEST');
  L.TXT('hurts more', x + 760, y + 880, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('hurt') - 0.3, 0.3);
  const B2 = L.person(x + 1260, y + 820, 1.8, S.at('browsing') - 0.6, { pose: 'walk', kind: 'content', look: [1, 0], hair: 'bun', k: 0.4 }); L.TXT('just browsing', x + 1260, y + 400, 44, { f: 'KB', align: 'center' }, S.at('browsing') - 0.2, 0.4);
});
def(LONG, 'c3f', blk(3, 7), { purpose: 'back at the jam table: unusual flavours, unknown brand, no time to taste all, no favourite → most of the recipe', shot: 'pan right; the big jam table again (callback); four small dial icons tick one by one; "most of the recipe" lettered; push on the ticks', sfx: 'four ticks, one per condition' }, (S, L) => {
  const [x, y] = blk(3, 7);
  jamTable(L, x + 120, y + 560, 700, 24, S.t0 + 0.1, { dt: 0.01 });
  [['24 unusual flavors', 'unusual'], ['unknown brand', 'brand'], ['no time to taste all', 'time'], ['no favorite in mind', 'favorite']].forEach(([s, k], i) => { L.TXT(s, x + 1080, y + 200 + i * 130, 42, { f: 'PH', align: 'left' }, S.at(k) - 0.4, 0.4); L.check(x + 1030, y + 186 + i * 130, 1.6, S.at(k) - 0.1); numDot(L, x + 990, y + 186 + i * 130, i + 1, S.at(k) - 0.5, 26); });
  L.TXT('most of the recipe', x + 800, y + 820, 60, { f: 'KB', align: 'center' }, S.at('recipe') - 0.5, 0.5); L.swash(x + 540, y + 840, x + 1060, S.at('booth'));
});
def(LONG, 'c3g', blk(3, 8), { purpose: 'higher stakes: retirement plans, ~800,000 workers; every 10 extra funds → sign-up down roughly 2 points', shot: 'pan right; a fund menu sheet that grows longer in steps of ten; a line chart stepping down; push on the line', sfx: 'pen; a low pluck per step' }, (S, L) => {
  const [x, y] = blk(3, 8);
  tag(L, x + 340, y + 100, 'retirement plans', 50, S.at('retirement') - 0.4);
  L.TXT('~800,000 workers', x + 340, y + 200, 44, { f: 'PH', align: 'center', col: L.INK2 }, S.at('eight') - 0.4, 0.4);
  [10, 20, 30].forEach((n, i) => { L.sheet(x + 100 + i * 170, y + 300, 150, 200 + i * 120, S.at('ten') - 0.5 + i * 0.3, { lines: 4 + i * 4 }); L.TXT(`${n} funds`, x + 175 + i * 170, y + 560 + i * 120, 34, { f: 'KB', align: 'center' }, S.at('ten') - 0.3 + i * 0.3, 0.3); });
  L.INK_(L.line(x + 800, y + 760, x + 1480, y + 760), { w: 3, amp: 0.3 }, S.at('menu') - 0.4, 0.12); L.INK_(L.line(x + 800, y + 760, x + 800, y + 260), { w: 3, amp: 0.3 }, S.at('menu') - 0.35, 0.12);
  L.TXT('signed up', x + 860, y + 240, 36, { f: 'PH', col: L.INK2 }, S.at('signed') - 0.3, 0.3); L.TXT('funds on the menu →', x + 1150, y + 820, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('menu') - 0.2, 0.4);
  L.MST([[x + 820, y + 320], [x + 980, y + 320], [x + 980, y + 400], [x + 1140, y + 400], [x + 1140, y + 480], [x + 1300, y + 480], [x + 1300, y + 560], [x + 1460, y + 560]], { w: 10, col: L.YELD }, S.at('signed') - 0.2, 1.0);
  L.TXT('−2 points per 10 funds', x + 1150, y + 680, 40, { f: 'KB', align: 'center' }, S.at('points') - 0.4, 0.4); L.TXT('(roughly)', x + 1150, y + 730, 30, { f: 'PH', align: 'center', col: L.INK2 }, S.at('roughly') - 0.2, 0.3);
});
def(LONG, 'c3g2', blk(3, 9, 1300, 800), { purpose: 'stakes: savings for old age; for some, a longer list seems to have made them skip the choice altogether', shot: 'pan right; a piggy bank; a worker walks away from a long fund list; hold', sfx: 'a coin clink; soft footsteps' }, (S, L) => {
  const [x, y] = blk(3, 9, 1300, 800);
  piggy(L, x + 260, y + 300, 1.6, S.at('savings') - 0.4); L.TXT('savings for old age', x + 260, y + 520, 44, { f: 'KB', align: 'center' }, S.at('savings') - 0.1, 0.5);
  L.sheet(x + 640, y + 120, 220, 560, S.at('longer') - 0.5, { lines: 20 });
  const P = L.person(x + 1060, y + 720, 1.7, S.at('harder') - 0.5, { pose: 'walk', kind: 'sad', look: [1, 0], hair: 'tuft', k: 0.4 }); L.motion(x + 940, y + 560, 80, 3, S.at('skip') - 0.3);
  L.TXT('skipped it', x + 1060, y + 360, 48, { f: 'KB', align: 'center' }, S.at('skip') - 0.3, 0.4);
});

// ===== chapter 4: why more feels worse =====
chapter(LONG, 'ch4', 4, 4, 'WHY MORE FEELS WORSE');
def(LONG, 'c4a', blk(4, 1), { purpose: 'the four signs of overload (2015 review): less sure, more regret, putting it off, switching (or nothing)', shot: 'pan right; four sign cards drawn one by one, each with a small icon; push on "put it off"', sfx: 'pen; four taps' }, (S, L) => {
  const [x, y] = blk(4, 1);
  L.TXT('4 signs of overload', x + 800, y + 100, 60, { f: 'KB', align: 'center' }, S.at('four') - 0.4, 0.4);
  [['less sure', 'sure'], ['more regret', 'regret'], ['put it off', 'off'], ['switch, or skip', 'switch']].forEach(([s, k], i) => { card(L, x + 80 + i * 380, y + 260, 340, 300, S.at(k) - 0.5, { lines: [[String(i + 1), 64], [s, 42]], tint: i === 2 ? 'rgba(255,205,40,0.25)' : null }); });
  L.TXT('they travel together', x + 800, y + 720, 46, { f: 'PH', align: 'center', col: L.INK2 }, S.at('together') - 0.4, 0.5);
});
def(LONG, 'c4a2', blk(4, 2), { purpose: 'the strange part: the 30-chocolate people said choosing was more fun; drawn to the big menu, paying later', shot: 'pan right; the big tray; the chooser grinning "fun!"; a clock and "later" with the face redrawn sad; push on the face', sfx: 'a bright pluck on "fun"; a low pluck on "later"' }, (S, L) => {
  const [x, y] = blk(4, 2);
  chocTray(L, x + 100, y + 160, 480, 30, S.at('chocolate') - 0.5, { dt: 0.01 });
  const P = L.person(x + 900, y + 820, 2.0, S.at('fun') - 0.7, { pose: 'arms_up', kind: 'grin', look: [-1, 0], hair: 'bun', k: 0.4 }); L.TXT('fun!', x + 900, y + 260, 60, { f: 'KB', align: 'center' }, S.at('fun') - 0.2, 0.3);
  L.TXT('drawn to the big menu...', x + 340, y + 720, 42, { f: 'KB', align: 'center' }, S.at('drawn') - 0.3, 0.5);
  L.clock(x + 1320, y + 300, 70, S.at('later') - 0.5); L.TXT('later', x + 1320, y + 430, 46, { f: 'KB', align: 'center' }, S.at('later') - 0.3, 0.3);
  L.react(P, S.at('picked') - 0.4, { kind: 'sad', look: [1, 0] }); L.TXT('...pay for it after', x + 1260, y + 720, 42, { f: 'KB', align: 'center' }, S.at('picked') - 0.2, 0.5);
});
def(LONG, 'c4b', blk(4, 3), { purpose: 'putting it off = the Friday scroll; each row makes the next harder to commit to; pick the familiar show', shot: 'pan right; the TV grid again (callback to the cold open), rows greying as the arrow passes; the old favourite tile glows; push on it', sfx: 'remote clicks; a soft resigned pluck on "familiar"' }, (S, L) => {
  const [x, y] = blk(4, 3);
  const g = tvGrid(L, x + 300, y + 100, 760, 500, S.at('friday') - 0.6, { dt: 0.015, play: true });
  scrollMarks(L, x + 1100, y + 120, 380, S.at('scroll') - 0.3);
  [0, 1, 2].forEach(r => L.MRK([L.rrect(x + 310, y + 110 + r * 120, 740, 110, 8)], { col: L.GRY, w: 16, edge: false }, S.at('harder') - 0.6 + r * 0.25, 0.2));
  L.TXT('decide later', x + 1300, y + 640, 46, { f: 'KB', align: 'center' }, S.at('later') - 0.3, 0.4);
  hiTile(L, g, 3, 0, S.at('familiar') - 0.3, '10×'); L.TXT('the familiar one', x + 680, y + 760, 46, { f: 'KB', align: 'center' }, S.at('familiar') - 0.1, 0.5);
});
def(LONG, 'c4c', blk(4, 4), { purpose: 'regret: with 30 options it\'s easy to imagine one of the other 29 was better; the doubt follows you into the first bite', shot: 'pan right; the chooser bites one chocolate; a thought cloud fills with 29 small chocolates and a "?"; push on the cloud', sfx: 'a small bite crunch; a soft question pluck' }, (S, L) => {
  const [x, y] = blk(4, 4);
  const P = L.person(x + 400, y + 840, 2.2, S.t0 + 0.1, { pose: 'hold', kind: 'neutral', look: [1, -0.3], hair: 'bun', k: 0.4, reach2: [x + 470, y + 470] });
  const c = L.ell(x + 470, y + 460, 18, 18, 0, L.TAU, 16); L.FILL(c, S.at('thirty') - 0.3); L.MRK([c], { col: L.YEL, w: 8, edge: false }, S.at('thirty') - 0.25, 0.03); L.INK_(c, { closed: true, w: 2.2, amp: 0.1, passes: 1 }, S.at('thirty') - 0.3, 0.04);
  cloud(L, x + 1050, y + 330, 760, 420, S.at('imagine') - 0.5, { tint: L.GRY2 });
  for (let i = 0; i < 29; i++) { const cx = x + 760 + (i % 8) * 80, cy = y + 210 + Math.floor(i / 8) * 75, cc = L.ell(cx, cy, 24, 24, 0, L.TAU, 14), t = S.at('twenty') - 0.3 + i * 0.03; L.FILL(cc, t); L.MRK([cc], { col: 'rgba(110,80,60,0.45)', w: 6, edge: false }, t + 0.02, 0.02); L.INK_(cc, { closed: true, w: 1.8, amp: 0.1, passes: 1 }, t, 0.03); }
  L.TXT('better?', x + 1050, y + 620, 50, { f: 'KB', align: 'center' }, S.at('better') - 0.3, 0.3);
  L.react(P, S.at('doubt') - 0.3, { kind: 'worry', look: [1, -0.5] }); L.TXT('small doubt, first bite', x + 900, y + 820, 42, { f: 'PH', align: 'center', col: L.INK2 }, S.at('bite') - 0.5, 0.5);
});
def(LONG, 'c4d', blk(4, 5), { purpose: 'responsibility grows with the menu: 2 options and wrong = bad luck; 30 = feels like your fault', shot: 'pan right; left: two doors and a dice "bad luck"; right: 30 tiles and a person pointing at themselves "my fault"; push on the pointing', sfx: 'a dice rattle; a small thud on "fault"' }, (S, L) => {
  const [x, y] = blk(4, 5);
  L.TXT('responsibility grows', x + 800, y + 90, 56, { f: 'KB', align: 'center' }, S.t0 + 0.2, 0.4);
  [0, 1].forEach(i => { const b = L.rrect(x + 150 + i * 200, y + 220, 160, 220, 12); L.FILL(b, S.at('two') - 0.4 + i * 0.1); L.MRK([b], { col: L.GRY2, w: 10, edge: false }, S.at('two') - 0.35 + i * 0.1, 0.05); L.INK_(b, { closed: true, w: 3, amp: 0.3 }, S.at('two') - 0.4 + i * 0.1, 0.1); });
  const d = L.rrect(x + 290, y + 500, 90, 90, 14); L.FILL(d, S.at('luck') - 0.4); L.INK_(d, { closed: true, w: 3, amp: 0.2, passes: 1 }, S.at('luck') - 0.4, 0.06); [[310, 520], [355, 565], [332, 543]].forEach(([dx, dy]) => dot(L, x + dx, y + dy, 7, S.at('luck') - 0.3));
  L.TXT('2 options: bad luck', x + 330, y + 720, 44, { f: 'KB', align: 'center' }, S.at('luck') - 0.2, 0.4);
  for (let i = 0; i < 30; i++) { const tl = L.rrect(x + 860 + (i % 6) * 70, y + 200 + Math.floor(i / 6) * 60, 58, 46, 5), t = S.at('thirty') - 0.4 + i * 0.01; L.FILL(tl, t); L.MRK([tl], { col: L.GRY2, w: 6, edge: false }, t + 0.02, 0.02); L.INK_(tl, { closed: true, w: 1.6, amp: 0.1, passes: 1 }, t, 0.03); }
  const P = L.person(x + 1380, y + 780, 1.6, S.at('feels') - 0.6, { pose: 'stand', kind: 'sad', look: [-0.3, 0], hair: 'tuft', k: 0.4, reach2: [x + 1395, y + 600] });
  L.TXT('30 options: my fault', x + 1150, y + 860, 44, { f: 'KB', align: 'center' }, S.at('fault') - 0.4, 0.4);
});
def(LONG, 'c4e', blk(4, 6, 1300, 800), { purpose: 'not fate: change the four conditions and overload shrinks → the part you can use', shot: 'pan right; four small dials turn down one by one; an arrow to a notebook "what to try"; hold', sfx: 'four dial clicks; a warm pluck' }, (S, L) => {
  const [x, y] = blk(4, 6, 1300, 800);
  L.TXT('not fate', x + 650, y + 90, 60, { f: 'KB', align: 'center' }, S.at('fate') - 0.3, 0.4);
  [1, 2, 3, 4].forEach(n => { const g = cond(L, x + 170 + (n - 1) * 320, y + 340, 100, n, ['complex', 'hard task', 'unsure', 'the best'][n - 1], S.at('four') - 0.6 + n * 0.1, { v: 0.85, ls: 28 }); g.needle(0.15, S.at('shrinks') - 0.6 + n * 0.15); });
  L.inkArrow([[x + 500, y + 600], [x + 760, y + 600]], { w: 4 }, S.at('use') - 0.5, 0.3); L.TXT('what you can use', x + 650, y + 700, 50, { f: 'KB', align: 'center' }, S.at('use') - 0.3, 0.5);
});

// ===== chapter 5: what to try =====
chapter(LONG, 'ch5', 5, 5, 'WHAT TO TRY');
def(LONG, 'c5a', blk(5, 1, 1300, 800), { purpose: 'framing: information, not a prescription; no magic fix; each idea comes from the four conditions', shot: 'pan right from the banner; a card "information, not a prescription"; the four dial icons small beneath; push on the card', sfx: 'pen' }, (S, L) => {
  const [x, y] = blk(5, 1, 1300, 800);
  card(L, x + 200, y + 120, 900, 260, S.t0 + 0.1, { lines: [['information,', 60], ['not a prescription', 60]], tint: 'rgba(255,205,40,0.25)' });
  L.TXT('no magic fix', x + 650, y + 480, 46, { f: 'PH', align: 'center', col: L.INK2 }, S.at('magic') - 0.3, 0.4);
  [1, 2, 3, 4].forEach(n => numDot(L, x + 350 + (n - 1) * 200, y + 640, n, S.at('conditions') - 0.5 + n * 0.1, 40));
});
def(LONG, 'c5b', blk(5, 2), { purpose: 'tip 1: decide what you want before you look (two must-haves); clear preferences protect; turns condition 3 off', shot: 'pan right; numbered dot 1; a sticky note "must-haves" with two lines; dial 3 turns down; push on the sticky', sfx: 'pen; a dial click down' }, (S, L) => {
  const [x, y] = blk(5, 2);
  numDot(L, x + 140, y + 140, 1, S.t0 + 0.1, 60); L.TXT('decide before you look', x + 700, y + 160, 60, { f: 'KB', align: 'center' }, S.at('decide') - 0.3, 0.5);
  sticky(L, x + 160, y + 300, 520, 380, ['MUST-HAVES', '1. a genre', '2. a price'], S.at('write') - 0.4, { size: 46, lh: 90, lt: [S.at('write') - 0.2, S.at('genre') - 0.3, S.at('price') - 0.3] });
  const g = cond(L, x + 1150, y + 480, 170, 3, 'unsure what I want', S.at('preferences') - 1.0, { v: 0.85, ls: 34 }); g.needle(0.12, S.at('three') - 0.4);
  L.TXT('turned off', x + 1150, y + 800, 46, { f: 'KB', align: 'center' }, S.at('off') - 0.3, 0.4);
});
def(LONG, 'c5c', blk(5, 3), { purpose: 'tip 2: sort before you choose; Mogilner, Rudnick & Iyengar 2008: category labels alone raised satisfaction; make your own groups', shot: 'pan right; numbered dot 2; year tag; a scatter of tiles slides into three labelled boxes (comedy, drama, short); push on the boxes', sfx: 'pen; three soft drops into the boxes' }, (S, L) => {
  const [x, y] = blk(5, 3);
  numDot(L, x + 140, y + 140, 2, S.t0 + 0.1, 60); L.TXT('sort before you choose', x + 700, y + 160, 60, { f: 'KB', align: 'center' }, S.at('sort') - 0.3, 0.5);
  tag(L, x + 360, y + 300, '2008 · Mogilner, Rudnick, Iyengar', 38, S.at('eight') - 0.6);
  L.TXT('just adding categories', x + 360, y + 420, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('grouping') - 0.3, 0.4); L.TXT('→ more satisfied', x + 360, y + 490, 46, { f: 'KB', align: 'center' }, S.at('satisfied') - 0.3, 0.4);
  [['comedy', 'comedy'], ['drama', 'drama'], ['short', 'short']].forEach(([s, k], i) => catBox(L, x + 760 + i * 280, y + 340 + (i % 2) * 40, 240, 230, s, S.at(k) - 0.6, 6, 0.04));
  L.TXT('make your own groups', x + 1060, y + 760, 46, { f: 'KB', align: 'center' }, S.at('own') - 0.4, 0.5);
});
def(LONG, 'c5d', blk(5, 4), { purpose: 'tip 3: cut it down, then decide (a shortlist of three); for small choices aim for good enough, not the best (condition 4)', shot: 'pan right; numbered dot 3; a grid of tiles, three get yellow rings and the rest fade grey; "good enough ✓" vs the BEST medal crossed; push on "good enough"', sfx: 'three plucks for the shortlist; a tick' }, (S, L) => {
  const [x, y] = blk(5, 4);
  numDot(L, x + 140, y + 140, 3, S.t0 + 0.1, 60); L.TXT('cut it down, then decide', x + 700, y + 160, 60, { f: 'KB', align: 'center' }, S.at('cut') - 0.3, 0.5);
  const g = tvGrid(L, x + 120, y + 270, 640, 420, S.at('cut') - 0.1, { stand: false, dt: 0.01 });
  [[0, 1], [1, 3], [2, 2]].forEach(([r, c], i) => hiTile(L, g, r, c, S.at('pick') - 0.3 + i * 0.25, String(i + 1)));
  L.MRK([L.rrect(x + 125, y + 275, 630, 410, 10)], { col: 'rgba(251,250,246,0.55)', w: 24, edge: false, op: 'source-over' }, S.at('rest') - 0.3, 0.3);
  [[0, 1], [1, 3], [2, 2]].forEach(([r, c], i) => hiTile(L, g, r, c, S.at('rest') + 0.1, String(i + 1)));
  L.TXT('good enough', x + 1080, y + 380, 60, { f: 'KB', align: 'center' }, S.at('enough') - 0.4, 0.4); L.check(x + 1300, y + 360, 2.2, S.at('enough'));
  medal(L, x + 1180, y + 640, 1.0, S.at('best') - 0.3, 'BEST'); L.cross(x + 1180, y + 640, 3, S.at('best'));
  numDot(L, x + 960, y + 780, 4, S.at('four') - 0.4, 34); L.TXT('= condition 4', x + 1120, y + 794, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('four') - 0.2, 0.4);
});
def(LONG, 'c5d2', blk(5, 5), { purpose: 'all three on a Friday night: decide (funny, under 30 min), look only in that row, pick from the first three, press play', shot: 'pan right; a notepad plan ticked line by line next to a small TV with one row lit; a big play button; push on play', sfx: 'pen; three ticks; a soft remote click on "play"' }, (S, L) => {
  const [x, y] = blk(5, 5);
  notepad(L, x + 100, y + 120, 760, 660, S.at('together') - 0.4, ['funny, under 30 min', 'only that row', 'first 3 that fit', 'press play'], { size: 46, lh: 140, it: [S.at('funny') - 0.5, S.at('row') - 0.4, S.at('three') - 0.4, S.at('play') - 0.4] });
  const g = tvGrid(L, x + 960, y + 160, 540, 360, S.at('app') - 0.4, { rows: 3, cols: 4, dt: 0.01 });
  L.MRK([L.rrect(x + 962, y + 162 + 1 * 118, 536, 116, 8)], { col: L.YEL, w: 16, edge: false }, S.at('row') - 0.2, 0.2);
  const pb = L.ell(x + 1230, y + 720, 70, 70, 0, L.TAU, 30); L.FILL(pb, S.at('play') - 0.2); L.MRK([pb], { col: L.YEL, w: 14 }, S.at('play') - 0.1, 0.08); L.INK_(pb, { closed: true, w: 3.4, amp: 0.3 }, S.at('play') - 0.2, 0.1); L.INK_([[x + 1205, y + 685], [x + 1265, y + 720], [x + 1205, y + 755], [x + 1205, y + 685]], { w: 3.4, amp: 0.2, passes: 1 }, S.at('play'), 0.08);
});
def(LONG, 'c5e', blk(5, 6, 1300, 800), { purpose: 'tease the next page of the set: chasing the best vs good enough', shot: 'pan right; a magnifier over two near-identical sweaters; "next page" tag with an arrow; hold', sfx: 'pen; a page-turn-free soft pluck' }, (S, L) => {
  const [x, y] = blk(5, 6, 1300, 800);
  [0, 1].forEach(i => { const cx = x + 300 + i * 280, b = [[cx - 90, y + 300], [cx - 40, y + 260], [cx + 40, y + 260], [cx + 90, y + 300], [cx + 70, y + 360], [cx + 50, y + 340], [cx + 50, y + 520], [cx - 50, y + 520], [cx - 50, y + 340], [cx - 70, y + 360]]; L.FILL(b, S.at('best') - 0.4 + i * 0.1); L.MRK([b], { col: i ? L.GRY2 : L.GRY, w: 14 }, S.at('best') - 0.35 + i * 0.1, 0.06); L.INK_(b, { closed: true, w: 3, amp: 0.3 }, S.at('best') - 0.4 + i * 0.1, 0.12); });
  magnifier(L, x + 440, y + 390, 120, S.at('enough') - 0.5);
  L.TXT('the best vs good enough', x + 440, y + 680, 48, { f: 'KB', align: 'center' }, S.at('enough') - 0.2, 0.5);
  tag(L, x + 1000, y + 300, 'next page', 54, S.at('page') - 0.4, { tint: L.YEL }); L.inkArrow([[x + 900, y + 420], [x + 1150, y + 420]], { w: 4 }, S.at('page') - 0.1, 0.3);
});

// ===== ending (row 0 again) =====
def(LONG, 'end1', blk(0, 1), { purpose: 'payoff: back to the Friday-night couch (callback to hook1)', shot: 'a long move back up the page to the opening couch and TV, then a slow push on the TV grid', sfx: 'silent move; remote click', noAutoCam: true }, (S, L) => {
  const B = blk(0, 1), [x, y] = B, c = S.fit(B);
  S.cam(S.t0 - 0.2, (x + 800 + blk(5, 6)[0] + 650) / 2, (y + 450 + 5 * GY + 400) / 2, 0.13, 1.1, 'io');
  S.cam(S.t0 + 0.9, c.x, c.y, c.z, 1.2, 'io');
  S.cam(S.at('shows') - 0.4, x + 1150, y + 330, c.z * 1.3, Math.max(1, S.end - S.at('shows') + 0.4), 'sin');
});
def(LONG, 'end2', blk(0, 5), { purpose: 'the recipe recap (giant menu you can\'t compare + no mood + hunting the perfect pick); change one → shorter scroll; this starts the set "why deciding feels so hard"', shot: 'move right; three recap icons each crossed one at a time, the scroll arrow shrinks; three set cards (1 lit); push on card 1', sfx: 'three ticks; a warm pluck' }, (S, L) => {
  const [x, y] = blk(0, 5);
  tvGrid(L, x + 80, y + 120, 300, 200, S.at('menu') - 0.5, { stand: false, dt: 0.005 }); L.TXT("can't compare", x + 230, y + 380, 38, { f: 'KB', align: 'center' }, S.at('compare') - 0.3, 0.3);
  L.bubble(x + 520, y + 140, 220, 140, S.at('mood') - 0.5, { text: '?', size: 80, thought: true }); L.TXT('no mood in mind', x + 630, y + 380, 38, { f: 'KB', align: 'center' }, S.at('mood') - 0.2, 0.3);
  medal(L, x + 1030, y + 240, 1.0, S.at('perfect') - 0.4, 'BEST'); L.TXT('the perfect pick', x + 1030, y + 380, 38, { f: 'KB', align: 'center' }, S.at('perfect') - 0.1, 0.3);
  L.cross(x + 630, y + 200, 3, S.at('change') - 0.2);
  L.inkArrow([[x + 1360, y + 120], [x + 1360, y + 420]], { w: 4 }, S.at('scrolling') - 0.6, 0.2); L.inkArrow([[x + 1440, y + 120], [x + 1440, y + 220]], { w: 4 }, S.at('shorter') - 0.3, 0.2);
  [['choice overload', 'set'], ['maximizers', 'deciding'], ['regret', 'hard']].forEach(([t, k], i) => card(L, x + 280 + i * 360, y + 520, 320, 200, S.at(k) - 0.4 + i * 0.15, { lines: [[String(i + 1), 54], [t, 30, 'PH']], tint: i === 0 ? 'rgba(255,205,40,0.25)' : null }));
  L.TXT('why deciding feels so hard', x + 820, y + 820, 44, { f: 'KB', align: 'center' }, S.at('hard') - 0.2, 0.5);
});
def(LONG, 'end3', blk(0, 6), { purpose: 'one specific comment question + one subscribe line', shot: 'move right; the question card fills the frame', sfx: 'pen; a kalimba on "subscribe"' }, (S, L) => {
  const [x, y] = blk(0, 6);
  L.bubble(x + 160, y + 120, 1280, 330, S.t0 + 0.2, { tint: 'rgba(255,205,40,0.25)', tail: [x + 400, y + 560] });
  L.TXT('What choice freezes you', x + 800, y + 250, 62, { f: 'KB', align: 'center' }, S.at('choice') - 0.4, 0.8);
  L.TXT('every time?', x + 800, y + 350, 62, { f: 'KB', align: 'center' }, S.at('time') - 0.5, 0.5);
  L.TXT('food · shows · something bigger', x + 800, y + 560, 46, { f: 'PH', align: 'center', col: L.INK2 }, S.at('food') - 0.3, 0.8);
  L.box(x + 560, y + 660, 480, 120, S.at('subscribe') - 0.4, 0.3, { r: 30, tint: L.YEL });
  L.TXT('SUBSCRIBE', x + 800, y + 742, 60, { f: 'KB', align: 'center' }, S.at('subscribe') - 0.2, 0.5);
});
def(LONG, 'card', blk(0, 7, 1400, 700), { purpose: 'end card (last ~20 s kept clear of key info for the YouTube end screen)', shot: 'move right to the card, then hold', sfx: 'closing chord (harp, glockenspiel, vibraphone)', push: 0.02 }, (S, L) => {
  const [x, y] = blk(0, 7, 1400, 700);
  L.ribbon(x + 700, y + 230, 860, 120, 'THE OVERTHINKING PAD', 62, S.t0 + 0.2, { d: 0.35, td: 0.9 });
  L.TXT('why your brain does this, on one page', x + 700, y + 420, 48, { f: 'PH', align: 'center', col: L.INK2 }, S.t0 + 1.3, 1.0);
  L.TXT('new pages Mon · Tue · Thu · Sat', x + 700, y + 520, 50, { f: 'KB', align: 'center' }, S.t0 + 2.4, 1.0);
  L.loop(x + 700, y + 230, 520, 110, S.t0 + 3.6, 0.6);
});

// ---------- the Short (9:16): blocks are tall, 900 × 1150 ----------
// EXP-overthinkingpad-001 TREATMENT #3 (your-moment-first; arms alternate, 11-30 was a control)
const SBW = 900, SBH = 1150, sblk = i => [i * 1050, 0, SBW, SBH];
const SHORT = {};
def(SHORT, 's1', sblk(0), { purpose: 'hook in the first second (your moment): 20 minutes of scrolling, nothing picked', shot: 'opens close on the TV grid with the scroll arrows from frame 0; pull back to "you" on the couch with the remote and the 20-min clock', sfx: 'remote clicks from frame 0; a clock tick on "twenty"', noAutoCam: true }, (S, L) => {
  const B = sblk(0), [x, y] = B, c = S.fit(B);
  S.cam(S.t0, x + 450, y + 330, c.z * 1.6, 0.01); S.cam(S.at('minutes') - 0.2, c.x, c.y, c.z * 1.03, 1.4, 'io');
  tvGrid(L, x + 90, y + 100, 720, 460, S.t0 - 1.5, { dt: 0.015, play: true });
  scrollMarks(L, x + 830, y + 140, 320, S.t0 - 0.3, 2); scrollMarks(L, x + 830, y + 140, 320, S.at('scrolling') + 0.2, 2);
  couch(L, x + 150, y + 1090, 600, S.t0 - 0.6);
  const P = L.person(x + 420, y + 1030, 2.0, S.t0 - 0.4, { pose: 'sit', you: true, kind: 'bored', look: [0, -1], hair: 'tuft', k: 0.4, reach2: [x + 560, y + 870] });
  remote(L, P, S.t0 - 0.1);
  L.clock(x + 170, y + 690, 60, S.at('twenty') - 0.4); tag(L, x + 170, y + 800, '20 min', 40, S.at('twenty') - 0.2);
  L.TXT('picked: 0', x + 700, y + 700, 54, { f: 'KB', align: 'center' }, S.at('picked') - 0.3, 0.3);
});
def(SHORT, 's2', sblk(1), { purpose: 'the famous study: 24 jams drew more shoppers than 6', shot: 'pan right; the big table with a crowd, the small table below with fewer heads', sfx: 'pen; crowd taps' }, (S, L) => {
  const [x, y] = sblk(1);
  tag(L, x + 450, y + 90, 'a famous study', 52, S.t0 + 0.1, { tint: L.YEL });
  crowd(L, x + 160, y + 220, 14, 7, 82, S.at('drew') - 0.4, 0.03);
  jamTable(L, x + 60, y + 480, 780, 24, S.at('twenty') - 0.5, { label: '24 jams' });
  crowd(L, x + 340, y + 740, 4, 4, 82, S.at('six') - 0.2, 0.05);
  jamTable(L, x + 260, y + 900, 380, 6, S.at('six') - 0.4, { label: '6 jams' });
});
def(SHORT, 's3', sblk(2), { purpose: 'the twist: of those who stopped, ~3% bought at the big table, ~30% at the small table', shot: 'pan right; two bars; 3% barely off the line, 30% tall in yellow; push on the gap', sfx: 'a low pluck; a bright pluck' }, (S, L) => {
  const [x, y] = sblk(2);
  L.TXT('bought a jar', x + 450, y + 110, 64, { f: 'KB', align: 'center' }, S.t0 + 0.1, 0.3);
  L.bars(x + 120, y + 860, 660, 640, [{ v: 0.06, label: '24 jams', top: '3%', col: L.GRY2, t: S.at('three') - 0.4 }, { v: 0.6, label: '6 jams', top: '30%', col: L.YEL, t: S.at('thirty') - 0.4 }], S.t0 + 0.1, { ls: 44, ts: 72 });
  L.TXT('(of the people who stopped)', x + 450, y + 990, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('stopped') - 0.2, 0.4);
});
def(SHORT, 's4', sblk(3), { purpose: 'case closed? No: 50 experiments pooled, average ≈ 0', shot: 'pan right; a "CASE CLOSED?" stamp; a pile of 50 cards; a flat yellow average line "≈ 0"; push on the line', sfx: 'a stamp thump; a flat tap' }, (S, L) => {
  const [x, y] = sblk(3);
  stamp(L, x + 450, y + 130, 'CASE CLOSED?', 60, S.t0 + 0.05, { rot: -0.08 });
  cardPile(L, x + 150, y + 300, 50, 10, 66, S.at('fifty') - 0.5, 0.015);
  L.TXT('50 experiments', x + 450, y + 720, 62, { f: 'KB', align: 'center' }, S.at('experiments') - 0.3, 0.3);
  L.MST(L.line(x + 120, y + 860, x + 780, y + 860), { w: 16, col: L.YEL }, S.at('average') - 0.2, 0.4);
  L.TXT('average ≈ 0', x + 450, y + 990, 76, { f: 'KB', align: 'center' }, S.at('zero') - 0.3, 0.3);
});
def(SHORT, 's5', sblk(4), { purpose: 'when it\'s real: four conditions (hard to compare, hard task, not knowing what you want, needing the best)', shot: 'pan right; four numbered dials stacked, each turning up as named', sfx: 'four dial clicks' }, (S, L) => {
  const [x, y] = sblk(4);
  L.TXT("when it's real", x + 450, y + 100, 64, { f: 'KB', align: 'center' }, S.t0 + 0.1, 0.3);
  [['hard to compare', 'compare'], ['a hard task', 'task'], ['unsure what you want', 'want'], ['needing the best', 'best']].forEach(([s, k], i) => { const g = gauge(L, x + 220, y + 330 + i * 220, 90, S.at(k) - 0.6, { v: 0.15 }); g.needle(0.85, S.at(k) - 0.1); numDot(L, x + 90, y + 270 + i * 220, i + 1, S.at(k) - 0.5, 26); L.TXT(s, x + 360, y + 320 + i * 220, 44, { f: 'KB', align: 'left' }, S.at(k) - 0.3, 0.4); });
});
def(SHORT, 's6', sblk(5), { purpose: 'loop back: decide first, the menu shrinks; the comment question', shot: 'pan right; the couch again (callback to s1), a sticky "decide first"; the TV grid shrinks to three lit tiles; the question bubble; hold', sfx: 'remote click (loop); a warm pluck' }, (S, L) => {
  const [x, y] = sblk(5);
  sticky(L, x + 80, y + 60, 360, 200, ['DECIDE FIRST'], S.at('decide') - 0.4, { size: 46 });
  const g = tvGrid(L, x + 470, y + 60, 360, 240, S.t0 + 0.1, { rows: 3, cols: 4, dt: 0.005, stand: false });
  L.MRK([L.rrect(x + 472, y + 62, 356, 236, 8)], { col: 'rgba(251,250,246,0.6)', w: 24, edge: false, op: 'source-over' }, S.at('shrinks') - 0.4, 0.3);
  [[1, 0], [1, 1], [1, 2]].forEach(([r, c2], i) => hiTile(L, g, r, c2, S.at('shrinks') - 0.1 + i * 0.12));
  couch(L, x + 150, y + 1090, 600, S.t0 + 0.1);
  const P = L.person(x + 420, y + 1030, 2.0, S.t0 + 0.2, { pose: 'sit', you: true, kind: 'smile', look: [0, -1], hair: 'tuft', k: 0.4, reach2: [x + 560, y + 870] });
  remote(L, P, S.t0 + 0.5);
  L.bubble(x + 80, y + 360, 740, 170, S.at('freezes') - 0.6, { text: 'what choice freezes you?', size: 46, tail: [x + 420, y + 620] });
});

export default { long: { scenes: LONG }, short: { scenes: SHORT } };
