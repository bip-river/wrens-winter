
export const DEPTH_READ = { lean: 1, near: 1, leap: 1, haze: 1, tracks: 1, sun: 1, pop: 1, blue: 1 };
export const DEPTH = { ...DEPTH_READ };
export const DEPTH_GEN = { n: 0 };
export const setDepth = o => { Object.assign(DEPTH, o); DEPTH_GEN.n++; return DEPTH; };
try {
  const v = globalThis.localStorage && localStorage.getItem('slalom:dev:depth');
  if (v && v[0] === '{') Object.assign(DEPTH, JSON.parse(v));
} catch {  }

export const LOOK = {
  roof: 0.8,
  lean: { x: 0.3, y: 0.3, cy: 0.42 },
  eye: null,
  leap: { k: 0.07, from: 0.75, to: 1.2, least: 0.84 }, rise: 8, with: 8,
  haze: { a: 0.3, reach: 0.3, day: { rgb: [236, 242, 249] }, night: { a: 0.2, rgb: [150, 170, 200] } },
  tracks: 1.7, sun: 1.35, sunLow: 1.15, moon: { a: -0.75, k: 1.9, alpha: 0.8 }, pop: 1.8, blue: 0.26,
  near: { wisp: 0.22, flake: 0.5, night: 0.08 },
};

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = q => { q = clamp(q, 0, 1); return q * q * (3 - 2 * q); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clock = () => (typeof performance !== 'undefined' ? performance.now() / 1000 : 0);
const canvasOf = (w, h) => typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w, h)
  : typeof document !== 'undefined' ? Object.assign(document.createElement('canvas'), { width: w, height: h }) : null;

export function lean(g, X, Y, W, H) {
  const L = LOOK.lean, E = LOOK.eye, c = E ? (E.x - X) / E.up : -L.x * (X - W / 2) / W, d = E ? 1 + (E.y - Y) / E.up : 1 - L.y * (Y - H * L.cy) / H;
  g.transform(1, 0, c, d, 0, 0);
}
export const leanX = x => -LOOK.lean.x * (x - 50) / 100;

export function cameraOf(S, o) {
  let z = 1; const L = LOOK.leap, T = S && S.air > 0 && S.flight ? S.flight.air : 0;
  if (DEPTH.leap && T > L.from && !o.calm && !(S.world && S.world.ownEye)) z -= L.k * smooth((T - L.from) / (L.to - L.from)) * Math.sin(Math.PI * Math.min(1, S.air / T)) ** 2;
  return { z: Math.max(L.least, z) * ((o && o.far) || 1) };
}
export const FOOT = 9;
const EYE = new WeakMap();
export function riseOf(S, want, live = true) {
  if (!live) return want;
  const now = clock(), q = EYE.get(S); if (!q || now < q.at) { EYE.set(S, { at: now, h: want, v: 0, want, y: S.y }); return want; }
  if (Math.abs(S.y - q.y) > FOOT && Math.abs(want - q.want - (S.y - q.y)) < FOOT) q.h += want - q.want; q.want = want; q.y = S.y;
  let t = Math.min(0.25, now - q.at); q.at = now; const w = LOOK.rise;
  for (; t > 0; t -= 1 / 120) { const d = Math.min(t, 1 / 120); q.v += (w * w * (want - q.h) - 2 * w * q.v) * d; q.h += q.v * d; }
  return q.h;
}

const WITH = new WeakMap();
export function goWith(S, y) {
  const now = clock(), q = WITH.get(S); if (!q || now < q.at || Math.abs(y - q.y) > FOOT) { WITH.set(S, { at: now, y, was: y, v: 0, new: true }); return y; }
  const all = now - q.at; if (all <= 0) return q.y;
  const vy = (y - q.was) / all, w = LOOK.with; if (q.new) { q.v = vy; q.new = false; }
  let at = q.was; for (let t = Math.min(0.25, all); t > 0; t -= 1 / 240) { const d = Math.min(t, 1 / 240); at += vy * d; q.v += (w * w * (at - q.y) + 2 * w * (vy - q.v)) * d; q.y += q.v * d; }
  q.at = now; q.was = y; return q.y;
}

export function drawHaze(g, W, H, dark) {
  if (!DEPTH.haze) return;
  const L = LOOK.haze, n = smooth((dark - 0.25) / 0.5), a = L.a + (L.night.a - L.a) * n, R = H * L.reach;
  const c = [0, 1, 2].map(i => Math.round(L.day.rgb[i] + (L.night.rgb[i] - L.day.rgb[i]) * n)).join(',');
  const gr = g.createLinearGradient(0, 0, 0, R);
  gr.addColorStop(0, `rgba(${c},${a.toFixed(3)})`);
  gr.addColorStop(0.45, `rgba(${c},${(a * 0.3).toFixed(3)})`);
  gr.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, W, R);
}

const SPR = new Map();
function soft(kind) {
  if (SPR.has(kind)) return SPR.get(kind);
  const c = canvasOf(64, 64);
  if (!c) return null;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  if (kind === 'flake') { gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(0.55, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); }
  else { gr.addColorStop(0, 'rgba(246,249,252,1)'); gr.addColorStop(0.6, 'rgba(246,249,252,.45)'); gr.addColorStop(1, 'rgba(246,249,252,0)'); }
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  SPR.set(kind, c);
  return c;
}
export function drawNear(g, W, H, u, S, y, Ys, t, snowing, dark, cloud = true) {
  if (!DEPTH.near || !S) return;
  const N = LOOK.near, seed = ((S.course || 0) * 7.7 + ((S.seed || 0) % 97) * 0.37 + (S.mode === 'open' ? 31 : 0)) % 1000;
  const pass = (by, cell, f) => {
    const y0 = y - (Ys + 40 * u) / (u * by), y1 = y + (H - Ys + 40 * u) / (u * by);
    for (let j = Math.floor(y0 / cell); j * cell <= y1; j++) f(j, Ys + (j * cell + hash(j * 1.7 + seed) * cell * 0.5 - y) * u * by);
  };
  g.save();
  g.imageSmoothingEnabled = true;
  if (N.wisp > 0 && cloud) pass(1.25, 140, (j, Y) => {
    if (hash(j * 3.9 + seed) > N.wisp) return;
    const sp = soft('wisp'), cx = W * (hash(j * 2.3 + seed) * 1.4 - 0.2) + Math.sin(t * 0.15 + j) * 12 * u, rw = W * 0.45, rh = 4.5 * u;
    g.globalAlpha = 0.13 + (N.night - 0.13) * smooth(dark);
    g.drawImage(sp, cx - rw, Y - rh, rw * 2, rh * 2);
  });
  if (N.flake > 0 && snowing > 0.05) pass(2.4, 22, (j, Y) => {
    if (hash(j * 4.4 + seed) > N.flake * Math.min(1, snowing * 1.5)) return;
    const sp = soft('flake'), r = (1.6 + 1.6 * hash(j * 8.3 + seed)) * u, x = W * hash(j * 9.7 + seed) + Math.sin(t * 0.8 + j) * 4 * u;
    g.globalAlpha = (dark > 0.5 ? 0.18 : 0.32) * (0.6 + 0.4 * hash(j * 2.9 + seed));
    g.drawImage(sp, x - r, Y - r, r * 2, r * 2);
  });
  g.restore();
}
