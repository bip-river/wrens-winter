import { LAY as G } from './slalomdawnlay.js';
import { wayAlong } from './slalomdawnway.js';
import { Solids, gapTo, goes } from './slalomsolid.js';

const { sin, cos, abs, min, max, sign, atan2, hypot, PI } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, spin = a => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
const hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

export const WHO = [
  { lane: 0, on: 30, by: [10.5, 7], wood: 24 },
  { lane: -14.5, on: 19, by: [-10, 15] },
  { lane: 14.5, on: 25, by: [10.5, 28], wood: 43 },
  { lane: -14.5, on: -4, by: [-10, -7] },
  { lane: 14.5, on: 2, by: [10.5, -15], wood: -19 },
  { lane: -14, on: -28, by: [-19, 4] },
  { lane: 14, on: -21, by: [19.5, -10], wood: -35 },
  { lane: -25, on: 9, by: [-19, 25] },
  { lane: -24, on: -13, by: [-10, -29], calf: 1 },
  { lane: 25, on: 12, by: [19.5, 17], wood: 60 },
  { lane: 24, on: -8, by: [19.5, -27], wood: -50, calf: 1 },
  { lane: 1, on: -44, by: [-19, -18] },
];
export const MANY = WHO.length;
const POST = 0.7, STANDS = new Solids([...G.trees.filter(t => t[4]).map(t => [t[0], t[1], t[4]]), ...[...G.in, ...G.swing, ...G.home, ...G.fork, ...G.fork.map(q => [q[3], q[4], q[2]])].flatMap(([x, w, y]) => [[x - w / 2, y, POST], [x + w / 2, y, POST]]), [10, G.fin, 0.9], [90, G.fin, 0.9]]);
export const ELK = { turn: 2.9, up: 54, down: 58, chase: [-22, 30], room: 8, aside: 40, apart: [7.2, 15], wide: 1.6, long: 4.6 };
export const JUMP = [G.creek.y - 5, G.creek.y + G.creek.w + 22];
const [F0, F1] = [G.open[1][1], G.open.at(-1)[1]], D0 = G.deep[0], D1 = G.deep[1];

const isled = y => ss(G.isle[1] - 100, G.isle[1] - 50, y) * ss(G.isle[1] + 90, G.isle[1] + 45, y), TOGETHER = 0.62, as = y => TOGETHER * (1 - isled(y)) * ss(G.creek.y, G.creek.y - 60, y);
export const RANKS = { wide: 1.1, close: 0.74, hers: 0.35, wary: 5.5 };
const sideOf = i => (WHO[i].lane < 0 || (WHO[i].lane < 2 && i) ? -1 : 1);
const ROUND = 3.9, GATED = [0, 1].map(k => [...G.fork.map(([x, w, y, x2, w2]) => (k ? [x2, w2, y] : [x, w, y])), ...G.swing, ...G.home].map(([x, w, y]) => [x - w / 2 - ROUND, x + w / 2 + ROUND, y]));
export function laneX(i, y, S, e, look = 0) {
  const w = WHO[i], W = S.world, side = sideOf(i), st = e[4], n = W.near;
  if (!st) { const e1 = 5 + 2.2 * (i % 3), wood = ss(F0 - 40, F0 + 20, y) * ss(F1 + 30, F1 - 20, y); return side < 0 ? e1 : lerp(100 - e1, wayAlong('lane', y), wood); }
  const L = W.lead, F = W.file, clear = w.wood == null ? 1 : w.wood > 0 ? ss(15, 22, e[1] - S.y) : ss(-11, -17, e[1] - S.y), wary = W.wary === i ? side * RANKS.wary : 0; let x = 0;
  if (L < 1) { const way = wayAlong(side > 0 && i ? 'round' : 'herd', y - as(y) * w.on); x = way + (e[7] + e[8] * look - wayAlong('herd', S.y + look)) * RANKS.hers * n * (1 - isled(y)) + w.lane * lerp(RANKS.wide, RANKS.close, n) + wary; }
  if (L > 0) {
    let b = e[7] + e[8] * look + w.by[0] * lerp(1.16, 1, n) + wary; const c = W.wood * ss(F0 + 20, F0 + 70, y) * ss(F1 + 40, F1 - 20, y); if (w.wood != null) b = lerp(b, e[7] + 0.6 * e[8] * look + 3, F * clear); else if (F && side > 0) b = lerp(b, min(b, 60), F);
    if (c > 0) b = lerp(b, w.wood != null ? wayAlong('lane', y) + 1.4 * sin(y * 0.05 + i) : wayAlong('open', y) + (side < 0 ? w.by[0] * 0.8 : 7), c * clear);
    for (const [l, r, gy] of GATED[W.wood > 0.5 ? 1 : 0]) { const d = gy - (y - look); if (d < -12 || d > 44) continue; if ((c > 0.5 || F > 0.5) && w.wood != null) continue; const k = ss(44, 16, d) * ss(-12, -5, d), to = side < 0 ? min(b, l) : max(b, r); b = lerp(b, to, k); }
    x = lerp(x, b, L);
  }
  x += 1.2 * sin(y * (0.021 + 0.006 * hash(i)) + i * 2.1);
  return x < 11 ? 5 + 6 * Math.exp((x - 11) / 6) : x > 89 ? 95 - 6 * Math.exp((89 - x) / 6) : x;
}
const AFTER = WHO.map((w, i) => WHO.filter((q, k) => k && sideOf(k) === sideOf(i) && q.on > w.on).length);
export function ahead(i, y, S, st) {
  const w = WHO[i], W = S.world, c = max(W.file, W.wood * ss(F1 + 40, F1 - 10, y)); if (!st) return sideOf(i) > 0 && c > 0.5 ? -40 - 17 * AFTER[i] : 44 - 15 * AFTER[i];
  const o = lerp(lerp(w.on, w.on * 0.86, W.near), w.by[1], W.lead); return (w.wood != null && c > 0 ? lerp(o, w.wood, c) : o) + 2.4 * sin(y * 0.013 + i * 1.9);
}
export const newHerd = () => G.graze.map(([x, y, a]) => [x, y, a, 0, 1, -9, 0, 50, 0]);
export function placed(S) { const W = S.world; W.herd.forEach((e, i) => { const y = S.y + ahead(i, S.y, S, e[4]); e[7] = S.x; e[8] = 0; e[0] = laneX(i, y, S, e); e[1] = y; e[2] = 0; e[3] = S.speed || 40; e[6] = 0; }); }

export function near(e, x, y) { const s = sin(e[2]), c = cos(e[2]) * 0.8, dx = x - e[0], dy = y - e[1], t = clamp((dx * s + dy * c) / (s * s + c * c), -ELK.long, ELK.long); return hypot(dx - s * t, (dy - c * t) / 0.8); }

const PARTS = [[-4, 1.7], [-1.4, 1.7], [1.4, 1.7], [4.2, 1.3], [6.6, 1]];
export const partsOf = e => { const s = sin(e[2]), c = cos(e[2]) * 0.8; return PARTS.map(([m, r]) => [e[0] + s * m, e[1] + c * m, r]); };
function kept(e, P, mx, my, T) {
  const x = clamp(e[0] + mx, 4, 96) - e[0]; if (x !== mx && T.some(s => P.some(([a, b, r]) => { const g = gapTo(s, a + x, b + my)[0] - r; return g < 0 && g < gapTo(s, a, b)[0] - r; }))) return false;
  e[0] += x; e[1] += my; return true;
}
function shoulders(H, dt) {
  const P = H.map(partsOf), most = 34 * dt;
  for (let n = 0; n < 2; n++) for (let i = 1; i < H.length; i++) for (let k = 0; k < i; k++) {
    if (abs(H[i][1] - H[k][1]) > 13 || abs(H[i][0] - H[k][0]) > 13) continue; let deep = 0.1, nx = 0, ny = 0;
    for (const a of P[i]) for (const b of P[k]) { const dx = a[0] - b[0], dy = (a[1] - b[1]) / 0.8, r = hypot(dx, dy) || 1, d = a[2] + b[2] - r; if (d > deep) { deep = d; nx = dx / r; ny = dy / r; } }
    if (deep <= 0.1) continue; const m = min(deep, most);
    for (const [j, s] of [[i, 1], [k, -1]]) { const e = H[j], T = STANDS.near(e[1] - 10, e[1] + 14), [mx, my] = goes(P[j], s * nx * m, s * ny * m * 0.8, T, dt, 60, 24); kept(e, P[j], mx, my, T); P[j] = partsOf(e); }
  }
}
const lies = (e, dt) => { const s = sin(e[2]), c = cos(e[2]) * 0.8, r = [e[0] - 4 * s, e[1] - 4 * c, e[0] + 6 * s, e[1] + 6 * c, 1.6]; r.dx = s * e[3] * dt; r.dy = c / 0.8 * e[3] * dt; return r; };

const AWAY = [0, 0, 0, 0, 0];
const BEHIND = [115, 95];
function catchUp(H, e, S) {
  const y = S.y - BEHIND[1]; if (y > JUMP[0] - 20 && y < JUMP[1] + 10) return;
  for (const x of [50, 40, 60, 30, 70, 22, 78]) {
    const P = partsOf([x, y, e[2]]), clear = L => P.every(p => L.every(o => hypot(p[0] - o[0], p[1] - o[1]) > p[2] + o[2] + 1));
    if (clear(STANDS.near(y - 12, y + 14)) && H.every(q => q === e || abs(q[1] - y) > 20 || clear(partsOf(q)))) { e[0] = x; e[1] = y; e[3] = S.speed; e[6] = 0; return; }
  }
}
export function herdRun(S, dt, on, back) {
  const H = S.world.herd, down = S.down > 0, v = down ? 0 : S.speed;
  for (let i = 0; i < H.length; i++) {
    const e = H[i], late = on - 0.09 * ((i * 5) % MANY); if (late < 0) continue;
    if (e[4] && !S.ended && e[1] < S.y - BEHIND[0]) catchUp(H, e, S);
    { const k = min(1, dt / (0.03 + 0.004 * hypot(e[0] - S.x, e[1] - S.y))), vx = down ? 0 : clamp(0.6 * (S.tx - S.x) * 7 + 0.4 * S.vx, -70, 70) / max(24, S.speed); e[7] += (S.x - e[7]) * k + vx * S.speed * dt * (1 - k); e[8] += (vx - e[8]) * k; }
    const ty = S.y + (down ? 14 + max(16, ahead(i, e[1], S, e[4])) : ahead(i, e[1], S, e[4])) + back, look = 12 + 0.26 * e[3];
    let gx = laneX(i, e[1] + look, S, e, look) + e[6]; if (e[4] && e[5] > 0 && S.time - e[5] < 5) gx = lerp(laneX(i, e[1] + look, S, AWAY), gx, max(ss(26, 9, abs(ty - e[1])), ss(4, 5, S.time - e[5])));
    let vy = clamp(v + clamp((ty - e[1]) * 1.15, ELK.chase[0] - (down ? 60 : 0), ELK.chase[1]), 0, 116); if (late < 3) vy = max(vy, 26 * ss(0.2, 1.6, late));
    if (S.ended || (e[1] > JUMP[0] - 12 && e[1] < JUMP[1])) vy = max(vy, S.ended ? 40 : 60);
    for (const [ox, oy, r] of STANDS.near(e[1], e[1] + 44)) { const d = oy - e[1]; if (d < 1 || d > 44) continue; const x = e[0] + (gx - e[0]) * min(1, d / look), m = r + ELK.wide + 1.5 - abs(x - ox); if (m > 0) { const own = laneX(i, oy, S, e, max(0, d)) - ox, s = ox > 89 ? -1 : ox < 11 ? 1 : d < 9 || abs(own) < 1 ? sign(x - ox) || 1 : sign(own); gx += s * (s === sign(x - ox) ? m : r + ELK.wide + 1.5 + abs(x - ox)) * max(1, look / d) * 1.1; } }
    let want = atan2(gx - e[0], look); if (vy < 4 && e[3] < 6) want = e[2];
    const faced = e[2], turn = clamp(spin(want - e[2]) * 5.5, -ELK.turn, ELK.turn) * ss(0, 7, e[3]); e[2] = spin(e[2] + turn * dt); const off = abs(spin(want - e[2])); if (late > 1.6 && off < 1.4) e[2] = clamp(e[2], -1.35, 1.35);
    const go = vy / max(0.6, cos(e[2])) * lerp(1, 0.35, ss(0.7, 1.9, off));
    let push = 0, hold = 0, block = 0, cap = 99; if (!down && e[1] < S.y - 2 && e[1] > S.y - 34 && abs(e[0] + sin(e[2]) * e[3] * 0.25 - S.x - S.vx * 0.25) < 9) cap = max(6, v + (S.y - e[1] - 17) * 2.6); for (let k = 0; k < H.length; k++) { if (k === i) continue; const q = H[k], dy = abs(q[1] - e[1]) / ELK.apart[1]; if (dy > 1) continue; const dx = e[0] - q[0]; if (abs(dx) < 5 && (q[1] > e[1] || (q[1] === e[1] && k < i))) { block = max(block, (1 - dy) * 34); if (abs(dx) < 4.2) cap = min(cap, max(8, q[3] + ((q[1] - e[1]) / 0.8 - 13) * 2.4)); } const m = ELK.apart[0] * (1 - dy * dy); if (abs(dx) < m) push += (m - abs(dx)) * (dx || i - k > 0 ? sign(dx || i - k) : -1) * 3.2 * (i === 0 ? 0.35 : k === 0 ? 1.6 : 1); }
    const berth = ELK.room + (abs(ty - e[1]) > 9 ? 2.5 : 0); if (!down) for (const t of [0, 0.2, 0.4]) {
      const s = sign(e[0] - S.x) || 1, dx = s * (e[0] - S.x - (S.vx - sin(e[2]) * e[3]) * t), dy = (e[1] - S.y - (cos(e[2]) * e[3] - S.speed) * t) / 17, m = berth * (1 - dy * dy); if (abs(dy) < 1 && dx < m) { push += min(m - dx, 14) * s * 5; if (dx < 6) hold = max(hold, (1 - 0.4 * t) * min(1, (6 - dx) / 2)); } }
    if (e[1] > JUMP[0] && e[1] < JUMP[1]) push *= 0.3;
    e[3] += clamp(min(go - block, cap) + hold * (e[1] > S.y ? 24 : -24) - e[3], -ELK.down * dt, ELK.up * dt * (1 + hold)); e[3] = max(0, e[3]);
    e[6] += clamp(push * 0.09, -9, 9) * dt * 3 - e[6] * 0.9 * dt; const sx = clamp(push, -ELK.aside, ELK.aside);
    let mx = (sin(e[2]) * e[3] + sx * ss(3, 20, e[3])) * dt, my = cos(e[2]) * e[3] * dt; const P = partsOf(e), L = []; for (let k = 0; k < H.length; k++) if (k !== i && abs(H[k][1] - e[1]) < 20 && abs(H[k][0] - e[0]) < 20) L.push(lies(H[k], dt));
    if (L.length) [mx, my] = goes(P, mx, my, L, dt, 20); const T = STANDS.near(e[1] - 10, e[1] + 14); [mx, my] = goes(P, mx, my, T, dt, 60, 24);
    if (!kept(e, P, mx, my, T)) { e[2] = faced; e[1] -= 20 * dt; e[3] = max(5, e[3] - 2 * ELK.down * dt); }
  }
  shoulders(H, dt);
}

const LINE = 47, SPOTS = [
  [[86, 40], [81, LINE], [57, LINE]], [[30, 44], [34, 66], [46, 79]], [[70, 60], [72, 76], [66, 84]], [[30, 34], [22, 58], [29, 75]], [[73, 14], [62, 41], [22, LINE - 3]], [[16, 44], [10, 64], [13, 72]],
  [[78, 34], [80, 60], [83, 71]], [[26, 56], [26, 80], [35, 88]], [[24, 20], [15, 50], [20, 70]], [[66, 40], [54, 57], [38, LINE + 11]], [[70, 10], [66, 40], [73, LINE + 14]], [[22, 12], [9, 46], [6, 60]],
], FACE = [-1.45, 1.3, -1.7, 1.0, -1.3, 0.7, -1.9, 1.9, 1.2, -1.2, -1.5, 0.4];
export function herdHome(H, t, dt, her) {
  for (let i = 0; i < H.length; i++) {
    const e = H[i], others = () => { const L = []; for (let k = 0; k < H.length; k++) if (k !== i && abs(H[k][1] - e[1]) < 20 && abs(H[k][0] - e[0]) < 20) L.push(lies(H[k], dt)); return L; };
    if (!e[4]) { e[3] = max(0, e[3] - 34 * dt); const P = partsOf(e), [mx, my] = goes(P, ...goes(P, sin(e[2]) * e[3] * dt, cos(e[2]) * e[3] * dt, others(), dt, 24), STANDS.near(e[1] - 12, e[1] + 14), dt, 60); e[0] = clamp(e[0] + mx, 3, 97); e[1] += my; continue; }
    const P = SPOTS[i], leg = e.leg || (e.leg = 0), [px, py] = P[min(leg, 2)], x = px, y = G.fin + py, dx = x - e[0], dy = y - e[1], d = hypot(dx, dy / 0.8), wait = i === 0 && leg === 1 && t < 1.5;
    let vy = leg === 0 ? (i ? 72 : clamp(d * 1.3, 5, 44)) : leg === 1 ? (i ? 40 : 20) : i ? min(34, 4 + d * 1.15) : min(27, 4 + d * 1.2); if (wait) vy = 0; if (leg > 2 || (leg === 2 && d < 1.6)) { vy = 0; if (leg === 2) { e.leg = 3; e.since = t; } }
    if (leg < 2 && (d < (i ? 9 : 5) || (leg === 0 && i && e[1] > y - 4))) e.leg = leg + 1;
    e.stuck = e.leg < 3 && !wait && t > 1 && e[3] < 4 ? (e.stuck || 0) + dt : 0; if (e.stuck > 0.7) { e.stuck = 0; if (++e.leg > 2) { e.since = t; vy = 0; } }
    let want = e.leg > 2 ? FACE[i] : atan2(dx, dy); if (wait) want = -1.2; const off = spin(want - e[2]);
    let push = 0; for (let k = 0; k < H.length; k++) { if (k === i) continue; const q = H[k], ax = q[0] - e[0], ay = (q[1] - e[1]) / 0.8, r = hypot(ax, ay), s = sin(e[2]), c = cos(e[2]), ahead = ax * s + ay * c, side = ax * c - ay * s; if (ahead > 0 && ahead < 26 && abs(side) < 7) { vy = min(vy, max(e.leg > 2 ? 0 : 2, q[3] * 0.9 + (ahead - 13) * 1.6)); push -= (sign(side) || 1) * (1 - ahead / 26) * 0.7; } if (r < 7) push -= (sign(side) || 1) * 0.3; }
    const [ox, oy] = [her.x - e[0], (her.y - e[1]) / 0.8], hd = hypot(ox, oy); if (hd < 15 && e[3] > 1) push -= (sign(ox * cos(e[2]) - oy * sin(e[2])) || 1) * (1 - hd / 15) * 1.2;
    const most = e[3] > 1.5 ? min(2.6, 46 / max(e[3], 12)) : e.leg > 2 ? 0.5 : 0; e[2] = spin(e[2] + clamp((off + (e.leg > 2 ? 0 : push)) * 3.2, -most, most) * dt); vy *= lerp(1, 0.5, ss(0.6, 1.8, abs(off)));
    e[3] += clamp(vy - e[3], -40 * dt, 30 * dt);
    let mx = sin(e[2]) * e[3] * dt, my = cos(e[2]) * e[3] * dt * 0.8; const L = others(), Q = partsOf(e); L.push([her.x, her.y, her.x, her.y + 1, 3.2]);
    [mx, my] = goes(Q, mx, my, L, dt, 24); [mx, my] = goes(Q, mx, my, STANDS.near(e[1] - 12, e[1] + 14), dt, 60); e[0] = clamp(e[0] + mx, 3, 97); e[1] += my;
  }
  shoulders(H, dt);
}
