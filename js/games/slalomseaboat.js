import { MORE } from './slalomsealong.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;
const say = (W, S, k, ...a) => W.ev.push([S.time, k, ...a]);

export const HULL = { long: 46, half: 7.6 };
export const TOW = {
  fed: 3, surge: 16, rope: 50,
  lean: 5.2, edge: 175,
  pull: 250, drag: 0.35, air: 0.12, slack: 0.5, give: 0.45,
  crest: 11.5, near: [4, 17], reach: 12.5, clear: 6.5,
  great: 0.92, small: 0.64,
  room: 10.5, bump: 0.5, wait: 0.58, over: 1.3,
};
const down = L => L.map(([x, y]) => [x, y + MORE]);
export const FLEET = [
  { v: 84, win: 2062, off: 2172, side: 1, way: [[206, 1450], [170, 1508], [132, 1576], [94, 1642], [58, 1702], [38, 1760], [42, 1820], [60, 1880], [66, 1940], [50, 1994], [28, 2036], [40, 2078], [58, 2112], [50, 2154], [22, 2198], [-10, 2236], [-46, 2276], [-90, 2310]] },
  { v: 92, meet: 2306, win: 2880, off: 2984, side: -1, way: [[230, 2150], [186, 2222], [144, 2290], [106, 2344], [72, 2396], [44, 2452], [34, 2516], [42, 2584], [60, 2652], [68, 2720], [56, 2780], [58, 2826], [72, 2864], [56, 2906], [40, 2938], [54, 2978], [90, 3022], [124, 3060], [166, 3096], [196, 3120]] },
  { v: 100, meet: 3118, way: [[-130, 2962], [-86, 3034], [-44, 3102], [-6, 3156], [28, 3208], [58, 3256], [66, 3312], [54, 3376], [36, 3440], [32, 3500], ...down([[44, 2212], [56, 2264], [56, 2322], [68, 2358], [77, 2388], [82, 2418], [82, 2454], [82, 2480]])] },
];
const tracked = WAY => {
  const L = [], n = 24, P = i => WAY[clamp(i, 0, WAY.length - 1)]; let s = 0, was = null;
  for (let i = 0; i < WAY.length - 1; i++) for (let k = 0; k < n; k++) {
    const t = k / n, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)], q = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3), x = q(0), y = q(1);
    if (was) s += Math.hypot(x - was[0], y - was[1]); L.push([s, x, y]); was = [x, y];
  }
  return L;
};
const TRACKS = FLEET.map(b => tracked(b.way));
const find = (n, j, v) => { const TRACK = TRACKS[n]; let a = 0, b = TRACK.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (TRACK[m][j] <= v) a = m; else b = m; } const p = TRACK[a], q = TRACK[b], f = clamp((v - p[j]) / (q[j] - p[j] || 1), 0, 1); return [lerp(p[0], q[0], f), lerp(p[1], q[1], f), lerp(p[2], q[2], f)]; };
export const mile = (y, n = 0) => find(n, 2, y)[0], trackX = (y, n = 0) => find(n, 2, y)[1];
export const boatAt = (s, n = 0) => { const [, x, y] = find(n, 0, s), [, X, Y] = find(n, 0, s + HULL.long), a = Math.atan2(X - x, Y - y); return { x, y, a, bx: x + HULL.long * Math.sin(a), by: y + HULL.long * Math.cos(a) }; };
export const SEEN = 1436, SOON = 330, MET = 58, OFF = 2366 + MORE, BERTH = 2406 + MORE;
export const LIP = 2408 + MORE;
export const FLING = { lo: 0.92, hi: 1.46, from: 2316 + MORE };
export const SHELVES = [[2214, 2290, 1], [3022, 3100, -1]];
export const BELLS = [[91, 1916, 1, 0], [6, 2056, -1, 0], [6, 2520, -1, 1], [95, 2700, 1, 1], [94, 3322, 1, 2], [7, 3484, -1, 2], [93, 3640, 1, 2]];
export const HUNG = 4, hungAt = i => BELLS[i][0] + BELLS[i][2] * HUNG;
export const BARS = [[1985, -14, 114, 5, 0], [2612, -14, 114, 5, 1], [2790, -14, 114, 5, 1], [3376, -14, 114, 5, 2]];
export const BERGS = [[8, 1782, 8, 0], [92, 2430, 8, 1], [8, 2862, 8, 1]];
export const BIG = [0, 3300, 40];

export const boats = W => [...(W.old || []), W.boat, W.next].filter(Boolean);
const goHome = (S, W, B, dt) => {
  if (B.st !== 'free') return; const last = B.i === FLEET.length - 1, left = last ? mile(BERTH, B.i) - B.s : 1e3; B.v += (Math.min(W.sunk && !last ? 118 : 104, Math.sqrt(Math.max(0, 118 * (left - 0.5))) + 1.5) - B.v) * Math.min(1, dt * 6); B.s += B.v * dt;
  if (left < 1) { B.st = 'home'; B.v = 0; B.at = S.time; say(W, S, 'moored'); }
};
const comeIn = (B, W, from, meet, dt) => { const s = mile(meet + MET, B.i) * clamp((W.y - from) / (meet - from), 0, 1.2), v = clamp((s - B.s) / Math.max(dt, 1e-3), 0, 190); B.v += (v - B.v) * Math.min(1, dt * 12); B.s += B.v * dt; };
export function boatStep(S, W, dt) {
  let B = W.boat; if (!B) { if (!(S.y > SEEN) || W.st === 'snow') return; B = W.boat = { i: 0, s: 0, v: 90, st: 'come' }; say(W, S, 'boat', 0); }
  if (B.st === 'come' && B.i === 0) { if (W.sunk) { B.st = 'free'; say(W, S, 'gone'); } else comeIn(B, W, SEEN, W.meet, dt); }
  const n = B.i + 1; if (!W.next && FLEET[n] && W.y > FLEET[n].meet - SOON) { W.next = { i: n, s: 0, v: 90, st: 'come' }; say(W, S, 'boat', n); }
  if (W.next) comeIn(W.next, W, FLEET[n].meet - SOON, FLEET[n].meet, dt);
  goHome(S, W, B, dt); if (W.old) for (const b of W.old) goHome(S, W, b, dt);
}
export const boatFor = (W, i) => boats(W).find(b => b.i === i) || null;
export const broken = (W, [y, , , , i]) => { const B = boatFor(W, i); return !!B && boatAt(B.s, i).by > y; };

export function takeRope(S, W) { const B = W.boat, T = boatAt(B.s, B.i), d = Math.abs(T.x - W.x); B.st = 'tow'; B.v = Math.max(70, W.v); let L = Math.hypot(d, T.y - W.y); for (let i = 0; i < 8; i++) L = Math.max(d / 0.89, T.y - W.y + TOW.give * (L - Math.sqrt(Math.max(0, L * L - d * d)))); return { len: L, bars: {}, at: S.time, i: B.i, x0: W.x }; }
export function inside(W, clear, dt, edge) {
  let lo = edge, hi = 100 - edge; for (const [x, y, k] of BELLS) { const near = 1 - Math.max(0, Math.abs(y - W.y) - 9) / 30; if (near > 0) { if (k > 0) hi = Math.min(hi, x - clear + 12 * (1 - near)); else lo = Math.max(lo, x + clear - 12 * (1 - near)); } }
  { const near = 1 - Math.max(0, Math.abs(BIG[1] + 6 - W.y) - 24) / 60; if (near > 0) lo = Math.max(lo, (BIG[0] + BIG[2] + 12) * ss(near)); }
  const soon = W.x + W.vx * 0.075; if (W.vx < 0 ? soon < lo : soon > hi) W.vx *= Math.max(0, 1 - 14 * dt);
  if (W.x < lo) W.x = Math.min(lo, W.x + 70 * dt); else if (W.x > hi) W.x = Math.max(hi, W.x - 70 * dt);
}
const from = W => W.x - trackX(W.y, W.boat ? W.boat.i : 0);
export function crestAhead(W) {
  const d = from(W), v = W.vx; if (Math.abs(v) < 22) return null; const t = Math.min(...[-1, 1].map(k => (k * TOW.crest - d) / v).filter(t => t > -0.06)); return t < 9 ? t : null;
}
export const barAhead = (y, far = 78) => BARS.find(b => b[0] > y + 2 && b[0] < y + far) || null;
export function airOff(W) {
  const d = from(W), going = clamp((Math.abs(W.vx) - 12) / 26, 0, 1), d2 = Math.min(Math.abs(d - TOW.crest), Math.abs(d + TOW.crest));
  return lerp(TOW.small, TOW.great, going * (1 - ss((d2 - TOW.near[0]) / (TOW.near[1] - TOW.near[0]))));
}
export const iceIn = (W, b) => (b ? (b[0] - b[3] - W.y) / Math.max(30, W.v) : 9);
export const clears = (W, b, air = airOff(W)) => iceIn(W, b) > 0 && iceIn(W, b) + 2 * b[3] / Math.max(30, W.v) + 0.05 < air;
export function spring(S, W) {
  const R = W.ride, air = airOff(W), on = air > 0.7;
  R.leaps = (R.leaps || 0) + 1; if (on) R.great = (R.great || 0) + 1; say(W, S, 'wave', r1(W.x), r1(W.y), on ? 2 : 1); return air;
}
export function towStep(S, W, dt, ev) {
  const R = W.ride, B = W.boat, F = FLEET[B.i], flying = S.air > 0;
  R.surge = Math.max(0, R.surge - 11 * dt); R.slow = Math.max(0, (R.slow || 0) - dt / TOW.over); B.v += ((F.v + TOW.fed * W.n + R.surge) * (1 - TOW.wait * Math.min(1, 1.6 * R.slow)) - B.v) * Math.min(1, dt * (R.slow ? 6 : 2.4)); B.s += B.v * dt;
  const T = boatAt(B.s, B.i), L = R.len += (TOW.rope - R.len) * Math.min(1, dt * 1.6), y0 = W.y;
  const edge = clamp((S.tx - 50) * TOW.lean, -TOW.edge, TOW.edge) * (flying ? TOW.air : 1);
  W.vx += (edge - TOW.pull * (flying ? TOW.slack : 1) * (W.x - T.x) / L - TOW.drag * W.vx) * dt; W.x += W.vx * dt; inside(W, TOW.clear, dt, 5);
  const d = clamp(W.x - T.x, -0.9 * L, 0.9 * L); W.x = T.x + d;
  const back = T.y - L + TOW.give * (L - Math.sqrt(L * L - d * d)), on = B.v * Math.cos(T.a); W.v += (clamp(on + 3.4 * (back - y0), 60, on + 36) - W.v) * Math.min(1, dt * 6); W.y += W.v * dt;
  R.edge = edge / TOW.edge;
  while (R.j < BELLS.length && W.y >= BELLS[R.j][1]) { const [x, , k] = BELLS[R.j], hit = (W.x - x) * k > -TOW.reach; if (hit) { W.n++; (W.got = W.got || [])[R.j] = 1; B.n = (B.n || 0) + 1; R.surge = TOW.surge; } say(W, S, hit ? 'ding' : 'past', R.j, W.n, r1(W.x)); R.j++; if (ev && R.j === BELLS.length - 1) ev.push({ mark: S.y }); }
  const bump = (i, y) => { R.surge = 0; R.slow = 1; W.v *= TOW.bump; R.bumps = (R.bumps || 0) + 1; say(W, S, 'bump', i, r1(W.x), y); };
  BARS.forEach(([y, x0, x1, deep, n], i) => {
    if (n !== B.i || R.bars[i] || W.y < y - deep) return;
    if (flying) { if (W.y > y + deep - 1) { R.bars[i] = 1; W.over = (W.over || 0) + 1; say(W, S, 'over', i, r1(W.x), y, W.over); } return; }
    if (W.y > y + deep) { R.bars[i] = 1; return; }
    if (W.x > x0 - 1 && W.x < x1 + 1 && Math.abs(W.x - trackX(y, n)) > TOW.room) { R.bars[i] = 2; bump(i, y); }
  });
  BERGS.forEach(([x, y, r, n], i) => { const k = 'b' + i; if (n !== B.i || R.bars[k] === 2) return; const dx = W.x - x, dy = W.y - y, q = Math.hypot(dx, dy); if (q < r + 3) { R.bars[k] = 2; W.vx = Math.sign(50 - x) * 60; bump(100 + i, y); } });
  if (B.i === 2) waveStep(S, W, dt);
  const F1 = W.next && !R.called && F.off && W.y > F.win - 30; if (F1) { R.called = 1; say(W, S, 'now', B.i); }
  if (!F.off && T.y > OFF) { B.st = 'free'; R.free = S.time; say(W, S, 'letgo', r1(W.x), r1(W.y)); }
}
export const THROW = { good: 34, left: 0.14, bend: 0.8, last: 12 };
export const swung = W => W.vx * FLEET[W.boat.i].side;
export const throws = S => { const W = S.world, R = W.ride, F = W.boat && FLEET[W.boat.i]; if (!R || !R.boat || !F || !F.off || W.fly || R.free || W.y <= F.win) return false; return (!(S.air > 0) && swung(W) > THROW.good) || W.y > F.off - THROW.last; };
export function letGo(S, W) {
  const B = W.boat, N = FLEET[B.i + 1], k = swung(W), far = N.meet - W.y;
  B.st = 'free'; W.v = clamp(W.v + 6 + 0.12 * Math.max(0, k), 70, 124); const air = far / W.v + THROW.left;
  const to = clamp(lerp(W.x + W.vx * 0.6 * Math.max(0.4, air), trackX(N.meet + 20, B.i + 1), 0.45), 10, 90);
  W.fly = { at: S.time, y: W.y, x: W.x, q: 2, air, tx: S.tx, vx: (to - W.x) / Math.max(0.4, air) }; W.vx = W.fly.vx; W.shelf = B.i; W.flights = (W.flights || 0) + 1; say(W, S, 'letgo', r1(W.x), r1(W.y), 2); return air;
}
export function between(S, W, dt) {
  const R = W.ride, G = W.fly, N = FLEET[W.next ? W.next.i : W.boat.i + 1], [y0, y1] = SHELVES[W.shelf], ice = W.y > y0 + 2 && W.y < y1 - 1;
  if (S.air > 0) { const want = G.vx + clamp((S.tx - G.tx) * THROW.bend, -40, 40); W.vx += clamp(want - W.vx, -150 * dt, 150 * dt); W.wet = false; }
  else { W.wet = !ice; const want = clamp((S.tx - W.x) * 4, -70, 70); W.vx += clamp(want - W.vx, -260 * dt, 260 * dt); W.v += ((ice ? 78 : 70) - W.v) * Math.min(1, dt * 1.6); if (ice && !G.on) { G.on = S.time; say(W, S, 'shelfon', r1(W.x), r1(W.y)); } if (!ice && G.on && !G.went) { G.went = S.time; say(W, S, 'off', r1(W.x), r1(W.y)); } }
  W.x += W.vx * dt; if (W.x < 6 || W.x > 94) { W.x = clamp(W.x, 6, 94); W.vx = 0; } W.y += W.v * dt; R.edge = 0;
  if (W.y >= N.meet && W.next) {
    (W.old = W.old || []).push(W.boat); W.boat = W.next; W.next = null; W.fly = null; const j = R.j; W.ride = { boat: true, y0: W.y, j, surge: G.q === 2 ? 22 : 4, v0: W.v, vx0: W.vx, bumps: R.bumps, leaps: R.leaps, great: R.great, ...takeRope(S, W) }; while (W.ride.j < BELLS.length && BELLS[W.ride.j][3] < W.boat.i) W.ride.j++; W.wet = !(S.air > 0); say(W, S, 'rope', r1(W.x), G.q);
  }
}
export const WAVE = { crack: 3112, from: 3330, gap: [28, 5], by: [3440, 3690], bell: 2.5 };
function waveStep(S, W, dt) {
  if (!W.roll && W.y > WAVE.crack) { W.roll = { at: S.time }; say(W, S, 'crackberg'); }
  if (W.roll && !W.wave && W.y > WAVE.from) { W.wave = { at: S.time, gap: 16 }; say(W, S, 'wave0'); }
  if (W.wave) { const V = W.wave, to = lerp(WAVE.gap[0], WAVE.gap[1], ss((W.y - WAVE.by[0]) / (WAVE.by[1] - WAVE.by[0]))) + WAVE.bell * (W.boat.n || 0) * (1 - ss((W.y - 3600) / 90)) - 17 * Math.min(1, W.ride.slow || 0); V.gap += clamp((to - V.gap) * 2.6, -40, 30) * dt; V.gap = Math.max(4, V.gap); }
}
export function glide(S, W, dt) {
  waveStep(S, W, dt);
  const e = S.time - W.ride.free, want = clamp((lerp(S.tx, 50, ss((W.y - 2290 - MORE) / 56)) - W.x) * 4.6, -80, 80); W.vx += clamp(want - W.vx, -330 * dt, 330 * dt); W.x = clamp(W.x + W.vx * dt, 5, 95);
  const lane = 7.4 + 26 * (1 - ss((W.y - 2330 - MORE) / 48)); if (Math.abs(W.x - 50) > lane) W.x -= Math.sign(W.x - 50) * Math.min(Math.abs(W.x - 50) - lane, 70 * dt);
  W.v += (lerp(84, 70, ss(e / 1.3)) - W.v) * Math.min(1, dt * 2.6); W.y += W.v * dt; S.tx += (W.x - S.tx) * Math.min(1, dt * 5) * ss((W.y - 2310 - MORE) / 60);
}
export const flung = y => (y == null ? 0.42 : lerp(FLING.lo, FLING.hi, ss((y - FLING.from) / (LIP - 4 - FLING.from))));
export function towTo(S) {
  const W = S.world, R = W.ride; if (W.y > 2306 + MORE || R.free) return 50; if (W.fly) return trackX((FLEET[W.boat.i + 1] || FLEET[W.boat.i]).meet + 20, Math.min(FLEET.length - 1, W.boat.i + 1));
  const F = FLEET[W.boat.i], g = BERGS.find(b => b[3] === W.boat.i && b[1] > W.y - 4 && b[1] < W.y + 80), b = BELLS[R.j]; if (g) return g[0] < 50 ? 78 : 22;
  if (!b || b[3] !== W.boat.i) return F.off ? 50 + 34 * F.side * (W.y > F.win - 24 ? 1 : W.vx * F.side > -10 ? 1 : -1) : 50; const near = (b[1] - W.y) / Math.max(40, W.v); return near < 1.15 ? 50 + 38 * b[2] : 50 - 26 * b[2] * (near < 2.2 ? 1 : 0);
}
