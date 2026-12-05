// Thumbnail art for 2026-12-05 (no lettering; headline is live text in Remotion). World 1600x900 (long), 900x1600 (short).
const def = {};
function you(L, x, y, s, t, o = {}) {
  const P = L.person(x, y, s, t, { pose: o.pose || 'stand', reach: o.reach, reach2: o.reach2, you: true, kind: o.kind || 'worry', look: o.look || [0.6, -0.3], hair: 'tuft', k: 0.01, sweat: !!o.sweat });
  const [hx, hy, r] = P.head;
  L.MRK([L.ell(hx, hy, r, r * 1.04, 0, L.TAU, 40)], { col: L.YEL, w: 18 }, t, 0.01);
  L.react(P, t, { kind: o.kind || 'worry', look: o.look || [0.6, -0.3], sweat: !!o.sweat, k: 0.01 });
  return P;
}
function road(L, P, t, o = {}) {   // the road not taken: dashed, glowing yellow
  L.MST(P, { w: o.glow || 46, col: 'rgba(255,205,40,0.75)' }, t, 0.01);
  L.INK_(P, { w: o.w || 8, amp: 0.4, dash: [30, 22] }, t, 0.01);
}
function door(L, x, y, w, h, t) {   // a closed door with a glow at its edges
  const fr = [[x, y], [x, y - h], [x + w, y - h], [x + w, y]];
  L.MRK([fr], { col: 'rgba(255,205,40,0.55)', w: 30, edge: false }, t, 0.01);
  L.FILL(fr, t); L.MRK([fr], { col: L.GRY, w: 22, ang: 1.1 }, t, 0.01); L.dropShadow(fr, 12, 14, t, 0.01); L.INK_(fr, { closed: true, w: 7, amp: 0.4 }, t, 0.01);
  const kn = L.ell(x + w * 0.82, y - h * 0.48, 9, 9, 0, L.TAU, 14); L.FILL(kn, t); L.MRK([kn], { col: L.YELD, w: 8, edge: false }, t, 0.01); L.INK_(kn, { closed: true, w: 4, amp: 0.1, passes: 1 }, t, 0.01);
  for (const [a, b] of [[[x - 20, y - h - 20], [x - 60, y - h - 60]], [[x + w + 20, y - h - 20], [x + w + 60, y - h - 60]], [[x + w / 2, y - h - 26], [x + w / 2, y - h - 80]]]) L.INK_([a, b], { w: 6, amp: 0.2, passes: 1, col: L.YELD }, t, 0.01);
}
def.long = { t: { block: [0, 0, 1600, 900], noAutoCam: true, draw: (S, L) => {
  S.cam(-1, 800, 450, S.W / 1600, 0.01); const t = -1;
  // walked road (solid, grey) going down-right, the road not taken (dashed, glowing) climbing to the door
  L.INK_(L.bez([700, 900], [900, 820], [1150, 860], [1600, 820]), { w: 8, amp: 0.4, alpha: 0.6 }, t, 0.01);
  road(L, L.bez([720, 880], [900, 700], [1000, 520], [1260, 420]), t);
  door(L, 1250, 470, 190, 330, t);
  L.INK_(L.ell(1345, 300, 34, 50, 0, L.TAU, 24), { closed: false, w: 0.1, amp: 0, passes: 1, alpha: 0 }, t, 0.01);
  const P = you(L, 480, 1300, 4.0, t, { look: [1, -0.4], kind: 'worry', sweat: true });
  const [hx, hy, r] = P.head;
  for (let i = 0; i < 3; i++) L.INK_(L.quad([hx + r * 1.3 + i * 20, hy - r * 1.1 + i * 12], [hx + r * 1.55 + i * 20, hy - r * 0.9 + i * 12], [hx + r * 1.3 + i * 20, hy - r * 0.7 + i * 12]), { w: 6, amp: 0.3, passes: 1 }, t, 0.01);
} } };
def.short = { t: { block: [0, 0, 900, 1600], noAutoCam: true, draw: (S, L) => {
  S.cam(-1, 450, 800, S.W / 900, 0.01); const t = -1;
  road(L, L.bez([500, 1230], [400, 1080], [180, 960], [250, 760]), t, { glow: 40 });
  door(L, 140, 790, 210, 330, t);
  L.INK_(L.bez([560, 1250], [660, 1230], [780, 1250], [900, 1220]), { w: 7, amp: 0.4, alpha: 0.6 }, t, 0.01);
  const P = you(L, 640, 1260, 2.8, t, { look: [-1, -0.6], kind: 'worry', sweat: true });
} } };
export default { long: { scenes: def.long }, short: { scenes: def.short } };
