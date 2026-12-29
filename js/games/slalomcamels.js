import { LAY as G } from './slalomduneslay.js';
import { Solids, goes } from './slalomsolid.js';
import { hitAnimal } from './slalomimpact.js';

const { sin, cos, abs, min, max, sign, atan2, hypot, PI } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const spin = a => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
export const K = 7, FLAT = 0.8;
const VALLEY = G.sheets[0][1], DOWN = VALLEY - 200;
export const WHO = [
  { x: 95, y: 82, a: 1.5, v: 1.2, coat: 0, halter: 1 },
  { x: 78, y: 101, a: 1.42, v: 1.3, coat: 2 },
  { x: 97, y: 105, a: 1.5, v: 1.3, coat: 1, calf: 1 },
  { x: 47, y: 122, a: 1.36, v: 1.25, coat: 3 },
  { x: 53, y: 48, a: 1.66, v: 1.2, coat: 1, halter: 2 },
  { x: 33, y: 63, a: 1.5, v: 1.35, coat: 4 },
  { x: 32, y: 91, a: 1.52, v: 1.15, coat: 0 },
  { x: 11, y: 108, a: 1.4, v: 1.3, coat: 2 },
  { x: 25, home: 80, a: -1.45, v: 0, coat: 0, halter: 1 },
  { x: 77, home: 86, a: 1.36, v: 0, coat: 1 },
];
export const MANY = WHO.length, ON = 0, STOPS = 1, HURRIES = 2, SHIES = 3, BOLTS = 4;
export const CAMEL = { turn: 2.1, up: 4.6, down: 5.2, sees: [66, 27], startled: 0.75, wide: 0.33, back: 0.98, fore: 1.06, her: 1.25, skis: 1.8, rump: 0.78, brush: 1.7, knock: 46, pace: 3.5, bolt: 4.7, step: 9 };
const POST = 0.7, STANDS = new Solids(G.gates.filter(g => g.y > VALLEY - 60 && g.y < VALLEY + 260).flatMap(g => [[g.x - g.w / 2, g.y, POST], [g.x + g.w / 2, g.y, POST]]));
const size = i => (WHO[i].calf ? 0.62 : 1), long = i => K * size(i);

const from = w => (w.home ? G.fin + w.home : VALLEY + w.y);
const heads = (w, back) => (back && !w.home ? -w.a : w.a);
export const newHerd = (on = null, back = false) => WHO.map((w, i) => { const a = heads(w, back), x = (back && !w.home ? 100 - w.x : w.x) + (on ? on[i] || 0 : 0) * (back ? -1 : 1); return [x - sin(a) * w.v * K * 2.15, from(w) - cos(a) * w.v * K * 2.15 * FLAT, a, w.v, ON, -9, 0, 0]; });
export const HERDS = [[0, [-24, -19, -8, -1, 0, -18, -11, -14]], [0, [10, -14, -13, 10, -9, -6, -21, -19]], [1, [3, 3, 1, -25, -6, -20, -9, -21]], [1, [-13, 7, 10, -18, 3, -17, -12, -6]], [1, [23, 42, 42, 24, 21, 28, 33, 15]]];
const PARTS = [[-0.79, 0.34], [-0.26, 0.34], [0.26, 0.34], [0.79, 0.28], [1.4, 0.17, 1], [1.92, 0.15, 1]];
export const partsOf = (e, i) => { const s = sin(e[2]), c = cos(e[2]) * FLAT, z = long(i); return PARTS.map(([m, r, head]) => [e[0] + s * m * z, e[1] + c * m * z, r * z, head]); };
const lies = (e, i, dt) => { const s = sin(e[2]), c = cos(e[2]) * FLAT, z = long(i), r = [e[0] - 0.75 * s * z, e[1] - 0.75 * c * z, e[0] + 1.7 * s * z, e[1] + 1.7 * c * z, 0.32 * z]; r.dx = s * e[3] * K * dt; r.dy = c * e[3] * K * dt; return r; };
export function near(e, i, x, y) { const s = sin(e[2]), c = cos(e[2]) * FLAT, z = long(i), dx = x - e[0], dy = y - e[1], t = clamp((dx * s + dy * c) / (s * s + c * c), -CAMEL.back * z, CAMEL.fore * z), px = e[0] + s * t, py = e[1] + c * t, d = hypot(x - px, (y - py) / FLAT); return [d, px, py, t / z]; }

const gap = (e, i, x, y) => min(...partsOf(e, i).map(p => hypot(p[0] - x, (p[1] - y) / FLAT) - p[2]));

function minds(S, e, i) {
  const off = e[1] - S.y, v = max(20, S.speed), tc = off / v; if (S.down > 0 || off < -4 || off > CAMEL.sees[0] || e[4] >= SHIES) return;
  const x = S.x + (S.tx - S.x) * min(0.7, tc * 1.4) + S.vx * tc * 0.35, dx = x - e[0], ahead = dx * sin(e[2]) > 0;
  const stays = ahead && !(S.time < (S.world.shaky ?? -9) + 3 && abs(dx) < CAMEL.pace * K * tc - 2 * K);
  if (e[4] === ON && abs(dx) < 34) { e[4] = stays ? STOPS : HURRIES; e[5] = S.time + 0.05 * (i % 3); }
  if (off < CAMEL.sees[1] && off > 0 && abs(dx) < 1.9 * long(i)) { e[4] = SHIES; e[5] = S.time; }
}
export function herdStep(S, dt, say, front = 0) {
  const H = S.world.camels, low = S.y > G.fin - 420; if (S.y < DOWN || (S.y > VALLEY + 420 && !low)) return;
  for (let i = 0; i < H.length; i++) {
    const e = H[i], w = WHO[i], t = S.time - e[5], was = e[4]; if (!!w.home !== low) continue; if (!w.home) minds(S, e, i); else if (e[4] === ON && front > e[1] - 62) { e[4] = HURRIES; e[5] = S.time + 0.15 * (i % 2); } if (e[4] !== was && e[4] > ON) say('camel', i, e[4]);
    let v = w.v, a = heads(w, S.world.back);
    if (e[4] === STOPS) { v = t < 0 ? w.v : 0; if (!w.home && t > 3.2 + 0.5 * (i % 3) && S.y > e[1] + 20) { e[4] = ON; } }
    else if (e[4] === HURRIES) { v = t < 0 ? w.v : CAMEL.pace; if (w.home) { if (t > CAMEL.startled) e[4] = STOPS; } else if (t > 2 + 0.3 * (i % 4)) e[4] = ON; }
    else if (e[4] === SHIES) { const away = sign(e[0] - S.x - S.vx * 0.15) || 1; v = CAMEL.pace * 1.15; a = away * (0.5 * PI + 0.12); if (abs(spin(a - e[2])) > 1.9) { a = e[2]; v = 0; } if (t > 1.4) { e[4] = STOPS; e[5] = S.time; } }
    else if (e[4] === BOLTS) { v = t < 0.28 ? 0.4 : t < 2.5 ? CAMEL.bolt : 0; a = abs(sin(e[2])) > 0.3 ? sign(sin(e[2])) * 1.35 : e[2]; }
    if (w.calf && e[4] !== BOLTS) { const m = H[0]; if (m[4] > ON && e[4] === ON) { e[4] = m[4]; e[5] = m[5] + 0.15; } }
    for (let k = 0; k < H.length; k++) if (k !== i) { const q = H[k], ax = q[0] - e[0], ay = (q[1] - e[1]) / FLAT, s = sin(e[2]), c = cos(e[2]), f = ax * s + ay * c, r = ax * c - ay * s; if (f > 0 && f < 4.5 * K && abs(r) < 1.2 * K) { v = min(v, max(0, q[3] + (f - 3.2 * K) * 0.3)); a -= (sign(r) || 1) * 0.5 * (1 - f / (4.5 * K)); } }
    if (S.down > 0 && S.fall) {
      const F = S.fall, fx = clamp(F.x + F.dx * F.dist, 4, 96), fy = F.y + F.dist, ax = fx - e[0], ay = (fy - e[1]) / FLAT, s = sin(e[2]), c = cos(e[2]), f = ax * s + ay * c, r = ax * c - ay * s, own = e[4] === BOLTS && t < 2.5;
      if (e[4] === STOPS && !w.home && f < 0 && t > 0.5 && ay > -9 * K && ay < 2 * K) { e[4] = HURRIES; e[5] = S.time + 0.12 * (i % 3); }
      if (!own && f > -0.6 * K && f < (3.1 + e[3] * e[3] / 14) * K && abs(r) < 1.5 * K) { v = 0; e[3] = max(0, e[3] - 7 * dt); if (f < 2.7 * K) { a = e[2] + (sign(r) || 1) * 1.1; e[6] -= s * 34 * dt; e[7] -= c * 34 * dt; } }
    }
    e[2] = spin(e[2] + clamp(spin(a - e[2]) * 3, -CAMEL.turn, CAMEL.turn) * min(1, 0.25 + e[3] / 2) * dt); e[3] = max(0, e[3] + clamp(v - e[3], -CAMEL.down * dt, CAMEL.up * dt));
    const q = Math.exp(-5.5 * dt); let mx = sin(e[2]) * e[3] * K * dt + e[6] * dt, my = cos(e[2]) * e[3] * K * FLAT * dt + e[7] * dt; e[6] *= q; e[7] *= q;
    const P = partsOf(e, i), L = []; for (let k = 0; k < H.length; k++) if (k !== i && abs(H[k][1] - e[1]) < 4 * K && abs(H[k][0] - e[0]) < 5 * K) L.push(lies(H[k], k, dt));
    if (L.length) [mx, my] = goes(P, mx, my, L, dt, 20); [mx, my] = goes(P, mx, my, STANDS.near(e[1] - 14, e[1] + 14), dt, 40, 20); e[0] += mx; e[1] += my;
  }
}
function thrown(S, H, i, at, px, py, down, k, way) {
  const e = H[i], z = long(i), square = at > -CAMEL.rump, end = (sign(at) || 1) * (sign(sin(e[2])) || 1), wide = CAMEL.wide * z + CAMEL.her + CAMEL.skis, L = S.grooves || (S.grooves = []), n = L.length;
  k.how = k.hit.how = square ? (i % 2 ? 'sit' : 'bounce') : k.how === 'tumble' ? 'tumble' : 'spin'; k.gear = square ? k.gear.slice(0, 1) : k.gear; if (!square) k.spin = end * abs(k.spin || 4);
  down(S, 'elk', { x: px, y: py, kind: 'camel' }, null, k); const F = S.fall; if (!F) return; L.length = n;
  if (square) { F.y = S.y = min(S.y, py - wide * FLAT); F.dist = -2.6; F.dx = -0.1 * end; F.t = 0.5; }
  else {
    F.dx = (0.62 + 0.4 * max(0, (py - S.y) / FLAT / (near(e, i, S.x, S.y)[0] || 1)) ** 2) * end; let far = min(F.dist, 46);
    const on = (c, m) => [c[0] + sin(c[2]) * m, c[1] + cos(c[2]) * m * FLAT, c[2]]; for (let q = 3; q < far; q++) if (H.some((c, j) => j !== i && [0, 5, 10].some(m => gap(on(c, c[3] > 0.5 ? m : 0), j, F.x + F.dx * q, F.y + q) < 5.5))) { far = q; break; }
    F.dist = far; F.t = max(0.5, 2 * far / max(40, F.v)); L.push({ x0: F.x, y0: F.y, x1: clamp(F.x + F.dx * far, 6, 94), y1: F.y + far, how: k.how });
  }
  S.down = F.t + F.up;
  const y = F.y + F.dist, x = clamp(F.x + F.dx * F.dist, 6, 94), to = clamp(way(y) - x, -CAMEL.step, CAMEL.step), clear = x => !H.some(q => { const m = q[3] * K * S.down, dy = q[1] + cos(q[2]) * m * FLAT - y; return dy > -4 && dy < 26 && abs(q[0] + sin(q[2]) * m - x) < 1.5 * K; });
  S.rise = clamp(x + to * ([1, 0.5, 0, -0.5, -1].find(q => clear(x + to * q)) ?? 1), 5, 95);
}
const room = (i, S, d, py, at) => CAMEL.wide * long(i) + CAMEL.her + (S.y < py && at > -CAMEL.rump ? CAMEL.skis * ((py - S.y) / FLAT / (d || 1)) ** 2 : 0);
function leans(S, dt) {
  S.world.camels.forEach((e, i) => {
    if (abs(e[1] - S.y) > 2.7 * K || abs(e[0] - S.x) > 2.7 * K) return; const [d, px, py, at] = near(e, i, S.x, S.y), solid = room(i, S, d, py, at); if (d >= solid) return;
    const nx = (S.x - px) / (d || 1), ny = (S.y - py) / FLAT / (d || 1), o = solid - d, W = S.world, was = W.slips, fore = sign(sin(e[2])) || 1,
      end = was && was[0] === i && S.time - was[2] < 0.3 ? was[1] : abs(S.tx - S.x) > 6 ? sign(S.tx - S.x) : abs(at) > 0.3 ? sign(at) * fore : -fore; W.slips = [i, end, S.time];
    S.x = clamp(S.x + nx * o + end * max(0, -ny) * max(o * 0.8, 24 * dt), 4, 96); if (ny < 0) { S.y += ny * o * FLAT; S.speed = max(12, S.speed * (1 + 0.12 * ny)); } if (S.vx * nx < 0) S.vx *= 1 - abs(nx); if (ny < -0.5) S.vx = end * max(22, S.vx * end);
  });
}
export function meets(S, dt, ev, down, say, way) {
  if (!S.guess && !(S.down > 0) && !(S.air > 0) && S.time - (S.world.hit ?? -9) < 1.1) leans(S, dt);
  const W = S.world, H = W.camels; if (S.guess || S.down > 0 || S.air > 0 || S.time - (W.hit ?? -9) < 1.1) return;
  for (let i = 0; i < H.length; i++) {
    const e = H[i]; if (abs(e[1] - S.y) > 2.7 * K || abs(e[0] - S.x) > 2.7 * K) continue; const [d, px, py, at] = near(e, i, S.x, S.y), solid = room(i, S, d, py, at); if (d > solid + CAMEL.brush) continue;
    const nx = (S.x - px) / (d || 1), ny = (S.y - py) / FLAT / (d || 1), vx = sin(e[2]) * e[3] * K, vy = cos(e[2]) * e[3] * K * FLAT, into = -((S.vx - vx) * nx + (S.speed - vy) * ny); if (d > solid && into > 0) continue;
    const full = d <= solid && into > CAMEL.knock * (S.time < (W.shaky ?? -9) ? 1.8 : 1), k = hitAnimal(S, 'camel', { x: px, y: py }, ev, { vx, vy, len: 1, ...(full ? { floor: CAMEL.knock * 0.4 } : { floor: 1e9, brush: d <= solid ? 0.5 : 0.36 }) }); W.hit = S.time;
    const hard = full ? 1 : d <= solid ? 0.5 : 0.25; e[6] += (full && at <= -CAMEL.rump ? sign(sin(e[2])) || 1 : -(nx || 1)) * 26 * hard; e[7] += min(1, S.speed / 100) * 30 * hard; e[4] = full || d <= solid ? BOLTS : SHIES; e[5] = S.time; e[3] *= 0.5;
    say('bump', i, k.fall ? 2 : d <= solid ? 1 : 0, Math.round(at * 10) / 10, sign(S.x - e[0]) || 1, Math.round(S.x), Math.round(S.y));
    H.forEach((q, j) => { if (j !== i && full && hypot(q[0] - e[0], q[1] - e[1]) < 38 && q[4] < SHIES) { q[4] = HURRIES; q[5] = S.time + 0.12 + 0.08 * (j % 4); say('camel', j, HURRIES); } });
    if (k.fall && down) { thrown(S, H, i, at, px, py, down, k, way); W.shaky = S.time + (S.down > 0 ? S.down : 0) + 2.2; ev.push({ fall: { kind: 'camel', x: px, y: py }, hit: k.hit }); } return;
  }
}
export const placed = S => { S.world.camels = newHerd(S.world.herd, S.world.back); if (S.y > VALLEY + 150) S.world.camels.forEach((e, i) => { e[0] += WHO[i].v * K * 6 * (S.world.back && !WHO[i].home ? -1 : 1); }); };
