// Thumbnail art for 2026-12-03 (no lettering; headline is live text in Remotion). World 1600x900 (long), 900x1600 (short).
const def = {};
function sweater(L, cx, cy, s, t, o = {}) {
  const P = [[cx - 70 * s, cy - 90 * s], [cx - 28 * s, cy - 100 * s], [cx, cy - 82 * s], [cx + 28 * s, cy - 100 * s], [cx + 70 * s, cy - 90 * s], [cx + 132 * s, cy - 18 * s], [cx + 104 * s, cy + 8 * s], [cx + 70 * s, cy - 28 * s], [cx + 72 * s, cy + 100 * s], [cx - 72 * s, cy + 100 * s], [cx - 70 * s, cy - 28 * s], [cx - 104 * s, cy + 8 * s], [cx - 132 * s, cy - 18 * s]];
  L.FILL(P, t); L.MRK([P], { col: L.GRY2, w: 22 }, t, 0.01); L.dropShadow(P, 10 * s, 12 * s, t, 0.01); L.INK_(P, { closed: true, w: 7, amp: 0.4 }, t, 0.01);
  L.INK_(L.line(cx - 70 * s, cy + 80 * s, cx + 70 * s, cy + 80 * s), { w: 4, amp: 0.2, passes: 1 }, t, 0.01);
  L.MST(L.line(cx - 66 * s, cy + 6 * s, cx + 66 * s, cy + 6 * s), { w: 18 * s, col: L.YELD }, t, 0.01);
}
function magnifier(L, cx, cy, r, t, a = 0.8) {
  const c = L.ell(cx, cy, r, r, 0, L.TAU, 48);
  L.MRK([c], { col: 'rgba(255,205,40,0.28)', w: 22, edge: false }, t, 0.01); L.INK_(c, { closed: true, w: 10, amp: 0.3 }, t, 0.01);
  L.MST(L.line(cx + Math.cos(a) * r * 1.05, cy + Math.sin(a) * r * 1.05, cx + Math.cos(a) * r * 2.1, cy + Math.sin(a) * r * 2.1), { w: 30, col: L.INKM(0.9) }, t, 0.01);
}
function you(L, x, y, s, t, o = {}) {
  const P = L.person(x, y, s, t, { pose: 'hold', reach: o.reach, reach2: o.reach2, you: true, kind: o.kind || 'worry', look: o.look || [0.6, 0.3], hair: 'tuft', k: 0.01, sweat: !!o.sweat });
  const [hx, hy, r] = P.head;
  L.MRK([L.ell(hx, hy, r, r * 1.04, 0, L.TAU, 40)], { col: L.YEL, w: 18 }, t, 0.01);
  L.react(P, t, { kind: o.kind || 'worry', look: o.look || [0.6, 0.3], sweat: !!o.sweat, k: 0.01 });
  return P;
}
function offer(L, x, y, w, h, t, o = {}) {
  const p = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  L.FILL(p, t); L.dropShadow(p, 10, 12, t, 0.01); if (o.tint) L.MRK([p], { col: o.tint, w: 20 }, t, 0.01);
  L.INK_(p, { closed: true, w: o.dash ? 4 : 6, amp: 0.3, dash: o.dash || null, alpha: o.dash ? 0.6 : 1 }, t, 0.01);
  for (let i = 0; i < 4; i++) L.INK_(L.line(x + w * 0.15, y + h * (0.22 + i * 0.16), x + w * (0.85 - (i % 2) * 0.2), y + h * (0.22 + i * 0.16)), { w: 3.4, amp: 0.3, passes: 1, alpha: o.dash ? 0.4 : 0.75 }, t, 0.01);
}
def.long = { t: { block: [0, 0, 1600, 900], noAutoCam: true, draw: (S, L) => {
  S.cam(-1, 800, 450, S.W / 1600, 0.01); const t = -1;
  sweater(L, 1010, 640, 1.55, t); sweater(L, 1380, 640, 1.55, t);
  const P = you(L, 470, 1240, 3.6, t, { sweat: true, look: [1, 0.3], reach2: [840, 712] });
  const [hx, hy, r] = P.head;
  for (let i = 0; i < 3; i++) L.INK_(L.quad([hx - r * 1.3 - i * 18, hy - r * 1.1 + i * 10], [hx - r * 1.5 - i * 18, hy - r * 0.9 + i * 10], [hx - r * 1.3 - i * 18, hy - r * 0.7 + i * 10]), { w: 5, amp: 0.3, passes: 1 }, t, 0.01);
  magnifier(L, 1030, 570, 115, t, 2.5);
} } };
def.short = { t: { block: [0, 0, 900, 1600], noAutoCam: true, draw: (S, L) => {
  S.cam(-1, 450, 800, S.W / 900, 0.01); const t = -1;
  // thought bubble with the offers not taken (dashed)
  const B = L.rrect(120, 380, 660, 320, 60); L.FILL(B, t); L.MRK([B], { col: 'rgba(150,150,150,0.16)', w: 22 }, t, 0.01); L.INK_(B, { closed: true, w: 6, amp: 0.8 }, t, 0.01);
  [[560, 728, 18], [530, 760, 11]].forEach(([cx, cy, rr]) => { const c = L.ell(cx, cy, rr, rr * 0.8, 0, L.TAU, 20); L.FILL(c, t); L.INK_(c, { closed: true, w: 4, amp: 0.2, passes: 1 }, t, 0.01); });
  offer(L, 180, 425, 170, 230, t, { dash: [16, 14] }); offer(L, 365, 425, 170, 230, t, { dash: [16, 14] }); offer(L, 550, 425, 170, 230, t, { dash: [16, 14] });
  const P = you(L, 430, 1400, 3.0, t, { look: [0.5, -0.7], reach2: [600, 1010] });
  const [hx, hy, r] = P.head;
  const top = [[hx - r * 1.35, hy - r * 0.95], [hx, hy - r * 1.4], [hx + r * 1.35, hy - r * 0.95], [hx, hy - r * 0.55]];
  L.FILL(top, t); L.MRK([top], { col: L.INKM(0.9), w: 14, edge: false, op: 'source-over' }, t, 0.01); L.INK_(top, { closed: true, w: 5, amp: 0.2, passes: 1 }, t, 0.01);
  L.INK_([[hx, hy - r * 1.0], [hx + r * 1.15, hy - r * 0.8], [hx + r * 1.15, hy - r * 0.2]], { w: 5, amp: 0.2, passes: 1 }, t, 0.01);
  offer(L, 560, 930, 230, 290, t, { tint: L.YEL });
} } };
export default { long: { scenes: def.long }, short: { scenes: def.short } };
