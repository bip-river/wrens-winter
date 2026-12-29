export const BONES = 'pelvis loin back chest neck head jaw earl earr t0 t1 t2 t3 t4 t5 t6 t7 lsc lhu lra lpw rsc rhu rra rpw lfe lti lmt lft rfe rti rmt rft'.split(' ');
const AT = [[-0.4, 0.555, 0, 0.2, 0.037, 0], [-0.2, 0.592, 0, 0.2, -0.004, 0], [0, 0.588, 0, 0.17, -0.01, 0], [0.17, 0.578, 0, 0.175, 0.002, 0], [0.345, 0.58, 0, 0.125, 0.075, 0], [0.47, 0.655, 0, 0.2691, -0.0503, 0], [0.5285, 0.6082, 0, 0.158, -0.0503, 0], [0.5051, 0.7334, -0.0819, -0.0234, 0.0632, -0.0281], [0.5051, 0.7334, 0.0819, -0.0234, 0.0632, 0.0281],
  ...Array.from({ length: 8 }, (_, i) => { const p = i => [-0.445 - 0.126 * i * Math.cos(0.22 + 0.02 * i), 0.545 - 0.126 * i * Math.sin(0.22 + 0.02 * i)], a = p(i), b = p(i + 1); return [a[0], a[1], 0, b[0] - a[0], b[1] - a[1], 0]; }),
  ...[-1, 1].flatMap(k => [[0.255, 0.61, 0.052 * k, 0.11, -0.185, 0.04 * k], [0.365, 0.425, 0.092 * k, -0.103, -0.11, -0.002 * k], [0.262, 0.315, 0.09 * k, 0.03, -0.203, -0.002 * k], [0.292, 0.112, 0.088 * k, 0.053, -0.084, 0.002 * k]]),
  ...[-1, 1].flatMap(k => [[-0.365, 0.515, 0.072 * k, 0.15, -0.17, 0.03 * k], [-0.215, 0.345, 0.102 * k, -0.19, -0.157, -0.014 * k], [-0.405, 0.188, 0.088 * k, 0.043, -0.148, 0], [-0.362, 0.04, 0.088 * k, 0.077, -0.018, 0.002 * k]])];
const I = Object.fromEntries(BONES.map((b, i) => [b, i])), N = BONES.length;
const { sin, cos, atan2, hypot, abs, min, max, sqrt, PI } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => { const l = hypot(...a) || 1e-9; return [a[0] / l, a[1] / l, a[2] / l]; }, long = i => hypot(AT[i][3], AT[i][4], AT[i][5]), spin = (p, a) => [p[0] * cos(a) - p[1] * sin(a), p[0] * sin(a) + p[1] * cos(a)];
const axes = (d, side) => { const f = unit(d), r = unit(add(side, f, -dot(side, f))); return [f, cross(r, f), r]; }, REST = AT.map((b, i) => axes([b[3], b[4], b[5]], i > 6 && i < 9 ? [0.45, 0, 1] : [0, 0, 1]));
function two(ax, ay, cx, cy, l1, l2, side) {
  let x = cx - ax, y = cy - ay, d = hypot(x, y) || 1e-6; const most = (l1 + l2) * 0.998, least = abs(l1 - l2) * 1.15; if (d > most) { x *= most / d; y *= most / d; d = most; } else if (d < least) { x *= least / d; y *= least / d; d = least; }
  const a = atan2(y, x) + side * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)); return [ax + cos(a) * l1, ay + sin(a) * l1, ax + x, ay + y];
}

const TAIL = 1.2;
export const STAND = { hip: [-0.4, 0.555], sho: [0.345, 0.58], arch: 0, tilt: 0, neck: 0, head: 0, turn: 0, cock: 0, jaw: 0, ears: 0, fr: [0.345, 0, 0, 1], fl: [0.345, 0, 0, 1], hr: [-0.285, 0, 0, 1], hl: [-0.285, 0, 0, 1], wide: 1, flat: 0, tail: [-0.5, 0.12, 0, 0.6, 0], roll: 0, bend: 0 };
const KEYS = Object.keys(STAND), each = (v, f) => (Array.isArray(v) ? v.map((_, i) => f(i)) : f(-1)), of = (v, i) => (i < 0 ? v : v[i]);
export const pose = o => { const p = { ...STAND, ...o }; if (p.tail.length < 5) p.tail = [...p.tail, 0]; return p; };
export const blend = (a, b, t) => { const o = {}; for (const k of KEYS) o[k] = each(a[k], i => mix(of(a[k], i), of(b[k], i), t)); return o; };
export function along(list, t) {
  const n = list.length; if (t <= list[0][0]) return list[0][1]; if (t >= list[n - 1][0]) return list[n - 1][1]; let i = 0; while (list[i + 1][0] < t) i++;
  const [t0, a] = list[i], [t1, b] = list[i + 1], h = t1 - t0, s = (t - t0) / h, p = list[i - 1], q = list[i + 2], s2 = s * s, s3 = s2 * s, h0 = 2 * s3 - 3 * s2 + 1, h1 = s3 - 2 * s2 + s, h2 = 3 * s2 - 2 * s3, h3 = s3 - s2, o = {};
  const slope = (u, v, w, k0, k1) => { const x = (v - u) / k0, y = (w - v) / k1; return x * y <= 0 ? 0 : 3 * (k0 + k1) / ((2 * k1 + k0) / x + (k1 + 2 * k0) / y); };
  for (const k of KEYS) o[k] = each(a[k], e => { const v0 = of(a[k], e), v1 = of(b[k], e), m0 = p ? slope(of(p[1][k], e), v0, v1, t0 - p[0], h) : 0, m1 = q ? slope(v0, v1, of(q[1][k], e), h, q[0] - t1) : 0; return h0 * v0 + h1 * h * m0 + h2 * v1 + h3 * h * m1; });
  return o;
}

export class LeopardBody {
  constructor() {
    this.M = new Float32Array(N * 12); this.now = new Float32Array((N + 3) * 3); this.lag = new Float32Array(N * 3); this.lagv = new Float32Array(N * 3); this.was = null; this.gaze = [0, 1, 0]; this.t = 0;
    this.rim = [...BONES.map((b, i) => [i, i < 4 ? 0.26 : i < 9 ? 0.24 : i < 17 ? 0.13 : /pw|ft/.test(b) ? 0.23 : 0.15]), [N, 0.12], [N + 1, 0.14], [N + 2, 0.12]];
    this.tail = Array.from({ length: 8 }, () => ({ d: null, v: [0, 0, 0] }));
  }
  step(dt, p, o) {
    this.t += dt; const t = this.t, X = [], F = [], c = cos(p.tilt), s = sin(p.tilt), up = [-s, c, 0], tilt = q => { const f = q[0], u = q[1] - 0.48; return [f * c - u * s, 0.48 + f * s + u * c]; };
    const br = 0.004 * sin(t * (o.breath || 2.4)), put = (b, at, d, side = R_) => { const i = I[b]; X[i] = at; F[i] = axes(d, side); }, R_ = unit([-sin(p.roll) * up[0], -sin(p.roll) * up[1], cos(p.roll)]), across = (q, r) => add([q[0], q[1], 0], R_, r);
    const H = tilt(p.hip), S = tilt([p.sho[0], p.sho[1] + br]), dx = S[0] - H[0], dy = S[1] - H[1], L = hypot(dx, dy), nx = -dy / L, ny = dx / L, bow = [0, 0.27, 0.53, 0.77, 1].map(k => { const b = p.arch * 4 * k * (1 - k) + 0.02 * (sin(PI * k)); return [H[0] + dx * k + nx * b, H[1] + dy * k + ny * b, p.bend * 0.16 * (4 * k * (1 - k) - 0.67)]; });
    for (let i = 0; i < 4; i++) put(BONES[i], bow[i], add(bow[i + 1], bow[i], -1));
    let sc = atan2(dy, dx), turn = p.turn, head = p.head, to = null; const N1 = bow[4];
    if (o.look) { const [lx, ly, lz] = o.look, sa = sin(o.a), ca = cos(o.a), f = lx * sa + ly * ca - N1[0] - 0.15, r = -lx * ca + ly * sa, w = o.how ?? 1, m = o.most || [-1.75, 1.75, -1, 0.5], from = m[1] <= 0 ? 2 * PI - 0.5 : 0.5; to = [mod(atan2(r, f) + from, 2 * PI) - from, atan2(lz - N1[1] - 0.1, hypot(f, r))]; turn = mix(turn, clamp(to[0], m[0], m[1]), w); head = mix(head, clamp(to[1], m[2], m[3]), w); to.push(w); }
    const nd = spin([AT[4][3], AT[4][4]], p.neck + sc * 0.5), nt = turn * 0.42, ndir = [nd[0] * cos(nt), nd[1], nd[0] * sin(nt)], P1 = add(N1, ndir); put('neck', N1, ndir, add(R_, [-sin(nt), 0, cos(nt)], 0.8));
    const hd = head, hf = [cos(hd) * cos(turn), sin(hd), cos(hd) * sin(turn)], hr0 = unit([-sin(turn), 0, cos(turn)]), hu0 = cross(hr0, hf), hr = add(hr0.map(v => v * cos(p.cock)), hu0, sin(p.cock)), hu = cross(hr, hf);
    const HR = AT[5], a0 = atan2(HR[4], HR[3]), onHead = (q) => { const f = q[0], u = q[1]; return [0, 1, 2].map(e => hf[e] * f + hu[e] * u + hr[e] * q[2]); }, hdir = onHead([HR[3], HR[4], 0]); X[5] = P1; F[5] = axes(hdir, hr); void a0;
    const seat = i => add(P1, onHead([AT[i][0] - HR[0], AT[i][1] - HR[1], AT[i][2]])); { const j = AT[6], q = spin([j[3], j[4]], -p.jaw); X[6] = seat(6); F[6] = axes(onHead([q[0], q[1], 0]), hr); } for (const i of [7, 8]) { const j = AT[i], q = spin([j[3], j[4]], p.ears * 1.0); X[i] = seat(i); F[i] = axes(onHead([q[0], q[1], j[5] * (1 + p.ears)]), onHead([0.45 - p.ears * 0.5, 0, 1])); }
    const paw = q => (q[3] >= 0.5 ? [q[0], q[1]] : tilt([q[0], q[1]])), chest = F[3], onChest = (f, u, r) => { const d = [f - AT[3][0], u - AT[3][1]]; return [0, 1, 2].map(e => X[3][e] + chest[0][e] * d[0] + chest[1][e] * d[1] + R_[e] * r); };
    for (const [n, k, q] of [['r', 1, p.fr], ['l', -1, p.fl]]) {
      const T = paw(q), rest = onChest(0.255, 0.610, 0.052 * k), air = q[3] < 0.5 ? p.tilt : 0, fold = q[2], pa = atan2(AT[20][4], AT[20][3]) - fold + air * 0.8, pl = long(20), W = [T[0] - cos(pa) * pl, T[1] + 0.028 - sin(pa) * pl]; let sd = [0, 1].map(e => chest[0][e] * AT[17][3] + chest[1][e] * AT[17][4]);
      const far = atan2(W[1] - rest[1], W[0] - rest[0]), was = atan2(AT[20][1] - 0.61, AT[20][0] - 0.255), sw = clamp((mod(far - was + PI, 2 * PI) - PI - 0) * 0.42 - 0.0, -0.45, 0.62); sd = spin(sd, sw); const J = [rest[0] + sd[0] - 0.02 * abs(sw), rest[1] + sd[1] + 0.035 * abs(sw), rest[2] + 0.040 * k], wide = 0.088 * k * p.wide;
      const [ex, ey, wx, wy] = two(J[0], J[1], W[0], W[1], long(18), long(19), -1), er = mix(J[2], wide, 0.45), side = unit(add(R_, [0, -(wide - J[2]) * 1.6, 0])); put(n + 'sc', rest, [sd[0], sd[1], 0.04 * k]); put(n + 'hu', J, [ex - J[0], ey - J[1], er - J[2]], side); put(n + 'ra', [ex, ey, er], [wx - ex, wy - ey, wide - er], side); put(n + 'pw', [wx, wy, wide], [cos(pa), sin(pa), 0.02 * k], side);
    }
    const hip = F[0], onHip = (f, u, r) => { const d = [f - AT[0][0], u - AT[0][1]]; return [0, 1, 2].map(e => X[0][e] + hip[0][e] * d[0] + hip[1][e] * d[1] + R_[e] * r); };
    for (const [n, k, q] of [['r', 1, p.hr], ['l', -1, p.hl]]) {
      const T = paw(q), J = onHip(-0.365, 0.515, 0.072 * k), air = q[3] < 0.5 ? p.tilt : 0, fold = q[2], toe = -fold * 0.75 + air * 0.8, B = [T[0] - cos(toe) * 0.077, T[1] + 0.022 - sin(toe) * 0.077 + 0.018], reach = clamp((T[0] - J[0] - 0.08) / 0.5, -1, 1), ma = mix(atan2(-0.148, 0.043) - fold + air * 0.5 + reach * 0.55, -0.12, p.flat), ml = long(27), K = [B[0] - cos(ma) * ml, B[1] - sin(ma) * ml], wide = 0.09 * k * p.wide;
      const [kx, ky, hx, hy] = two(J[0], J[1], K[0], K[1], long(25), long(26), 1), kr = mix(J[2], wide, 0.5) + 0.02 * k, side = unit(add(R_, [0, -(wide - J[2]) * 1.6, 0])), dx2 = hx - K[0], dy2 = hy - K[1]; put(n + 'fe', J, [kx - J[0], ky - J[1], kr - J[2]], side); put(n + 'ti', [kx, ky, kr], [hx - kx, hy - ky, wide - kr], side); put(n + 'mt', [hx, hy, wide], [B[0] - K[0], B[1] - K[1], 0], side); put(n + 'ft', [B[0] + dx2, B[1] + dy2, wide], [cos(toe), sin(toe), 0.02 * k], side);
    }
    const sa = sin(o.a), ca = cos(o.a), world = d => [d[0] * sa - d[2] * ca, d[0] * ca + d[2] * sa, d[1]], within = d => [d[0] * sa + d[1] * ca, d[2], -d[0] * ca + d[1] * sa], v = o.v || [0, 0, 0], [tu, tc, tr, hold, ess] = p.tail; let at = onHip(AT[9][0], AT[9][1], 0), dir = atan2(-hip[0][1], -hip[0][0]), yaw = tr; const wind = hypot(...v), wd = wind > 0.01 ? v.map(q => -q / wind) : [0, 0, 0];
    dir -= tu - 0.25;
    for (let i = 0; i < 8; i++) {
      const q = this.tail[i], w0 = world([cos(dir) * cos(yaw), sin(dir), sin(yaw)]); if (!q.d) q.d = w0.slice(); const st = mix(30, 150, hold) * (1 - 0.085 * i), dr = 0.62 * wind * (0.35 + 0.09 * i) * (1.2 - hold), gv = 9 * (1 - hold) * (0.4 + 0.08 * i), dm = mix(7, 15, hold);
      for (let h = dt; h > 1e-6; h -= 1 / 120) { const k = min(h, 1 / 120), prev = i ? this.tail[i - 1].d : null; for (let e = 0; e < 3; e++) { const aim = prev ? w0[e] * mix(0.35, 0.8, hold) + (prev[e]) * mix(0.65, 0.2, hold) : w0[e]; q.v[e] += (st * (aim - q.d[e]) + dr * 6 * (wd[e] - q.d[e] * dot(wd, q.d)) - (e === 2 ? gv : 0) - dm * q.v[e]) * k; } for (let e = 0; e < 3; e++) q.d[e] += q.v[e] * k; const l = hypot(...q.d) || 1; for (let e = 0; e < 3; e++) q.d[e] /= l; }
      const d = within(q.d), b = 9 + i; X[b] = at; F[b] = axes(d, R_); at = add(at, d, long(b) * TAIL); dir -= tc + ess * cos(i * 0.62) + (p.wave ? p.wave[0] * (0.4 + 0.12 * i) * sin(i * 0.95 - p.wave[1]) : 0); yaw += p.tail[2] * 0.15 + (p.sway ? p.sway[0] * (0.5 + 0.10 * i) * sin(i * 0.80 - p.sway[1]) : 0);
    }
    const tip = at;
    const M = this.M, now = this.now, place = q => [q[0] * sa - q[2] * ca, q[0] * ca + q[2] * sa, q[1]];
    for (let i = 0; i < N; i++) {
      const A = F[i], B = REST[i], b = AT[i], o3 = place(X[i]), j = i * 12, m = []; for (let e = 0; e < 3; e++) for (let g = 0; g < 3; g++) m[e * 3 + g] = A[0][e] * B[0][g] + A[1][e] * B[1][g] + A[2][e] * B[2][g];
      for (let g = 0; g < 3; g++) { const f = m[g], u = m[3 + g], r = m[6 + g]; M[j + g] = f * sa - r * ca; M[j + 4 + g] = f * ca + r * sa; M[j + 8 + g] = u; } for (let e = 0; e < 3; e++) { M[j + e * 4 + 3] = o3[e] - (M[j + e * 4] * b[0] + M[j + e * 4 + 1] * b[1] + M[j + e * 4 + 2] * b[2]); now[i * 3 + e] = o3[e]; }
    }
    now.set(place(tip), N * 3); now.set(place(add(P1, onHead([0.30, -0.04, 0]))), N * 3 + 3); now.set(place(add(P1, onHead([0.05, 0.15, 0]))), N * 3 + 6); { const e = to ? to[2] * 0.42 : 0, c = v => clamp(v, -1, 1); this.gaze = place(unit(onHead([1, 0.02 + e * c(2 * (to ? to[1] - head : 0)), e * c(2 * (to ? to[0] - turn : 0))]))); }
    this.side = place(hr);
    if (dt > 0 && this.was) for (let i = 0; i < N * 3; i++) { const e = i % 3, d = clamp((now[i] - this.was[i]) / dt + v[e], -14, 14), aim = -0.07 * d, h = min(dt, 1 / 40); this.lagv[i] += (190 * (aim - this.lag[i]) - 13 * this.lagv[i]) * h; this.lag[i] = clamp(this.lag[i] + this.lagv[i] * h, -0.9, 0.9); } (this.was ||= new Float32Array(now.length)).set(now);
    return this;
  }
  bone(n) { const i = I[n] * 3; return [this.now[i], this.now[i + 1], this.now[i + 2]]; }
}
const mod = (a, n) => ((a % n) + n) % n;
