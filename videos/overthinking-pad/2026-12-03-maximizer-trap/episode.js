// The Overthinking Pad, episode 2026-12-03: "Maximizer vs Satisficer: Why Chasing the Best Feels Worse".
// Storyboard + drawings per scene (purpose, shot, sfx per scene). Row 0 = cold open (payoff first: two near-identical sweaters,
// forty minutes, the one you bought and the one you keep wondering about; the ending glides back to them), rows 1-5 = chapters 1-5.
// Recurring objects: the striped sweater pair, the magnifier (the search), the job-offer letter, the door (open = still
// searching, closed = done). Set "Why Deciding Feels So Hard" 2/3.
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

// ===== cold open (EXP-overthinkingpad-002 TREATMENT: payoff first) =====
def(LONG, 'hook1', blk(0, 1), { purpose: 'your moment, then straight to "here\'s what the research says": two near-identical sweaters, forty minutes, the one you bought and the one you keep wondering about', shot: 'opens close on "you" holding a magnifier between the two sweaters from frame 0; the clock ticks to 40 min; pull back right to the shopping bag and a thought bubble with the other sweater', sfx: 'a soft clock tick on frame 0; a pen tick on "forty"; a paper bag crinkle on "bought"', noAutoCam: true }, (S, L) => {
  const B = blk(0, 1), [x, y] = B, c = S.fit(B);
  S.cam(S.t0 - 0.01, x + 520, y + 470, 1.4, 0.01); S.cam(S.at('bought') - 0.6, c.x, c.y, c.z * 1.02, 1.6, 'io');
  sweater(L, x + 260, y + 380, 1.2, S.t0 - 1.3, { col: L.GRY2, stripe: L.YEL }); sweater(L, x + 780, y + 380, 1.2, S.t0 - 1.1, { col: L.GRY2, stripe: L.YEL });
  const P = L.person(x + 520, y + 820, 1.5, S.t0 - 0.9, { pose: 'hold', you: true, kind: 'think', look: [-0.8, -0.3], hair: 'tuft', k: 0.5, reach: [x + 420, y + 560] });
  magnifier(L, x + 380, y + 500, 44, S.t0 - 0.4, { ang: 0.9 });
  L.clock(x + 520, y + 130, 60, S.t0 - 0.6); L.TXT('40 min', x + 520, y + 240, 44, { f: 'KB', align: 'center' }, S.at('forty') - 0.2, 0.3);
  L.TXT('basically the same', x + 520, y + 300, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('basically') - 0.2, 0.4);
  bag(L, x + 1150, y + 820, 1.4, S.at('bought') - 0.3); sweater(L, x + 1150, y + 600, 0.5, S.at('bought') - 0.1, { col: L.GRY2, stripe: L.YEL });
  L.bubble(x + 1080, y + 120, 420, 260, S.at('wondering') - 0.6, { thought: true, tail: [x + 1150, y + 520], tint: 'rgba(150,150,150,0.14)' });
  sweater(L, x + 1290, y + 255, 0.55, S.at('other') - 0.3, { col: L.GRY2, stripe: L.YEL }); L.TXT('?', x + 1170, y + 290, 90, { f: 'KB', align: 'center' }, S.at('other') - 0.1, 0.2);
  L.TXT("here's what the research says", x + 800, y + 880, 40, { f: 'KB', align: 'center' }, S.at('research') - 0.3, 0.5);
});
def(LONG, 'hook2', blk(0, 2), { purpose: 'the payoff: best-hunters often get better results (about 20% better, in dollars) and often feel worse than good-enough people', shot: 'pan right; two characters side by side, the maximizer surrounded by options, the satisficer with one; a $ bar grows +20% on the left, then a mood face sinks on the left and smiles on the right; push on the faces', sfx: 'pen; a rising pluck for the bar; a low note on "worse"' }, (S, L) => {
  const [x, y] = blk(0, 2);
  optionGrid(L, x + 120, y + 140, 5, 3, 90, S.at('hunt') - 0.6, 0.03);
  const A = L.person(x + 300, y + 820, 1.5, S.at('best') - 0.5, { pose: 'hold', kind: 'think', look: [0, -0.6], hair: 'tuft', k: 0.4, reach: [x + 260, y + 560] }); magnifier(L, x + 240, y + 520, 34, S.at('best') - 0.2);
  L.TXT('the very best', x + 300, y + 450, 40, { f: 'KB', align: 'center' }, S.at('very') - 0.2, 0.3);
  L.bars(x + 560, y + 640, 420, 380, [{ v: 0.62, label: 'good enough', t: S.at('results') - 0.3 }, { v: 0.75, label: 'the best', col: L.YEL, top: '+20%', t: S.at('twenty') - 0.3 }], S.at('results') - 0.5, { ls: 30, ts: 48 });
  L.TXT('$', x + 770, y + 180, 70, { f: 'KB', align: 'center' }, S.at('dollars') - 0.2, 0.2);
  const B2 = L.person(x + 1300, y + 820, 1.5, S.at('simply') - 0.6, { pose: 'stand', kind: 'content', look: [-0.4, 0], hair: 'bun', k: 0.4 });
  sweater(L, x + 1300, y + 420, 0.6, S.at('enough') - 0.4, { col: L.GRY2, stripe: L.YEL }); L.check(x + 1420, y + 400, 2, S.at('enough'));
  L.TXT('good enough', x + 1300, y + 280, 40, { f: 'KB', align: 'center' }, S.at('enough') - 0.2, 0.3);
  L.react(A, S.at('worse') - 0.2, { kind: 'worry', look: [0.4, -0.2] }); L.react(B2, S.at('stop') - 0.2, { kind: 'smile', look: [-0.4, 0] });
  L.TXT('...and feel worse', x + 330, y + 880, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('feel') - 0.2, 0.4);
});
def(LONG, 'hook3', blk(0, 3), { purpose: 'the turn promised: the problem isn\'t wanting the best; it hides somewhere else; you can change it; the four stops of this video', shot: 'pan right; "wanting the best" gets a tick; a magnifier finds an open door; then a notepad with the four stops written one by one; slow push', sfx: 'pen; a door creak on "somewhere else"; four ticks' }, (S, L) => {
  const [x, y] = blk(0, 3);
  tag(L, x + 280, y + 120, 'wanting the best', 46, S.at('wanting') - 0.4); L.check(x + 520, y + 120, 2.2, S.at('best') + 0.2);
  L.door(x + 160, y + 620, 170, 330, S.at('hides') - 0.6, { open: 0.5 }); magnifier(L, x + 300, y + 420, 40, S.at('somewhere') - 0.3);
  L.TXT('?', x + 420, y + 400, 80, { f: 'KB', align: 'center' }, S.at('else') - 0.1, 0.2);
  L.TXT('you can change it', x + 300, y + 760, 40, { f: 'KB', align: 'center' }, S.at('change') - 0.3, 0.4);
  notepad(L, x + 640, y + 120, 860, 680, S.at('look') - 0.8, ['where it came from', 'the job hunt study', 'what they found looking closer', '4 things to try'], { size: 44, lh: 140, it: [S.at('came') - 0.4, S.at('job') - 0.4, S.at('closer') - 0.5, S.at('four') - 0.4] });
});
def(LONG, 'sting', blk(0, 4, 1300, 600), { purpose: 'channel sting (≤ 2 s, after the hook)', shot: 'quick move right across empty dots to the banner', sfx: 'one kalimba note', ease: 'q', move: 0.6 }, (S, L) => {
  const [x, y] = blk(0, 4, 1300, 600);
  L.ribbon(x + 650, y + 280, 860, 120, 'THE OVERTHINKING PAD', 64, S.t0 + 0.2, { d: 0.35, td: 0.9 });
  L.MST(L.bez([x + 520, y + 420], [x + 600, y + 520], [x + 740, y + 380], [x + 800, y + 470]), { w: 4, col: L.INK, amp: 1 }, S.t0 + 1.2, 0.4);
});

// ===== chapter 1: two ways to choose =====
chapter(LONG, 'ch1', 1, 1, 'TWO WAYS TO CHOOSE');
def(LONG, 'c1a', blk(1, 1), { purpose: 'Herbert Simon, 1956: nobody can check every option; no time, no brain power', shot: 'pan right; year tag and Simon\'s head; a wall of options keeps growing to the edge of the block; a small clock and a small brain beside "you"; push on the wall', sfx: 'pen; quick little taps as the option wall grows' }, (S, L) => {
  const [x, y] = blk(1, 1);
  tag(L, x + 200, y + 100, '1956', 72, S.at('fifty') - 0.5, { tint: L.YEL });
  L.head(x + 200, y + 330, 70, S.at('herbert') - 0.5, { kind: 'think', look: [1, 0], hair: 'messy', k: 0.5 });
  L.TXT('Herbert Simon', x + 200, y + 470, 40, { f: 'KB', align: 'center' }, S.at('simon') - 0.3, 0.4);
  optionGrid(L, x + 560, y + 120, 11, 6, 90, S.at('nobody') - 0.4, 0.012, { alpha: 0.9 });
  L.TXT('every option in the world', x + 1010, y + 720, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('world') - 0.3, 0.4);
  L.clock(x + 260, y + 690, 56, S.at('time') - 0.3); L.cross(x + 330, y + 640, 1.4, S.at('time'));
  L.head(x + 470, y + 690, 50, S.at('brain') - 0.4, { kind: 'worry', look: [1, -0.4], hair: 'tuft', k: 0.4 }); L.TXT('?', x + 540, y + 640, 56, { f: 'KB', align: 'center' }, S.at('power') - 0.2, 0.2);
});
def(LONG, 'c1b', blk(1, 2), { purpose: 'satisficing: look until good enough, then stop; satisfy + suffice; Nobel Prize', shot: 'pan right; a row of options, a walker checks them one by one and plants a flag at the first good-enough one; the word blend is written; a medal; push on SATISFICING', sfx: 'footsteps; a flag plant on "stop"; pen; a bright ding on "Nobel"' }, (S, L) => {
  const [x, y] = blk(1, 2);
  for (let i = 0; i < 6; i++) { const ox = x + 160 + i * 150; L.box(ox - 50, y + 180, 100, 120, S.at('look') - 0.6 + i * 0.08, 0.12, { r: 10, tint: i === 2 ? L.YEL : null }); }
  const P = L.person(x + 460, y + 560, 1.0, S.at('look') - 0.2, { pose: 'point', kind: 'smile', look: [0, -1], hair: 'bun', k: 0.4 });
  L.INK_(L.line(x + 460, y + 180, x + 460, y + 90), { w: 3, amp: 0.1, passes: 1 }, S.at('stop') - 0.3, 0.06); L.MRK([[[x + 462, y + 90], [x + 530, y + 108], [x + 462, y + 128]]], { col: L.YELD, w: 8, edge: false }, S.at('stop') - 0.2, 0.06);
  L.TXT('good enough', x + 460, y + 345, 34, { f: 'KB', align: 'center' }, S.at('enough') - 0.2, 0.3);
  [3, 4, 5].forEach(i => L.TXT('...', x + 160 + i * 150, y + 250, 40, { f: 'KB', align: 'center', col: L.INK2 }, S.at('stop') + 0.1, 0.2));
  L.TXT('SATISFY + SUFFICE', x + 1250, y + 200, 56, { f: 'KB', align: 'center' }, S.at('satisfy') - 0.3, 0.6);
  L.TXT('= SATISFICING', x + 1250, y + 320, 70, { f: 'KB', align: 'center' }, S.at('satisficing') - 0.3, 0.5); L.swash(x + 1040, y + 345, x + 1460, S.at('satisficing') + 0.3);
  medal(L, x + 1250, y + 620, 60, S.at('nobel') - 0.4); L.TXT('Nobel Prize, 1978', x + 1250, y + 760, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('prize') - 0.2, 0.4);
});
def(LONG, 'c1c', blk(1, 3), { purpose: 'Barry Schwartz & colleagues: do people differ? natural satisficers vs maximizers who feel they must find the best', shot: 'pan right; Schwartz + colleagues as heads; then two characters drawn facing a row of options: the satisficer picks the first, the maximizer holds a magnifier over all of them; labels written; push on the maximizer', sfx: 'pen; a magnifier squeak' }, (S, L) => {
  const [x, y] = blk(1, 3);
  [0, 1, 2].forEach(i => L.head(x + 160 + i * 130, y + 140, 46, S.at('barry') - 0.5 + i * 0.15, { kind: i ? 'neutral' : 'think', look: [0.5, 0], hair: ['tuft', 'long', 'curly'][i], k: 0.4 }));
  L.TXT('Barry Schwartz + colleagues', x + 290, y + 250, 38, { f: 'KB', align: 'center' }, S.at('colleagues') - 0.3, 0.4);
  L.TXT('how do YOU choose?', x + 1100, y + 130, 50, { f: 'KB', align: 'center' }, S.at('differ') - 0.3, 0.4);
  const A = L.person(x + 360, y + 840, 1.4, S.at('satisficers') - 0.6, { pose: 'point', kind: 'smile', look: [1, 0], hair: 'bun', k: 0.4 });
  L.box(x + 520, y + 470, 120, 130, S.at('satisficers') - 0.2, 0.12, { r: 10, tint: L.YEL }); L.check(x + 580, y + 535, 2, S.at('satisficers'));
  tag(L, x + 380, y + 400, 'SATISFICER', 40, S.at('satisficers') - 0.1);
  const M = L.person(x + 1000, y + 840, 1.4, S.at('maximizers') - 0.6, { pose: 'hold', kind: 'worry', look: [1, -0.3], hair: 'tuft', k: 0.4, reach: [x + 1070, y + 600] });
  magnifier(L, x + 1110, y + 560, 36, S.at('maximizers') - 0.2);
  for (let i = 0; i < 4; i++) L.box(x + 1180 + (i % 2) * 140, y + 380 + Math.floor(i / 2) * 150, 110, 120, S.at('find') - 0.5 + i * 0.07, 0.1, { r: 10 });
  tag(L, x + 1000, y + 400, 'MAXIMIZER', 40, S.at('maximizers') + 0.1, { tint: L.YEL }); L.TXT('has to find THE BEST', x + 1000, y + 880, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('best') - 0.2, 0.4);
});
def(LONG, 'c1d', blk(1, 4), { purpose: '2002: a short questionnaire; sample items: channel-surfing even while watching; finding gifts hard', shot: 'pan right; year tag; a clipboard questionnaire; a TV whose channel number keeps changing while a hand holds the remote; a gift box with a question mark; push on the TV', sfx: 'pen; remote clicks on "channel surf"; a soft paper rustle-free tap on "gift"' }, (S, L) => {
  const [x, y] = blk(1, 4);
  tag(L, x + 200, y + 100, '2002', 72, S.at('thousand') - 0.4, { tint: L.YEL });
  clipboard(L, x + 100, y + 220, 300, 400, 5, S.at('questionnaire') - 0.5);
  L.TXT('Maximization Scale', x + 250, y + 680, 38, { f: 'KB', align: 'center' }, S.at('measure') - 0.3, 0.4);
  screen(L, x + 560, y + 160, 420, 280, S.at('watch') - 0.5);
  ['CH 4', 'CH 5', 'CH 6', 'CH 7'].forEach((c, i) => { const t = S.at('surf') - 0.3 + i * 0.35; if (i) L.COVER(L.rrect(x + 600, y + 220, 340, 160, 8), t); L.TXT(c, x + 770, y + 330, 80, { f: 'KB', align: 'center' }, t, 0.15); });
  const P = L.person(x + 780, y + 860, 1.2, S.at('channel') - 0.5, { pose: 'hold', kind: 'think', look: [0, -1], hair: 'tuft', k: 0.4 });
  L.TXT('"...even while watching"', x + 770, y + 520, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('even') - 0.2, 0.4);
  gift(L, x + 1300, y + 420, 1.4, S.at('gift') - 0.4); L.TXT('?', x + 1420, y + 300, 90, { f: 'KB', align: 'center' }, S.at('difficult') - 0.2, 0.2);
  L.TXT('"hard to shop for a gift"', x + 1300, y + 620, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('shop') - 0.2, 0.4);
});
def(LONG, 'c1e', blk(1, 5), { purpose: 'seven groups, 1,747 people (students; adults incl. a train station); higher maximizing → lower happiness, optimism, life satisfaction; more regret', shot: 'pan right; seven little crowds pop in, one beside a train; the number is written; then the arrows chart: MAXIMIZING up, three wellbeing words down, REGRET up; push on the arrows', sfx: 'seven taps; a train chug; pen; plucks per arrow' }, (S, L) => {
  const [x, y] = blk(1, 5);
  for (let g = 0; g < 7; g++) crowd(L, x + 100 + (g % 4) * 170, y + 110 + Math.floor(g / 4) * 160, 9, 3, 36, S.at('seven') - 0.5 + g * 0.1, 0.01);
  train(L, x + 540, y + 470, 0.9, S.at('train') - 0.4);
  L.TXT('1,747 people', x + 340, y + 560, 64, { f: 'KB', align: 'center' }, S.at('hundred') - 0.3, 0.5); L.swash(x + 160, y + 585, x + 520, S.at('total') - 0.1);
  upDown(L, x + 960, y + 160, 'MAXIMIZING', true, S.at('higher') - 0.3, { size: 52 });
  [['happiness', 'happiness'], ['optimism', 'optimism'], ['life satisfaction', 'satisfaction']].forEach(([t, w], i) => upDown(L, x + 1000, y + 300 + i * 100, t, false, S.at(w) - 0.3));
  upDown(L, x + 1000, y + 640, 'regret', true, S.at('regret') - 0.3, { size: 52 }); L.loop(x + 1080, y + 625, 110, 50, S.at('regret') + 0.2, 0.3);
  L.TXT('(on average, across people)', x + 1200, y + 780, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('pattern') - 0.2, 0.4);
});
def(LONG, 'c1f', blk(1, 6), { purpose: 'other studies in the paper: maximizers less satisfied with purchases; compare themselves more; feel worse when someone does better', shot: 'pan right; "you" holds a new purchase with a "meh" face; then a neighbour with a bigger trophy appears and "you" glance over and deflate; push on the glance', sfx: 'pen; a deflating pluck on "worse"' }, (S, L) => {
  const [x, y] = blk(1, 6);
  const P = L.person(x + 400, y + 820, 1.6, S.at('maximizers') - 0.5, { pose: 'hold', you: true, kind: 'neutral', look: [0, -0.5], hair: 'tuft', k: 0.4 });
  bag(L, P.hand[1][0] + 20, P.hand[1][1] + 70, 0.9, S.at('bought') - 0.3);
  L.react(P, S.at('satisfied') - 0.2, { kind: 'bored', look: [0, -0.5] }); L.TXT('meh', x + 400, y + 360, 56, { f: 'KB', align: 'center' }, S.at('less') - 0.2, 0.3);
  L.TXT('less satisfied with purchases', x + 420, y + 220, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('things') - 0.2, 0.5);
  const N = L.person(x + 1180, y + 820, 1.6, S.at('compared') - 0.5, { pose: 'wave', kind: 'grin', look: [-1, 0], hair: 'long', k: 0.4 });
  trophy(L, N.hand[1][0], N.hand[1][1] + 10, 0.8, S.at('better') - 0.5);
  gaze(L, [x + 430, y + 470], [x + 1100, y + 470], S.at('compared'));
  L.react(P, S.at('worse') - 0.2, { kind: 'sad', look: [1, 0] });
  tag(L, x + 800, y + 140, 'compare more', 42, S.at('people') - 0.3, { tint: L.YEL });
});
def(LONG, 'c1g', blk(1, 7), { purpose: 'warning: correlation; they travel together; no proof of cause; maybe unhappiness drives maximizing; maybe a third thing (perfectionism)', shot: 'pan right; MAXIMIZING and UNHAPPY as two boxes walking together; a "≠ cause" sign; arrows both ways with question marks; a third box "perfectionism?" above both; push on the third box', sfx: 'pen; a firm tap on "warning"; plucks for each arrow' }, (S, L) => {
  const [x, y] = blk(1, 7);
  tag(L, x + 800, y + 100, 'CORRELATION', 60, S.at('correlation') - 0.4, { tint: L.YEL });
  card(L, x + 160, y + 420, 420, 160, S.at('maximizing') - 0.4, { lines: [['maximizing', 46]] });
  card(L, x + 1020, y + 420, 420, 160, S.at('unhappiness') - 0.4, { lines: [['unhappiness', 46]] });
  L.TXT('travel together', x + 800, y + 470, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('travel') - 0.2, 0.4);
  L.inkArrow([[x + 600, y + 540], [x + 1000, y + 540]], { w: 4, head: 16 }, S.at('causes') - 0.4, 0.2); L.inkArrow([[x + 1000, y + 580], [x + 600, y + 580]], { w: 4, head: 16 }, S.at('chase') - 0.4, 0.2);
  L.TXT('?', x + 800, y + 650, 70, { f: 'KB', align: 'center' }, S.at('prove') - 0.2, 0.2);
  card(L, x + 560, y + 190, 480, 130, S.at('perfectionism') - 0.6, { lines: [['perfectionism?', 46]], tint: 'rgba(150,150,150,0.14)' });
  L.inkArrow([[x + 640, y + 330], [x + 420, y + 410]], { w: 3, head: 14, dash: [8, 8] }, S.at('perfectionism'), 0.15); L.inkArrow([[x + 960, y + 330], [x + 1180, y + 410]], { w: 3, head: 14, dash: [8, 8] }, S.at('perfectionism') + 0.1, 0.15);
  L.TXT('needed: real life', x + 800, y + 820, 44, { f: 'KB', align: 'center' }, S.at('real') - 0.3, 0.4);
});
def(LONG, 'c1h', blk(1, 8, 1300, 800), { purpose: 'bridge: follow maximizers and satisficers through the same big decision', shot: 'pan right; a long path with START and a far signpost; two small figures set off side by side; hold', sfx: 'footsteps; a rising pluck' }, (S, L) => {
  const [x, y] = blk(1, 8, 1300, 800);
  L.INK_(L.bez([x + 100, y + 620], [x + 500, y + 560], [x + 800, y + 680], [x + 1200, y + 520]), { w: 3, amp: 0.8 }, S.t0, 0.4);
  L.TXT('START', x + 140, y + 690, 40, { f: 'KB' }, S.t0 + 0.2, 0.3);
  L.INK_(L.line(x + 1150, y + 520, x + 1150, y + 300), { w: 4, amp: 0.2, passes: 1 }, S.at('big') - 0.4, 0.06); L.box(x + 1040, y + 240, 230, 90, S.at('big') - 0.3, 0.15, { r: 10, tint: L.YEL }); L.TXT('BIG DECISION', x + 1155, y + 298, 32, { f: 'KB', align: 'center' }, S.at('decision') - 0.2, 0.3);
  L.person(x + 260, y + 600, 0.9, S.at('maximizers') - 0.3, { pose: 'walk', kind: 'worry', look: [1, 0], hair: 'tuft', k: 0.4 });
  L.person(x + 380, y + 600, 0.9, S.at('satisficers') - 0.3, { pose: 'walk', kind: 'smile', look: [1, 0], hair: 'bun', k: 0.4 });
  L.TXT('...and follow them all the way?', x + 650, y + 160, 46, { f: 'KB', align: 'center' }, S.at('follow') - 0.3, 0.5);
});

// ===== chapter 2: the job hunt study =====
chapter(LONG, 'ch2', 2, 2, 'THE JOB HUNT STUDY');
def(LONG, 'c2a', blk(2, 1), { purpose: 'fall 2001: Iyengar, Wells & Schwartz recruit 548 graduating students from 11 colleges, all starting their first real job search', shot: 'pan right; year tag, three researcher heads with names; a crowd of tiny graduates in caps fills in; a US outline with 11 dots; push on the crowd', sfx: 'pen; quick taps as the graduates appear; eleven pin dots' }, (S, L) => {
  const [x, y] = blk(2, 1);
  tag(L, x + 220, y + 100, 'fall 2001', 60, S.at('fall') - 0.4, { tint: L.YEL });
  [0, 1, 2].forEach(i => L.head(x + 140 + i * 140, y + 290, 48, S.at('sheena') - 0.4 + i * 0.25, { kind: i === 2 ? 'think' : 'neutral', look: [0.5, 0], hair: ['long', 'bun', 'tuft'][i], k: 0.4 }));
  L.TXT('Iyengar · Wells · Schwartz', x + 280, y + 410, 38, { f: 'KB', align: 'center' }, S.at('schwartz') - 0.3, 0.4);
  gradCrowd(L, x + 620, y + 140, 60, 12, 60, S.at('recruited') - 0.4, 0.015);
  L.TXT('548 students', x + 950, y + 530, 60, { f: 'KB', align: 'center' }, S.at('forty') - 0.3, 0.4); L.swash(x + 780, y + 555, x + 1120, S.at('graduate') - 0.2);
  const us = [[x + 140, y + 560], [x + 460, y + 540], [x + 520, y + 600], [x + 470, y + 700], [x + 380, y + 760], [x + 300, y + 720], [x + 180, y + 740], [x + 110, y + 650]];
  L.FILL(us, S.at('eleven') - 0.4); L.MRK([us], { col: L.GRY, w: 12 }, S.at('eleven') - 0.35, 0.08); L.INK_(us, { closed: true, w: 2.6, amp: 1 }, S.at('eleven') - 0.4, 0.18);
  for (let i = 0; i < 11; i++) dot(L, x + 160 + (i * 97) % 330, y + 590 + (i * 53) % 140, 7, S.at('colleges') - 0.2 + i * 0.03);
  L.TXT('11 colleges', x + 320, y + 830, 40, { f: 'KB', align: 'center' }, S.at('colleges') - 0.1, 0.3);
  L.TXT('first real job', x + 1180, y + 720, 44, { f: 'PH', align: 'center', col: L.INK2 }, S.at('real') - 0.2, 0.4); envelope(L, x + 1380, y + 700, 1.2, S.at('job') - 0.1);
});
def(LONG, 'c2b', blk(2, 2), { purpose: 'design: questionnaire first (Nov), check-ins in February (applications, interviews) and May (accepting offers); how they felt each time', shot: 'pan right; a timeline NOV → FEB → MAY with an icon at each stop (clipboard, handshake, offer letter); a small mood face drawn under each stop; push on MAY', sfx: 'pen; three soft taps' }, (S, L) => {
  const [x, y] = blk(2, 2);
  L.inkArrow([[x + 120, y + 460], [x + 1480, y + 460]], { w: 4, head: 20 }, S.t0, 0.5);
  [['NOV', 'questionnaire', 260], ['FEB', 'february', 800], ['MAY', 'may', 1340]].forEach(([m, w, dx], i) => { dot(L, x + dx, y + 460, 12, S.at(w) - 0.3); L.TXT(m, x + dx, y + 540, 54, { f: 'KB', align: 'center' }, S.at(w) - 0.2, 0.3); });
  clipboard(L, x + 180, y + 140, 160, 220, 4, S.at('questionnaire') - 0.3);
  const a = L.person(x + 740, y + 400, 0.9, S.at('interviews') - 0.6, { pose: 'point', kind: 'smile', look: [1, 0], hair: 'tuft', k: 0.3, reach: [x + 800, y + 300] }); const b = L.person(x + 860, y + 400, 0.9, S.at('interviews') - 0.4, { pose: 'stand', kind: 'neutral', look: [-1, 0], hair: 'cap', k: 0.3, reach: [x + 800, y + 300] });
  L.TXT('applying · interviews', x + 800, y + 140, 36, { f: 'PH', align: 'center', col: L.INK2 }, S.at('applications') - 0.2, 0.4);
  offer(L, x + 1240, y + 170, 200, 220, '', S.at('accepting') - 0.4); L.check(x + 1400, y + 370, 2, S.at('offers'));
  [260, 800, 1340].forEach((dx, i) => { L.head(x + dx, y + 700, 44, S.at(['felt', 'search', 'accepted'][i]) - 0.3, { kind: 'neutral', look: [0, 0], hair: 'tuft', k: 0.3 }); L.TXT('how do you feel?', x + dx, y + 800, 30, { f: 'PH', align: 'center', col: L.INK2 }, S.at(['felt', 'search', 'accepted'][i]) - 0.1, 0.3); });
});
def(LONG, 'c2c', blk(2, 3), { purpose: 'result 1: maximizers did better: about $44.5k vs $37k average starting salary, roughly 20% more', shot: 'pan right; two salary bars grow on cue (grey satisficers $37,085, yellow maximizers $44,515); "+20%" stamps above; push on the yellow bar', sfx: 'a rising pluck per bar; a stamp thump on "twenty"' }, (S, L) => {
  const [x, y] = blk(2, 3);
  L.TXT('starting salary (average)', x + 800, y + 90, 48, { f: 'KB', align: 'center' }, S.at('average') - 0.3, 0.5);
  L.bars(x + 300, y + 760, 1000, 560, [{ v: 0.8, label: 'satisficers', top: '$37,085', t: S.at('satisficers') - 0.3 }, { v: 0.96, label: 'maximizers', col: L.YEL, top: '$44,515', t: S.at('forty') - 0.3 }], S.at('result') - 0.3, { ls: 40, ts: 52 });
  stamp(L, x + 1330, y + 230, '+20%', 70, S.at('twenty') - 0.2);
  L.TXT('the maximizers did better', x + 380, y + 210, 42, { f: 'PH', align: 'center', col: L.INK2 }, S.at('better') - 0.2, 0.4);
});
def(LONG, 'c2d', blk(2, 4), { purpose: 'fair caveat: maximizers had higher grades, often wealthier families; adjusted for grades, school rank, major → still ahead', shot: 'pan right; a maximizer with a report card A and a small house with a $; a sieve labelled "adjusted for grades · school rank · major" lets the bar through, still taller; push on "still ahead"', sfx: 'pen; a sieve shake; a firm tap on "ahead"' }, (S, L) => {
  const [x, y] = blk(2, 4);
  const P = L.person(x + 260, y + 820, 1.5, S.at('maximizers') - 0.5, { pose: 'hold', kind: 'think', look: [1, 0], hair: 'tuft', k: 0.4 });
  L.sheet(x + 380, y + 330, 160, 200, S.at('grades') - 0.4, { lines: 3 }); L.TXT('A', x + 460, y + 500, 60, { f: 'KB', align: 'center' }, S.at('grades') - 0.1, 0.2);
  house(L, x + 160, y + 400, 1.2, S.at('wealthier') - 0.4); L.TXT('$', x + 160, y + 380, 40, { f: 'KB', align: 'center' }, S.at('families') - 0.2, 0.1);
  card(L, x + 640, y + 140, 820, 200, S.at('adjusted') - 0.6, { lines: [['adjusted for:', 40, 'PH', L.INK2], ['grades · school rank · major', 44]] });
  const sv = L.ell(x + 1050, y + 470, 220, 50, 0, L.TAU, 40); L.FILL(sv, S.at('adjusted') + 0.2); L.INK_(sv, { closed: true, w: 3, amp: 0.3 }, S.at('adjusted') + 0.2, 0.12);
  for (let i = 0; i < 9; i++) L.INK_(L.line(x + 870 + i * 45, y + 440, x + 870 + i * 45, y + 500), { w: 1.6, amp: 0.1, passes: 1, alpha: 0.6 }, S.at('adjusted') + 0.3 + i * 0.01, 0.02);
  L.bars(x + 860, y + 830, 380, 280, [{ v: 0.75, t: S.at('majors') }, { v: 0.9, col: L.YEL, t: S.at('still') - 0.3 }], S.at('majors') - 0.2);
  L.TXT('still ahead', x + 1340, y + 650, 50, { f: 'KB', align: 'center' }, S.at('ahead') - 0.2, 0.3);
});
def(LONG, 'c2e', blk(2, 5), { purpose: 'result 2: maximizers felt worse: less satisfied with the jobs they got; more stressed, anxious, overwhelmed, pessimistic during the search', shot: 'pan right; a satisfaction gauge, its needle drops for the maximizer; four feeling words land around a worried maximizer; the satisficer stays calmer on the right; push on the words', sfx: 'a needle drop; four soft thuds' }, (S, L) => {
  const [x, y] = blk(2, 5);
  const G0 = gauge(L, x + 330, y + 400, 220, S.at('felt') - 0.6, { v: 0.62, lo: 'low', hi: 'high', label: 'satisfied with the job' });
  G0.needle(0.28, S.at('less') - 0.2);
  const M = L.person(x + 1000, y + 840, 1.6, S.at('throughout') - 0.8, { pose: 'hide', kind: 'worry', look: [0, -0.4], hair: 'tuft', k: 0.4 });
  [['stressed', 'stressed', 760, 260], ['anxious', 'anxious', 1220, 300], ['overwhelmed', 'overwhelmed', 740, 450], ['pessimistic', 'pessimistic', 1250, 480]].forEach(([t, w, dx, dy]) => tag(L, x + dx, y + dy, t, 38, S.at(w) - 0.3, { tint: 'rgba(150,150,150,0.2)' }));
  L.TXT('during the search', x + 1000, y + 120, 44, { f: 'KB', align: 'center' }, S.at('search') - 0.3, 0.4);
  L.TXT('(compared with the satisficers)', x + 1000, y + 880, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('satisficers') - 0.2, 0.4);
});
def(LONG, 'c2f', blk(2, 6), { purpose: 'the title "Doing better but feeling worse"; two explanations: leaning on outside opinions (parents, friends, others) and fixating on options not taken, daydreaming about other jobs', shot: 'pan right; the paper title card; voices in speech bubbles crowd in on the maximizer; then thought bubbles with other job letters float up; push on the thought bubbles', sfx: 'pen; murmur plucks for the voices; soft pops for the thought bubbles' }, (S, L) => {
  const [x, y] = blk(2, 6);
  card(L, x + 400, y + 60, 800, 150, S.at('paper') - 0.5, { lines: [['"Doing better but feeling worse"', 46]], tint: L.YEL });
  const M = L.person(x + 800, y + 860, 1.5, S.at('two') - 0.5, { pose: 'stand', kind: 'worry', look: [-0.6, -0.3], hair: 'tuft', k: 0.4 });
  numDot(L, x + 120, y + 300, 1, S.at('leaned') - 0.4, 36);
  [['parents', 'parents', 170, 420], ['friends', 'friends', 320, 560], ['other people', 'other', 170, 700]].forEach(([t, w, dx, dy]) => L.bubble(x + dx - 100, y + dy - 60, 260, 90, S.at(w) - 0.3, { text: t, size: 34, tail: [x + 700, y + 600] }));
  numDot(L, x + 1080, y + 300, 2, S.at('fixating') - 0.4, 36);
  L.bubble(x + 1120, y + 380, 360, 400, S.at('daydreamed') - 0.6, { thought: true, tail: [M.head[0] + 30, M.head[1] - 40], tint: 'rgba(150,150,150,0.12)' });
  offer(L, x + 1170, y + 410, 140, 150, '', S.at('daydreamed') - 0.3, { dash: [8, 8] }); offer(L, x + 1310, y + 560, 140, 150, '', S.at('different') - 0.3, { dash: [8, 8] });
  L.TXT('the ones they didn\'t take', x + 1290, y + 840, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('take') - 0.2, 0.4);
});
def(LONG, 'c2g', blk(2, 7), { purpose: 'what that does: every offer is compared with a better one that doesn\'t exist yet; counterfactual thinking', shot: 'pan right; "you" hold a real offer; beside it a dashed ghost offer marked "even better?" grows bigger; the real one shrinks in the eyes of the holder; tag "counterfactual thinking"; push on the ghost', sfx: 'pen; a hollow note for the ghost' }, (S, L) => {
  const [x, y] = blk(2, 7);
  const P = L.person(x + 300, y + 850, 1.6, S.t0, { pose: 'hold', you: true, kind: 'neutral', look: [1, -0.3], hair: 'tuft', k: 0.4, reach2: [x + 470, y + 620] });
  offer(L, x + 470, y + 520, 180, 190, 'great!', S.at('offer') - 0.4, { tint: L.YEL });
  offer(L, x + 760, y + 180, 420, 450, 'even better?', S.at('better') - 0.5, { dash: [12, 10] });
  L.TXT("doesn't exist yet", x + 970, y + 700, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('exist') - 0.3, 0.4);
  L.react(P, S.at('greater') - 0.3, { kind: 'worry', look: [1, -0.3] });
  tag(L, x + 1180, y + 820, 'counterfactual thinking', 42, S.at('counterfactual') - 0.4, { tint: L.YEL });
});
def(LONG, 'c2h', blk(2, 8, 1300, 800), { purpose: 'bridge: so is wanting the best bad for you? other researchers questioned that', shot: 'pan right; "wanting the best = bad?" written; a magnifier swings round onto the question itself; hold', sfx: 'a rising pluck' }, (S, L) => {
  const [x, y] = blk(2, 8, 1300, 800);
  L.TXT('wanting the best', x + 650, y + 260, 70, { f: 'KB', align: 'center' }, S.at('wanting') - 0.3, 0.5);
  L.TXT('= bad for you?', x + 650, y + 380, 70, { f: 'KB', align: 'center' }, S.at('bad') - 0.2, 0.4);
  magnifier(L, x + 980, y + 560, 70, S.at('question') - 0.4, { ang: 2.2 });
  L.head(x + 360, y + 600, 60, S.at('researchers') - 0.4, { kind: 'think', look: [1, -0.5], hair: 'curly', k: 0.4 });
});

// ===== chapter 3: is the best the problem? =====
chapter(LONG, 'ch3', 3, 3, 'IS THE BEST THE PROBLEM?');
def(LONG, 'c3a', blk(3, 1), { purpose: '2008: the original questionnaire mixed several things; a cleaner measure of the drive for the best wasn\'t linked to lower life satisfaction; title "Are maximizers really unhappy?"', shot: 'pan right; year tag; a jar of mixed shapes (the old scale); one clean shape is lifted out into its own jar; a life-satisfaction line beside it stays flat; the paper title is written; push on the flat line', sfx: 'pen; a glass clink; a flat tone' }, (S, L) => {
  const [x, y] = blk(3, 1);
  tag(L, x + 200, y + 100, '2008', 72, S.at('thousand') - 0.4, { tint: L.YEL });
  const jar = L.rrect(x + 120, y + 260, 300, 380, 40); L.FILL(jar, S.at('questionnaire') - 0.5); L.INK_(jar, { closed: true, w: 3, amp: 0.4 }, S.at('questionnaire') - 0.5, 0.14);
  for (let i = 0; i < 8; i++) { const cx = x + 180 + (i % 3) * 90, cy = y + 340 + Math.floor(i / 3) * 100; if (i % 2) star(L, cx, cy, 26, S.at('mixed') - 0.3 + i * 0.05); else dot(L, cx, cy, 20, S.at('mixed') - 0.3 + i * 0.05); }
  L.TXT('mixed together', x + 270, y + 700, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('together') - 0.2, 0.4);
  const j2 = L.rrect(x + 560, y + 360, 220, 280, 30); L.FILL(j2, S.at('cleaner') - 0.4); L.INK_(j2, { closed: true, w: 3, amp: 0.4 }, S.at('cleaner') - 0.4, 0.12); star(L, x + 670, y + 500, 50, S.at('drive') - 0.2);
  L.TXT('drive for the best', x + 670, y + 700, 36, { f: 'KB', align: 'center' }, S.at('best') - 0.2, 0.3);
  L.INK_(L.line(x + 900, y + 640, x + 1450, y + 640), { w: 3, amp: 0.3 }, S.at('linked') - 0.4, 0.1); L.INK_(L.line(x + 900, y + 640, x + 900, y + 300), { w: 3, amp: 0.3 }, S.at('linked') - 0.4, 0.1);
  L.MST(L.line(x + 920, y + 470, x + 1430, y + 466), { w: 10, col: L.YELD }, S.at('satisfaction') - 0.3, 0.4);
  L.TXT('life satisfaction: no link', x + 1170, y + 420, 38, { f: 'KB', align: 'center' }, S.at('all') - 0.3, 0.4);
  card(L, x + 900, y + 700, 560, 140, S.at('title') - 0.4, { lines: [['"Are maximizers really unhappy?"', 34]] });
});
def(LONG, 'c3b', blk(3, 2), { purpose: '2016: Cheek & Schwartz: maximizing = a GOAL (wanting the best option) + a STRATEGY (searching through alternatives)', shot: 'pan right; year tag and two heads; one word MAXIMIZING splits into two boxes: GOAL with a target, STRATEGY with a magnifier over a row of cards; push on the split', sfx: 'pen; a crisp snap on "two things"' }, (S, L) => {
  const [x, y] = blk(3, 2);
  tag(L, x + 200, y + 100, '2016', 72, S.at('sixteen') - 0.4, { tint: L.YEL });
  L.head(x + 520, y + 110, 48, S.at('schwartz') - 0.3, { kind: 'think', look: [1, 0], hair: 'tuft', k: 0.4 }); L.head(x + 660, y + 110, 48, S.at('cheek') - 0.3, { kind: 'neutral', look: [-1, 0], hair: 'curly', k: 0.4 });
  L.TXT('Nathan Cheek + Barry Schwartz', x + 1080, y + 125, 38, { f: 'KB', align: 'center' }, S.at('cheek') - 0.1, 0.4);
  L.TXT('MAXIMIZING', x + 800, y + 290, 76, { f: 'KB', align: 'center' }, S.at('maximizing') - 0.3, 0.4);
  L.inkArrow([[x + 700, y + 320], [x + 420, y + 430]], { w: 4, head: 18 }, S.at('two') - 0.2, 0.15); L.inkArrow([[x + 900, y + 320], [x + 1180, y + 430]], { w: 4, head: 18 }, S.at('two'), 0.15);
  L.box(x + 140, y + 450, 560, 400, S.at('goal') - 0.4, 0.3, { r: 24 }); L.TXT('GOAL', x + 420, y + 520, 56, { f: 'KB', align: 'center' }, S.at('goal') - 0.2, 0.3);
  target(L, x + 420, y + 670, 100, S.at('wanting') - 0.3); L.TXT('want the best', x + 420, y + 820, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('option') - 0.2, 0.3);
  L.box(x + 900, y + 450, 560, 400, S.at('strategy') - 0.4, 0.3, { r: 24 }); L.TXT('STRATEGY', x + 1180, y + 520, 56, { f: 'KB', align: 'center' }, S.at('strategy') - 0.2, 0.3);
  for (let i = 0; i < 4; i++) L.box(x + 960 + i * 115, y + 600, 90, 110, S.at('searching') - 0.3 + i * 0.08, 0.1, { r: 8 });
  magnifier(L, x + 1150, y + 650, 40, S.at('alternatives') - 0.3); L.TXT('search the alternatives', x + 1180, y + 820, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('alternatives') - 0.1, 0.3);
});
def(LONG, 'c3c', blk(3, 3), { purpose: 'the turn: high standards alone usually weren\'t the problem; wanting something good often harmless or even helpful', shot: 'pan right; the GOAL box again, a big yellow tick lands on it; "harmless... or even helpful" written; a calm character with a high bar (high-jump bar) and a smile; push on the tick', sfx: 'a bright tick on "weren\'t the problem"' }, (S, L) => {
  const [x, y] = blk(3, 3);
  tag(L, x + 800, y + 90, 'the turn', 50, S.t0, { tint: L.YEL });
  L.box(x + 140, y + 220, 600, 440, S.at('standards') - 0.5, 0.3, { r: 24 }); L.TXT('HIGH STANDARDS', x + 440, y + 300, 52, { f: 'KB', align: 'center' }, S.at('standards') - 0.3, 0.4);
  target(L, x + 440, y + 480, 110, S.at('own') - 0.4);
  L.MST([[x + 300, y + 560], [x + 420, y + 650], [x + 640, y + 360]], { w: 18, col: L.YELD }, S.at('problem') - 0.2, 0.25);
  const P = L.person(x + 1100, y + 840, 1.5, S.at('wanting') - 0.6, { pose: 'arms_up', kind: 'smile', look: [0, -0.8], hair: 'bun', k: 0.4 });
  L.INK_(L.line(x + 900, y + 280, x + 1300, y + 280), { w: 6, amp: 0.2, passes: 1 }, S.at('caring') - 0.3, 0.1); L.INK_(L.line(x + 900, y + 280, x + 900, y + 840), { w: 3, amp: 0.2, passes: 1 }, S.at('caring') - 0.3, 0.08); L.INK_(L.line(x + 1300, y + 280, x + 1300, y + 840), { w: 3, amp: 0.2, passes: 1 }, S.at('caring') - 0.2, 0.08);
  L.TXT('harmless...', x + 440, y + 760, 50, { f: 'KB', align: 'center' }, S.at('harmless') - 0.2, 0.3);
  L.TXT('or even helpful', x + 440, y + 850, 50, { f: 'KB', align: 'center' }, S.at('helpful') - 0.3, 0.4); L.swash(x + 270, y + 870, x + 610, S.at('helpful') + 0.2);
});
def(LONG, 'c3d', blk(3, 4), { purpose: 'the parts linked to feeling worse: the searching and the struggle to decide; endless checking, back and forth, hard to commit; example: the cereal aisle, two boxes in hand, reaching for a third', shot: 'pan right; three labelled marks (a spiral, two swapping arrows, a stuck pin); then the cereal aisle: a shelf of boxes, "you" with a box in each hand reaching for a third; push on the reaching hand', sfx: 'pen; a small spiral squeak; a shelf tap on "third"' }, (S, L) => {
  const [x, y] = blk(3, 4);
  tag(L, x + 300, y + 90, 'linked to feeling worse', 42, S.at('linked') - 0.4, { tint: 'rgba(150,150,150,0.2)' });
  spiral(L, x + 180, y + 280, 80, S.at('checking') - 0.6, 0.6); L.TXT('one more option', x + 180, y + 400, 32, { f: 'PH', align: 'center', col: L.INK2 }, S.at('option') - 0.3, 0.3);
  loopArrows(L, x + 430, y + 280, 70, S.at('back') - 0.4); L.TXT('back and forth', x + 430, y + 400, 32, { f: 'PH', align: 'center', col: L.INK2 }, S.at('forth') - 0.2, 0.3);
  L.INK_(L.line(x + 680, y + 220, x + 680, y + 330), { w: 4, amp: 0.1, passes: 1 }, S.at('commit') - 0.5, 0.05); L.TXT('?', x + 680, y + 220, 60, { f: 'KB', align: 'center' }, S.at('commit') - 0.3, 0.2); L.TXT('hard to commit', x + 680, y + 400, 32, { f: 'PH', align: 'center', col: L.INK2 }, S.at('commit') - 0.1, 0.3);
  shelf(L, x + 860, y + 400, 620, S.at('imagine') - 0.5); for (let i = 0; i < 6; i++) cereal(L, x + 920 + i * 100, y + 398, 0.9, S.at('aisle') - 0.4 + i * 0.05, { col: i % 2 ? L.GRY2 : L.GRY });
  L.TXT('example', x + 1170, y + 200, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('imagine') - 0.2, 0.3);
  const P = L.person(x + 1100, y + 900, 1.3, S.at('ten') - 0.6, { pose: 'hold', you: true, kind: 'worry', look: [1, -0.6], hair: 'tuft', k: 0.4, reach: [x + 1040, y + 700], reach2: [x + 1300, y + 560] });
  cereal(L, x + 1030, y + 760, 0.6, S.at('holding') - 0.3); cereal(L, x + 1165, y + 760, 0.6, S.at('boxes') - 0.3, { col: L.YEL });
  L.TXT('#3?', x + 1360, y + 520, 44, { f: 'KB', align: 'center' }, S.at('third') - 0.2, 0.2);
});
def(LONG, 'c3e', blk(3, 5), { purpose: 'researchers still argue about measurement → hold loosely; the useful direction: not the bar you set, the endless search and never being done', shot: 'pan right; a dashed "still debated" note; then a high bar on the left (fine) and a walker on a treadmill on the right that never arrives; "it\'s the search, not the bar"; push on the treadmill', sfx: 'pen; a steady treadmill tick' }, (S, L) => {
  const [x, y] = blk(3, 5);
  L.box(x + 520, y + 60, 560, 110, S.at('argue') - 0.4, 0.2, { r: 16, dash: [10, 8] }); L.TXT('still debated: hold loosely', x + 800, y + 132, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('loosely') - 0.3, 0.4);
  L.INK_(L.line(x + 140, y + 360, x + 520, y + 360), { w: 6, amp: 0.2, passes: 1 }, S.at('bar') - 0.4, 0.1); L.INK_(L.line(x + 140, y + 360, x + 140, y + 800), { w: 3, amp: 0.2, passes: 1 }, S.at('bar') - 0.3, 0.06); L.INK_(L.line(x + 520, y + 360, x + 520, y + 800), { w: 3, amp: 0.2, passes: 1 }, S.at('bar') - 0.3, 0.06);
  L.TXT('the bar you set', x + 330, y + 300, 40, { f: 'KB', align: 'center' }, S.at('set') - 0.2, 0.3); L.check(x + 330, y + 460, 2.4, S.at('down') - 0.2);
  treadmill(L, x + 800, y + 800, 600, S.at('endless') - 0.6);
  const W = L.person(x + 1060, y + 776, 1.4, S.at('search') - 0.4, { pose: 'walk', you: true, kind: 'worry', look: [1, 0], hair: 'tuft', k: 0.4 });
  L.motion(x + 940, y + 640, 60, 3, S.at('search'));
  L.TXT('never done', x + 1100, y + 360, 56, { f: 'KB', align: 'center' }, S.at('done') - 0.3, 0.3); L.swash(x + 960, y + 385, x + 1240, S.at('done') + 0.1);
});
def(LONG, 'c3f', blk(3, 6, 1300, 800), { purpose: 'bridge: one study shows how being done changes how you feel about a choice already made', shot: 'pan right; a closed door with a tag DONE and a small heart starting to glow; hold', sfx: 'a soft door click; a warm pluck' }, (S, L) => {
  const [x, y] = blk(3, 6, 1300, 800);
  L.door(x + 520, y + 680, 260, 480, S.at('study') - 0.5, { open: 0 });
  tag(L, x + 650, y + 130, 'being done', 54, S.at('done') - 0.4, { tint: L.YEL });
  heart(L, x + 650, y + 420, S.at('feel') - 0.2);
  L.TXT('...even after you choose', x + 650, y + 760, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('already') - 0.3, 0.4);
});

// ===== chapter 4: the door you leave open =====
chapter(LONG, 'ch4', 4, 4, 'THE DOOR YOU LEAVE OPEN');
def(LONG, 'c4a', blk(4, 1), { purpose: '2002: Gilbert & Ebert; students in a photography class print their two favourite photos, give one up, keep the other', shot: 'pan right; year tag and two heads; a camera; two printed photos appear side by side; one slides away out of the hand; push on the photo that stays', sfx: 'pen; a camera shutter click; a soft slide' }, (S, L) => {
  const [x, y] = blk(4, 1);
  tag(L, x + 200, y + 100, '2002', 72, S.at('thousand') - 0.4, { tint: L.YEL });
  L.head(x + 160, y + 300, 50, S.at('daniel') - 0.4, { kind: 'think', look: [1, 0], hair: 'tuft', k: 0.4 }); L.head(x + 300, y + 300, 50, S.at('jane') - 0.4, { kind: 'neutral', look: [-1, 0], hair: 'long', k: 0.4 });
  L.TXT('Gilbert + Ebert', x + 230, y + 410, 38, { f: 'KB', align: 'center' }, S.at('ebert') - 0.2, 0.4);
  camera(L, x + 230, y + 620, 1.3, S.at('photography') - 0.4);
  photo(L, x + 640, y + 260, 300, 220, 'good', S.at('two') - 0.4); photo(L, x + 1000, y + 260, 300, 220, 'neutral', S.at('favorite') - 0.3);
  L.TXT('favorite #1', x + 790, y + 540, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('favorite') - 0.1, 0.3); L.TXT('favorite #2', x + 1150, y + 540, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('photos') - 0.1, 0.3);
  L.inkArrow([[x + 1150, y + 600], [x + 1400, y + 760]], { w: 4, head: 18 }, S.at('give') - 0.2, 0.2); L.TXT('give one up', x + 1300, y + 840, 40, { f: 'KB', align: 'center' }, S.at('up') - 0.2, 0.3);
  L.TXT('keep one', x + 790, y + 720, 44, { f: 'KB', align: 'center' }, S.at('keep') - 0.2, 0.3); L.loop(x + 790, y + 370, 190, 150, S.at('keep'), 0.3);
});
def(LONG, 'c4b', blk(4, 2), { purpose: 'two conditions: choice final vs can swap within a few days', shot: 'pan right; left: a student with the kept photo and a FINAL stamp; right: another student with swap arrows and a calendar "a few days"; push on the swap arrows', sfx: 'a stamp thump on "final"; a little loop pluck on "swap"' }, (S, L) => {
  const [x, y] = blk(4, 2);
  const A = L.person(x + 380, y + 840, 1.5, S.at('some') - 0.5, { pose: 'hold', kind: 'neutral', look: [0, -0.4], hair: 'bun', k: 0.4 }); photo(L, A.hand[1][0] - 60, A.hand[1][1] - 30, 120, 90, 'good', S.at('told') - 0.3);
  stamp(L, x + 380, y + 230, 'FINAL', 70, S.at('final') - 0.2);
  L.INK_(L.line(x + 800, y + 120, x + 800, y + 860), { w: 2, amp: 0.4, passes: 1, dash: [10, 10] }, S.at('others') - 0.3, 0.2);
  const B2 = L.person(x + 1200, y + 840, 1.5, S.at('others') - 0.3, { pose: 'hold', kind: 'think', look: [0.3, -0.5], hair: 'curly', k: 0.4 }); photo(L, B2.hand[1][0] - 60, B2.hand[1][1] - 30, 120, 90, 'good', S.at('swap') - 0.5);
  loopArrows(L, x + 1200, y + 260, 110, S.at('swap') - 0.2); L.TXT('can swap', x + 1200, y + 140, 50, { f: 'KB', align: 'center' }, S.at('swap') - 0.1, 0.3);
  L.TXT('within a few days', x + 1200, y + 400, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('days') - 0.2, 0.3);
});
def(LONG, 'c4c', blk(4, 3), { purpose: 'result: the students who could swap liked their photo less; the open door stopped them settling', shot: 'pan right; two liking thermometers fill on cue: FINAL higher, CAN SWAP lower; an open door drawn beside the low one; push on the gap', sfx: 'two rising plucks, the second one stops short' }, (S, L) => {
  const [x, y] = blk(4, 3);
  L.TXT('how much they liked their photo', x + 800, y + 90, 46, { f: 'KB', align: 'center' }, S.at('liked') - 0.4, 0.5);
  thermo(L, x + 500, y + 720, 480, 0.82, S.at('final') - 0.6, { label: 'final' });
  thermo(L, x + 900, y + 720, 480, 0.48, S.at('swap') - 0.4, { label: 'could swap' });
  L.door(x + 1180, y + 760, 170, 320, S.at('door') - 0.4, { open: 0.55 }); L.TXT('door open', x + 1265, y + 400, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('open') - 0.2, 0.3);
  L.TXT('less', x + 1030, y + 520, 50, { f: 'KB', align: 'center' }, S.at('less') - 0.2, 0.2);
});
def(LONG, 'c4d', blk(4, 4), { purpose: 'the strange part: asked in advance, most people wanted the changeable option: the one that made them less happy, because it felt safer', shot: 'pan right; a poll card "which would you prefer?"; most little heads walk to CAN CHANGE; a safety-net doodle under it and a small sad face; push on the crowd', sfx: 'pen; quick little footsteps; a low pluck on "less happy"' }, (S, L) => {
  const [x, y] = blk(4, 4);
  card(L, x + 400, y + 60, 800, 150, S.at('asked') - 0.5, { lines: [['which would you prefer?', 50]] });
  L.box(x + 140, y + 300, 420, 120, S.at('prefer') - 0.3, 0.2, { r: 16 }); L.TXT('FINAL', x + 350, y + 380, 50, { f: 'KB', align: 'center' }, S.at('prefer') - 0.2, 0.3);
  L.box(x + 1000, y + 300, 460, 120, S.at('prefer') - 0.2, 0.2, { r: 16, tint: L.YEL }); L.TXT('CAN CHANGE', x + 1230, y + 380, 50, { f: 'KB', align: 'center' }, S.at('change') - 0.2, 0.3);
  crowd(L, x + 280, y + 500, 3, 3, 70, S.at('most') - 0.3, 0.05); crowd(L, x + 1050, y + 500, 15, 5, 70, S.at('most') - 0.2, 0.03);
  L.TXT('most people', x + 1230, y + 760, 40, { f: 'KB', align: 'center' }, S.at('wanted') - 0.2, 0.3);
  L.head(x + 780, y + 600, 60, S.at('less') - 0.4, { kind: 'sad', look: [1, 0], hair: 'tuft', k: 0.4 });
  L.TXT('felt safer... made them less happy', x + 800, y + 860, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('safer') - 0.3, 0.5);
});
def(LONG, 'c4e', blk(4, 5), { purpose: 'explanation: once a choice is final, the mind makes peace with it (notices the good); with the door open, that doesn\'t start; Gilbert: a psychological immune system that works best when nothing is left to undo', shot: 'pan right; left: closed door, a character with the photo, little yellow sparks of "good things" appear around it; right: open door, a stalled gear with a pause sign; a shield labelled "psychological immune system"; push on the shield', sfx: 'a door click; soft sparkles; a gear that clicks once and stops' }, (S, L) => {
  const [x, y] = blk(4, 5);
  L.door(x + 120, y + 760, 170, 320, S.at('final') - 0.5, { open: 0 });
  const P = L.person(x + 450, y + 840, 1.4, S.at('mind') - 0.4, { pose: 'hold', kind: 'neutral', look: [0, -0.5], hair: 'bun', k: 0.4 }); photo(L, P.hand[1][0] - 55, P.hand[1][1] - 30, 110, 86, 'good', S.at('peace') - 0.4);
  L.react(P, S.at('noticing') - 0.2, { kind: 'smile', look: [0, -0.5] }); L.sparks(x + 450, y + 560, 110, 160, [-2.6, -2, -1.57, -1.1, -0.5], S.at('good') - 0.2, 0.2);
  L.door(x + 860, y + 760, 170, 320, S.at('open') - 0.5, { open: 0.6 }); gear(L, x + 1180, y + 600, 80, S.at('process') - 0.4);
  L.INK_(L.line(x + 1160, y + 570, x + 1160, y + 630), { w: 8, amp: 0.1, passes: 1 }, S.at('start') - 0.2, 0.04); L.INK_(L.line(x + 1200, y + 570, x + 1200, y + 630), { w: 8, amp: 0.1, passes: 1 }, S.at('start') - 0.15, 0.04);
  const sh = L.bez([x + 1000, y + 120], [x + 1000, y + 300], [x + 1150, y + 360], [x + 1150, y + 360]).concat(L.bez([x + 1150, y + 360], [x + 1150, y + 360], [x + 1300, y + 300], [x + 1300, y + 120]));
  L.FILL(sh, S.at('immune') - 0.4); L.MRK([sh], { col: L.YEL, w: 14 }, S.at('immune') - 0.3, 0.1); L.INK_(sh, { closed: true, w: 3, amp: 0.3 }, S.at('immune') - 0.4, 0.14);
  L.TXT('psychological immune system', x + 1150, y + 430, 34, { f: 'KB', align: 'center' }, S.at('system') - 0.3, 0.4);
  L.TXT('nothing left to undo', x + 1150, y + 860, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('undo') - 0.3, 0.4);
});
def(LONG, 'c4f', blk(4, 6), { purpose: 'a maximizer keeps the door open in their head: still checking reviews, still wondering about the other sweater; the search never ends, so settling never begins', shot: 'pan right; "you" wearing the striped sweater on the couch, phone in hand with review stars; a thought bubble with the other sweater; a door ajar in the background; push on the thought bubble', sfx: 'phone taps; a soft hollow note' }, (S, L) => {
  const [x, y] = blk(4, 6);
  L.door(x + 1260, y + 760, 190, 360, S.at('door') - 0.5, { open: 0.55 });
  chair(L, x + 470, y + 880, 1.6, S.at('picture') - 0.6);
  const P = L.person(x + 520, y + 880, 1.6, S.at('maximizer') - 0.4, { pose: 'sit', you: true, kind: 'think', look: [0, -0.6], hair: 'tuft', k: 0.4 });
  bag(L, x + 300, y + 880, 1.0, S.at('choose') - 0.4); sweater(L, x + 300, y + 700, 0.4, S.at('choose') - 0.2, { col: L.GRY2, stripe: L.YEL });
  handPhone(L, P, S.at('reviews') - 0.4, 1.4); [0, 1, 2, 3, 4].forEach(i => star(L, x + 640 + i * 40, y + 420, 16, S.at('checking') - 0.2 + i * 0.05));
  L.TXT('reading reviews', x + 720, y + 360, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('reviews') - 0.1, 0.3);
  L.bubble(x + 160, y + 80, 420, 240, S.at('wondering') - 0.5, { thought: true, tail: [P.head[0] - 20, P.head[1] - 50], tint: 'rgba(150,150,150,0.14)' }); sweater(L, x + 370, y + 200, 0.5, S.at('other') - 0.3, { col: L.GRY2, stripe: L.YEL });
  L.TXT('search: never ends', x + 1100, y + 160, 44, { f: 'KB', align: 'center' }, S.at('ends') - 0.3, 0.4); L.TXT('settling: never begins', x + 1100, y + 260, 44, { f: 'KB', align: 'center' }, S.at('begins') - 0.3, 0.4);
});
def(LONG, 'c4g', blk(4, 7, 1300, 800), { purpose: 'bridge: endless search + open door → what can you do?', shot: 'pan right; a small toolkit opens beside a half-open door; hold', sfx: 'a latch click' }, (S, L) => {
  const [x, y] = blk(4, 7, 1300, 800);
  L.door(x + 300, y + 680, 200, 400, S.t0, { open: 0.5 });
  const tb = L.rrect(x + 700, y + 460, 340, 180, 14); L.FILL(tb, S.at('do') - 0.6); L.MRK([tb], { col: L.YEL, w: 14 }, S.at('do') - 0.5, 0.08); L.INK_(tb, { closed: true, w: 3, amp: 0.3 }, S.at('do') - 0.6, 0.14);
  L.INK_(L.quad([x + 800, y + 460], [x + 870, y + 380], [x + 940, y + 460]), { w: 4, amp: 0.2, passes: 1 }, S.at('do') - 0.4, 0.08);
  L.TXT('what can you do?', x + 650, y + 200, 64, { f: 'KB', align: 'center' }, S.at('actually') - 0.3, 0.5);
});

// ===== chapter 5: what you can try =====
chapter(LONG, 'ch5', 5, 5, 'WHAT YOU CAN TRY');
def(LONG, 'c5a', blk(5, 1, 1300, 800), { purpose: 'honest note: ideas, not a cure or a guarantee; if deciding gets in the way of daily life → doctor or licensed therapist', shot: 'pan right; a notepad with four blank numbered lines; "not a cure · not a guarantee"; two chairs facing each other; slow push', sfx: 'pen; a gentle chord' }, (S, L) => {
  const [x, y] = blk(5, 1, 1300, 800);
  notepad(L, x + 80, y + 100, 640, 460, S.t0, ['', '', '', ''], { lh: 90 });
  L.TXT('not a cure · not a guarantee', x + 650, y + 660, 46, { f: 'KB', align: 'center' }, S.at('cure') - 0.3, 0.6);
  chair(L, x + 880, y + 520, 1.3, S.at('doctor') - 0.6); chair(L, x + 1160, y + 520, 1.3, S.at('doctor') - 0.5, -1);
  L.TXT('doctor or licensed therapist', x + 1020, y + 180, 34, { f: 'PH', align: 'center', col: L.INK2 }, S.at('therapist') - 0.4, 0.5);
});
def(LONG, 'c5b', blk(5, 2), { purpose: 'idea 1: decide what good enough means first: 2–3 must-haves (warm, under $100, a colour you\'ll wear); first option that ticks all three wins (Simon\'s satisficing as a rule)', shot: 'pan right; numDot 1 and a checklist written; a rail of jackets; the walker checks each, the third ticks all three and gets a star; push on the star', sfx: 'pen; three ticks; a bright pluck on "wins"' }, (S, L) => {
  const [x, y] = blk(5, 2);
  numDot(L, x + 110, y + 110, 1, S.t0 + 0.1, 46); L.TXT('decide "good enough" first', x + 560, y + 130, 52, { f: 'KB', align: 'center' }, S.at('decide') - 0.3, 0.5);
  notepad(L, x + 100, y + 220, 520, 360, S.at('write') - 0.5, ['warm', 'under $100', "a color I'll wear"], { size: 42, lh: 90, it: [S.at('warm') - 0.2, S.at('hundred') - 0.3, S.at('color') - 0.3] });
  L.INK_(L.line(x + 720, y + 300, x + 1500, y + 300), { w: 4, amp: 0.2, passes: 1 }, S.at('first') - 0.8, 0.12);
  for (let i = 0; i < 4; i++) { const jx = x + 820 + i * 190; L.INK_(L.quad([jx, y + 300], [jx + 10, y + 320], [jx, y + 336]), { w: 2.4, amp: 0.1, passes: 1 }, S.at('first') - 0.7 + i * 0.06, 0.03); jacket(L, jx, y + 440, 0.7, S.at('first') - 0.6 + i * 0.06, { col: i === 2 ? L.YEL : L.GRY2 }); }
  for (let i = 0; i < 3; i++) for (let q = 0; q < 3; q++) { const ok = i === 2 || q < i + 1; const t = S.at('ticks') - 0.4 + i * 0.25 + q * 0.06; if (ok) L.check(x + 790 + i * 190 + q * 30, y + 580, 1.2, t); else L.cross(x + 790 + i * 190 + q * 30, y + 580, 0.8, t); }
  star(L, x + 1200, y + 680, 46, S.at('wins') - 0.2); L.TXT('wins', x + 1200, y + 790, 50, { f: 'KB', align: 'center' }, S.at('wins'), 0.2);
  L.TXT("= Simon's satisficing, as a rule", x + 560, y + 760, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('rule') - 0.4, 0.5);
});
def(LONG, 'c5c', blk(5, 3), { purpose: 'idea 2: limit the search: three options or twenty minutes, then choose; Schwartz suggests rules like this (advice, not a tested cure); it targets the endless checking', shot: 'pan right; numDot 2; three option cards behind a fence line, more greyed beyond; a 20-minute timer; a small book "Schwartz, on choice" with a note "advice, not a tested cure"; push on the fence', sfx: 'pen; a timer ding on "choose"' }, (S, L) => {
  const [x, y] = blk(5, 3);
  numDot(L, x + 110, y + 110, 2, S.t0 + 0.1, 46); L.TXT('put a limit on the search', x + 560, y + 130, 52, { f: 'KB', align: 'center' }, S.at('limit') - 0.3, 0.5);
  for (let i = 0; i < 3; i++) L.box(x + 140 + i * 160, y + 280, 120, 150, S.at('three') - 0.4 + i * 0.1, 0.12, { r: 10, tint: L.YEL });
  for (let i = 0; i < 4; i++) L.box(x + 660 + i * 130, y + 290, 100, 130, S.at('three') + 0.1 + i * 0.05, 0.1, { r: 10, dash: [6, 6] });
  L.MST(L.line(x + 620, y + 240, x + 620, y + 480), { w: 12, col: L.INKM(0.85) }, S.at('options') - 0.2, 0.1); L.TXT('3 options', x + 360, y + 520, 44, { f: 'KB', align: 'center' }, S.at('options') - 0.1, 0.3);
  L.clock(x + 1350, y + 360, 90, S.at('twenty') - 0.4); L.TXT('20 min', x + 1350, y + 520, 44, { f: 'KB', align: 'center' }, S.at('minutes') - 0.2, 0.3);
  book(L, x + 300, y + 720, 0.9, S.at('book') - 0.4); L.TXT('Barry Schwartz\'s suggestion', x + 720, y + 700, 38, { f: 'KB', align: 'center' }, S.at('suggests') - 0.3, 0.4);
  L.TXT('advice, not a tested cure', x + 720, y + 780, 38, { f: 'PH', align: 'center', col: L.INK2 }, S.at('advice') - 0.2, 0.4);
  tag(L, x + 1280, y + 760, 'stops the endless checking', 34, S.at('checking') - 0.4, { tint: L.YEL });
});
def(LONG, 'c5d', blk(5, 4), { purpose: 'idea 3: close the door: make small choices final on purpose; stop reading reviews; callback to the photography students: a choice you can\'t take back is often liked more', shot: 'pan right; numDot 3; "you" push a door shut on a pile of review cards; the FINAL photo with a heart (callback); push on the heart', sfx: 'a firm door click on "close"; a warm pluck on "liking"' }, (S, L) => {
  const [x, y] = blk(5, 4);
  numDot(L, x + 110, y + 110, 3, S.t0 + 0.1, 46); L.TXT('close the door', x + 500, y + 130, 56, { f: 'KB', align: 'center' }, S.at('close') - 0.3, 0.4);
  for (let i = 0; i < 5; i++) { const rx = x + 120 + (i % 3) * 90, ry = y + 520 + Math.floor(i / 3) * 90; L.box(rx, ry, 120, 70, S.at('reviews') - 0.6 + i * 0.05, 0.08, { r: 8 }); for (let q = 0; q < 3; q++) star(L, rx + 30 + q * 30, ry + 35, 10, S.at('reviews') - 0.5 + i * 0.05); }
  L.door(x + 460, y + 820, 200, 400, S.at('final') - 0.5, { open: 0 });
  const P = L.person(x + 820, y + 820, 1.5, S.at('small') - 0.4, { pose: 'point', dir: -1, you: true, kind: 'proud', look: [-1, 0], hair: 'tuft', k: 0.4, reach: [x + 670, y + 600] });
  stamp(L, x + 560, y + 300, 'FINAL', 54, S.at('purpose') - 0.2);
  photo(L, x + 1080, y + 260, 300, 220, 'good', S.at('remember') - 0.4); heart(L, x + 1230, y + 600, S.at('liking') - 0.3, 9);
  L.TXT('the photography students', x + 1230, y + 540, 32, { f: 'PH', align: 'center', col: L.INK2 }, S.at('photography') - 0.2, 0.4);
  L.TXT("can't take back = liked more", x + 1230, y + 760, 40, { f: 'KB', align: 'center' }, S.at('back') - 0.2, 0.5);
});
def(LONG, 'c5e', blk(5, 5), { purpose: 'idea 4: save maximizing for what matters (job, home, a big purchase); let coffee, sweater and tonight\'s movie be good enough', shot: 'pan right; numDot 4; left: house, briefcase-letter and car under a magnifier; right: a coffee cup, the sweater and a TV with GOOD ENOUGH stamped across; push on the stamp', sfx: 'pen; a magnifier squeak; a stamp thump on "good enough"' }, (S, L) => {
  const [x, y] = blk(5, 5);
  numDot(L, x + 110, y + 110, 4, S.t0 + 0.1, 46); L.TXT('save it for what matters', x + 560, y + 130, 52, { f: 'KB', align: 'center' }, S.at('save') - 0.3, 0.5);
  offer(L, x + 140, y + 300, 180, 200, '', S.at('job') - 0.3); house(L, x + 470, y + 500, 1.6, S.at('home') - 0.3); gift(L, x + 660, y + 430, 1.2, S.at('purchase') - 0.3);
  magnifier(L, x + 420, y + 640, 60, S.at('standards') - 0.3, { ang: -0.6 }); L.TXT('the big ones', x + 400, y + 820, 44, { f: 'KB', align: 'center' }, S.at('shape') - 0.3, 0.3);
  L.INK_(L.line(x + 800, y + 240, x + 800, y + 860), { w: 2, amp: 0.4, passes: 1, dash: [10, 10] }, S.at('coffee') - 0.6, 0.15);
  L.cup(x + 940, y + 460, 1.4, S.at('coffee') - 0.3); sweater(L, x + 1170, y + 450, 0.6, S.at('sweater') - 0.3, { col: L.GRY2, stripe: L.YEL }); screen(L, x + 1310, y + 360, 180, 130, S.at('movie') - 0.3);
  stamp(L, x + 1150, y + 680, 'GOOD ENOUGH', 56, S.at('enough') - 0.3);
});

// ===== ending =====
def(LONG, 'end1', blk(0, 1), { purpose: 'payoff: back to the two sweaters from the cold open; the forty minutes were about the search and the open door', shot: 'a long glide back up the page to the opening sweaters, then a slow push on the thought bubble with the other sweater', sfx: 'the clock tick of the opening returns (no transition sound)', noAutoCam: true }, (S, L) => {
  const B = blk(0, 1), [x, y] = B, c = S.fit(B);
  S.cam(S.t0 - 0.2, (x + 800 + blk(5, 5)[0] + 800) / 2, (y + 450 + 5 * GY + 450) / 2, 0.13, 1.1, 'io');
  S.cam(S.t0 + 0.9, c.x, c.y, c.z, 1.2, 'io');
  S.cam(S.at('search') - 0.8, x + 1290, y + 280, c.z * 1.5, Math.max(1, S.end - S.at('search') + 0.8), 'sin');
});
def(LONG, 'end2', blk(0, 5), { purpose: 'the lines to remember: wanting the best is fine; good enough, chosen on purpose and left alone, lets you enjoy it; a pattern you can work with, not a flaw', shot: 'move right; "wanting the best ✓"; "good enough + chosen on purpose + left alone" written; the door closes and "you" smile in the striped sweater; push on the smile', sfx: 'pen; a soft door click; a warm pluck', ease: 'q' }, (S, L) => {
  const [x, y] = blk(0, 5);
  tag(L, x + 330, y + 120, 'wanting the best', 46, S.at('wanting') - 0.4); L.check(x + 580, y + 120, 2.2, S.at('fine') - 0.1);
  [['good enough', 'good'], ['chosen on purpose', 'purpose'], ['then left alone', 'alone']].forEach(([t, w], i) => tag(L, x + 330, y + 290 + i * 130, t, 44, S.at(w) - 0.3, i === 2 ? { tint: L.YEL } : {}));
  L.door(x + 900, y + 780, 200, 400, S.at('alone') - 0.2, { open: 0 });
  const P = L.person(x + 1300, y + 820, 1.7, S.at('enjoy') - 0.6, { pose: 'stand', you: true, kind: 'content', look: [-0.3, -0.2], hair: 'tuft', k: 0.4 });
  sweater(L, x + 1300, y + 600, 0.62, S.at('enjoy') - 0.3, { col: L.GRY2, stripe: L.YEL });
  L.react(P, S.at('enjoy') + 0.2, { kind: 'smile', look: [-0.3, -0.2] });
  L.TXT('a pattern, not a flaw', x + 800, y + 870, 40, { f: 'PH', align: 'center', col: L.INK2 }, S.at('flaw') - 0.3, 0.4);
});
def(LONG, 'end3', blk(0, 6), { purpose: 'one specific comment question + one subscribe line', shot: 'pan right; the question card fills the frame', sfx: 'pen; a kalimba on "subscribe"' }, (S, L) => {
  const [x, y] = blk(0, 6);
  L.bubble(x + 160, y + 120, 1280, 330, S.t0 + 0.2, { tint: 'rgba(255,205,40,0.25)', tail: [x + 400, y + 560] });
  L.TXT("What's the smallest thing you've ever", x + 800, y + 250, 56, { f: 'KB', align: 'center' }, S.at('smallest') - 0.6, 0.9);
  L.TXT('spent way too long choosing?', x + 800, y + 350, 56, { f: 'KB', align: 'center' }, S.at('long') - 0.6, 0.8);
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
def(SHORT, 's1', sblk(0), { purpose: 'hook in the first second (EXP-overthinkingpad-001 CONTROL: study set-up first): one graduate in a cap close on frame 0, pull back to 548 of them', shot: 'opens close on one capped graduate from frame 0, pull back to the whole crowd as "548" is written', sfx: 'a soft pen tap on frame 0; quick taps as the crowd fills', noAutoCam: true }, (S, L) => {
  const B = sblk(0), [x, y] = B, c = S.fit(B);
  S.cam(S.t0, x + 450, y + 470, c.z * 1.9, 0.01); S.cam(S.at('hundred') - 0.4, c.x, c.y, c.z * 1.03, 1.6, 'io');
  const P = L.person(x + 450, y + 640, 1.5, S.t0 - 1.0, { pose: 'hold', you: true, kind: 'think', look: [0, -0.4], hair: 'tuft', k: 0.5 }); gradCap(L, P, S.t0 - 0.5);
  scroll(L, P.hand[1][0], P.hand[1][1] - 10, 0.6, S.t0 - 0.3);
  gradCrowd(L, x + 90, y + 760, 40, 10, 80, S.at('followed') - 0.2, 0.012);
  L.TXT('548 students', x + 450, y + 130, 76, { f: 'KB', align: 'center' }, S.at('forty') - 0.3, 0.4);
  L.TXT('first job hunt', x + 450, y + 230, 56, { f: 'KB', align: 'center' }, S.at('job') - 0.3, 0.4);
});
def(SHORT, 's2', sblk(1), { purpose: 'two kinds: maximizers had to find the best job; satisficers stopped at good enough', shot: 'pan right; top: a maximizer with a magnifier over a wall of job letters; bottom: a satisficer holding one letter with a tick; push down', sfx: 'pen; a magnifier squeak; a tick' }, (S, L) => {
  const [x, y] = sblk(1);
  tag(L, x + 450, y + 80, 'MAXIMIZERS', 54, S.at('maximizers') - 0.3, { tint: L.YEL });
  optionGrid(L, x + 420, y + 200, 5, 3, 100, S.at('best') - 0.6, 0.02);
  const M = L.person(x + 200, y + 520, 1.1, S.at('maximizers') - 0.1, { pose: 'hold', kind: 'worry', look: [1, -0.4], hair: 'tuft', k: 0.4, reach: [x + 280, y + 330] }); magnifier(L, x + 330, y + 300, 36, S.at('find') - 0.3);
  tag(L, x + 450, y + 650, 'SATISFICERS', 54, S.at('satisficers') - 0.3);
  const N = L.person(x + 330, y + 1080, 1.4, S.at('satisficers') - 0.1, { pose: 'hold', kind: 'smile', look: [1, -0.2], hair: 'bun', k: 0.4 });
  offer(L, x + 480, y + 760, 220, 240, '', S.at('stopped') - 0.3); L.check(x + 660, y + 980, 2.2, S.at('enough') - 0.2);
  L.TXT('good enough', x + 590, y + 1060, 42, { f: 'KB', align: 'center' }, S.at('good') - 0.2, 0.3);
});
def(SHORT, 's3', sblk(2), { purpose: 'result 1: maximizers landed ~20% higher starting salaries', shot: 'pan right; two salary bars grow, yellow taller; +20% stamp; push on the stamp', sfx: 'two rising plucks; a stamp thump' }, (S, L) => {
  const [x, y] = sblk(2);
  L.TXT('starting salary', x + 450, y + 110, 64, { f: 'KB', align: 'center' }, S.at('starting') - 0.3, 0.4);
  L.bars(x + 120, y + 900, 660, 600, [{ v: 0.8, label: 'good enough', top: '$37k', t: S.at('end') - 0.3 }, { v: 0.97, label: 'the best', col: L.YEL, top: '$44.5k', t: S.at('maximizers') - 0.2 }], S.at('end') - 0.5, { ls: 38, ts: 52 });
  stamp(L, x + 260, y + 260, '+20%', 70, S.at('twenty') - 0.2);
});
def(SHORT, 's4', sblk(3), { purpose: 'result 2: less satisfied with their jobs; during the search more stressed, anxious, overwhelmed', shot: 'pan right; satisfaction gauge needle drops; a worried maximizer with three feeling tags around them; push on the face', sfx: 'a needle drop; three soft thuds' }, (S, L) => {
  const [x, y] = sblk(3);
  const G0 = gauge(L, x + 450, y + 360, 280, S.at('less') - 0.6, { v: 0.65, lo: 'low', hi: 'high', label: 'satisfied' }); G0.needle(0.25, S.at('satisfied') - 0.1);
  const M = L.person(x + 450, y + 1080, 1.6, S.at('search') - 0.5, { pose: 'hide', kind: 'worry', look: [0, -0.3], hair: 'tuft', k: 0.4 });
  [['stressed', 'stressed', 200, 560], ['anxious', 'anxious', 700, 620], ['overwhelmed', 'overwhelmed', 260, 740]].forEach(([t, w, dx, dy]) => tag(L, x + dx, y + dy, t, 42, S.at(w) - 0.3, { tint: 'rgba(150,150,150,0.2)' }));
});
def(SHORT, 's5', sblk(4), { purpose: 'why: comparing and thinking about jobs not taken; later research: wanting the best isn\'t the problem, the endless searching is', shot: 'pan right; thought bubble with dashed other-job letters; then two lines: "wanting the best ✓" and "endless searching ✗" with a treadmill; push on the treadmill', sfx: 'soft pops; a tick; a cross scratch' }, (S, L) => {
  const [x, y] = sblk(4);
  L.bubble(x + 100, y + 60, 700, 330, S.at('comparing') - 0.5, { thought: true, tint: 'rgba(150,150,150,0.12)', tail: [x + 300, y + 460] });
  offer(L, x + 180, y + 110, 160, 200, '', S.at('jobs') - 0.4, { dash: [8, 8] }); offer(L, x + 380, y + 140, 160, 200, '', S.at('take') - 0.4, { dash: [8, 8] }); L.TXT('?', x + 660, y + 280, 100, { f: 'KB', align: 'center' }, S.at('take') - 0.2, 0.2);
  tag(L, x + 360, y + 560, 'wanting the best', 46, S.at('wanting') - 0.3); L.check(x + 700, y + 560, 2.2, S.at('problem') - 0.2);
  tag(L, x + 360, y + 700, 'endless searching', 46, S.at('endless') - 0.3, { tint: L.YEL }); L.cross(x + 700, y + 700, 2.2, S.at('searching') + 0.1);
  treadmill(L, x + 160, y + 1060, 600, S.at('endless') - 0.2); L.person(x + 420, y + 1036, 1.1, S.at('searching') - 0.3, { pose: 'walk', kind: 'worry', look: [1, 0], hair: 'tuft', k: 0.4 });
});
def(SHORT, 's6', sblk(5), { purpose: 'the practical line: decide what good enough means before you look; when you find it, pick it, stop checking, be done', shot: 'pan right; a checklist with three ticks; then a door swings shut with DONE; push on DONE', sfx: 'three ticks; a door click on "done"' }, (S, L) => {
  const [x, y] = sblk(5);
  notepad(L, x + 140, y + 80, 620, 420, S.at('decide') - 0.5, ['good enough =', 'must-have #1', 'must-have #2'], { size: 42, lh: 100, it: [S.at('good') - 0.3, S.at('means') - 0.2, S.at('look') - 0.2] });
  L.door(x + 330, y + 1000, 240, 420, S.at('pick') - 0.5, { open: 0 });
  const P = L.person(x + 680, y + 1000, 1.4, S.at('find') - 0.4, { pose: 'point', dir: -1, you: true, kind: 'proud', look: [-1, 0], hair: 'tuft', k: 0.4, reach: [x + 570, y + 800] });
  stamp(L, x + 450, y + 620, 'DONE', 80, S.at('done') - 0.2);
});
def(SHORT, 's7', sblk(6), { purpose: 'one comment question', shot: 'pan right; hold on the question bubble', sfx: 'pen; closing kalimba' }, (S, L) => {
  const [x, y] = sblk(6);
  L.head(x + 450, y + 230, 90, S.t0 + 0.05, { you: true, kind: 'grin', look: [0, 0.3], hair: 'tuft', k: 0.5 });
  L.bubble(x + 60, y + 400, 780, 320, S.t0 + 0.2, { tint: 'rgba(255,205,40,0.25)', tail: [x + 450, y + 330] });
  L.TXT('the smallest thing you spent', x + 450, y + 520, 44, { f: 'KB', align: 'center' }, S.at('smallest') - 0.4, 0.5);
  L.TXT('way too long choosing?', x + 450, y + 620, 44, { f: 'KB', align: 'center' }, S.at('long') - 0.4, 0.6);
  sweater(L, x + 450, y + 900, 0.8, S.at('choosing') - 0.2, { col: L.GRY2, stripe: L.YEL });
});

export default { long: { scenes: LONG }, short: { scenes: SHORT } };
