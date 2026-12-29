import { surpriseOn } from './slalomsurprise.js';
import { SKIER, drawSkier, skierState, skierStep } from './slalomskier.js';
import { KIT } from './slalomgranshillart.js';
import { tracks } from './slalomtracks.js';
import { seenAt } from './slalomrise.js';
import { OTHERS } from './slalomspray.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const RACE = { from: [73, 34], v: [45.4, 48.5], gets: 0.55, near: [9, 11], turns: 557, stop: 1.1, ends: 634, by: [22, 32] };
const WAY = [[73, 34], [72, 46], [67, 68], [62.5, 86], [56, 98], [47, 109], [41, 118], [36, 128], [31, 140], [28.5, 152], [29, 168], [45, 204], [64, 243], [56, 286], [40, 322], [36.5, 358], [36.2, 400], [47.5, 443], [51, 468], [51.6, 489], [52.6, 504], [50, 543], [54, 560], [63, 580], [67, 598], [68, 640]];
const WON = [[52.6, 504], [50, 543], [42, 568], [33, 592], [29.5, 610], [30, 630], [31, 652], [31, 700]];
const START = { x: RACE.from[0], y: RACE.from[1], v: 0, off: null, over: null }, raceOf = S => S.world.race || START;
const wayX = (y, WAY_ = WAY) => { const WAY = WAY_; let i = 1; while (i < WAY.length - 2 && WAY[i][1] < y) i++; const p = WAY[Math.max(0, i - 2)], a = WAY[i - 1], b = WAY[i], c = WAY[Math.min(WAY.length - 1, i + 1)], h = b[1] - a[1], t = clamp((y - a[1]) / h, 0, 1), m0 = (b[0] - p[0]) / (b[1] - p[1] || 1) * h, m1 = (c[0] - a[0]) / (c[1] - a[1]) * h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a[0] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * b[0] + (t3 - t2) * m1; };
export const isRace = S => surpriseOn(S, 'race');

export function race(S, W, dt, birches, reaches, frees) {
  if (!isRace(S)) return; const q = W.race || (W.race = { ...START }), t = S.time;
  if (q.gone) return; if (S.y > q.y + 130) { q.gone = 1; return; }
  if (q.off == null) { if (!(t > 0.02)) return; q.off = t; }
  if (q.over) q.v = q.over.v * Math.max(0, 1 - (t - q.over.t) / RACE.stop) ** 1.2;
  else {
    const lane = ss((q.y - 268) / 40), gap = q.y - S.y; let want = lerp(...RACE.v, lane) * (1 - Math.exp(-(t - q.off + 0.1) / RACE.gets));
    if (lane > 0 && !q.past && Math.abs(gap) < 20) want = lerp(want, gap > 0 ? Math.max(want, S.speed + 2.6 * (18 - gap)) : Math.min(want, S.speed - 1.5 * (18 + gap)), lane);
    if (lane > 0 && !q.past && q.y > 430) want = Math.max(want, S.speed + 1.5 * (lerp(18, RACE.by[1], ss((q.y - 430) / 90)) - gap));
    if (!q.past && S.missed) want = Math.max(want, Math.min(75, S.speed + 2.2 * (24 - gap)));
    if (q.past && lane > 0) { const last = ss((S.y - 556) / 34); want = clamp(S.speed + 2.6 * (lerp(-RACE.by[0], -1, last) - gap), 30, 78); }
    q.v += (want - q.v) * Math.min(1, 5 * dt);
    if (q.y > (q.past ? RACE.ends : RACE.turns)) q.over = { t, v: q.v };
  }
  { const dy = Math.abs(q.y - S.y), k = 1 - ss((dy - RACE.near[1]) / lerp(14, 5, ss((q.y - 268) / 40))), x = wayX(q.y + q.v * 0.11, q.past && q.y > 520 ? WON : WAY), sd = q.sd || (q.sd = Math.sign(x - S.x) || 1); if (k <= 0) q.sd = 0; const want = q.over ? q.by : k > 0 ? sd * Math.max(0, RACE.near[0] + 1.5 - (x - S.x) * sd) * k : 0; q.by = (q.by || 0) + clamp(want - (q.by || 0), -30 * dt, 30 * dt);
    const X = x + q.by, L = q.past && q.y > 520 ? WON : WAY, sides = q.sides || (q.sides = {}); let off = 0; const by = [];
    const clear = (ox, oy, r, inside) => { const d = oy - q.y, at = wayX(oy, L) + q.by - ox, key = `${Math.round(ox)},${Math.round(oy)}`; if (d < -4 || d > 22) return; const s = sides[key] || (sides[key] = Math.abs(at) > 1.5 || !inside ? Math.sign(at) || 1 : inside), m = Math.max(0, r - at * s) * (1 - ss((Math.abs(d) - 7) / 15)); if (m > Math.abs(off)) off = s * m; if (Math.abs(d) < 5) by.push([ox, s, (r - 1.3) * Math.sqrt(1 - (d / 5) ** 2)]); };
    for (const o of S.obs) if (o.kind === 'tree') clear(o.x, o.y, o.r + 3.4); for (const g of S.gates) if (g.x != null && g.y > q.y - 5 && g.y < q.y + 23) { clear(g.x - g.w / 2, g.y, 3.8, 1); clear(g.x + g.w / 2, g.y, 3.8, -1); }
    q.av = (q.av || 0) + clamp(off - (q.av || 0), -46 * dt, 46 * dt); q.x += (clamp(X + q.av, 6, 94) - q.x) * (1 - Math.exp(-9 * dt)); for (const [ox, sd, r] of by) if ((q.x - ox) * sd < r) q.x = ox + sd * r; }
  if (!q.past && !q.over && S.y > q.y + 7) q.past = t;
  q.y += q.v * dt; for (const b of birches) if (b.k !== 'arch' && !W.sp[b.i] && reaches(b, q.x, q.y)) frees(b);
  const dx = S.x - q.x, dy = (S.y - q.y) / RACE.near[1], d = Math.hypot(dx / RACE.near[0], dy); if (!(d < 1) || S.air > 0) return;
  const s = Math.sign(dx) || -1, m = clamp(q.x + s * RACE.near[0] * Math.sqrt(1 - dy * dy) - S.x, -70 * dt, 70 * dt); S.x += m; S.tx += m;
}

export function raceSeen(S, R) {
  const q = raceOf(S); if (!isRace(S) || !q) { OTHERS.at.length = 0; return; } const hill = 1.4 * (SKIER.size || 1); OTHERS.at = Math.abs(q.y - S.y) < 40 ? [[S.x / hill, S.y / hill], [q.x / hill, q.y / hill]] : []; const t = S.time || 0, V = R.race || (R.race = { st: skierState(), trail: [], x: q.x, t, vx: 0 }), dt = t - V.t;
  if (dt > 0) { V.vx = q.off == null ? 0 : lerp(V.vx, clamp((q.x - V.x) / dt, -45, 45), Math.min(1, dt * 14)); }
  V.x = q.x; V.t = t; if (q.off == null || !(dt > 0)) return;
  skierStep({ time: t - q.off, x: q.x, y: q.y, vx: V.vx, speed: Math.max(1, q.v), down: 0, air: 0, tx: q.x, gates: [], next: 0, obs: [], started: true, gran: true }, V.st); if (q.over) V.st.skid = 0;
  const as = q.over ? 'stops' : t - q.off < 1 ? 'pushes' : 'skis'; if (V.as && as !== V.as && V.st.last) V.st.rising = { P: V.st.last, at: t - q.off }; V.as = as;
  const L = V.trail, l = L[L.length - 1]; if (q.v > 3 && (!l || q.y - l.y > 1.1)) L.push({ x: q.x, y: q.y }); if (L.length > 180) L.shift();
}
const now = (q, V, o) => [q.x - (o.back || 0) * V.vx, q.y - (o.back || 0) * q.v];
export function raceTracks(g, S, R, o, u, sx, sy) {
  const q = raceOf(S), V = R.race; if (!q || !V || V.trail.length < 2) return; const lay = p => { const [x, y] = seenAt(p.x, p.y, 0); return { ...p, x, y }; }, [a, b] = now(q, V, o), [x, y] = seenAt(a, b, 0);
  tracks(g, u, V.trail.map(lay), { x, y }, false, sx, sy);
}
export const raceY = (S, R, o) => { const q = raceOf(S); return isRace(S) && q && !q.gone && R.race ? now(q, R.race, o)[1] : null; };
export function drawRace(g, S, R, o, u, sx, sy, { SUN, SHADE }) {
  const q = raceOf(S), V = R.race, t = S.time || 0, e = q.off == null ? -1 : t - q.off, was = { jacket: SKIER.jacket, helmet: SKIER.helmet }, [x, y] = now(q, V, o), [X, Y, near] = seenAt(x, y, 0), c = q.over ? t - q.over.t : null;
  const wave = (k, ph, to) => (k > 0 ? { wave: k, ph, to } : null), h = q.past ? t - q.past : -1, level = q.past && q.y > 588 ? ss((q.y - 588) / 14) : 0, both = c == null ? 0 : ss((c - 1.0) / 0.4) * (1 - ss((c - 5) / 0.5)), one = level * (1 - ss(((c || 0) - 0.7) / 0.3));
  const trick = both > 0 ? wave(both, c * 8.5, 0) : one > 0 ? wave(one, t * 9, -1) : h > 0.45 && h < 2.1 && c == null ? wave(ss((h - 0.45) / 0.3) * (1 - ss((h - 1.7) / 0.4)), h * 9.5, -1) : e < 0 ? wave(1, R.now * 8.5, -1) : c == null ? wave(1 - ss(e / 0.25), e * 9, -1) : null;
  Object.assign(SKIER, KIT); g.save(); g.translate(sx(X), sy(Y)); g.scale(near, near);
  drawSkier(g, u * 1.4, { rise: 1, cast: 1, below: 0, grown: 1, falls: SUN, shadow: SHADE, vx: e >= 0 ? V.vx : 0, speed: e >= 0 ? Math.max(q.v, 1) : 0, floor: 20, down: false, lift: 0, time: Math.max(0, e), wob: null, st: V.st, fall: null, p: 0, slid: 1, back: null, on: null, float: 1,
    idle: e < 0 ? 40 + R.now % 1000 : null, wait: null, push: e >= 0 && e < 1 ? e : null, stop: c != null ? { t: c, T: RACE.stop, side: 1, v0: 0, vx0: 0, k: ss((c - 0.1) / 0.65), v: Math.max(0.4, 1 - c / RACE.stop) } : null, trick, wall: null });
  g.restore(); Object.assign(SKIER, was);
}
export const whoRaces = S => { const q = isRace(S) && S.world.race; return q && !q.gone ? [{ x: q.x, y: q.y }] : null; };
