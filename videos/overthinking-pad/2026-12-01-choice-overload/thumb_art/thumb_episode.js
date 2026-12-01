// Thumbnail art for 2026-12-01 choice overload (no lettering; headline + tag are live text in Remotion).
// World 1600x900 (long), 900x1600 (short). Rendered with the channel engine page (copied into thumb_art/build).
const def = {};
const JAM = 'rgba(120,110,120,0.38)';
function jar(L, cx, y, s, t, hi) {
  const b = L.rrect(cx - 22 * s, y - 56 * s, 44 * s, 56 * s, 8 * s), lid = L.rrect(cx - 25 * s, y - 68 * s, 50 * s, 14 * s, 4 * s);
  L.FILL(b, t); L.MRK([b], { col: hi ? L.YEL : JAM, w: 16, edge: false }, t, 0.01); L.INK_(b, { closed: true, w: 4.5, amp: 0.2, passes: 1 }, t, 0.01);
  L.FILL(lid, t); L.MRK([lid], { col: L.GRY2, w: 10, edge: false }, t, 0.01); L.INK_(lid, { closed: true, w: 4, amp: 0.1, passes: 1 }, t, 0.01);
  const lb = L.rrect(cx - 15 * s, y - 40 * s, 30 * s, 18 * s, 3 * s); L.FILL(lb, t); L.INK_(lb, { closed: true, w: 3, amp: 0.1, passes: 1 }, t, 0.01);
}
function table(L, x, y, w, t) { const T = [[x, y], [x + w, y], [x + w - 30, y + 36], [x + 30, y + 36]]; L.FILL(T, t); L.MRK([T], { col: L.GRY2, w: 16, edge: false }, t, 0.01); L.INK_(T, { closed: true, w: 6, amp: 0.3 }, t, 0.01); for (const lx of [x + 50, x + w - 50]) L.INK_(L.line(lx, y + 36, lx, y + 400), { w: 6, amp: 0.2, passes: 1 }, t, 0.01); }
function you(L, x, y, s, t, o = {}) {
  const P = L.person(x, y, s, t, { pose: o.pose || 'stand', reach: o.reach, reach2: o.reach2, you: true, kind: o.kind || 'worry', look: o.look || [0.6, 0], hair: 'tuft', k: 0.01, dir: o.dir || 1 });
  const [hx, hy, r] = P.head;
  L.MRK([L.ell(hx, hy, r, r * 1.04, 0, L.TAU, 40)], { col: L.YEL, w: 18 }, t, 0.01);
  L.react(P, t, { kind: o.kind || 'worry', look: o.look || [0.6, 0], k: 0.01 });
  return P;
}
function qmarks(L, hx, hy, r, t) { [[-1.1, -1.5, 70], [0.2, -1.9, 90], [1.2, -1.4, 60]].forEach(([dx, dy, sz]) => L.TXT('?', hx + dx * r, hy + dy * r, sz, { f: 'KB', align: 'center' }, t, 0.01)); }
def.long = { t: { block: [0, 0, 1600, 900], noAutoCam: true, draw: (S, L) => {
  S.cam(-1, 800, 450, S.W / 1600, 0.01); const t = -1;
  // the 24-jar table on the right half (behind the headline area kept on the left top)
  table(L, 640, 640, 930, t);
  for (let r = 1; r >= 0; r--) for (let i = 0; i < 12; i++) jar(L, 700 + i * 74 + (r ? 30 : 0), 640 - (r ? 70 : -4), 1.35, t, false);
  // "you" big on the left, frozen, staring at the jars, empty hand reaching
  const P = you(L, 330, 1060, 3.6, t, { kind: 'worry', look: [1, 0.1], reach2: [560, 610] });
  const [hx, hy, r] = P.head; qmarks(L, hx + 30, hy - 10, r, t);
} } };
def.short = { t: { block: [0, 0, 900, 1600], noAutoCam: true, draw: (S, L) => {
  S.cam(-1, 450, 800, S.W / 900, 0.01); const t = -1;
  // TV grid top-middle, "you" on the couch with the remote below (bottom 400 px of the frame left calm)
  const x = 90, y = 300, w = 720, h = 400, b = L.rrect(x, y, w, h, 18);
  L.FILL(b, t); L.MRK([b], { col: L.INKM(0.1), w: 20, edge: false, op: 'source-over' }, t, 0.01); L.INK_(b, { closed: true, w: 6, amp: 0.4 }, t, 0.01);
  for (let rr = 0; rr < 4; rr++) for (let c = 0; c < 5; c++) { const tw = 120, th = 76, tx = x + 22 + c * 138, ty = y + 22 + rr * 93, tl = L.rrect(tx, ty, tw, th, 8); L.FILL(tl, t); L.MRK([tl], { col: (rr + c) % 3 ? L.GRY2 : L.GRY, w: 14, edge: false }, t, 0.01); L.INK_(tl, { closed: true, w: 3.5, amp: 0.2, passes: 1 }, t, 0.01); }
  for (let i = 0; i < 3; i++) L.inkArrow([[835, 330 + i * 115], [835, 405 + i * 115]], { w: 6 }, t, 0.01);
  const seat = L.rrect(150, 1150, 600, 90, 24), back = L.rrect(140, 990, 620, 190, 36);
  L.FILL(back, t); L.MRK([back], { col: L.GRY, w: 20 }, t, 0.01); L.INK_(back, { closed: true, w: 6, amp: 0.5 }, t, 0.01);
  L.FILL(seat, t); L.MRK([seat], { col: L.GRY2, w: 16 }, t, 0.01); L.INK_(seat, { closed: true, w: 6, amp: 0.4 }, t, 0.01);
  const P = you(L, 440, 1210, 2.6, t, { pose: 'sit', kind: 'bored', look: [0, -1], reach2: [610, 990] });
  const [rx, ry] = P.hand[1], rm = L.rrect(rx - 16, ry - 70, 32, 84, 10); L.FILL(rm, t); L.MRK([rm], { col: L.GRY2, w: 10, edge: false }, t, 0.01); L.INK_(rm, { closed: true, w: 4, amp: 0.2, passes: 1 }, t, 0.01);
} } };
export default { long: { scenes: def.long }, short: { scenes: def.short } };
