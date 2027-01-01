import { TUNE } from './slalomhill.js';
import { hitAnimal } from './slalomimpact.js';
import { GATES, PICS, LAY as G } from './slalomroadlay.js';
export { GATES, G as LAYOUT, PICS };
const { abs, min, max, sign, hypot, sqrt, sin, cos, PI } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, r1 = v => Math.round(v * 10) / 10;

export const N = 48;
export const ROAD = (() => {
  const A = G.bends, X = [], Y = [], W = [], I = [], k = 0.25;
  for (let i = 0; i + 1 < A.length; i++) for (let j = 0; j < N; j++) { const u = j / N, [a, b, w] = A[i], [c, d, z] = A[i + 1]; X.push(lerp(a, c, 0.5 - 0.5 * cos(PI * u))); Y.push(lerp(b, d, u + k * sin(2 * PI * u) / (2 * PI))); W.push(lerp(w, z, u * u * (3 - 2 * u))); I.push(i); }
  const n = X.length, U = [], V = [], D = [0], K = [];
  for (let i = 0; i < n; i++) { const a = max(0, i - 1), b = min(n - 1, i + 1), dx = X[b] - X[a], dy = Y[b] - Y[a], l = hypot(dx, dy); U.push(dx / l); V.push(dy / l); if (i) D.push(D[i - 1] + hypot(X[i] - X[i - 1], Y[i] - Y[i - 1])); }
  for (let i = 0; i < n; i++) { const a = max(0, i - 3), b = min(n - 1, i + 3); K.push(clamp((U[a] * V[b] - V[a] * U[b]) / (D[b] - D[a]) * 9, -1, 1)); }
  const CUT = () => X.map((_, i) => { let c = 0; for (let k = 2; k < A.length - 4; k++) { const j = k * N, a = (D[i] - D[j]) / 15; if (abs(a) < 2.5 && abs(A[k][0] - A[k - 1][0]) > 25) c = max(c, 9 * Math.exp(-a * a)); } return c; });
  return { X, Y, W, I, U, V, D, K, n, CUT: CUT() };
})();
const R = ROAD;
export const iOf = (bend, u) => clamp(Math.round((bend + u) * N), 0, R.n - 1);
export const atD = (d, from = 0) => { let i = clamp(from, 0, R.n - 1); while (i < R.n - 1 && R.D[i] < d) i++; while (i > 0 && R.D[i - 1] >= d) i--; return i; };
export const low = i => sign(R.U[i]) || 1;
export const lane = (d, i) => { const j = clamp(Math.round(i / N) * N, 0, R.n - 1), t = ss(-26, 26, d - R.D[j]); return lerp(low(max(0, j - 8)), low(min(R.n - 1, j + 8)), t); };
export const alongAt = (d, v, i) => { const a = max(0, i - 1), t = clamp((d - R.D[a]) / ((R.D[i] - R.D[a]) || 1), 0, 1), U = lerp(R.U[a], R.U[i], t), V = lerp(R.V[a], R.V[i], t); return [lerp(R.X[a], R.X[i], t) - V * v, lerp(R.Y[a], R.Y[i], t) + U * v, Math.atan2(U, V)]; };
export const spot3 = (i, v) => [R.X[i] - R.V[i] * v, R.Y[i] + R.U[i] * v];
export function where(x, y, from = null, near = 0) {
  let b = 1e9, at = 0; const a = from == null ? 0 : max(0, from - (near || 10)), z = from == null ? R.n : min(R.n, from + (near ? near + 1 : 15));
 
  for (let i = a; i < z; i++) { const d = (x - R.X[i]) ** 2 + (y - R.Y[i]) ** 2; if (d < b) { b = d; at = i; } }
  return [at, (x - R.X[at]) * -R.V[at] + (y - R.Y[at]) * R.U[at]];
}

export const EDGE = { skin: 1.8, stones: 3.7, stone: 64, bank: 68, free: 44 };
export const PACE = { by: 56, slide: 108, race: 70, walls: 82, street: 84, run: 45 };
const at = k => G.bends[k][1];
const pace = y => { const a = ss(G.slide[0] - 10, G.slide[0] + 50, y), b = ss(G.slide[1] - 60, G.slide[1] + 10, y), c = ss(at(G.walls), at(G.walls) + 36, y), d = ss(at(G.race - 1) - 40, at(G.race - 1), y), e = ss(G.foot, G.foot + 50, y); return lerp(lerp(lerp(lerp(lerp(PACE.by, PACE.slide, a), PACE.race, b), PACE.walls, c), PACE.race, d), PACE.street, e); };
const slid = (y, up = 0) => y > G.slide[0] && y < G.road - up;
const stony = y => y < (G.slide[0] + G.road) / 2 ? 1 - ss(G.slide[0] - 34, G.slide[0], y) : ss(G.road - 38, G.road - 4, y);
export const QUICK = 0.065;
const quick = S => (S.mirror ? QUICK : 0);
const settle = (y, vx, v, dt, q = 0) => v + clamp((1 + q * ss(G.slide[0] - 20, G.slide[0] + 40, y)) * pace(y) * (1 - TUNE.scrub * abs(vx) / TUNE.maxv) - v, -TUNE.brake * dt, TUNE.push * dt);
const glide = (x, y, a, vx, v, dt, q = 0) => { vx += clamp(clamp((a - x) * TUNE.follow, -TUNE.maxv, TUNE.maxv) - vx, -TUNE.carve * dt, TUNE.carve * dt); return [vx, settle(y, vx, v, dt, q)]; };
export const SLED = { long: 6.2, wide: 2.7, her: 1.7, knock: 17, again: 0.7, v: 62 };
export const PLOWS = { first: 1.6, on: [-1, 1, -1], stay: 1.25, over: 0.6, side: 0.62, ends: [0.25, 0.75] };
export const PLOW = { long: 12.4, wide: 5.2, v: 7, off: 8.4, r: 4.7, slow: 0.55, tall: 2.6, lies: 12 };

export const SLEDS = [
  { d: 45, v: 49, swing: 7, keep: 0, two: 0 },
  { d: 105, v: 50, swing: 7.5, keep: 0, two: 1 },
  { d: 182, v: 51, swing: 4.5, keep: -8.5, two: 0 }, { d: 188, v: 51, swing: 2, keep: 8.5, two: 0 },
  { d: 360, v: 51, swing: 8, keep: 0, two: 0 },
];
const PLOWD = R.D[iOf(G.plow, 0.62)] + 9;

const waits = (q, k) => { const d = R.D[iOf(G.race - 1, 0)] + q.d, i = atD(d), o = sledOff(k, i), [x, y, a] = alongAt(d, o, i); return { d, i, o, v: 0, x, y, a, out: 0, by: 0, hit: -9 }; };
export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0);
  S.world = { kind: 'road', named: { x: 50 }, ev: [], snow: 'firm', top: 1, grip: 1, drive: 1, v: 40, h: 0, set: 0, i: iOf(1, 0), off: 0, hitAt: -9, go: null, sleds: SLEDS.map(waits), passed: 0, clear: null, plow: null, white: -9, whites: 0 };
  const q = [...G.across.map(([b, u, o, h]) => { const i = iOf(b, u), s = low(i), [x, y] = spot3(i, s * o); return { x, y, h, s, i }; }), ...[...G.open, ...G.home].map(([x, y, w]) => ({ x, y, w }))].sort((a, b) => a.y - b.y);
  const parts = [['top', 'The top bends', 0], ['slide', 'The slide', G.slide[0]], ['plow', 'The plow', G.road], ['walls', 'Between the walls', at(G.walls)], ['race', 'The race', at(G.race - 1)]];
  for (const g of q) {
    while (parts.length && parts[0][2] <= g.y) L.part(...parts.shift());
    if (g.w) L.gate(g.x, g.y - L.y, g.w);
    else { const t = R.V[g.i] / abs(R.U[g.i]), go = sign(R.U[g.i]); Object.assign(L.gate(g.x, g.y - L.y, 0), { kind: 'closed', h: g.h, lie: r1(Math.atan2(R.U[g.i], R.V[g.i]) * 100) / 100, in: { x: r1(g.x - go * 14), y: r1(g.y - 14 * t) }, out: { x: r1(g.x + go * 14), y: r1(g.y + 14 * t) } }); }
  }
  L.end = G.fin - 48;
}

const LINE = (() => {
  const v = R.X.map(() => 0), lo = [], hi = [], m = 4.6;
  for (let i = 0; i < R.n; i++) { const q = min(m, R.W[i] - 2.4); lo.push(-(R.W[i] - q)); hi.push(R.W[i] - q); }
  const pin = (i, c, r, n) => { for (let j = max(0, i - n); j <= min(R.n - 1, i + n); j++) { lo[j] = max(lo[j], c - r); hi[j] = min(hi[j], c + r); if (lo[j] > hi[j]) lo[j] = hi[j] = (lo[j] + hi[j]) / 2; } };
  for (const [b, u, o, h] of G.across) { const i = iOf(b, u); pin(i, low(i) * o, h / 2 - 7, 3); }
  for (const [x, y, w] of [...G.open, ...G.home]) { const [i, c] = where(x, y); pin(i, c, w / 2 - 4, 3); }
  { const i = iOf(G.plow, 0.62), s = low(i); pin(iOf(G.plow, 0.45), -s * 8, 1.6, 9); }
  for (const [k, s] of PLOWS.on.entries()) { const a = iOf(G.plow + 1 + k, 0.5); pin(a, -low(a) * s * 6.4, 2, 8); }
  const X = i => R.X[i] - R.V[i] * v[i], Y = i => R.Y[i] + R.U[i] * v[i];
  const ease = (i, x, y, k) => { v[i] = clamp(lerp(v[i], (x - R.X[i]) * -R.V[i] + (y - R.Y[i]) * R.U[i], k), lo[i], hi[i]); };
  for (const st of [12, 6]) for (let t = 0; t < 300; t++) for (let i = st; i < R.n - st; i++) ease(i, (X(i - st) + X(i + st)) / 2, (Y(i - st) + Y(i + st)) / 2, 0.5);
  const bent = (f, i, st) => (4 * (f(i - st) + f(i + st)) - f(i - 2 * st) - f(i + 2 * st)) / 6;
  for (const st of [8, 6, 4, 3]) for (let t = 0; t < 260; t++) for (let i = 2 * st; i < R.n - 2 * st; i++) ease(i, bent(X, i, st), bent(Y, i, st), 0.5);
  for (let t = 0; t < 30; t++) for (let i = 1; i < R.n - 1; i++) v[i] = clamp((v[i - 1] + 2 * v[i] + v[i + 1]) / 4, lo[i], hi[i]);
  return { v, X: v.map((_, i) => X(i)), Y: v.map((_, i) => Y(i)) };
})();
export const WAY = { every: 0.05, still: 0.02, fear: 7000, miss: 5000, long: 12, side: 7.2, stones: 4.4, bank: 2.6, look: 60, on: 1.2, keep: 4, gain: 4, beam: 20, few: 7 };
export { LINE };
const ahead = (q, k, W) => { const L = [[q.x, q.y, sin(q.a), cos(q.a)]], h = WAY.every; let { d, i, o } = q; for (let t = 1; t * h <= WAY.on + 1e-6; t++) { if (!q.out) { d += q.v * (1 - 0.12 * abs(R.K[i])) * h; i = atD(d, i); o += clamp(keeps(W, k, i) - o, -26 * h, 26 * h); } const [x, y] = q.out ? [q.x, q.y] : alongAt(d, clamp(o + (q.push || 0) * Math.exp(-2 * t * h), -(R.W[i] - 3), R.W[i] - 3), i), a = q.out ? q.a : Math.atan2(R.U[i], R.V[i]); L.push([x, y, sin(a), cos(a)]); } return L; };
const AIMS = [3, 14, 26, 38, 50, 62, 74, 86, 97];
function by(S, W, near) {
  const h = WAY.every, N = Math.round(WAY.on / h), D = 3, up = quick(S), next = S.gates.slice(S.next, S.next + 4); let L = [{ x: S.x, y: S.y, t: S.vx, w: S.speed, i: W.i, a: S.tx, c: 0, first: null }];
  for (let k = 0; k < N; k += D) {
    const M = [];
    for (const p of L) for (const a of [p.a, ...AIMS]) { let { x, y, t, w, i, c } = p; c += WAY.still * abs(a - p.a);
      for (let n = 1; n <= D; n++) { const x0 = x, y0 = y; for (let q = 0; q < 2; q++) { [t, w] = glide(x, y, a, t, w, h / 2, up); x += t * h / 2; y += w * h / 2; }
        for (const g of next) if (g.kind === 'closed' ? (x0 - g.x) * (x - g.x) <= 0 && abs(y - g.y) < 24 && x !== x0 : (y0 - g.y) * (y - g.y) <= 0 && y > y0) { const f = g.kind === 'closed' ? abs(lerp(y0, y, (g.x - x0) / (x - x0)) - g.y) - g.h / 2 : abs(lerp(x0, x, (g.y - y0) / (y - y0)) - g.x) - g.w / 2; if (f > -1.6) c += WAY.miss * min(1, 0.4 + (f + 1.6) / 3); }
        let b = 1e9, at = i; for (let j = i; j < min(R.n, i + 9); j++) { const d = (x - R.X[j]) ** 2 + (y - R.Y[j]) ** 2; if (d < b) { b = d; at = j; } } i = at; const o = (x - R.X[i]) * -R.V[i] + (y - R.Y[i]) * R.U[i], e = o - LINE.v[i], out = max(0, abs(o) - R.W[i] + (sign(o) === low(i) ? WAY.stones : WAY.bank)); c += e * e * WAY.keep + 40 * out * out;
        for (const F of near) { const [qx, qy, ux, uy] = F[min(k + n, F.length - 1)], dx = x - qx, dy = y - qy, f = ((dx * ux + dy * uy) / WAY.long) ** 2 + ((dx * uy - dy * ux) / WAY.side) ** 2; if (f < 1) c += WAY.fear * (1.15 - f); } }
      if (W.plow) { const [lx, ly, on] = lands(S.time + (k + D) * h - W.plow.at - PLOWS.first), q = hypot(x - lx, y - ly) / (PLOW.r + 3); if (on > 0.5 && q < 1) c += WAY.fear * (1.3 - q); }
      M.push({ x, y, t, w, i, a, c, first: p.first ?? a, r: c - WAY.gain * R.D[i] }); }
    M.sort((a, b) => a.r - b.r); L = []; for (const m of M) { if (L.length >= (S.guess ? WAY.few : WAY.beam)) break; if (!L.some(q => abs(q.x - m.x) + abs(q.y - m.y) < 0.8 && abs(q.t - m.t) < 6)) L.push(m); }
  }
  return L[0].first;
}
export function path(S) {
  const W = S.world; if (W.told != null && W.told === W.plan && S.time >= W.planned && S.time < W.planned + (S.guess ? 0.13 : 0.045)) return W.told;
  const near = W.go != null ? W.sleds.map((q, k) => (!q.gone && hypot(q.x - S.x, q.y - S.y) < WAY.look ? ahead(q, k, W) : null)).filter(Boolean) : [];
  W.planned = S.time; return W.told = W.plan = by(S, W, near);
}

const say = (S, ...e) => S.world.ev.push([r1(S.time * 10) / 10, ...e]);
export function step(S, dt, ev = [], down = null) {
  const W = S.world; if (!S.started) return;
  race(S, W, dt, ev); plowing(S, W, dt);
  if (S.ended) return;
  if (S.down > 0) {
    W.v = 30; W.h = 0; W.set = 0; W.up = S.time; let [i, o] = where(S.x, S.y, W.i, 3); W.i = i; W.lie = { d: R.D[i], o };
    if (W.toss) { const k = (W.toss.o - o) * (1 - Math.exp(-11 * dt)); S.x -= R.V[i] * k; S.y += R.U[i] * k; o += k; }
    const m = R.W[i] - EDGE.skin - 1.4 + (o * R.K[i] > 0 ? R.CUT[i] * 0.6 : 0); if (abs(o) > m) { const k = abs(o) - m, s = sign(o); S.x += R.V[i] * s * k; S.y -= R.U[i] * s * k; }
    if (sign(o) === low(i) && abs(R.U[i]) > 0.5 && S.y < G.foot && stony(S.y) > 0) { const k = stony(S.y) * max(0, min(abs(o), m) - (m - 3.4)) * (1 - Math.exp(-5 * dt)), s = sign(o); S.x += R.V[i] * s * k; S.y -= R.U[i] * s * k; }
    clear(S, W, dt); if (S.fall && S.fall.from == null) S.rise = S.x; S.tx = S.x; return;
  }
  W.toss = null; if (W.lie && S.time - W.up > 0.8) W.lie = null; for (const e of ev) if (e.pole && !e.fall) S.speed *= 0.9;
  W.grip = 1; S.speed = settle(S.y, S.vx, S.speed, dt, quick(S)); const v = W.v = hypot(S.vx, S.speed);
  walls(S, W, dt, ev, down); W.was = S.y; if (S.down > 0) return;
  meets(S, W, dt, ev, down); if (S.down > 0) return;
  if (W.v < v) { S.speed *= W.v / v; S.vx *= W.v / v; } W.h = Math.atan2(S.vx, S.speed); W.v = hypot(S.vx, S.speed); W.set = S.speed;
}
const OPEN = 62;
function walls(S, W, dt, ev, down) {
  const [i, o] = where(S.x, S.y, W.i), inside = o * R.K[i] > 0, m = R.W[i] - (sign(o) === low(i) && S.y < G.foot ? lerp(EDGE.skin, EDGE.stones, stony(S.y) * ss(0.35, 0.75, abs(R.U[i]))) : EDGE.skin) + (inside ? R.CUT[i] : 0); W.i = i; W.off = o; if (abs(o) <= m || S.y > G.fin + 4) return;
  const foot = S.y > G.foot, s = sign(o), stone = s === low(i) && !foot && !slid(S.y), loose = foot || slid(S.y, 12), nx = -R.V[i] * s, ny = R.U[i] * s, into = S.vx * nx + S.speed * ny; S.x -= nx * (abs(o) - m); S.y -= ny * (abs(o) - m);
  let put = 0; { const less = (W.was ?? S.y) + PACE.run * 0.5 * R.V[i] * dt - S.y; if (ny > 0.15 && R.V[i] > 0.25 && less > 0 && less < 6) { S.x += R.U[i] / R.V[i] * less; S.y += less; put = less / R.V[i]; } }
  if (into <= 0) return;
  if (!loose && S.y > OPEN && !(inside && R.CUT[i] > 1.5) && abs(nx) > 0.5 && into > (stone ? EDGE.stone : EDGE.bank) && down && S.time - (W.up ?? -9) > 0.8) { S.x -= nx * 1.5; S.y -= ny * 1.5; say(S, 'wall', r1(S.x), r1(S.y), stone ? 1 : 0); down(S, 'rock', { x: S.x + nx * 5, y: S.y + ny * 5 }, null, null); ev.push({ fall: { kind: 'rock', x: S.x, y: S.y } }); return; }
  let t = S.vx * R.U[i] + S.speed * R.V[i]; if (ny > 0.15 && t < PACE.run) { const l = max(0, (PACE.run - max(0, t)) * dt - put); S.x += R.U[i] * l; S.y += R.V[i] * l; t = min(PACE.run, max(0, t) + 260 * dt); if ((S.tx - S.x) * R.U[i] < 3) { const k = clamp(S.x + sign(R.U[i]) * 3 - S.tx, -140 * dt, 140 * dt); S.tx += k; S.carry = (S.carry || 0) + k; } }
  S.vx = t * R.U[i]; S.speed = max(4, t * R.V[i]);
  if (into > EDGE.free && abs(nx) > 0.5) { if (S.time - W.hitAt > 0.3) { S.stumble = { at: S.time, side: sign(nx) || 1 }; ev.push({ wobble: true, scrape: true }); say(S, 'brush', r1(S.x), r1(S.y), stone ? 1 : 0); } W.hitAt = S.time; }
}
export const sledOff = (k, i) => { const q = SLEDS[k]; let t = 0; for (let j = 0; j < 12; j++) t += R.K[max(0, i - 2 - j)]; return clamp(q.keep * 1 - q.swing * clamp(t / 7, -1, 1), -(R.W[i] - 3.4), R.W[i] - 3.4); };
const POLES = G.across.filter(q => q[0] >= G.race).map(([b, u, o, h]) => { const i = iOf(b, u); return [i, low(i) * o, h / 2 - 4.6]; });
const POSTS = POLES.flatMap(([i, c, m]) => [-1, 1].map(s => spot3(i, c + s * (m + 4.6))));
const keeps = (W, k, i) => { let o = sledOff(k, i); const q = W.sleds[k]; for (const [j, c, m] of POLES) { const f = ss(16, 6, abs(i - j)); if (f > 0) o = lerp(o, clamp(o, c - m, c + m), f); } for (const z of W.sleds) if (z !== q && z.out && z.d > q.d - 6 && z.d < q.d + 55) o = -z.out.side * (R.W[i] - 4.4); const h = W.lie; if (h && h.d > q.d - 6 && h.d < q.d + 60) o = (abs(h.o) > 2 ? -sign(h.o) : sign(q.o - h.o) || 1) * (R.W[i] - 4.4); return o; };
const FIRST = [[17, 58], [15.5, 46], [7.5, 60], [16, 34], [0, 61]], AFTER = [[12.5, 41], [9.5, 24], [16.5, 22], [18, 38], [0, 5]];
const FIN = R.D[atD2(G.fin)], LANES = [-6.5, 6.5, -9, 9, 0], WIDE = [-12, 12, -13, 13, -12.5];
function atD2(y) { let i = 0; while (i < R.n - 1 && R.Y[i] < y) i++; return i; }
const round = (x, o, mid) => (abs(mid + o - x) >= 10 ? o : abs(x - mid) < 6 ? x - mid + sign(o) * 11 : x - mid - sign(x - mid) * 14);
function pullUp(S, W, q, k, dt) {
  if (!q.home) { const L = S.ended ? AFTER : FIRST, side = sign(q.x - R.X[atD2(G.fin)] || LANES[k]) || 1, mid = R.X[atD2(G.fin + 40)], free = (n, s) => !W.sleds.some(z => z.home && hypot(z.home.X - mid - s * L[n][0], z.home.Y - G.fin - L[n][1]) < 8) && !(S.ended && abs(S.x - mid - s * L[n][0]) < 9 && L[n][1] > 16); let n = 0, s = side; for (const [a, b] of [[0, side], [1, side], [0, -side], [1, -side], [2, side], [2, -side], [3, side], [3, -side], [4, side]]) if (free(a, b)) { n = a; s = b; break; }
    const X = mid + s * L[n][0], Y = G.fin + L[n][1], v = max(38, q.v), T = 2.1 * hypot(X - q.x, Y - q.y) / v; q.home = { L: S.ended ? 1 : 0, n, s, x0: q.x, y0: q.y, X, Y, T, t: 0, a0: q.a }; say(S, 'home', k); if (!S.ended && !W.cut) W.cut = { at: S.time, x: q.x, y: q.y, v: q.v }; }
  const h = q.home; if (h.t >= h.T) { q.v = 0; return; } h.t = min(h.T, h.t + dt); const f = h.t / h.T, y = lerp(h.y0, h.Y, 1 - (1 - f) ** 2.1), x = lerp(h.x0, h.X, ss(0.08, 0.92, f)), v = hypot(x - q.x, y - q.y) / max(dt, 1e-4), go = Math.atan2(x - q.x, max(0.02, y - q.y)) + 1.05 * h.s * ss(0.62, 0.95, f);
  q.x = x; q.y = y; q.v = v; q.a += (clamp(go, -1.35, 1.35) - q.a) * (1 - Math.exp(-11 * dt)); q.d += v * dt; q.i = atD(q.d, q.i); q.o = 0; q.push = 0;
}
export function race(S, W, dt, ev = []) {
  if (W.go == null) { if (W.i > iOf(G.race - 2, 0.42)) { W.go = S.time; say(S, 'race'); } else return; }
  const mine = R.D[W.i];
  W.sleds.forEach((q, k) => {
    before(q); const T = SLEDS[k];
    if (q.out) { if (S.y < q.y + 105 || S.time - q.out.at < 4) { spilt(S, W, q, dt); return; } q.out = null; q.white = 1; q.v = 0; q.a = Math.atan2(R.U[q.i], R.V[q.i]); q.sx = q.sy = q.tx = q.ty = q._sx = q._sy = q._tx = q._ty = null; }
    if (q.home || q.d >= FIN) { pullUp(S, W, q, k, dt); return; }
    if (W.lie && W.lie.d > q.d - 2 && W.lie.d < q.d + 20 && abs(W.lie.o - q.o) < 7) q.v = max(12, q.v - 110 * dt); else if (q.over > 0) { q.over -= dt; q.v = max(0, q.v - 90 * dt); } else { const gap = mine - q.d; q.v += clamp((k === SLEDS.length - 1 && q.by && !S.ended && gap > 0 && gap < 60 ? clamp(W.v + (gap - 13) * 2, 20, 90) : T.v + (T.last || 12) * ss(FIN - 190, FIN - 90, q.d)) - q.v, -70 * dt, 60 * dt); }
    q.d += q.v * (1 - 0.12 * abs(R.K[atD(q.d, q.i || 0)])) * dt; const i = q.i = atD(q.d, q.i || 0), o = lerp(keeps(W, k, i), clamp(S.ended ? round(S.x, WIDE[k], R.X[i]) : LANES[k], 4 - R.W[i], R.W[i] - 4), ss(FIN - 215, FIN - 130, q.d)), go = min(S.ended ? 17 : W.lie ? 34 : 26, 0.7 * q.v) * dt, to = clamp(o - q.o, -go, go); q.o += to; q.turn = (q.turn || 0) + (Math.atan2(-to, max(12, q.v) * dt) - (q.turn || 0)) * (1 - Math.exp(-9 * dt)); q.push = (q.push || 0) * Math.exp(-2 * dt); let a;
    [q.x, q.y, a] = alongAt(q.d, clamp(q.o + q.push, -(R.W[i] - 3), R.W[i] - 3), i); const b = max(1, i - 4), f = clamp((q.d - R.D[i - 1]) / ((R.D[i] - R.D[i - 1]) || 1), 0, 1); q.a = a - lerp(R.K[b - 1], R.K[b], f) * 0.45 * (T.swing / 8) + 0.8 * q.turn;
    if (S.ended) return;
    if (!q.by && mine > q.d + 7) { q.by = 1; if (q.white) return; q.n = 1; W.passed++; say(S, 'by', k, r1(S.x), r1(S.y)); ev.push({ pin: { text: W.passed === SLEDS.length ? 'All five!' : `${W.passed} of ${SLEDS.length}`, tone: 'good', x: r1(S.x + (S.x > 50 ? -17 : 17)), y: r1(S.y + min(44, S.speed * 0.5) + (S.time - (W.count ?? -9) < 0.8 ? 9 : 0)), secs: W.passed === SLEDS.length ? 2.2 : 1.5 } }); W.count = S.time; }
    else if (q.by && q.d > mine + 9) { q.by = 0; if (q.n) { q.n = 0; W.passed--; say(S, 'lost', k, r1(q.x), r1(q.y)); } }
  });
}
export function comeIn(S) { const W = structuredClone({ ...S.world, ev: [] }); W.go ??= 0; let n = 0, last = FIN + 99; const top = S.y - 82; for (const [q] of W.sleds.map((q, k) => [q, k]).filter(([q]) => !q.home && q.d < FIN).sort((a, b) => b[0].d - a[0].d)) { if (q.out && q.y > top) continue; if (q.out) { q.out = null; q.white = 1; q.sx = q.tx = null; } const d = min(last - 23, FIN - 98 - 25 * n); if (q.d < d || (q.d > last - 20 && last < FIN - 80)) { q.d = d; q.i = atD(d, q.i); q.v = 66; for (const k of MOVES) q['_' + k] = null; } last = q.d; n++; } return W; }
const RISES = 4.6;
function spilt(S, W, q, dt) {
  const e = q.out, t = S.time - e.at, f = 1 - Math.exp(-2.6 * t); q.v = max(0, q.v - 46 * dt); q.d += q.v * dt; const i = q.i = atD(q.d, q.i || 0), m = R.W[i] - 3.6, d = q.d + e.far * (1 - Math.exp(-2.2 * t)), j = atD(d, i), w = R.W[j] - 2.4;
  q.o += (e.side * m - q.o) * (1 - Math.exp(-2.4 * dt)); [q.x, q.y] = alongAt(q.d, clamp(q.o, -m, m), i); [q.sx, q.sy] = alongAt(d, clamp(lerp(e.o, e.side * w, f), -w, w), j);
  if (e.two) { const f = 1 - Math.exp(-6 * t), z = q.d + 14.5 * f, n = atD(z, i), w = R.W[n] - 3.6; [q.tx, q.ty] = alongAt(z, clamp(q.o - e.side * 6 * f, -w, w), n); }
  const ux = -R.V[i] * e.side * 0.6 + R.U[i] * 0.8, uy = R.U[i] * e.side * 0.6 + R.V[i] * 0.8, near = 11 * clamp(t / 0.09, 0, 1), P = (e.past ||= [0, 0, 0]);
  for (const [n, a, b] of [[0, 'x', 'y'], [1, 'sx', 'sy'], [2, 'tx', 'ty']]) { if (q[a] == null) continue; const dx = q[a] + ux * P[n] - S.x, dy = q[b] + uy * P[n] - S.y, w = dx * ux + dy * uy, c = dx * dx + dy * dy - near * near; if (c < 0 && t < 1.3) P[n] += -w + sqrt(w * w - c); q[a] += ux * P[n]; q[b] += uy * P[n]; }
  if (t < RISES) for (const [n, a, b] of [[0, 'x', 'y'], [1, 'sx', 'sy'], [2, 'tx', 'ty']]) if (q[a] != null) for (const [k, [px, py]] of POSTS.entries()) { const r = n === 1 ? 4.8 : 4.3, dx = q[a] - px, dy = q[b] - py; if (abs(dy) > 9 || dx * dx + dy * dy > r * r) continue; const i = q.i, u = -R.V[i], v = R.U[i], c = dx * u + dy * v, l = dx * R.U[i] + dy * R.V[i], s = (e.round ||= {})[n * 99 + k] ||= sign(c) || 1, m = s * sqrt(max(0, r * r - l * l)) - c; if (m * s > 0) { q[a] += u * m; q[b] += v * m; } }
  if (t > RISES && q.sx != null && !e.two) { const x = q.sx - q.x - (e.rx || 0), y = q.sy - q.y - (e.ry || 0), l = hypot(x, y); if (l > 10.5) { const k = 17 * min(1, (t - RISES) / 0.3) * dt / l; e.rx = (e.rx || 0) + x * k; e.ry = (e.ry || 0) + y * k; e.ran = (e.ran || 0) + 17 * dt; } q.x += e.rx || 0; q.y += e.ry || 0; }
  if (!q.by && R.D[W.i] > q.d + 7) q.by = 1;
}
export function lands(t) {
  const n = PLOWS.on.length, one = PLOWS.stay + PLOWS.over, all = one * (2 * n - 2), [e, z] = PLOWS.ends; t = max(0, t) % all; let k = Math.floor(t / one), q = (t - k * one) / PLOWS.stay; const leg = k => (k < n ? k : 2 * n - 2 - k) % n;
  const at = (k, q) => { const b = leg(k), i = iOf(G.plow + 1 + b, lerp(z, e, q)); return spot3(i, low(i) * PLOWS.on[b] * R.W[i] * PLOWS.side); };
  if (q <= 1) return [...at(k, q), 1]; const p = at(k, 1), m = at((k + 1) % (2 * n - 2), 0), w = (q - 1) * PLOWS.stay / PLOWS.over, f = w * w * (3 - 2 * w); return [lerp(p[0], m[0], f), lerp(p[1], m[1], f), max(0, 1 - 6 * min(w, 1 - w))];
}

const MOVES = ['x', 'y', 'a', 'sx', 'sy', 'tx', 'ty', 'lx', 'ly'], before = q => { for (const k of MOVES) if (q[k] != null) q['_' + k] = q[k]; };
export const drawn = (q, f) => { const o = { ...q }; for (const k of MOVES) { const v = q['_' + k]; if (v == null || q[k] == null) continue; let d = v - q[k]; if (k === 'a') d -= 2 * PI * Math.round(d / (2 * PI)); if (abs(d) < 6) o[k] = q[k] + d * f; } return o; };
function plowing(S, W, dt) {
  if (!W.plow) { if (W.i < iOf(G.plow - 3, 0.3)) return; W.plow = { at: S.time, d: PLOWD, x: 0, y: 0, a: 0, lx: 0, ly: 0, on: 0 }; say(S, 'plow'); }
  const p = W.plow; if (p.x) before(p); p.d -= PLOW.v * dt; const i = atD(p.d, iOf(G.plow, 0.5)); let a; [p.x, p.y, a] = alongAt(p.d, lane(p.d, i) * PLOW.off, i); a += Math.atan((lane(p.d + 1, i) - lane(p.d - 1, i)) * PLOW.off / 2); p.a = a > 0 ? a - PI : a + PI; p.i = i; [p.lx, p.ly, p.on] = lands(S.time - p.at - PLOWS.first);
}
function clear(S, W, dt) {
  const p = W.plow; if (!p) return 0; const dx = S.x - p.x, dy = S.y - p.y, ux = sin(p.a), uy = cos(p.a), along = dx * ux + dy * uy, side = dx * uy - dy * ux, L = PLOW.long + 1.5, i = p.i, nx = R.V[i] * low(i), ny = -R.U[i] * low(i), open = sign(nx * uy - ny * ux) || 1, Z = PLOW.wide + (side * open > 0 ? (S.down > 0 ? PLOW.lies : PLOW.tall) : 1.5); if (abs(along) >= L || abs(side) >= Z) return 0; W.nose = along > L - 4 || -(S.vx * nx + S.speed * ny) > 56;
  const k = min(Z - open * side, max(70, S.down > 0 ? 0 : abs(S.vx) + 80) * dt); S.x += nx * k; S.y += ny * k; return Z - open * side;
}
function slides(S, i, s, least = 7, most = 15) {
  const f = S.fall; if (!f) return; const x = R.U[i] - R.V[i] * s * 0.30, y = max(0.2, R.V[i] + R.U[i] * s * 0.30), far = clamp((f.dist || 0) * 0.8, least, most) / hypot(x, y); f.dist = far * y; f.dx = x / y; f.slant = 0; f.t = clamp(2 * far * hypot(x, y) / max(24, f.v || 0), 0.35, 0.8); f.own = false; S.down = (f.up || 1.4) + f.t;
  const L = S.grooves, q = L && L[L.length - 1]; if (q && q.f === f) { q.x1 = q.x0 + f.dx * f.dist; q.y1 = q.y0 + f.dist; }
}
const apart = (q, far) => { for (let n = 0; n < 6; n++) { const d = q.d + q.v * q.v / 92 + far; if (!POLES.some(([j]) => abs(R.D[j] - d) < 7)) break; far += 3; } return far; };
const beside = (W, q) => { const z = W.sleds.find(z => z !== q && !z.out && !z.home && abs(z.d - q.d) < 24 && abs(z.o - q.o) > 3); return z ? sign(q.o - z.o) : 0; };
function meets(S, W, dt, ev, down) {
  if (W.go != null) for (let k = 0; k < W.sleds.length; k++) {
    const q = W.sleds[k]; if (q.x == null || q.home) continue;
    if (q.out) { if (S.time - q.out.at > 1.2) for (const [x, y, r] of [[q.x, q.y, 5.2], [q.sx, q.sy, 6.8], [q.tx, q.ty, 5.2]]) { if (x == null) continue; const dx = S.x - x, dy = S.y - y, l = hypot(dx, dy) || 1; if (l < r) { const m = min(r - l, 115 * dt); S.x += (abs(dx) < 0.3 ? -sign(W.off || 1) * R.V[W.i] : dx / l) * m; S.y += max(0, dy / l) * m; W.v *= 0.99; } } continue; }
    const dx = S.x - q.x, dy = S.y - q.y; if (hypot(dx, dy) > 12) continue;
    const ux = sin(q.a), uy = cos(q.a), along = dx * ux + dy * uy, side = dx * uy - dy * ux, L = SLED.long + SLED.her, Z = SLED.wide + SLED.her, e = (along / L) ** 2 + (side / Z) ** 2; if (e > 1) { if (e < 1.7) q.push = clamp((q.push || 0) - (sign(side) || 1) * 30 * (1.7 - e) * dt, -5, 5); continue; }
    let nx = along / L ** 2 * ux + side / Z ** 2 * uy, ny = along / L ** 2 * uy - side / Z ** 2 * ux; const l = hypot(nx, ny) || 1; nx /= l; ny /= l; const vx = q.v * ux, vy = q.v * uy, into = -((S.vx - vx) * nx + (S.speed - vy) * ny);
    const out = min((1 / sqrt(max(e, 0.04)) - 1) * hypot(dx, dy), 90 * dt) + 0.02; S.x += nx * out * 0.75; S.y += ny * out * 0.75; if (q.v < 14) { const s = -sign(q.o || W.off), f = 46 * dt; S.x -= R.V[W.i] * s * f; S.y += abs(R.U[W.i]) * f; const k = clamp(S.x - R.V[W.i] * s * 6 - S.tx, -90 * dt, 90 * dt); S.tx += k; S.carry = (S.carry || 0) + k; } else if (along < -L * 0.5 && into > 0) W.v = min(W.v, q.v * 1.02);
    if (S.time - q.hit < SLED.again || into < 2) continue; q.hit = S.time;
    const full = into > SLED.knock && S.time - (W.up ?? -9) > 1.2, h = hitAnimal(S, 'reindeer', { x: q.x, y: q.y }, ev, { vx, vy, ...(full ? { floor: SLED.knock * 0.5 } : { floor: 1e9, brush: 0.42 }) }); q.push = -sign(side) * (full ? 5 : 3) * (cos(q.a - Math.atan2(R.U[W.i], R.V[W.i])) || 1); q.over = 0.35; if (full) q.out = { at: S.time, side: beside(W, q) || (abs(W.off) > 2 ? -sign(W.off) : sign(q.push) || 1), o: q.o, far: apart(q, (k === 1 ? 23 : 14) + 0.12 * q.v), two: k === 1 ? 1 : 0, a: q.a, w: q.a - Math.atan2(R.U[q.i], R.V[q.i]) }; if (full) { q.sx = q.x; q.sy = q.y; if (k === 1) { q.tx = q.x; q.ty = q.y; } } say(S, 'sled', k, full ? 1 : 0, r1(q.x), r1(q.y)); W.v *= full ? 0.5 : 0.9;
    if (h.fall && down) { down(S, 'elk', { x: q.x, y: q.y, kind: 'reindeer' }, null, h); ev.push({ fall: { kind: 'reindeer', x: q.x, y: q.y }, hit: h.hit }); return; }
  }
  const p = W.plow; if (!p || S.down > 0) return;
  { const deep = clear(S, W, dt); W.rub = deep > 0 ? (W.rub || 0) + dt : max(0, (W.rub || 0) - dt); if (deep > 0) {
    if ((deep < (W.nose ? 0 : 4.6) && W.rub < 0.3) || S.time - (W.up ?? -9) < 3.2 || S.time - (W.thrown ?? -99) < 9) { if (S.speed < 40) { S.x += R.U[p.i] * 55 * dt; S.y += R.V[p.i] * 55 * dt; } if ((S.tx - S.x) * R.U[p.i] < 5) { const k = clamp(S.x + sign(R.U[p.i]) * 5 - S.tx, -160 * dt, 160 * dt); S.tx += k; S.carry = (S.carry || 0) + k; } if (S.time - W.hitAt > 0.4) { W.v *= 0.8; const s = low(p.i) * R.V[p.i] >= 0 ? 1 : -1; S.stumble = { at: S.time, side: s }; ev.push({ wobble: true, scrape: true }); say(S, 'plowed', 0); } W.hitAt = S.time; }
    else { W.thrown = S.time; say(S, 'plowed', 1); down(S, 'rock', { x: p.x, y: p.y }, null, null); const i = where(S.x, S.y, W.i)[0]; W.toss = { at: S.time, o: -low(p.i) * (R.W[i] - 4) }; slides(S, i, -low(p.i), W.nose ? 3 : 6, W.nose ? 3 : 9); ev.push({ fall: { kind: 'rock', x: S.x, y: S.y } }); return; }
  } }
  if (S.time - p.at > PLOWS.first - 0.1 && p.on > 0.8 && hypot(S.x - p.lx, S.y - p.ly) < PLOW.r && S.time - W.white > 2.2 && S.time - (W.up ?? -9) > 1.6) { W.white = W.pelted = S.time; W.peltSide = sign(S.x - p.lx) || 1; W.whites++; W.v *= PLOW.slow; S.stumble = { at: S.time, side: sign(S.x - p.lx) || 1 }; ev.push({ wobble: true }); say(S, 'white', r1(S.x), r1(S.y)); }
}
export const struck = S => S.world.ev.filter(e => e[1] === 'sled').map(e => ({ k: 'sled', x: e[4], y: e[5] }));
export const WAIT = 4700;
export const spot = S => G.road - 60;
export function afresh(S) { const W = S.world; W.i = where(S.x, S.y)[0]; W.v = max(50, S.speed || 0); W.h = Math.atan2(S.vx || 0, max(20, S.speed || 0)); W.go = null; W.plow = null; W.thrown = -99; }
export const strings = () => ({ all: 0, items: [] });
export const words = () => null;
export const tally = (S, most = 0) => { const n = S.world.passed; return { label: 'Sleds passed', n, text: `${n} of ${SLEDS.length}`, best: !most ? '' : most > n ? 'best ' + most : most === n ? 'your best' : 'new best' }; };
