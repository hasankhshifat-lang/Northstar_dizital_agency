// Thumbnail art for 2026-11-29 (no lettering except the drawn review lines; headline is live text in Remotion). World 1600x900 (long), 900x1600 (short).
const def = {};
function check(L, x, y, s, t) { L.INK_([[x - 14 * s, y], [x - 3 * s, y + 12 * s], [x + 18 * s, y - 16 * s]], { w: 6, amp: 0.3, passes: 1 }, t, 0.01); }
function sheet(L, x, y, w, h, t) {   // the review: 9 small tick lines, one fat grey bad line circled in yellow
  const p = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  L.FILL(p, t); L.dropShadow(p, 14, 16, t, 0.01); L.INK_(p, { closed: true, w: 6, amp: 0.4 }, t, 0.01);
  const lh = (h * 0.62) / 9;
  for (let i = 0; i < 9; i++) { const yy = y + h * 0.08 + i * lh + lh * 0.6; L.INK_(L.line(x + w * 0.24, yy, x + w * (0.8 - (i % 3) * 0.08), yy), { w: 3.4, amp: 0.4, passes: 1, alpha: 0.7 }, t, 0.01); check(L, x + w * 0.12, yy - 4, w / 300, t); }
  const by = y + h * 0.84, bad = [[x + w * 0.08, by - h * 0.06], [x + w * 0.92, by - h * 0.06], [x + w * 0.92, by + h * 0.05], [x + w * 0.08, by + h * 0.05]];
  L.MRK([bad], { col: L.GRYD, w: 20, edge: false }, t, 0.01);
  L.INK_(L.line(x + w * 0.14, by, x + w * 0.86, by), { w: 7, amp: 0.4, passes: 1 }, t, 0.01);
  L.MST(L.ell(x + w * 0.5, by, w * 0.56, h * 0.11, -0.4, L.TAU + 0.5, 60, -0.05), { w: 12, col: L.YELD, amp: 2 }, t, 0.01);
  return [x + w * 0.5, by];
}
function you(L, x, y, s, t, o = {}) {
  const P = L.person(x, y, s, t, { pose: 'hold', reach2: o.reach2, you: true, kind: o.kind || 'worry', look: o.look || [0.6, 0.3], hair: 'tuft', k: 0.01, sweat: !!o.sweat });
  const [hx, hy, r] = P.head;
  L.MRK([L.ell(hx, hy, r, r * 1.04, 0, L.TAU, 40)], { col: L.YEL, w: 18 }, t, 0.01);
  L.react(P, t, { kind: o.kind || 'worry', look: o.look || [0.6, 0.3], sweat: !!o.sweat, k: 0.01 });
  return P;
}
def.long = { t: { block: [0, 0, 1600, 900], noAutoCam: true, draw: (S, L) => {
  S.cam(-1, 800, 450, S.W / 1600, 0.01); const t = -1;
  const P = you(L, 420, 1240, 3.6, t, { sweat: true, look: [1, 0.4], reach2: [866, 760] });
  const [hx, hy, r] = P.head;
  for (let i = 0; i < 3; i++) L.INK_(L.quad([hx - r * 1.3 - i * 18, hy - r * 1.1 + i * 10], [hx - r * 1.5 - i * 18, hy - r * 0.9 + i * 10], [hx - r * 1.3 - i * 18, hy - r * 0.7 + i * 10]), { w: 5, amp: 0.3, passes: 1 }, t, 0.01);
  sheet(L, 860, 250, 560, 620, t);
} } };
def.short = { t: { block: [0, 0, 900, 1600], noAutoCam: true, draw: (S, L) => {
  S.cam(-1, 450, 800, S.W / 900, 0.01); const t = -1;
  you(L, 450, 1460, 3.4, t, { kind: 'smile', look: [0, -0.6] });
  // the old memory cloud: half grey (sting), half fading into dashes
  const P = []; for (let i = 0; i <= 72; i++) { const a = i / 72 * L.TAU, b = 1 + 0.12 * Math.abs(Math.sin(a * 4.5)); P.push([450 + Math.cos(a) * 330 * b, 540 + Math.sin(a) * 170 * b]); }
  L.FILL(P, t); L.MRK([P.filter(([px]) => px < 470)], { col: L.GRYD, w: 22 }, t, 0.01);
  L.INK_(P.slice(18, 55), { w: 6, amp: 0.8, passes: 1 }, t, 0.01); L.INK_(P.slice(54).concat(P.slice(0, 19)), { w: 4, amp: 0.8, passes: 1, dash: [16, 16], alpha: 0.5 }, t, 0.01);
  const A = L.person(380, 640, 0.9, t, { pose: 'arms_up', kind: 'shock', look: [1, 0], hair: 'tuft', k: 0.01 });
  L.MST(L.line(720, 400, 720, 660), { w: 10, col: L.YELD }, t, 0.01); L.MST([[690, 630], [720, 680], [750, 630]], { w: 10, col: L.YELD }, t, 0.01);   // down arrow: the sting dropping
} } };
export default { long: { scenes: def.long }, short: { scenes: def.short } };
