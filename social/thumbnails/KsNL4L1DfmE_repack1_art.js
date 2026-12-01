// Repackage art for KsNL4L1DfmE (impostor feelings), change 1/3: "you" holding a gold-star certificate, a grey "fraud?" doubt cloud.
const def = {};
def.long = { t: { block: [0, 0, 1600, 900], noAutoCam: true, draw: (S, L) => {
  S.cam(-1, 800, 450, S.W / 1600, 0.01); const t = -1;
  const cx = 1100, cy = 500, w = 420, h = 280;
  const P = L.person(1100, 1000, 3.2, t, { pose: 'hold', you: true, kind: 'worry', look: [-0.6, -0.2], hair: 'tuft', k: 0.01, reach: [cx - w / 2 + 10, cy + 300], reach2: [cx + w / 2 - 10, cy + 300] });
  const [hx, hy, r] = P.head; L.MRK([L.ell(hx, hy, r, r * 1.04, 0, L.TAU, 40)], { col: L.YEL, w: 18 }, t, 0.01); L.react(P, t, { kind: 'worry', look: [-0.6, -0.2], k: 0.01 });
  const b = [[cx - w / 2, cy - h / 2 + 260], [cx + w / 2, cy - h / 2 + 260], [cx + w / 2, cy + h / 2 + 260], [cx - w / 2, cy + h / 2 + 260]];
  L.FILL(b, t); L.dropShadow(b, 14, 16, t, 0.01); L.INK_(b, { closed: true, w: 6, amp: 0.3 }, t, 0.01);
  for (let i = 0; i < 3; i++) L.INK_(L.line(cx - 150, cy + 210 + i * 40, cx + 90 - i * 40, cy + 210 + i * 40), { w: 3.5, amp: 0.4, passes: 1, alpha: 0.7 }, t, 0.01);
  const sx = cx + 140, sy = cy + 330, P2 = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 26 : 58; P2.push([sx + Math.cos(a) * rr, sy + Math.sin(a) * rr]); }
  L.FILL(P2, t); L.MRK([P2], { col: L.YEL, w: 18 }, t, 0.01); L.INK_(P2, { closed: true, w: 5, amp: 0.2, passes: 1 }, t, 0.01);
  const C = []; for (let i = 0; i <= 72; i++) { const a = i / 72 * L.TAU, bump = 1 + 0.12 * Math.abs(Math.sin(a * 4.5)); C.push([480 + Math.cos(a) * 260 * bump, 300 + Math.sin(a) * 150 * bump]); }
  L.FILL(C, t); L.MRK([C], { col: L.GRY2, w: 22 }, t, 0.01); L.INK_(C, { closed: true, w: 6, amp: 0.8 }, t, 0.01);
  [[700, 420, 16], [760, 470, 11]].forEach(([x, y, rr]) => { const c = L.ell(x, y, rr, rr, 0, L.TAU, 14); L.FILL(c, t); L.INK_(c, { closed: true, w: 4, amp: 0.2, passes: 1 }, t, 0.01); });
} } };
export default { long: { scenes: def.long } };
