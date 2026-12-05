// The Overthinking Pad, episode 2026-12-05: "Why the Things You Didn't Do Haunt You Longer" (regret: action vs inaction).
// Storyboard + drawings per scene (purpose, shot, sfx per scene). Row 0 = cold open (scene first: late-night scrolling, the
// old friend in front of the bakery you both talked about; the ending glides back to it), rows 1-5 = chapters 1-5.
// Recurring objects: the bakery (the chance not taken), two roads (the one walked, the one dashed and growing), the peg card
// (action / inaction). Set "Why Deciding Feels So Hard" 3/3.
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

// ===== cold open (EXP-overthinkingpad-002 CONTROL: scene first) =====
def(LONG, 'hook1', blk(0, 1), { purpose: 'start inside the feeling: late at night, scrolling, you see an old friend in front of the bakery you both talked about opening; the quiet voice "why didn\'t I at least try?"', shot: 'opens close on "you" in bed lit by the phone from frame 0 (moon in the window); on "someone" a slow move right to the phone photo of the friend at the bakery; settle wide as the thought bubble is written', sfx: 'a soft phone tap on frame 0; a pen line on "bakery"; nothing on the move (no whoosh)', noAutoCam: true }, (S, L) => {
  const B = blk(0, 1), [x, y] = B, c = S.fit(B);
  S.cam(S.t0 - 0.01, x + 360, y + 520, 1.45, 0.01); S.cam(S.at('someone') - 0.4, x + 900, y + 450, c.z * 1.15, 1.6, 'io'); S.cam(S.at('voice') - 0.5, c.x, c.y, c.z * 1.02, 1.4, 'io');
  moon(L, x + 120, y + 130, 46, S.t0 - 1.3); L.INK_(L.rrect(x + 40, y + 60, 200, 170, 8), { closed: true, w: 2.6, amp: 0.4, passes: 1 }, S.t0 - 1.35, 0.1);
  const P = L.person(x + 380, y + 840, 1.5, S.t0 - 1.1, { pose: 'hold', you: true, kind: 'neutral', look: [0.8, -0.2], hair: 'tuft', k: 0.5 });
  const ph = handPhone(L, P, S.t0 - 0.5, 1.2);
  L.MRK([[[ph[0], ph[1] - 30], [ph[0] + 260, ph[1] - 160], [ph[0] + 260, ph[1] + 100]]], { col: 'rgba(255,205,40,0.25)', w: 20, ang: 1.1, edge: false }, S.t0 - 0.3, 0.2);
  const sc = bigPhone(L, x + 900, y + 430, 1.2, S.at('scrolling') - 0.5);
  bakery(L, sc[0] + 20, sc[1] + 400, sc[2] - 40, S.at('bakery') - 0.8, { k: 0.6 });
  const F = L.person(sc[0] + 70, sc[1] + 470, 0.55, S.at('know') - 0.3, { pose: 'wave', kind: 'grin', look: [0.4, 0.2], hair: 'bun', k: 0.4 });
  L.TXT('opened today!', sc[0] + sc[2] / 2, sc[1] + 50, 30, { f: 'KB', align: 'center' }, S.at('opening') - 0.4, 0.4);
  L.react(P, S.at('too') - 0.1, { kind: 'sad', look: [0.8, -0.2] });
  L.bubble(x + 1150, y + 90, 420, 230, S.at('quiet') - 0.4, { thought: true, tail: [x + 430, y + 560], tint: 'rgba(150,150,150,0.14)' });
  L.TXT("why didn't I", x + 1360, y + 190, 44, { f: 'KB', align: 'center' }, S.at('why') - 0.2, 0.4);
  L.TXT('at least try?', x + 1360, y + 260, 44, { f: 'KB', align: 'center' }, S.at('least') - 0.1, 0.4);
});
def(LONG, 'hook2', blk(0, 2), { purpose: 'the surprising claim: looking back on the past week, the stings are things we did; looking back on a whole life, many say the things they didn\'t do hurt most', shot: 'pan right; left half: a week strip with a spilled-coffee DID mark; right half: a life timeline with a dashed road rising off it; push on the dashed road', sfx: 'pen; a tick per day; a low pluck on "didn\'t"' }, (S, L) => {
  const [x, y] = blk(0, 2);
  tag(L, x + 380, y + 110, 'past week', 50, S.at('week') - 0.4);
  weekStrip(L, x + 80, y + 220, 600, S.at('week') - 0.1, { hl: 3 });
  L.cup(x + 290, y + 470, 1.2, S.at('mistakes') - 0.3); L.MRK([L.ell(x + 360, y + 520, 60, 16, 0, L.TAU, 20)], { col: 'rgba(120,80,40,0.45)', w: 8, edge: false }, S.at('sting') - 0.2, 0.08);
  tag(L, x + 380, y + 650, 'things I DID', 46, S.at('did') - 0.3, { tint: 'rgba(150,150,150,0.2)' });
  L.INK_(L.line(x + 780, y + 120, x + 780, y + 820), { w: 2, amp: 0.4, passes: 1, dash: [10, 10] }, S.at('but') - 0.3, 0.15);
  tag(L, x + 1200, y + 110, 'whole life', 50, S.at('whole') - 0.3, { tint: L.YEL });
  lifeLine(L, x + 880, y + 620, 640, S.at('life') - 0.2);
  roads(L, x + 880, y + 620, 640, S.at('many') - 0.4, { rise: 300, walked: false, hi: "things I DIDN'T do", glow: S.at('hurt') - 0.2, ls: 40 });
});
def(LONG, 'hook3', blk(0, 3), { purpose: 'promise: 30+ years of research on the flip; why it happens; a very public 2023 test; what it means for the choice you\'re putting off', shot: 'pan right; a stack of papers with "30+ years"; a peg board with two cards; a notepad with the three stops; push on the notepad', sfx: 'pen; three ticks' }, (S, L) => {
  const [x, y] = blk(0, 3);
  for (let i = 0; i < 4; i++) { const p = [[x + 120 + i * 14, y + 380 - i * 30], [x + 380 + i * 14, y + 380 - i * 30], [x + 380 + i * 14, y + 560 - i * 30], [x + 120 + i * 14, y + 560 - i * 30]]; L.FILL(p, S.at('psychologists') - 0.5 + i * 0.08); L.INK_(p, { closed: true, w: 2.4, amp: 0.3, passes: 1 }, S.at('psychologists') - 0.5 + i * 0.08, 0.06); }
  L.TXT('30+ years', x + 270, y + 680, 56, { f: 'KB', align: 'center' }, S.at('thirty') - 0.3, 0.4); L.swash(x + 140, y + 705, x + 400, S.at('years') - 0.1);
  notepad(L, x + 600, y + 120, 900, 680, S.at('why') - 0.8, ['why it happens', 'a very public test (2023)', 'the choice you\'re putting off'], { size: 46, lh: 170, it: [S.at('why') - 0.3, S.at('public') - 0.4, S.at('next') - 0.4] });
});
def(LONG, 'sting', blk(0, 4, 1300, 600), { purpose: 'channel sting (≤ 2 s, after the hook)', shot: 'quick move right across empty dots to the banner', sfx: 'one kalimba note', ease: 'q', move: 0.6 }, (S, L) => {
  const [x, y] = blk(0, 4, 1300, 600);
  L.ribbon(x + 650, y + 280, 860, 120, 'THE OVERTHINKING PAD', 64, S.t0 + 0.2, { d: 0.35, td: 0.9 });
  L.MST(L.bez([x + 520, y + 420], [x + 600, y + 520], [x + 740, y + 380], [x + 800, y + 470]), { w: 4, col: L.INK, amp: 1 }, S.t0 + 1.2, 0.4);
});

// ===== chapter 1: the investor who switched =====
chapter(LONG, 'ch1', 1, 1, 'THE INVESTOR WHO SWITCHED');
def(LONG, 'c1a', blk(1, 1), { purpose: 'early 1980s: Kahneman and Tversky give people a short story about two investors', shot: 'pan right; year tag; two heads with names; a story card with two little investors; push on the card', sfx: 'pen' }, (S, L) => {
  const [x, y] = blk(1, 1);
  tag(L, x + 220, y + 110, 'early 1980s', 60, S.at('eighties') - 0.5, { tint: L.YEL });
  L.head(x + 200, y + 360, 64, S.at('daniel') - 0.4, { kind: 'think', look: [1, 0], hair: 'messy', k: 0.5 }); L.TXT('Daniel Kahneman', x + 200, y + 490, 36, { f: 'KB', align: 'center' }, S.at('kahneman') - 0.2, 0.4);
  L.head(x + 520, y + 360, 64, S.at('amos') - 0.4, { kind: 'smile', look: [-1, 0], hair: 'tuft', k: 0.5 }); L.TXT('Amos Tversky', x + 520, y + 490, 36, { f: 'KB', align: 'center' }, S.at('tversky') - 0.2, 0.4);
  L.box(x + 800, y + 160, 700, 600, S.at('story') - 0.6, 0.3, { r: 20 });
  L.TXT('a short story', x + 1150, y + 240, 46, { f: 'KB', align: 'center' }, S.at('short') - 0.2, 0.3);
  L.person(x + 1000, y + 680, 1.0, S.at('two') - 0.3, { pose: 'stand', kind: 'neutral', look: [1, 0], hair: 'tuft', k: 0.4 });
  L.person(x + 1300, y + 680, 1.0, S.at('investors') - 0.3, { pose: 'stand', kind: 'neutral', look: [-1, 0], hair: 'cap', k: 0.4 });
  L.TXT('$', x + 1150, y + 500, 80, { f: 'KB', align: 'center' }, S.at('investors'), 0.2);
});
def(LONG, 'c1b', blk(1, 2), { purpose: 'Paul owns A, thinks about switching to B, doesn\'t; learns he\'d be $1,200 better off if he had switched', shot: 'pan right; Paul holds share card A; a dashed arrow towards card B fades (the move he didn\'t make); $1,200 tag; push on Paul\'s face', sfx: 'pen; a soft thud on "doesn\'t"' }, (S, L) => {
  const [x, y] = blk(1, 2);
  tag(L, x + 300, y + 100, 'PAUL', 64, S.at('paul') - 0.4);
  const P = L.person(x + 300, y + 820, 1.5, S.at('paul') - 0.2, { pose: 'hold', kind: 'neutral', look: [1, 0], hair: 'tuft', k: 0.4 });
  stockCard(L, x + 440, y + 440, 320, 220, 'A', S.at('shares') - 0.3);
  stockCard(L, x + 1050, y + 300, 320, 220, 'B', S.at('switching') - 0.3, { up: true });
  L.inkArrow([[x + 780, y + 520], [x + 1030, y + 440]], { w: 4, dash: [14, 10] }, S.at('switching') + 0.1, 0.3); L.cross(x + 900, y + 470, 2, S.at('doesn\'t') - 0.1);
  L.react(P, S.at('learns') - 0.2, { kind: 'worry', look: [1, -0.3] });
  tag(L, x + 1200, y + 680, 'missed +$1,200', 52, S.at('hundred') - 0.3, { tint: L.YEL });
  L.TXT('he stayed put', x + 600, y + 760, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('doesn\'t') + 0.2, 0.4);
});
def(LONG, 'c1c', blk(1, 3), { purpose: 'George owned B, switched to A; learns he\'d be $1,200 better off if he had kept B', shot: 'pan right; George hands card B away and takes card A (a solid arrow, an action); $1,200 tag; push on George\'s face', sfx: 'pen; a card slap on "switched"' }, (S, L) => {
  const [x, y] = blk(1, 3);
  tag(L, x + 300, y + 100, 'GEORGE', 64, S.at('george') - 0.4);
  const G = L.person(x + 300, y + 820, 1.5, S.at('george') - 0.2, { pose: 'hold', kind: 'neutral', look: [1, 0], hair: 'cap', k: 0.4 });
  stockCard(L, x + 1050, y + 300, 320, 220, 'B', S.at('owned') - 0.2, { up: true });
  stockCard(L, x + 440, y + 440, 320, 220, 'A', S.at('switched') - 0.2);
  L.inkArrow([[x + 1030, y + 440], [x + 780, y + 520]], { w: 5 }, S.at('switched'), 0.3);
  tag(L, x + 1200, y + 120, 'he switched', 44, S.at('switched') + 0.2, { tint: 'rgba(150,150,150,0.2)' });
  L.react(G, S.at('learns') - 0.2, { kind: 'worry', look: [1, -0.3] });
  tag(L, x + 1200, y + 680, 'lost $1,200', 52, S.at('hundred') - 0.3, { tint: L.YEL });
});
def(LONG, 'c1d', blk(1, 4), { purpose: 'same loss; who feels worse? 92% said George, the one who acted', shot: 'pan right; Paul and George side by side, equal $1,200 tags with "="; then 92% fills a bar over George; George\'s face drops; push on 92%', sfx: 'pen; a rising pluck on the bar; a low note on "acted"' }, (S, L) => {
  const [x, y] = blk(1, 4);
  const P = L.person(x + 300, y + 820, 1.4, S.t0 + 0.1, { pose: 'stand', kind: 'worry', look: [1, 0], hair: 'tuft', k: 0.4 });
  const G = L.person(x + 1300, y + 820, 1.4, S.t0 + 0.3, { pose: 'stand', kind: 'worry', look: [-1, 0], hair: 'cap', k: 0.4 });
  L.TXT('Paul', x + 300, y + 880, 40, { f: 'KB', align: 'center' }, S.t0 + 0.3, 0.2); L.TXT('George', x + 1300, y + 880, 40, { f: 'KB', align: 'center' }, S.t0 + 0.5, 0.2);
  tag(L, x + 300, y + 420, '-$1,200', 44, S.at('same') - 0.2); tag(L, x + 1300, y + 420, '-$1,200', 44, S.at('same') - 0.1);
  L.TXT('=', x + 800, y + 440, 100, { f: 'KB', align: 'center' }, S.at('amount') - 0.2, 0.2);
  L.TXT('who feels worse?', x + 800, y + 160, 56, { f: 'KB', align: 'center' }, S.at('who') - 0.3, 0.4);
  bigNum(L, x + 1300, y + 260, '92%', 110, S.at('ninety') - 0.2, { hl: true });
  L.react(G, S.at('george') - 0.1, { kind: 'sad', look: [-1, 0.2] }); L.react(P, S.at('george') + 0.2, { kind: 'neutral', look: [1, 0] });
  L.TXT('the one who ACTED', x + 1000, y + 640, 44, { f: 'KB', align: 'center' }, S.at('acted') - 0.3, 0.4);
});
def(LONG, 'c1e', blk(1, 5), { purpose: 'why: when you act and it goes wrong it\'s easy to picture not acting; you moved the pieces, fingerprints; the action effect', shot: 'pan right; a hand moves a chess piece; a ghost outline of the piece on its old square; a big fingerprint on the piece; label ACTION EFFECT; push on the fingerprint', sfx: 'a wooden piece tap on "moved"; pen' }, (S, L) => {
  const [x, y] = blk(1, 5);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const b = [[x + 120 + i * 120, y + 200 + j * 120], [x + 240 + i * 120, y + 200 + j * 120], [x + 240 + i * 120, y + 320 + j * 120], [x + 120 + i * 120, y + 320 + j * 120]]; if ((i + j) % 2) L.MRK([b], { col: L.GRY, w: 8, edge: false }, S.t0 + 0.2 + (i + j) * 0.02, 0.03); L.INK_(b, { closed: true, w: 1.8, amp: 0.2, passes: 1 }, S.t0 + 0.1 + (i + j) * 0.02, 0.03); }
  const pawn = (cx, cy, t, o = {}) => { const P = L.bez([cx - 30, cy], [cx - 26, cy - 40], [cx - 10, cy - 50], [cx - 12, cy - 70]).concat(L.ell(cx, cy - 86, 20, 20, Math.PI * 0.6, Math.PI * 2.4, 20)).concat(L.bez([cx + 12, cy - 70], [cx + 10, cy - 50], [cx + 26, cy - 40], [cx + 30, cy])); L.FILL(P, t); if (!o.ghost) L.MRK([P], { col: L.GRYD, w: 10 }, t + 0.05, 0.05); L.INK_(P, { closed: true, w: 2.6, amp: 0.3, passes: 1, dash: o.ghost ? [8, 8] : null }, t, 0.1); };
  pawn(x + 300, y + 410, S.at('act') - 0.3, { ghost: true });
  pawn(x + 420, y + 290, S.at('moved') - 0.2); L.inkArrow([[x + 320, y + 360], [x + 400, y + 300]], { w: 3 }, S.at('moved') - 0.1, 0.2);
  L.TXT('easy to picture: just didn\'t', x + 360, y + 760, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('picture') - 0.3, 0.4);
  const fx = x + 1050, fy = y + 380; for (let i = 0; i < 6; i++) L.INK_(L.ell(fx, fy, 40 + i * 22, 56 + i * 26, 0.2, L.TAU - 0.3, 30), { w: 2.4, amp: 0.6, passes: 1 }, S.at('fingerprints') - 0.4 + i * 0.05, 0.08);
  L.TXT('your fingerprints', x + 1050, y + 620, 44, { f: 'KB', align: 'center' }, S.at('fingerprints') - 0.1, 0.3);
  tag(L, x + 1050, y + 760, 'THE ACTION EFFECT', 52, S.at('action') - 0.3, { tint: L.YEL });
});
def(LONG, 'c1f', blk(1, 6), { purpose: 'for a while that looked like the rule: doing hurts more; so the safe move is to stay put', shot: 'pan right; a rule sign "DOING HURTS MORE"; a character sits on a bench marked STAY PUT, arms crossed; push on the character', sfx: 'pen; a thump on "stay put"' }, (S, L) => {
  const [x, y] = blk(1, 6);
  L.INK_(L.line(x + 400, y + 820, x + 400, y + 420), { w: 4, amp: 0.2, passes: 1 }, S.at('rule') - 0.4, 0.08);
  card(L, x + 140, y + 160, 520, 260, S.at('rule') - 0.3, { lines: [['THE RULE?', 50], ['doing hurts more', 40, 'PH']], lt: [S.at('rule') - 0.1, S.at('doing') - 0.2] });
  const P = L.person(x + 1100, y + 820, 1.5, S.at('safe') - 0.5, { pose: 'sit', kind: 'content', look: [-0.4, 0], hair: 'tuft', k: 0.4 });
  L.INK_(L.line(x + 980, y + 750, x + 1300, y + 750), { w: 5, amp: 0.3 }, S.at('safe') - 0.6, 0.1);
  stamp(L, x + 1100, y + 300, 'STAY PUT', 64, S.at('stay') - 0.2);
});
def(LONG, 'c1g', blk(1, 7), { purpose: 'the problem: asked about real lives (not made-up investors), people\'s answers didn\'t fit', shot: 'pan right; the stock-story card gets a cross; a crowd of real people; a puzzle piece that doesn\'t fit its gap; push on the piece', sfx: 'pen; a cross scratch on "made up"' }, (S, L) => {
  const [x, y] = blk(1, 7);
  stockCard(L, x + 120, y + 160, 320, 220, 'A', S.at('investors') - 0.6); L.cross(x + 280, y + 270, 4, S.at('made') - 0.1);
  L.TXT('made-up investors', x + 280, y + 440, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('up') - 0.2, 0.4);
  crowd(L, x + 600, y + 160, 24, 6, 60, S.at('real') - 0.4, 0.02); L.TXT('real lives', x + 750, y + 440, 44, { f: 'KB', align: 'center' }, S.at('lives') - 0.3, 0.3);
  const gap = L.rrect(x + 1160, y + 520, 160, 160, 10); L.INK_(gap, { closed: true, w: 3, amp: 0.4, dash: [10, 8] }, S.at('answers') - 0.4, 0.15);
  puzzle(L, x + 1000, y + 640, 1.8, S.at('answers') - 0.1, { col: L.YEL }); L.TXT('?', x + 1240, y + 620, 90, { f: 'KB', align: 'center' }, S.at('fit') - 0.2, 0.2);
  L.TXT("didn't fit", x + 1150, y + 820, 48, { f: 'KB', align: 'center' }, S.at('fit') - 0.1, 0.3);
});

// ===== chapter 2: the flip =====
chapter(LONG, 'ch2', 2, 2, 'THE FLIP');
def(LONG, 'c2a', blk(2, 1), { purpose: 'early 1990s, Cornell: Thomas Gilovich and Victoria Medvec simply asked; 60 adults at random from the Syracuse phone book', shot: 'pan right; two heads with names; an open phone book with a finger running down the page; 60 small heads; push on the phone book', sfx: 'pen; a phone ring-tap on "called"' }, (S, L) => {
  const [x, y] = blk(2, 1);
  tag(L, x + 220, y + 100, 'early 1990s', 56, S.at('nineties') - 0.5, { tint: L.YEL });
  L.head(x + 180, y + 330, 60, S.at('thomas') - 0.4, { kind: 'smile', look: [1, 0], hair: 'tuft', k: 0.5 }); L.TXT('Thomas Gilovich', x + 180, y + 450, 34, { f: 'KB', align: 'center' }, S.at('gilovich') - 0.2, 0.4);
  L.head(x + 480, y + 330, 60, S.at('victoria') - 0.4, { kind: 'think', look: [-1, 0], hair: 'long', k: 0.5 }); L.TXT('Victoria Medvec', x + 480, y + 450, 34, { f: 'KB', align: 'center' }, S.at('medvec') - 0.2, 0.4);
  book(L, x + 330, y + 680, 1.3, S.at('phone') - 0.5, { text: 'PHONE BOOK' }); L.TXT('Syracuse, NY', x + 330, y + 840, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('syracuse') - 0.2, 0.4);
  crowd(L, x + 760, y + 200, 60, 10, 70, S.at('sixty') - 0.3, 0.02);
  L.TXT('60 adults, at random', x + 1080, y + 720, 48, { f: 'KB', align: 'center' }, S.at('random') - 0.3, 0.4);
});
def(LONG, 'c2b', blk(2, 2), { purpose: 'the question: do you regret more the things you did but wish you hadn\'t, or the things you didn\'t do but wish you had?', shot: 'pan right; a big question card; two doors appear under it: one labelled DID (swung open), one labelled DIDN\'T (closed); push between the doors', sfx: 'pen; a door creak (real action) on "did"' }, (S, L) => {
  const [x, y] = blk(2, 2);
  L.bubble(x + 160, y + 60, 1280, 200, S.at('question') - 0.4, { tint: 'rgba(255,205,40,0.2)' });
  L.TXT('what do you regret more?', x + 800, y + 185, 60, { f: 'KB', align: 'center' }, S.at('regret') - 0.4, 0.5);
  L.door(x + 300, y + 820, 220, 400, S.at('did') - 0.4, { open: 0.6 }); L.TXT('did it,', x + 410, y + 340, 40, { f: 'KB', align: 'center' }, S.at('did') - 0.1, 0.3); L.TXT("wish I hadn't", x + 410, y + 880, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('hadn\'t') - 0.2, 0.4);
  L.door(x + 1080, y + 820, 220, 400, S.at('didn\'t') - 0.4, { open: 0 }); L.TXT("didn't,", x + 1190, y + 340, 40, { f: 'KB', align: 'center' }, S.at('didn\'t') - 0.1, 0.3); L.TXT('wish I had', x + 1190, y + 880, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('had') - 0.2, 0.4);
  L.TXT('OR', x + 800, y + 600, 70, { f: 'KB', align: 'center' }, S.at('or') - 0.1, 0.2);
});
def(LONG, 'c2c', blk(2, 3), { purpose: '45 of 60 (75%) said the things they didn\'t do', shot: 'pan right; the 60 heads again, 45 fill yellow one row after another; 75% written; push on 75%', sfx: 'quick taps as heads fill; a bright pluck on "seventy five"' }, (S, L) => {
  const [x, y] = blk(2, 3);
  for (let i = 0; i < 60; i++) { const cx = x + 160 + (i % 10) * 80, cy = y + 160 + Math.floor(i / 10) * 80, c = L.ell(cx, cy, 26, 28, 0, L.TAU, 14), t = S.at('forty') - 0.5 + (i < 45 ? i * 0.025 : 0); L.FILL(c, S.t0 + 0.1); L.INK_(c, { closed: true, w: 1.8, amp: 0.2, passes: 1 }, S.t0 + 0.1 + i * 0.004, 0.03); if (i < 45) L.MRK([c], { col: L.YEL, w: 8, edge: false }, t, 0.03); else L.MRK([c], { col: L.GRY, w: 8, edge: false }, S.t0 + 0.4, 0.03); }
  L.TXT('45 of 60', x + 520, y + 760, 64, { f: 'KB', align: 'center' }, S.at('sixty') - 0.2, 0.4);
  bigNum(L, x + 1300, y + 380, '75%', 140, S.at('seventy') - 0.2, { hl: true });
  L.TXT("the things they DIDN'T do", x + 1300, y + 560, 44, { f: 'KB', align: 'center' }, S.at('didn\'t') - 0.3, 0.4);
});
def(LONG, 'c2d', blk(2, 4), { purpose: 'biggest regrets in their own words: students, staff, retired professors, nursing-home residents; 77 people, 213 regrets; blind judges sorted each', shot: 'pan right; four little groups (cap, broom, tweed + cane, armchair); a pile of 213 notes; two judges with blindfolds sorting into two trays; push on the trays', sfx: 'pen; soft taps as notes drop' }, (S, L) => {
  const [x, y] = blk(2, 4);
  const grp = [['students', 'tuft', 'students'], ['staff', 'cap', 'staff'], ['retired professors', 'messy', 'professors'], ['nursing homes', 'curly', 'residents']];
  grp.forEach(([t, h, w], i) => { const gx = x + 150 + i * 200; L.head(gx, y + 200, 46, S.at(w) - 0.4, { kind: 'neutral', look: [0, 0.3], hair: h, k: 0.4 }); L.TXT(t, gx, y + 300, 26, { f: 'PH', align: 'center', col: L.INK2 }, S.at(w) - 0.2, 0.3); });
  L.TXT('77 people', x + 450, y + 420, 52, { f: 'KB', align: 'center' }, S.at('seventy') - 0.3, 0.3);
  for (let i = 0; i < 14; i++) { const p = L.rrect(x + 220 + (i % 5) * 60 + (i * 7 % 13), y + 640 - Math.floor(i / 5) * 40, 70, 46, 4); L.FILL(p, S.at('thirteen') - 0.5 + i * 0.02); L.INK_(p, { closed: true, w: 1.8, amp: 0.2, passes: 1 }, S.at('thirteen') - 0.5 + i * 0.02, 0.03); }
  L.TXT('213 regrets', x + 450, y + 800, 52, { f: 'KB', align: 'center' }, S.at('regrets') - 0.3, 0.3);
  const J1 = L.person(x + 1050, y + 820, 1.2, S.at('judges') - 0.4, { pose: 'hold', kind: 'neutral', look: [0, 0.3], hair: 'tuft', k: 0.4 });
  L.MST(L.line(J1.head[0] - 40, J1.head[1] - 8, J1.head[0] + 40, J1.head[1] - 8), { w: 14, col: L.GRYD }, S.at('know') - 0.2, 0.1);
  const J2 = L.person(x + 1350, y + 820, 1.2, S.at('judges') - 0.2, { pose: 'hold', kind: 'neutral', look: [0, 0.3], hair: 'bun', k: 0.4 });
  L.MST(L.line(J2.head[0] - 40, J2.head[1] - 8, J2.head[0] + 40, J2.head[1] - 8), { w: 14, col: L.GRYD }, S.at('hypothesis') - 0.2, 0.1);
  L.TXT("didn't know the idea", x + 1200, y + 880, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('hypothesis') - 0.1, 0.4);
  L.box(x + 980, y + 200, 160, 110, S.at('sorted') - 0.4, 0.15, { r: 10 }); L.TXT('DID', x + 1060, y + 270, 36, { f: 'KB', align: 'center' }, S.at('sorted') - 0.2, 0.2);
  L.box(x + 1260, y + 200, 200, 110, S.at('sorted') - 0.3, 0.15, { r: 10, tint: L.YEL }); L.TXT("DIDN'T", x + 1360, y + 270, 36, { f: 'KB', align: 'center' }, S.at('sorted') - 0.1, 0.2);
});
def(LONG, 'c2e', blk(2, 5), { purpose: 'inactions outnumbered actions nearly 2 to 1 (63% vs 37%); most common: missed chances at school, failing to seize the moment; romance; time with loved ones', shot: 'pan right; two bars 37 vs 63; then four category cards (books, a clock, a heart, a family) written one by one; push on the bars', sfx: 'two rising plucks; pen' }, (S, L) => {
  const [x, y] = blk(2, 5);
  L.bars(x + 100, y + 720, 560, 520, [{ v: 0.4, label: 'did', top: '37%', t: S.at('did') - 0.3 }, { v: 0.68, label: "didn't", col: L.YEL, top: '63%', t: S.at('outnumbered') - 0.3 }], S.at('regrets') - 0.4, { ls: 34, ts: 52 });
  L.TXT('nearly 2 to 1', x + 380, y + 840, 50, { f: 'KB', align: 'center' }, S.at('two') - 0.2, 0.4);
  book(L, x + 900, y + 260, 0.9, S.at('school') - 0.4, { text: 'school' }); L.TXT('missed chances at school', x + 1240, y + 270, 36, { f: 'PH', col: L.INK2, align: 'center' }, S.at('school') - 0.2, 0.4);
  L.clock(x + 900, y + 450, 56, S.at('seize') - 0.4); L.TXT('not seizing the moment', x + 1240, y + 460, 36, { f: 'PH', col: L.INK2, align: 'center' }, S.at('moment') - 0.3, 0.4);
  heart(L, x + 900, y + 640, S.at('romance') - 0.3); L.TXT('romance', x + 1240, y + 630, 36, { f: 'PH', col: L.INK2, align: 'center' }, S.at('romance') - 0.1, 0.3);
  L.head(x + 880, y + 800, 30, S.at('loved') - 0.5, { kind: 'smile', hair: 'tuft', k: 0.3 }); L.head(x + 940, y + 800, 30, S.at('loved') - 0.4, { kind: 'smile', hair: 'long', k: 0.3 });
  L.TXT('time with loved ones', x + 1240, y + 810, 36, { f: 'PH', col: L.INK2, align: 'center' }, S.at('loved') - 0.2, 0.4);
});
def(LONG, 'c2e2', blk(2, 6), { purpose: 'nobody regretted time spent on a hobby (golf, stamps) even long given up; 11 regrets were about never pursuing an interest', shot: 'pan right; a golf club and a stamp album with a big tick "no regrets"; then a dashed, empty easel with "11 never tried"; push on the empty easel', sfx: 'pen; a tick; a soft low note on "never"' }, (S, L) => {
  const [x, y] = blk(2, 6);
  golfClub(L, x + 260, y + 380, 1.6, S.at('golf') - 0.3); postStamp(L, x + 560, y + 420, 1.3, S.at('stamps') - 0.3);
  tag(L, x + 420, y + 640, 'regrets: 0', 52, S.at('nobody') - 0.3); L.check(x + 620, y + 640, 2.4, S.at('hobby'));
  L.TXT('(even after giving it up)', x + 420, y + 760, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('given') - 0.3, 0.4);
  const e = [[x + 1000, y + 820], [x + 1120, y + 260], [x + 1240, y + 820]]; L.INK_(e, { w: 3, amp: 0.3, passes: 1 }, S.at('eleven') - 0.6, 0.1);
  L.INK_(L.rrect(x + 980, y + 320, 280, 220, 6), { closed: true, w: 3, amp: 0.5, dash: [12, 10] }, S.at('eleven') - 0.4, 0.15);
  tag(L, x + 1200, y + 140, '11 regrets: never tried', 46, S.at('pursuing') - 0.3, { tint: L.YEL });
  L.TXT('?', x + 1120, y + 470, 100, { f: 'KB', align: 'center' }, S.at('all') - 0.2, 0.2);
});
def(LONG, 'c2f', blk(2, 7), { purpose: 'the key study: people stopped at bus stops and laundry rooms in Ithaca; two time periods, last week and whole life', shot: 'pan right; a bus stop and washing machines with people; a short ruler "last week" and a long one "whole life"; push on the two lengths', sfx: 'a bus brake hiss on "bus"; a washer hum; pen' }, (S, L) => {
  const [x, y] = blk(2, 7);
  tag(L, x + 450, y + 90, 'Ithaca, New York', 50, S.at('ithaca') - 0.4, { tint: L.YEL });
  busStop(L, x + 180, y + 560, 1.2, S.at('bus') - 0.4); L.person(x + 320, y + 560, 1.2, S.at('bus') - 0.2, { pose: 'hold', kind: 'neutral', look: [1, 0], hair: 'bun', k: 0.4 });
  washer(L, x + 560, y + 560, 1.1, S.at('laundry') - 0.4); washer(L, x + 730, y + 560, 1.1, S.at('rooms') - 0.3);
  L.TXT('two time periods', x + 1200, y + 220, 50, { f: 'KB', align: 'center' }, S.at('periods') - 0.3, 0.4);
  weekStrip(L, x + 1000, y + 330, 280, S.at('week') - 0.3); L.TXT('the last week', x + 1140, y + 450, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('week') - 0.1, 0.3);
  lifeLine(L, x + 940, y + 620, 560, S.at('whole') - 0.3); L.TXT('your whole life', x + 1220, y + 760, 44, { f: 'KB', align: 'center' }, S.at('life') - 0.2, 0.3);
});
def(LONG, 'c2g', blk(2, 8), { purpose: 'last week: an even split (53% did); whole life: 84% said their biggest regret was something they didn\'t do', shot: 'pan right; two pie-like bars: week 53/47, life 16/84 in yellow; push on 84%', sfx: 'two plucks; a bright pluck on "eighty four"' }, (S, L) => {
  const [x, y] = blk(2, 8);
  L.TXT('last week', x + 400, y + 120, 52, { f: 'KB', align: 'center' }, S.at('week') - 0.3, 0.3);
  L.bars(x + 120, y + 700, 560, 460, [{ v: 0.53, label: 'did', top: '53%', t: S.at('evenly') - 0.3 }, { v: 0.47, label: "didn't", top: '47%', t: S.at('evenly') - 0.1 }], S.at('split') - 0.5, { ls: 34, ts: 48 });
  L.TXT('about even', x + 400, y + 830, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('half') - 0.2, 0.3);
  L.TXT('whole life', x + 1200, y + 120, 52, { f: 'KB', align: 'center' }, S.at('whole') - 0.3, 0.3);
  L.bars(x + 920, y + 700, 560, 460, [{ v: 0.16, label: 'did', top: '16%', t: S.at('looking') - 0.1 }, { v: 0.84, label: "didn't", col: L.YEL, top: '84%', t: S.at('eighty') - 0.3 }], S.at('looking') - 0.3, { ls: 34, ts: 56 });
  L.loop(x + 1340, y + 220, 110, 60, S.at('didn\'t') - 0.1, 0.3);
});
def(LONG, 'c2h', blk(2, 9), { purpose: 'same people, same afternoon, just a different distance; why would a doing-regret shrink and a not-doing regret grow?', shot: 'pan right; one person holds a telescope; through it a small DID note at one end and a growing DIDN\'T note at the other; push on the growing note', sfx: 'pen; a low pluck as the note grows' }, (S, L) => {
  const [x, y] = blk(2, 9);
  L.TXT('same people · same afternoon', x + 800, y + 110, 50, { f: 'KB', align: 'center' }, S.at('people') - 0.3, 0.5);
  const P = L.person(x + 800, y + 820, 1.6, S.at('distance') - 0.8, { pose: 'shrug', kind: 'think', look: [0, -0.3], hair: 'tuft', k: 0.4 });
  L.TXT('just a different distance', x + 800, y + 220, 44, { f: 'PH', align: 'center', col: L.INK2 }, S.at('distance') - 0.3, 0.4);
  tag(L, x + 300, y + 450, 'DID', 90, S.at('shrink') - 0.6, { tint: 'rgba(150,150,150,0.2)' }); tag(L, x + 300, y + 620, 'did', 40, S.at('shrink') - 0.1, { tint: 'rgba(150,150,150,0.2)' }); L.inkArrow([[x + 300, y + 500], [x + 300, y + 590]], { w: 3 }, S.at('shrink') - 0.2, 0.2);
  tag(L, x + 1300, y + 560, "didn't", 40, S.at('grows') - 0.8, { tint: L.YEL }); tag(L, x + 1300, y + 420, "DIDN'T", 90, S.at('grows') - 0.2, { tint: L.YEL }); L.inkArrow([[x + 1300, y + 530], [x + 1300, y + 470]], { w: 3 }, S.at('grows') - 0.3, 0.2);
  L.TXT('?', x + 800, y + 360, 100, { f: 'KB', align: 'center' }, S.at('why') - 0.2, 0.2);
});

// ===== chapter 3: why the road not taken grows =====
chapter(LONG, 'ch3', 3, 3, 'WHY THE ROAD NOT TAKEN GROWS');
def(LONG, 'c3a', blk(3, 1), { purpose: 'three of their suggested reasons; first: we tend to repair our actions', shot: 'pan right; the two roads drawn big (the motif); a numbered list 1–3 starts; numDot 1 and a wrench; push on the wrench', sfx: 'pen; a metal clink on "repair"' }, (S, L) => {
  const [x, y] = blk(3, 1);
  roads(L, x + 100, y + 520, 760, S.t0 + 0.1, { rise: 300 });
  L.TXT('3 reasons', x + 1200, y + 160, 64, { f: 'KB', align: 'center' }, S.at('three') - 0.3, 0.4);
  numDot(L, x + 1000, y + 420, 1, S.at('first') - 0.2, 50); L.TXT('we repair actions', x + 1270, y + 440, 48, { f: 'KB', align: 'center' }, S.at('repair') - 0.3, 0.4);
  wrench(L, x + 1250, y + 650, 1.4, S.at('repair') - 0.1);
});
def(LONG, 'c3b', blk(3, 2), { purpose: 'wrong job → quit; wrong car → sell it; a mistake gives you something to fix; a skipped chance just closes, nothing to repair', shot: 'pan right; left: a briefcase with QUIT and a car with a SOLD tag (fixes); right: a door slowly closes, a wrench with nothing to fix; push on the closed door', sfx: 'pen; a door click on "closes"' }, (S, L) => {
  const [x, y] = blk(3, 2);
  offer(L, x + 140, y + 160, 220, 260, '', S.at('job') - 0.4); stamp(L, x + 250, y + 300, 'QUIT', 48, S.at('quit') - 0.2);
  L.TXT('wrong job', x + 250, y + 470, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('job') - 0.2, 0.3);
  const car = [[x + 460, y + 380], [x + 500, y + 300], [x + 660, y + 300], [x + 720, y + 380], [x + 760, y + 380], [x + 760, y + 440], [x + 440, y + 440], [x + 440, y + 380]];
  L.FILL(car, S.at('car') - 0.4); L.MRK([car], { col: L.GRY2, w: 12 }, S.at('car') - 0.35, 0.06); L.INK_(car, { closed: true, w: 3, amp: 0.3 }, S.at('car') - 0.4, 0.12);
  for (const wx of [520, 690]) { const w = L.ell(x + wx, y + 444, 30, 30, 0, L.TAU, 20); L.FILL(w, S.at('car') - 0.2); L.INK_(w, { closed: true, w: 2.6, amp: 0.1, passes: 1 }, S.at('car') - 0.2, 0.05); }
  priceTag(L, x + 680, y + 250, 'SOLD', S.at('sell') - 0.2);
  L.TXT('something to fix', x + 450, y + 640, 48, { f: 'KB', align: 'center' }, S.at('fix') - 0.3, 0.4); L.check(x + 680, y + 640, 2.2, S.at('fix'));
  L.INK_(L.line(x + 880, y + 160, x + 880, y + 840), { w: 2, amp: 0.4, passes: 1, dash: [10, 10] }, S.at('chance') - 0.5, 0.15);
  L.door(x + 1100, y + 780, 220, 420, S.at('skipped') - 0.4, { open: 0.7 });
  L.COVER(L.rrect(x + 1090, y + 340, 260, 460, 4), S.at('closes') - 0.05); L.door(x + 1100, y + 780, 220, 420, S.at('closes'), { open: 0 });
  wrench(L, x + 1440, y + 620, 1.0, S.at('nothing') - 0.3); L.TXT('nothing to repair', x + 1240, y + 860, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('repair') - 0.3, 0.4);
});
def(LONG, 'c3c', blk(3, 3), { purpose: 'second: we explain our actions to ourselves (lesson, silver lining, reason); "at least I learned something"; a skipped chance gives less to work with', shot: 'pan right; numDot 2; a cloud gets a yellow silver lining; a speech bubble "at least I learned something"; an empty cloud on the right with no lining; push on the lining', sfx: 'pen; a warm pluck on "silver lining"' }, (S, L) => {
  const [x, y] = blk(3, 3);
  numDot(L, x + 120, y + 110, 2, S.at('second') - 0.2, 46); L.TXT('we explain our actions', x + 560, y + 130, 52, { f: 'KB', align: 'center' }, S.at('explain') - 0.3, 0.5);
  lining(L, x + 420, y + 380, 420, 200, S.at('silver') - 0.6);
  L.TXT('lesson · silver lining · it made sense', x + 450, y + 560, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('lesson') - 0.2, 0.6);
  const P = L.person(x + 300, y + 860, 1.1, S.at('least') - 0.6, { pose: 'shrug', you: true, kind: 'smile', look: [1, -0.2], hair: 'tuft', k: 0.4 });
  L.bubble(x + 420, y + 640, 520, 120, S.at('least') - 0.3, { tail: [x + 330, y + 680], tint: 'rgba(255,205,40,0.2)' }); L.TXT('at least I learned something', x + 680, y + 715, 34, { f: 'KB', align: 'center' }, S.at('learned') - 0.3, 0.4);
  cloud(L, x + 1250, y + 420, 380, 180, S.at('skipped') - 0.4, { tint: L.GRY2 }); L.TXT('a skipped chance', x + 1250, y + 600, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('chance') - 0.2, 0.3);
  L.TXT('much less to work with', x + 1250, y + 700, 40, { f: 'KB', align: 'center' }, S.at('work') - 0.3, 0.4);
});
def(LONG, 'c3d', blk(3, 4), { purpose: 'third: time makes us braver in hindsight; old fears look small; reasons feel weaker; "I probably would have been fine" → "why didn\'t I at least try?"', shot: 'pan right; numDot 3; a big scary shadow monster beside young "you" shrinks to a tiny doodle as a timeline passes; older "you" says the line; push on the face', sfx: 'pen; a low note that rises as the fear shrinks' }, (S, L) => {
  const [x, y] = blk(3, 4);
  numDot(L, x + 120, y + 110, 3, S.at('third') - 0.2, 46); L.TXT('braver in hindsight', x + 520, y + 130, 52, { f: 'KB', align: 'center' }, S.at('braver') - 0.3, 0.5);
  const Y = L.person(x + 220, y + 820, 1.1, S.at('fears') - 0.6, { pose: 'hide', you: true, kind: 'worry', look: [1, 0], hair: 'tuft', k: 0.4 });
  cloud(L, x + 450, y + 520, 300, 360, S.at('fears') - 0.3, { tint: L.GRYD }); L.TXT('THEN', x + 220, y + 880, 34, { f: 'KB', align: 'center' }, S.at('fears') - 0.1, 0.2);
  L.inkArrow([[x + 640, y + 760], [x + 900, y + 760]], { w: 4 }, S.at('small') - 0.4, 0.3); L.TXT('years later', x + 770, y + 720, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('years') - 0.2, 0.3);
  const O = L.person(x + 1100, y + 820, 1.4, S.at('small') - 0.2, { pose: 'stand', you: true, kind: 'think', look: [-1, 0], hair: 'tuft', k: 0.4 });
  cloud(L, x + 960, y + 700, 70, 60, S.at('small'), { tint: L.GRY2 }); L.TXT('NOW', x + 1100, y + 880, 34, { f: 'KB', align: 'center' }, S.at('small') + 0.1, 0.2);
  L.TXT('reasons: weaker', x + 1100, y + 340, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('weaker') - 0.3, 0.3);
  L.bubble(x + 1000, y + 400, 560, 110, S.at('probably') - 0.3, { thought: true, tail: [x + 1110, y + 600], tint: 'rgba(150,150,150,0.14)' }); L.TXT("I'd have been fine...", x + 1280, y + 470, 36, { f: 'KB', align: 'center' }, S.at('fine') - 0.4, 0.4);
  L.react(O, S.at('try') - 0.6, { kind: 'sad', look: [-1, 0.2] }); tag(L, x + 1280, y + 240, "why didn't I at least try?", 38, S.at('try') - 0.6, { tint: L.YEL });
});
def(LONG, 'c3e', blk(3, 5), { purpose: '2018, Davidai & Gilovich: two kinds of regret: failing your duties (ought self) vs failing to become who you hoped (ideal self)', shot: 'pan right; year tag; two outline figures: OUGHT (with a checklist of duties) and IDEAL (a dashed star-figure you hoped to become); push on the ideal figure', sfx: 'pen' }, (S, L) => {
  const [x, y] = blk(3, 5);
  tag(L, x + 200, y + 100, '2018', 70, S.at('eighteen') - 0.4, { tint: L.YEL });
  L.TXT('Shai Davidai & Thomas Gilovich', x + 900, y + 110, 44, { f: 'KB', align: 'center' }, S.at('shai') - 0.3, 0.6);
  L.TXT('two kinds of regret', x + 800, y + 220, 48, { f: 'PH', align: 'center', col: L.INK2 }, S.at('kinds') - 0.3, 0.4);
  clipboard(L, x + 160, y + 320, 300, 380, 4, S.at('ought') - 0.5);
  L.person(x + 600, y + 820, 1.3, S.at('duties') - 0.6, { pose: 'hold', kind: 'neutral', look: [-1, 0], hair: 'tuft', k: 0.4 });
  tag(L, x + 420, y + 780, 'OUGHT self: duties', 40, S.at('duties') - 0.3);
  const P = L.person(x + 1150, y + 820, 1.3, S.at('hoped') - 0.6, { pose: 'stand', you: true, kind: 'think', look: [1, -0.4], hair: 'tuft', k: 0.4 });
  const G = L.person(x + 1380, y + 700, 1.0, S.at('hoped') - 0.2, { pose: 'arms_up', kind: 'grin', look: [-1, 0], hair: 'tuft', k: 0.4 });
  star(L, x + 1380, y + 380, 46, S.at('ideal') - 0.2);
  tag(L, x + 1250, y + 300, 'IDEAL self: who you hoped to be', 38, S.at('ideal') - 0.3, { tint: L.YEL });
});
def(LONG, 'c3f', blk(3, 6), { purpose: 'single biggest regret: about 3 in 4 named the ideal-self kind (book never written, language never learned, trip never taken); duties get fixed fast, hopes can wait forever', shot: 'pan right; four small figures, three filled yellow; three dashed objects appear: a book, a speech bubble with "hola", a plane ticket; an hourglass; push on the hourglass', sfx: 'pen; three soft taps; a slow sand trickle' }, (S, L) => {
  const [x, y] = blk(3, 6);
  for (let i = 0; i < 4; i++) { const P = L.person(x + 160 + i * 160, y + 480, 0.9, S.at('three') - 0.5 + i * 0.1, { pose: 'stand', kind: 'neutral', look: [0, 0.2], hair: ['tuft', 'bun', 'cap', 'long'][i], k: 0.3, you: i < 3 }); }
  L.TXT('about 3 in 4', x + 400, y + 140, 60, { f: 'KB', align: 'center' }, S.at('four') - 0.2, 0.4); L.TXT('the ideal self kind', x + 400, y + 220, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('ideal') - 0.2, 0.4);
  book(L, x + 900, y + 260, 0.9, S.at('book') - 0.3, { text: '...' }); L.TXT('never written', x + 900, y + 400, 30, { f: 'PH', align: 'center', col: L.INK2 }, S.at('written') - 0.2, 0.3);
  L.bubble(x + 1080, y + 190, 200, 110, S.at('language') - 0.3, { tint: 'rgba(150,150,150,0.1)' }); L.TXT('hola?', x + 1180, y + 260, 36, { f: 'KB', align: 'center' }, S.at('language') - 0.1, 0.2); L.TXT('never learned', x + 1180, y + 400, 30, { f: 'PH', align: 'center', col: L.INK2 }, S.at('learned') - 0.2, 0.3);
  ticket(L, x + 1420, y + 250, 1.3, S.at('trip') - 0.3, { dash: [8, 6], text: 'TRIP' }); L.TXT('never taken', x + 1420, y + 400, 30, { f: 'PH', align: 'center', col: L.INK2 }, S.at('taken') - 0.2, 0.3);
  L.TXT('duties: fixed fast', x + 950, y + 620, 40, { f: 'KB', align: 'center' }, S.at('broken') - 0.3, 0.4); L.check(x + 1150, y + 620, 2, S.at('duties') - 0.1);
  hourglass(L, x + 1350, y + 700, 1.5, S.at('hopes') - 0.3); L.TXT('hopes can wait', x + 1000, y + 800, 40, { f: 'KB', align: 'center' }, S.at('wait') - 0.3, 0.4);
});
def(LONG, 'c3g', blk(3, 7), { purpose: 'Roese & Summerville review: areas regretted most (education, career, romance) are often where people felt they had a real chance; regret grows where opportunity was', shot: 'pan right; three category doors with handles, each with a light under it; then a plant drawn growing out of an open door labelled OPPORTUNITY; push on the plant', sfx: 'pen; a soft pluck per door' }, (S, L) => {
  const [x, y] = blk(3, 7);
  L.TXT('Neal Roese & Amy Summerville', x + 800, y + 100, 46, { f: 'KB', align: 'center' }, S.at('neal') - 0.3, 0.6);
  [['education', 'education'], ['career', 'career'], ['romance', 'romance']].forEach(([t, w], i) => { const dx = x + 150 + i * 260; L.door(dx, y + 640, 170, 300, S.at(w) - 0.4, { open: 0.3 }); L.TXT(t, dx + 85, y + 700, 36, { f: 'KB', align: 'center' }, S.at(w) - 0.2, 0.3); });
  L.TXT('a real chance', x + 470, y + 800, 44, { f: 'PH', align: 'center', col: L.INK2 }, S.at('chance') - 0.3, 0.4);
  L.door(x + 1100, y + 760, 220, 400, S.at('grow') - 0.6, { open: 0.6 });
  L.MST(L.bez([x + 1200, y + 760], [x + 1190, y + 640], [x + 1260, y + 560], [x + 1240, y + 420]), { w: 6, col: L.INK, amp: 0.5 }, S.at('grow') - 0.2, 0.5);
  for (let i = 0; i < 3; i++) { const lf = L.ell(x + 1230 + (i % 2 ? 40 : -40), y + 640 - i * 80, 34, 16, 0, L.TAU, 16, i % 2 ? -0.5 : 0.5); L.FILL(lf, S.at('grow') + 0.1 + i * 0.1); L.MRK([lf], { col: L.YEL, w: 8, edge: false }, S.at('grow') + 0.12 + i * 0.1, 0.04); L.INK_(lf, { closed: true, w: 2.2, amp: 0.2, passes: 1 }, S.at('grow') + 0.1 + i * 0.1, 0.05); }
  tag(L, x + 1260, y + 860, 'regret grows where opportunity was', 34, S.at('opportunity') - 0.3, { tint: L.YEL });
});
def(LONG, 'c3h', blk(3, 8), { purpose: 'the settled story: act now or regret it later... except the newest test didn\'t quite find that', shot: 'pan right; a poster "ACT NOW OR REGRET IT LATER" gets written; then a pen draws a big question mark over it; push on the question mark', sfx: 'pen; a scratch on "except"' }, (S, L) => {
  const [x, y] = blk(3, 8);
  card(L, x + 260, y + 180, 1080, 400, S.at('story') - 0.5, { lines: [['ACT NOW', 90], ['or regret it later', 60, 'PH']], lt: [S.at('act') - 0.3, S.at('regret') - 0.3] });
  L.TXT('?', x + 1300, y + 560, 260, { f: 'KB', align: 'center' }, S.at('except') - 0.2, 0.4);
  L.TXT('the newest test', x + 800, y + 760, 52, { f: 'KB', align: 'center' }, S.at('newest') - 0.3, 0.4);
});

// ===== chapter 4: the museum test =====
chapter(LONG, 'ch4', 4, 4, 'THE MUSEUM TEST');
def(LONG, 'c4a', blk(4, 1), { purpose: '2023: Gilovich and a Cornell colleague publish a replication with a twist, run at an interactive science museum in downtown Chicago', shot: 'pan right; year tag; a museum building with columns and a skyline behind; push on the museum door', sfx: 'pen; a crowd murmur (real place sound) under "museum"' }, (S, L) => {
  const [x, y] = blk(4, 1);
  tag(L, x + 220, y + 100, '2023', 72, S.at('three') - 0.4, { tint: L.YEL });
  L.TXT('a replication, with a twist', x + 400, y + 260, 44, { f: 'KB', align: 'center' }, S.at('replication') - 0.3, 0.5);
  for (let i = 0; i < 6; i++) { const bx = x + 860 + i * 110, bh = 200 + (i * 73 % 160); const b = [[bx, y + 500], [bx, y + 500 - bh], [bx + 80, y + 500 - bh], [bx + 80, y + 500]]; L.INK_(b, { w: 2.2, amp: 0.4, passes: 1, alpha: 0.6 }, S.at('chicago') - 0.6 + i * 0.05, 0.06); }
  const roof = [[x + 760, y + 520], [x + 1150, y + 380], [x + 1540, y + 520]]; L.FILL(roof, S.at('museum') - 0.5); L.MRK([roof], { col: L.GRY2, w: 12 }, S.at('museum') - 0.45, 0.06); L.INK_(roof, { closed: true, w: 3, amp: 0.3 }, S.at('museum') - 0.5, 0.12);
  for (let i = 0; i < 5; i++) L.INK_(L.rrect(x + 820 + i * 150, y + 540, 40, 260, 6), { closed: true, w: 2.6, amp: 0.2, passes: 1 }, S.at('museum') - 0.3 + i * 0.04, 0.06);
  L.INK_(L.line(x + 760, y + 820, x + 1540, y + 820), { w: 4, amp: 0.3 }, S.at('museum') - 0.1, 0.1);
  L.TXT('SCIENCE MUSEUM', x + 1150, y + 500, 34, { f: 'KB', align: 'center' }, S.at('science') - 0.2, 0.3);
  L.TXT('downtown Chicago', x + 1150, y + 880, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('downtown') - 0.2, 0.4);
  crowd(L, x + 200, y + 520, 18, 6, 70, S.at('interactive') - 0.3, 0.02);
});
def(LONG, 'c4b', blk(4, 2), { purpose: 'visitors get a card (last few days or life so far), write a regret of action and of inaction, and hang it on the ACTION or INACTION peg', shot: 'pan right; a visitor holds a card and writes two lines; walks to the peg board and hangs it on a peg; push on the peg', sfx: 'pen on card; a soft hook clack on "hung"' }, (S, L) => {
  const [x, y] = blk(4, 2);
  const V = L.person(x + 260, y + 820, 1.5, S.at('visitors') - 0.5, { pose: 'hold', kind: 'think', look: [0.6, -0.3], hair: 'bun', k: 0.4 });
  regCard(L, V.hand[1][0] + 30, V.hand[1][1] - 20, 0.9, S.at('card') - 0.3);
  tag(L, x + 600, y + 160, 'last few days', 40, S.at('days') - 0.3, { tint: 'rgba(150,150,150,0.2)' }); tag(L, x + 600, y + 260, 'life so far', 40, S.at('life') - 0.3, { tint: L.YEL });
  L.TXT('1 action regret + 1 inaction regret', x + 560, y + 400, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('wrote') - 0.2, 0.5);
  pegBoard(L, x + 860, y + 300, 640, S.at('peg') - 0.8);
  regCard(L, x + 860 + 640 * 0.75, y + 394, 1.0, S.at('hung') - 0.1, { col: L.YEL });
  L.TXT('whichever they regretted more', x + 1180, y + 640, 38, { f: 'KB', align: 'center' }, S.at('whichever') - 0.3, 0.5);
});
def(LONG, 'c4c', blk(4, 3), { purpose: 'after the first year: 2,600 usable cards, about 80 times more people than the Ithaca study', shot: 'pan right; the peg board fills with cards in rows; "2,600" written; a tiny box of 32 heads beside a huge block; push on 2,600', sfx: 'many soft card taps; pen' }, (S, L) => {
  const [x, y] = blk(4, 3);
  for (let i = 0; i < 40; i++) regCard(L, x + 140 + (i % 10) * 80, y + 200 + Math.floor(i / 10) * 140, 0.55, S.at('year') - 0.4 + i * 0.03, { col: i % 2 ? L.YEL : L.GRY });
  bigNum(L, x + 520, y + 820, '2,600 cards', 80, S.at('thousand') - 0.3, { hl: true });
  crowd(L, x + 1050, y + 300, 32, 8, 22, S.at('ithaca') - 0.6, 0.01); L.TXT('Ithaca: 32', x + 1130, y + 420, 32, { f: 'PH', align: 'center', col: L.INK2 }, S.at('ithaca') - 0.3, 0.3);
  L.TXT('×80', x + 1350, y + 560, 120, { f: 'KB', align: 'center' }, S.at('eighty') - 0.2, 0.3);
});
def(LONG, 'c4d', blk(4, 4), { purpose: 'last few days: 58% picked an action; actions still sting more short-term; the flip in direction replicated (statistically real)', shot: 'pan right; bar pair 58/42 for "last few days"; a REPLICATED ✓ stamp; push on 58%', sfx: 'two plucks; a stamp thump' }, (S, L) => {
  const [x, y] = blk(4, 4);
  L.TXT('last few days', x + 520, y + 120, 56, { f: 'KB', align: 'center' }, S.at('days') - 0.3, 0.3);
  L.bars(x + 160, y + 760, 720, 520, [{ v: 0.58, label: 'action', col: L.YEL, top: '58%', t: S.at('fifty') - 0.3 }, { v: 0.42, label: 'inaction', top: '42%', t: S.at('fifty') - 0.1 }], S.at('days') - 0.1, { ls: 36, ts: 56 });
  L.TXT('actions still sting more', x + 1220, y + 330, 44, { f: 'KB', align: 'center' }, S.at('stung') - 0.3, 0.4);
  stamp(L, x + 1220, y + 560, 'FLIP: REPLICATED', 52, S.at('direction') - 0.2);
  L.TXT('(statistically real)', x + 1220, y + 700, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('statistically') - 0.2, 0.4);
});
def(LONG, 'c4e', blk(4, 5), { purpose: 'whole life: 51% action, 49% inaction, basically a tie, not the big 1994 majority', shot: 'pan right; bars 51/49 almost equal; a balance scale level; a faded ghost bar showing 1994\'s 84% crossed out; push on the level scale', sfx: 'two plucks; a soft level click' }, (S, L) => {
  const [x, y] = blk(4, 5);
  L.TXT('whole lives', x + 520, y + 120, 56, { f: 'KB', align: 'center' }, S.at('lives') - 0.3, 0.3);
  L.bars(x + 160, y + 760, 720, 520, [{ v: 0.51, label: 'action', top: '51%', t: S.at('fifty') - 0.3 }, { v: 0.49, label: 'inaction', top: '49%', t: S.at('forty') - 0.3 }], S.at('lives') - 0.1, { ls: 36, ts: 56 });
  balance(L, x + 1220, y + 620, 460, S.at('tie') - 0.6, { tilt: 0 });
  tag(L, x + 1220, y + 200, 'basically a tie', 52, S.at('tie') - 0.3, { tint: L.YEL });
  L.TXT('1994: 84% inaction', x + 1220, y + 820, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('majority') - 0.4, 0.4); L.INK_(L.line(x + 1050, y + 810, x + 1390, y + 806), { w: 4, amp: 0.4, passes: 1 }, S.at('majority') + 0.1, 0.12);
});
def(LONG, 'c4f', blk(4, 6), { purpose: 'a partial replication; possible reasons (noisy museum, younger crowd; in 1994 teenagers also split evenly) are guesses; nobody asked the visitors\' ages', shot: 'pan right; PARTIAL stamp; a noisy museum crowd with sound marks; a teenager figure with a 50/50 tag; a big GUESS label; an empty "age: ?" field; push on the "?"', sfx: 'pen; a soft crowd murmur; a stamp thump on "partial"' }, (S, L) => {
  const [x, y] = blk(4, 6);
  stamp(L, x + 400, y + 140, 'PARTIAL REPLICATION', 54, S.at('partial') - 0.2);
  crowd(L, x + 120, y + 320, 15, 5, 70, S.at('noise') - 0.5, 0.02); for (let i = 0; i < 3; i++) L.INK_(L.ell(x + 500, y + 380, 30 + i * 22, 40 + i * 26, -0.7, 0.7, 10), { w: 2.6, amp: 0.2, passes: 1 }, S.at('busy') - 0.2 + i * 0.06, 0.05);
  L.TXT('a busy museum?', x + 300, y + 580, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('museum') - 0.3, 0.4);
  const T = L.person(x + 820, y + 760, 1.1, S.at('younger') - 0.5, { pose: 'stand', kind: 'grin', look: [0, 0.2], hair: 'cap', k: 0.4 });
  L.TXT('a younger crowd?', x + 820, y + 840, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('crowd') - 0.3, 0.4);
  tag(L, x + 820, y + 400, '1994 teens: 50/50', 40, S.at('teenagers') - 0.3);
  stamp(L, x + 1280, y + 380, 'GUESSES', 64, S.at('guesses') - 0.2, { rot: 0.1 });
  L.box(x + 1100, y + 600, 360, 110, S.at('age') - 0.6, 0.2, { r: 10 }); L.TXT('age: ?', x + 1280, y + 672, 50, { f: 'KB', align: 'center' }, S.at('age') - 0.3, 0.3);
});
def(LONG, 'c4g', blk(4, 7), { purpose: 'Zeelenberg et al.: after things have gone badly, not acting is judged more harshly; a losing team whose coach changes nothing', shot: 'pan right; a scoreboard 0–3, 0–4 streak; a coach on the sideline with arms crossed doing nothing; crowd frowns at the coach; push on the coach', sfx: 'pen; a short referee whistle (real action) on "losing"' }, (S, L) => {
  const [x, y] = blk(4, 7);
  L.TXT('Marcel Zeelenberg & colleagues', x + 800, y + 100, 46, { f: 'KB', align: 'center' }, S.at('marcel') - 0.3, 0.6);
  L.box(x + 140, y + 200, 520, 230, S.at('badly') - 0.6, 0.25, { r: 14 });
  ['L 0-3', 'L 1-4', 'L 0-2'].forEach((t, i) => L.TXT(t, x + 230 + i * 170, y + 330, 46, { f: 'KB', align: 'center' }, S.at('badly') - 0.3 + i * 0.15, 0.2));
  L.TXT('a losing streak', x + 400, y + 480, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('losing') - 0.3, 0.3);
  const C = L.person(x + 1000, y + 820, 1.6, S.at('coach') - 0.5, { pose: 'stand', kind: 'bored', look: [-0.5, 0], hair: 'cap', k: 0.4 });
  tag(L, x + 1000, y + 340, 'changes nothing', 46, S.at('nothing') - 0.3, { tint: L.YEL });
  for (let i = 0; i < 3; i++) { const H = L.person(x + 1300 + (i % 2) * 120, y + 820 - (i > 1 ? 60 : 0), 0.9, S.at('regret') - 0.6 + i * 0.1, { pose: 'stand', kind: 'angry', look: [-1, 0], hair: ['tuft', 'bun', 'long'][i], k: 0.3 }); }
  L.TXT('the regretted choice', x + 1360, y + 880, 36, { f: 'KB', align: 'center' }, S.at('regret') - 0.2, 0.4);
});
def(LONG, 'c4h', blk(4, 8), { purpose: 'the honest version: short run, actions sting more; over time inaction regrets hold on better; whether they win depends on the study; so what do you do with this?', shot: 'pan right; a notebook summary with three lines and ticks; the two roads return; the last line "depends on the study" in grey; push on "what do you do with this?"', sfx: 'pen; three ticks' }, (S, L) => {
  const [x, y] = blk(4, 8);
  L.TXT('the honest version', x + 800, y + 100, 60, { f: 'KB', align: 'center' }, S.at('honest') - 0.3, 0.4);
  notepad(L, x + 120, y + 180, 820, 560, S.at('short') - 0.6, ['short run: actions sting more', 'over time: inactions hold on', 'win in the end? depends'], { size: 40, lh: 150, it: [S.at('short') - 0.2, S.at('passes') - 0.3, S.at('depends') - 0.3] });
  roads(L, x + 1000, y + 520, 520, S.at('hold') - 0.6, { rise: 220, ls: 30, glow: S.at('better') - 0.2 });
  tag(L, x + 800, y + 840, 'what do you do with this?', 46, S.at('what') - 0.3, { tint: L.YEL });
});

// ===== chapter 5: what to do with it =====
chapter(LONG, 'ch5', 5, 5, 'WHAT TO DO WITH IT');
def(LONG, 'c5a', blk(5, 1, 1300, 700), { purpose: 'four ideas from the research; information, not a prescription', shot: 'pan right; four numbered dots written in a row; an Rx pad crossed out; slow push', sfx: 'four ticks; a scratch on "not"' }, (S, L) => {
  const [x, y] = blk(5, 1, 1300, 700);
  [1, 2, 3, 4].forEach(n => numDot(L, x + 170 + (n - 1) * 230, y + 230, n, S.at('four') - 0.2 + n * 0.15, 56));
  L.TXT('ideas from the research', x + 520, y + 420, 52, { f: 'KB', align: 'center' }, S.at('research') - 0.3, 0.5);
  rxPad(L, x + 1120, y + 400, 1.3, S.at('prescription') - 0.6); L.cross(x + 1120, y + 400, 4, S.at('prescription') - 0.1);
  L.TXT('information', x + 520, y + 560, 44, { f: 'PH', align: 'center', col: L.INK2 }, S.at('information') - 0.2, 0.4);
});
def(LONG, 'c5b', blk(5, 2), { purpose: 'idea 1: fear of regret is often bigger than the regret; 2004 Gilbert et al. subway riders predicted a lot of regret after missing by one minute; riders who actually missed felt much less; later studies: not every situation', shot: 'pan right; numDot 1; a subway train pulling away, a rider one step late; two thermometers: PREDICTED high, ACTUAL lower; a small "not always" tag; push on the gap between thermometers', sfx: 'a train door chime (real action) on "train"; pen; plucks for the thermometers' }, (S, L) => {
  const [x, y] = blk(5, 2);
  numDot(L, x + 110, y + 110, 1, S.t0 + 0.1, 46); L.TXT('the fear is often bigger', x + 560, y + 130, 52, { f: 'KB', align: 'center' }, S.at('fear') - 0.3, 0.5);
  tag(L, x + 260, y + 260, '2004', 50, S.at('thousand') - 0.3, { tint: L.YEL }); L.TXT('Daniel Gilbert + colleagues', x + 560, y + 270, 34, { f: 'PH', col: L.INK2 }, S.at('gilbert') - 0.2, 0.4);
  train(L, x + 100, y + 640, 1.6, S.at('subway') - 0.4); L.motion(x + 50, y + 560, 80, 3, S.at('missed') - 0.2);
  const R = L.person(x + 560, y + 660, 1.1, S.at('riders') - 0.3, { pose: 'point', kind: 'shock', look: [-1, 0], hair: 'tuft', k: 0.4, dir: -1 });
  L.TXT('missed by 1 minute', x + 400, y + 760, 38, { f: 'KB', align: 'center' }, S.at('minute') - 0.3, 0.3);
  thermo(L, x + 1000, y + 700, 380, 0.85, S.at('predicted') - 0.3, { label: 'predicted', ls: 34 });
  thermo(L, x + 1300, y + 700, 380, 0.4, S.at('actually') - 0.2, { label: 'actually felt', ls: 34 });
  L.TXT('not always', x + 1150, y + 880, 32, { f: 'PH', align: 'center', col: L.INK2 }, S.at('later') - 0.2, 0.3);
  L.react(R, S.at('smaller') - 0.4, { kind: 'smile', look: [1, 0] });
});
def(LONG, 'c5c', blk(5, 3), { purpose: 'idea 2: ask at two distances, next week and in ten years; the first protects from fixable mistakes, the second points to chances you can\'t get back', shot: 'pan right; numDot 2; two lenses: a short one labelled NEXT WEEK and a long telescope labelled IN 10 YEARS; under each what it catches (a wrench / an open door); push on the telescope', sfx: 'pen; a lens click' }, (S, L) => {
  const [x, y] = blk(5, 3);
  numDot(L, x + 110, y + 110, 2, S.t0 + 0.1, 46); L.TXT('ask at two distances', x + 520, y + 130, 52, { f: 'KB', align: 'center' }, S.at('distances') - 0.3, 0.5);
  magnifier(L, x + 360, y + 380, 70, S.at('week') - 0.4); tag(L, x + 380, y + 540, 'next week?', 46, S.at('week') - 0.2);
  const tel = [[x + 900, y + 420], [x + 1400, y + 330], [x + 1410, y + 400], [x + 905, y + 470]]; L.FILL(tel, S.at('ten') - 0.5); L.MRK([tel], { col: L.YEL, w: 12 }, S.at('ten') - 0.45, 0.06); L.INK_(tel, { closed: true, w: 3, amp: 0.3 }, S.at('ten') - 0.5, 0.12);
  tag(L, x + 1160, y + 540, 'in 10 years?', 46, S.at('years') - 0.3, { tint: L.YEL });
  wrench(L, x + 380, y + 720, 1.1, S.at('fix') - 0.4); L.TXT('fixable mistakes', x + 380, y + 860, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('fix') - 0.2, 0.3);
  L.door(x + 1080, y + 840, 150, 240, S.at('chances') - 0.4, { open: 0.6 }); L.TXT("chances you can't get back", x + 1160, y + 880, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('back') - 0.4, 0.4);
});
def(LONG, 'c5d', blk(5, 4), { purpose: 'idea 3: notice where a regret points; if still possible (course, call, conversation) it\'s a note about what you still want, not a verdict; a small first step', shot: 'pan right; numDot 3; a compass needle swings to three small icons (a book, a phone, a speech bubble); a verdict gavel crossed out; one footprint step onto the dashed road; push on the step', sfx: 'pen; a compass tick; a footstep on "step"' }, (S, L) => {
  const [x, y] = blk(5, 4);
  numDot(L, x + 110, y + 110, 3, S.t0 + 0.1, 46); L.TXT('notice where it points', x + 520, y + 130, 52, { f: 'KB', align: 'center' }, S.at('points') - 0.3, 0.5);
  const cc = L.ell(x + 300, y + 420, 110, 110, 0, L.TAU, 40); L.FILL(cc, S.at('notice') - 0.3); L.INK_(cc, { closed: true, w: 3, amp: 0.3 }, S.at('notice') - 0.3, 0.12);
  L.MST([[x + 300, y + 420], [x + 380, y + 360]], { w: 8, col: L.YELD }, S.at('points') - 0.1, 0.2);
  book(L, x + 620, y + 330, 0.6, S.at('course') - 0.3, { text: 'course' }); phone(L, x + 800, y + 340, 0.6, S.at('call') - 0.3);
  L.bubble(x + 900, y + 270, 160, 100, S.at('conversation') - 0.3, { tint: 'rgba(150,150,150,0.1)' });
  gavel(L, x + 320, y + 720, 1.2, S.at('verdict') - 0.4); L.cross(x + 320, y + 740, 3, S.at('verdict') - 0.1);
  L.TXT('a note: what you still want', x + 680, y + 640, 40, { f: 'KB', align: 'center' }, S.at('want') - 0.4, 0.5);
  roads(L, x + 980, y + 780, 520, S.at('small') - 0.8, { rise: 260, walked: false, hi: 'one small step', ls: 34, glow: S.at('step') - 0.2 });
  const p = [x + 980 + 520 * 0.45, y + 780 - 50]; L.INK_(L.ell(p[0], p[1], 12, 7, 0, L.TAU, 12, -0.6), { closed: true, w: 2.4, amp: 0.1, passes: 1 }, S.at('step') - 0.1, 0.05);
});
def(LONG, 'c5e', blk(5, 5), { purpose: 'idea 4: self-compassion for regrets you can\'t change; 2016 Zhang & Chen: guided to self-compassion → more acceptance and sense of growth', shot: 'pan right; numDot 4; "you" puts an arm round your own younger self; a heart; two up-arrows ACCEPTANCE, GROWTH; push on the hug', sfx: 'pen; a warm pluck' }, (S, L) => {
  const [x, y] = blk(5, 5);
  numDot(L, x + 110, y + 110, 4, S.t0 + 0.1, 46); L.TXT('be kind to yourself', x + 500, y + 130, 52, { f: 'KB', align: 'center' }, S.at('kind') - 0.3, 0.5);
  tag(L, x + 260, y + 260, '2016', 50, S.at('sixteen') - 0.3, { tint: L.YEL }); L.TXT('Jia Wei Zhang & Serena Chen', x + 680, y + 270, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('serena') - 0.3, 0.5);
  const A = L.person(x + 380, y + 820, 1.5, S.at('compassion') - 0.6, { pose: 'stand', you: true, kind: 'content', look: [1, 0], hair: 'tuft', k: 0.4, reach2: [x + 540, y + 600] });
  const B = L.person(x + 600, y + 820, 1.2, S.at('compassion') - 0.4, { pose: 'stand', you: true, kind: 'sad', look: [-1, -0.2], hair: 'tuft', k: 0.4 });
  heart(L, x + 490, y + 400, S.at('friend') - 0.3); L.react(B, S.at('friend') + 0.2, { kind: 'smile', look: [-1, -0.2] });
  L.TXT('like talking to a friend', x + 490, y + 900, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('friend') - 0.2, 0.4);
  upDown(L, x + 1100, y + 420, 'acceptance', true, S.at('acceptance') - 0.3, { size: 52 });
  upDown(L, x + 1100, y + 580, 'grown from it', true, S.at('grown') - 0.3, { size: 52 });
});
def(LONG, 'c5f', blk(5, 6, 1300, 700), { purpose: 'safety line: if regret feels heavy for a long time or gets in the way, talk to a doctor or licensed therapist; you don\'t have to carry it alone', shot: 'pan right; a character carrying a heavy sack; a second figure (a helper with a clipboard) takes half the weight; slow push', sfx: 'pen; a soft warm chord' }, (S, L) => {
  const [x, y] = blk(5, 6, 1300, 700);
  const P = L.person(x + 340, y + 620, 1.3, S.at('heavy') - 0.6, { pose: 'hold', you: true, kind: 'worry', look: [1, 0], hair: 'tuft', k: 0.4 });
  const sack = L.ell(x + 340, y + 250, 120, 90, 0, L.TAU, 30); L.FILL(sack, S.at('heavy') - 0.3); L.MRK([sack], { col: L.GRY2, w: 12 }, S.at('heavy') - 0.25, 0.06); L.INK_(sack, { closed: true, w: 3, amp: 0.4 }, S.at('heavy') - 0.3, 0.12);
  L.TXT('a doctor or a licensed therapist', x + 850, y + 200, 44, { f: 'KB', align: 'center' }, S.at('doctor') - 0.3, 0.6);
  const H = L.person(x + 700, y + 620, 1.3, S.at('therapist') - 0.4, { pose: 'hold', kind: 'smile', look: [-1, 0], hair: 'bun', k: 0.4, reach: [x + 430, y + 300] });
  L.react(P, S.at('alone') - 0.4, { kind: 'content', look: [1, 0] });
  L.TXT("you don't have to carry it alone", x + 560, y + 690, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('carry') - 0.3, 0.5);
});

// ===== ending =====
def(LONG, 'end1', blk(0, 1), { purpose: 'payoff: back to the bakery from the cold open; the pang isn\'t proof you ruined anything, it shows what you still care about; some doors closed, some only in your head', shot: 'a long glide back up the page to the opening (silent), then a slow push on the bakery on the phone and the thought bubble', sfx: 'the soft phone tap of the opening returns (no transition sound)', noAutoCam: true }, (S, L) => {
  const B = blk(0, 1), [x, y] = B, c = S.fit(B);
  S.cam(S.t0 - 0.2, (x + 800 + blk(5, 6)[0] + 650) / 2, (y + 450 + 5 * GY + 350) / 2, 0.13, 1.1, 'io');
  S.cam(S.t0 + 0.9, c.x, c.y, c.z, 1.2, 'io');
  S.cam(S.at('care') - 0.8, x + 900, y + 450, c.z * 1.4, Math.max(1, S.end - S.at('care') + 0.8), 'sin');
});
def(LONG, 'end2', blk(0, 5), { purpose: 'the lines to remember: mistakes fade (you fix and explain them); skipped chances get time to grow; you know which way to lean', shot: 'move right; DID tag with a wrench and a silver lining shrinking; DIDN\'T road glowing; "you" step onto the dashed road with a smile; push on the step', sfx: 'pen; a footstep; a warm pluck', ease: 'q' }, (S, L) => {
  const [x, y] = blk(0, 5);
  tag(L, x + 330, y + 140, 'mistakes: fade', 48, S.at('fade') - 0.4); wrench(L, x + 200, y + 330, 1.0, S.at('fix') - 0.3); lining(L, x + 450, y + 320, 200, 100, S.at('sense') - 0.5);
  tag(L, x + 330, y + 540, 'skipped chances: grow', 48, S.at('grow') - 0.4, { tint: L.YEL });
  roads(L, x + 700, y + 700, 800, S.at('chances') - 0.6, { rise: 320, glow: S.at('lean') - 0.6, hi: 'which way to lean', lo: 'the one I took', ls: 36 });
  const P = L.person(x + 700 + 800 * 0.55, y + 700 - 110, 1.0, S.at('pattern') - 0.4, { pose: 'walk', you: true, kind: 'smile', look: [1, -0.3], hair: 'tuft', k: 0.4 });
  L.TXT('now you know the pattern', x + 360, y + 800, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('pattern') - 0.2, 0.4);
});
def(LONG, 'end3', blk(0, 6), { purpose: 'one specific comment question + one subscribe line', shot: 'pan right; the question card fills the frame', sfx: 'pen; a kalimba on "subscribe"' }, (S, L) => {
  const [x, y] = blk(0, 6);
  L.bubble(x + 160, y + 120, 1280, 330, S.t0 + 0.2, { tint: 'rgba(255,205,40,0.25)', tail: [x + 400, y + 560] });
  L.TXT("What's one small thing you've been meaning", x + 800, y + 250, 54, { f: 'KB', align: 'center' }, S.at('small') - 0.6, 0.9);
  L.TXT('to try... that you could still do this month?', x + 800, y + 350, 54, { f: 'KB', align: 'center' }, S.at('still') - 0.6, 0.8);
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
def(SHORT, 's1', sblk(0), { purpose: 'hook in the first second (EXP-overthinkingpad-001 TREATMENT: your moment first): "you" looking back over the shoulder at a dashed road that glows, already drawn on frame 0', shot: 'opens close on the worried face looking back from frame 0; pull back to show the dashed road behind and a small DID pebble in front', sfx: 'a soft pen tap on frame 0', noAutoCam: true }, (S, L) => {
  const B = sblk(0), [x, y] = B, c = S.fit(B);
  S.cam(S.t0, x + 400, y + 520, c.z * 1.7, 0.01); S.cam(S.at('mistakes') - 0.5, c.x, c.y, c.z * 1.03, 1.6, 'io');
  const up = L.bez([x + 450, y + 900], [x + 380, y + 700], [x + 200, y + 500], [x + 160, y + 260]);
  L.INK_(up, { w: 5, amp: 0.5, dash: [16, 12] }, S.t0 - 1.4, 0.3); L.MST(up, { w: 18, col: L.YEL }, S.t0 - 1.1, 0.4);
  const P = L.person(x + 470, y + 900, 1.7, S.t0 - 0.9, { pose: 'stand', you: true, kind: 'worry', look: [-1, -0.5], hair: 'tuft', k: 0.5 });
  L.TXT("the one I didn't", x + 230, y + 200, 48, { f: 'KB', align: 'center' }, S.t0 - 0.4, 0.3);
  tag(L, x + 700, y + 560, 'my mistakes', 40, S.at('mistakes') - 0.3, { tint: 'rgba(150,150,150,0.2)' });
  stamp(L, x + 680, y + 380, 'RESEARCH', 44, S.at('research') - 0.3, { rot: 0.08 });
});
def(SHORT, 's2', sblk(1), { purpose: 'set-up: people stopped at bus stops and laundry rooms; two time periods: last week and whole life', shot: 'pan right; top: bus stop + washer with a person; bottom: a week strip and a long life line; push down', sfx: 'pen; a bus brake hiss on "bus"' }, (S, L) => {
  const [x, y] = sblk(1);
  busStop(L, x + 180, y + 480, 1.1, S.at('bus') - 0.4); L.person(x + 340, y + 480, 1.1, S.at('stopped') - 0.2, { pose: 'hold', kind: 'neutral', look: [1, 0], hair: 'bun', k: 0.4 }); washer(L, x + 640, y + 480, 1.2, S.at('laundry') - 0.3);
  weekStrip(L, x + 150, y + 640, 600, S.at('week') - 0.3); L.TXT('the last week', x + 450, y + 800, 48, { f: 'KB', align: 'center' }, S.at('week') - 0.1, 0.3);
  lifeLine(L, x + 100, y + 880, 700, S.at('whole') - 0.3); L.TXT('your whole life', x + 450, y + 990, 52, { f: 'KB', align: 'center' }, S.at('life') - 0.2, 0.3);
});
def(SHORT, 's3', sblk(2), { purpose: 'result: last week about even; whole life 84% said something they didn\'t do', shot: 'pan right; two bar pairs stacked: 53/47 then 16/84; push on 84%', sfx: 'plucks; a bright pluck on "eighty four"' }, (S, L) => {
  const [x, y] = sblk(2);
  L.TXT('last week', x + 450, y + 90, 50, { f: 'KB', align: 'center' }, S.at('week') - 0.3, 0.3);
  L.bars(x + 160, y + 480, 580, 320, [{ v: 0.53, label: 'did', top: '53%', t: S.at('evenly') - 0.4 }, { v: 0.47, label: "didn't", top: '47%', t: S.at('evenly') - 0.2 }], S.at('week') - 0.1, { ls: 34, ts: 46 });
  L.TXT('whole life', x + 450, y + 620, 50, { f: 'KB', align: 'center' }, S.at('whole') - 0.3, 0.3);
  L.bars(x + 160, y + 980, 580, 300, [{ v: 0.16, label: 'did', top: '16%', t: S.at('life') }, { v: 0.84, label: "didn't", col: L.YEL, top: '84%', t: S.at('eighty') - 0.3 }], S.at('life') - 0.2, { ls: 34, ts: 54 });
});
def(SHORT, 's4', sblk(3), { purpose: 'the twist: 2023, 2,600 museum visitors; short run actions still stung more; whole life close to a tie', shot: 'pan right; peg board with cards; "2,600"; a level balance scale; push on the scale', sfx: 'card taps; a level click on "tie"' }, (S, L) => {
  const [x, y] = sblk(3);
  stamp(L, x + 450, y + 90, 'THE TWIST', 60, S.at('twist') - 0.2);
  pegBoard(L, x + 130, y + 260, 640, S.at('three') - 0.5, { ls: 36 });
  for (let i = 0; i < 6; i++) regCard(L, x + 210 + (i % 3) * 70 + (i > 2 ? 320 : 0), y + 354, 0.6, S.at('museum') - 0.4 + i * 0.05, { col: i > 2 ? L.YEL : L.GRY });
  L.TXT('2,600 visitors', x + 450, y + 560, 64, { f: 'KB', align: 'center' }, S.at('thousand') - 0.3, 0.4);
  L.TXT('short run: actions sting more', x + 450, y + 660, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('short') - 0.3, 0.4);
  balance(L, x + 450, y + 960, 520, S.at('whole') - 0.4, { tilt: 0, h: 240 }); tag(L, x + 450, y + 760, 'whole life: almost a tie', 44, S.at('tie') - 0.4, { tint: L.YEL });
});
def(SHORT, 's5', sblk(4), { purpose: 'the safe claim: mistakes fade (you fix and explain them); skipped chances hold on longer', shot: 'pan right; a DID tag with a wrench shrinking; the dashed road glowing and the DIDN\'T tag growing; push on the road', sfx: 'pen; a metal clink on "fix"' }, (S, L) => {
  const [x, y] = sblk(4);
  tag(L, x + 450, y + 100, 'the safest claim', 52, S.at('safest') - 0.3);
  tag(L, x + 300, y + 260, 'mistakes: fade', 46, S.at('fade') - 0.3); wrench(L, x + 680, y + 270, 1.0, S.at('fix') - 0.2); lining(L, x + 450, y + 440, 300, 140, S.at('explain') - 0.5);
  roads(L, x + 80, y + 900, 740, S.at('chances') - 0.6, { rise: 200, glow: S.at('longer') - 0.4, hi: 'skipped chances: hold on', walked: false, ls: 38 });
});
def(SHORT, 's6', sblk(5), { purpose: 'one comment question: which regret do you think about more, something you did or didn\'t?', shot: 'pan right; hold on the question bubble with two small doors', sfx: 'pen; closing kalimba' }, (S, L) => {
  const [x, y] = sblk(5);
  L.head(x + 450, y + 200, 90, S.t0 + 0.05, { you: true, kind: 'think', look: [0, 0.3], hair: 'tuft', k: 0.5 });
  L.bubble(x + 60, y + 360, 780, 300, S.t0 + 0.2, { tint: 'rgba(255,205,40,0.25)', tail: [x + 450, y + 300] });
  L.TXT('which regret do you', x + 450, y + 480, 50, { f: 'KB', align: 'center' }, S.at('which') - 0.3, 0.5);
  L.TXT('think about more?', x + 450, y + 580, 50, { f: 'KB', align: 'center' }, S.at('think') - 0.3, 0.5);
  L.door(x + 150, y + 950, 200, 280, S.at('did') - 0.4, { open: 0.6 }); L.TXT('did', x + 250, y + 1000, 44, { f: 'KB', align: 'center' }, S.at('did') - 0.2, 0.2);
  L.door(x + 550, y + 950, 200, 280, S.at('didn\'t') - 0.4, { open: 0 }); L.TXT("didn't", x + 650, y + 1000, 44, { f: 'KB', align: 'center' }, S.at('didn\'t') - 0.2, 0.2);
});

export default { long: { scenes: LONG }, short: { scenes: SHORT } };
