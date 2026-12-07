// Repackage thumbnail art (2026-12-07 run), no lettering except jar/letter shapes. a = 3S8yp57vQLI (16:9), b = HA1igaHtb-k (9:16),
// c = k5wOPPdYHss (16:9), d = lxUVKqPToNY (9:16). World 1600x900 / 900x1600.
const F = {};
function you(L, x, y, s, t, o = {}) {
  const P = L.person(x, y, s, t, { pose: o.pose || 'stand', reach: o.reach, reach2: o.reach2, you: true, kind: o.kind || 'worry', look: o.look || [0.6, -0.3], hair: 'tuft', k: 0.01, dir: o.dir || 1 });
  const [hx, hy, r] = P.head; L.MRK([L.ell(hx, hy, r, r * 1.04, 0, L.TAU, 40)], { col: L.YEL, w: 18 }, t, 0.01);
  L.react(P, t, { kind: o.kind || 'worry', look: o.look || [0.6, -0.3], k: 0.01 }); return P;
}
function jar(L, cx, by, s, t, o = {}) {
  const b = L.rrect(cx - 28 * s, by - 70 * s, 56 * s, 70 * s, 10 * s), lid = L.rrect(cx - 24 * s, by - 86 * s, 48 * s, 16 * s, 4 * s);
  L.FILL(b, t); L.MRK([b], { col: o.col || 'rgba(190,60,80,0.35)', w: 10 * s, edge: false }, t, 0.01); L.INK_(b, { closed: true, w: 4 * s, amp: 0.2, passes: 1 }, t, 0.01);
  L.FILL(lid, t); L.MRK([lid], { col: L.GRYD, w: 6 * s, edge: false }, t, 0.01); L.INK_(lid, { closed: true, w: 4 * s, amp: 0.1, passes: 1 }, t, 0.01);
}
function table(L, x, y, w, t) { const top = L.rrect(x, y, w, 26, 6); L.FILL(top, t); L.MRK([top], { col: L.GRY2, w: 12 }, t, 0.01); L.INK_(top, { closed: true, w: 6, amp: 0.3 }, t, 0.01); L.INK_(L.line(x + 30, y + 26, x + 30, y + 200), { w: 6, amp: 0.2, passes: 1 }, t, 0.01); L.INK_(L.line(x + w - 30, y + 26, x + w - 30, y + 200), { w: 6, amp: 0.2, passes: 1 }, t, 0.01); }
function bag(L, cx, by, s, t, full) { const b = [[cx - 50 * s, by], [cx - 42 * s, by - 110 * s], [cx + 42 * s, by - 110 * s], [cx + 50 * s, by]]; L.FILL(b, t); L.MRK([b], { col: full ? L.YEL : L.GRY, w: 12, edge: false }, t, 0.01); L.INK_(b, { closed: true, w: 6, amp: 0.3 }, t, 0.01); L.INK_(L.ell(cx, by - 110 * s, 26 * s, 26 * s, Math.PI, L.TAU, 16), { w: 5, amp: 0.2, passes: 1 }, t, 0.01); if (full) { jar(L, cx - 16 * s, by - 100 * s, 0.7 * s, t); jar(L, cx + 18 * s, by - 96 * s, 0.7 * s, t, { col: 'rgba(240,160,40,0.4)' }); } }
function letterCard(L, cx, cy, s, t, o = {}) { const b = L.rrect(cx - 60 * s, cy - 76 * s, 120 * s, 152 * s, 8 * s); L.FILL(b, t); if (o.dash) { L.INK_(b, { closed: true, w: 4, amp: 0.3, passes: 1, dash: [14, 10], alpha: 0.7 }, t, 0.01); } else { L.MRK([b], { col: o.col || L.GRY, w: 10, edge: false }, t, 0.01); L.dropShadow(b, 8, 10, t, 0.01); L.INK_(b, { closed: true, w: 5, amp: 0.3, passes: 1 }, t, 0.01); } for (let i = 0; i < 4; i++) L.INK_(L.line(cx - 40 * s, cy - 40 * s + i * 26 * s, cx + 40 * s - (i === 3 ? 30 * s : 0), cy - 40 * s + i * 26 * s), { w: 3, amp: 0.4, passes: 1, alpha: 0.7 }, t, 0.01); if (o.tick) L.INK_([[cx - 30 * s, cy + 40 * s], [cx - 8 * s, cy + 62 * s], [cx + 36 * s, cy + 14 * s]], { w: 9, amp: 0.3, passes: 1, col: L.YELD }, t, 0.01); }
function magnifier(L, cx, cy, r, t) { const c = L.ell(cx, cy, r, r, 0, L.TAU, 40); L.MRK([c], { col: 'rgba(255,205,40,0.25)', w: 18, edge: false }, t, 0.01); L.INK_(c, { closed: true, w: 9, amp: 0.3 }, t, 0.01); L.INK_(L.line(cx + r * 0.7, cy + r * 0.7, cx + r * 1.6, cy + r * 1.6), { w: 16, amp: 0.1, passes: 1 }, t, 0.01); }
const scene = (W, H, draw) => ({ t: { block: [0, 0, W, H], noAutoCam: true, draw: (S, L) => { S.cam(-1, W / 2, H / 2, S.W / W, 0.01); draw(L, -1); } } });
// a: you holding a door ajar; dashed "other options" crowding behind it
F.a = scene(1600, 900, (L, t) => {
  for (let i = 0; i < 7; i++) letterCard(L, 1180 + (i % 4) * 110, 250 + Math.floor(i / 4) * 200 + (i % 2) * 20, 0.9, t, { dash: true });
  const fr = [[1060, 880], [1060, 300], [1300, 300], [1300, 880]]; L.MRK([fr], { col: 'rgba(255,205,40,0.5)', w: 30, edge: false }, t, 0.01); L.INK_(fr, { w: 8, amp: 0.4 }, t, 0.01);
  const lf = [[1060, 880], [1060, 300], [1160, 330], [1160, 850]]; L.FILL(lf, t); L.MRK([lf], { col: L.GRY, w: 20, ang: 1.1 }, t, 0.01); L.INK_(lf, { closed: true, w: 7, amp: 0.4 }, t, 0.01);
  you(L, 760, 1480, 4.6, t, { look: [1, -0.2], kind: 'worry', reach2: [1060, 620] });
});
// b: you with a magnifier in front of a wall of job letters; one ticked letter ignored at the feet
F.b = scene(900, 1600, (L, t) => {
  for (let i = 0; i < 9; i++) letterCard(L, 300 + (i % 3) * 230, 560 + Math.floor(i / 3) * 170, 0.85, t);
  const P = you(L, 260, 1330, 3.6, t, { look: [0.7, -0.5], kind: 'worry', reach2: [520, 860] });
  magnifier(L, 600, 780, 100, t);
  letterCard(L, 640, 1180, 0.95, t, { col: L.YEL, tick: true });
});
// c: you in front of a tasting table, 24 jars vs 6, a big question mark over the 24
F.c = scene(1600, 900, (L, t) => {
  table(L, 560, 640, 980, t);
  for (let i = 0; i < 24; i++) jar(L, 620 + (i % 8) * 56, 640 - Math.floor(i / 8) * 96, 0.82, t, { col: ['rgba(190,60,80,0.35)', 'rgba(240,160,40,0.4)', 'rgba(120,60,140,0.3)'][i % 3] });
  L.INK_(L.line(1100, 420, 1100, 640), { w: 4, amp: 0.3, passes: 1, dash: [12, 10] }, t, 0.01);
  for (let i = 0; i < 6; i++) jar(L, 1200 + (i % 3) * 90, 640 - Math.floor(i / 3) * 110, 1.1, t, { col: ['rgba(190,60,80,0.35)', 'rgba(240,160,40,0.4)'][i % 2] });
  you(L, 330, 1420, 4.2, t, { look: [1, -0.4], kind: 'worry' });
  L.INK_(L.bez([800, 180], [780, 80], [960, 70], [950, 170]).concat(L.bez([950, 170], [945, 230], [860, 230], [860, 300])), { w: 14, amp: 0.4, passes: 1 }, t, 0.01);
  L.MRK([L.ell(860, 350, 14, 14, 0, L.TAU, 14)], { col: L.INKM(0.9), w: 12, edge: false, op: 'source-over' }, t, 0.01);
});
// d: 24 jars + an empty bag vs 6 jars + a full bag, with a pencil question mark
F.d = scene(900, 1600, (L, t) => {
  table(L, 40, 820, 820, t);
  for (let i = 0; i < 24; i++) jar(L, 80 + (i % 6) * 62, 820 - Math.floor(i / 6) * 90, 0.78, t, { col: ['rgba(190,60,80,0.35)', 'rgba(240,160,40,0.4)', 'rgba(120,60,140,0.3)'][i % 3] });
  for (let i = 0; i < 6; i++) jar(L, 560 + (i % 3) * 100, 820 - Math.floor(i / 3) * 124, 1.2, t, { col: ['rgba(190,60,80,0.35)', 'rgba(240,160,40,0.4)'][i % 2] });
  bag(L, 250, 1240, 1.2, t, false); bag(L, 660, 1240, 1.7, t, true);
  L.INK_(L.bez([380, 1000], [370, 920], [520, 910], [510, 990]).concat(L.bez([510, 990], [505, 1040], [440, 1040], [440, 1100])), { w: 11, amp: 0.4, passes: 1 }, t, 0.01);
  L.MRK([L.ell(440, 1140, 11, 11, 0, L.TAU, 14)], { col: L.INKM(0.9), w: 10, edge: false, op: 'source-over' }, t, 0.01);
});
export default { a: { scenes: F.a }, b: { scenes: F.b }, c: { scenes: F.c }, d: { scenes: F.d } };
