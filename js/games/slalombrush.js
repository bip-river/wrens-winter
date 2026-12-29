export const BRUSH = { half: 4.9, tips: 9, full: 11, past: 4, open: 1.42, swing: 9, back: 7, damp: 2, tip: [0.22, 1.35], fall: 11, spring: 12, still: 3 };

const SEEN = new WeakMap(), clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const openFor = (gap, long, B = BRUSH) => (gap >= long ? 0 : Math.min(B.open, Math.acos(clamp(gap / long, 0, 1))));

export function brushed(S, q, [x, y, f], { long = 0, tall = 14 } = {}, others = null, B = BRUSH) {
  let R = SEEN.get(S); if (!R || S.time < R.t - 0.05) SEEN.set(S, R = { t: 0, posts: new Map() }); R.t = S.time;
  const key = Math.round(y * 10) * 1e4 + Math.round(x * 10); let P = R.posts.get(key); if (Math.abs(y - S.y) > 90) { if (P) R.posts.delete(key); return null; }
  if (!P) R.posts.set(key, P = { t: S.time, open: 0, v: 0, tip: 0, w: 0, s: 1 });
  const dt = clamp(S.time - P.t, 0, 0.05); P.t = S.time;
  P.v += (-B.back * B.back * P.open - 2 * B.damp * P.v) * dt; P.open += P.v * dt; if (P.open < -0.35) { P.open = -0.35; P.v = 0; } else if (P.open > B.open) { P.open = B.open; P.v = 0; }
  P.w += (-B.spring * B.spring * P.tip - 2 * B.still * P.w) * dt; P.tip += P.w * dt;
  const push = who => {
    const down = y - who.y, out = who.x - x; if (down > tall + B.tips || down < -B.past) return;
    if (long && f * out > -B.half) {
      const want = openFor(f * out - B.half, long, B) * ease((tall + B.tips - down) / B.full); if (want > P.open) { P.open = Math.min(want, P.open + B.swing * dt + Math.max(0, P.v * dt)); P.v = Math.max(P.v, 0); }
    }
    const deep = 1 - Math.abs(out) / B.half; if (deep <= 0 || down > tall + 2) return; if (Math.abs(P.tip) < 0.08) P.s = -Math.sign(out) || 1;
    const want = (B.tip[0] + (B.tip[1] - B.tip[0]) * deep * (0.4 + 0.6 * deep)) * ease((tall + 2 - down) / (0.7 * B.full)); if (want > P.tip) { P.tip = Math.min(want, P.tip + B.fall * dt); P.w = Math.max(P.w, 0); P.deep = Math.max(P.tip > 0.1 ? P.deep || 0 : 0, deep); }
  };
  if (q.state !== 2 && !S.ended) { if (!(S.air > 0 || S.down > 0)) push(S); if (others) for (const o of others) push(o); }
  return Math.abs(P.open) > 0.004 || Math.abs(P.tip) > 0.004 ? { ax: (0.66 - 0.4 * (P.deep || 0)) * P.s * P.tip, ay: (0.74 + 0.24 * (P.deep || 0)) * P.tip, open: P.open } : null;
}
export const onDown = (down, by) => (!down || !by || !(down.flat < 1) ? down || by : { ...down, ax: down.ax + by.ax * (1 - down.flat), ay: down.ay + by.ay * (1 - down.flat), open: by.open * (1 - down.flat) });
