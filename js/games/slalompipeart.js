import { PIPE, pipeDip, pipeFloor, pipeHalf, pipeMid, pipeTall, pipeTop, pipeX } from './slalompipe.js';
import { softPuffs, softShade } from './slalomfloatart.js';
import { job, need } from './slalomwork.js';

const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const blind = () => typeof OffscreenCanvas !== 'function' && typeof document === 'undefined';
const canvas = (w, h) => (typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }));

export const PIPE_LOOK = { sun: [-0.52, -0.62, 0.86], far: 2.2, groom: 0.13, blue: 1 };
export const setPipeLook = o => Object.assign(PIPE_LOOK, o);
const TILE = 56, SIDE = 8;
const lump = (x, y, nx, ny, s) => {
  const X = x * nx, Y = y * ny, i = Math.floor(X), j = Math.floor(Y), u = ss(X - i), v = ss(Y - j), at = (a, b) => hash(a * 17.3 + (((b % ny) + ny) % ny) * 5.71 + s);
  return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), v);
};
const SNOW = [236, 243, 251], WARM = [255, 253, 246], COOL = [170, 194, 226], SHADE = [128, 158, 202], GLOW = [201, 218, 241];

function* paint(p, a, b, k, tall, out) {
  const W = Math.round((p.half + SIDE) * 2 * k), H = Math.round((b - a) * k), c = canvas(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
  const R = (p.half - p.floor) / Math.sin(PIPE.steep), low = Math.cos(PIPE.steep), [lx, ly, lz] = PIPE_LOOK.sun, G = PIPE_LOOK.groom;
  const far = p.soft ? 1.35 : PIPE_LOOK.far, [deepest, foot] = p.soft ? [[172, 194, 223], [216, 228, 244]] : [SHADE, GLOW];
  for (let i = 0; i < W; i++) {
    const x = (i + 0.5) / k - p.half - SIDE, s = x < 0 ? -1 : 1, r = Math.abs(x), wall = r > p.floor && r < p.half, bend = wall ? Math.asin((r - p.floor) / R) : 0;
    const deep = r < p.half ? R * (Math.cos(bend) - low) : 0, up = bend / PIPE.steep, away = r - p.half, round = r < p.floor ? r : p.floor + R * bend;
    for (let j = 0; j < H; j++) {
      const Y = a + (j + 0.5) / k; let y = Y, q = 1, dq = 0;
      if (tall) { for (let n = 0; n < 7; n++) y = Y - PIPE.tilt * deep * tall(y); q = tall(y); dq = (tall(y + 0.5) - tall(y - 0.5)); } else y = Y - PIPE.tilt * deep;
      const o = (j * W + i) * 4, v = y / TILE;
      if (away >= 0) {
        const e = away / SIDE, h = (1 - e) * (1 - e), nx = s * 0.34 * (1 - e) * ss(away / 0.8) * q + (lump(x / 9, v, 1, 8, 3) - 0.5) * 0.12 * h, m = ((nx * lx + lz) / Math.sqrt(nx * nx + 1) / lz - 1) * 1.6;
        const T = m > 0 ? WARM : COOL; d[o] = T[0]; d[o + 1] = T[1]; d[o + 2] = T[2]; d[o + 3] = 255 * clamp((m > 0 ? 0.5 + m * 2 : -m * 2.4) * h * 1.2, 0, 1) * Math.min(1, q * 3);
        continue;
      }
      const tan = Math.tan(bend), swell = lump(round * s / 13, v, 1, 5, 11) - 0.5, fine = lump(round * s / 3.4, v, 1, 19, 37) - 0.5;
      const marks = Math.sin((y + 0.5 * Math.sin(round * 0.4) + 0.35 * lump(round * s / 7, v, 1, 9, 71)) / TILE * 6.28318 * 40), comb = Math.sin(x * 6.28318 / 1.05) * ss((p.floor - r) / 2.5), pass = Math.sin((y + 0.9 * lump(round * s / 11, v, 1, 4, 23)) / TILE * 6.28318 * 7);
      const cut = (0.55 * marks + 0.75 * pass) * ss(up * 4);
      const nx = -s * tan * q + swell * 0.16 + fine * 0.08 + comb * G * 0.75, ny = dq * deep + cut * G * 1.25 + swell * 0.1 + fine * 0.08;
      const lit = (nx * lx + ny * ly + lz) / Math.sqrt(nx * nx + ny * ny + 1) / lz;
      const D = deep * q, wob = (lump(0.3, v, 1, 7, 91) - 0.5) * 2.6 + (lump(0.7, v, 1, 17, 57) - 0.5) * 1.1, reach = D * -lx / lz * far, gap = x + p.half + wob * Math.min(1, D / 8);
      const shade = Math.max(ss((reach - gap) / (0.7 + 0.16 * D) + 0.5) * Math.min(1, D / 1.2), s < 0 ? ss((0.55 - lit) / 0.5) : 0);
      const f = lit - 1, T = f > 0 ? WARM : COOL, w = f > 0 ? Math.min(1, f * 5.5) : Math.min(1, -f * 1.15) ** 0.85;
      const back = ss((x + p.half) / (p.half * 0.95)) * 0.85 + cut * 0.1 + comb * 0.05 + swell * 0.16 + fine * 0.07;
      const spark = hash(i * 1.37 + j * 7.77) > 0.9993 && shade < 0.3 ? 1 : 0;
      for (let n = 0; n < 3; n++) d[o + n] = spark ? 255 : clamp(mix(mix(SNOW[n], T[n], w), mix(deepest[n], foot[n], back), shade), 0, 255);
      d[o + 3] = 255 * Math.min(1, q * 6);
    }
    if (i % 40 === 39) yield;
  }
  g.putImageData(im, 0, 0);
  out.c = c;
}

const made = new Map();
const PX = (u, dpr) => Math.min(9, Math.round(u * dpr * 2) / 2);
const pad = p => PIPE.tilt * ((p.half - p.floor) / Math.sin(PIPE.steep)) * (1 - Math.cos(PIPE.steep));
function pieces(p, k) {
  const L = p.y1 - p.y0, E = PIPE.ends, low = pad(p), key = [k, p.half, p.floor, !!p.soft, JSON.stringify(PIPE_LOOK)].join('|');
  const foot = Math.floor((L - E) / TILE) * TILE;
  return [
    { id: 'mid|' + key, a: 0, b: TILE, tall: null },
    { id: 'top|' + key, a: 0, b: TILE, tall: y => ss(y / E) },
    { id: `foot|${(L - foot).toFixed(1)}|` + key, a: 0, b: L - foot + low, at: foot, tall: y => ss((L - foot - y) / E) },
  ];
}
function piece(p, q, k) {
  if (!made.has(q.id)) { need('pipe ' + q.id); if (!made.has(q.id)) { const o = {}; for (const _ of paint(p, q.a, q.b, k, q.tall, o)); made.set(q.id, o.c); } }
  return made.get(q.id);
}
export function warmPipe(S, u, dpr, bottom) {
  if (blind()) return;
  for (const p of S.pipes || []) {
    if (p.y1 < bottom - 80) continue;
    const k = PX(u, dpr);
    if (made.size > 12) made.clear();
    pieces(p, k).forEach((q, i) => { if (!made.has(q.id)) job('pipe ' + q.id, function* () { const o = {}; yield* paint(p, q.a, q.b, k, q.tall, o); made.set(q.id, o.c); }, p.y0 + i); });
  }
}

function* swings(p, seed) {
  const top = pipeTop(p), beat = p.beat || 110, off = (hash(seed) - 0.5) * 16, big = top * (1.06 + 0.3 * hash(seed + 3));
  for (let y = p.y0 + 3; y < p.y1 - 3; y += 1.6) {
    const w = (y - p.y0 - 78 + off) / beat * Math.PI, a = (p.first || 1) * Math.cos(w) * big * (1 + 0.04 * Math.sin(y * 0.05 + seed)) * ss((y - p.y0) / 62) * ss((p.y1 - y) / 50);
    yield Math.abs(a) > top - 0.2 ? null : { x: pipeX(p, a), y, up: Math.abs(a) / top };
  }
}
export function drawPipe(g, u, S, p, sx, sy, top, bottom, dpr) {
  if (blind()) return;
  if (p.y1 + pad(p) < top || p.y0 > bottom) return;
  const k = PX(u, dpr), [mid, up, down] = pieces(p, k), X = sx(p.x - p.half - SIDE), W = (p.half + SIDE) * 2 * u;
  const D = g.getTransform(), snap = y => (Math.round(sy(y) * D.d + D.f) - D.f) / D.d;
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  const put = (c, y0, y1) => { if (y1 > top - 1 && y0 < bottom + 1) g.drawImage(c, X, snap(y0), W, snap(y1) - snap(y0)); };
  put(piece(p, up, k), p.y0, p.y0 + TILE);
  for (let y = p.y0 + TILE; y < p.y0 + down.at - 0.1; y += TILE) if (y + TILE > top && y < bottom) put(piece(p, mid, k), y, y + TILE);
  put(piece(p, down, k), p.y0 + down.at, p.y0 + down.at + down.b);

  const a = Math.max(p.y0 + 2, top - 2), b = Math.min(p.y1 - 2, bottom + 2), dip = (x, y) => y + pipeDip(S, x, y);
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (!p.tracks) p.tracks = [5, 19, 31, 47].map(s => [...swings(p, s + p.y0)]);
  for (const T of p.tracks) for (const o of [-0.42, 0.42]) {
    g.strokeStyle = 'rgba(74,108,164,.17)'; g.lineWidth = 0.3 * u; g.beginPath(); let on = false;
    for (const q of T) { if (!q || q.y < a - 12 || q.y > b + 2) { on = false; continue; } const x = sx(q.x + o * (1 - 0.6 * q.up)), y = sy(dip(q.x, q.y)); if (on) g.lineTo(x, y); else g.moveTo(x, y); on = true; }
    g.stroke();
  }
  for (const s of [-1, 1]) {
    const x0 = p.x + s * p.half, line = (off, w, c, part = 1) => {
      g.lineWidth = w * u;
      for (let y = a; y < b; y += 6) {
        const v = pipeTall(p, y + 3); if (v < 0.03) continue;
        g.strokeStyle = `rgba(${c},${(part * Math.min(1, v * 1.4)).toFixed(3)})`; g.beginPath();
        for (let z = y; z <= Math.min(b, y + 6.01); z += 2) g.lineTo(sx(x0 - s * off + 0.12 * Math.sin(z * 0.23 + s) + 0.08 * Math.sin(z * 0.61)), sy(z));
        g.stroke();
      }
    };
    g.lineCap = 'butt';
    line(0.75, 1.1, s < 0 ? '84,122,180' : '150,178,214', s < 0 ? 0.55 : 0.4);
    if (PIPE_LOOK.blue) line(0.62, 0.36, '40,98,184', 0.62 * PIPE_LOOK.blue);
    line(-0.28, 1.15, '255,255,255', 1);
    line(-1.15, 0.5, s < 0 ? '255,252,240' : '196,214,238', 0.55);
  }
  g.restore();
}

export const pipeShade = (p, x, y) => { const c = pipeMid(p, y); return ss((c - pipeFloor(p, y) * 0.85 - x) / 3) * pipeTall(p, y) * (x > c - pipeHalf(p, y) ? 1 : 0); };

export const PIPE_FLAGS = { apart: 12, out: 2.2 };
export const pipeFlags = (S, q) => { const p = S.pipes.find(o => q.y > o.y0 && q.y < o.y1); return p ? { x: p.x + q.pipe * (p.half + PIPE_FLAGS.out), top: p.x + q.pipe * p.half, y0: q.y - PIPE_FLAGS.apart, y1: q.y + PIPE_FLAGS.apart, p } : null; };
export function drawPipeWay(g, u, S, q, sx, sy, gold, k) {
  const f = pipeFlags(S, q); if (!f || k <= 0) return;
  const s = q.pipe, p = f.p;
  g.save(); g.lineCap = 'round';
  g.beginPath(); g.rect(sx(s > 0 ? f.top - 40 : f.top), sy(f.y0 - 20), 40 * u, (f.y1 - f.y0 + 50) * u); g.clip();
  g.save(); g.translate(sx(f.top), sy(q.y + 1)); g.scale(p.half - p.floor * 0.4, f.y1 - q.y + 1);
  const L = g.createRadialGradient(0, 0, 0, 0, 0, u);
  L.addColorStop(0, `rgba(${gold},${0.62 * k})`); L.addColorStop(0.35, `rgba(${gold},${0.4 * k})`); L.addColorStop(0.7, `rgba(${gold},${0.12 * k})`); L.addColorStop(1, `rgba(${gold},0)`);
  g.fillStyle = L; g.beginPath(); g.arc(0, 0, u, 0, 7); g.fill(); g.restore(); g.restore();
}
export function drawPipeLine(g, u, S, q, sx, sy, k) {
  const f = pipeFlags(S, q); if (!f || k <= 0) return;
  const x = sx(f.top + q.pipe * 0.35), a = sy(f.y0 + 1.2), b = sy(f.y1 - 1.2);
  g.save(); g.lineCap = 'round'; g.globalAlpha *= Math.min(1, k);
  for (const [w, c, o] of [[0.62, 'rgba(70,92,140,.3)', 0.4], [0.62, '#e2a02f', 0], [0.2, '#ffe2a0', -0.1]]) { g.strokeStyle = c; g.lineWidth = w * u; g.beginPath(); g.moveTo(x + o * u, a + o * u); g.lineTo(x + o * u, b + o * u); g.stroke(); }
  g.restore();
}

function cloud(g, u, L, sx, sy) {
  const pic = softPuffs(), dark = softShade(), put = (c, x, y, r) => g.drawImage(c, sx(x) - r * u, sy(y) - r * u, r * 2 * u, r * 2 * u);
  for (const [x, y, z, r, a] of L) { g.globalAlpha = a * 0.5; put(dark, x + 0.5 * z + 0.55 * r, y + 0.45 * z + 0.6 * r, r * 1.15); }
  for (const [x, y, z, r, a, v] of L) { g.globalAlpha = a * 0.8; put(pic[v % 5][1], x + 0.24 * r, y - z + 0.32 * r, r); }
  for (const [x, y, z, r, a, v] of L) { g.globalAlpha = Math.min(1, a * 1.08); put(pic[v % 5][0], x, y - z, r); }
}
export function drawDust(g, u, S, o, sx, sy) {
  if (blind()) return;
  if (!o.trail || S.down > 0) return;
  const L = [];
  for (let i = o.trail.length - 1; i > 0; i--) {
    const p = o.trail[i], a = (S.y - p.y + (p.low || 0)) / 26; if (a > 1) break;
    if (p.gap || !p.low || a < 0) continue;
    const b = o.trail[i - 1], v = clamp(Math.abs(p.x - b.x) / Math.max(0.5, p.y - b.y) * 1.1, 0, 1), h = hash(p.x * 3.7), h2 = hash(p.x * 9.1);
    L.push([p.x + (h - 0.5) * 2.4 * a, p.y, 0.3 + 2.4 * a * h2, (0.9 + 2.9 * a ** 0.6 * (0.6 + 0.6 * h)), v * Math.min(1, a * 8) * (1 - a) ** 0.9 * 0.8, (h2 * 5) | 0]);
  }
  g.save(); cloud(g, u, L, sx, sy); g.restore();
}
const LIFE = 1.05;
export function drawPuffs(g, u, S, sx, sy) {
  if (blind()) return;
  for (const f of S.puffs || []) {
    const e = S.time - f.at;
    if (e < 0 || e > LIFE) continue;
    const N = f.off ? 17 : 13, base = pipeDip(S, f.x, f.y), go = 1 - Math.exp(-3.4 * e), on = (1 - Math.exp(-1.5 * e)) / 1.5, L = [];
    for (let i = 0; i < N; i++) {
      const h1 = hash(f.y + i * 3.1), h2 = hash(f.y + i * 7.7), h3 = hash(f.y + i * 5.3), life = LIFE * (0.55 + 0.45 * h3); if (e > life) continue;
      const out = (f.off ? 0.5 + 9 * h1 : 1 + 15 * h1) * f.k * go * f.side, along = (h2 * 9 - 5) * (0.4 + 0.6 * go) + 50 * on * (0.35 + 0.5 * h1);
      const x = f.x + out, y = f.y + along, z = f.off ? Math.max(0, 11 * f.k * (0.3 + 0.7 * h2) * (1 - Math.exp(-3 * e)) - 10 * e * e) : 2 * f.k * go;
      L.push([x, y + (f.off ? base : pipeDip(S, x, y)), z, 0.7 + (f.off ? 4.2 : 3.4) * f.k * (0.4 + 0.6 * h3) * go, Math.min(1, e / 0.04) * (1 - (e / life) ** 1.5), i * 3]);
    }
    g.save(); cloud(g, u, L, sx, sy);
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 14; i++) {
      const h1 = hash(f.y * 1.7 + i * 4.3), h2 = hash(f.y * 1.3 + i * 9.1), z = f.off ? 17 * h2 * f.k * go - 14 * e * e : 4 * h2 * go - 6 * e * e;
      g.globalAlpha = Math.max(0, 1 - e / (LIFE * (0.5 + 0.4 * h1)));
      g.beginPath(); g.arc(sx(f.x + f.side * (2 + 14 * h1) * f.k * go), sy(f.y + base + (h2 - 0.3) * 10 * go + 42 * on * h1 - z), (0.14 + 0.2 * h2) * u, 0, 7); g.fill();
    }
    g.restore();
  }
}
