import { LAYOUT as G, ISLES, RIVERS, middle } from './slalommelt.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, mod = (a, n) => ((a % n) + n) % n;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const dice = seed => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const at2 = (i, j, s) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1; };
export function noise(x, y, s = 0) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return lerp(lerp(at2(i, j, s), at2(i + 1, j, s), a), lerp(at2(i, j + 1, s), at2(i + 1, j + 1, s), a), b); }
export const fbm = (x, y, s = 0, n = 3) => { let v = 0, a = 0.5, m = 0; for (let k = 0; k < n; k++) { v += a * noise(x * 2 ** k + 17.3 * k, y * 2 ** k + 9.1 * k, s + k); m += a; a *= 0.5; } return v / m; };

export const DEEP = 2.7;

export function outline(r, seed, n, { long = 1, rough = 1, corners = 0 } = {}) {
  const g = dice(seed), K = corners || 5 + Math.floor(g() * 3); let P = [];
  for (let k = 0; k < K; k++) { const a = (k + 0.56 * (g() - 0.5)) / K * 6.28319, q = r * (0.88 + 0.28 * g()); P.push([q * Math.cos(a) * long, q * Math.sin(a) / long]); }
  P = P.flatMap((p, i) => { const a = P[(i + K - 1) % K], b = P[(i + 1) % K], u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]], c = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v)); return c < -0.25 ? [p] : [[p[0] + 0.27 * u[0], p[1] + 0.27 * u[1]], [p[0] + 0.27 * v[0], p[1] + 0.27 * v[1]]]; });
  for (let l = 0, e = 0.115 * rough; l < 4; l++, e *= 0.62) { const Q = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], d = [q[0] - p[0], q[1] - p[1]], m = e * (g() - 0.5) * 2, t = 0.5 + 0.24 * (g() - 0.5); Q.push(p, [lerp(p[0], q[0], t) - d[1] * m, lerp(p[1], q[1], t) + d[0] * m]); }); P = Q; }
  const L = [0]; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; L.push(L[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); }); const T = L.at(-1); let O = [], k = 0;
  for (let i = 0; i < n; i++) { const d = i / n * T; while (L[k + 1] < d) k++; const p = P[k], q = P[(k + 1) % P.length], t = (d - L[k]) / (L[k + 1] - L[k] || 1); O.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]); }
  O = O.map((p, i) => { const a = O[(i + n - 1) % n], b = O[(i + 1) % n]; return [0.6 * p[0] + 0.2 * (a[0] + b[0]), 0.6 * p[1] + 0.2 * (a[1] + b[1])]; });
  return centered(O);
}
export function centered(O) { let a = 0, x = 0, y = 0; O.forEach((p, i) => { const q = O[(i + 1) % O.length], c = p[0] * q[1] - q[0] * p[1]; a += c; x += (p[0] + q[0]) * c; y += (p[1] + q[1]) * c; }); x /= 3 * a; y /= 3 * a; const Q = O.map(p => [p[0] - x, p[1] - y]); Q.area = Math.abs(a / 2); return Q; }
export function hull(O, most = 9) {
  const P = [...O].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = L => { const H = []; for (const p of L) { while (H.length > 1 && cr(H.at(-2), H.at(-1), p) <= 0) H.pop(); H.push(p); } H.pop(); return H; }; let H = [...half(P), ...half([...P].reverse())];
  while (H.length > most) { let b = 0, m = 1e9; H.forEach((p, i) => { const v = Math.abs(cr(H[(i + H.length - 1) % H.length], p, H[(i + 1) % H.length])); if (v < m) { m = v; b = i; } }); H.splice(b, 1); }
  return H.map(p => [p[0] * 0.965, p[1] * 0.965]);
}
export const SHAPES = (() => {
  const S = [], add = (n, r0, r1, m, o, h0, h1) => { for (let i = 0; i < n; i++) { const k = S.length, g = dice(900 + k), r = lerp(r0, r1, (i + 0.5) / n), O = outline(r, 40 + k * 7, m, { ...o, long: 1 + 0.26 * g() }), h = lerp(h0, h1, g()); S.push({ k, r, O, H: hull(O, m > 30 ? 10 : 7), h, far: Math.max(...O.map(p => Math.hypot(...p))), seed: g(), blue: g() < 0.24 ? 0.55 + 0.45 * g() : 0.12 * g() }); } };
  add(6, 10.5, 14.5, 72, { rough: 1 }, 2.1, 2.75); add(9, 6.2, 9.6, 56, { rough: 1.05 }, 1.7, 2.6); add(9, 3.4, 5.6, 40, { rough: 1.15 }, 1.2, 2.2); add(8, 1.7, 2.9, 24, { rough: 1.3 }, 0.8, 1.5); add(8, 0.7, 1.35, 14, { rough: 1.5 }, 0.45, 0.9);
  return S;
})();
const KIND = [[0, 6], [6, 15], [15, 24], [24, 32], [32, 40]];

export const X0 = -12, W = 124, Y0 = -64;
export const SHORE = { d: null, h: 0 };
export function shoreFrom(im) {
  if (SHORE.im === im) return SHORE; const c = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0); const D = q.getImageData(0, 0, im.width, im.height).data;
  SHORE.d = new Float32Array(im.width * im.height); for (let i = 0; i < SHORE.d.length; i++) SHORE.d[i] = (D[i * 4 + 1] - 128) / 12.7; SHORE.h = im.height; SHORE.im = im; return SHORE;
}
export function shore(x, y) {
  const d = SHORE.d; if (!d) return -10; const u = clamp(x - X0 - 0.5, 0, W - 1.001), v = clamp(y - Y0 - 0.5, 0, SHORE.h - 1.001), i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * W + i; return (d[k] * (1 - f) + d[k + 1] * f) * (1 - g) + (d[k + W] * (1 - f) + d[k + W + 1] * f) * g;
}

const BAND = RIVERS.map(r => (r.u ? [Math.min(...r.u) - 3, Math.max(...r.d) + 3] : [r.y0 - 30, r.y1 + 30]));
const riverAt = y => { for (let k = 0; k < BAND.length; k++) if (y > BAND[k][0] && y < BAND[k][1]) return RIVERS[k]; return null; };
const LEE = 46;
export function flow(x, y, o = [0, 0]) {
  o[0] = o[1] = 0; const r = riverAt(y); if (!r) return o; const d = shore(x, y); if (d <= 0) return o;
  let vx, vy; if (r.u) { vx = r.v; vy = 0; if (HOLE && r.to != null) { const a = HOLE.x - 22 - x, b = HOLE.y - y, l = Math.hypot(a, b) || 1, n = ss((x - 34) / 34) * ss((60 - l) / 40 + 0.4); vx = r.v * lerp(1, a / l + 0.35, n); vy = r.v * 1.1 * n * b / l; } }
  else { const c = clamp(y, r.y0, r.y1), m = (middle(r, c + 5) - middle(r, c - 5)) / 10, l = Math.hypot(1, m); vx = r.v * 1.12 * m / l; vy = r.v * 1.12 / l; if (y < r.y0 + 20) { const t = ss((r.y0 + 20 - y) / 30); vx = lerp(vx, r.v, t); vy = lerp(vy, r.v * 0.35, t); } if (y > r.y1 - 20) { const t = ss((y - r.y1 + 20) / 30); vx = lerp(vx, r.v, t); vy = lerp(vy, r.v * 0.3, t); } }
  if (r.u) for (const [a, b, w, h] of ISLES) { const e = (x - a) * Math.sign(r.v) - w * 0.6, q = Math.abs(y - b) / h; if (e > 0 && e < LEE && q < 1.5) vx *= 1 - 0.9 * (1 - ss(e / LEE)) * (1 - ss((q - 0.6) / 0.9)); }
  if (d < 9.5) { const gx = shore(x + 1, y) - shore(x - 1, y), gy = shore(x, y + 1) - shore(x, y - 1), l = Math.hypot(gx, gy) || 1, n = (vx * gx + vy * gy) / l, k = n * (1 - d / 9.5) * (n < 0 ? 1 : 1.25); vx -= k * gx / l; vy -= k * gy / l; const s = 0.34 + 0.66 * ss(d / 5); vx *= s; vy *= s; }
  o[0] = vx; o[1] = vy; return o;
}

export const SPAN = 150, LEFT = -25;
const MIX = [0.30, 0.27, 0.17, 0.14, 0.07], MIXW = [0.04, 0.38, 0.26, 0.16, 0.07];
export function openRiver(k) {
  const r = RIVERS[k], g = dice(71 + k), wind = !r.u, y0 = wind ? r.y0 - 26 : Math.min(...r.u), y1 = wind ? r.y1 + 26 : Math.max(...r.d), B = []; let area = 0;
  const at = (x, y) => shore(clamp(x, X0 + 1, X0 + W - 1), y), xs = wind ? [X0 - 10, X0 + W + 10] : [LEFT, LEFT + SPAN]; for (let y = y0; y < y1; y += 3) for (let x = xs[0]; x < xs[1]; x += 3) if (at(x, y) > 0) area += 9;
  const C = new Map(), near = (x, y, q, sp) => { for (let i = Math.floor((x - 24) / 24); i <= Math.floor((x + 24) / 24); i++) for (let j = Math.floor((y - 24) / 24); j <= Math.floor((y + 24) / 24); j++) for (const b of C.get(i * 4099 + j) || []) if (Math.hypot(b.x - x, b.y - y) < (b.s.r + sp.r) * q) return true; return false; };
  const put = (s, x, y, c, hold = 0) => { const b = { s, x, y, a: g() * 6.28319, vx: 0, vy: 0, w: 0, m: hold || s.O.area, i: hold || s.O.area * s.r * s.r * 0.45, hold: !!hold, z: 0, vz: 0, tx: 0, ty: 0, wx: 0, wy: 0, c, p: g() * 6.28 }; B.push(b); const n = Math.floor(x / 24) * 4099 + Math.floor(y / 24); if (!C.has(n)) C.set(n, []); C.get(n).push(b); };
  if (wind) for (let n = 0; n < 900; n++) { const c = n < 420 ? 1 : n < 700 ? 2 : 3, s = SHAPES[KIND[c][0] + Math.floor(g() * (KIND[c][1] - KIND[c][0]))], x = lerp(26, 64, g()), y = lerp(r.y0 - 10, r.y0 + 44, g()), d = at(x, y); if (s.r > 6.6 || d < 0.62 * s.r || d + 0.8 * s.r > 10 || near(x, y, c > 2 ? 0.80 : 0.86, s)) continue; put(s, x, y, c, 1e9); }
  for (const [a, b, w, h] of ISLES) if (b > y0 && b < y1) for (let n = 0; n < 500; n++) { const c = n < 160 ? 1 : n < 330 ? 2 : 3, s = SHAPES[KIND[c][0] + Math.floor(g() * (KIND[c][1] - KIND[c][0]))], u = g(), q = 2 * g() - 1, x = wind ? a + 1.15 * w * q : a + Math.sign(r.v) * (w + 13 * u), y = wind ? b + h + 11 * u - 3 : b + 1.1 * h * q; if (s.r > 6 || at(x, y) < 0.7 * s.r || near(x, y, c > 2 ? 0.80 : 0.86, s)) continue; put(s, x, y, c, 1e9); }
  for (const [c, share] of (wind ? MIXW : MIX).entries()) for (let to = share * area * (r.to != null ? 0.8 : 1), miss = 0; to > 0 && miss < 60;) {
    const s = SHAPES[KIND[c][0] + Math.floor(g() * (KIND[c][1] - KIND[c][0]))]; let x = 0, y = 0, ok = false; if (wind && c === 0 && s.r > 11.5) { miss++; continue; }
    for (let q = 0; q < 50 && !ok; q++) { x = lerp(xs[0], xs[1], g()); y = lerp(y0, y1, g()); ok = !(r.to != null && x > 66) && at(x, y) > s.r * (0.8 - 0.006 * q) && !near(x, y, (c > 2 ? 0.80 : 0.90) - 0.003 * q, s); }
    if (!ok) { miss++; continue; } to -= s.O.area; put(s, x, y, c);
  }
  B.sort((a, b) => b.s.r - a.s.r); const Q = { k, r, B, y0, y1, wind, t: 0, g, still: true, to: 0, area, fall: [], M: mapFlow(y0 - 24, y1 + 24), T: new Float32Array(32 * 80), T0: new Float32Array(32 * 80) };
  for (let j = 0; j < 80; j++) for (let i = 0; i < 32; i++) { let n = 0; for (const u of [2, 6]) for (const v of [2, 6]) if (at(LEFT + i * 8 + u, y0 + j * 8 + v) < 0) n++; Q.T0[j * 32 + i] = n * 13; }
  Q.to = 30; return Q;
}
export function ease(Q, some = 2) {
  while (Q.to > 0 && some-- > 0) { knock(Q, 1 / 60, Q.y0, Q.y1, []); Q.to--; if (!Q.to) { Q.still = false; for (const b of Q.B) { flow(clamp(b.x, X0 + 1, X0 + W - 1), b.y, F); b.vx = F[0]; b.vy = F[1]; b.w = 0; } } } return !Q.to;
}
export function inHole(x, y) { if (!HOLE || !HOLE.rim || Math.abs(y - HOLE.y) > 40 || Math.abs(x - HOLE.x) > 40) return -6; const R = HOLE.rim; let e = 1e9, c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const [a, b] = R[i], [u, v] = R[j], l = (u - a) ** 2 + (v - b) ** 2 || 1, t = clamp(((x - a) * (u - a) + (y - b) * (v - b)) / l, 0, 1); e = Math.min(e, Math.hypot(x - a - t * (u - a), y - b - t * (v - b))); if ((b > y) !== (v > y) && x < (u - a) * (y - b) / (v - b) + a) c = !c; } return clamp(c ? e : -e, -6, 6); }
const HOLE = G.hole || null, F = [0, 0], F1 = [0, 0], F2 = [0, 0], CELL = 2;
const mapFlow = (y0, y1) => { const w = W / CELL + 1, h = Math.ceil((y1 - y0) / CELL) + 2, d = new Float32Array(w * h * 2), o = [0, 0]; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { flow(clamp(X0 + i * CELL, X0 + 0.6, X0 + W - 0.6), y0 + j * CELL, o); d[(j * w + i) * 2] = o[0]; d[(j * w + i) * 2 + 1] = o[1]; } return { w, h, d, y0 }; };
const drift = (M, x, y, o) => { const u = clamp((x - X0) / CELL, 0, M.w - 1.001), v = clamp((y - M.y0) / CELL, 0, M.h - 1.001), i = u | 0, j = v | 0, f = u - i, g = v - j, a = (j * M.w + i) * 2, b = a + M.w * 2, d = M.d, p = (1 - f) * (1 - g), q = f * (1 - g), r = (1 - f) * g, t = f * g; o[0] = d[a] * p + d[a + 2] * q + d[b] * r + d[b + 2] * t; o[1] = d[a + 1] * p + d[a + 3] * q + d[b + 1] * r + d[b + 3] * t; return o; };
const corner = (b, p) => { const c = b.ca, s = b.sa; return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
function push(a, b, px, py, nx, ny, e, first) {
  const ax = px - a.x, ay = py - a.y, bx = b ? px - b.x : 0, by = b ? py - b.y : 0, ia = 1 / a.m, ja = 1 / a.i, ib = b && b.m ? 1 / b.m : 0, jb = b && b.i ? 1 / b.i : 0, bvx = b ? b.vx - (b.w || 0) * by : 0, bvy = b ? b.vy + (b.w || 0) * bx : 0;
  const vx = a.vx - a.w * ay - bvx, vy = a.vy + a.w * ax - bvy, vn = vx * nx + vy * ny, ra = ax * ny - ay * nx, rb = bx * ny - by * nx, K = ia + ib + ra * ra * ja + rb * rb * jb;
  const j = Math.max(0, (-1.08 * vn + Math.min(14, 5 * Math.max(0, e - 0.08))) / K); if (j <= 0) return 0;
  const tx = -ny, ty = nx, vt = vx * tx + vy * ty, ta = ax * ty - ay * tx, tb = bx * ty - by * tx, f = clamp(-vt / (ia + ib + ta * ta * ja + tb * tb * jb), -0.22 * j, 0.22 * j), ix = nx * j + tx * f, iy = ny * j + ty * f;
  a.vx += ix * ia; a.vy += iy * ia; a.w += (ax * iy - ay * ix) * ja; if (ib) { b.vx -= ix * ib; b.vy -= iy * ib; b.w -= (bx * iy - by * ix) * jb; }
  const q = clamp(e * 0.35, 0, 0.6) / (ia + ib); a.x += nx * q * ia; a.y += ny * q * ia; if (ib) { b.x -= nx * q * ib; b.y -= ny * q * ib; }
  if (first && vn < -3) { const h = Math.min(1, -vn / 26); a.vz -= 1.2 * h * Math.min(1, 8 / a.s.r); a.wx += 0.05 * h * ay / a.s.r; a.wy -= 0.05 * h * ax / a.s.r; if (ib && b.s) { b.vz -= 0.8 * h * Math.min(1, 8 / b.s.r); } return h; }
  return 0;
}
const V = b => { const H = b.s ? b.s.H : b.H, c = b.ca, s = b.sa, n = H.length, P = b.P || (b.P = new Float64Array(n * 2)); for (let i = 0; i < n; i++) { const h = H[i]; P[i * 2] = b.x + h[0] * c - h[1] * s; P[i * 2 + 1] = b.y + h[0] * s + h[1] * c; } return P; };
const OUT = [0, 0, 0, 0, 0];
function meet(a, b, dx) {
  const A = a.P, B = b.P, na = A.length, nb = B.length; let ux = b.x + dx - a.x, uy = b.y - a.y; const l0 = Math.hypot(ux, uy) || 1; ux /= l0; uy /= l0; let p0 = -1e9, q0 = 1e9;
  for (let i = 0; i < na; i += 2) { const d = A[i] * ux + A[i + 1] * uy; if (d > p0) p0 = d; } for (let i = 0; i < nb; i += 2) { const d = (B[i] + dx) * ux + B[i + 1] * uy; if (d < q0) q0 = d; } if (p0 < q0) return null;
  let best = 1e9, bx = 0, by = 0, px = 0, py = 0;
  for (let w = 0; w < 2; w++) {
    const P = w ? A : B, Q = w ? B : A, n = P.length, m = Q.length, off = w ? -dx : dx;
    for (let i = 0; i < n; i += 2) {
      const x = P[i] + off, y = P[i + 1], j = i + 2 < n ? i + 2 : 0; let nx = P[j + 1] - y, ny = P[i] - P[j]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; let e = 1e9, mx = 0, my = 0;
      for (let q = 0; q < m; q += 2) { const d = (Q[q] - x) * nx + (Q[q + 1] - y) * ny; if (d < e) { e = d; mx = Q[q]; my = Q[q + 1]; } }
      if (e > 0) return null; if (-e < best) { best = -e; bx = w ? -nx : nx; by = w ? -ny : ny; px = w ? mx + dx : mx; py = my; }
    }
  }
  OUT[0] = best; OUT[1] = bx; OUT[2] = by; OUT[3] = px; OUT[4] = py; return OUT;
}
const full = (Q, n, me) => (n < 0 || n >= Q.T.length || Q.T0[n] > 26 ? Q.T[me] : Q.T[n]);
const open = (T, n) => (n < 0 || n >= T.length ? 0 : Math.max(0, 1 - T[n] / 26));
function feed(Q, y1) {
  const { B, r, g } = Q, head = X0 - 2, spare = B.filter(b => !b.hold && (b.out || b.y > y1 + 60)).sort((a, b) => (b.out || 0) - (a.out || 0) || b.y - a.y);
  for (let i = 0, put = 0; i < Math.min(40, spare.length) && put < 4; i++) {
    const b = spare[i], x = head - b.s.r - 5 * g(), y = r.y0 + lerp(-26, 30, g()); if (shore(X0 + 1, y) < b.s.r * 0.55) continue;
    if (B.some(q => q !== b && !q.out && q.x < head + 34 && Math.hypot(q.x - x, q.y - y) < (q.s.r + b.s.r) * 0.9)) continue; b.x = x; b.y = y; b.vx = r.v; b.vy = b.w = 0; b.out = 0; put++;
  }
}
function over(Q, b) {
  const v = Math.hypot(b.vx, b.vy) || 1; if (b.x <= 92) Q.fall.push({ s: b.s, x: b.x, y: b.y, z: b.z, a: b.a, w: b.w, vx: b.vx, vy: b.vy, vz: 0, tx: b.tx, ty: b.ty, wx: 0, wy: 0, ux: b.vx / v, uy: b.vy / v });
  let y = b.y, best = -1; for (let i = 0; i < 9; i++) { const q = lerp(Q.y0 + 8, Q.y1 - 8, Q.g()), room = Math.min(shore(X0 + 1, q), ...Q.B.map(o => (o === b || o.x > 10 ? 99 : Math.hypot(o.x - LEFT - 2, o.y - q) - o.s.r))); if (room > best) { best = room; y = q; } }
  b.x = LEFT + 1 + 3 * Q.g(); b.y = y; b.vx = Q.r.v; b.vy = b.w = b.vz = b.wx = b.wy = 0;
}
const LET = 120;
export function tumble(Q, dt) {
  for (const f of Q.fall) {
    const lean = Math.min(2.6, 26 / f.s.r) * (f.z < -5 ? 0.6 : 1); f.vz -= LET * (f.z > -1.6 ? 0.45 : 1) * dt; f.z += f.vz * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= Math.exp(-0.5 * dt); f.vy *= Math.exp(-0.5 * dt); f.a += f.w * dt;
    f.wx -= lean * f.ux * dt * 2; f.wy -= lean * f.uy * dt * 2; f.tx = clamp(f.tx + f.wx * dt, -1.1, 1.1); f.ty = clamp(f.ty + f.wy * dt, -1.1, 1.1);
  }
  if (Q.fall.length) Q.fall = Q.fall.filter(f => f.z > -46);
}
export const HITS = [];
export function knock(Q, dt, y0, y1, by, pace = 1) {
  const { r, B, wind, M, T } = Q; HITS.length = 0; Q.t += dt; T.set(Q.T0); for (const b of B) { const n = clamp(Math.floor((b.y - Q.y0) / 8), 0, 79) * 32 + clamp(Math.floor((b.x - LEFT) / 8), 0, 31); const m = b.s.O.area; if (b.s.r < 8) T[n] += m; else for (const o of [-33, -31, 31, 33]) if (n + o >= 0 && n + o < T.length) T[n + o] += m / 4; }
   const D = 1 - Math.exp(-dt * (wind ? 4.5 : 2.8)), DW = 1 - Math.exp(-dt * 1.6);
  const L = []; for (const b of B) { b.on = !b.out && b.y > y0 - b.s.far && b.y < y1 + b.s.far; if (b.on) L.push(b); }
  for (const b of L) {
    b.ca = Math.cos(b.a); b.sa = Math.sin(b.a); if (b.hold) { b.vx = b.vy = b.w = 0; V(b); continue; } if (Q.still) { b.vx *= 0.8; b.vy *= 0.8; b.w *= 0.8; V(b); continue; }
    const o = b.s.r * 0.6; drift(M, b.x, b.y - o, F1); drift(M, b.x, b.y + o, F2); let ux = (F1[0] + F2[0]) / 2, uy = (F1[1] + F2[1]) / 2; const curl = (F1[0] - F2[0]) / (2 * o); drift(M, b.x - o, b.y, F1); drift(M, b.x + o, b.y, F2); ux = pace * (0.5 * ux + 0.25 * (F1[0] + F2[0])); uy = pace * (0.5 * uy + 0.25 * (F1[1] + F2[1]));
    if (b.c < 4) { ux += 0.05 * r.v * noise(b.x * 0.03 - Q.t * 0.4, b.y * 0.03, 5); uy += 0.05 * r.v * noise(b.x * 0.03 + 40 - Q.t * 0.4, b.y * 0.03, 6); }
    const i = clamp(Math.floor((b.x - LEFT) / 8), 1, 30), j = clamp(Math.floor((b.y - Q.y0) / 8), 1, 78), n = j * 32 + i; const sp = wind ? 0.34 : 0.14, cap = wind ? 22 : 9, gap = b.c > 1 ? 44 : 24; ux += clamp((full(Q, n - 1, n) - full(Q, n + 1, n)) * sp, -cap, cap) + gap * clamp(open(T, n + 1) - open(T, n - 1) + 0.6 * (open(T, n + 2) - open(T, n - 2)), -1, 1); uy += clamp((full(Q, n - 32, n) - full(Q, n + 32, n)) * sp, -cap, cap) + gap * clamp(open(T, n + 32) - open(T, n - 32) + 0.6 * (open(T, n + 64) - open(T, n - 64)), -1, 1);
    b.vx += (ux - b.vx) * D; b.vy += (uy - b.vy) * D; b.w += (0.42 * (curl + (F2[1] - F1[1]) / (2 * o)) - b.w) * DW; b.w = clamp(b.w, -2.2, 2.2); V(b);
  }
  for (const q of by) { q.ca = 1; q.sa = 0; q.w = 0; q.m = 0; V(q); }
  const C = new Map(), key = (i, j) => i * 4099 + j, wrap = !wind; for (let n = 0; n < L.length; n++) { const b = L[n]; b.n = n; const k = key(Math.floor((b.x - LEFT) / 16), Math.floor(b.y / 16)); let c = C.get(k); if (!c) C.set(k, c = []); c.push(b); }
  const NX = Math.ceil(SPAN / 16);
  const touch = (a, b, dx, first) => { const o = meet(a, b, dx); if (!o) return false; b.x += dx; const h = push(a, b, o[3], o[4], o[1], o[2], o[0], first); b.x -= dx; if (h > 0.25) HITS.push([o[3], o[4], h]); return true; }, close = [];
  for (let it = 0; it < 2; it++) {
    if (it) for (const [a, b, dx] of close) touch(a, b, dx, false);
    for (const a of L) {
      const i = Math.floor((a.x - LEFT) / 16), j = Math.floor(a.y / 16), m = a.s.r > 7 ? 2 : 1;
      if (!it) for (let u = -m; u <= m; u++) for (let v = -m; v <= m; v++) { const c = C.get(key(wrap ? mod(i + u, NX) : i + u, j + v)); if (!c) continue; for (const b of c) {
        if (b.n <= a.n || (b.c === 4 && a.c > 3)) continue; const dx = wrap ? SPAN * Math.round((a.x - b.x) / SPAN) : 0, x = b.x + dx - a.x, y = b.y - a.y, R = a.s.far + b.s.far; if (x * x + y * y > R * R) continue;
        if (b.c === 4 && a.c === 3) { const r = 0.94 * (a.s.r + b.s.r), d = Math.hypot(x, y) || 1; if (d < r) { const p = x / d, q = y / d, e = 0.5 * (r - d), v = Math.min(0, (b.vx - a.vx) * p + (b.vy - a.vy) * q); b.x += p * e; b.y += q * e; b.vx -= v * p; b.vy -= v * q; } continue; }
        if (touch(a, b, dx, true)) close.push([a, b, dx]);
      } }
      for (const q of by) { const R = a.s.far + q.far; if (Math.abs(q.x - a.x) > R || Math.abs(q.y - a.y) > R) continue; const o = meet(a, q, 0); if (o) push(a, q, o[3], o[4], o[1], o[2], o[0], !it); }
      if (shore(clamp(a.x, X0 + 1, X0 + W - 1), a.y) < a.s.far + 1) for (let q = 0; q < a.P.length; q += 2) { const x = a.P[q], y = a.P[q + 1]; if (x < X0 || x > X0 + W) { const d = shore(clamp(x, X0 + 1, X0 + W - 1), y); if (d < 0.2) push(a, null, x, y, 0, a.y > y ? 1 : -1, 0.2 - d, false); continue; } const d = shore(x, y) - 0.15; if (d > 0) continue; const gx = shore(x + 1, y) - shore(x - 1, y), gy = shore(x, y + 1) - shore(x, y - 1), l = Math.hypot(gx, gy) || 1; push(a, null, x, y, gx / l, gy / l, -d, !it); }
    }
  }
  for (const b of L) {
    if (b.hold) continue;
    b.vx = clamp(b.vx, -90, 90); b.vy = clamp(b.vy, -90, 90); b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt;
    if (!wind) { if (b.x < LEFT) b.x += SPAN; else if (b.x > LEFT + SPAN) { b.x -= SPAN; } if (r.to != null && !Q.still && b.x > 60 && (b.x > 92 || inHole(b.x, b.y) > 0)) over(Q, b); }
    else if (b.y > Q.y1 || b.x > X0 + W + 16) b.out = 1;
  }
  if (wind && !Q.still) feed(Q, y1);
}
export function rock(Q, dt, water, her) {
  for (const b of Q.B) {
    if (!b.on) continue; const s = b.s, k = 46 / Math.sqrt(s.r), kt = 60 / Math.sqrt(s.r), c = 1 - Math.exp(-dt * 3.2), e = s.r * 0.55, h = water ? water.at(b.x, b.y) : 0, hx = water && s.r < 9 ? (water.at(b.x + e, b.y) - water.at(b.x - e, b.y)) / (2 * e) : 0, hy = water && s.r < 9 ? (water.at(b.x, b.y + e) - water.at(b.x, b.y - e)) / (2 * e) : 0;
    let fz = 0, fx = 0, fy = 0; if (her && her.on) { const x = her.x - b.x, y = her.y - b.y; if (x * x + y * y < s.far * s.far && under(b, her.x, her.y)) { const q = Math.min(1.6, 60 / s.O.area) + 0.12; fz = -34 * q; fx = 34 * q * clamp(x / s.r, -1, 1) * 1.6 / s.r; fy = 34 * q * clamp(y / s.r, -1, 1) * 1.6 / s.r; b.her = 1; } } b.her = Math.max(0, (b.her || 0) - 3 * dt);
    const w = 0.10 * Math.sin(Q.t * 1.9 + b.p), most = clamp(0.26 - 0.022 * s.r, 0.04, 0.22);
    b.vz += (k * (0.8 * h + w - b.z) + fz) * dt; b.vz -= b.vz * c; b.z = clamp(b.z + b.vz * dt, -1.1, 0.8);
    b.wx += (kt * (0.8 * hx + 0.012 * Math.sin(Q.t * 1.3 + b.p * 2) - b.tx) - fx) * dt; b.wx -= b.wx * c; b.tx = clamp(b.tx + b.wx * dt, -most, most); b.wy += (kt * (0.8 * hy + 0.012 * Math.sin(Q.t * 1.1 + b.p * 3) - b.ty) - fy) * dt; b.wy -= b.wy * c; b.ty = clamp(b.ty + b.wy * dt, -most, most);
  }
}
export const under = (b, x, y) => { const P = b.P; if (!P) return false; for (let i = 0; i < P.length; i += 2) { const j = i + 2 < P.length ? i + 2 : 0; if ((P[j] - P[i]) * (y - P[i + 1]) - (P[j + 1] - P[i + 1]) * (x - P[i]) < 0) return false; } return true; };

export const ROWS = 256;
const DUST = Float32Array.from({ length: 1024 }, (_, i) => hash(i * 1.37));
export function openWater() {
  const n = W * ROWS, w = { h: new Float32Array(n), o: new Float32Array(n), v: new Float32Array(n), foam: new Float32Array(n), f2: new Float32Array(n), wet: new Uint8Array(n), lay: new Float32Array(n * 4), row: new Int32Array(ROWS).fill(-1e6), out: new Float32Array(n * 2), y0: 0, y1: 0, fresh: [] };
  const k = (i, y) => (y & (ROWS - 1)) * W + i, G2 = [0, 0];
  w.at = (x, y) => { const i = Math.round(x - X0 - 0.5), j = Math.floor(y); return i < 0 || i >= W || w.row[j & (ROWS - 1)] !== j ? 0 : w.h[k(i, j)]; };
  w.see = (top, bottom) => { w.y0 = Math.floor(top) - 6; w.y1 = Math.min(w.y0 + ROWS - 1, Math.ceil(bottom) + 6); w.fresh.length = 0;
    for (let y = w.y0; y <= w.y1; y++) { const j = y & (ROWS - 1); if (w.row[j] === y) continue; w.row[j] = y; w.fresh.push(j); for (let i = 0; i < W; i++) { const q = j * W + i, x = X0 + i + 0.5, d = shore(x, y + 0.5); w.h[q] = w.o[q] = w.v[q] = 0; w.wet[q] = d > -0.2 ? 1 : 0; flow(x, y + 0.5, G2); const s = Math.hypot(G2[0], G2[1]); w.foam[q] = s > 1 ? clamp(0.55 * ss((5 - d) / 5) * (0.5 + 0.5 * noise(i * 0.21, y * 0.21, 91)), 0, 1) : 0; w.lay[q * 4] = G2[0]; w.lay[q * 4 + 1] = G2[1]; w.lay[q * 4 + 2] = d; w.lay[q * 4 + 3] = inHole(x, y + 0.5); } } };
  w.poke = (x, y, r, a, foam = 0) => { const i0 = Math.max(0, Math.floor(x - X0 - r)), i1 = Math.min(W - 1, Math.ceil(x - X0 + r)); for (let j = Math.floor(y - r); j <= y + r; j++) { if (w.row[j & (ROWS - 1)] !== j) continue; for (let i = i0; i <= i1; i++) { const d = Math.hypot(X0 + i + 0.5 - x, j + 0.5 - y) / r; if (d >= 1) continue; const q = k(i, j), e = (1 - d * d) ** 2; if (!w.wet[q]) continue; w.h[q] += a * e; w.foam[q] = Math.min(1, w.foam[q] + foam * e); } } };
  w.go = dt => {
    const { h, v, wet, foam, f2, lay, row } = w, c = 15 * 15 * dt, damp = Math.exp(-dt * 0.9), y0 = Math.max(w.y0 + 1, 0 + w.y0 + 1), fade = Math.exp(-dt * 0.55), tick = Math.floor((w.t || 0) * 3) * 17;
    for (let y = y0; y < w.y1; y++) { const a = k(0, y), u = k(0, y - 1), d = k(0, y + 1); for (let i = 1; i < W - 1; i++) { const q = a + i; if (!wet[q]) continue; const m = h[q], s = (wet[q - 1] ? h[q - 1] : m) + (wet[q + 1] ? h[q + 1] : m) + (wet[u + i] ? h[u + i] : m) + (wet[d + i] ? h[d + i] : m) - 4 * m; v[q] = (v[q] + c * s) * damp; } }
    for (let y = y0; y < w.y1; y++) { const a = k(0, y); for (let i = 1; i < W - 1; i++) { const q = a + i; if (wet[q]) h[q] = clamp((h[q] + v[q] * dt) * (1 - 0.35 * dt), -2, 2); } }
    for (let y = y0; y < w.y1; y++) { const a = k(0, y); for (let i = 0; i < W; i++) { const q = a + i; if (!wet[q]) continue; const vx = lay[q * 4], vy = lay[q * 4 + 1]; if (vx === 0 && vy === 0) { f2[q] = foam[q] * fade * fade; continue; }
      const x = clamp(i - vx * dt, 0, W - 1.001), yy = y - vy * dt, j = Math.floor(yy), g = yy - j, ii = x | 0, f = x - ii; if (row[j & (ROWS - 1)] !== j || row[(j + 1) & (ROWS - 1)] !== j + 1) { f2[q] = foam[q]; continue; } const A = k(ii, j), B = k(ii, j + 1), d = lay[q * 4 + 2], s = Math.hypot(vx, vy), lip = lay[q * 4 + 3] > -5.5 ? 1 : 0; f2[q] = clamp(((foam[A] * (1 - f) + foam[A + 1] * f) * (1 - g) + (foam[B] * (1 - f) + foam[B + 1] * f) * g) * fade * (1 - 4 * dt * lip) + (1 - lip) * dt * s * 0.028 * ss((2.6 - d) / 2.4) * (0.4 + 1.2 * DUST[((i >> 2) * 7 + (y >> 2) * 131 + tick) & 1023]), 0, 1); } }
    w.foam = f2; w.f2 = foam; w.t = (w.t || 0) + dt;
  };
  w.pack = () => { const { h, foam, out } = w; for (let i = 0; i < n; i++) { out[i * 2] = h[i]; out[i * 2 + 1] = foam[i]; } return out; };
  return w;
}
