import { LeopardBody, along, blend, pose as P } from './slalomleopardbody.js';
import { bound } from './slalomleopardrun.js';
import { LIP, toCome } from './slalomcliff.js';

export const NEAR = 19, CLIFF = [0.34, 0.94], WALL = [0.86, 0.50], SLOPE = [0.80, 0.60];
const { PI, atan2, max, min, sin, hypot, floor } = Math, TAU = 2 * PI, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, two = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export const shade = x => 2754 + 0.47 * (x - 50) + 0.0014 * max(0, x - 50) ** 2;
export const WAY = { rest: [19, 1738, 20], brink: [82, 2499, 2], land: [90, 2786, 0], bids: [89, 3067],
  down: [[1742, 21], [1796, 47], [1824, 68], [1852, 85], [1900, 84], [1954, 75], [2009, 64], [2063, 61.5], [2117, 66], [2171, 84], [2225, 93.5], [2280, 93.5], [2334, 88.5], [2388, 80], [2443, 77], [2497, 81]] };
const ROCK = [[54], [56, 'over'], [48, 'check'], [54], [46], [42, 'check'], [72, 'long'], [51], [58], [47], [43, 'check'], [69, 'long'], [50], [36], [29, 'last']], SNOW = [[46, 'lands'], [44], [57], [62], [47], [43], [46], [48], [52]];
const START = 1742, sums = (y, L) => L.reduce((o, [d]) => [...o, o[o.length - 1] + d], [y]);
export const BOUNDS = sums(START, ROCK);
const parts = D => { const B = clamp(D * 0.95, 27, 50), a = 0.285 * B, b = D - 0.733 * B; return [B, a, a + b, a + b + 0.29 * B]; };
const phase = (s, D) => { const [B, a, b, c] = parts(D); return s < a ? s / B : s < b ? 0.285 + 0.17 * (s - a) / (b - a) : s < c ? 0.455 + (s - b) / B : 0.745 + 0.255 * (s - c) / (D - c); };
const SNOW0 = -parts(SNOW[0][0])[2];
export function boundAt(y, snow = false) { const L = snow ? SNOW : ROCK; let i = 0, y0 = snow ? SNOW0 : START; while (i < L.length - 1 && y >= y0 + L[i][0]) y0 += L[i++][0]; const [D, how] = L[i]; return [i + min(0.9999, phase(clamp(y - y0, 0, D), D)), parts(D)[0], D, how, y0]; }
export const WHEN = { flick: 172, see: 138, lead: 42, clear: 60, brink: 168, ready: 0.85 };

export const POSES = {
  stone: P({ hip: [-0.30, 0.140], sho: [0.27, 0.185], arch: 0.06, neck: -0.85, head: -0.10, turn: 0.35, cock: 0.12, ears: 0.35, fr: [0.56, 0, 0, 1], fl: [0.50, 0, 0, 1], hr: [-0.02, 0, 0, 1], hl: [-0.10, 0, 0, 1], wide: 1.05, flat: 1, tail: [0.36, 0.0, 2.2, 1] }),
  awake: P({ hip: [-0.30, 0.150], sho: [0.27, 0.25], arch: 0.05, neck: 0.25, head: 0.05, ears: -0.1, fr: [0.56, 0, 0, 1], fl: [0.50, 0, 0, 1], hr: [-0.02, 0, 0, 1], hl: [-0.10, 0, 0, 1], wide: 1.05, flat: 1, tail: [0.05, 0.03, 1.2, 0.9] }),
  low: P({ hip: [-0.42, 0.36], sho: [0.27, 0.36], arch: 0.045, neck: -0.42, head: -0.12, ears: 0.2, fr: [0.40, 0, 0, 1], fl: [0.32, 0, 0, 1], hr: [-0.20, 0, 0, 1], hl: [-0.28, 0, 0, 1], tail: [0.05, 0.03, 0.1, 0.7] }),
  gather: P({ hip: [-0.38, 0.33], sho: [0.24, 0.30], arch: 0.085, neck: -0.45, head: 0.05, ears: 0.1, fr: [0.38, 0, 0, 1], fl: [0.32, 0, 0, 1], hr: [-0.16, 0, 0, 1], hl: [-0.22, 0, 0, 1], tail: [0.0, 0.04, 0, 0.75] }),
  rise: P({ hip: [-0.27, 0.43], sho: [0.38, 0.62], arch: 0.0, neck: -0.2, head: 0.10, ears: 0.3, fr: [0.62, 0.42, 0.9, 0], fl: [0.55, 0.36, 1.1, 0], hr: [-0.30, 0, 0.15, 1], hl: [-0.36, 0, 0.15, 1], tail: [-0.9, 0.05, 0, 0.7] }),
  push: P({ hip: [-0.16, 0.60], sho: [0.58, 0.72], arch: -0.035, neck: -0.25, head: 0.0, ears: 0.5, fr: [1.00, 0.55, 0.5, 0], fl: [0.92, 0.47, 0.7, 0], hr: [-0.60, 0.02, 0.75, 1], hl: [-0.68, 0.02, 0.75, 1], tail: [-0.5, 0.05, 0, 0.6] }),
  out: P({ hip: [-0.40, 0.52], sho: [0.38, 0.57], arch: -0.045, neck: -0.32, head: 0, ears: 0.6, fr: [0.92, 0.42, 0.15, 0], fl: [0.84, 0.34, 0.35, 0], hr: [-0.98, 0.34, 0.95, 0], hl: [-0.90, 0.25, 0.95, 0], tail: [0.1, 0.0, 0, 0.25, 0.16] }),
  mid: P({ hip: [-0.38, 0.52], sho: [0.35, 0.56], arch: 0.03, neck: -0.28, head: -0.15, ears: 0.6, fr: [0.70, 0.20, 0.45, 0], fl: [0.60, 0.13, 0.65, 0], hr: [-0.52, 0.10, 0.55, 0], hl: [-0.42, 0.04, 0.55, 0], tail: [0.05, 0.06, 0, 0.45] }),
  reach: P({ hip: [-0.37, 0.55], sho: [0.35, 0.55], arch: 0.045, neck: -0.15, head: -0.25, ears: 0.4, fr: [0.66, 0.02, -0.15, 0], fl: [0.56, -0.02, -0.05, 0], hr: [-0.50, 0.24, 0.55, 0], hl: [-0.40, 0.18, 0.55, 0], tail: [0.25, 0.06, 0, 0.5] }),
  down: P({ hip: [-0.34, 0.68], sho: [0.30, 0.46], arch: 0.05, neck: 0.15, head: -0.1, ears: 0.3, fr: [0.46, 0, 0, 1], fl: [0.38, 0, 0, 1], hr: [-0.42, 0.34, 0.6, 0], hl: [-0.34, 0.28, 0.6, 0], tail: [0.5, 0.03, 0, 0.6] }),
  fold: P({ hip: [-0.27, 0.46], sho: [0.27, 0.37], arch: 0.12, neck: 0.1, head: 0, ears: 0.2, fr: [0.24, 0, 0.1, 1], fl: [0.16, 0, 0.2, 1], hr: [0.14, 0.02, 0, 1], hl: [0.05, 0, 0, 1], tail: [0.2, -0.02, 0, 0.6] }),
  poised: P({ hip: [-0.26, 0.36], sho: [0.31, 0.30], arch: 0.10, neck: -0.16, head: 0.0, ears: 0.15, fr: [0.40, 0, 0, 1], fl: [0.33, 0, 0, 1], hr: [0.04, 0, 0, 1], hl: [-0.05, 0, 0, 1], wide: 1.3, tail: [0.75, -0.06, 0, 0.6, 0.14] }),
  dive: P({ hip: [-0.24, 0.50], sho: [0.50, 0.56], arch: -0.02, neck: -0.25, head: -0.05, ears: 0.5, fr: [0.90, 0.36, 0.5, 0], fl: [0.82, 0.28, 0.7, 0], hr: [-0.36, 0.02, 0.6, 1], hl: [-0.44, 0.02, 0.6, 1], tail: [0.1, 0.0, 0, 0.3, 0.10] }),
  round: P({ hip: [-0.34, 0.49], sho: [0.35, 0.57], arch: 0.095, neck: 0.22, head: -0.05, ears: 0.3, fr: [0.74, 0.32, 0.75, 0], fl: [0.58, 0.14, 1.05, 0], hr: [-0.30, 0.06, 0.40, 0], hl: [-0.16, -0.02, 0.40, 0], wide: 1.3, tail: [0.55, -0.04, 0.35, 0.40, 0.14] }),
  soar: P({ hip: [-0.41, 0.52], sho: [0.40, 0.585], arch: -0.05, neck: 0.16, head: 0.0, ears: 0.45, fr: [1.04, 0.52, 0.02, 0], fl: [0.66, 0.16, 0.85, 0], hr: [-0.98, 0.32, 0.62, 0], hl: [-0.76, 0.06, 0.62, 0], wide: 1.65, tail: [0.0, 0.05, -0.30, 0.34, 0.12] }),
  come: P({ hip: [-0.36, 0.55], sho: [0.36, 0.56], arch: 0.05, neck: 0.0, head: -0.2, ears: 0.4, fr: [0.76, 0.16, 0.05, 0], fl: [0.62, 0.02, 0.20, 0], hr: [-0.52, 0.22, 0.65, 0], hl: [-0.36, 0.10, 0.65, 0], wide: 1.45, tail: [0.75, 0.04, -0.2, 0.55, 0.10] }),
  held: P({ hip: [-0.27, 0.34], sho: [0.27, 0.42], arch: 0.085, neck: 0.10, head: 0.0, ears: 0.0, fr: [0.40, 0, 0, 1], fl: [0.32, 0, 0, 1], hr: [0.10, 0, 0, 1], hl: [0.01, 0, 0, 1], wide: 1.25, flat: 0.3, tail: [0.95, -0.10, 0.1, 0.6, 0.16] }),
  stands: P({ hip: [-0.40, 0.54], sho: [0.34, 0.555], arch: 0.01, neck: 0.12, head: 0.0, ears: -0.1, fr: [0.40, 0, 0, 1], fl: [0.29, 0, 0, 1], hr: [-0.22, 0, 0, 1], hl: [-0.36, 0, 0, 1], tail: [-0.15, 0.16, 0.25, 0.7, 0.12] }),
  peer: P({ hip: [-0.42, 0.42], sho: [0.29, 0.30], arch: 0.03, neck: -0.75, head: -0.7, fr: [0.46, 0, 0, 1], fl: [0.40, 0, 0, 1], hr: [-0.24, 0, 0, 1], hl: [-0.31, 0, 0, 1], tail: [-0.2, -0.12, 0.2, 0.7] }),
  sit: P({ hip: [-0.24, 0.17], sho: [0.19, 0.555], arch: 0.055, neck: 0.35, head: 0, fr: [0.30, 0, 0, 1], fl: [0.24, 0, 0, 1], hr: [0.02, 0, 0, 1], hl: [-0.03, 0, 0, 1], wide: 1.1, flat: 1, tail: [-1.0, -0.16, 0.35, 0.62, 0.30] }),
};
for (const [n, d] of [['low', 0.21], ['gather', 0.17]]) { const q = POSES[n], m = v => [v[0] + d, ...v.slice(1)]; POSES[n + 'er'] = { ...q, hip: m(q.hip), sho: m(q.sho), fr: m(q.fr), fl: m(q.fl), hr: m(q.hr), hl: m(q.hl), tail: [-0.80, -0.13, 0.25, 0.62, 0.26] }; }
POSES.gatherer.hip = [-0.24, 0.30]; POSES.gatherer.sho = [0.36, 0.265]; POSES.steps = { ...blend(POSES.sit, POSES.lower, 0.5), fr: [0.52, 0.08, 0.6, 0] };
const Q = POSES;

const list = (L, t) => { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t < L[i][0]) { const s = ss((t - L[i - 1][0]) / (L[i][0] - L[i - 1][0])), a = L[i - 1][1], b = L[i][1]; return Array.isArray(a) ? a.map((v, e) => lerp(v, b[e], s)) : lerp(a, b, s); } return L[L.length - 1][1]; };
export function downX(y) { const L = WAY.down, n = L.length; if (y <= L[0][0]) return L[0][1]; if (y >= L[n - 1][0]) return L[n - 1][1]; let i = 0; while (L[i + 1][0] < y) i++; const [a, b, c, d] = [L[max(0, i - 1)], L[i], L[i + 1], L[min(n - 1, i + 2)]], h = c[0] - b[0], s = (y - b[0]) / h, m0 = (c[1] - a[1]) / max(1, c[0] - a[0]) * h, m1 = (d[1] - b[1]) / max(1, d[0] - b[0]) * h; return (2 * s ** 3 - 3 * s * s + 1) * b[1] + (s ** 3 - 2 * s * s + s) * m0 + (3 * s * s - 2 * s ** 3) * c[1] + (s ** 3 - s * s) * m1; }

const GO = 0.36, TURNED = 0.30, OFF = 0.16, SAT = PI / 2 - TURNED;
const MID = 1822, UNTIL = GO + (MID - START) / 165;
export function flight(t, s, up, T) {
  const t1 = t + up, y0 = s.y + 6, D = shade(WAY.land[0]) + 13 - y0, v0 = min(max(125, s.v), D / T * 0.92), g = 2 * (D - v0 * T) / T ** 2, K0 = s.k || NEAR, tilt = q => list([[0, -0.10], [0.16, -0.34], [0.40, -0.62], [0.64, -0.64], [0.86, -0.42], [1, -0.06]], q), on = (q, p) => [t1 + q * T, { ...p, tilt: tilt(q) }];
  const keys = [[t, s.p], ...(up > 0.2 ? [[t + up - 0.13, Q.poised]] : []), [t1 - 0.055, blend(up > 0.2 ? Q.poised : s.p, Q.dive, 0.5)], [t1, Q.dive], on(0.09, Q.out), on(0.29, Q.round), on(0.60, Q.soar), on(0.83, Q.come), on(0.95, Q.reach), on(1, bound(0.455))];
  return { t1, t2: t1 + T, lands: y0 + D, go(n) { const q = clamp((n - t1) / T, 0, 1), e = clamp((n - t1 + 0.12) / 0.12, 0, 1), p = along(keys, n);
    return { x: lerp(s.x, WAY.land[0], q), y: n < t1 ? s.y + 6 * e * e : y0 + v0 * q * T + g * (q * T) ** 2 / 2, z: lerp(WAY.brink[2], 0, q), a: list([[0, lerp(s.a, 0.25, ss((n - t) / max(0.1, up)))], [0.36, 0.86], [0.62, 0.80], [0.9, 0.24], [1, 0.12]], q), k: lerp(K0, NEAR, q), view: list([[0, s.view], [0.32, CLIFF], [0.60, CLIFF], [1, SLOPE]], q), p: { ...p, roll: p.roll + list([[0, 0], [0.34, -0.34], [0.64, -0.28], [0.92, 0]], q) }, air: n < t1 ? null : q, v: v0 + g * q * T }; } };
}
const aloft = ({ v, R }) => { let y = 0, t = 0; while (y < R && t < 4) { y += min(150, v + 46 * t) / 60; t += 1 / 60; } return t; };
const TURNS = { rest: [0.45, 1.5, -0.2, 0.62], brink: [0.9, 1.72, -0.2, 0.34], stays: [1.1, 1.78, -0.85, 0.1], bids: [1.0, 1.78, -0.3, 0.25], leap: [0.8, 1.75, -0.45, 0.45], run: [-0.2, 0.85, -0.3, 0.3] };
export function leopardStep(S, R, tell) {
  const L = R.leopard ||= { act: R.y < WAY.rest[1] - 60 ? 'rest' : 'gone', body: null, keys: null, how: 0, seen: null }; const { t, dt } = R, y = R.y, v = max(55, S.speed || 0), l = S.world.leap, fell = S.down > 0;
  const new_ = () => { L.body = new LeopardBody(); L.was = null; L.how = 0; L.told = null; L.give = [0, 0]; L.stone = 0; L.runs = null; L.turn = null; L.low = 0; L.perch = WAY.brink; }, now = () => (L.keys ? along(L.keys, t) : Q.stone), to = (...q) => { const p = now(); L.keys = [[t, p], ...q.map(([s, p]) => [t + s, p])]; };
  const halt = (act, at, ...q) => { const r = L.runs, p = bound(0, { when: t }); L.act = act; L.perch = at; L.left = act === 'bids' && r.x < R.x; L.turn = { t, a: r.a, x: r.x, y: r.y, k: NEAR - (act === 'bids' ? 0 : 1), view: act === 'bids' ? SLOPE : WALL }; L.keys = [[t, p], [t + 0.15, Q.held], ...q.map(([s, p]) => [t + s, p])]; L.runs = null; L.goes = null; tell('on', at[0], at[1] + 3, 1, 130, act === 'bids' ? 'beside' : 'run'); };
  if ((L.act === 'rest' || L.act === 'run') && y > (L.runs ? L.runs.y + 150 : 1870)) { L.act = 'gone'; if (!L.up) L.body = null; }
  if (L.act === 'gone' && !L.body && y > 1880 && y < 2330) { new_(); L.act = 'run'; L.runs = { x: downX(y + 14), y: y + 14, v, a: 0, turn: 0 }; }
  if (L.act === 'rest') {
    const near = WAY.rest[1] - y; if (!L.body) { new_(); L.stone = 1; L.keys = [[t, Q.stone]]; } if (!L.flick && near < WHEN.flick) { L.flick = t; if (near > WHEN.see) tell('flick', WAY.rest[0] + 9, WAY.rest[1] - 4, WAY.rest[2], 1); }
    if (!L.up && near < WHEN.see) { L.up = t; to([0.30, Q.awake]); tell('wake', WAY.rest[0], WAY.rest[1], WAY.rest[2], 1); }
    if (L.up && !L.goes && near > WHEN.clear - 25 && (t - L.up > 0.34 || near < WHEN.clear) && ((MID - WHEN.lead - y) / v <= UNTIL || near < WHEN.clear)) { L.goes = t; to([0.14, blend(Q.awake, Q.low, 0.7)], [0.23, Q.gather], [GO, bound(0.02)]); }
    if (L.goes && t >= L.goes + GO) { L.act = 'run'; L.runs = { x: WAY.down[0][1], y: START, v: 150, a: 0.62, turn: 0 }; L.told = null; }
  } else if (L.act === 'waits') {
    if (!L.goes && !fell && t > L.turn.t + 0.6 && ((S.speed > 45 && (L.perch[1] - y) / v < 0.7) || y > L.perch[1] - 16)) { L.goes = t; to([0.13, Q.low], [0.22, Q.gather], [GO, bound(0.02)]); }
    if (L.goes && t >= L.goes + GO) { L.act = 'run'; L.runs = { x: L.perch[0], y: L.perch[1], v: 120, a: 0, turn: 0 }; L.told = null; L.turn = null; }
  } else if (L.act === 'gone' && y > WAY.brink[1] - WHEN.brink - 40 && y < LIP - 20 && !l) { new_(); L.act = 'brink'; L.keys = [[t, Q.sit]]; }
  let s = null; const due = (LIP - y) / v, q = S.world.tap, tapped = l ? l.e > 0 : q && q.t != null && !fell;
  const leaps = (from, up, T) => { const her = l ? l.at + aloft(l) : t + due + aloft(toCome(S)); L.flight = flight(t, from, up, T || clamp(her + 0.06 - t - up, 0.9, 2.3)); L.act = 'leap'; L.runs = null; L.off = [from.x, from.y]; };
  if (L.act === 'run' || L.act === 'beside') {
    const q = L.runs, rock = L.act === 'run', x0 = q.x, y0 = q.y, at = () => boundAt(rock ? q.y : q.y - q.y1, !rock), [n0, , , how, b0] = at(), p0 = n0 % 1;
    if (!rock) { const was = q.side; if (R.x > 77) q.side = -1; else if (R.x < 44) q.side = 1; if (q.side !== was) q.over = true; if (q.over && (q.x - R.x) * q.side > 17) q.over = false; }
    const lead = rock ? list([[1826, WHEN.lead], [1950, 12], [2050, 2], [2110, 14], [2200, 32], [2330, 24], [2420, 6], [2470, 12]], q.y) : q.over ? -44 : 5 + 20 * ss((R.x - 62) / 14) * (q.side > 0 ? 1 : 0) + 36 * ss((q.y - 2945) / 70);
    const aim = (fell || v < 60 ? 90 : v + clamp((y + lead - q.y) * 2.4, -55, L.late ? 110 : 75)) * (how === 'check' && p0 > 0.4 ? 0.66 : how === 'long' && p0 < 0.4 ? 1.12 : how === 'lands' ? 0.62 : how === 'last' ? 0.9 : 1);
    q.v += (clamp(aim, how === 'check' || how === 'lands' ? 62 : 84, q.y < MID ? 230 : L.late ? 245 : 210) - q.v) * min(1, dt * (how === 'lands' ? 11 : 7)); q.y += q.v * dt;
    if (rock) q.x = downX(q.y); else { const gate = S.gates.reduce((o, g) => (g.y > q.y - 8 && g.y < q.y + 100 ? max(o, g.x) : o), 0), side = q.side > 0 ? clamp(max(R.x + 23, gate + 25), 58, max(90, min(R.x + 26, 106))) : max(4, R.x - 25), free = !q.over || q.y < y - 34; q.vx = (q.vx || 0) + clamp(clamp((side - q.x) * 3, -95, 78) * (free ? 1 : 0) - (q.vx || 0), -330 * dt, 330 * dt); q.x += q.vx * dt; }
    const view = rock ? WALL : SLOPE, vx = dt > 0 ? (q.x - x0) / dt : 0, face = atan2(vx * view[0], max(40, q.v)), was = q.a; q.a += (face - q.a) * min(1, dt * 9); if (dt > 0) q.turn += ((q.a - was) / dt - q.turn) * min(1, dt * 10);
    const [n, long, D, now_] = L.gait = at(), i = floor(n), ph = n - i, k = NEAR - (rock ? 1 : 0), on = floor(n0) !== i, rests = S.fall ? S.fall.y + S.fall.dist : y, w = q.wait = q.wait || (rock && fell && i > 2);
    const lean = clamp(q.turn * 2.2 + (i % 2 ? 0.5 : -0.5), -1, 1); q.foot = (q.foot ?? lean) + (ph > 0.76 ? (lean - (q.foot ?? lean)) * min(1, dt * 14) : 0);
    L.low = now_ === 'check' ? 0.13 * ss((ph - 0.42) / 0.2) * (1 - ss((ph - 0.86) / 0.14)) : now_ === 'lands' ? 0.27 * (1 - ss((ph - 0.80) / 0.2)) : L.low * Math.exp(-dt * 7);
    if (rock && q.y >= BOUNDS[BOUNDS.length - 1]) {
      q.y = BOUNDS[BOUNDS.length - 1]; const p = bound(0.0, { when: t, foot: q.foot }), here = { x: q.x, y: q.y, v: q.v, a: q.a, view, p, k };
      if (tapped && due < 0.42) { leaps(here, l ? 0.10 : max(0.12, due)); s = L.flight.go(t); } else if (due < 0.6 && !fell) { L.act = 'poised'; L.keys = [[t, p], [t + 0.14, Q.poised]]; L.here = here; L.runs = null; tell('on', q.x, q.y + 3, 1, 110, 'run'); } else halt('brink', WAY.brink, [0.5, Q.sit]);
    } else if (rock && w && on && q.y > rests + 16) halt('waits', [q.x, BOUNDS[i], 1], [0.52, Q.sit]);
    else if (!rock && on && q.y > WAY.bids[1] - 52 && (q.x > R.x + 12 ? max(R.x, S.tx) < 70 : q.x < R.x - 12)) halt('bids', [q.x > R.x ? clamp(max(q.x + 1, R.x + 22), WAY.bids[0], 95) : clamp(min(q.x - 2, R.x - 27), 8, 66), q.y + 24, 0], [0.30, Q.stands], [0.42, Q.stands], [0.82, Q.sit]);
    else {
      const air = D - 0.733 * long; s = { x: q.x, y: q.y, z: 0, a: q.a, k, view, air: null, p: bound(ph, { stride: clamp(long * hypot(1, rock ? downX(q.y + 1) - downX(q.y) : 0) / k / view[0], 1.7, 4.2), hop: 0.02 + 0.30 * clamp(air / 36, 0, 1) ** 2, low: L.low, roll: clamp(-0.16 * q.turn, -0.4, 0.4), bend: clamp(0.30 * q.turn, -0.8, 0.8), foot: q.foot, when: t }) };
      for (const [at, what] of [[0.03, 'hind'], [0.47, 'fore']]) { const w = i + at, m = n >= w ? w : w - 1; if (m > (L.told ?? -1) && n >= w && n - w < 0.3) { L.told = m; const f = (what === 'hind' ? 0.10 : 0.78) * k; tell(what, q.x + f * sin(q.a), q.y + f * Math.cos(q.a) * view[0], 0, q.v, L.act); } }
    }
  }
  if (L.act === 'poised') { if (tapped && (l || due < OFF)) leaps({ ...L.here, p: now() }, l ? 0.10 : max(0.10, due)); else if (l || y > LIP + 6) { L.act = 'stays'; L.perch = WAY.brink; const h = L.here; L.turn = { t, a: h.a, x: h.x, y: h.y, k: h.k, view: h.view }; to([0.34, Q.peer]); } }
  if (L.act === 'brink' || L.act === 'ready') {
    if (tapped && (l || due <= OFF)) leaps({ ...L.at, v: 0, p: now() }, l ? 0.12 : max(0.12, due));
    else if (l || y > LIP + 10) { L.act = 'stays'; to([0.35, Q.peer]); }
    else if (L.act === 'brink' && !fell && due < WHEN.ready && !(L.turn && t < L.turn.t + 0.4)) { L.act = 'ready'; to([0.17, Q.steps], [0.34, Q.lower], [0.56, Q.gatherer]); L.set = t + 0.50; }
    else if (L.act === 'ready' && fell) { L.act = 'brink'; to([0.6, Q.sit]); }
  }
  if (L.act === 'stays') { L.since ??= t; if (t > L.since + 0.62 && !fell) { L.late = true; leaps({ ...L.at, v: 0, p: now() }, 0.26, 1.18); } }
  if (L.act === 'leap') {
    s = L.flight.go(t); const { t1, t2 } = L.flight, G = L.give; if (L.off && t >= t1 - 0.02) { tell('off', L.off[0], L.off[1], WAY.brink[2], 0, 'leap'); L.off = null; }
    if (t > t1 && t < t2) { const k = min(1, 6 * dt), tight = L.late ? 0 : ss((R.x - 62) / 12); G[0] += clamp(min(R.x + 36, 98) - s.x, 0, 44) * k - G[0] * k; G[1] += (-54 * tight - G[1]) * min(1, 6 * dt); } s.x += G[0]; s.y += G[1];
    if (t >= t2) { L.act = 'beside'; L.runs = { x: s.x, y: s.y, y1: s.y, v: clamp(s.v, 100, 150), vx: 0, a: s.a, turn: 0, side: R.x > 77 ? -1 : 1, over: R.x > 77, foot: 0 }; L.told = 0.47; tell('on', s.x + 3, s.y + 11, 0, 300, 'beside'); s.p = bound(0.455, { foot: 0, low: 0.02 }); s.air = null; }
  }
  if (L.act === 'gone' || L.act === 'done') return null;
  if (L.up) L.stone = 1 - ss((t - L.up - 0.05) / 0.4);
  if (L.act === 'poised') s = { ...L.here, z: 0, air: null, p: { ...now() } };
  if (!s) { const rest = L.act === 'rest', [x, y, z] = rest ? WAY.rest : L.perch, snow = L.act === 'bids'; s = { x, y, z, a: snow ? (L.left ? -0.6 : 0.6) : SAT, k: rest ? 15 : NEAR, p: { ...now() }, view: snow ? [0.5, 0.86] : CLIFF, air: null };
    if (L.act === 'ready') s.a = lerp(SAT, 0.95, ss((t - L.set + 0.5) / 0.5));
    if (L.turn) { const q = ss((t - L.turn.t) / (snow ? 0.55 : 0.46)), T = L.turn, e = 1 - (1 - clamp((t - T.t) / 0.4, 0, 1)) ** 2; s.a = lerp(T.a, s.a, q); s.view = two(T.view, s.view, q); s.k = lerp(T.k, NEAR, q); s.x = lerp(T.x, x, e); s.y = lerp(T.y, y, e); }
    if (L.goes && (rest || L.act === 'waits')) { const q = ss((t - L.goes - 0.08) / (GO - 0.08)); s.a = lerp(s.a, rest ? 0.62 : 0, q); s.view = two(s.view, WALL, q); s.k = lerp(s.k, NEAR - 1, q); if (rest) { s.x = lerp(x, WAY.down[0][1], q); s.y = lerp(y, START, q); s.z = lerp(z, 0, q); } } }
  const p = s.p, K = s.k, runs = L.act === 'run' || L.act === 'beside', flies = L.act === 'leap', sits = !runs && !flies && L.act !== 'poised';
  const g = L.gait ? L.gait[0] % 1 : 0, glance = L.act === 'run' ? L.gait[3] === 'long' && g > 0.16 && g < 0.40 : L.act === 'beside' && s.y > 2836 && s.y < 2905, look = L.act === 'rest' ? (L.goes ? 0 : L.up ? 1 : 0) : L.act === 'waits' && L.goes ? 0 : runs ? (glance ? 0.95 : 0) : flies ? (s.air > 0.20 && s.air < 0.66 ? 0.9 : 0) : L.act === 'poised' ? 0 : L.act === 'ready' && t > L.set - 0.1 ? 0.35 : 1; L.how += (look - L.how) * min(1, dt * (sits ? 9 : 12));
  if (flies) p.wave = [0.42, t * 5.2]; else if (!runs) p.wave = [0.16, t * 1.9];
  if (L.stone > 0.9 && L.flick) { const e = t - L.flick; p.ears += e < 0.32 ? 1.1 * max(0, sin(e * TAU * 6.2)) : 0; }
  if (sits && !(L.stone > 0.9)) { const w = L.act === 'ready' ? ss((t - L.set) / 0.12) : 0, q = t * TAU; p.tail = [p.tail[0], p.tail[1] + 0.10 * sin(q * 0.42), p.tail[2] + (0.30 + 0.25 * w) * sin(q * (0.36 + 0.9 * w)) * (L.act === 'rest' ? 0.25 : 1), p.tail[3], p.tail[4] + 0.10 * sin(q * 0.55 + 1)]; p.bend = 0.42 * w * sin(q * 2.7); p.roll = 0.10 * w * sin(q * 2.7 + 0.5); p.ears = p.ears + 0.35 * max(0, sin(q * 0.31 + 1)) ** 24; } else if (L.stone > 0.9) p.wave = null;
  const E = L.was && dt > 0 ? (runs ? [(s.x - L.was[0]) / K / dt, (s.y - L.was[1]) / K / dt, 0] : [(s.x - L.was[0]) / K / dt, 0, -(s.y - L.was[1]) / K / dt]) : [0, 0, 0], cut = E.map(e => clamp(e, -26, 26)); L.was = [s.x, s.y];
  const her = runs || L.act === 'bids' ? [(R.x - s.x) / K, (R.y - s.y) / K / s.view[0], 0.6] : [(R.x - s.x) / K, 0.7, -(R.y - 6 - s.y) / K / s.view[1] + (flies ? 1 : 0)];
  if (dt > 0 || !L.body.was) L.body.step(L.body.was ? dt : 1 / 60, p, { a: s.a, v: cut, look: her, how: L.how, most: L.act === 'bids' && L.left ? [-TURNS.bids[1], -TURNS.bids[0], TURNS.bids[2], TURNS.bids[3]] : TURNS[L.act === 'beside' ? 'run' : L.act] || TURNS.brink }); L.at = s; L.k = K; L.v = hypot(...cut); return L;
}
