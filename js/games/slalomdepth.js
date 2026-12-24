
import { roofUp } from './slalomroof.js';

export const DEPTH_READ = { lean: 1, near: 1, pull: 1, dolly: 1, settle: 1, haze: 1, tracks: 1, sun: 1, pop: 1, blue: 1 };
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
  pull: { k: 0.07, from: 32, to: 62, ease: 0.7 },
  dolly: { k: 0.12, least: 0.84 },
  settle: { land: 0.9, thump: 0.025, fall: 1.5, stumble: 0.5 },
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
  const L = LOOK.lean, c = -L.x * (X - W / 2) / W, d = 1 - L.y * (Y - H * L.cy) / H;
  g.transform(1, 0, c, d, 0, 0);
}
export const leanX = x => -LOOK.lean.x * (x - 50) / 100;

const CAM = new WeakMap();
export function cameraOf(S, o, u) {
  const out = { z: 1, dx: 0, dy: 0 };
  if (!S || !o || o.calm) { if (o && o.far) out.z = o.far; return out; }
  let z = 1;
  if (DEPTH.pull) {
    const L = LOOK.pull, go = S.started && !S.ended && !(S.down > 0);
    const want = go ? 1 - L.k * smooth(((S.speed || 0) - L.from) / (L.to - L.from)) : 1;
    const now = clock(), st = CAM.get(S);
    if (!st) CAM.set(S, { z: want, at: now }), z = want;
    else { const dt = clamp(now - st.at, 0, 0.1); st.at = now; st.z += (want - st.z) * Math.min(1, dt / L.ease); z = st.z; }
  }
  if (DEPTH.dolly && S.air > 0) {
    const T = S.flight ? S.flight.air : 0.6, a = Math.sin(Math.PI * Math.min(1, S.air / T));
    z *= 1 - LOOK.dolly.k * a * clamp(T / 0.7, 0.35, 1);
  }
  if (DEPTH.settle && S.time != null) {
    const L = LOOK.settle;
    const t = S.landAt != null ? S.time - S.landAt : 9;
    if (t >= 0 && t < 0.7) { const k = Math.exp(-t * 7); out.dy += L.land * u * k * Math.sin(t * 24); z *= 1 + L.thump * k * Math.sin(t * 18); }
    const f = S.fall;
    if (S.down > 0 && f && f.at != null) {
      const e = S.time - f.at;
      if (e >= 0 && e < 0.8) { const k = Math.exp(-e * 6) * Math.min(1, (f.v || 30) / 45); out.dy += L.fall * u * k * Math.sin(e * 26); out.dx += 0.6 * L.fall * u * k * Math.sin(e * 37 + 1); }
    }
    const s = S.stumble;
    if (s && s.at != null && !(S.down > 0)) {
      const e = S.time - s.at;
      if (e >= 0 && e < 0.45) out.dx += L.stumble * u * (s.side || 1) * Math.exp(-e * 9) * Math.sin(e * 40);
    }
  }
  out.dy += roofUp(S) * u * LOOK.roof;
  out.z = Math.max(LOOK.dolly.least, z) * (o.far || 1);
  return out;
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
export function drawNear(g, W, H, u, S, y, Ys, t, snowing, dark) {
  if (!DEPTH.near || !S) return;
  const N = LOOK.near, seed = ((S.course || 0) * 7.7 + ((S.seed || 0) % 97) * 0.37 + (S.mode === 'open' ? 31 : 0)) % 1000;
  const pass = (by, cell, f) => {
    const y0 = y - (Ys + 40 * u) / (u * by), y1 = y + (H - Ys + 40 * u) / (u * by);
    for (let j = Math.floor(y0 / cell); j * cell <= y1; j++) f(j, Ys + (j * cell + hash(j * 1.7 + seed) * cell * 0.5 - y) * u * by);
  };
  g.save();
  g.imageSmoothingEnabled = true;
  if (N.wisp > 0 && !(S.canyons || []).length) pass(1.25, 140, (j, Y) => {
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
