import { resting } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const LONG = 64, DOTS = 4, WIDE = { boil: 32, arm: 14, old: 14, churn: 16, lace: 16, puff: 12, mist: 12, dust: 12, fall: 16, swell: 18 };
const noise = (x, v, n, id) => { const f = v / LONG * n, i = Math.floor(f), j = Math.floor(x), a = ss(f - i), b = ss(x - j), at = (p, q) => hash(((q % n) + n) % n * 57.31 + p * 13.7 + id * 91.7); return lerp(lerp(at(j, i), at(j + 1, i), b), lerp(at(j, i + 1), at(j + 1, i + 1), b), a); };
const rough = (x, v, n, id) => 0.55 * noise(x, v, n, id) + 0.3 * noise(x * 2.1, v, n * 2, id + 1) + 0.15 * noise(x * 4.3, v, n * 4, id + 2);
function net(x, v, size, id) {
  const n = Math.round(LONG / size), X = x / size + 1.1 * (noise(x / size * 0.7, v, Math.round(n * 0.6), id) - 0.5), V = v / LONG * n + 1.1 * (noise(x / size * 0.7 + 9, v, Math.round(n * 0.6), id + 5) - 0.5), i = Math.floor(X), j = Math.floor(V); let a = 9, b = 9;
  for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const J = ((j + q) % n + n) % n, dx = i + p + hash(J * 31.3 + (i + p) * 7.7 + id) - X, dy = j + q + hash(J * 17.9 + (i + p) * 3.1 + id * 2) - V, d = Math.hypot(dx, dy); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
  return b - a;
}
const high = (a, v, k) => {
  const w = 1.5 * (noise(0.5, v, 7, 3 + k) - 0.5), r = Math.exp(-(((a - w) / 1.7) ** 2)) * (0.45 + 0.65 * noise(3.5, v, 11, 11 + k)), q = v / LONG * 9 * 6.2832 - a * 1.1 + 5 * noise(a * 0.3, v, 6, 21 + k), f = (0.5 + 0.5 * Math.sin(q)) ** 2.2;
  return r + 0.62 * f * Math.exp(-(((a - 1.4) / 2.5) ** 2)) + 0.2 * f * Math.exp(-(((a + 1.6) / 1.8) ** 2));
};
function arm(k, old) {
  return (x, v) => {
    const a = x * k, h = high(a, v, k), e = 0.3, gx = (high(a + e, v, k) - high(a - e, v, k)) / (2 * e) * k, gv = (high(a, v + e, k) - high(a, v - e, k)) / (2 * e), lit = -(gx * -0.5 + gv * 0.8), edge = ss((5.6 - Math.abs(x)) / 2.2);
    const foam = old ? 0 : ss((h - 0.3 - 0.6 * (1 - rough(a * 0.9 + 20, v, 40, 7 + k))) / 0.34) * (0.3 + 0.7 * ss((0.5 - net(a + 5, v, 0.9, 2 + k)) / 0.45)), up = clamp(lit, 0, 1), down = clamp(-lit, 0, 1), K = (old ? 0.7 : 1) * edge;
    return [[2, 14, 34, 0.62 * down * K], [116, 190, 206, 0.5 * ss(h * 0.8) * K], [238, 206, 206, 0.62 * up * up * K], [246, 254, 255, 0.95 * foam * edge]];
  };
}
const water = old => (x, v) => {
  const a = x / 8, edge = ss((1 - Math.abs(a) - 0.34 * noise(x * 0.3 + 4, v, 14, 31) - 0.16 * noise(x * 0.9 + 4, v, 40, 33)) / 0.5), n1 = net(x + 1.4 * rough(x * 0.8, v, 30, 81), v, old ? 1.35 : 1.9, 41), n2 = net(x + 40 + rough(x, v, 44, 83), v, old ? 0.68 : 0.95, 47), r = rough(x * 0.45, v, 15, 51), s = rough(x * 1.3 + 70, v, 9, 57);
  if (old) { const here = ss((0.62 * r + 0.38 * noise(x * 0.5 + 60, v, 26, 59) - 0.36) / 0.3) * edge, wide = 0.05 + 0.2 * here * (0.4 + s), line = Math.max(ss((wide - n1 * 0.6) / 0.13), 0.75 * ss((wide * 0.85 - n2 * 0.6) / 0.13)); return [[120, 204, 212, 0.16 * here], [246, 254, 255, 0.92 * line * here]]; }
  const thick = edge * (0.04 + 0.9 * r * (0.25 + 0.9 * s)), foam = Math.max(ss((thick * 1.05 - n2 * 0.7) / 0.3), 0.7 * ss((thick * 0.7 - n1 * 0.6) / 0.16));
  return [[120, 204, 212, 0.5 * edge * (0.35 + 0.65 * r)], [246, 254, 255, 0.96 * foam * ss(edge * 2.5)]];
};
const burst = i => (x, v) => { const y = v - 6, d = Math.hypot(x, y) / 5.6, r = rough(x * 0.7 + 30 * i, v + 9 * i, 40, 61 + i), k = ss((1 - d - 0.55 * (1 - r)) / 0.35); return [[150, 214, 222, 0.35 * ss((1 - d) / 0.6)], [250, 255, 255, 0.95 * k * (0.5 + 0.5 * ss((0.5 - net(x + 20 * i, v, 1.3, 71)) / 0.5))]]; };
const cloud = (i, gold) => (x, v) => { const y = v - 6, d = Math.hypot(x, y) / 5.8, r = rough(x * 0.34 + 20 * i + 0.8 * noise(x * 0.5, v, 30, 91), v + 13 * i, 22, 81 + i), f = rough(x * 1.3 + 11 * i, v, 80, 87 + i); return [[...(gold ? [255, 232, 190] : [244, 251, 253]), 0.92 * ss((1 - d - 0.75 * (1 - r)) / 0.75) * (0.62 + 0.55 * f)]]; };
const swell = (x, v) => {
  const w = 0.9 * (noise(3, v, 10, 121) - 0.5) + 0.4 * (noise(5, v, 26, 122) - 0.5), a = x - w, n = rough(x * 0.5 + 9, v, 12, 123), f = rough(x * 1.4 + 30, v, 44, 126), here = ss((0.7 * noise(8, v, 7, 129) + 0.3 * noise(8, v, 21, 130) - 0.44) / 0.3), edge = ss((9 - Math.abs(x)) / 3), far = Math.exp(-(((a + 2.6) / 2.6) ** 2)), top = Math.exp(-(((a + 0.35) / (a < -0.35 ? 1.3 : 0.45)) ** 2));
  const white = here * (0.35 + 0.65 * f) * (0.75 * ss((0.8 * here - Math.abs(a - 0.25) * 0.75 + 0.7 * (f - 0.5)) / 0.7) + 0.6 * ss((0.42 - net(x + 11, v, 1.5, 131)) / 0.4) * ss((1.9 * here - a * 0.42) / 0.8) * ss((a + 0.6) / 0.8));
  return [[2, 22, 40, 0.5 * edge * ss((a + 0.2) / 0.9) * Math.exp(-((Math.max(0, a - 0.4) / 4.2) ** 1.5))], [92, 208, 202, 0.42 * edge * far * (0.35 + 1.1 * n)], [206, 250, 238, 0.72 * top * (0.3 + 0.9 * n)], [255, 214, 176, 0.5 * Math.exp(-(((a + 0.9) / 0.5) ** 2)) * ss((f - 0.56) / 0.14)], [250, 255, 255, 0.92 * white]];
};
const threads = (x, v) => { const w = 1.6 * (noise(x * 0.3, v, 9, 101) - 0.5) + 0.5 * (noise(x, v, 24, 111) - 0.5), a = noise((x + w) * 2.6, v, 9, 103), b = rough((x + w) * 0.5 + 40, v, 6, 107), k = ss((0.55 * a + 0.75 * b - 0.66) / 0.26), edge = ss((8 - Math.abs(x)) / 3); return [[196, 240, 243, 0.4 * edge * ss((b - 0.42) / 0.3)], [250, 255, 255, 0.95 * edge * k * (0.45 + 0.75 * noise(x * 4, v, 40, 109))]]; };
const round = (x, v, n, id) => { const m = n / 2, f = v / LONG * n, k = x / LONG * n, i = Math.floor(f), j = Math.floor(k), a = ss(f - i), b = ss(k - j), at = (p, q) => hash(((q % n) + n) % n * 57.31 + (((p % m) + m) % m) * 13.7 + id * 91.7); return lerp(lerp(at(j, i), at(j + 1, i), b), lerp(at(j, i + 1), at(j + 1, i + 1), b), a); };
const heap = (x, v) => { const w = 5 * (round(x, v, 8, 141) - 0.5), y = 5 * (round(x, v, 8, 142) - 0.5), X = x + w, V = v + y; return 0.6 * Math.abs(2 * round(X, V, 14, 143) - 1) + 0.3 * Math.abs(2 * round(X, V, 30, 144) - 1) + 0.16 * Math.abs(2 * round(X, V, 64, 145) - 1); };
const boil = (x, v) => { const h = heap(x, v), e = 0.35, l = clamp(0.5 + 1.15 * ((heap(x + e, v) - h) / e * 0.75 + (heap(x, v + e) - h) / e * -0.4), 0, 1), k = ss(0.35 * h * 2 + 0.75 * l), thin = ss((h - 0.03) / 0.16); return [[lerp(112, 255, k), lerp(158, 253, k), lerp(196, 252, k), 0.5 + 0.5 * thin]]; };
const MAKE = [...[0, 1, 2].flatMap(i => [['puff' + i, burst(i)], ['mist' + i, cloud(i)], ['dust' + i, cloud(i, true)]]), ['swell', swell], ['arm-1', arm(-1)], ['arm1', arm(1)], ['old-1', arm(-1, true)], ['old1', arm(1, true)], ['churn', water(false)], ['lace', water(true)], ['fall', threads], ['boil', boil]];
const HAVE = new Map(); let WORK = null; resting(() => { HAVE.clear(); WORK = SEA_ = null; });
const OPEN = { n: 512, waves: 60, day: [[1, 14, 32], [96, 178, 190], [216, 242, 240], [255, 234, 182]], dusk: [[3, 6, 26], [112, 92, 152], [236, 152, 164], [255, 194, 154]] };
let SEA_ = null;
function sea(rows) {
  const N = OPEN.n, Q = SEA_ || (SEA_ = (() => {
    const T = new Float32Array(1024), W = []; let m = 0; for (let i = 0; i < 1024; i++) m += (T[i] = Math.exp(1.5 * (Math.sin(i / 1024 * 6.2832) - 1))) / 1024; for (let i = 0; i < 1024; i++) T[i] -= m;
    for (let i = 0; i < OPEN.waves; i++) { const k = 2.6 * 14 ** (i / (OPEN.waves - 1)), a = 0.12 + (0.6 + 0.5 * i / OPEN.waves) * (hash(i * 3.1) + hash(i * 7.3) + hash(i * 1.7) - 1.5), kx = Math.round(k * Math.sin(a)), ky = Math.max(1, Math.round(k * Math.cos(a))); W.push([2 * kx, 2 * ky, (0.6 + 0.7 * hash(i * 5.9)) / Math.hypot(kx, ky) ** (k > 16 ? 1.12 : 1), Math.floor(1024 * hash(i * 9.7))]); }
    return { T, W, h: new Float32Array(N * N), j: 0, k: 0, dev: 0 };
  })()), { T, W, h } = Q;
  if (Q.j < N) { const to = Math.min(N, Q.j + rows); for (let j = Q.j, o = j * N; j < to; j++) for (let i = 0; i < N; i++, o++) { let v = 0; for (let q = 0; q < W.length; q++) { const w = W[q]; v += w[2] * T[(w[0] * i + w[1] * j + w[3]) & 1023]; } h[o] = v; } Q.j = to; return false; }
  const steep = (i, j) => 0.94 * (h[((j + 1) % N) * N + i] - h[((j + N - 1) % N) * N + i]) - 0.34 * (h[j * N + (i + 1) % N] - h[j * N + (i + N - 1) % N]);
  if (!Q.dev) { let v = 0, n = 0; for (let j = 0; j < N; j += 7) for (let i = 0; i < N; i += 7) { v += steep(i, j) ** 2; n++; } Q.dev = Math.sqrt(v / n); Q.of = [0, 1].map(() => { const c = Object.assign(document.createElement('canvas'), { width: N, height: N }), x = c.getContext('2d'); return { c, x, I: x.createImageData(N, N) }; }); }
  const to = Math.min(N, Q.k + rows);
  for (let j = Q.k; j < to; j++) for (let i = 0; i < N; i++) {
    const l = steep(i, j) / Q.dev, K = [0.6 * ss((0.1 - l) / 2), 0.46 * ss((l - 0.1) / 1.9), 0.5 * ss((l - 1.6) / 1.2), 0.62 * ss((l - 2.5) / 0.7)], o = (j * N + i) * 4;
    [OPEN.day, OPEN.dusk].forEach((C, q) => { const D = Q.of[q].I.data; let r = 0, g = 0, b = 0, a = 0; for (let m = 0; m < 4; m++) { const A = K[m]; if (A < 0.002) continue; const k = a + A * (1 - a), z = a * (1 - A); r = (C[m][0] * A + r * z) / k; g = (C[m][1] * A + g * z) / k; b = (C[m][2] * A + b * z) / k; a = k; } D[o] = r; D[o + 1] = g; D[o + 2] = b; D[o + 3] = 255 * a; });
  }
  Q.k = to; if (to < N) return false; Q.of.forEach(({ c, x, I }, q) => { x.putImageData(I, 0, 0); HAVE.set('sea' + q, c); }); SEA_ = null; return true;
}
export function foams(rows = 12) {
  if (typeof document === 'undefined') return;
  if (HAVE.has('swell') && !HAVE.has('sea1')) return void sea(rows);
  if (!WORK) { const q = MAKE.find(([n]) => !HAVE.has(n)); if (!q) return; const kind = q[0].replace(/[-\d]+$/, ''), W = WIDE[kind] * DOTS, H = (WIDE[kind] === 12 ? 12 : LONG) * DOTS, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d'); WORK = { name: q[0], f: q[1], mid: WIDE[kind] / 2, c, x, I: x.createImageData(W, H), j: 0 }; }
  const { f, mid, c, I } = WORK, W = c.width, H = c.height, to = Math.min(H, WORK.j + rows);
  for (let j = WORK.j, o = j * W * 4; j < to; j++) for (let i = 0; i < W; i++, o += 4) { let r = 0, g = 0, b = 0, a = 0; for (const [R, G, B, A] of f((i + 0.5) / DOTS - mid, (j + 0.5) / DOTS)) { const k = a + A * (1 - a); if (k < 0.002) continue; r = (R * A + r * a * (1 - A)) / k; g = (G * A + g * a * (1 - A)) / k; b = (B * A + b * a * (1 - A)) / k; a = k; } I.data[o] = r; I.data[o + 1] = g; I.data[o + 2] = b; I.data[o + 3] = 255 * a; }
  WORK.j = to; if (to >= H) { WORK.x.putImageData(I, 0, 0); HAVE.set(WORK.name, c); WORK = null; }
}
export function strip(g, name, y0, y1, x, wide, al, sx, sy, u, by = 4) {
  const c = HAVE.get(name); if (!c || y1 <= y0) return; const w = c.width / DOTS, was = g.globalAlpha, m = g.getTransform(), whole = v => (Math.round(v * m.d + m.f) - m.f) / (m.d || 1);
  for (let i = Math.floor(y0 / by); i * by < y1; i++) {
    const a = Math.max(y0, i * by), b = Math.min(y1, (i + 1) * by), mid = (a + b) / 2, k = al(mid); if (b - a < 0.05 || k < 0.015) continue;
    const xa = sx(x(a)), xb = sx(x(b)), v = ((a % LONG) + LONG) % LONG, Y = whole(sy(a)), H = whole(sy(b)) - Y, W = w * wide(mid) * u; if (H < 0.01) continue;
    g.save(); g.globalAlpha = was * Math.min(1, k); g.transform(1, 0, (xb - xa) / H, 1, xa, Y); g.drawImage(c, 0, v * DOTS, c.width, Math.min(b - a, LONG - v) * DOTS, -W / 2, 0, W, H); g.restore();
  }
}
export function band(g, name, x0, x1, y, al, sx, sy, u, by = 4) {
  const c = HAVE.get(name); if (!c) return; const was = g.globalAlpha, w = c.width / DOTS * u, m = g.getTransform(), whole = v => (Math.round(v * m.a + m.e) - m.e) / (m.a || 1);
  for (let i = Math.floor(x0 / by); i * by < x1; i++) { const a = i * by, v = ((a % LONG) + LONG) % LONG, X = whole(sx(a)), W = whole(sx(a + by)) - X, Y = sy(y(a)), k = al(a + by / 2); if (k < 0.015) continue; g.save(); g.globalAlpha = was * k; g.transform(0, 1, 1, (sy(y(a + by)) - Y) / W, X, Y); g.drawImage(c, 0, v * DOTS, c.width, by * DOTS, -w / 2, 0, w, W); g.restore(); }
}
let SHEETS = new Map(); resting(() => SHEETS.clear());
export function sheet(id, w, h, no) {
  const was = SHEETS.get(id), L = HAVE.get('lace'), C = HAVE.get('churn'); if (was || !L || !C) return was; const D = 4, make = () => Object.assign(document.createElement('canvas'), { width: w * D, height: h * D }), c = make(), q = c.getContext('2d'), m = make(), z = m.getContext('2d');
  for (let i = 0; i < w * h / 60; i++) { const x = w * hash(i * 3.3 + 2), y = h * hash(i * 7.1 + 5), k = 0.35 + 0.65 * Math.sin(Math.PI * clamp(y / h, 0, 1)), r = (4 + 9 * hash(i * 1.9) ** 2) * k; if (hash(i * 5.3) > k + 0.1 || no(x, y, r)) continue; z.save(); z.translate(x * D, y * D); z.rotate(0.5 * (hash(i * 2.7) - 0.5)); z.scale(r * D * 1.5, r * D * 0.62); const G = z.createRadialGradient(0, 0, 0, 0, 0, 1); G.addColorStop(0, `rgba(0,0,0,${0.5 + 0.4 * hash(i * 8.1)})`); G.addColorStop(0.6, 'rgba(0,0,0,.34)'); G.addColorStop(1, 'rgba(0,0,0,0)'); z.fillStyle = G; z.fillRect(-1, -1, 2, 2); z.restore(); }
  for (let j = 0, y = -4; y < h + 4; y += 7, j++) for (let x = -LONG * hash(j * 4.7); x < w; x += LONG - 0.5) { const p = j % 3 === 1 ? C : L; q.save(); q.globalAlpha = p === C ? 0.7 : 1; q.translate(x * D, (y + 7) * D); q.rotate(-Math.PI / 2); q.drawImage(p, -7 * D, 0, p.width / DOTS * D, LONG * D); q.restore(); }
  q.globalCompositeOperation = 'destination-in'; q.drawImage(m, 0, 0); SHEETS.set(id, c); return c;
}
export const made = name => HAVE.get(name);
export const mist = (g, i, x, y, r, al, kind = 'mist') => puff(g, i, x, y, r, i * 2.4 + 0.5 * al, al, kind);
export function puff(g, i, x, y, r, turn, al, kind = 'puff') { const c = HAVE.get(kind + (i % 3)); if (!c || al < 0.02) return; const was = g.globalAlpha; g.save(); g.globalAlpha = was * Math.min(1, al); g.translate(x, y); g.rotate(turn); g.drawImage(c, -r, -r, 2 * r, 2 * r); g.restore(); }
