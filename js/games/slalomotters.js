const { sin, cos, tan, abs, min, max, hypot, atan2, exp, sqrt, floor, PI } = Math, TAU = PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, lerp = (a, b, k) => a + (b - a) * k, turn = a => atan2(sin(a), cos(a));

export const N = 10, HEAD = 0, NECK = 1, CHEST = 2, HIPS = 5, TAIL = 6;
const GAP = [1.1, 1.15, 1.25, 1.25, 1.25, 1.15, 1.1, 1.1, 1.0];
export const THICK = [0.66, 0.62, 0.84, 0.92, 0.94, 0.95, 0.60, 0.42, 0.28, 0.14];
export const AT = { start: 757, hole: [91.8, 747.5], sees: 600, off: 694, dam: [60, 660], dig: [85.8, 837], outs: [[83.2, 886], [87.4, 888.5]], crest: 900, foot: 911, soft: 968, heap: [86, 984] };
const G0 = 150, LOW = 285, WAY = { lo: [[738, 70], [760, 72], [776, 79.5], [790, 84], [806, 85.3], [822, 85.7], [837, 85.6], [886, 83.2], [905, 82], [930, 80.5], [952, 81.5], [984, 83]], hi: [[738, 88], [762, 87], [790, 87], [806, 87.6], [822, 87.8], [837, 86.2], [886, 87.4], [905, 87.4], [930, 86.4], [952, 88], [984, 89]] };
const line = (L, y) => { let i = 1; while (i < L.length - 1 && L[i][0] < y) i++; const a = L[i - 1], b = L[i]; return lerp(a[1], b[1], clamp((y - a[0]) / (b[0] - a[0]), 0, 1)); };

export const KIN = [
  { id: 'dash', k: 0.92, gap: 12, back: 0, out: 0.44, at: [81, 758], tint: [1.14, 0.98, 0.86] },
  { id: 'roly', k: 0.98, gap: 17.5, back: -10, out: 0.34, at: [87, 757], tint: [1.22, 1.12, 1.02] },
  { id: 'ma', k: 1.08, gap: 13, back: 14, out: 0.76, at: [73.5, 755], tint: [0.64, 0.64, 0.70] },
  { id: 'tag', k: 0.72, gap: 18, back: 22, out: 0.16, at: AT.hole, tint: [1.62, 1.46, 1.28] },
];

export function family({ ground, solid = [], seed = 1 } = {}) {
  let n = seed * 7919 % 2147483647 || 1; const rnd = () => { n = (n * 48271) % 2147483647; return n / 2147483647; };
  const O = { ground, solid, rnd, t: 0, off: null, all: [], marks: [], holes: [], won: null, first: null };
  O.all = KIN.map((q, i) => ({ q, i, id: q.id, k: q.k, x: q.at[0], y: q.at[1], z: 0, vz: 0, v: 0, h: 0, hv: 0, yaw: 0, spin: 0, roll: q.id === 'roly' ? PI : 0, bend: 0, up: q.id === 'ma' ? 1 : 0, low: 0, hump: 0, pit: 0, lift: 0, tail: 0, wag: 0, mode: 'wait', t: 0, ph: 0, hops: 0, slid: 0, soft: 0, look: [0, 0], see: [0, 0, 0], glance: 0, P: new Float64Array(N * 3), W: new Float64Array(N * 3), over: new Float64Array(N), feet: [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]], hid: q.id === 'tag' ? 1 : 0, mark: null, wind: rnd() * 9, r: rnd() }));
  O.all[0].h = 0.12; O.all[1].h = 1.2; O.all[2].h = -1.35; O.all[3].h = -0.6; O.holes.push({ x: AT.hole[0], y: AT.hole[1], h: -0.6, r: 1.5, at: -9 });
  for (const o of O.all) { o.z = ground(o.x, o.y); o.P.set(shape(O, o)); }
  return O;
}

const T = new Float64Array(N * 3), PITCH = new Float64Array(N);
export function shape(O, o) {
  const k = o.k, up = ss(o.up), h = o.h + o.yaw, wind = 0.19 * ss(o.low) * (1 - up) * min(1, o.v / 30), lag = o.lag || 0;
  for (let i = 0; i < N - 1; i++) {
    const body = i >= 1 && i < HIPS, hump = o.hump * (i === 0 ? -0.5 : i === 1 ? -0.8 : i === 2 ? -0.75 : i === 3 ? 0.05 : i === 4 ? 0.8 : i === 5 ? 0.6 : 0), tail = i >= TAIL - 1 ? o.tail * (0.5 + 0.35 * (i - 5)) + o.wag * 0 : 0;
    PITCH[i] = (body || i === 0 ? o.pit : o.pit * 0.4) + hump + tail + (i === 1 ? o.low * 0.60 : i === 0 ? o.low * 0.34 : 0) + up * (i === 0 ? 0.15 : i === 1 ? 1.25 : i < HIPS ? 1.36 - 0.10 * (i - 1) : i === 5 ? 0.35 : 0.02);
  }
  T[CHEST * 3] = T[CHEST * 3 + 1] = T[CHEST * 3 + 2] = 0; let s = 0;
  const side = o.see[1] || 0;
  for (let i = CHEST - 1; i >= 0; i--) { const L = GAP[i] * k, a = h + o.bend * (s + L / 2) + side * (i ? 0.30 : 0.62) + wind * sin(o.wind * 6 - i * 0.8), p = PITCH[i], c = cos(p) * L, j = i * 3, m = j + 3; T[j] = T[m] + sin(a) * c; T[j + 1] = T[m + 1] + cos(a) * c; T[j + 2] = T[m + 2] + sin(p) * L; s += L; }
  s = 0; for (let i = CHEST; i < N - 1; i++) { const L = GAP[i] * k, a = h + o.bend * (s - L / 2) + (i >= TAIL ? (o.wag + lag) * (i - 5) * 0.5 : 0) + wind * sin(o.wind * 6 - i * 0.8), p = PITCH[i], c = cos(p) * L, j = i * 3, m = j + 3; T[m] = T[j] - sin(a) * c; T[m + 1] = T[j + 1] - cos(a) * c; T[m + 2] = T[j + 2] - sin(p) * L; s -= L; }
  let mx = 0, my = 0; for (let i = 1; i < 7; i++) { mx += T[i * 3] / 6; my += T[i * 3 + 1] / 6; } if (up > 0) { mx = lerp(mx, T[HIPS * 3], up); my = lerp(my, T[HIPS * 3 + 1], up); }
  let low = 1e9; for (let i = 1; i < N; i++) low = min(low, T[i * 3 + 2] - THICK[i] * k * 0.92);
  const fx = sin(o.h), fy = cos(o.h), slope = o.v > 1 ? o.tilt ?? clamp(o.vz / max(o.v, 12), -1.1, 0.8) : 0, sink = o.sink || 0;
  for (let i = 0; i < N; i++) {
    const j = i * 3; T[j] += o.x - mx; T[j + 1] += o.y - my; const on = O.ground(T[j], T[j + 1]), s = (T[j] - o.x) * fx + (T[j + 1] - o.y) * fy;
    T[j + 2] += -low + o.lift - sink + max(on, o.z + slope * s * (o.v > 1 ? 1 : 0));
  }
  const C = Float64Array.from(T);
  for (const [from, to, d] of [[CHEST, 0, -1], [CHEST, N - 1, 1]]) for (let i = from; i !== to; i += d) { const j = i + d, a = i * 3, b = j * 3, L = GAP[min(i, j)] * k, x = C[b] - C[a], y = C[b + 1] - C[a + 1], z = C[b + 2] - C[a + 2], m = L / (hypot(x, y, z) || 1); T[b] = T[a] + x * m; T[b + 1] = T[a + 1] + y * m; T[b + 2] = T[a + 2] + z * m; }
  return T;
}

export function feetOf(o) {
  const F = o.feet, w = o.ph, put = (i, f, s, u, e = 1) => { const q = F[i]; q[0] += (f - q[0]) * e; q[1] += (s - q[1]) * e; q[2] += (u - q[2]) * e; }, e = 1 - exp(-(o.dt || 0) * 26), tau = o.wind;
  if (o.up > 0.5) { for (const s of [0, 1]) { put(s, 0.55 + 0.1 * sin(tau * 3 + s), 0.45, -0.95 + 0.12 * sin(tau * 2.3 + s), e); put(2 + s, 0.75, 0.5, -1.0, e); } return; }
  if (o.mode === 'hop') {
    const far = o.v / (o.rate || 3.6), step = (p, d) => { p = ((p % 1) + 1) % 1; return p < d ? [lerp(0.5, -0.5, p / d) * far * d, 0] : [lerp(-0.5, 0.5, ss((p - d) / (1 - d))) * far * d, sin(PI * (p - d) / (1 - d))]; };
    for (const s of [0, 1]) { const [f, u] = step(w + 0.02 - 0.05 * s, 0.22), [b, v] = step(w - 0.30 - 0.03 * s, 0.22); put(s, clamp(f, -1.4, 1.7), 0.26, -1.05 + 0.75 * u, e); put(2 + s, clamp(b, -1.8, 1.4), 0.36, -1.05 + 0.6 * u * 0 + 0.7 * v, e); }
    return;
  }
  const back = abs(turn(o.roll)) > 1.9, kick = o.kick || 0;
  if (o.air) { const top = exp(-((o.vz / 12) ** 2)), fall = ss(-o.vz / 26), f = o.jumped ? 1 : 0.35; for (const s of [0, 1]) { put(s, lerp(lerp(-0.5, 0.25, top), 1.25, fall) + 0.16 * f * sin(tau * 21 + s * 2), 0.36 + 0.5 * f, lerp(-0.45, -0.75, fall) + 0.2 * f * sin(tau * 17 + s * 3), e * 0.6); put(2 + s, lerp(lerp(-1.6, -0.25, top), -1.0, fall) + 0.16 * f * sin(tau * 19 + s * 2.4), 0.40 + 0.5 * f, -0.55 + 0.2 * f * sin(tau * 23 + s), e * 0.6); } return; }
  if (back) { for (const s of [0, 1]) { put(s, 0.42 + 0.30 * sin(tau * 9 + s * 2.6), 0.30, -1.06 + 0.16 * sin(tau * 11 + s * 2), e); put(2 + s, 0.25 + 0.42 * sin(tau * 8 + s * 3.1), 0.52, -1.08 + 0.16 * sin(tau * 10 + s), e); } return; }
  for (const s of [0, 1]) { const a = tau * 17 + s * PI; put(s, lerp(-0.45 + 0.12 * sin(tau * 4 + s), 0.25 + 1.0 * cos(a), kick), lerp(0.72, 0.66, kick), lerp(-0.22, 0.02 + 0.45 * sin(a), kick), e); put(2 + s, -1.40 + 0.16 * sin(tau * 5 + s) + 0.45 * kick * sin(a), 0.56, -0.22, e); }
}

const far0 = (her, o) => her.y - o.y > 70;
const meets = (o, her, e, wide) => { for (let t = 0; t <= e; t += 0.06) { const x = her.x + her.vx * (1 - exp(-3 * t)) / 3, y = her.y + her.v * t, ox = sin(o.h) * o.v * t, oy = cos(o.h) * o.v * t; for (let i = 0; i < N; i += 2) if (hypot(o.P[i * 3] + ox - x, (o.P[i * 3 + 1] + oy - y) * 0.8) < wide) return true; } return false; };
const set = (o, m) => { if (o.mode !== m) { o.mode = m; o.t = 0; } };
export const HERS = 4.6;

export function go(O, dt, her, tell = () => {}) {
  if (!(dt > 0)) { return; } O.t += dt; const t = O.t, rnd = O.rnd;
  O.v = O.v == null ? her.v : O.v + (her.v - O.v) * (1 - exp(-dt * 3));
  if (her.broke && O.burst == null) O.burst = O.off == null ? t : -9;
  if (O.off == null && her.y > AT.off) { O.off = t; tell('go', 84, AT.start, 0, 1); }
  const lead = O.all[0], quick = her.y > 739, fast = O.v; if (quick && her.y < AT.crest) O.pace = O.pace == null ? fast : O.pace + (fast - O.pace) * (1 - exp(-dt / 0.9));
  const delta = lerp(30, -8, ss(((O.pace ?? 50) - 46) / 17)) + 17 * (1 - swift(O)) * ss((O.all[0].y - 745) / 60), slow = her.down || O.v < 13;
  if (!O.won && (lead.done || lead.mode === 'heap' || her.y > AT.heap[1] - 4)) O.won = her.y > lead.y ? 'her' : 'dash';
  for (const o of O.all) {
    o.dt = dt; o.t += dt; o.wind += dt * (0.8 + 0.4 * o.r); const q = o.q, e = O.off == null ? -1 : t - O.off - q.out, by = r => 1 - exp(-dt * r);
    if (o.mode !== 'heap' && o.mode !== 'under' && o.mode !== 'dive' && !o.hid && her.y > o.y - 60 && her.y < o.y + 14 && meets(o, her, o.mode === 'wait' ? 0.5 : 0.42, HERS + 0.4)) dive(O, o, tell);
    if (o.mode === 'heap' && !o.hid && her.y > o.y - 60 && her.y < o.y + 14 && meets({ ...o, v: 0 }, her, 0.5, HERS + 1)) { o.soft = 0; o.v = 24; dive(O, o, tell); }
    if (o.mode === 'wait') { waits(O, o, her, e, tell); }
    else if (o.mode === 'dive' || o.mode === 'under' || o.mode === 'pop') { burrow(O, o, her, dt, tell); }
    else if (o.mode === 'heap') { heaped(O, o, her, dt, tell); if (o.bowled && o.t > 0.50 && o.v < 9 && O.all[1].mode === 'heap') { o.S = Array.from(o.P); o.V = null; o.mark = null; o.yaw = 0; set(o, 'rise'); o.up = 1; o.lift = o.low = o.hump = o.pit = o.roll = o.sink = 0; clear(O, o, her); [o.x, o.y] = o.to; } }
    else if (o.mode === 'rise') rises(O, o, her, dt);
    else if (o.mode === 'ride') rides(O, o, O.all[1], her, dt);
    else runs(O, o, her, dt, delta, slow, tell);
    if (o.mode !== 'heap' && o.mode !== 'dive' && o.mode !== 'under' && o.mode !== 'pop') { eyes(O, o, her, dt); const S = shape(O, o), e = o.mode === 'rise' ? ss(o.t / RISE) : o.mode === 'ride' && o.S ? ss(o.t / 0.16) : 1; if (e >= 1) { if (o.mode === 'ride') o.S = null; } else for (let i = 0; i < N * 3; i++) S[i] = lerp(o.S[i], S[i], e); if (e < 1) for (let i = 0; i < N; i++) S[i * 3 + 2] = max(S[i * 3 + 2], O.ground(S[i * 3], S[i * 3 + 1]) + THICK[i] * o.k * 0.8); for (let i = 0; i < N * 3; i++) { o.W[i] = o.P[i]; o.P[i] = S[i]; } }
    feetOf(o);
  }
  bowls(O, tell); jostle(O, dt); if (O.all.some(o => o.mode === 'heap')) settle(O, dt, tell);
  for (const o of O.all) { if (o.hid || o.mode === 'under') continue; let gap = 1e9, at = 0; for (let i = 0; i < N; i++) { if (o.P[i * 3 + 2] - O.ground(o.P[i * 3], o.P[i * 3 + 1]) < 0) continue; const d = hypot(o.P[i * 3] - her.x, o.P[i * 3 + 1] - her.y) - THICK[i] * o.k; if (d < gap) { gap = d; at = i; } } if (gap >= 3.2) continue; const dx = o.P[at * 3] - her.x, dy = o.P[at * 3 + 1] - her.y, l = hypot(dx, dy) || 1, m = 3.2 - gap; shift(o, dx / l * m, dy / l * m); if (o.D) { o.D[0] += dx / l * m; o.D[1] += dy / l * m; } }
  for (const o of O.all) for (let i = 0; i < N; i++) o.over[i] = o.P[i * 3 + 2] - O.ground(o.P[i * 3], o.P[i * 3 + 1]);
}

function clear(O, o, her) {
  const h = o.h; o.h = atan2(her.x + her.vx * 0.5 - o.x, her.y + her.v * 0.5 - o.y); const S = Array.from(shape(O, o)); let X = 0, Y = 0; o.h = h; const [bx, by0] = belly(O.all[1]), tails = [0.4, 0.9, 1.5].map(e => atan2(bx - her.x - her.vx * e * 0.5, by0 - her.y - her.v * e));
  for (let n = 0; n < 30; n++) {
    let most = 0, nx = 0, ny = 0; const by = (x, y, m) => { if (m > most) { const l = hypot(x, y) || 1; most = m; nx = x / l; ny = y / l; } };
    for (let i = 0; i < N; i++) { const x = S[i * 3] + X, y = S[i * 3 + 1] + Y, z = S[i * 3 + 2], t = THICK[i] * o.k; by(x - bx, y - by0, t + 2.2 - hypot(x - bx, y - by0)); for (const a of tails) for (const q of [2, 3.5, 5, 6]) { const dx = x - bx - sin(a) * q, dy = y - by0 - cos(a) * q; by(dx, dy, t + 0.9 - hypot(dx, dy)); } for (const p of O.all) if (p !== o && !p.hid && !p.air) for (let j = 0; j < N; j++) { const dx = x - p.P[j * 3], dy = y - p.P[j * 3 + 1], d = hypot(dx, dy, z - p.P[j * 3 + 2]); by(dx, dy, (t + THICK[j] * p.k) * 1.15 - d); } for (const [a, b, R] of O.solid) by(x - a, y - b, R + t - hypot(x - a, y - b)); by(-1, 0, x + t - BOUGHS); }
    if (most <= 0) break; X += nx * most * 0.6; Y += ny * most * 0.6;
  }
  o.to = [o.x + X, o.y + Y];
}

const loose = o => !o.hid && (o.mode === 'hop' || o.mode === 'slide' || o.mode === 'stay' || o.mode === 'wait'), shift = (o, x, y) => { o.x += x; o.y += y; for (let i = 0; i < N; i++) { o.P[i * 3] += x; o.P[i * 3 + 1] += y; } };
function jostle(O, dt) {
  for (let it = 0; it < 6; it++) {
    let any = false; for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) {
      const A = O.all[a], B = O.all[b], la = loose(A), lb = loose(B); if (A.jumped || B.jumped || A.hid || B.hid || !(la || lb) || abs(A.y - B.y) > 14 || abs(A.x - B.x) > 14) continue; let most = 0, nx = 0, ny = 0;
      for (let i = 0; i < N; i++) { if (A.over[i] < -0.6) continue; for (let j = 0; j < N; j++) { if (B.over[j] < -0.6) continue; const r = (THICK[i] * A.k + THICK[j] * B.k) * 1.05, dx = A.P[i * 3] - B.P[j * 3], dy = A.P[i * 3 + 1] - B.P[j * 3 + 1], dz = A.P[i * 3 + 2] - B.P[j * 3 + 2], d2 = dx * dx + dy * dy + dz * dz; if (d2 >= r * r) continue; const d = sqrt(d2); if (r - d > most) { most = r - d; const l = hypot(dx, dy) || 1, k = clamp(d / r, 0, 1); nx = dx / l * k; ny = dy / l * k; } } }
      if (!(most > 0.01)) continue; any = true; const t = A.id === 'tag' ? A : B.id === 'tag' ? B : null; if (t && loose(t) && !(la && lb) && t.y > AT.soft - 6) { flops(t); continue; }
      const cx = A.x - B.x, cy = A.y - B.y, l = hypot(cx, cy) || 1; nx += cx / l * 0.7; ny += cy / l * 0.7; const m = hypot(nx, ny) || 1, wa = !la || A.mode === 'wait' ? 0 : !lb || B.mode === 'wait' ? 1 : B.k / (A.k + B.k); shift(A, nx / m * most * wa, ny / m * most * wa); shift(B, -nx / m * most * (1 - wa), -ny / m * most * (1 - wa));
      if (!it) { const back = A.y < B.y ? A : B; if (back.v > 30) back.v -= min(back.v - 30, 14 * dt); }
    }
    for (const o of O.all) if (loose(o)) for (const [x, y, R] of O.solid) { if (abs(y - o.y) > 12) continue; let most = 0, nx = 0; for (let i = 0; i < N; i++) { if (o.over[i] > 3.4) continue; const dx = o.P[i * 3] - x, dy = o.P[i * 3 + 1] - y, r = R * 0.75 + THICK[i] * o.k, d = hypot(dx, dy); if (r - d > most) { most = r - d; nx = dx; } } if (most > 0.01) { any = true; shift(o, (nx > 0 && x < 90 ? 1 : -1) * most * 1.02, 0); } }
    if (!any) break;
  }
}
function flops(o) { o.mode = 'heap'; o.t = 0; o.soft = 1; o.trick = 'none'; if (o.jumped) o.v *= 0.45; const vx = sin(o.h) * o.v, vy = cos(o.h) * o.v, up = o.air ? o.vz : -8; o.air = 0; o.grip = clamp(o.v * o.v / 2 / max(6, AT.heap[1] + 1 - o.y), 50, 230); o.V = new Float64Array(N * 3); for (let i = 0; i < N; i++) { const a = (i - 3) * o.k, s = o.id === 'roly' ? o.spin * 1.3 : 0; o.V[i * 3] = vx - s * a * cos(o.h + o.yaw); o.V[i * 3 + 1] = vy + s * a * sin(o.h + o.yaw); o.V[i * 3 + 2] = max(-45, up); } }

function bowls(O, tell) {
  const R = O.all[1]; if (R.dug !== 2 || R.air || R.y < AT.heap[1] - 14 || R.mode !== 'slide' && !(R.mode === 'heap' && R.t < 0.4)) return;
  for (const o of O.all) { if (!o.done || o.mode !== 'stay') continue; let d = 1e9; for (let i = 0; i < N - 2; i++) d = min(d, hypot(R.P[i * 3] - o.P[HIPS * 3], R.P[i * 3 + 1] - o.P[HIPS * 3 + 1]) - (THICK[i] * R.k + 0.95 * o.k)); if (d > 1.3) continue;
    const v = max(R.v, 26), fx = sin(R.h) * v, fy = cos(R.h) * v; if (R.mode === 'slide') { flops(R); for (let i = 0; i < N * 3; i++) R.V[i] *= 0.62; } o.mode = 'heap'; o.t = 0; o.soft = 1; o.air = 0; o.trick = 'none'; o.grip = 130; o.up = 0; o.bowled = 1; o.V = new Float64Array(N * 3); for (let i = 0; i < N; i++) { const low = i >= HIPS ? 1 : i / HIPS * 0.8 - 0.12; o.V[i * 3] = fx * low * 0.30 + (o.id === 'ma' ? 15 : -8) * (0.4 + 0.6 * low); o.V[i * 3 + 1] = fy * low * 0.78; o.V[i * 3 + 2] = 7 + 15 * low; }
    tell('bump', o.x, o.y, 0.4, 1, R.h); }
}

function eyes(O, o, her, dt) {
  const id = o.id, tag = O.all[3]; o.glance -= dt; if (o.glance < 0) { o.glance = o.v > 20 ? 0.28 + 0.4 * O.rnd() : 0.35 + 0.9 * O.rnd(); const r = O.rnd(), was = o.at; o.at = o.mode === 'wait' || o.mode === 'stay' ? (r < 0.82 ? 'her' : 'way') : id === 'dash' ? (r < 0.72 ? 'her' : 'way') : id === 'ma' ? (r < 0.5 && !tag.hid ? 'tag' : r < 0.75 ? 'her' : 'way') : id === 'roly' ? (r < 0.45 ? 'her' : r < 0.6 ? 'up' : 'way') : r < 0.35 ? 'her' : 'way'; if (o.v > 20 && was === o.at) o.at = 'way'; }
  const to = o.at === 'her' ? [her.x, her.y] : o.at === 'tag' ? [tag.x, tag.y] : o.at === 'roly' ? [O.all[1].x, O.all[1].y] : o.at === 'dam' ? AT.dam : null, face = o.h + o.yaw, a = to ? clamp(turn(atan2(to[0] - o.x, to[1] - o.y) - face), -2.1, 2.1) : 0.12 * sin(o.wind * 2.1), k = 1 - exp(-dt * 11);
  const most = o.v > 12 ? 0.8 : 1.4; o.see[1] += (clamp(a, -most, most) - o.see[1]) * k; o.see[0] += ((to ? 0.12 : 0) + (o.at === 'up' ? 0.5 : 0) - o.see[0]) * k;
}

function waits(O, o, her, e, tell) {
  const w = o.wind, by = r => 1 - exp(-o.dt * r), on = her.y > AT.sees; o.z = O.ground(o.x, o.y); o.v = 0;
  const b = O.burst > 0 && !o.hid ? O.t - O.burst - 0.05 - 0.05 * o.i : -1, to = clamp(turn(atan2(AT.dam[0] - o.x, AT.dam[1] - o.y)), -PI, PI), off = O.off == null ? 0 : ss((e + 0.26) / 0.26), jump = b > 0 && b < 0.30 ? sin(PI * b / 0.30) : 0;
  if (o.id === 'dash') {
    if (b > 0) { o.up += (1 - 0.16 * (0.5 + 0.5 * sin(w * 9)) - o.up) * by(16); o.h += turn(-1.5 + 0.22 * sin(w * 4.3) - o.h) * by(12); o.low *= 1 - by(18); o.yaw *= 1 - by(18); o.sink = 0; o.lift = 2.1 * jump; o.wag = 0.3 * sin(w * 21); o.hump *= 1 - by(9); }
    else { o.low += (0.4 - o.low) * by(5); o.sink = 0.12; const k = on ? 1 : 0.3; o.yaw = 0.10 * k * sin(w * 19) * (0.5 + 0.5 * sin(w * 2.3)); o.wag = 0.30 * k * sin(w * 13); o.hump = 0.10 + 0.05 * sin(w * 9); }
  } else if (o.id === 'roly') {
    const q = O.off == null ? 0 : ss((O.t - O.off) / o.q.out), k = (b > 0 ? 0.12 : 1) * (1 - q); o.sink = 0.25 * (1 - q); o.calm = (o.calm ?? 1) + ((b > 0 ? 0.16 : 1) - (o.calm ?? 1)) * by(14); o.yaw = 0.35 * sin(w * 1.7) * o.calm * (1 - q); o.bend = (0.10 * sin(w * 5.5) * o.calm - 0.05 * (1 - o.calm)) * (1 - q); o.roll = (PI + 0.45 * sin(w * 3.1) * o.calm) * (1 - q); o.wag = 0.3 * sin(w * 4.1) * max(0.2, k); o.lift = 0.8 * jump * (1 - q); if (q > 0) o.h += turn(0.1 - o.h) * by(9);
  } else if (o.id === 'ma') { o.up = b > 0 ? 1 - 0.30 * exp(-(((b - 0.14) / 0.10) ** 2)) - 0.07 * (0.5 + 0.5 * sin(w * 3.1)) : 1 - 0.05 * (0.5 + 0.5 * sin(w * 2.2)); o.wag = 0.1 * sin(w * 1.3); if (b > 0) o.h += turn(to * 0.8 + 0.12 * sin(w * 2.7) - o.h) * by(8); }
  if (b > 0) { o.at = o.id === 'ma' && b > 0.55 && b < 0.95 ? 'roly' : 'dam'; o.glance = 0.3; }
  if (off > 0 && (b > 0 || o.id === 'ma')) { o.up = min(o.up, 1 - off); o.h += turn(0.05 - o.h) * by(13); o.at = 'way'; }
  if (e < 0) return; const id = o.id; if (id === 'tag' && her.y > o.y - 55 && her.y < o.y + 9 && abs(her.x - o.x) < 16) return; o.yaw = 0; o.low = 0; o.sink = 0; o.up = 0; o.lift = 0;
  if (id === 'tag') { o.hid = 0; o.v = 34; o.h = -0.55; pops(O, o, AT.hole[0], AT.hole[1], tell); return; }
  o.v = 9; o.ph = 0.4; o.hops = 0; o.many = 3; set(o, 'hop');
}

const swift = O => ss(((O.pace ?? 50) - 55) / 10);
function runs(O, o, her, dt, delta, slow, tell) {
  const q = o.q, id = o.id, by = r => 1 - exp(-dt * r), rnd = O.rnd, w = o.wind, D = O.all[0], late = o.dug === 2, spot = id === 'dash' ? -3.2 : id === 'ma' ? 3.9 : 0, nose = o.P[1];
  const lo = line(WAY.lo, o.y + 14), hi = line(WAY.hi, o.y + 14), right = late ? o.i > 1 : o.i % 2, home = late ? ss((o.y - 935) / 30) : 0; let tx = lerp(clamp(her.x + her.vx * 0.25 + q.gap, right ? max(lo, hi - 0.8) : lo, right ? hi : max(lo, hi - 4.8)), AT.heap[0] + spot, home);
  const ty = late ? (id === 'dash' ? her.y + lerp(60, 48, swift(O)) : id === 'ma' ? (D.done ? o.y + 14 : D.y - 5) : id === 'tag' && O.all[1].mode !== 'heap' ? O.all[1].y - 21 : D.done && O.all[2].done ? o.y + 30 : min(D.y, O.all[2].y) - 22) : o.i ? D.y - q.back : her.y + delta, gap = ty - o.y, far = far0(her, o), base = o.i ? lerp(O.v, D.v, D.done ? 0 : 0.6) : O.v; let want = slow && !late && o.y > her.y - 6 ? clamp(gap * 1.5, 0, 74) : clamp(max(base, 36) + gap * (gap > 0 ? 1.4 : o.i ? 2.4 : 0.9), 22, 76); if (far) want = 50; if (late) want = clamp(want, lerp(60, 52, swift(O)), lerp(82, 75, swift(O)) + (id === 'tag' ? 9 : 0)); if (O.t - O.off < 0.9) want = max(want, 48);
  if (o.mode === 'peek') { o.v = 0; o.lift = 0; o.sink = 0; o.hump += (0.35 - o.hump) * by(12); o.low += (-1.1 - o.low) * by(14); o.pit += (-0.10 - o.pit) * by(12); o.tail += (0.30 - o.tail) * by(10); o.wag = 0.35 * sin(w * 21); o.roll *= 1 - by(12); o.yaw *= 1 - by(12); o.z = O.ground(o.x, o.y); if (o.t > 0.32) dive(O, o, tell, true); return; }
  if (!o.dug && !o.air && nose > AT.dig[1] - 16 && nose < AT.dig[1] + 14) { const to = AT.dig[1] - 1.0 - nose; let busy = false; for (const p of O.all) if (p.mode === 'dive' && p.plan && p.far < 9.4 * p.k) { busy = true; o.v = min(o.v, max(5, (to + 0.4) / max(dt, (9.4 * p.k - p.far) / p.v))); if (to < 0.4) { o.v = 0; return; } } if (id === 'tag' && her.y < o.y + 60 && !o.peeked) { o.v = min(o.v, sqrt(2 * 130 * max(0, to - 1.6)) + 3); want = min(want, o.v); if (to < 2.2) { o.peeked = 1; o.hv = 0; set(o, 'peek'); return; } } else if (to <= 0 || !busy && o.v < 12 && to < 2.6) { dive(O, o, tell, true); return; } }
  for (const p of O.all) if (p !== o && !p.hid && p.mode !== 'heap' && p.mode !== 'wait' && !(o.y > AT.soft - 20)) { const dy = p.y - o.y, dx = p.x - o.x, L = 6.0 * (o.k + p.k), W = 1.35 * (o.k + p.k); if (abs(dy) < L && abs(dx) < W * 1.6) { const s = dx > 0 || (dx === 0 && o.i > p.i) ? -1 : 1; tx += s * (W * 1.6 - abs(dx)) * 1.4; if (dy > 0 && dy < L && abs(dx) < W) want = min(want, max(0, p.v - 5 * (1 - dy / L) * 2)); } }
  if (!late && o.y > 786) { tx = max(tx, line(WAY.lo, o.y + 8)); if (O.dig && !o.dug) tx = lerp(tx, O.dig[0], ss((nose - AT.dig[1] + 26) / 20)); }
  for (const [x, y, r] of O.solid) if (y > o.y - 3 && y < o.y + 24 && abs(x - tx) < r + 2) tx = x + (o.x < x ? -1 : 1) * (r + 2);
  const free = o.air ? 0 : o.mode === 'slide' ? 0.75 : 1, head = atan2(clamp((tx - o.x) * 2.6, -0.62 * max(o.v, 10), 0.62 * max(o.v, 10)), max(o.v, 10)), hv = clamp((turn(head - o.h)) * 7, -3.4, 3.4) * free; o.hv += (hv - o.hv) * by(9); o.h += o.hv * dt; o.bend += (clamp(-o.hv / max(o.v, 14) * -1, -0.10, 0.10) - o.bend) * by(12);
  if (o.stare === 1) { if (her.y < o.y + 1 && O.t - O.off < 1.3) { o.v = 0; o.up += (1 - o.up) * by(15); o.at = 'her'; o.glance = 1; o.wag = 0.2 * sin(w * 15); o.h += turn(clamp(atan2(her.x - o.x, her.y - o.y), -1.5, 1.5) - o.h) * by(12); o.z = O.ground(o.x, o.y); return; } o.stare = 2; o.v = 12; o.hops = 0; o.many = 3; o.ph = 0.4; o.up *= 0.6; set(o, 'hop'); }
  if (o.mode === 'stay') { const R = O.all[1], duck = o.done && R.dug === 2 && R.mode === 'slide' && R.y > o.y - 27 ? 1 : 0; o.v = 0; o.up += (1 - 0.22 * duck - o.up) * by(duck ? 16 : 6); if (duck) { o.at = 'roly'; o.glance = 0.3; } o.lift = 0; o.hump *= 1 - by(8); o.low *= 1 - by(8); o.pit *= 1 - by(8); o.roll += turn(-o.roll) * by(8); o.yaw += turn(-o.yaw) * by(8); o.sink = 0; { const to = atan2(her.x - o.x, her.y - o.y); const by1 = turn((o.done ? clamp(to, -2.3, 2.3) : her.x < o.x ? -1.25 : 1.25) - o.h) * by(o.done ? 9 : 4); o.h += clamp(by1, -7.5 * dt, 7.5 * dt); o.wag += (clamp(-by1 / max(dt, 1e-3) * 0.05, -0.4, 0.4) - o.wag) * by(8); } if (!o.done && (!slow && O.v > 20 || her.y > o.y + 22)) { o.up = max(0, o.up); set(o, 'hop'); o.hops = 0; o.many = 2; o.ph = 0.4; } o.z = O.ground(o.x, o.y); return; }
  if (want < 6 && o.v < 9 && !o.air && !late) { set(o, 'stay'); return; }
  o.up *= 1 - by(10);
  if (o.mode === 'hop' && !o.air) {
    o.rate = 2.8 + o.v / 60 + (id === 'tag' ? 0.8 : 0); const was = o.ph; o.ph += dt * o.rate; const full = clamp(want + 5 - o.v, -40, 1e9); o.v += clamp(full * 5, -46, 86 - 0.5 * o.v) * dt;
    const p = o.ph % 1, k = ss(o.v / 22), on = p > 0.52; o.lift = on ? (0.4 + 0.6 * k) * 1.7 * G0 * (0.48 / o.rate) ** 2 / 8 * sin(PI * (p - 0.52) / 0.48) : 0; o.pit = (0.16 + 0.17 * k) * cos(TAU * (p - 0.54)); o.hump = (0.30 + 0.75 * k) * max(0, 1 - ((p - 0.36) / 0.24) ** 2) - 0.10 * k * (on ? sin(PI * (p - 0.52) / 0.48) : 0); o.tail = 0.22 * k * sin(TAU * (p - 0.25)); o.wag = 0.05 * sin(w * 6); o.sink = 0; o.low = 0; o.kick = 0; o.roll += turn(-o.roll) * by(14); o.yaw += turn(-o.yaw) * by(14); o.spin = 0;
    const hit = (a, s) => floor(was - a) < floor(o.ph - a) && tell('foot', o.x + sin(o.h) * s * o.k, o.y + cos(o.h) * s * o.k, 0, (0.4 + 0.6 * k) * o.k, o.h); if (hit(0, 1.6) !== false) O.marks.push({ foot: 1, x: o.x + sin(o.h) * 1.8 * o.k, y: o.y + cos(o.h) * 1.8 * o.k, h: o.h, k: o.k, at: O.t }); hit(0.30, -0.6);
    if (floor(was) < floor(o.ph)) o.hops++;
    if (id !== 'ma' && o.hops >= o.many && p < 0.16 && o.v > 20 && o.v > want - 14) { slide(O, o, tell); }
  } else if (o.mode === 'slide') {
    o.slid += dt; const short = want - o.v, kick = id === 'dash' ? ss((short - 1) / 5) : 0; o.kick = (o.kick || 0) + (kick - (o.kick || 0)) * by(8);
    o.v += clamp(short * 2.5, short < -9 ? -42 : -13, (id === 'roly' ? 15 : 6) + 13 * o.kick) * dt; o.hump *= 1 - by(14); o.pit *= 1 - by(12); o.lift *= 1 - by(20); o.tail += (0.05 - o.tail) * by(9); o.wag = 0.10 * sin(w * 7 + 1) + 0.12 * o.kick * sin(w * 17); o.low += (1 - o.low) * by(9); o.sink += (0.34 * o.k - (o.sink || 0)) * by(16);
    if (id === 'roly') { const over = !o.dug && nose > AT.dig[1] - 40, end = late && o.y > AT.heap[1] - 34; o.spin *= 1 - by(over || end ? 6 : 0.9); o.yaw += o.spin * dt; if (over) o.yaw += clamp(turn(-o.yaw) * by(12), -8 * dt, 8 * dt); if (end) { const y = turn(o.yaw); o.yaw = y + ((y < 0 ? -PI / 2 : PI / 2) - y) * by(7); } o.roll += turn((over ? 0 : PI + 0.22 * sin(w * 4)) - o.roll) * by(over ? 11 : 7); }
    else if (id === 'tag') { o.yaw = 0.22 * sin(w * 8); o.roll = 0.2 * sin(w * 6.3); }
    else o.roll += turn(clamp(o.hv * 0.16, -0.35, 0.35) - o.roll) * by(8);
    if (id !== 'roly' && !o.air && o.slid > o.long && (short > 2.5 || o.slid > o.long + 0.8) && !(o.y > AT.crest - 24 && o.y < AT.foot + 8) && !(late && o.y > AT.soft - 34) && !(!o.dug && nose > AT.dig[1] - 12)) { o.many = rnd() < 0.7 ? 2 : 3; o.hops = 0; o.ph = 0.42; o.mark = null; set(o, 'hop'); }
  }
  const R = O.all[1], far1 = R.mode === 'heap' && id === 'tag' && late && !o.jumped ? hypot(belly(R)[0] - o.x, belly(R)[1] - o.y) : 1e9, leap = far1 < (R.t > 0.12 ? 21 : 12); if (far1 < 26) { o.low += (-0.5 - o.low) * by(26); o.hump += (0.7 - o.hump) * by(26); }
  if (o.jumped === 1 && o.air) { const [bx, by1, bz] = belly(R), left = max(dt, LEAP - o.aired), k = min(1, dt / left); o.x += (bx - o.x) * k; o.y += (by1 - o.y) * k; o.aired += dt; const p = clamp(o.aired / LEAP, 0, 1); o.z = lerp(o.from1, bz, p) + 3.0 * 4 * p * (1 - p); o.vz = (3.0 * 4 * (1 - 2 * p) + bz - o.from1) / LEAP; o.tilt = clamp(o.vz / 50, -0.5, 0.5); o.pit += (0.2 * (1 - 2 * p) - o.pit) * by(16); o.hump += ((p > 0.55 ? 0.5 : -0.3) - o.hump) * by(16); o.low += (0 - o.low) * by(14); o.lift = 0; o.roll *= 1 - by(14); o.yaw += clamp(turn(-o.yaw), -9 * dt, 9 * dt); if (p >= 1) lands(O, o, R, tell); return; }
  const x = o.x + sin(o.h) * o.v * dt, y = o.y + cos(o.h) * o.v * dt, g1 = O.ground(x, y);
  if (o.air) { o.vz -= LOW * dt; o.z += o.vz * dt; o.aired += dt; { const top = exp(-((o.vz / 12) ** 2)); o.pit += (clamp(o.vz / 110, -0.28, 0.2) - o.pit) * by(12); o.hump += (lerp(-0.20, 0.42, top) - o.hump) * by(11); } o.lift *= 1 - by(12); if (o.z <= g1) { const hard = (g1 - o.z) / dt < 0 ? 0 : -o.vz + (g1 - O.ground(o.x, o.y)) / dt; o.z = g1; o.air = 0; o.vz = 0; tell('land', x, y, 0, clamp(hard / 30, 0.3, 1.4) * o.k, o.h); if (id === 'ma') { set(o, 'hop'); o.ph = 0.12; } else if (y < AT.soft) slide(O, o, tell); } }
  else { const rise = (g1 - o.z) / max(dt, 1e-3); if (leap) { o.jumped = 1; o.air = 1; o.aired = 0; o.from1 = o.z; o.hv = 0; o.h = clamp(atan2(belly(R)[0] - o.x, belly(R)[1] - o.y), -0.9, 0.9); tell('leap', o.x, o.y, 0, o.k, o.h); set(o, 'slide'); o.mark = null; return; } else { const f = min(o.vz, rise + 16) - LOW * dt; if (o.z + f * dt > g1 + 0.03 && o.v > 24 && o.vz > rise + 3) { o.air = 1; o.aired = 0; o.vz = f; o.z += f * dt; if (o.mode === 'hop' && id !== 'ma') { set(o, 'slide'); o.slid = 0; o.long = 0.4 + 0.4 * rnd(); } o.mark = null; } else { o.vz = lerp(o.vz, clamp(rise, -60, 60), by(40)); o.z = g1; } } }
  o.x = x; o.y = y; o.tilt = (o.tilt || 0) + (clamp(o.vz / max(o.v, 12), -1.1, 0.8) - (o.tilt || 0)) * by(20); { const r = turn(o.h + o.yaw - (o.face ?? o.h + o.yaw)) / max(dt, 1e-3); o.face = o.h + o.yaw; o.lag = (o.lag || 0) + (clamp(-r * 0.075, -0.42, 0.42) - (o.lag || 0)) * by(9); }
  if (o.mode === 'slide' && !o.air) { trail(O, o); if (rnd() < dt * (14 + o.v * 0.5)) tell('spray', o.x + sin(o.h) * 2.6 * o.k, o.y + cos(o.h) * 2.6 * o.k, 0, o.k * o.v / 50, o.h); }
  if (late && !o.air && o.y > AT.soft - 14) {
    if (spot) { const to = AT.heap[1] - (id === 'ma' ? 2 : 0.5) - o.y; if (id === 'dash') { if (o.mode === 'hop') slide(O, o, tell); o.yaw += (-1.35 * ss((24 - to) / 14) - o.yaw) * by(12); if (to < 14 && rnd() < dt * 70) tell('spray', o.x + rnd() * 5 - 2.5, o.y + 1, 0, o.k, 0); } o.v = min(o.v, sqrt(2 * 120 * max(0, to)) + 2); if (o.v < 6) { o.v = 0; o.done = 1; o.h += o.yaw; o.yaw = 0; o.hv = 0; o.mark = null; set(o, 'stay'); } }
    else if (o.y > AT.heap[1] - (id === 'roly' ? 5 : 4)) { flops(o); tell('plow', o.x, o.y, 0, 1.2 * o.k * o.v / 50, o.h); }
  }
}
const BOUGHS = 94, LEAP = 0.36, RISE = 0.44, SEAT = HIPS - 1, belly = R => [0, 1, 2].map(e => lerp(R.P[SEAT * 3 + e], R.P[SEAT * 3 - 3 + e], 0.35) + (e === 2 ? THICK[SEAT] * R.k * 1.0 : 0));
function lands(O, o, R, tell) { o.air = 0; o.vz = 0; o.v = 0; o.tilt = 0; o.done = 1; set(o, 'ride'); o.S = Array.from(o.P); if (R.V) for (let i = 0; i < N; i++) R.V[i * 3 + 2] += [40, 22, -10, -34, -40, -22, 8, 26, 36, 40][i]; R.oof = O.t; const [x, y] = belly(R); tell('bump', x, y, 1.5, 1, 0); }
function rides(O, o, R, her, dt) {
  const by = r => 1 - exp(-dt * r), [x, y, z] = belly(R), a = atan2(R.P[CHEST * 3] - R.P[HIPS * 3], R.P[CHEST * 3 + 1] - R.P[HIPS * 3 + 1]), to = atan2(her.x - x, her.y - y), off = turn(to - a), h = abs(off) > PI - 0.8 ? a + (PI - 0.8) * Math.sign(off) : to, hop = o.t > 0.75 ? abs(sin((o.t - 0.75) * 8.5)) * exp(-(o.t - 0.75) * 0.9) : 0;
  o.x = x; o.y = y; o.z = z - 0.1; o.h += clamp(turn(h - o.h) * by(9), -9 * dt, 9 * dt); o.up += ((o.t < 0.14 ? 0 : 1) - o.up) * by(11); o.lift = 0.55 * hop; o.hump *= 1 - by(10); o.pit *= 1 - by(10); o.low *= 1 - by(10); o.tail += (-0.35 - 0.45 * (1 - ss((o.t - 0.45) / 0.35)) - o.tail) * by(16); o.roll *= 1 - by(10); o.yaw *= 1 - by(10); o.bend *= 1 - by(8); o.sink = 0; o.wag = 0.12 * sin(o.wind * 13); o.at = 'her'; o.glance = 1;
}
function rises(O, o, her, dt) {
  const by = r => 1 - exp(-dt * r), to = atan2(her.x - o.x, her.y - o.y); o.h += clamp(turn(to - o.h) * by(7), -7 * dt, 7 * dt); o.at = 'her'; o.glance = 1; o.up = 1; o.v = 0; o.lift = 0; o.low = 0; o.hump = 0; o.pit = 0; o.sink = 0; o.air = 0; o.roll += turn(-o.roll) * by(9);
  const g = O.all[3]; if (o.S && (g.air || g.mode === 'ride')) { let most = 0, nx = 0, ny = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const dx = o.P[i * 3] - g.P[j * 3], dy = o.P[i * 3 + 1] - g.P[j * 3 + 1], m = (THICK[i] * o.k + THICK[j] * g.k) * 1.12 - hypot(dx, dy, o.P[i * 3 + 2] - g.P[j * 3 + 2]); if (m > most) { const l = hypot(dx, dy) || 1; most = m; nx = dx / l; ny = dy / l; } } most = min(most, 34 * dt); o.x += nx * most; o.y += ny * most; for (let i = 0; i < N; i++) { o.S[i * 3] += nx * most; o.S[i * 3 + 1] += ny * most; } }
  if (o.t >= RISE) { o.S = null; set(o, 'stay'); }
}
function slide(O, o, tell) { set(o, 'slide'); o.slid = 0; o.long = 0.55 + 0.6 * O.rnd(); { const q = O.rnd() < 0.5 ? -1 : 1, m = 4.5 + 3 * O.rnd(); o.turns = abs(o.spin) > 1 ? Math.sign(o.spin) : q; o.spin = o.id === 'roly' ? o.turns * m : 0; } o.mark = null; tell('flop', o.x + sin(o.h) * 2 * o.k, o.y + cos(o.h) * 2 * o.k, 0, o.k * (0.4 + o.v / 80), o.h); }
function trail(O, o) { const M = o.mark, x = o.x - sin(o.h) * 1.5 * o.k, y = o.y - cos(o.h) * 1.5 * o.k, w = o.k * (1.6 + 2.2 * abs(sin(o.yaw))); if (!M) { O.marks.push(o.mark = { way: [[x, y, w * 0.8]], at: O.t }); return; } const p = M.way.at(-1); if (hypot(p[0] - x, p[1] - y) <= 1.5) return; M.way.push([x, y, w]); const L = M.way, n = L.length; if (n > 2) for (const e of [0, 2]) L[n - 2][e] = (L[n - 3][e] + 1.2 * L[n - 2][e] + L[n - 1][e]) / 3.2; }

const hole = (O, x, y, h, r) => { const q = O.holes.find(q => hypot(q.x - x, q.y - y) < 1.4); if (q) q.r = min(2.1, q.r + 0.16); else O.holes.push({ x, y, h, r, at: O.t }); };
function dive(O, o, tell, plan) {
  const j = HEAD * 3, first = plan && !O.dig && abs(o.P[j] - AT.dig[0]) < 4 && abs(o.P[j + 1] - AT.dig[1]) < 4.6 && (O.dig = [o.P[j] + sin(o.h) * 0.8, o.P[j + 1] + cos(o.h) * 0.8]), near = plan && O.dig && hypot(o.P[j] - O.dig[0], o.P[j + 1] - O.dig[1]) < 4.6; let h = o.h + (abs(turn(o.yaw)) < 0.7 && o.v > 5 ? 0 : o.yaw); if (near && !first) h = atan2(O.dig[0] - o.P[CHEST * 3], O.dig[1] + 1 - o.P[CHEST * 3 + 1]);
  o.yaw = 0; o.h = h; o.spin = 0; o.air = 0; o.lift = 0; o.up = 0; o.hump = 0; o.pit = 0; o.low = 0; o.tail = 0; o.R = o.roll; o.bend = 0; o.v = plan ? clamp(o.v, 40, 50) : max(o.v, 48); o.D = near ? [...O.dig] : [o.P[j] + sin(h) * 0.8, o.P[j + 1] + cos(h) * 0.8]; o.far = near ? -hypot(o.P[j] - o.D[0], o.P[j + 1] - o.D[1]) : -0.8; o.S = Array.from(o.P); o.mark = null; o.plan = plan ? AT.outs[o.i >> 1] : null; if (plan) o.dug = 1; o.mode = 'dive'; o.t = 0; hole(O, o.D[0], o.D[1], h, 1.45 * o.k); tell('dive', o.D[0], o.D[1], 0, o.k, h);
}
function pops(O, o, x, y, tell) { o.D = [x, y]; o.far = 0; o.z = O.ground(x, y); o.air = 0; o.lift = 0; o.roll = 0; o.yaw = 0; o.bend = 0; o.hid = 0; o.mode = 'pop'; o.t = 0; o.sink = 0; o.see[0] = o.see[1] = 0; if (o.plan) o.dug = 2; hole(O, x, y, o.h, 1.35 * o.k); tell('pop', x, y, 0, o.plan ? 1.3 * o.k : o.k, o.h); burrow(O, o, null, 0, tell); }
function burrow(O, o, her, dt, tell) {
  if (o.mode === 'under') {
    o.hid = 1; const back = o.y > AT.soft - 30, side = her.x > o.x ? -1 : 1; if (!o.plan && o.dug !== 2 && o.y > AT.dig[1] - 16) { o.plan = AT.outs[o.i >> 1]; o.dug = 1; }
    if (o.plan) {
      const [ex, ey] = o.plan; o.from ||= [o.x, o.y]; o.v = clamp(her.v * 1.85, 70, 106) * (o.id === 'roly' ? 0.86 : o.id === 'tag' ? 1.2 : 1); o.y = min(ey, o.y + o.v * dt); const p = clamp((o.y - o.from[1]) / max(1, ey - o.from[1]), 0, 1); o.x = lerp(o.from[0], ex, ss(p)) + (o.i > 1 ? 0.7 : -0.7) * sin(PI * p) * sin(p * 9 + (o.i >> 1)); o.h = 0;
      const R = (O.ridge ||= []), M = R[o.i >> 1] || (R[o.i >> 1] = O.marks[O.marks.push({ ridge: 1, way: [], at: O.t }) - 1]), l = M.way.at(-1); if (!l || o.y > l[1] + 1.1) { M.way.push([o.x, o.y, 1.25 + 0.5 * O.rnd(), O.t]); if (O.rnd() < 0.7) tell('mole', o.x, o.y, 0.6, o.k, 0); }
      const first = o.id === 'roly' ? [0, 2] : o.id === 'tag' ? [1] : [], clear = (first.every(i => { const p = O.all[i]; return p.mode === 'heap' || p.dug === 2 && p.y > ey + (o.id === 'roly' && i === 0 ? 17 : 0); }) || her.y > ey + 30) && !O.all.some(p => p !== o && !p.hid && (abs(p.x - ex) < 3 && (p.mode === 'pop' ? p.far < 11 : hypot(p.x - ex, p.y - ey - 5) < 9))) && (her.y > ey + 70 || !meets({ ...o, v: 0, P: o.P.map((_, i) => (i % 3 === 0 ? ex : i % 3 === 1 ? ey + 6 : 0)) }, her, 0.35, HERS + 2)); if (o.y >= ey && clear) { o.v = clamp(her.v * lerp(1.3, 1.1, swift(O)), 56, lerp(74, 64, swift(O))); pops(O, o, ex, ey, tell); } return;
    }
    const lo = line(WAY.lo, o.y) + 1, hi = line(WAY.hi, o.y) - 1; o.v = 46; o.y += dt * (back ? 6 : clamp(her.v + 10, 25, 60)); o.x += clamp((side > 0 || back ? hi : lo) - o.x, -20 * dt, 20 * dt); o.h = 0; const free = (o.y < her.y - 7 || abs(her.x + her.vx * 0.5 - o.x) > 11) && !meets({ ...o, P: o.P.map((_, i) => (i % 3 === 0 ? o.x : i % 3 === 1 ? o.y + 6 : 0)) }, her, 0.7, HERS + 4) && !O.all.some(p => p !== o && !p.hid && hypot(p.x - o.x, p.y - o.y) < 9) && !O.solid.some(([x, y, r]) => hypot(x - o.x, y - o.y - 4) < r + 5); if (o.t > 0.55 && free) { if (back) { o.v = 12; o.h = -0.3; } pops(O, o, o.x, o.y, tell); } return;
  }
  const out = o.mode === 'pop', fx = sin(o.h), fy = cos(o.h), S = 0.72; o.v = max(out ? 20 : 34, o.v); if (!out && her && o.v < 95 && hypot(her.x - o.x, (her.y - o.y) * 0.7) < 13) o.v += 420 * dt; o.far += o.v * dt * (out ? lerp(0.45, 1, ss(o.t / 0.13)) : 1); o.wag = 0; if (!out) o.roll = turn(o.R || 0) * (1 - ss(o.t / 0.16)); let d = 0, done = true;
  for (let i = 0; i < N; i++) {
    if (i) d += GAP[i - 1] * o.k; const p = o.far - d, j = i * 3; let x = o.D[0] + fx * p, y = o.D[1] + fy * p, dz = 0; const deep = out ? -p : p, r = THICK[i] * o.k * 0.9;
    if (deep > 0) dz = -S * deep - 0.35 * deep * deep / 6; else if (out) dz = o.plan ? 2.5 * o.k * sin(PI * clamp(p / 8.5, 0, 1)) : 0.9 * exp(-(((p - 2.4) / 1.8) ** 2)); else dz = 1.15 * o.k * exp(-(((p + 2.3) / 1.7) ** 2)); if (!out && p < 0 && o.S) { const e = ss(o.t / 0.17); x = lerp(o.S[j], x, e); y = lerp(o.S[j + 1], y, e); dz = lerp(o.S[j + 2] - O.ground(x, y) - r, dz, ss(o.t / 0.15)); }
    o.P[j] = x; o.P[j + 1] = y; o.P[j + 2] = O.ground(x, y) + r * (deep > 0 ? 1 - ss(deep / 1.6) : 1) + dz; if (deep < 1.6 !== out) done = false;
  }
  const m = o.far - 4.2 * o.k; o.x = o.D[0] + fx * m; o.y = o.D[1] + fy * m; o.z = O.ground(o.x, o.y);
  if (!done) return; if (!out) { o.mode = 'under'; o.t = 0; o.hid = 1; o.from = null; if (o.plan) { o.x = o.D[0]; o.y = o.D[1] + 2; } else { o.x = o.P[0]; o.y = o.P[1]; } return; }
  o.ph = 0.55; o.hops = 0; o.many = 2; o.vz = 0; if (o.y > AT.soft) { o.done = 1; o.v = 0; set(o, 'stay'); } else if (o.id === 'tag' && !o.stare && o.y < AT.start + 20) { o.stare = 1; o.v = 0; set(o, 'stay'); } else if (o.id === 'roly') slide(O, o, tell); else set(o, 'hop');
}

function heaped(O, o, her, dt, tell) { const by = r => 1 - exp(-dt * r); o.soft = o.t < 0.55 ? 1 : max(0.35, o.soft - dt * 2.2); o.sink = 0; o.hump *= 1 - by(5); o.pit *= 1 - by(5); o.lift = 0; o.kick = 0; o.air = 0; o.trick = 'none'; o.roll += turn((o.id === 'roly' ? PI : 0) - o.roll) * by(o.id === 'roly' ? 2.5 : 5); o.wag = 0.25 * sin(o.wind * 9) * exp(-o.t * 0.6); o.yaw = 0; o.spin = 0; eyes(O, o, her, dt); }
const near2 = [];
function settle(O, dt, tell) {
  const L = O.all.filter(o => o.mode === 'heap'), n = 3, h = dt / n, rest = O.all.filter(o => !o.hid && o.mode !== 'heap'), hit = {};
  for (let s = 0; s < n; s++) {
    for (const o of L) { const V = o.V, P = o.P; for (let i = 0; i < N; i++) { const j = i * 3; V[j + 2] -= G0 * h; o.W[j] = P[j]; o.W[j + 1] = P[j + 1]; o.W[j + 2] = P[j + 2]; P[j] += V[j] * h; P[j + 1] += V[j + 1] * h; P[j + 2] += V[j + 2] * h; } }
    for (let it = 0; it < 3; it++) {
      for (const o of L) { const P = o.P; for (let i = 0; i < N - 1; i++) pull(P, i, i + 1, GAP[i] * o.k, 0); for (let i = 0; i < N - 2; i++) pull(P, i, i + 2, (GAP[i] + GAP[i + 1]) * o.k * (i < 5 ? 0.93 : 0.82), 1); for (let i = 0; i < N - 3; i++) pull(P, i, i + 3, (GAP[i] + GAP[i + 1] + GAP[i + 2]) * o.k * (i < 4 ? 0.86 : 0.7), 1); for (let i = 0; i < 4; i++) pull(P, i, i + 4, (GAP[i] + GAP[i + 1] + GAP[i + 2] + GAP[i + 3]) * o.k * 0.80, 1); }
      for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) { const A = L[a], B = L[b], wa = B.k / (A.k + B.k); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const r = (THICK[i] * A.k + THICK[j] * B.k) * 1.12, dx = A.P[i * 3] - B.P[j * 3], dy = A.P[i * 3 + 1] - B.P[j * 3 + 1], dz = A.P[i * 3 + 2] - B.P[j * 3 + 2], d2 = dx * dx + dy * dy + dz * dz; if (d2 >= r * r) continue; const d = sqrt(d2) || 1e-3, m = (r - d) / d, nz = (dz + 0.02) * 0.45; A.P[i * 3] += dx * m * wa; A.P[i * 3 + 1] += dy * m * wa; A.P[i * 3 + 2] += nz * m * wa; B.P[j * 3] -= dx * m * (1 - wa); B.P[j * 3 + 1] -= dy * m * (1 - wa); B.P[j * 3 + 2] -= nz * m * (1 - wa); hit[a + '' + b] = 1; } }
      for (const o of L) { const P = o.P; for (let i = 0; i < N; i++) { const j = i * 3, r = THICK[i] * o.k; for (const [x, y, R] of O.solid) { const dx = P[j] - x, dy = P[j + 1] - y, d = hypot(dx, dy); if (d < R + r) { const m = (R + r - d) / (d || 1); P[j] += dx * m; P[j + 1] += dy * m; } }
        for (const q of rest) if (abs(q.y - o.y) < 14 && !(q.jumped && o.id === 'roly')) for (let e = 0; e < N; e++) { const dx = P[j] - q.P[e * 3], dy = P[j + 1] - q.P[e * 3 + 1], dz = P[j + 2] - q.P[e * 3 + 2], d = sqrt(dx * dx + dy * dy + dz * dz), R = THICK[e] * q.k + r; if (d < R) { P[j] += dx * (R - d) / (d || 1); P[j + 1] += dy * (R - d) / (d || 1); P[j + 2] += dz * (R - d) / (d || 1); } }
        if (P[j] > BOUGHS - r) P[j] = BOUGHS - r; const on = O.ground(P[j], P[j + 1]) + r * 0.72; if (P[j + 2] < on) P[j + 2] = on; } }
    }
    for (const o of L) { const P = o.P, V = o.V; let low = 0; for (let i = 0; i < N; i++) { const j = i * 3; for (let e = 0; e < 3; e++) V[j + e] = clamp((P[j + e] - o.W[j + e]) / h, -90, 90); const down = P[j + 2] < O.ground(P[j], P[j + 1]) + THICK[i] * o.k * 0.80 ? 1 : 0; low += down; const v = hypot(V[j], V[j + 1]), slow = v > 1e-6 ? max(0, v - (i > N - 4 && o.soft < 1 ? 12 : down ? o.grip : 30) * h) / v : 0, drag = exp(-h * 0.8); V[j] *= slow * drag; V[j + 1] *= slow * drag; V[j + 2] *= exp(-h * 3); } o.down = low / N; }
  }
  L.forEach((o, a) => { const P = o.P; let x = 0, y = 0, z = 0; for (let i = 1; i < 7; i++) { x += P[i * 3] / 6; y += P[i * 3 + 1] / 6; z += P[i * 3 + 2] / 6; } const v = hypot(x - o.x, y - o.y) / dt; if (v > 14 && o.down > 0.3 && O.rnd() < dt * 60) tell('plow', P[0], P[1], 0, o.k * min(1, v / 45), o.h); if (v > 6 && o.down > 0.4) { const M = o.mark; if (!M) O.marks.push(o.mark = { way: [[x, y, 2.1 * o.k]], deep: 1, at: O.t }); else if (hypot(M.way.at(-1)[0] - x, M.way.at(-1)[1] - y) > 1.5) M.way.push([x, y, 2.1 * o.k]); }
    o.x = x; o.y = y; o.v = v; o.h = atan2(P[CHEST * 3] - P[HIPS * 3], P[CHEST * 3 + 1] - P[HIPS * 3 + 1]);
    if (o.soft < 1) { const lift = ss((o.t - 0.5) / 0.3) * (1 - (o.sulks || 0)); if (O.won && o.id === 'dash' && o.t > 1.5) o.sulks = O.won === 'her' ? min(1, (o.sulks || 0) + dt * 5) : 0; const f = (1 - o.soft) * 260 * dt, to = o.see[1], a = o.h + to * 0.8; o.V[2] += (f * 1.25) * lift; o.V[5] += f * 0.8 * lift; o.V[0] += sin(a) * f * 0.25 * lift; o.V[1] += cos(a) * f * 0.25 * lift;
      const j = (N - 1) * 3, w = sin(o.wind * (5 + 1.7 * o.i)) * (0.55 + 0.45 * sin(o.wind * 1.3 + o.i * 2)) * f * 1.1; o.V[j] += cos(o.h) * w; o.V[j + 1] -= sin(o.h) * w; o.V[j + 2] += f * 0.34; }
  });
  for (const k of Object.keys(hit)) { const A = L[+k[0]], B = L[+k[1]], id = A.id + B.id; if (!(O.met ||= {})[id]) { O.met[id] = 1; tell('bump', (A.x + B.x) / 2, (A.y + B.y) / 2, 1.5, 1, 0); } }
}
function pull(P, a, b, L, least) { a *= 3; b *= 3; const dx = P[b] - P[a], dy = P[b + 1] - P[a + 1], dz = P[b + 2] - P[a + 2], d = sqrt(dx * dx + dy * dy + dz * dz) || 1e-3; if (least && d >= L) return; const m = (d - L) / d / 2; P[a] += dx * m; P[a + 1] += dy * m; P[a + 2] += dz * m; P[b] -= dx * m; P[b + 1] -= dy * m; P[b + 2] -= dz * m; }
