import { LAY as G } from './slalomreinlay.js';

const { sin, cos, abs, min, max, sign, hypot, atan2, sqrt, PI } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, spin = a => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
export const X = 0, Y = 1, A = 2, V = 3, ST = 4, SINCE = 5, BACK = 6, ON = 7, WAS = 8;
export const WITH = 0, RIGHT = 1, LEFT = -1, GONE = 2, GRAZES = 3;
export const MANY = G.graze.length, FIRST = MANY - (G.groups || []).reduce((n, q) => n + q.who.length, 0);
export const HERD = { room: 46, flee: 1.2, reach: 74, flank: 15, align: 0.9, pull: 0.013, turn: 3.2, most: 0.95, push: 62, apart: [6.4, 10.6], firm: 0.24, home: [1, 150], help: [0.3, 0.36], hold: 5, close: 0.78, drift: [9, 0.10] };
const GROUP = []; (G.groups || []).forEach((q, g) => q.who.forEach(i => { GROUP[i] = g; }));
export const groupOf = i => GROUP[i] ?? -1;
export const newHerd = () => G.graze.map(([x, y, a], i) => [x, y, a, 0, groupOf(i) < 0 ? WITH : GRAZES, -9, 0, 0, y]);
export function setOff(H) { const R_ = HERD, L = H.filter(h => h[ST] === WITH), m = L.reduce((s, h) => s + h[Y], 0) / L.length; for (const h of L) h[ON] = (h[Y] - m) * R_.close; }

const onSeg = (px, py, s) => { const [x0, y0, x1, y1] = s, dx = x1 - x0, dy = y1 - y0, t = clamp(((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy), 0, 1); return [px - x0 - dx * t, py - y0 - dy * t]; };
export const FENCES = G.fences;
export const bankAt = (q, x) => { const d = x - q.x; return q.y + q.lean * d + ss(6, 34, abs(d)) * (6 * sin(x * 0.055 + q.y) + 2.4 * sin(x * 0.13 + q.y * 2)); };
export const wideAt = (q, x) => q.w * (1 + ss(8, 30, abs(x - q.x)) * (0.26 * sin(x * 0.085 + q.y * 3) + 0.12 * sin(x * 0.19 + q.y)));

export function herdRun(S, W, dt, tell) {
  const R = HERD, H = W.herd, v0 = S.speed, own = W.own;
  const L = H.filter(h => h[ST] === WITH);
  const mouth = { x: G.pen.x, y: FENCES.at(-1)[1], w: 74 };
  const k0 = G.open.findIndex(q => q.y > W.cy + 4), open = k0 < 0 ? (W.cy > mouth.y - 170 ? mouth : null) : G.open[k0], help = k0 < 0 ? 0.6 : R.help[k0], river = G.rivers.find(q => W.cy < q.y + 26 && W.cy > q.y - 130), pen = G.pen;
  for (let i = 0; i < H.length; i++) {
    const h = H[i], dx = h[X] - S.x, dy = h[Y] - S.y, d = hypot(dx, dy * 0.8);
    if (W.wake && S.time - W.off < W.wake[i]) continue;
    if (h[ST] === GRAZES) { waits(S, W, h, i, dt); continue; }
    if (h[ST] === GONE) { const far = h[Y] - S.y; if (h[V] > 2) h[A] += clamp(h[BACK] * 1.15 - h[A], -2.8 * dt, 2.8 * dt); h[V] += ((d < 26 && !S.ended ? 22 : S.time - h[SINCE] < 2.2 ? 24 : 0) - h[V]) * 1.6 * dt; if (h[V] < 0.4 || railed(h)) { h[V] = 0; continue; } h[X] += sin(h[A]) * h[V] * dt; h[Y] += cos(h[A]) * h[V] * dt; if ((h[X] < 5 && sin(h[A]) < 0) || (h[X] > 95 && sin(h[A]) > 0)) h[A] += (0 - h[A]) * 3 * dt; if (far < -60) h[V] = 0; continue; }
    if (h[Y] > pen.y - 6 && h[ST] === WITH) { inPen(S, W, h, i, dt); continue; }
    const near = ss(R.reach + 16, 12, d), side = dx / hypot(dx, R.flank); let want = R.flee * side * near;
    if (W.wheel > 0 && h[ST] === WITH && h[Y] > W.bank) { h[V] += ((h[Y] < W.bank + 34 ? 34 : 5) - h[V]) * 2 * dt; h[A] += clamp(-h[A], -2 * dt, 2 * dt); h[Y] += cos(h[A]) * h[V] * dt; h[X] += sin(h[A]) * h[V] * dt; continue; }
    if (W.wheel > 0 && h[ST] === WITH && S.time - W.turned < late(i) * 0.7) { h[V] += (20 - h[V]) * 3.2 * dt; h[X] += sin(h[A]) * h[V] * dt; h[Y] += cos(h[A]) * h[V] * dt; continue; }
    if (W.wheel > 0 && h[ST] === WITH) { round(h, i, W.wx, W.wy, W.wr, 32, dt); continue; }
    let calm = 1;
    if (h[ST] !== WITH) {
      const s = h[ST], out = dx * s < 0, p = ss(76, 32, d), go = S.time - h[SINCE] < G.bolt; want = go ? s * 0.95 : s * 0.34 * (out ? 1 - 3.1 * p : 1 + 0.5 * p); if (out && !go) h[BACK] += p * dt;
      if (h[BACK] > 0.15 && h[A] * s < 0.05) { h[ST] = WITH; h[SINCE] = S.time; tell('back', i); }
      else if (S.time - h[SINCE] > G.patience && (h[X] - 50) * s > 30) { lose(S, h, s, i, tell); continue; }
    } else {
      let ax = 0, n = 0; for (const q of L) { if (q === h) continue; const e = hypot(q[X] - h[X], q[Y] - h[Y]); if (e < 24) { const w = 1 - e / 24; ax += q[A] * w; n += w; } }
      if (n) want += R.align * (ax / n - want) * 0.55; { const late = h[SINCE] > 0 && S.time - h[SINCE] < 3.5, m = late ? 0.7 : 0.35; want += clamp((W.cx - h[X]) * R.pull * (late ? 2.5 : 1), -m, m); }
      for (const q of G.groups) { if (q.by || W.round && W.round[G.groups.indexOf(q)]) continue; const m = H[q.who[0]], up = m[Y] - h[Y]; if (up > 46 || up < -20) continue; const e = (h[X] - m[X]) * -q.s; want += -q.s * 0.85 * ss(24, 9, e) * ss(46, 26, up); }
      want += 0.9 * ss(24, 14, W.cx) - 0.9 * ss(76, 86, W.cx); calm = 1 - 0.62 * ss(26, 84, d) * (0.55 + 0.45 * late(i + 5));
      if (open && (!river || open === mouth)) { const far = open.y - h[Y], k = ss(R.home[1], 50, far) * help * (h[SINCE] > 0 && S.time - h[SINCE] < 7 ? R.hold : 1), e = open.x - h[X], w = open.w / 2 - 5; if (far > -4 && abs(e) > w) want += k * clamp((abs(e) - w) / max(18, far * 0.55), 0, 1) * sign(e); }
      if (river) { want *= 0.4; const q = G.rivers.find(q => h[Y] < bankAt(q, h[X]) + wideAt(q, h[X]) + 5); if (q && q.y - h[Y] < 130) { const o = q.y - h[Y], w = o < 16 ? q.half - 3.2 : q.half - 3.2 + (o - 16) * 0.3, e = h[X] - q.x; if (abs(e) > w) want -= sign(e) * clamp((abs(e) - w) * 0.10, 0, 0.95); } }
    }
    for (const f of FENCES) { if (h[Y] < min(f[1], f[3]) - 36 || h[Y] > max(f[1], f[3]) + 6) continue; const [ex, ey] = onSeg(h[X], h[Y] + 6, f), e = hypot(ex, ey); if (e < 16) { const l = atan2(f[2] - f[0], f[3] - f[1]), g = abs(l) > PI / 2 ? l - sign(l) * PI : l; want += (g - want) * ss(16, 5, e); } }
    { const b = h[ST] === WITH ? 13 : 17; if (h[X] < b) want = max(want, h[ST] === WITH ? 0.7 * ss(13, 4, h[X]) : 0.3 * ss(17, 11, h[X])); if (h[X] > 100 - b) want = min(want, h[ST] === WITH ? -0.7 * ss(87, 96, h[X]) : -0.3 * ss(83, 89, h[X])); }
    want = clamp(want + R.drift[1] * sin(S.time * 0.8 + i * 1.7), -R.most, R.most); h[A] = spin(h[A]); h[A] += clamp((want - h[A]) * 6 * calm, -R.turn * calm, R.turn * calm) * dt;
    const slot = (own ? W.hy : S.y + R.room + W.long / 2) + h[ON] + (i ? R.drift[0] * (0.5 + late(i)) * sin(S.time * (0.5 + 0.7 * late(i + 9)) + i * 2.4) : 0), vt = clamp((own ? W.hv : v0) + (slot - h[Y]) * 0.95 + (d < 18 ? 20 : 0), 4, max(60, v0 * 1.75)) / max(0.58, cos(h[A])); h[V] += clamp(vt - h[V], -R.push * dt, R.push * dt);
    h[X] += sin(h[A]) * h[V] * dt; h[Y] += cos(h[A]) * h[V] * dt;
  }
  for (let i = 0; i < H.length; i++) { const h = H[i]; if (h[ST] === GONE) continue; for (const q of G.open) if (h[Y] >= q.y && h[WAS] < q.y && abs(h[X] - q.x) > q.w / 2 + 1.5) { const s = sign(h[X] - q.x); if (h[ST] === WITH) { h[ST] = s; h[SINCE] = S.time; h[BACK] = 0; tell('spill', i, s); } } }
  for (const h of H) if (h[Y] < pen.y) for (const q of G.rivers) { const y = bankAt(q, h[X]), e = h[X] - q.x; if (abs(e) > q.half - 1 && h[Y] > y - 6 && h[Y] < y + wideAt(q, h[X]) + 3) { if (h[ST] === GONE) { h[Y] = min(h[Y], y - 6); h[V] = 0; continue; } h[X] -= sign(e) * min(70 * dt, abs(e) - q.half + 2.2); const b = bankAt(q, h[X]) - 5.9; if (h[Y] < b + 9) h[Y] = min(h[Y], max(b, h[Y] - 100 * dt)); } }
  { const f = FENCES.at(-1), y = f[1]; for (const h of H) if (h[ST] === WITH && h[Y] > y - 34 && h[Y] < y + 8) { const lo = 13 - 0.12 * max(0, y - h[Y]); if (h[X] < lo) h[X] += min(60 * dt, lo - h[X]); else if (h[X] > 100 - lo) h[X] -= min(60 * dt, h[X] - 100 + lo); } }
  for (const h of H) h[WAS] = h[Y];
  apart(H, S, W);
  for (const h of H) if (h[Y] < pen.y) for (const q of G.rivers) { const e = h[X] - q.x, y = bankAt(q, h[X]); if (abs(e) > q.half - 2 && h[Y] > y - 3 && h[Y] < y + wideAt(q, h[X]) + 2 && abs(e) < q.half + 6) { h[X] = q.x + sign(e) * max(q.half - 2, abs(e) - 90 * dt); if (abs(e) > q.half - 0.6 && h[Y] < y + 1.5) h[Y] -= min(h[Y] - y + 3, 45 * dt); } }
  if (!S.ended) clear(H, S, dt);
  let cx = 0, cy = 0, n = 0, lo = 1e9, hi = -1e9; for (const h of H) if (h[ST] === WITH) { cx += h[X]; cy += h[Y]; n++; lo = min(lo, h[Y]); hi = max(hi, h[Y]); } if (n) { W.cx = cx / n; W.cy = cy / n; W.last = lo; W.first = hi; } W.n = W.near = n; W.lost = H.filter(h => h[ST] === GONE).length;
}
const railed = h => FENCES.some(f => hypot(...onSeg(h[X] + sin(h[A]) * 6, h[Y] + cos(h[A]) * 6, f)) < 4.2);
const late = i => { const s = sin(i * 12.9898 + 1.3) * 43758.5453; return s - Math.floor(s); };
function waits(S, W, h, i, dt) {
  const g = groupOf(i), q = G.groups[g], m = W.mind && W.mind[g] || 0, k = clamp((abs(m) - 0.25 * late(i + 2)) / 0.6, 0, 1), on = q.go && S.y > q.y - 135, room = m > 0 || h[X] * q.s < 50 * q.s + 42;
  if (on) { const to = 0.12 * sin(S.time + i * 2) + k * (m > 0 ? -0.45 : room ? 0.95 : 0.3) * q.s; h[V] += (q.go * (0.94 + 0.12 * late(i)) * (m > 0 ? 1 : 1 - 0.35 * k) - h[V]) * 1.6 * dt; h[A] += clamp(spin(to - h[A]), -0.5, 0.5) * 5 * dt; if (railed(h)) { h[V] = 0; return; } h[X] += sin(h[A]) * h[V] * dt * 0.5; h[Y] += h[V] * dt; return; }
  if (k > 0) h[A] = spin(h[A] + clamp(spin((m > 0 ? -1.05 - 0.3 * late(i) : 1.35 + 0.4 * late(i)) * q.s - h[A]) * 4, -3.4, 3.4) * k * dt);
  h[V] += ((k > 0.3 && room && cos(spin((m > 0 ? -1.2 : 1.5) * q.s - h[A])) > 0.6 ? (m > 0 ? 2.6 : 2) * k : 0) - h[V]) * 3 * dt; if (h[V] < 0.3 && k <= 0.3) h[V] = 0; h[X] += sin(h[A]) * h[V] * dt; h[Y] += cos(h[A]) * h[V] * dt;
}
function round(h, i, x, y, k, v, dt) {
  const ex = h[X] - x, ey = (h[Y] - y) / 1.2, r = hypot(ex, ey) || 1, to = k * (G.calves.includes(i) ? 7 : [23, 23, 15, 23, 15][i % 5]), at = atan2(ex, ey) + PI / 2 + clamp((r - to) * 0.09, -0.6, 1.1);
  const off = spin(at - h[A]); h[A] += clamp(off * 5, -3.1, 3.1) * dt; h[V] += (v * (0.55 + 0.45 * r / 23) * (0.45 + 0.55 * max(0, cos(off))) - h[V]) * 3 * dt; h[X] += sin(h[A]) * h[V] * dt; h[Y] += cos(h[A]) * h[V] * dt;
}
function inPen(S, W, h, i, dt) { const p = G.pen; if (h[Y] < p.y + 14) { h[A] += clamp(clamp((p.x - h[X]) * 0.02, -0.3, 0.3) - h[A], -3 * dt, 3 * dt); h[V] += clamp(44 - h[V], -40 * dt, 40 * dt); h[Y] += cos(h[A]) * h[V] * dt; h[X] += sin(h[A]) * h[V] * dt; return; } W.home ??= S.time; const t = S.time - W.home, k = late(i + 3), stop = 2.6 + 4 * k; if (t > stop) { h[V] = max(0, h[V] - 9 * dt); h[X] += sin(h[A]) * h[V] * dt; h[Y] += cos(h[A]) * h[V] * dt; if (h[V] > 1) h[A] += 0.5 * dt * (k - 0.2); return; } round(h, i, p.x, p.cy, p.r, max(6, 30 - 5 * t) * (0.72 + 0.5 * k), dt); }
function lose(S, h, s, i, tell) { h[ST] = GONE; h[SINCE] = S.time; h[BACK] = s; tell('gone', i, s); }
const AIR = [1.25, 0.9, 1.4, 0.95, 1.1, 0.85, 1.3];
function apart(H, S, W) {
  const R = HERD, L = H.filter(h => h[ST] !== GONE && h[ST] !== GRAZES), stand = H.filter(h => h[ST] === GRAZES || h[ST] === GONE), tight = W.wheel > 0 || W.home != null;
  for (let k = 0; k < 2; k++) {
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const p = L[i], q = L[j], dx = q[X] - p[X], dy = q[Y] - p[Y]; if (abs(dx) > 15 || abs(dy) > 15) continue;
      const a = tight ? 1 : (AIR[H.indexOf(p) % 7] + AIR[H.indexOf(q) % 7]) / 2, h = p[A] + spin(q[A] - p[A]) / 2, s = sin(h), c = cos(h), al = (dx * s + dy * c) / (R.apart[1] * a), si = (dx * c - dy * s) / (R.apart[0] * a), e = al * al + si * si;
      if (e < 1 && e > 1e-6) { const l = sqrt(e), m = (1 - l) * R.firm / l, u = al * m * 3.6, w = si * m * 3.2; p[X] -= u * s + w * c; p[Y] -= u * c - w * s; q[X] += u * s + w * c; q[Y] += u * c - w * s; }
    }
    for (const q of G.groups) for (const i of q.who) if (H[i][ST] === GRAZES) { const p = H[i]; p[X] = clamp(p[X], 5, 95); for (const j of q.who) if (j > i && H[j][ST] === GRAZES) { const o = H[j], dx = o[X] - p[X], dy = o[Y] - p[Y], e = hypot(dx / 7, dy / 9); if (e < 1) { const m = (1 - e) * 1.2 / (hypot(dx, dy) || 1); p[X] -= dx * m; p[Y] -= dy * m; o[X] += dx * m; o[Y] += dy * m; } } }
    for (const h of L) for (const q of stand) { const dx = h[X] - q[X], dy = h[Y] - q[Y], e = hypot(dx / 7.5, dy / 10); if (e < 1) h[X] += (sign(dx) || 1) * min((1 - e) * 3, 1.1); }
    for (const h of H) if (h[ST] !== WITH && h[Y] > G.pen.y - 6) { const p = G.pen, ex = (h[X] - p.x) / p.rx, ey = (h[Y] - p.cy) / p.ry, e = hypot(ex, ey); if (e < 1.09 && e > 1e-6) { h[X] = p.x + ex / e * 1.09 * p.rx; h[Y] = p.cy + ey / e * 1.09 * p.ry; } }
    for (const h of H) for (const f of FENCES) { if (h[Y] < min(f[1], f[3]) - 4 || h[Y] > max(f[1], f[3]) + 4) continue; const [ex, ey] = onSeg(h[X], h[Y], f), e = hypot(ex, ey); if (e < 3.6 && e > 1e-6) { h[X] += ex / e * (3.6 - e); h[Y] += ey / e * (3.6 - e); } }
  }
}
function clear(H, S, dt) {
  const W = S.world, still = W.wheel > 0 || S.down > 0 || S.time - (W.hit ?? -9) < 1.3;
  for (const h of H) { const dx = h[X] - S.x, dy = h[Y] - S.y; if (abs(dx) > 11 || abs(dy) > 11) continue; if (!still && S.vx * dx + S.speed * dy > 3 * hypot(dx, dy) && ((S.vx - sin(h[A]) * h[V]) * dx + (S.speed - cos(h[A]) * h[V]) * dy) / (hypot(dx, dy) || 1) > 5) continue; const s = sin(h[A]), c = cos(h[A]), al = (dx * s + dy * c) / 9, si = (dx * c - dy * s) / 6.2, e = hypot(al, si); if (e >= 1) continue; const d = hypot(dx, dy) || 1, m = min(110 * dt, d * (1 / max(e, 0.2) - 1)), side = sign(dx) || 1; h[X] += m * (dx / d + side * 0.5) / 1.1; h[Y] += m * dy / d / 1.1; if (h[ST] !== GONE) h[A] += clamp(spin(atan2(dx, dy) - h[A]), -1, 1) * 5 * dt; }
}
export const ROUND = { sees: 58, near: 40, past: 4, mid: 1.5, reach: 17, tired: 118, sure: 6, from: 132, full: 108, off: 74, soon: 6 };
function minds(S, W, q, mid, d) {
  const R = ROUND; if (!q.by) { const m = clamp(((S.x + 0.25 * S.vx) * q.s - mid - R.mid) / R.sure, -1, 1); return m * (m > 0 ? ss(R.from, R.full, d) : ss(R.off, R.off - 16, d)); }
  const y = q.y - W.cy; if (y > 120 || W.own && W.last < G.rivers.at(-1).y + 4) return 0; if ((S.x - W.cx) * q.s > 2) return -ss(120, 95, y);
  let e = 1e9; for (const h of W.herd) if (h[ST] === WITH) e = min(e, abs(h[X] - q.x)); return ss(44, 24, e) * ss(120, 95, y);
}
export function gather(S, W, dt, tell) {
  (G.groups || []).forEach((q, g) => {
    const w = W.round ||= {}; if (w[g]) return; const L = q.who.map(i => W.herd[i]), mid = L.reduce((s, h) => s + h[X] * q.s, 0) / L.length, top = Math.min(...L.map(h => h[Y])), d = top - S.y; if (d > 170) return; { const m = W.mind ||= {}; m[g] = (m[g] || 0) + (minds(S, W, q, mid, d) - (m[g] || 0)) * min(1, ROUND.soon * dt); } if (d > (q.by ? 150 : ROUND.sees)) return;
    if (!(W.saw ||= {})[g]) { W.saw[g] = 1; tell('saw', g, q.s); }
    const met = q.by ? W.herd.some(h => h[ST] === WITH && L.some(o => hypot(h[X] - o[X], (h[Y] - o[Y]) * 0.8) < ROUND.reach)) : d < ROUND.near && S.x * q.s > mid + ROUND.mid; if (met) { w[g] = 1; if (!q.by) W.met = [S.time, q.s, g]; q.who.forEach((i, k) => { const h = W.herd[i]; h[ST] = WITH; h[SINCE] = S.time; h[V] = q.go || 14 + 5 * k; h[BACK] = 0; h[ON] = Math.min(0, W.last - W.cy) - 4 - 6 * k; }); tell('join', g, q.s, q.who.length); }
    else if (d < -ROUND.past || (q.go && top > q.y + ROUND.tired + (W.mind[g] > 0.2 ? 60 : 0))) { w[g] = -1; const near = d < 20; q.who.forEach(i => { const h = W.herd[i]; h[V] = max(h[V], 9); lose(S, h, near && abs(h[X] - S.x) < 20 ? sign(h[X] - S.x) || q.s : q.s, i, tell); }); tell('past', q.who[0], q.s, g); }
  });
}
export function peel(S, W, s, n, tell) { W.herd.map((h, i) => [h, i]).filter(([h, i]) => h[ST] === WITH && h[Y] < W.cy + 8).sort((p, q) => (q[0][X] - p[0][X]) * s).slice(0, n).forEach(([h, i]) => { h[ST] = s; h[SINCE] = S.time; h[BACK] = 0; tell('stray', i, s); }); }
export { onSeg };
export const after = S => { const W = S.world; return { time: S.time, x: S.x, y: S.y, speed: 40, ended: true, world: { ...W, own: true, hy: W.cy, hv: 46, wheel: 0, fear: 0, home: null, herd: W.herd.map(h => h.slice()) } }; };
export function goHome(T, dt) { const W = T.world; T.time += dt; W.hy += W.hv * dt; herdRun(T, W, dt, () => {}); return W; }
