const { sin, cos, max, min, hypot, exp, PI } = Math, ss = (a, b, v) => { const t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const RED = [[0.265, 0.007, 0.009], [0.54, 0.018, 0.014], [0.80, 0.062, 0.028]].map(c => c.map(Math.sqrt)), mixed = k => RED[0].map((v, i) => v + (RED[1][i] - v) * k);
function net(n, m, at, tone, round = false) {
  const P = new Float32Array(n * m * 3), N = new Float32Array(n * m * 3), C = [], T = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { P.set(at(i, j), (i * m + j) * 3); C.push(...tone(i, j), 1); }
  const g = (i, j, c) => P[(Math.max(0, Math.min(n - 1, i)) * m + (round ? (j + m) % m : Math.max(0, Math.min(m - 1, j)))) * 3 + c];
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = [0, 1, 2].map(c => g(i + 1, j, c) - g(i - 1, j, c)), b = [0, 1, 2].map(c => g(i, j + 1, c) - g(i, j - 1, c)), v = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = hypot(...v) || 1; N.set(v.map(e => e / l), (i * m + j) * 3); }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < (round ? m : m - 1); j++) { const p = i * m + j, q = i * m + (j + 1) % m; T.push(p, p + m, q, q, p + m, q + m); } return { p: P, n: N, c: C, t: T };
}
const stripe = (i, n, k) => (i > n * 0.82 && i < n * 0.93 ? RED[2] : mixed(k));
export function cape(m, t, far) {
  let a = m.where(far === 'l' ? 'handr' : 'handl'), b = m.where(far === 'l' ? 'handl' : 'handr'); const k = m.k, w = 2 * PI * t, u = [0, 1, 2].map(c => b[c] - a[c]), l = hypot(u[0], u[1]) || 1, o = [-u[1] / l, u[0] / l], A = a.map((v, c) => v - 0.10 * u[c]), B = b.map((v, c) => v + 0.26 * u[c]), n = 16, M = 26;
  return net(n, M, (i, j) => { const v = i / (n - 1), q = j / (M - 1), f = (sin(11 * q + 1.8 * v - w) * 0.034 * (0.35 + v) + sin(23 * q + 2 * v) * 0.008 + 0.09 * v * v * sin(w)) * k, x = q + 0.05 * sin(3 * v + w) * v; return [A[0] + (B[0] - A[0]) * x + o[0] * f, A[1] + (B[1] - A[1]) * x + o[1] * f, A[2] + (B[2] - A[2]) * q - (0.44 * v + 0.035 * sin(PI * q) * (1 - v)) * k]; }, (i, j) => stripe(i, n, 0.5 + 0.5 * sin(11 * j / (M - 1) + 1.8 * i / (n - 1) + 0.8)));
}
export function veil(m, lift = 0, t = 0) {
  const h = m.where('head'), k = m.k, n = 18, M = 44, c = cos(m.h), s = sin(m.h), yaw = m.p[18], fat = 0.215, top = h[2] + 0.085 * k, low = m.z; return net(n, M, (i, j) => {
    const v = i / (n - 1), w = 2 * PI * j / M, fr = max(0, cos(w - yaw * 0.9)) ** 3, e = v * (1 - 0.62 * lift * fr), a = min(1, e / 0.20), z0 = top - low, hem = (0.028 + 0.014 * sin(3 * w + 1)) * k; let r = 0.094 * sin(a * PI / 2) + (fat - 0.094) * ss(0.20, 0.95, e) ** 0.8; r *= 1 + 0.16 * cos(w) * ss(0.4, 1, e); r += (0.016 * sin(9 * w + 1.3) + 0.009 * sin(17 * w) + 0.006 * sin(5 * w + t * 3)) * ss(0.30, 1, e) + 0.02 * lift * fr * v;
    const z = z0 - (z0 - hem) * (e <= 0.20 ? 0.10 * (1 - cos(a * PI / 2)) : 0.10 + 0.90 * (e - 0.20) / 0.80), q = ss(0.15, 0.8, e), x = r * cos(w), y = r * sin(w), ox = (h[0] + 0.012 * k * c) * (1 - q) + (m.x + 0.05 * k * c) * q, oy = (h[1] + 0.012 * k * s) * (1 - q) + (m.y + 0.05 * k * s) * q; return [ox + (x * c - y * s) * k, oy + (x * s + y * c) * k, low + z]; }, (i, j) => stripe(i, n, 0.5 + 0.5 * sin(18 * PI * j / M + 1.3)), true);
}

const LINKS = 14, LINK = 0.94, WIDE = [0.45, 1.24], UPON = [['pelvis', 0.120], ['belly', 0.132], ['ribs', 0.128], ['neck', 0.092], ['head', 0.112]];
export function trail(C, A, m, dt, { go = 0, wind = [0, 0], from = null } = {}) {
  const k = m.k, c = cos(m.h), s = sin(m.h), left = [-s, c, 0], N = LINKS; if (!C || hypot(C.p[0][0] - A[0], C.p[0][1] - A[1], C.p[0][2] - A[2]) > 14) { const L = Array.from({ length: N }, (_, i) => { if (!from) return [A[0] + 0.1 * i, A[1], A[2] - 0.5 * i]; const v = i / (N - 1) * (from.length - 1), e = min(from.length - 2, Math.floor(v)); return from[e].map((q, j) => q + (from[e + 1][j] - q) * (v - e)); }); C = { p: L.map(q => [...q]), v: L.map(() => [0, 0, 0]), t: 0, w: null }; }
  const P = C.p, V = C.v, J = UPON.map(([b, r]) => [m.where(b), r * k]), low = m.z + 0.03 * k, n = dt > 0 ? 2 : 0, h = dt / (n || 1), was = [...P[0]]; C.t += dt;
  const up = (b, z, l) => { const q = m.where(b); return [q[0] + left[0] * l * k, q[1] + left[1] * l * k, q[2] + z * k]; }, W = [A, up('head', 0.045, -0.115), up('neck', 0.115, -0.060), up('ribs', 0.150, -0.030), up('belly', 0.150, -0.010), up('pelvis', 0.150, 0)], G = []; { let i = 0, d = 0, need = 0; for (let l = 1; l < W.length; l++) { const a = W[l - 1], b = W[l], e = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); while (need <= d + e && i < N) { const t = (need - d) / (e || 1); G[i++] = a.map((v, j) => v + (b[j] - v) * t); need += LINK; } d += e; } }
  for (let g = 1; g <= n; g++) {
    const O = P.map(q => [...q]); P[0] = was.map((v, j) => v + (A[j] - v) * g / n); const drag = exp(-h * (3.2 + 5 * go));
    for (let i = 1; i < N; i++) { const w = C.t * (7 + 7 * go) - i * 0.85, f = i / N, q = (26 + 120 * go) * f, a = [wind[0] * 9 + left[0] * q * sin(w), wind[1] * 9 + left[1] * q * sin(w), -34 + q * 0.55 * cos(w * 0.8 + 1) + 16 * go]; for (let j = 0; j < 3; j++) { V[i][j] = (V[i][j] + a[j] * h) * drag; P[i][j] += V[i][j] * h; } }
    if (go > 0) { const pull = (1 - exp(-h * 30)) * go; for (let i = 1; i < G.length; i++) for (let j = 0; j < 3; j++) P[i][j] += (G[i][j] - P[i][j]) * pull; }
    for (let r = 0; r < 4; r++) {
      for (let i = 1; i < N; i++) { const a = P[i - 1], b = P[i], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(...d) || 1, e = (l - LINK) / l, x = i === 1 || r === 3 ? 1 : 0.5; for (let j = 0; j < 3; j++) { b[j] -= d[j] * e * x; if (x < 1) a[j] += d[j] * e * 0.5; } }
      for (let i = 2; i < N; i++) { const b = P[i]; for (const [q, R] of J) { const d = [b[0] - q[0], b[1] - q[1], b[2] - q[2] + 0.02 * k], l = hypot(...d) || 1; if (l < R) for (let j = 0; j < 3; j++) b[j] += d[j] * (R / l - 1); } if (b[2] < low) b[2] = low + 0.02 * i; }
    }
    for (let i = 1; i < N; i++) for (let j = 0; j < 3; j++) V[i][j] = max(-160, min(160, (P[i][j] - O[i][j]) / h)); V[0] = [0, 0, 0];
  } return C;
}
function strip(C, go) {
  const P = C.p, end = P.length - 1, n = 40, F = []; let w0 = C.w || [1, 0, 0]; for (let i = 0; i <= n; i++) {
    const v = i / n * end, e = min(end - 1, Math.floor(v)), f = v - e, a = P[max(0, e - 1)], b = P[e], c = P[e + 1], d = P[min(end, e + 2)], at = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3), to = j => 0.5 * ((c[j] - a[j]) + 2 * (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f + 3 * (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f);
    let T = [to(0), to(1), to(2)]; const l = hypot(...T) || 1; T = T.map(q => q / l); let W = [T[1] + 0.35, -T[0], 0]; const g = W[0] * T[0] + W[1] * T[1]; W = W.map((q, j) => q - g * T[j]); let y = hypot(...W) || 1; W = W.map(q => q / y); if (W[0] * w0[0] + W[1] * w0[1] + W[2] * w0[2] < 0) W = W.map(q => -q); W = W.map((q, j) => w0[j] * (i ? 0.55 : 0) + q * (i ? 0.45 : 1)); y = hypot(...W) || 1; W = W.map(q => q / y); w0 = W; if (!i) C.w = W;
    const N = [T[1] * W[2] - T[2] * W[1], T[2] * W[0] - T[0] * W[2], T[0] * W[1] - T[1] * W[0]], r = (0.25 + 0.45 * go) * (i / n) * sin(5.5 * i / n - 8 * C.t), cr = cos(r), sr = sin(r), up = N[2] < 0 ? -1 : 1; F.push([[at(0), at(1), at(2)], W.map((q, j) => q * cr + N[j] * sr), N.map((q, j) => up * (q * cr - W[j] * sr))]);
  }
  return (s, c) => { const v = min(1, max(0, s)) * n, e = min(n - 1, Math.floor(v)), f = v - e, [p, w, o] = F[e], [q, x, z] = F[e + 1], half = WIDE[0] + (WIDE[1] - WIDE[0]) * ss(0, 0.40, s), deep = 0.17 * cos(7.5 * c) * (1 - 0.65 * ss(0, 0.5, s)) + (0.10 + 0.16 * go) * s * sin(9 * s - 9 * C.t + 1.6 * c) - 0.26 * c * c; return [0, 1, 2].map(j => p[j] + (q[j] - p[j]) * f + (w[j] + (x[j] - w[j]) * f) * c * half + (o[j] + (z[j] - o[j]) * f) * deep); };
}
const RIB = [44, 11]; export function ribbon(C, go) { const S = strip(C, go); return net(RIB[0], RIB[1], (i, j) => S(i / (RIB[0] - 1), 2 * j / (RIB[1] - 1) - 1), (i, j) => stripe(i, RIB[0], 0.55 + 0.45 * sin(1.3 * j + 0.2 * i))); }
export function gathered(Q, kind, C, go, k) {
  const S = strip(C, go), [n, M] = kind === 'cape' ? [16, 26] : [18, 44], e = k * k * (3 - 2 * k), P = Q.p, bulge = 0.10 * sin(PI * k); for (let i = 0; i < n; i++) for (let j = 0; j < M; j++) { const a = (i * M + j) * 3, q = kind === 'cape' ? S(1 - j / (M - 1), 2 * i / (n - 1) - 1) : S(i / (n - 1), sin(2 * PI * j / M)); for (let c = 0; c < 3; c++) P[a + c] = q[c] + (P[a + c] - q[c]) * e; P[a + 2] += bulge * sin(5 * i / n + 3 * j / M); }
  const N = Q.n, round = kind === 'veil', g = (i, j, c) => P[(max(0, min(n - 1, i)) * M + (round ? (j + M) % M : max(0, min(M - 1, j)))) * 3 + c]; for (let i = 0; i < n; i++) for (let j = 0; j < M; j++) { const a = [0, 1, 2].map(c => g(i + 1, j, c) - g(i - 1, j, c)), b = [0, 1, 2].map(c => g(i, j + 1, c) - g(i, j - 1, c)), v = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = hypot(...v) || 1; for (let c = 0; c < 3; c++) N[(i * M + j) * 3 + c] = v[c] / l; } return Q;
}
