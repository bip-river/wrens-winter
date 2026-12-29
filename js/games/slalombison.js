import { Solids, goes, wayRound } from './slalomsolid.js';

const { sin, cos, abs, min, max, hypot, atan2, PI } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const spin = a => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI, hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const FLAT = 0.8, METER = 6.8;
export const SIZE = { bull: 1, cow: 0.84, young: 0.66 };
export const IDLE = 0, LOOKS = 1, WARNS = 2, RUSH = 3, CHARGE = 4, STOPS = 5, HOME = 6, ASIDE = 7;
export const FEEDS = 0, CHEWS = 1, WALKS = 2, SHAKES = 3, LIES = 4;
export const WILD = { looks: 210, warns: 140, aside: 30, rush: [58, 30, 0.42], close: 25, soon: 0.3, up: 74, down: 88, top: 84, hers: 1.17, turn: [2.6, 1.25], lasts: 2.5, far: 150, reach: 2.4, stays: 2.6, side: 1.85 };
const PARTS = [[-5.6, 1.9], [-1.8, 2.4], [2.3, 2.8], [5.9, 2.4], [9, 1.4]];
export const partsOf = e => { const s = sin(e.a), c = cos(e.a) * FLAT, k = SIZE[e.kind]; return PARTS.map(([m, r]) => [e.x + s * m * k, e.y + c * m * k, r * k]); };
export const MOODS = { cross: { warns: 190, close: 1.45, lasts: 1.5, shows: 0 }, show: { warns: 140, close: 0.4, lasts: 1, shows: 3 } };
export function moodsOf(list, r) { const M = {}, G = list.flatMap((q, i) => (q[5] ? [i] : [])), one = r.of(G); for (const i of G) M[i] = i === one || r() < 0.3 ? 'cross' : 'show'; return M; }
const soaked = (world, e, x = 0, y = 0) => { const P = partsOf(e), n = P[4]; return P.reduce((k, [a, b]) => k + (world.wet(a + x, b + y) ? 1 : 0), world.wet(n[0] + sin(e.a) * n[2] + x, n[1] + cos(e.a) * n[2] * FLAT + y) ? 1 : 0); };
export const near = (e, x, y) => partsOf(e).reduce((d, [a, b, r]) => min(d, hypot(x - a, (y - b) / FLAT) - r), 99);

export const newHerd = (list, moods = null) => list.map(([x, y, a, kind, k = FEEDS, guard = 0], i) => ({ ...(moods && guard && { mood: moods[i] }), x, y, a, v: 0, s: IDLE, t: -9, k, until: 1 + 5 * hash(i * 7.7), n: 0, hx: x, hy: y, kind, guard, lies: k === LIES ? 1 : 0, bluff: 0, spd: 60, paw: 0, hot: 0 }));

const LYING = 3.6;
const RUNG = [[FEEDS, 7, 6], [CHEWS, 2.4, 2], [WALKS, 1.6, 1.4], [FEEDS, 6, 6], [SHAKES, 1.3, 0.2], [FEEDS, 7, 5], [WALKS, 1.6, 1.6], [CHEWS, 3, 2]];
export function herdStep(H, her, T, dt, world, tell = () => {}, hit = null) {
  const fallen = her.lies ? [[...her.lies, LYING]] : [];
  for (let i = 0; i < H.length; i++) {
    const e = H[i]; if (abs(e.y - her.y) > 330) continue; const W = WILD, m = MOODS[e.mood], k = SIZE[e.kind], dx = her.x - e.x, dy = (her.y - e.y) / FLAT, d = hypot(dx, dy), past = T - e.t, to = atan2(dx, dy);
    e.spd += (max(her.v, 20) - e.spd) * min(1, 1.6 * dt); let v = 0, want = e.a, turn = 0.7; const go = s => { e.s = s; e.t = T; };
    if (e.s === IDLE || e.s === LOOKS) {
      const far = e.guard ? W.looks : 52 + 46 * hash(i * 5.3), sees = her.y < e.y + 26 && d < far && !(T < (e.calm ?? -9) && d > W.aside + 6); if (sees && e.s === IDLE) { go(LOOKS); e.v = 0; } else if (e.s === LOOKS && past > 1.5 && (her.y > e.y + 70 || d > far + 40 || (!e.guard && past > 2 + 2.5 * hash(i * 9.1 + e.n)))) { go(IDLE); e.calm = T + 7; e.until = T + 1.4; if (e.k !== LIES) e.k = CHEWS; }
      if (e.s === IDLE) {
        if (e.k !== LIES && T > e.until) { const [act, least, more] = RUNG[(e.n + i * 3) % RUNG.length], h = hash(i * 31 + e.n); e.n++; e.k = act; e.until = T + least + more * h; const off = hypot(e.hx - e.x, (e.hy - e.y) / FLAT); e.w = act === WALKS ? (off > 7 ? atan2(e.hx - e.x, (e.hy - e.y) / FLAT) : e.a + (h - 0.5) * 1.5) : e.a; }
        if (e.k === WALKS) { v = 4.4 * k; want = e.w; turn = 0.5; }
      } else if (e.k === LIES && !e.guard && d < 46) { e.k = CHEWS; e.until = T + 9; }
      if (e.k !== LIES && e.lies > 0) e.lies = max(0, e.lies - dt / 1.5);
      if (e.s === LOOKS && !e.guard && !e.lies && d < W.aside && past > 0.2) { go(ASIDE); e.w = to + PI * 0.86 * (spin(to - e.a) > 0 ? -1 : 1); tell(i, 'aside'); }
      if (e.guard && e.s === LOOKS && d < (m ? m.warns : W.warns) && her.y < e.y + 10 && !e.done) { go(WARNS); tell(i, 'warns'); }
    } else if (e.s === ASIDE) { v = past < 0.95 ? 30 * k : 0; want = e.w; turn = 3; if (past > 1.8) { go(LOOKS); } }
    else if (e.s === WARNS) {
      want = clamp(to, -W.side, W.side); turn = W.turn[0] * 0.8; const q = W.soon, soon = hypot(her.x + her.vx * q - e.x, (her.y + her.v * q - e.y) / FLAT), close = min(soon, d) < W.close * (m ? m.close : 1) * (1 + 0.5 * e.hot);
      if (d < 70 && her.v < 34 && !her.out) e.hot = min(1, e.hot + dt * 0.8);
      if (!her.out && past > 0.25 && close && abs(spin(to - e.a)) < 1.9) { go(CHARGE); e.past = null; e.bluff = 1; tell(i, 'charges'); }
      else if ((m ? e.bluff < m.shows : !e.bluff) && past > 0.5 && d < W.rush[0] * (m && m.shows ? 1.5 : 1) && !her.out && abs(spin(to - e.a)) < 1.5) { go(RUSH); e.bluff++; tell(i, 'rushes'); }
      else if (her.y > e.y + 80 || d > (m ? m.warns : W.warns) + 40) { go(HOME); e.done = 1; }
    } else if (e.s === RUSH) {
      v = past < W.rush[2] ? W.rush[1] : 0; want = to; turn = 1.6; const q = W.soon; if (!her.out && min(d, hypot(her.x + her.vx * q - e.x, (her.y + her.v * q - e.y) / FLAT)) < W.close * (m ? m.close : 1)) { go(CHARGE); e.past = null; tell(i, 'charges'); } else if (past > W.rush[2] + 0.45) { go(WARNS); e.t = T - 1; }
    } else if (e.s === CHARGE) {
      const time = clamp(d / max(46, e.v + 20), 0, 0.9), ax = her.x + her.vx * time * 0.7 - e.x, ay = (her.y + her.v * time - e.y) / FLAT; want = atan2(ax, ay); const f = clamp(e.v / 60, 0, 1); turn = W.turn[0] + (W.turn[1] - W.turn[0]) * f; const off = abs(spin(want - e.a));
      v = min(W.top, max(44, W.hers * e.spd / FLAT)) * (off > 0.9 ? 0.6 : 1); if (past < 0.14) v = 8;
      if (m && her.y > e.y && her.v > 45) { const n = near(e, her.x, her.y); e.past ??= n > 24; if (e.past && n < 26) v = min(v, clamp((n - 6) / 20, 0, 1) * 1.1 * her.v / FLAT); }
      if (her.out || past > W.lasts * (m ? m.lasts : 1) || hypot(e.x - e.hx, (e.y - e.hy) / FLAT) > W.far || (off > 1.75 && past > 0.5) || (d > 74 && past > 1)) { go(STOPS); tell(i, 'stops'); }
    } else if (e.s === STOPS) { want = e.v > 12 ? e.a : to; turn = 1.5; if (past > W.stays && e.v < 2 && !her.lies) { go(HOME); e.done = 1; } }
    else if (e.s === HOME) { const x = e.hx - e.x, y = (e.hy - e.y) / FLAT, off = hypot(x, y); if (off < 3) { go(IDLE); e.k = SHAKES; e.until = T + 1.4; } else { want = atan2(x, y); v = 6.5; turn = 0.9; } if (e.done && her.y < e.y - 60) e.done = 0; }
    const L = [...world.solids.near(e.y - 14, e.y + 30), ...fallen]; if (v > 2 && L.length) want = wayRound(L, e.x, e.y, want, e.s === CHARGE ? 20 : 12, 3.3 * k);
    const a0 = e.a; e.a = spin(e.a + clamp(spin(want - e.a) * (e.s === CHARGE ? 7 : 3), -turn, turn) * dt * (e.k === LIES && e.s < WARNS ? 0 : 1)); if (e.a !== a0 && (soaked(world, e) > soaked(world, { ...e, a: a0 }) || (her.lies && near(e, ...her.lies) < min(LYING, near({ ...e, a: a0 }, ...her.lies))))) e.a = a0;
    e.v += clamp(v - e.v, -W.down * dt, (v > 12 ? W.up : 14) * dt); let mx = sin(e.a) * e.v * dt, my = cos(e.a) * e.v * dt * FLAT;
    if (e.v > 0.05) {
      const others = []; for (let j = 0; j < H.length; j++) if (j !== i && abs(H[j].y - e.y) < 22 && abs(H[j].x - e.x) < 24) for (const p of partsOf(H[j])) others.push(p); const P = partsOf(e);
      [mx, my] = goes(P, mx, my, [...L, ...others], dt, 20); [mx, my] = goes(P, mx, my, L, dt, 30);
      const now = soaked(world, e), wet = (x, y) => soaked(world, e, x, y) > now; if (wet(mx, my)) { if (!wet(mx, 0)) my = 0; else if (!wet(0, my)) mx = 0; else mx = my = 0; e.v = max(0, e.v - 240 * dt); if (e.s === CHARGE && e.v < 14) { go(STOPS); tell(i, 'stops'); } }
      e.x += mx; e.y += my;
    }
    if (hit && !her.out && near(e, her.x, her.y) < W.reach) hit(i, e);
  }
}
export const struck = (e, T) => { e.s = STOPS; e.t = T; e.v *= 0.55; e.done = 1; };
