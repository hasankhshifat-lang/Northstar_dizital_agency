// Thumbnail art for 2026-12-07 (no lettering; headline is live text in Remotion). World 1600x900 (long), 900x1600 (short).
// Subject: the channel's "you" doodle, awake and sweating, with unfinished task slips orbiting the head; the open loop.
const def = {};
function you(L, x, y, s, t, o = {}) {
  const P = L.person(x, y, s, t, { pose: o.pose || 'stand', reach: o.reach, reach2: o.reach2, you: true, kind: o.kind || 'worry', look: o.look || [0.6, -0.3], hair: 'tuft', k: 0.01, sweat: !!o.sweat });
  const [hx, hy, r] = P.head;
  L.MRK([L.ell(hx, hy, r, r * 1.04, 0, L.TAU, 40)], { col: L.YEL, w: 18 }, t, 0.01);
  L.react(P, t, { kind: o.kind || 'worry', look: o.look || [0.6, -0.3], sweat: !!o.sweat, k: 0.01 });
  return P;
}
function slip(L, cx, cy, w, h, t, o = {}) {   // a task slip: checkbox + scribbled line (no letters), rotated
  const a = o.rot || 0, c = Math.cos(a), s = Math.sin(a), R = ([px, py]) => [cx + px * c - py * s, cy + px * s + py * c];
  const b = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(R);
  L.FILL(b, t); if (o.hl) L.MRK([b], { col: 'rgba(255,205,40,0.7)', w: 20, edge: false }, t, 0.01); else L.MRK([b], { col: L.GRY, w: 14, edge: false }, t, 0.01);
  L.dropShadow(b, 10, 12, t, 0.01); L.INK_(b, { closed: true, w: 6, amp: 0.3, passes: 1 }, t, 0.01);
  const bs = h * 0.42, bx = [[-w / 2 + h * 0.25, -bs / 2], [-w / 2 + h * 0.25 + bs, -bs / 2], [-w / 2 + h * 0.25 + bs, bs / 2], [-w / 2 + h * 0.25, bs / 2]].map(R);
  L.INK_(bx, { closed: true, w: 5, amp: 0.2, passes: 1 }, t, 0.01);
  const l0 = -w / 2 + h * 0.25 + bs + 22; L.INK_([R([l0, 0]), R([l0 + (w / 2 - l0 - 24) * (o.half ? 0.5 : 1) + (o.half ? (w / 2 - l0) * 0.0 : 0), 0])], { w: 5, amp: 0.8, passes: 1 }, t, 0.01);
  if (o.half) L.INK_([R([l0 + (w / 2 - l0) * 0.55, 0]), R([w / 2 - 24, 0])], { w: 4, amp: 0.4, passes: 1, dash: [10, 10], alpha: 0.6 }, t, 0.01);
}
function loopMark(L, cx, cy, r, t, w = 10) {   // the open loop with an arrowhead, gap at the top
  const gap = 0.7, a0 = -Math.PI / 2 + gap / 2, a1 = a0 + L.TAU - gap;
  L.INK_(L.ell(cx, cy, r, r, a0, a1, 60), { w, amp: 0.5 }, t, 0.01);
  L.arrowHead(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, a1 + Math.PI / 2, r * 0.22, { w }, t, 0.01);
}
def.long = { t: { block: [0, 0, 1600, 900], noAutoCam: true, draw: (S, L) => {
  S.cam(-1, 800, 450, S.W / 1600, 0.01); const t = -1;
  const P = you(L, 1080, 1500, 5.2, t, { look: [-0.2, -1], kind: 'worry', sweat: true });
  const [hx, hy, r] = P.head;
  L.INK_(L.ell(hx, hy - 20, 470, 170, 0, L.TAU, 70), { w: 5, amp: 0.4, passes: 1, dash: [22, 18], alpha: 0.75 }, t, 0.01);
  slip(L, hx - 430, hy - 150, 270, 96, t, { rot: -0.25 });
  slip(L, hx + 300, hy - 250, 300, 108, t, { rot: 0.2, hl: true, half: true });
  slip(L, hx + 340, hy + 130, 250, 90, t, { rot: -0.12 });
  for (let i = 0; i < 3; i++) L.INK_(L.quad([hx + r * 1.15 + i * 22, hy - r * 0.95 + i * 14], [hx + r * 1.4 + i * 22, hy - r * 0.75 + i * 14], [hx + r * 1.15 + i * 22, hy - r * 0.55 + i * 14]), { w: 6, amp: 0.3, passes: 1 }, t, 0.01);
} } };
def.short = { t: { block: [0, 0, 900, 1600], noAutoCam: true, draw: (S, L) => {
  S.cam(-1, 450, 800, S.W / 900, 0.01); const t = -1;
  const P = you(L, 450, 1300, 3.0, t, { look: [0.4, -1], kind: 'worry', sweat: true });
  const [hx, hy, r] = P.head;
  L.INK_(L.ell(hx, hy - 10, 360, 140, 0, L.TAU, 70), { w: 5, amp: 0.4, passes: 1, dash: [22, 18], alpha: 0.75 }, t, 0.01);
  slip(L, hx - 250, hy - 170, 230, 84, t, { rot: -0.25 });
  slip(L, hx + 230, hy - 190, 250, 92, t, { rot: 0.2, hl: true, half: true });
  slip(L, hx + 250, hy + 120, 210, 78, t, { rot: -0.12 });
} } };
export default { long: { scenes: def.long }, short: { scenes: def.short } };
