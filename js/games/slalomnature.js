export const NATURE = {
  blob: { lobes: 0.24, detail: 0.07, tilt: 0.5 },
  shore: { pond: 0.28, slush: 0.22, flat: 0.05, wall: 0.16 },
  lip: 5, creek: 8,
  ridge: { wob: 0.6, top: 9 },
  moguls: { warp: 0.3, jitter: 0.2, size: 0.22, wide: 1.15, fade: 0.45 },
  lean: { cornice: 16, ridge: 12, wall: 12, flat: 14, slush: 10, pond: 8 },
  creekLean: 26,
  pondEnd: 0.5,
};
export const NATURE_READ = JSON.parse(JSON.stringify(NATURE));
export const setNature = o => {
  for (const [k, v] of Object.entries(o || {})) {
    if (v && typeof v === 'object' && NATURE[k] && typeof NATURE[k] === 'object') Object.assign(NATURE[k], v);
    else NATURE[k] = v;
  }
  SHAPES.clear();
  GEN.n++;
};
export const GEN = { n: 0 };

const fract = v => v - Math.floor(v);
const hash = n => fract(Math.sin(n * 127.1 + 311.7) * 43758.5453);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function vn1(x, seed) {
  const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f);
  const a = hash(i * 1.37 + seed * 17.1), b = hash((i + 1) * 1.37 + seed * 17.1);
  return (a + (b - a) * s) * 2 - 1;
}
export function fbm1(x, seed, oct = 3) {
  let v = 0, amp = 0.55, f = 1;
  for (let k = 0; k < oct; k++) { v += amp * vn1(x * f, seed + k * 9.7); f *= 2.03; amp *= 0.5; }
  return v;
}
function vn2(x, y, seed) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const h = (a, b) => hash(a * 1.31 + b * 7.77 + seed * 13.3);
  const a = h(i, j), b = h(i + 1, j), c = h(i, j + 1), d = h(i + 1, j + 1);
  return ((a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy) * 2 - 1;
}
export function fbm2(x, y, seed, oct = 2) {
  let v = 0, amp = 0.6, f = 1;
  for (let k = 0; k < oct; k++) { v += amp * vn2(x * f, y * f, seed + k * 5.3); f *= 2.1; amp *= 0.45; }
  return v;
}

const BLOBS = new Set(['ice', 'camber', 'moguls']);
const SHAPES = new Map();
function shapeOf(p) {
  const key = `${p.kind}|${p.x}|${p.y}|${p.ns || 0}|${p.look || ''}`;
  let s = SHAPES.get(key);
  if (s) return s;
  const B = NATURE.blob, seed = p.x * 7.13 + p.y * 0.517 + (p.kind === 'ice' ? 3 : p.kind === 'camber' ? 6 : p.kind === 'moguls' ? 9 : 0) + (p.ns || 0) * 41.7;
  const big = Math.min(p.ry, p.rx) > 18 || !!p.look, narrow = p.at === 'fork' || p.kind === 'camber';
  const lobes = B.lobes * (big ? 0.45 : narrow ? 0.35 : 1), detail = B.detail * (big ? 0.3 : 1);
  const waves = [];
  for (let k = 2; k <= 7; k++) waves.push([k, (k <= 3 ? lobes : detail * 3 / k) * (0.45 + 0.75 * hash(seed + k * 1.7)), hash(seed + k * 3.9) * 6.283]);
  if (hash(seed + 0.4) < 0.7) waves.push([1, lobes * 0.5 * hash(seed + 0.9), hash(seed + 2.2) * 6.283]);
  const tilt = big || narrow ? 0 : (hash(seed + 5.5) - 0.5) * 2 * B.tilt;
  const sum = waves.reduce((t, w) => t + w[1], 0);
  s = { waves, tilt, c: Math.cos(tilt), s: Math.sin(tilt), out: 1 + sum, lift: 0 };
  if (SHAPES.size > 800) SHAPES.clear();
  SHAPES.set(key, s);
  return s;
}
export const SHAPE_SEEDS = { 9: 2, 24: 1 };
const isBlob = p => BLOBS.has(p.kind);
export function blobR(p, a) {
  if (!isBlob(p)) return 1;
  const sh = shapeOf(p);
  let r = 1 + sh.lift;
  for (const [k, amp, ph] of sh.waves) r += amp * Math.cos(k * a + ph);
  return Math.max(sh.lift ? 1 : 0.45, r);
}
export function blobAt(p, x, y) {
  let dx = x - p.x, dy = y - p.y;
  if (isBlob(p)) { const sh = shapeOf(p); [dx, dy] = [dx * sh.c + dy * sh.s, -dx * sh.s + dy * sh.c]; }
  const nx = dx / p.rx, ny = dy / p.ry, a = Math.atan2(ny, nx);
  return { a, q: Math.hypot(nx, ny) / blobR(p, a) };
}
export const blobIn = (p, x, y) => blobAt(p, x, y).q <= 1;
export function blobReach(p) {
  if (!isBlob(p)) return { x: p.rx, y: p.ry };
  const sh = shapeOf(p), m = Math.max(p.rx, p.ry) * sh.out;
  return sh.tilt ? { x: m, y: m } : { x: p.rx * sh.out, y: p.ry * sh.out };
}
export function blobPts(p, m = 72, scale = 1) {
  const pts = [], sh = isBlob(p) ? shapeOf(p) : { c: 1, s: 0 };
  for (let i = 0; i < m; i++) {
    const a = i / m * 6.283, r = blobR(p, a) * scale, x = Math.cos(a) * p.rx * r, y = Math.sin(a) * p.ry * r;
    pts.push([x * sh.c - y * sh.s, x * sh.s + y * sh.c]);
  }
  return pts;
}

export function edgeN(seed, x) {
  const v = 0.72 * fbm1(x / 24, seed, 2) + 0.28 * fbm1(x / 6.5, seed + 5, 2);
  return clamp(0.5 + 1.15 * v, 0, 1);
}
const leanK = seed => 0.55 + 0.45 * hash(seed + 5.1);
export const leanMax = (seed, amp) => (amp ? amp * leanK(seed) : 0);
export function leanAt(seed, amp, x) {
  if (!amp) return 0;
  const t = clamp(x / 100, 0, 1), p = 0.7 + 0.9 * hash(seed + 2.6), right = hash(seed + 9.3) < 0.5;
  return amp * leanK(seed) * (right ? t : 1 - t) ** p;
}
const leanOf = kind => (NATURE.lean && NATURE.lean[kind]) || 0;
const shoreAmp = (w, kind) => (NATURE.shore[kind] ? NATURE.shore[kind] * (w.y1 - w.y0) : 0);
const seedOf = w => w.y0 * 0.37 + (w.ph || 0) * 3.1 + (w.ns || 0) * 23.9;
export const bandTop = (w, kind, x) => w.y0 + shoreAmp(w, kind) * edgeN(seedOf(w) + 1, x) + leanAt(seedOf(w) + 1, leanOf(kind), x);
const PARALLEL = new Set(['flat', 'wall']);
const parBot = (top, bot, kind, x) => bot.y1 - shoreAmp(top, kind) * (1 - edgeN(seedOf(top) + 1, x)) - (leanMax(seedOf(top) + 1, leanOf(kind)) - leanAt(seedOf(top) + 1, leanOf(kind), x));
export const bandBot = (w, kind, x) => (PARALLEL.has(kind) ? parBot(w, w, kind, x) : w.y1 - shoreAmp(w, kind) * edgeN(seedOf(w) + 11, x) - leanAt(seedOf(w) + 11, leanOf(kind), x));
export const runBot = (first, last, kind, x) => (PARALLEL.has(kind) ? parBot(first, last, kind, x) : bandBot(last, kind, x));
export function pondEndX(w, y, top = w.y0, bot = w.y1) {
  const h = Math.max(1, (bot - top) / 2), t = clamp((y - (top + bot) / 2) / h, -1, 1), round = h * 1.1 * (1 - Math.sqrt(1 - t * t)) + 3 * fbm1(y / 5, seedOf(w) + 21);
  return w.xa != null ? w.xa + round : w.xb - round;
}
const inEnds = (w, x, y) => w.xa == null && w.xb == null || (w.xa != null ? x >= pondEndX(w, y) : x <= pondEndX(w, y));
export const inBand = (w, kind, x, y) => y >= bandTop(w, kind, x) && y < bandBot(w, kind, x) && inEnds(w, x, y);
export function inRun(list, kind, x, y) {
  const i = list.findIndex(w => y >= w.y0 && y < w.y1);
  if (i < 0) return null;
  let a = i, b = i;
  while (a > 0 && list[a - 1].y1 >= list[a].y0 - 0.5) a--;
  while (b < list.length - 1 && list[b + 1].y0 <= list[b].y1 + 0.5) b++;
  return y >= bandTop(list[a], kind, x) && y < runBot(list[a], list[b], kind, x) ? list[i] : null;
}

export const corniceY = (c, x) => c.y + (NATURE.lip * edgeN(c.y * 0.53 + 3 + (c.ns || 0) * 23.9, x) + leanAt(c.y * 0.53 + 3 + (c.ns || 0) * 23.9, leanOf('cornice'), x));
export const creekBend = (c, x) => (NATURE.creek * (fbm1(x / 30, c.y * 0.29 + (c.ns || 0) * 23.9) - fbm1(c.x / 30, c.y * 0.29 + (c.ns || 0) * 23.9)) + (NATURE.creekLean || 0) * (hash(c.y * 0.29 + 4.4 + (c.ns || 0) * 23.9) - 0.5) * 2 * (x - c.x) / 100);
export function ridgeSides(r, y, half) {
  if (!NATURE.ridge.wob) return { l: half, r: half };
  const k = clamp(Math.min(y - r.y0, r.y1 - y) / 6, 0, 1), W = NATURE.ridge.wob * k;
  return { l: Math.max(2.6, half + W * fbm1(y / 8.5, r.y0 * 0.41 + 1)), r: Math.max(2.6, half + W * fbm1(y / 8.5, r.y0 * 0.41 + 7)) };
}
export const ridgeTop = (r, x) => r.y0 + (NATURE.ridge.top * edgeN(r.y0 * 0.61 + 2 + (r.ns || 0) * 23.9, x) + leanAt(r.y0 * 0.61 + 2 + (r.ns || 0) * 23.9, leanOf('ridge'), x));
export const ridgeBot = (r, x) => r.y1 - (0.7 * NATURE.ridge.top * edgeN(r.y1 * 0.61 + 4 + (r.ns || 0) * 23.9, x) + leanAt(r.y1 * 0.61 + 4 + (r.ns || 0) * 23.9, leanOf('ridge'), x));

export function bumpNat(x, y, B, wideHill) {
  const M = NATURE.moguls;
  const wx = x + M.warp * B * fbm2(x / (2.4 * B), y / (2.4 * B), 3.1), wy = y + M.warp * B * 0.6 * fbm2(x / (2.4 * B) + 9, y / (2.4 * B), 8.3);
  const k0 = Math.floor(wy / B);
  let h = 0;
  for (let k = k0 - 1; k <= k0 + 1; k++) {
    const off = ((k % 2) + 2) % 2 ? B / 2 : 0, i = Math.round((wx - wideHill / 2 - off) / B);
    for (let j = i - 1; j <= i + 1; j++) {
      const q = k * 7.13 + j * 3.31;
      const cx = wideHill / 2 + off + j * B + (hash(q) - 0.5) * M.jitter * B, cy = k * B + B / 2 + (hash(q + 1.7) - 0.5) * M.jitter * B;
      const R = 0.62 * B * (1 + M.size * (hash(q + 4.1) - 0.5) * 2);
      const d = Math.hypot((wx - cx) / (R * M.wide), (wy - cy) / (R / M.wide));
      if (d < 1) h = Math.max(h, (0.5 + 0.5 * Math.cos(Math.PI * d)) * (0.82 + 0.18 * hash(q + 6.6)));
    }
  }
  return h;
}
export function mogulFade(p, x, y) {
  if (!NATURE.moguls.fade) return 1;
  const { q } = blobAt(p, x, y);
  return clamp((1 - q) / NATURE.moguls.fade, 0, 1) ** 0.8;
}

export const GROOM = {
  on: true,
  courses: {
    1: 'groomed', 2: 'groomed', 3: 'groomed', 4: 'groomed', 5: 'groomed', 6: 'groomed',
    7: 'groomed', 8: 'natural', 9: 'natural', 10: 'groomed', 11: 'groomed', 12: 'groomed',
    13: 'groomed', 14: 'groomed', 15: 'groomed', 16: 'natural', 17: 'mixed', 18: 'natural',
    19: 'groomed', 20: 'natural', 21: 'groomed', 22: 'groomed', 23: 'natural', 24: 'natural',
    25: 'natural', 26: 'natural', 27: 'natural', 28: 'natural', 32: 'natural',
    29: 'natural', 30: 'mixed', 31: 'natural',
  },
  daily: ['groomed', 'groomed', 'mixed', 'natural'],
  open: [[0, 'groomed'], [90, 'mixed'], [160, 'natural']],
  piste: [18, 82],
  marks: 0.5,
  follow: 0.6, bend: 7,
};
export const GROOM_READ = JSON.parse(JSON.stringify(GROOM));
export const setGroom = o => Object.assign(GROOM, o);
const LEVEL = { groomed: 1, mixed: 0.5, natural: 0 };
const MIDS = new WeakMap();
const gateX = (gs, y) => {
  if (!gs.length) return 50;
  if (y <= gs[0].y) return gs[0].x;
  for (let i = 1; i < gs.length; i++) if (gs[i].y >= y) { const a = gs[i - 1], b = gs[i], t = (y - a.y) / ((b.y - a.y) || 1); return a.x + (b.x - a.x) * t; }
  return gs[gs.length - 1].x;
};
export function pisteMid(S, y) {
  const gs = S.gates || [], k = Math.round(y / 3), last = gs.length ? gs[gs.length - 1].y : -1e9;
  let m = MIDS.get(S); if (!m || m.f !== GROOM.follow || m.b !== GROOM.bend) MIDS.set(S, m = { f: GROOM.follow, b: GROOM.bend, at: new Map() });
  if (m.at.has(k)) return m.at.get(k);
  let sum = 0, n = 0;
  for (let d = -60; d <= 60; d += 15) { const w = 1 - Math.abs(d) / 75; sum += gateX(gs, k * 3 + d) * w; n += w; }
  const v = clamp(50 + GROOM.follow * (sum / n - 50) + GROOM.bend * fbm1(k * 3 / 150, 41.3), 36, 64);
  if (k * 3 + 60 < last) m.at.set(k, v);
  return v;
}
export function groomEnd(S) { const h = S.mode === 'course' && (S.herds || []).find(q => !q.band); return h ? [h.come - 34, h.come + 44] : null; }
export function groomAt(S, y, like = 1) {
  if (!GROOM.on) return 1;
  if (S.mode === 'course') {
    const v = LEVEL[GROOM.courses[S.course] || 'groomed'], end = groomEnd(S), w = S.powders && S.powders[S.powders.length - 1];
    return end && y > (end[0] + end[1]) / 2 && !(w && y > w.y0 + 80) ? 0 : v;
  }
  if (S.mode === 'daily') return LEVEL[GROOM.daily[like] || 'groomed'];
  if (S.mode !== 'open') return 1;
  const gs = S.gates || [];
  if (!gs.length) return LEVEL[GROOM.open[0][1]];
  let n = null;
  for (let i = 0; i < gs.length; i++) if (gs[i].y >= y) { const a = gs[i - 1], b = gs[i]; n = a ? a.n + (b.n - a.n) * (y - a.y) / ((b.y - a.y) || 1) : b.n - (b.y - y) / 30; break; }
  if (n == null) { const L = gs[gs.length - 1]; n = L.n + (y - L.y) / 30; }
  let v = LEVEL[GROOM.open[0][1]];
  for (const [at, kind] of GROOM.open) v = v + (LEVEL[kind] - v) * clamp((n - at + 3) / 6, 0, 1);
  return v;
}
