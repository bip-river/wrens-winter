import { FINS, CRACK, LIP, FAR, CRESTS, crestX, crestNear } from './slalomcliff.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const SMOKE = { n: 54, cols: 9, T: 2.5, w: 32, h: 32, x0: -3, step: 16 };
const film = (g, s, { n, cols, T }, t, x, y, w, h, a) => {
  const f = (((t / T) % 1) + 1) % 1 * n, i = Math.floor(f) % n, e = f - Math.floor(f), W = s.im.width / cols, H = s.im.height / (n / cols);
  for (const [k, q] of [[i, 1 - e], [(i + 1) % n, e]]) if (q * a > 0.02) { g.globalAlpha = Math.min(1, q * a); g.drawImage(s.im, (k % cols) * W, Math.floor(k / cols) * H, W, H, x, y, w, h); }
};
const gust = (k, y, t) => ss((0.6 * Math.sin(0.029 * y - 1.7 * t + 5.1 * k) + 0.5 * Math.sin(0.067 * y - 2.9 * t + 1.7 * k + 2) + 0.2 * Math.sin(0.013 * y - 0.6 * t + 3.3 * k) - 0.42) / 0.78);
const slope = (k, y) => (crestX(k, y + 8) - crestX(k, y - 8)) / 16;
export function smoke(g, A, t, sx, sy, u, top, bottom) {
  const s = A.s.smoke; if (!s) return;
  g.save(); g.imageSmoothingEnabled = true;
  if (bottom > FINS[0] - 30 && top < FINS[1]) for (let j = Math.floor(top / SMOKE.step) - 1; j * SMOKE.step < bottom + SMOKE.h / 2; j++) {
    const y = j * SMOKE.step, in_ = ss((y - FINS[0] - 10) / 50) * ss((FINS[1] - 50 - y) / 60); if (in_ <= 0) continue;
    for (let k = 1; k < CRESTS.length; k++) {
      const x = crestX(k, y); if (x < -24 || x > 112) continue; const a = 0.6 * gust(k, y, t) * in_; if (a < 0.04) continue;
      const c = 0.8 + 0.35 * hash(k * 7.7); g.save(); g.translate(sx(x), sy(y)); g.transform(1, 0, slope(k, y), 1, 0, 0); film(g, s, SMOKE, t + hash(j * 3.7 + k * 11.3) * SMOKE.T, SMOKE.x0 * c * u, -SMOKE.h / 2 * u, SMOKE.w * c * u, SMOKE.h * u, a); g.restore();
    }
  }
  g.restore();
}

const STREAM = { n: 36, cols: 12, T: 1.7, w: 16, h: 54, foot: 3, most: 2, every: [2.6, 4.5] };
const fold = (k, y) => lerp(crestX(k, y), crestX(k + 1, y), 0.42);
export function letGo(R, x, y, side, v, strong = 1) {
  const { k } = crestNear(x, y), i = side > 0 ? k : k - 1; if (i < 0 || i + 1 >= CRESTS.length) return;
  start(R, { k: i, y0: y - 6, at: R.d, v: v * 0.86, life: 2.4, big: 0.62 + 0.3 * strong });
}
function start(R, q) { const L = R.streams || (R.streams = []); q.seed = (R.nth = (R.nth || 0) + 1) * 13.7; L.push(q); if (L.length > STREAM.most) L.shift(); }
export function streamStep(S, R) {
  const L = R.streams || (R.streams = []); for (let i = L.length - 1; i >= 0; i--) if (R.d - L[i].at > L[i].life) L.splice(i, 1);
  if (!S.started || S.ended || S.y < FINS[0] || S.y > FINS[1] - 260 || S.down > 0) { R.nextAt = R.d + 0.6; return; }
  if (R.d < (R.nextAt ?? 0)) return; R.nextAt = R.d + lerp(...STREAM.every, Math.random());
  const { k } = crestNear(S.x, S.y), i = k + [-2, -1, 1, 2][Math.floor(Math.random() * 4)]; if (i < 1 || i + 1 >= CRESTS.length || L.some(q => q.k === i)) return;
  start(R, { k: i, y0: S.y + 34 + 46 * Math.random(), at: R.d, v: S.speed * (0.62 + 0.14 * Math.random()), life: 3.4, big: 0.7 + 0.35 * Math.random() });
}
export function streams(g, A, R, sx, sy, u, top, bottom) {
  const s = A.s.sluff; if (!s || !R.streams || !R.streams.length) return;
  g.save(); g.imageSmoothingEnabled = true;
  for (const q of R.streams) {
    const e = R.d - q.at; if (e < 0) continue; const left = q.life - e, slow = e - (1 - Math.exp(-4 * e)) / 4 - 0.16 * Math.max(0, 0.9 - left) ** 2, y = q.y0 + q.v * slow, c = q.big * (0.45 + 0.55 * ss(e / 0.5)) * (1 + 0.25 * ss(1 - left / 0.9)), on = 0.96 * ss(e / 0.22) * ss(left / 0.8) * ss((FINS[1] - 10 - y) / 40);
    if (on < 0.03 || y < top - 4 || y - STREAM.h * c > bottom) continue;
    const x = fold(q.k, y - 3 * c), l = (fold(q.k, y) - fold(q.k, y - 26 * c)) / (26 * c); g.save(); g.translate(sx(x), sy(y)); g.transform(1, 0, l, 1, 0, 0); film(g, s, STREAM, R.d + q.seed, -STREAM.w / 2 * c * u, (STREAM.foot - STREAM.h) * c * u, STREAM.w * c * u, STREAM.h * c * u, on); g.restore();
  }
  g.restore();
}

const LIGHT = { x0: -22, y0: 1440, w: 144 }, SOFT = { k: 2, c: null };
export function mist(g, A, t, sx, sy, u, top, bottom) {
  const l = A.s.light, m = A.s.mist; if (!l || !m || typeof document === 'undefined' || bottom < LIGHT.y0 || top > LIGHT.y0 + l.im.height) return;
  const a = Math.max(LIGHT.y0, Math.floor(top) - 2), b = Math.min(LIGHT.y0 + l.im.height, Math.ceil(bottom) + 2), K = SOFT.k, W = LIGHT.w * K, H = (b - a) * K, c = SOFT.c || (SOFT.c = document.createElement('canvas')); if (H < 2) return;
  if (c.width !== W || c.height < H) { c.width = W; c.height = Math.ceil(H / 64) * 64; } const q = c.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, W, c.height); q.imageSmoothingEnabled = true;
  for (const [size, long, vx, vy, k] of [[92, 1.7, 2.5, 7, 0.95], [150, 1.5, -2, 11, 0.8]]) { const z = size * K, l = z * long, ox = ((vx * t - LIGHT.x0) % size + size) % size * K, oy = ((vy * t - a) % (size * long) + size * long) % (size * long) * K; q.globalAlpha = k; for (let x = ox - z; x < W; x += z) for (let y = oy - l; y < H; y += l) q.drawImage(m.im, x, y, z, l); }
  q.globalAlpha = 1; q.globalCompositeOperation = 'source-in'; q.drawImage(l.im, 0, a - LIGHT.y0, LIGHT.w, b - a, 0, 0, W, H);
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.globalAlpha = 0.9; g.drawImage(c, 0, 0, W, H, sx(LIGHT.x0), sy(a), LIGHT.w * u, (b - a) * u); g.restore();
  return { im: c, lies: [LIGHT.x0, a, LIGHT.w * c.width / W, c.height / K] };
}

export const BEAMS = [[1606, 5], [1712, 19], [1812, 4], [1912, 17], [2052, 6], [2202, 20], [2318, 14], [2440, 9], [2508, 9]], SLANT = 0.34;
const GOLD = { c: null };
const gold = () => { if (GOLD.c || typeof document === 'undefined') return GOLD.c; const c = Object.assign(document.createElement('canvas'), { width: 24, height: 24 }), q = c.getContext('2d'), f = q.createRadialGradient(12, 12, 0, 12, 12, 12); for (const [a, b] of [[0, 'rgba(255,250,232,1)'], [0.28, 'rgba(255,232,186,.85)'], [0.55, 'rgba(255,206,138,.22)'], [1, 'rgba(255,196,120,0)']]) f.addColorStop(a, b); q.fillStyle = f; q.fillRect(0, 0, 24, 24); return (GOLD.c = c); };
export function motes(g, t, sx, sy, u, top, bottom) {
  if (bottom < CRACK[0] || top > LIP) return; const im = gold(); if (!im) return; g.save();
  BEAMS.forEach(([y0, b], i) => {
    if (y0 + b + 26 < top || y0 - b - 26 > bottom) return;
    for (let j = 0, n = Math.round(26 + 5 * b); j < n; j++) {
      const h = hash(j * 3.1 + i * 17), h2 = hash(j * 7.9 + i * 5), h3 = hash(j * 1.7 + i * 29), x = ((h * 116 + (2 + 5 * h3) * t + 2.2 * Math.sin(t * (0.5 + h2) + 9 * h)) % 116 + 116) % 116 - 8, v = ((h2 * 2 * b + (1.5 + 3 * h) * t) % (2 * b) + 2 * b) % (2 * b) - b, y = y0 + v + SLANT * (x - 50) + 1.4 * Math.sin(t * (0.7 + h3) + 5 * h2);
      if (y < top - 2 || y > bottom + 2) continue; const lit = ss((b - Math.abs(v)) / Math.min(4, b * 0.5)), tw = Math.max(0, Math.sin(t * (1.8 + 3.4 * h3) + 40 * h)), a = lit * (0.26 + 0.74 * tw ** 3); if (a < 0.03) continue;
      const r = (0.42 + 0.62 * h3 * h3 + 0.5 * tw ** 6) * u; g.globalAlpha = a; g.drawImage(im, sx(x) - r, sy(y) - r, 2 * r, 2 * r);
    }
  });
  g.restore();
}
