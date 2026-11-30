// Thumbnail art for 2026-11-30 (no lettering; headline + tag are live text in Remotion). World 1600x900 (long), 900x1600 (short).
const def = {};
function podium(L, cx, y, s, t) {
  const P = [[cx - 110 * s, y - 230 * s], [cx + 110 * s, y - 230 * s], [cx + 80 * s, y], [cx - 80 * s, y]];
  L.FILL(P, t); L.MRK([P], { col: L.GRY2, w: 22, ang: 1.1 }, t, 0.01); L.dropShadow(P, 14, 16, t, 0.01); L.INK_(P, { closed: true, w: 6, amp: 0.5 }, t, 0.01);
  const top = [[cx - 130 * s, y - 250 * s], [cx + 130 * s, y - 250 * s], [cx + 120 * s, y - 228 * s], [cx - 120 * s, y - 228 * s]];
  L.FILL(top, t); L.INK_(top, { closed: true, w: 6, amp: 0.3 }, t, 0.01);
  return y - 250 * s;
}
function heart(L, hx, hy, s, t) {
  const H = L.bez([hx, hy + 14 * s], [hx - 22 * s, hy - 6 * s], [hx - 8 * s, hy - 26 * s], [hx, hy - 12 * s]).concat(L.bez([hx, hy - 12 * s], [hx + 8 * s, hy - 26 * s], [hx + 22 * s, hy - 6 * s], [hx, hy + 14 * s]));
  L.FILL(H, t); L.MRK([H], { col: L.YELD, w: 18, edge: false }, t, 0.01); L.INK_(H, { closed: true, w: 6, amp: 0.2, passes: 1 }, t, 0.01);
  [-2.7, -2.1, -1.0, -0.4].forEach(a => L.MST(L.line(hx + Math.cos(a) * 34 * s, hy + Math.sin(a) * 34 * s, hx + Math.cos(a) * 56 * s, hy + Math.sin(a) * 56 * s), { w: 10, col: L.YELD }, t, 0.01));
}
function sweat(L, hx, hy, r, t) { for (let i = 0; i < 3; i++) { const dx = hx + r * (1.15 + i * 0.22), dy = hy - r * 0.4 + i * r * 0.38; const d = L.bez([dx, dy - 22], [dx - 13, dy], [dx + 13, dy], [dx, dy - 22]).concat(L.ell(dx, dy + 3, 11, 11, 0, Math.PI, 10)); L.FILL(d, t); L.MRK([d], { col: 'rgba(160,200,230,0.5)', w: 8, edge: false }, t, 0.01); L.INK_(d, { closed: true, w: 4, amp: 0.1, passes: 1 }, t, 0.01); } }
function you(L, x, y, s, t, o = {}) {
  const P = L.person(x, y, s, t, { pose: 'hold', reach: o.reach, reach2: o.reach2, you: true, kind: o.kind || 'worry', look: o.look || [0.6, 0], hair: 'tuft', k: 0.01 });
  const [hx, hy, r] = P.head;
  L.MRK([L.ell(hx, hy, r, r * 1.04, 0, L.TAU, 40)], { col: L.YEL, w: 18 }, t, 0.01);
  L.react(P, t, { kind: o.kind || 'worry', look: o.look || [0.6, 0], k: 0.01 });
  return P;
}
def.long = { t: { block: [0, 0, 1600, 900], noAutoCam: true, draw: (S, L) => {
  S.cam(-1, 800, 450, S.W / 1600, 0.01); const t = -1;
  const s = 3.8, x = 560, y = 1120, ps = 1.6, top = y - 250 * ps;
  const P = you(L, x, y, s, t, { look: [1, 0.1], reach: [x - 160, top + 6], reach2: [x + 160, top + 6] });
  podium(L, x, y, ps, t);
  heart(L, x - 6, y - 118 * s, 2.4, t);
  const [hx, hy, r] = P.head; sweat(L, hx, hy, r, t);
  for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) L.INK_(L.ell(x + sd * 160, top - 14, 30 + i * 14, 22 + i * 10, sd < 0 ? Math.PI * 0.7 : -Math.PI * 0.3, sd < 0 ? Math.PI * 1.3 : Math.PI * 0.3, 10), { w: 4, amp: 0.2, passes: 1 }, t, 0.01);
  [[1100, 'long', 'bored'], [1300, 'cap', 'neutral'], [1500, 'bun', 'bored']].forEach(([ax, h, k]) => L.person(ax, 1000, 1.9, t, { pose: 'sit', kind: k, look: [-1, 0], hair: h, k: 0.01, dir: -1 }));
} } };
def.short = { t: { block: [0, 0, 900, 1600], noAutoCam: true, draw: (S, L) => {
  S.cam(-1, 470, 790, S.W / 900 * 1.25, 0.01); const t = -1;
  const s = 3.8, x = 400, y = 1250, ps = 1.6, top = y - 250 * ps;
  const ex = 650, ey = 590, w = 250, h = 160;
  const P = you(L, x, y, s, t, { kind: 'smile', look: [1, -0.6], reach: [x - 160, top + 6], reach2: [ex - 60, ey + h / 2 - 10] });
  podium(L, x, y, ps, t);
  heart(L, x - 6, y - 118 * s, 2.4, t);
  const b = [[ex - w / 2, ey - h / 2], [ex + w / 2, ey - h / 2], [ex + w / 2, ey + h / 2], [ex - w / 2, ey + h / 2]];
  L.FILL(b, t); L.MRK([b], { col: 'rgba(255,205,40,0.45)', w: 22 }, t, 0.01); L.dropShadow(b, 14, 16, t, 0.01); L.INK_(b, { closed: true, w: 6, amp: 0.3 }, t, 0.01); L.INK_([[ex - w / 2, ey - h / 2], [ex, ey + 10], [ex + w / 2, ey - h / 2]], { w: 5, amp: 0.2, passes: 1 }, t, 0.01);
  [-2.6, -1.57, -0.5].forEach(a => L.MST(L.line(ex + Math.cos(a) * 190, ey + Math.sin(a) * 140, ex + Math.cos(a) * 240, ey + Math.sin(a) * 180), { w: 10, col: L.YELD }, t, 0.01));
} } };
export default { long: { scenes: def.long }, short: { scenes: def.short } };
