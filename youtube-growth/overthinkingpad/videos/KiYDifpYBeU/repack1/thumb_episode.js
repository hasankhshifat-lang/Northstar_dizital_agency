// Repackage thumbnail art, 2026-12-05 (no lettering; headline is live text in Remotion). World 1600x900.
// film "long" = 6zjwSdC6JgI (one criticism vs the compliments), film "short" = KiYDifpYBeU (nerves at a lectern).
const def = {};
function you(L, x, y, s, t, o = {}) {
  const P = L.person(x, y, s, t, { pose: o.pose || 'hold', reach: o.reach, reach2: o.reach2, you: true, kind: o.kind || 'worry', look: o.look || [0.6, 0.3], hair: 'tuft', k: 0.01, sweat: !!o.sweat });
  const [hx, hy, r] = P.head; L.MRK([L.ell(hx, hy, r, r * 1.04, 0, L.TAU, 40)], { col: L.YEL, w: 18 }, t, 0.01);
  L.react(P, t, { kind: o.kind || 'worry', look: o.look || [0.6, 0.3], sweat: !!o.sweat, k: 0.01 }); return P;
}
def.long = { t: { block: [0, 0, 1600, 900], noAutoCam: true, draw: (S, L) => {
  S.cam(-1, 800, 450, S.W / 1600, 0.01); const t = -1;
  const x = 880, y = 150, w = 560, h = 700, p = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  L.FILL(p, t); L.dropShadow(p, 14, 16, t, 0.01); L.INK_(p, { closed: true, w: 7, amp: 0.3 }, t, 0.01);
  for (let i = 0; i < 10; i++) { const ly = y + 70 + i * 62;
    if (i === 7) { L.MST(L.line(x + 30, ly - 6, x + w - 30, ly - 6), { w: 46, col: 'rgba(255,205,40,0.9)' }, t, 0.01); L.INK_(L.line(x + 90, ly - 6, x + w - 50, ly - 4), { w: 7, amp: 1.2, passes: 1 }, t, 0.01); L.INK_([[x + 36, ly - 22], [x + 64, ly + 10]], { w: 7, amp: 0.2, passes: 1 }, t, 0.01); L.INK_([[x + 64, ly - 22], [x + 36, ly + 10]], { w: 7, amp: 0.2, passes: 1 }, t, 0.01); }
    else { L.INK_(L.line(x + 90, ly - 6, x + w - 60 - (i % 3) * 50, ly - 6), { w: 4, amp: 0.6, passes: 1, alpha: 0.35 }, t, 0.01); L.INK_([[x + 34, ly - 6], [x + 46, ly + 6], [x + 66, ly - 18]], { w: 5, amp: 0.2, passes: 1, alpha: 0.35 }, t, 0.01); } }
  const P = you(L, 480, 1300, 4.0, t, { look: [1, 0.2], kind: 'sad', sweat: true });
  L.INK_([[640, 760], [870, 600]], { w: 4, amp: 0.4, passes: 1, dash: [14, 12], alpha: 0.7 }, t, 0.01);
} } };
def.short = { t: { block: [0, 0, 1600, 900], noAutoCam: true, draw: (S, L) => {
  S.cam(-1, 800, 450, S.W / 1600, 0.01); const t = -1;
  const P = you(L, 480, 1260, 3.8, t, { pose: 'hold', look: [1, 0.1], kind: 'worry', sweat: true });
  const [hx, hy, r] = P.head;
  // storm scribble inside the chest
  const cx = hx, cy = hy + r * 2.2, Q = []; for (let i = 0; i <= 120; i++) { const u = i / 120, a = u * 30; Q.push([cx + Math.cos(a) * r * (0.25 + 0.5 * Math.abs(Math.sin(u * 9))), cy + Math.sin(a * 1.3) * r * 0.45]); }
  L.MST(Q, { w: 6, col: L.INKM(0.85), amp: 1.4 }, t, 0.01);
  L.INK_([[cx - 10, cy - r * 0.5], [cx + 20, cy - r * 0.1], [cx - 6, cy - r * 0.05], [cx + 26, cy + r * 0.45]], { w: 8, amp: 0.2, passes: 1, col: L.YELD }, t, 0.01);
  // lectern in front
  const lec = [[300, 900], [330, 700], [640, 700], [670, 900]]; L.FILL(lec, t); L.MRK([lec], { col: L.GRY2, w: 22, ang: 1.1 }, t, 0.01); L.INK_(lec, { closed: true, w: 7, amp: 0.3 }, t, 0.01);
  // calm audience
  for (let i = 0; i < 6; i++) { const ax = 980 + (i % 3) * 190, ay = 360 + Math.floor(i / 3) * 260; L.head(ax, ay, 66, t, { kind: i === 4 ? 'smile' : 'neutral', look: [-1, 0.1], hair: ['bun', 'cap', 'long', 'curly', 'tuft', 'messy'][i], k: 0.01 });
    const sh = L.ell(ax, ay + 140, 90, 60, Math.PI, L.TAU, 24); L.FILL(sh, t); L.MRK([sh], { col: L.GRY, w: 14 }, t, 0.01); L.INK_(sh, { w: 5, amp: 0.3, passes: 1 }, t, 0.01); }
} } };
export default { long: { scenes: def.long }, short: { scenes: def.short } };
