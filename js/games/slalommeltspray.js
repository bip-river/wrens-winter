import { keep } from './slalompalette.js';
import { lightAt } from './slalommeltsea.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
export const WALL = 2.7;
const N = 72, KINDS = 6, STAGES = 5, BAND = 350;

let SHAPE = null; const LIT = new Map();
function noise() {
  const G = new Float32Array(64 * 64); let s = 77; for (let i = 0; i < G.length; i++) { s = (s * 16807) % 2147483647; G[i] = s / 2147483647; }
  const one = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), at = (p, q) => G[(p & 63) + 64 * (q & 63)]; return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), v); };
  return one;
}
function shapes() {
  if (SHAPE) return SHAPE; const f = noise(), W = N * STAGES, H = N * KINDS, A = new Uint8Array(W * H), L = new Uint8Array(W * H), D = new Float32Array(N * N), B = new Float32Array(N * N);
  for (let k = 0; k < KINDS; k++) {
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i + 0.5) / N * 2 - 1, y = (j + 0.5) / N * 2 - 1, ox = k * 11.3, wx = f(x * 1.5 + ox, y * 1.5 + 5) - 0.5, wy = f(x * 1.5 + ox + 9, y * 1.5 + 21) - 0.5, X = x * 1.5 + wx * 1.3 + ox, Y = y * 2.5 + wy * 1.9;
      const r = Math.hypot(x + wx * 0.7, y + wy * 0.7), low = f(X, Y), n = 0.46 * low + 0.26 * f(X * 2.2 + 3, Y * 2.2) + 0.17 * f(X * 4.9, Y * 4.9 + 7) + 0.11 * f(X * 10.3 + 5, Y * 10.3), edge = Math.max(0, 1 - r * r * 1.15) * Math.min(1, (1 - Math.max(Math.abs(x), Math.abs(y))) * 9);
      D[j * N + i] = n * edge; B[j * N + i] = (0.65 * low + 0.35 * f(X * 2.2 + 3, Y * 2.2)) * Math.sqrt(edge);
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const d = D[j * N + i], at = (p, q) => B[clamp(q, 0, N - 1) * N + clamp(p, 0, N - 1)], gx = at(i + 3, j) - at(i - 3, j), gy = at(i, j + 3) - at(i, j - 3), lit = clamp(0.80 + 0.62 * (gx * 0.75 + gy * 0.65), 0.2, 1);
      for (let s = 0; s < STAGES; s++) { const th = 0.13 + 0.070 * s, e = clamp((d - th) / 0.13, 0, 1), o = (k * N + j) * W + s * N + i; A[o] = 255 * e ** 0.8; L[o] = 255 * lit * (0.80 + 0.20 * Math.sqrt(e)); }
    }
  }
  return (SHAPE = { A, L, W, H });
}
const film = c => 255 * clamp(c * (1 + 0.12 * c) / (1 + 0.42 * c), 0, 1) ** (1 / 2.2);
const hues = y => { const [c, d] = lightAt(y), h = (a, k, m) => a.map((v, i) => film(v * (k * c[i] + m * d[i]))); return { sun: h([0.64, 0.91, 1], 0.72, 0.96), shade: h([0.08, 0.46, 0.82], 0.22, 0.86) }; };
function lumps(y, own) {
  if (typeof document === 'undefined') return null; const k = own ? own.key : Math.round(y / BAND); if (LIT.has(k)) return LIT.get(k);
  const { A, L, W, H } = shapes(), c = Object.assign(document.createElement('canvas'), { width: W, height: H }), { sun, shade } = own || hues(k * BAND);
  keep(() => { const g = c.getContext('2d'), im = g.createImageData(W, H), P = im.data; for (let i = 0; i < A.length; i++) { const l = L[i] / 255; for (let j = 0; j < 3; j++) P[4 * i + j] = shade[j] + (sun[j] - shade[j]) * l; P[4 * i + 3] = A[i]; } g.putImageData(im, 0, 0); }, null, []);
  if (LIT.size > 3) LIT.delete(LIT.keys().next().value); LIT.set(k, c); return c;
}
export function splash(R, a, b, c, vx) {
  const big = clamp(c / 70, 0.5, 1.2);
  bits(R, Math.round(46 * big), (h1, h2, j) => { const q = 6.283 * (j + h1) / 23, v = (4 + 9 * h2) * big; return { behind: Math.sin(q) < -0.1, lump: 1.5, x: a + 1.6 * Math.cos(q), y: b + 0.7 + 1.1 * Math.sin(q), z: 0.1 - WALL, vx: Math.cos(q) * v + vx, vy: Math.sin(q) * v * 0.8 + c * (0.20 + 0.34 * h2), vz: (6 + 13 * h1) * big, g: 40, r: 0.7 + 0.6 * h2, life: 0.35 + 0.35 * h1, a: 0.96 }; }, 0.09);
  bits(R, Math.round(110 * big), (h1, h2) => { const q = 6.283 * h1, v = (5 + 18 * h2) * big, up = Math.random(); return { behind: Math.sin(q) < -0.1, lump: 1.1, x: a + 1.7 * Math.cos(q), y: b + 0.6 + 1.2 * Math.sin(q), z: 0.1 - WALL, vx: Math.cos(q) * v + vx, vy: Math.sin(q) * v * 0.8 + c * (0.16 + 0.44 * h2), vz: (8 + 20 * up) * big, g: 40, r: 0.26 + 0.42 * Math.random() ** 2, life: 0.5 + 0.7 * up, a: 0.95 }; }, 0.13);
  bits(R, Math.round(300 * big), (h1, h2) => { const q = 6.283 * h1, v = (6 + 24 * h2) * big; return { behind: Math.sin(q) < -0.1, x: a + 1.8 * Math.cos(q), y: b + 0.6 + 1.2 * Math.sin(q), z: 0.2 - WALL, vx: Math.cos(q) * v + vx, vy: Math.sin(q) * v * 0.8 + c * (0.14 + 0.46 * Math.random()), vz: (6 + 24 * Math.random() * (0.4 + h2)) * big, g: 40, r: 0.05 + 0.13 * Math.random() ** 3, life: 1.5, a: 0.9 }; }, 0.16);
  bits(R, 9, (h1, h2) => ({ behind: h2 > 0.5, mist: 6 + 5 * h2, x: a + (h1 - 0.5) * 5, y: b + 2 * h2, z: 1 + 2 * h2 - WALL, vx: (h1 - 0.5) * 12 + vx, vy: c * 0.35 * h2, vz: 4 + 5 * h2, g: 9, r: 1.6 + 1.4 * h1, life: 0.9, a: 0.20 }));
}
export function burst(R, a, b) {
  const y = b + 0.6;
  bits(R, 90, (h1, h2) => { const q = 6.283 * h1; return { behind: false, lump: 1.8, x: a + 1.9 * Math.sqrt(h2) * Math.cos(q), y: y + 1.0 * Math.sqrt(h2) * Math.sin(q), z: 0, vx: Math.cos(q) * (2 + 6 * h2), vy: Math.sin(q) * (1 + 4 * h2), vz: 5 + 19 * Math.random(), g: 40, r: 0.9 + 0.7 * Math.random(), life: 0.4 + 0.35 * h2, a: 0.97 }; }, 0.16);
  bits(R, 120, (h1, h2) => { const q = 6.283 * h1; return { behind: Math.sin(q) < 0.1, lump: 1.2, x: a + 2.1 * Math.cos(q), y: y + 1.2 * Math.sin(q), z: 0, vx: Math.cos(q) * (5 + 13 * h2), vy: Math.sin(q) * (4 + 9 * h2), vz: 7 + 17 * Math.random(), g: 40, r: 0.3 + 0.5 * Math.random() ** 2, life: 0.5 + 0.5 * h2, a: 0.95 }; }, 0.2);
  bits(R, 260, (h1, h2) => { const q = 6.283 * h1; return { behind: Math.sin(q) < 0, x: a + 1.6 * Math.cos(q), y: y + 1.0 * Math.sin(q), z: 0.2, vx: Math.cos(q) * (3 + 19 * h2), vy: Math.sin(q) * (2 + 13 * h2), vz: 7 + 21 * Math.random(), g: 40, r: 0.05 + 0.13 * Math.random() ** 3, life: 1.4, a: 0.9 }; }, 0.22);
  bits(R, 14, (h1, h2) => ({ behind: h2 > 0.6, mist: 7 + 5 * h2, x: a + (h1 - 0.5) * 5, y: y + 2 * (h2 - 0.4), z: 1 + 3 * h2, vx: (h1 - 0.5) * 9, vy: 2 * h2, vz: 4 + 4 * h2, g: 8, r: 2 + 1.6 * h1, life: 1.0, a: 0.26 }));
}
export const makeReady = (y, own) => { lumps(y, own); };

export function bits(R, n, f, over = 0) { for (let j = 0; j < n; j++) R.bits.push({ at: R.d + over * Math.random(), n: (Math.random() * 64) | 0, ...f(Math.random(), Math.random(), j) }); }
export function drawBits(g, R, behind, sx, sy, u, top, bottom, mist, own) {
  if (!R.bits.length) return; const mid = (top + bottom) / 2, im = lumps(mid, own), { sun, shade } = own || hues(mid), rgb = a => `rgb(${a.map(Math.round).join()})`, white = rgb(sun), blue = rgb(shade.map((v, i) => lerp(v, sun[i], 0.45))); g.save(); g.lineCap = 'round';
  for (const kind of [2, 1, 0]) for (const q of R.bits) {
    if (!!q.behind !== behind || R.d < q.at || (q.mist ? 2 : q.lump ? 1 : 0) !== kind) continue;
    const e = R.d - q.at, p = e / q.life; if (p >= 1) continue; const floor = q.z < 0 ? -WALL : 0, z = q.z + q.vz * e - 0.5 * q.g * e * e, x = q.x + q.vx * e, y = q.y + q.vy * e; if (y < top - 6 || y - z > bottom + 6) continue;
    if (kind === 2) { if (!mist) continue; const r = (q.r + q.mist * p) * u; g.globalAlpha = q.a * (1 - p) ** 1.5 * Math.min(1, p * 8); g.drawImage(mist, sx(x) - r, sy(y - Math.max(floor, z)) - 0.72 * r, 2 * r, 1.44 * r); continue; }
    if (z < floor && e > 0.05) continue; const v = q.vz - q.g * e;
    if (kind === 1) {
      if (!im) continue; const s = clamp(p * STAGES, 0, STAGES - 1.001), i = Math.floor(s), r = q.r * (1 + q.lump * p) * u, way = Math.atan2(q.vy - v, q.vx), fast = clamp(Math.hypot(q.vx, q.vy - v) / 60, 0, 0.7);
      g.save(); g.translate(sx(x), sy(y - z)); g.rotate(way); g.scale(1 + fast, 1 - 0.35 * fast); g.rotate((q.n % 5 - 2) * 0.12); if (q.n & 1) g.scale(1, -1);
      for (const [w, a] of [[i, 1], [i + 1, s - i]]) { g.globalAlpha = q.a * (w === i ? 1 : a) * (w === i ? 1 - (s - i) * 0.6 : 1) * Math.min(1, 2.2 * (1 - p)); g.drawImage(im, w * N + 0.5, (q.n % KINDS) * N + 0.5, N - 1, N - 1, -r, -r, 2 * r, 2 * r); }
      g.restore(); continue;
    }
    const b = Math.min(e, 0.005); g.globalAlpha = q.a * Math.min(1, 4 * (1 - p)); g.strokeStyle = q.n % 3 ? white : blue; g.lineWidth = Math.max(0.5, q.r * u); g.beginPath(); g.moveTo(sx(x - q.vx * b), sy(y - q.vy * b - (z - v * b))); g.lineTo(sx(x) + 0.01, sy(y - z)); g.stroke();
  }
  g.restore();
}
