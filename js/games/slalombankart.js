import { GREAT, bankFoot, bankHigh, bankLong, bankShape, bankTall } from './slalombank.js';
import { job, need, pending } from './slalomwork.js';
import { keep } from './slalompalette.js';

const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const blind = () => typeof OffscreenCanvas !== 'function' && typeof document === 'undefined';
const canvas = (w, h) => (typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));

export const BANK_ART = { sun: [-0.52, -0.62, 0.86], far: 1.9, groom: 0.15, dye: 1 };
export const setBankArt = o => Object.assign(BANK_ART, o);
const TILE = 48, IN = 9;
const SNOW = [236, 243, 251], WARM = [255, 248, 229], COOL = [168, 193, 226], SHADE = [122, 154, 201], GLOW = [198, 216, 240];

const N = 256; let LUMP = null;
function lumps() {
  if (LUMP) return LUMP;
  const f = new Float32Array(N * N), at = (i, j, m, s) => hash((((i % m) + m) % m) * 17.3 + (((j % m) + m) % m) * 5.71 + s);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    let v = 0;
    for (const [m, a, s] of [[8, 0.6, 3], [20, 0.28, 11], [64, 0.12, 37]]) {
      const X = i / N * m, Y = j / N * m, x = Math.floor(X), y = Math.floor(Y), p = ss(X - x), q = ss(Y - y);
      v += a * mix(mix(at(x, y, m, s), at(x + 1, y, m, s), p), mix(at(x, y + 1, m, s), at(x + 1, y + 1, m, s), p), q);
    }
    f[j * N + i] = v - 0.5;
  }
  return (LUMP = f);
}
const lump = (f, x, y) => f[((Math.floor(y) & (N - 1)) * N) + (Math.floor(x) & (N - 1))];

function span(b, a, c) {
  let lo = 1e9, hi = -1e9; const out = b.wide + (b.flat ?? 11) + (b.back ?? 17);
  for (let y = a; y <= c + b.tall * GREAT.tilt + 2; y += 3) { const f = bankFoot(b, y); lo = Math.min(lo, f - (b.side > 0 ? IN : out)); hi = Math.max(hi, f + (b.side > 0 ? out : IN)); }
  return [Math.max(-34, lo), Math.min(134, hi)];
}
function* paint(b, a, k, out) {
  const f = lumps(), c0 = Math.min(a + TILE, b.y1), [x0, x1] = span(b, a, c0), W = Math.max(2, Math.ceil((x1 - x0) * k)), H = Math.max(2, Math.round((c0 - a) * k)), c = canvas(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
  const [lx, ly, lz] = BANK_ART.sun, flat = Math.hypot(lx, ly), sx = lx / flat, sy = ly / flat, rise = lz / flat / BANK_ART.far, T = GREAT.tilt, sd = b.side, G = BANK_ART.groom;
  const step = 0.25, y00 = a - 1, M = Math.ceil((c0 - a + b.tall * T + 4) / step) + 2, F = new Float32Array(M), D = new Float32Array(M), K = new Float32Array(M);
  for (let i = 0; i < M; i++) { const y = y00 + i * step; F[i] = bankFoot(b, y); D[i] = (bankFoot(b, y + 0.6) - bankFoot(b, y - 0.6)) / 1.2; K[i] = bankTall(b, y); }
  const across = b.wide + (b.flat ?? 11) + (b.back ?? 17), Q = 600, P = new Float32Array(Q + 2), R = new Float32Array(Q + 2);
  for (let i = 0; i <= Q + 1; i++) P[i] = bankShape(b, i / Q * across / b.wide);
  for (let i = 0; i <= Q; i++) R[i] = (P[i + 1] - P[i]) * Q / across;
  const steep = GREAT.steep, sin = Math.sin(steep), round = b.wide / sin;
  for (let j = 0; j < H; j++) {
    const Y = a + (j + 0.5) / k;
    let h = 0;
    for (let i = 0; i < W; i++) {
      const x = x0 + (i + 0.5) / k;
      let y = Y + T * h, m = 0, w = 0, n = 0;
      for (let r = 0; r < 9; r++) {
        m = clamp(((y - y00) / step) | 0, 0, M - 1); w = (x - F[m]) * sd; n = w <= 0 ? 0 : Math.min(Q, (w / across * Q) | 0);
        const h1 = w <= 0 ? 0 : b.tall * K[m] * P[n], y1 = Y + T * h1, e = y1 - y; h = h1; y = r < 3 ? y1 : y + e * 0.6;
        if (e < 0.03 && e > -0.03) break;
      }
      const q = K[m]; if (q <= 0.004) continue;
      const o = (j * W + i) * 4, u = w / b.wide, dw = w <= 0 ? 0 : b.tall * q * R[n], tilt = D[m], fine = lump(f, x * 9 + 40, y * 9), swell = lump(f, x * 2.2, y * 2.2);
      if (w <= 0) {
        const s = Math.exp(w / 3.4) * 0.34 * q; d[o] = COOL[0]; d[o + 1] = COOL[1]; d[o + 2] = COOL[2]; d[o + 3] = 255 * s; continue;
      }
      const on = u < 1, arc = on ? round * Math.asin(u * sin) : round * steep + w - b.wide;
      const comb = Math.sin(arc * 6.28318 / 1.12 + swell * 1.2) * ss(u * 6), pass = Math.sin(arc * 6.28318 / 5.6 + 0.9 + swell * 2.2), ridge = pass > 0.86 ? (pass - 0.86) * 7 : 0;
      const cut = on ? comb * G + ridge * 0.3 * Math.cos(arc * 6.28318 / 5.6 + 0.9) * 2 : 0;
      const slope = dw + cut + swell * 0.22 + fine * 0.1, hx = sd * slope, hy = -sd * tilt * slope + (m + 1 < M ? (K[m + 1] - q) / step : 0) * b.tall * P[n] + swell * 0.14;
      const lit = (-hx * lx - hy * ly + lz) / Math.sqrt(hx * hx + hy * hy + 1) / lz;
      if (!on) {
        const v = lit - 1, cap = w - b.wide, z = v > 0 ? Math.min(0.6, v * 1.7) : Math.min(0.68, -v * 1.1), deep = ss((0.85 - lit) / 0.7);
        for (let t = 0; t < 3; t++) d[o + t] = v > 0 ? WARM[t] : mix(COOL[t], SHADE[t], deep * 0.8);
        d[o + 3] = 255 * z * q * (1 - ss((w - across + 6) / 6)) * (cap < 1 ? 0.6 + 0.4 * cap : 1); continue;
      }
      const len = Math.sqrt(1 + tilt * tilt), face = (sx * sd - sy * sd * tilt) / len;
      let shade = 0;
      if (face > 0.02) { const deep = b.tall * q * (1 - P[n]), gap = (b.wide - w) / len / face, wob = swell * 1.6; shade = ss((deep - (gap + wob) * rise) / (0.35 + 0.16 * deep) + 0.5) * Math.min(1, deep / 0.9) * ss(face * 5); }
      shade = Math.max(shade, ss((0.5 - lit) / 0.5));
      const v = lit - 1 - 0.2 * (1 - ss(u / 0.55)) + cut * 0.35, C = v > 0 ? WARM : COOL, z = v > 0 ? Math.min(1, v * 3.4) : Math.min(1, -v * 1.5) ** 0.85;
      const back = clamp(0.95 - u * 0.95 + cut * 0.9 + swell * 0.3 + fine * 0.14, 0, 1), spark = shade < 0.3 && hash(i * 1.37 + j * 7.77 + a) > 0.9994;
      for (let t = 0; t < 3; t++) d[o + t] = spark ? 255 : clamp(mix(mix(SNOW[t], C[t], z), mix(SHADE[t], GLOW[t], back), shade), 0, 255);
      d[o + 3] = 255 * Math.min(1, q * 5) * Math.min(1, u * 9);
    }
    if (j % 12 === 11) yield;
  }
  g.putImageData(im, 0, 0);
  yield;
  marks(g, b, a, c0, k, x0);
  out.c = c; out.x0 = x0; out.x1 = x1; out.a = a; out.b = c0;
}
function marks(g, b, a, c0, k, x0) {
  const sd = b.side, at = (y, u) => [(bankFoot(b, y) + sd * b.wide * u - x0) * k, (y - b.tall * bankTall(b, y) * bankShape(b, u) * GREAT.tilt - a) * k];
  const line = (u, w, c, part = 1, y0 = a - 3, y1 = c0 + b.tall + 3) => {
    g.lineWidth = w * k; g.lineCap = 'butt'; g.lineJoin = 'round';
    for (let y = Math.max(b.y0 + 1, y0); y < Math.min(b.y1 - 1, y1); y += 6) {
      const v = bankTall(b, y + 3); if (v < 0.03) continue;
      g.strokeStyle = `rgba(${c},${(part * Math.min(1, v * 1.5)).toFixed(3)})`; g.beginPath();
      for (let z = y; z <= y + 6.01; z += 1.5) { const p = at(z, typeof u === 'function' ? u(z) : u + (0.1 * Math.sin(z * 0.23 + b.n) + 0.06 * Math.sin(z * 0.61)) / b.wide); z === y ? g.moveTo(...p) : g.lineTo(...p); }
      g.stroke();
    }
  };
  const L = bankLong(b);
  for (let i = 0; i < 6; i++) {
    const top = 0.4 + 0.42 * hash(i * 3.7 + b.n), early = 0.08 + 0.1 * hash(i * 5.1 + b.n), way = z => { const t = (z - b.y0) / L; return top * ss((t - early) / 0.3) * ss((1.02 - t) / 0.3) + 0.03 * Math.sin(z * 0.05 + i); };
    for (const o of [-0.42, 0.42]) line(z => way(z) + o / b.wide, 0.3, '70,104,162', 0.15);
  }
  line(1 - 0.9 / b.wide, 1.3, sd < 0 ? '78,116,178' : '140,170,212', sd < 0 ? 0.5 : 0.42);
  if (BANK_ART.dye) keep(line, null, [1 - 0.75 / b.wide, 0.44, '44,104,200', 0.72 * BANK_ART.dye]);
  line(1 + 0.35 / b.wide, 1.25, '255,255,255', 1);
  line(1 + 1.25 / b.wide, 0.6, sd < 0 ? '255,250,236' : '182,205,235', 0.6);
}

const made = new Map();
const PX = (u, dpr) => Math.min(8, Math.round(u * dpr * 2) / 2);
const keyOf = (b, i, k) => ['bank', i, k, b.side, b.y0, b.y1, b.x0, b.x1, b.out, b.wide, b.tall, b.bow, JSON.stringify(BANK_ART)].join('|');
function tile(b, i, k) {
  const id = keyOf(b, i, k);
  if (!made.has(id)) { need(id); if (!made.has(id)) { const o = {}; for (const _ of paint(b, b.y0 + i * TILE, k, o)); made.set(id, o); } }
  return made.get(id);
}
export function warmBanks(S, u, dpr, bottom, top = bottom - 260) {
  if (blind()) return;
  const k = PX(u, dpr);
  for (const [id, o] of made) if (o.b < top - 60 && made.size > 14) made.delete(id);
  for (const b of S.banks) {
    if (b.y1 < top || b.y0 > bottom + 420) continue;
    for (let i = 0; b.y0 + i * TILE < b.y1; i++) { const y = b.y0 + i * TILE, id = keyOf(b, i, k); if (y + TILE > top && !made.has(id) && !pending(id)) job(id, function* () { const o = {}; yield* paint(b, y, k, o); made.set(id, o); }, y); }
  }
}
export function drawBanks(g, u, S, sx, sy, top, bottom, dpr) {
  if (blind()) return;
  const k = PX(u, dpr), D = g.getTransform(), snap = y => (Math.round(sy(y) * D.d + D.f) - D.f) / D.d;
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  for (const b of S.banks) {
    if (b.y1 < top || b.y0 > bottom) continue;
    for (let i = 0; b.y0 + i * TILE < b.y1; i++) {
      const y = b.y0 + i * TILE; if (y > bottom + 1 || y + TILE < top - 1) continue;
      const t = tile(b, i, k); if (t && t.c) g.drawImage(t.c, sx(t.x0), snap(t.a), (t.x1 - t.x0) * u, snap(t.b) - snap(t.a));
    }
  }
  g.restore();
}

const strokes = S => {
  if (S.dyed) return S.dyed;
  const list = [], G = S.gates;
  for (const [a, b] of S.dye) for (let i = a - 1; i < b; i++) {
    const q = G[i], p = G[i - 1] || q, n = G[i + 1] || q, sd = Math.sign(q.x - ((p.x + n.x) / 2)) || 1, up = Math.min(58, (q.y - p.y) * 0.5), dn = Math.min(58, (n.y - q.y) * 0.5 || 50), P = new Path2D(), N = 36, pts = [];
    for (let j = 0; j <= N; j++) {
      const t = j / N * 2 - 1, y = q.y + 5 + (t < 0 ? t * up : t * dn), o = t < 0 ? p : n, f = Math.abs(t) * 0.5, x = q.x + (o.x - q.x) * ss(f) + sd * (q.w / 2 + 3.2), w = 0.62 * (1 - t * t) ** 0.7 * (1 + 0.16 * Math.sin(j * 1.9 + i));
      pts.push([x, y, w]);
    }
    pts.forEach(([x, y, w], j) => (j ? P.lineTo(x - w, y) : P.moveTo(x - w, y))); pts.reverse().forEach(([x, y, w]) => P.lineTo(x + w, y)); P.closePath();
    list.push({ y0: q.y - up, y1: q.y + dn + 5, P });
  }
  Object.defineProperty(S, 'dyed', { value: list, enumerable: false, configurable: true });
  return list;
};
export function drawDye(g, u, S, sx, sy, top, bottom) {
  if (typeof Path2D !== 'function') return;
  g.save(); g.translate(sx(0), sy(0)); g.scale(u, u); g.lineJoin = 'round';
  g.fillStyle = 'rgba(48,112,206,.5)'; g.strokeStyle = 'rgba(72,136,222,.14)'; g.lineWidth = 1.3;
  for (const q of strokes(S)) if (q.y1 > top && q.y0 < bottom) { g.stroke(q.P); g.fill(q.P); }
  g.restore();
}
