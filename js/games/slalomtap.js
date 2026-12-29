import { store } from '../core/store.js';

export const TAP = { early: 0.7, late: 0.3, teach: 3 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

export const askTap = (name, y, o = {}) => ({ name, y, early: TAP.early, late: TAP.late, ...o, t: null, at: null });
export const tapClock = (S, q = S.world.tap) => (q.at != null ? S.time - q.at : Math.min(0, (S.y - q.y) / Math.max(45, S.speed)));
const open = (S, q) => { if (q.t != null || !S.started || S.ended || S.down > 0) return false; const t = tapClock(S, q); return t >= -q.early && t <= q.late; };

export function tapNear(S, soon = 0.8) {
  if (!S || !S.world || !S.started || S.ended) return false;
  if (S.world.taps) return true;
  if (S.world.leap) return true;
  const q = S.world.tap; if (!q || q.t != null) return false;
  const t = tapClock(S, q); return t >= -q.early - soon && t <= q.late;
}

export function tapTouch(S) {
  const q = S && S.world && S.world.tap, many = S && S.started && !S.ended && S.world && S.world.taps;
  if (many) { many.n++; return true; }
  if (!q || !open(S, q)) return false;
  q.t = tapClock(S, q);
  return true;
}
export function tapStep(S) {
  const q = S.world.tap, many = S.world.taps;
  if (many && !S.hand) many.n = Math.max(many.n, Math.floor((S.time - many.at - many.own[1]) * many.own[0]) + 1);
  if (!q) return;
  if (q.at == null && S.down > 0) q.t = null;
  if (q.at == null && S.y >= q.y) q.at = S.time;
  if (!S.hand && q.t == null && open(S, q) && tapClock(S, q) >= -(q.own ?? q.early)) q.t = tapClock(S, q);
}

const key = q => 'taps:' + q.name, done = q => store.get(key(q), 0);
export const tapped = name => done({ name });
export function tapAsk(S) {
  const q = S.world && S.world.tap;
  if (!q || q.quiet || !S.hand || !open(S, q) || done(q) >= TAP.teach) return 0;
  const t = tapClock(S, q);
  return ss((t + q.early) / 0.12) * (1 - ss((t - q.late + 0.1) / 0.1));
}
export function tapSettled(S) {
  const q = S.world.tap;
  if (S.hand) store.set(key(q), q.t != null ? done(q) + 1 : Math.min(done(q), TAP.teach - 1));
}
