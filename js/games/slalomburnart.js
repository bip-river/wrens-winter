import { keep } from './slalompalette.js';
import { snowGlints } from './slalomglints.js';
import { play } from '../core/sfx.js';
import { LOOK, lean } from './slalomdepth.js';
import { openPictures } from './slalompictures.js';
import { bell } from './slalomsong.js';
import { PICS, LAY as G } from './slalomburnlay.js';
import { BODIES, BURN, GIANT, STANDS, TREES, by, moving, pose, rimAt, side } from './slalomburn.js';
import { resting } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const snd = f => { try { f(); } catch {  } };
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });

const SUN = [2.05, 0.5];
const TOSUN = (() => { const l = Math.hypot(SUN[0], SUN[1], 1); return [-SUN[0] / l, -SUN[1] / l, 1 / l]; })();
const SHADE = 'rgb(62,79,157)';
export const SNOW = '#8d6d8b';
const PACE = { was: 0, gap: 0.016, slow: false }, lite = () => PACE.slow;
const paced = now => { const q = now - PACE.was; PACE.was = now; if (q > 0.004 && q < 0.2) PACE.gap += (q - PACE.gap) * 0.03; if (PACE.gap > 0.0222) PACE.slow = true; };

const SOFT = {};
function soft(name) {
  if (SOFT[name] || typeof document === 'undefined') return SOFT[name];
  const c = canvas(64, 64), q = c.getContext('2d'), [r, g, b] = { warm: [236, 200, 200], shade: [40, 50, 110], glow: [255, 112, 30], hot: [255, 196, 110], light: [255, 140, 52] }[name];
  keep(() => { const f = q.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, `rgba(${r},${g},${b},.95)`); f.addColorStop(0.5, `rgba(${r},${g},${b},.46)`); f.addColorStop(1, `rgba(${r},${g},${b},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); }, null, []);
  return (SOFT[name] = c);
}
const dab = (g, im, x, y, rx, ry = rx) => im && g.drawImage(im, x - rx, y - ry, 2 * rx, 2 * ry);
const DARK = {};
function sheetOf(name) {
  const s = openPictures(PICS).s; if (name[1] !== 'd') return s[name] && s[name].im; if (DARK[name]) return DARK[name]; const im = s['xb' + name[2]]; if (!im) return null; const c = canvas(im.im.naturalWidth || im.im.width, im.im.naturalHeight || im.im.height), q = c.getContext('2d');
  keep(() => { q.drawImage(im.im, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(52,34,34,.42)'; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'multiply'; q.fillStyle = 'rgb(206,176,160)'; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'destination-in'; q.drawImage(im.im, 0, 0); }, null, []);
  return (DARK[name] = c);
}
const fxOf = name => G.fx[name[1] === 'd' ? 'xb' + name[2] : name];
function flip(g, name, x, y, k, e, u, a, wide = 1, step = false) {
  const f = fxOf(name), im = f && sheetOf(name); if (!im || a < 0.01) return; const at = e * f.fps, i = Math.floor(at), q = at - i, n = f.n, w = f.w / f.u * k * u * wide, h = f.h / f.u * k * u, X = x - f.ox / f.u * k * u * wide, Y = y - f.oy / f.u * k * u, a0 = g.globalAlpha;
  const one = (j, b) => { if (b < 0.01 || (!f.loop && j >= n)) return; j = ((j % n) + n) % n; g.globalAlpha = a0 * clamp(b, 0, 1); g.drawImage(im, j % f.c * f.w, Math.floor(j / f.c) * f.h, f.w, f.h, X, Y, w, h); };
  if (step || lite()) one(i, a); else { one(i, a * (1 - q) / (1 - 0.75 * Math.min(1, a) * q)); one(i + 1, a * q); } g.globalAlpha = a0;
}

const TOPS = [[1, 0.88], [1, 0.86], [0.86, 0.62], [1, 0.88], [0.93, 0.74], [1, 0.86], [0.8, 0.55], [1, 0.84]];
const styleOf = t => (t.giant ? { K: BARE, top: 0.985, thin: 0.42 } : { K: G.kinds[t.k], top: TOPS[t.k][0], thin: TOPS[t.k][1] }), BARE = { ...G.kinds[7], bend: [0, 0], wob: 0.2, br: [[0.3, 3.5, 0.05, 0.2, 0.11], [0.38, 0.5, 0.12, 0.5, 0.12], [0.44, 2.7, 0.08, 0.3, 0.13], [0.52, 3.3, 0.17, 0.55, 0.14], [0.57, 5.9, 0.06, 0.2, 0.12], [0.63, 0.2, 0.18, 0.4, 0.15], [0.68, 2.2, 0.07, 0.3, 0.12], [0.73, 3.6, 0.13, 0.35, 0.15], [0.79, 0.7, 0.09, 0.2, 0.14], [0.84, 2.9, 0.15, 0.1, 0.17], [0.89, 6.1, 0.12, 0, 0.18], [0.94, 3.9, 0.06, -0.2, 0.16]] };
const half = (r, f, k = 0.86) => r * ((k < 0.6 ? 0.3 : 0.55) * Math.exp(-f * 30) + (1 - k * f) ** 0.9);
const mid = (K, H, f) => { const w = (K.wob ?? 1) * H; return [K.bend[0] * H * f * f + 0.012 * w * Math.sin(f * 5 + K.s), K.bend[1] * H * f * f + 0.01 * w * Math.sin(f * 4 + 2 * K.s), f * H]; };
const unit = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const EYE = [0, Math.SQRT1_2, Math.SQRT1_2];
function placed(p, H, a, b, roll = 0, whip = null) {
  const d = [p[3] - p[0], p[4] - p[1], p[5] - p[2]], L = Math.hypot(...d) || 1, T = [d[0] / L, d[1] / L, d[2] / L], w = [-T[1], T[0], 0], c = 1 / (1 + Math.max(-0.95, T[2])), cr = Math.cos(roll), sr = Math.sin(roll), z0 = -a * H, span = (b - a) * H;
  return ([p0, q0, h]) => { const u = p0 * cr - q0 * sr, v = p0 * sr + q0 * cr, wv = (w[0] * u + w[1] * v) * c, k = (h + z0) / span, W = whip ? k * k : 0; return [p[0] + d[0] * k + u * T[2] + w[0] * wv + (whip ? whip[0] * W : 0), p[1] + d[1] * k + v * T[2] + w[1] * wv + (whip ? whip[1] * W : 0), Math.max(-0.4, p[2] + d[2] * k + w[0] * v - w[1] * u + (whip ? whip[2] * W : 0))]; };
}
const upright = (x, y) => ([p, q, h]) => [x + p, y + q, h];
function sunOn(d) { const T = unit(d), n = unit(EYE.map((v, i) => v - T[i] * dot(EYE, T))), b = cross(n, T); return [dot(TOSUN, b), dot(TOSUN, n)]; }
const BARK = { w: 48, h: 768, per: 24 }, BARKS = {};
const BIG = { w: 160, h: 1152 }, LIMB = [['#2c2227', '#231b24', '178,110,96'], ['#5d5158', '#453c49', '226,176,152'], ['#4a332e', '#33242a', '210,136,104'], ['#3b2a2a', '#271d26', '214,140,106']];
function barkOf(kind) {
  if (kind === 3) return openPictures(PICS).s.old?.im; const im = openPictures(PICS).s.bark; if (!im) return null; if (!kind) return im.im; if (BARKS[kind]) return BARKS[kind]; const c = canvas(BARK.w * 4, BARK.h), q = c.getContext('2d');
  keep(() => { q.drawImage(im.im, 0, 0, c.width, c.height); q.globalCompositeOperation = kind === 1 ? 'screen' : 'color-dodge'; q.fillStyle = kind === 1 ? 'rgb(84,76,84)' : 'rgb(66,44,34)'; q.fillRect(0, 0, 3 * BARK.w, BARK.h); q.globalCompositeOperation = kind === 1 ? 'overlay' : 'screen'; q.fillStyle = kind === 1 ? 'rgb(150,138,140)' : 'rgb(34,19,13)'; q.fillRect(0, 0, 3 * BARK.w, BARK.h); }, null, []);
  return (BARKS[kind] = c);
}
const LITS = new Map();
function litBark(im, kind, B, side, face) {
  const s = Math.round(14 * (Math.abs(side) > 0.08 ? clamp(Math.abs(side) * 1.1, 0, 1) * (1 - 0.5 * Math.max(0, face)) : 0)), f = Math.round(14 * (face > 0.08 ? clamp(face * 0.95, 0, 1) : 0)), key = `${kind}:${side > 0 ? -s : s}:${f}`, was = LITS.get(key); if (was) { LITS.delete(key); LITS.set(key, was); return was; }
  const c = canvas(B.w, B.h), q = c.getContext('2d'); keep(() => { const lay = k => q.drawImage(im, k * B.w, 0, B.w, B.h, 0, 0, B.w, B.h); lay(2); if (f) { q.globalAlpha = f / 14; lay(1); } if (s) { q.globalAlpha = s / 14; if (side > 0) q.setTransform(-1, 0, 0, 1, B.w, 0); lay(0); } }, null, []);
  LITS.set(key, c); if (LITS.size > 90) LITS.delete(LITS.keys().next().value); return c;
}
function trunk(g, im, t, st, at, see, u, { top = st.top, from = 0, n = 12, limbs = true, skip = 0, hot = null, only = false } = {}) {
  const H = t.H, K = st.K, P = [], D = [], col3 = LIMB[t.bark || 0], big = t.bark === 3, BK = big ? BIG : BARK;
  for (let i = 0; i <= n; i++) { const f = lerp(from, top, from > 0.02 ? i / n : (i / n) ** 1.4), p = at(mid(K, H, f)); P.push([...see(p), half(t.r, f, st.thin), f]); D.push(p); }
  const limb = front => { for (let j = 0; j < K.br.length; j += 1 + skip) { const [h, a, l, d, rr] = K.br[j]; if (h > top - 0.01 || h < from + 0.004) continue; const m = mid(K, H, h), c = Math.cos(a), s = Math.sin(a), L = l * H * (0.75 + 0.25 * t.r / 2), o = at(m), e = at([m[0] + c * L, m[1] + s * L, m[2] - 0.75 * d * L]), q = at([m[0] + c * L * 0.5, m[1] + s * L * 0.5, m[2] - 0.45 * d * L]);
      if ((dot([e[0] - o[0], e[1] - o[1], e[2] - o[2]], EYE) > 0) !== front) continue;
      const A = see(o), E = see(e), Q = see(q), sun = dot(unit([e[0] - o[0], e[1] - o[1], e[2] - o[2]]), TOSUN), wide = Math.max(0.12 * u, 0.85 * rr * t.r * u * (1 - 0.55 * h)), len = Math.hypot(E[0] - A[0], E[1] - A[1]) || 1, nx = -(E[1] - A[1]) / len * wide, ny = (E[0] - A[0]) / len * wide;
      const spike = (k, dx, dy) => { g.beginPath(); g.moveTo(A[0] + nx * k + dx, A[1] + ny * k + dy); g.quadraticCurveTo(Q[0] + 0.7 * nx * k + dx, Q[1] + 0.7 * ny * k + dy, E[0], E[1]); g.quadraticCurveTo(Q[0] - 0.7 * nx * k + dx, Q[1] - 0.7 * ny * k + dy, A[0] - nx * k + dx, A[1] - ny * k + dy); g.fill(); };
      g.fillStyle = col3[front ? 0 : 1]; spike(1, 0, 0); if (sun > -0.2) { g.fillStyle = `rgba(${col3[2]},${(0.25 + 0.4 * clamp(sun + 0.2, 0, 1)).toFixed(2)})`; spike(0.42, -0.3 * wide, -0.4 * wide); } } };
  g.lineCap = 'round'; if (limbs && !only) limb(false);
  const off = (t.i * 97) % 120, order = dot([D[n][0] - D[0][0], D[n][1] - D[0][1], D[n][2] - D[0][2]], EYE) >= 0 ? 1 : -1;
  for (let j = 0; j < n; j++) {
    const i = order > 0 ? j : n - 1 - j, [x0, y0, r0, f0] = P[i], [x1, y1, r1, f1] = P[i + 1], len = Math.hypot(x1 - x0, y1 - y0), w = (r0 + r1) * u;
    if (len < 0.9 * w && !only) { g.fillStyle = '#1d181d'; const T = unit([D[i + 1][0] - D[i][0], D[i + 1][1] - D[i][1], D[i + 1][2] - D[i][2]]), r = (order > 0 ? r1 : r0) * u; g.beginPath(); g.ellipse(order > 0 ? x1 : x0, order > 0 ? y1 : y0, r, r * Math.max(0.35, Math.abs(dot(T, EYE)) ** 2), Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, 0, 7); g.fill(); }
    const [side, face] = sunOn([D[i + 1][0] - D[i][0], D[i + 1][1] - D[i][1], D[i + 1][2] - D[i][2]]), v0 = off + f0 * H / t.r * BARK.per * 0.82, v1 = off + f1 * H / t.r * BARK.per * 0.82, dv = big ? (f1 - f0) * BK.h * (1 + 0.2 * u / Math.max(len, 0.2 * u)) : Math.max(1, v1 - v0), sv = big ? clamp((1 - f1) * BK.h - 0.14 * u / len * dv, 0, BK.h - dv) : clamp(BARK.h - v1 % BARK.h, 0, BARK.h - dv);
    g.save(); g.translate(x0, y0); g.rotate(Math.atan2(x1 - x0, y0 - y1)); const box = [-w / 2, -len - 0.14 * u, w, len + 0.2 * u], a0 = g.globalAlpha;
    if (!im) { g.fillStyle = '#231d22'; if (!only) g.fillRect(...box); g.restore(); continue; }
    if (!only) g.drawImage(litBark(im, t.bark || 0, BK, side, face), 0, sv, BK.w, dv, ...box);
    const q = hot ? hot((f0 + f1) / 2) : 0; if (q > 0.02) { g.globalCompositeOperation = 'lighter'; for (let v = q; v > 0.02; v -= 1) { g.globalAlpha = a0 * Math.min(1, v); g.drawImage(im, 3 * BK.w, sv, BK.w, dv, ...box); } }
    g.restore();
  }
  if (limbs && !only) limb(true);
  return P;
}
const HEAPS = [];
function heap(k) {
  if (HEAPS[k] || typeof document === 'undefined') return HEAPS[k];
  const c = canvas(128, 80), q = c.getContext('2d');
  keep(() => {
    const f = q.createLinearGradient(0, 0, 128, 0); f.addColorStop(0, 'rgba(158,120,146,0)'); f.addColorStop(0.24, 'rgba(172,128,146,1)'); f.addColorStop(0.5, 'rgba(134,106,144,1)'); f.addColorStop(0.7, 'rgba(72,76,140,1)'); f.addColorStop(1, 'rgba(52,64,126,0)');
    const pt = i => { const v = i / 9 * 2 - 1; return [64 + 62 * v, 46 - 22 * (1 - v * v) - 15 * hash(k * 5.3 + i * 3.1) * (1 - Math.abs(v))]; };
    q.fillStyle = f; q.beginPath(); q.moveTo(...pt(0)); for (let i = 1; i <= 9; i++) { const [ax, ay] = pt(i - 1), [bx, by_] = pt(i); q.quadraticCurveTo(ax, ay, (ax + bx) / 2, (ay + by_) / 2); } q.lineTo(...pt(9)); q.lineTo(126, 80); q.lineTo(2, 80); q.closePath(); q.fill();
    q.globalCompositeOperation = 'destination-in'; const d = q.createRadialGradient(64, 34, 14, 64, 34, 46); d.addColorStop(0, '#000'); d.addColorStop(0.35, 'rgba(0,0,0,.85)'); d.addColorStop(1, 'rgba(0,0,0,0)'); q.setTransform(1.35, 0, 0, 1, -22, 0); q.fillStyle = d; q.fillRect(-20, 0, 170, 80); const e = q.createLinearGradient(0, 42, 0, 66); e.addColorStop(0, '#000'); e.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = e; q.fillRect(-20, 0, 170, 80);
  }, null, []);
  return (HEAPS[k] = c);
}
function foot(g, x, y, r, seed, u) { const im = heap(seed % 5), h = Math.min(r, 4 * u) * 3.5; if (im) g.drawImage(im, x - 2.15 * r, y - 30 / 128 * h, 4.3 * r, 80 / 128 * h); }
function broken(g, x, y, r, dx, dy, seed, hot = 0, high = 1) {
  const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, O = soft('glow');
  for (let i = 0; i < 17; i++) { const q = 1 - 2 * ((i * 6) % 17) / 16, h = hash(seed * 3.1 + i), L = high * r * (0.15 + 0.75 * h * h) * (1.1 - 0.6 * Math.abs(q)), w = r * 0.13; g.fillStyle = (hot > 0.4 ? ['#2a1614', '#e06a1e', '#5a2012', '#1a1013', '#ffb04c'] : ['#6a4a40', '#a07a62', '#3a2a2c', '#c49a7c', '#57403c'])[Math.floor(5 * hash(seed + i * 7.7))]; const bx = x - uy * q * r * 0.9, by_ = y + ux * q * r * 0.9; g.beginPath(); g.moveTo(bx - uy * w - ux * 0.35 * r, by_ + ux * w - uy * 0.35 * r); g.lineTo(bx + ux * L, by_ + uy * L); g.lineTo(bx + uy * w - ux * 0.35 * r, by_ - ux * w - uy * 0.35 * r); g.fill(); }
  if (hot > 0.4 && O) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= 0.6 * Math.min(1, hot); dab(g, O, x, y, 1.7 * r); g.restore(); }
}

const lower = (x, y) => (y > rimAt(x) - 1 ? -G.cliff.high : 0);
function lands_([x, y, z]) { let h = Math.max(0, z), low = 0; if (y > G.cliff.y - 200) for (let i = 0; i < 5; i++) { low = lower(x + SUN[0] * h, y + SUN[1] * h); h = Math.max(0, h + 0.7 * (z - low - h)); } return [x + SUN[0] * h, y + SUN[1] * h - low]; }
function shadowPath(g, t, st, at, sx, sy, from, top, skip = 1) {
  const H = t.H, K = st.K, on = p => { const [x, y] = lands_(p); return [sx(x), sy(y)]; }, u = sx(1) - sx(0), P = [], n = 9; for (let i = 0; i <= n; i++) { const f = lerp(from, top, i / n); P.push([...on(at(mid(K, H, f))), half(t.r, f, st.thin) * u * 0.92]); }
  const L = [], R = []; P.forEach(([x, y, r], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * r, ny = (b[0] - a[0]) / l * r; L.push([x + nx, y + ny]); R.unshift([x - nx, y - ny]); });
  const cap = (i, j, [x0, y0]) => { const [x, y, r] = P[i], [x1, y1] = P[j], l = Math.hypot(x - x1, y - y1) || 1, ox = (x - x1) / l * r * 0.7, oy = (y - y1) / l * r * 0.7; return [0.5, 1.05, 1.57, 2.09, 2.64].map(q => { const c = Math.cos(q), o = Math.sin(q); return [x + (x0 - x) * c + ox * o, y + (y0 - y) * c + oy * o]; }); };
  [...L, ...cap(n, n - 1, L[n]), ...R, ...cap(0, 1, R[n])].forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath();
  for (let j = 0; j < K.br.length; j += 1 + skip) { const [h, a, l, d, rr] = K.br[j]; if (h > top || h < from) continue; const m = mid(K, H, h), M = l * H, A = on(at(m)), E = on(at([m[0] + Math.cos(a) * M, m[1] + Math.sin(a) * M, m[2] - 0.75 * d * M])), e = Math.hypot(E[0] - A[0], E[1] - A[1]) || 1, w = rr * t.r * u * 0.8, nx = -(E[1] - A[1]) / e * w, ny = (E[0] - A[0]) / e * w; g.moveTo(A[0] + nx, A[1] + ny); g.lineTo(E[0], E[1]); g.lineTo(A[0] - nx, A[1] - ny); }
}

const HIGH = 72, STILL = new Map(), SHADOWS = new Map(), WIDE = 30;
const model = (k, bark) => ({ H: HIGH, r: 2, i: k * 7 + bark, k, bark });
function stillOf(k, bark, layer = 0, cut = 0) {
  const key = [k, bark, layer, cut].join(), im = barkOf(layer ? 0 : bark); if (STILL.has(key) || !im) return STILL.get(key);
  const p = layer ? 7 : 10, tall = cut ? cut * HIGH + 7 : HIGH, wide = cut ? 14 : WIDE, c = canvas(wide * p, (tall + 5) * p), g = c.getContext('2d'), t = model(k, bark), st = styleOf(t), see = ([x, y, z]) => [(x + wide / 2) * p, (tall + 2 + y - z) * p];
  keep(() => { g.imageSmoothingQuality = 'high'; const P = trunk(g, im, t, st, upright(0, 0), see, p, { n: cut ? 7 : 24, ...(cut ? { top: cut } : {}), only: !!layer, hot: layer ? () => 1 : null }); if (!layer) { if (st.top < 0.99 || cut) { const n = P.length - 1; broken(g, P[n][0], P[n][1], P[n][2] * p, P[n][0] - P[n - 1][0], P[n][1] - P[n - 1][1], k + 3 + 40 * cut, 0, cut ? 2 : 2.4); } foot(g, wide / 2 * p, (tall + 2) * p, half(2, 0) * p, k, p); } else { g.globalCompositeOperation = 'destination-out'; const y = (tall + 2) * p, f = g.createLinearGradient(0, y - 4 * p, 0, y - 1.2 * p); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000'); g.fillStyle = f; g.fillRect(0, y - 4 * p, c.width, 9 * p); } }, null, []);
  const K = st.K, reach = K.br.reduce((q, [h, a, l]) => { if (h > (cut || st.top)) return q; const x = mid(K, HIGH, h)[0], e = x + Math.cos(a) * l * HIGH; return [Math.min(q[0], x - 2.2, e), Math.max(q[1], x + 2.2, e)]; }, [-6.4, 6.4]), a = Math.max(0, Math.floor((wide / 2 + reach[0] - 0.4) * p)), b = Math.min(c.width, Math.ceil((wide / 2 + reach[1] + 0.4) * p)), n = canvas(b - a, c.height), m = n.getContext('2d'); keep(() => m.drawImage(c, -a, 0), null, []);
  const s = { im: n, x: a / p - wide / 2, y: -tall - 2, w: (b - a) / p, h: tall + 5 }; STILL.set(key, s); return s;
}
function shadowOf(k) {
  if (SHADOWS.has(k)) return SHADOWS.get(k); const s = stillOf(k, 0); if (!s) return null; const c = canvas(s.im.width / 2, s.im.height / 2), g = c.getContext('2d'); keep(() => { g.drawImage(s.im, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-in'; g.fillStyle = SHADE; g.fillRect(0, 0, c.width, c.height); }, null, []); SHADOWS.set(k, { ...s, im: c }); return SHADOWS.get(k);
}
const REST = new Map();
resting(() => { LITS.clear(); STILL.clear(); SHADOWS.clear(); REST.clear(); });
function restOf(b, i, p, roll, u, cap) {
  const key = i, was = REST.get(key), q = Math.min(cap, u); if (was && was.p === p && was.u > 0.7 * q) { REST.delete(key); REST.set(key, was); return was; } const t = b.tree, st = styleOf(t), at = placed(p, t.H, b.a, b.b, roll), im = barkOf(t.bark); if (!im) return null;
  const m = 5, x0 = Math.min(p[0], p[3]) - 10, x1 = Math.max(p[0], p[3]) + 10, y0 = Math.min(p[1] - p[2], p[4] - p[5]) - 10, y1 = Math.max(p[1] - p[2], p[4] - p[5]) + m + 3, c = canvas((x1 - x0) * q, (y1 - y0) * q), g = c.getContext('2d');
  let P = null; keep(() => { g.imageSmoothingQuality = 'high'; P = drawBody(g, im, b, t, st, at, ([x, y, z]) => [(x - x0) * q, (y - z - y0) * q], q, 0, ss((12 - Math.max(p[2], p[5])) / 8)); }, null, []); const s = { im: c, x0, y0, w: x1 - x0, h: y1 - y0, p, u: q, P: P.map(([x, y, r, f]) => [x / q + x0, y / q + y0, r, f]) };
  if (t.fire && t.fire < 3) { const h = 0.7, e = canvas(c.width * h, c.height * h), k = e.getContext('2d'); keep(() => { k.setTransform(h, 0, 0, h, 0, 0); glowOn(k, P, q, f => Math.min(1, glowAt(t, f)), t); }, null, []); s.glow = e; }
  REST.set(key, s); if (REST.size > 34) REST.delete(REST.keys().next().value); return s;
}
const EMBER = 0.5;
function drawBody(g, im, b, t, st, at, see, u, hot, bed) {
  const top = Math.min(st.top, b.b), n = Math.max(5, t.giant ? Math.round(26 * (b.b - b.a)) : Math.min(14, Math.round(2 + t.H * (b.b - b.a) / 7))), P = trunk(g, im, t, st, at, see, u, { from: b.a, top, n, hot: hot > 0.02 ? f => (t.giant ? hot * Math.max(ss((0.36 - f) / 0.08), 0.8 * ss((1.3 * (t.lit || 0) - f) / 0.2)) : EMBER * hot * glowAt(t, f)) : null }), N = P.length - 1;
  if (st.top < 0.99 || b.b < 0.995) broken(g, P[N][0], P[N][1], P[N][2] * u, P[N][0] - P[N - 1][0], P[N][1] - P[N - 1][1] || -1, t.i + 3, b.b < 0.995 && b.b < st.top && t.fire ? 0.7 : 0, t.giant ? 4 : b.b < st.top ? 1.5 : 2.2);
  if (b.a > 0.002 || bed || at.off) broken(g, P[0][0], P[0][1], P[0][2] * u, P[0][0] - P[1][0], P[0][1] - P[1][1] || 1, t.i + 40, t.fire ? 0.7 : 0, 1.2);
  if (bed > 0.01) bedded(g, P, u, bed); return P;
}
const glowAt = (t, f) => (t.fire === 2 ? ss((0.92 - f) / 0.3) * (0.75 + 0.25 * Math.sin(f * 19 + t.i)) : ss((Math.sin(f * 9 + t.i * 1.7) + 0.35) / 0.8) * ss((0.8 - f) / 0.4));

function hollow(g, P0, u, k, hot, now, from = 0, to = 1, seed = 1) {
  const coals = openPictures(PICS).s.coals; if (k <= 0) return; const n0 = P0.length - 1, i0 = Math.round(from * n0), P = P0.slice(i0, Math.max(i0 + 3, Math.round(to * n0) + 1)); if (P.length < 3) return; const end = P.length - 1, N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(end, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), a0 = g.globalAlpha;
  const wide = i => clamp(Math.min(i / 1.5, (end - i) / 1.2 + 0.1), 0, 1) ** 0.5;
  const shape = (m, wob) => { g.beginPath(); const e = (i, s) => { const [x, y, r] = P[i], q = s * r * u * m * k * wide(i) * (1 + wob * (hash(i * 2.7 + s + seed) - 0.5)); return [x + N[i][0] * q, y + N[i][1] * q]; }; for (let i = 0; i <= end; i++) g[i ? 'lineTo' : 'moveTo'](...e(i, 1)); for (let i = end; i >= 0; i--) g.lineTo(...e(i, -1)); g.closePath(); };
  g.save(); g.lineJoin = 'round'; g.globalAlpha = a0; shape(0.84, 0.5); g.fillStyle = '#a5765f'; g.fill(); shape(0.74, 0.5); g.fillStyle = '#0c0709'; g.fill();
  shape(0.68, 0.45); g.clip();
  let v = 0; if (coals) for (let i = 0; i < end; i++) { const [x0, y0, r0] = P[i], [x1, y1, r1] = P[i + 1], len = Math.hypot(x1 - x0, y1 - y0) + 0.6, w = 0.7 * (r0 + r1) * u, dv = clamp(len / w * BARK.w, 1, BARK.h - 1); if (v + dv > BARK.h) v = 0; g.save(); g.translate(x0, y0); g.rotate(Math.atan2(x1 - x0, y0 - y1)); g.globalAlpha = a0; g.drawImage(coals.im, 0, BARK.h - v - dv, BARK.w, dv, -w / 2, -len, w, len); for (let f = hot * (0.5 + 0.2 * Math.sin(now * 5 - i * 0.9 + seed)); f > 0.02; f -= 1) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a0 * clamp(f, 0, 0.9); g.drawImage(coals.im, 0, BARK.h - v - dv, BARK.w, dv, -w / 2, -len, w, len); } g.restore(); v += dv; }
  g.restore();
}
function bedded(g, P, u, a) {
  const n = P.length - 1, L = [], M = 30, dir = Math.sign(P[n][0] - P[0][0]) || 1;
  for (let i = 0; i <= M; i++) { const f = (i / M) ** 1.2 * n, j = Math.min(n - 1, Math.floor(f)), q = f - j, l = Math.hypot(P[j + 1][0] - P[j][0], P[j + 1][1] - P[j][1]) || 1; L.push([lerp(P[j][0], P[j + 1][0], q), lerp(P[j][1], P[j + 1][1], q), lerp(P[j][2], P[j + 1][2], q) * u, -(P[j + 1][1] - P[j][1]) / l * dir, (P[j + 1][0] - P[j][0]) / l * dir, hash(i * 1.7), i / M]); }
  const a0 = g.globalAlpha, ribbon = (k, from, to, wave, color, alpha) => { g.globalAlpha = a0 * alpha * a; g.fillStyle = color; g.beginPath(); L.forEach(([x, y, r, nx, ny, h], i) => g[i ? 'lineTo' : 'moveTo'](x + nx * k * r * (from + wave * h), y + ny * k * r * (from + wave * h))); [...L].reverse().forEach(([x, y, r, nx, ny, h, f]) => { const w = Math.sin(Math.PI * clamp(f * 1.06, 0, 1)) ** 0.5; g.lineTo(x + nx * k * (r * from + (to - from + 0.5 * h) * r * w), y + ny * k * (r * from + (to - from + 0.5 * h) * r * w)); }); g.closePath(); g.fill(); };
  const side = L[M >> 1][3] < -0.25 ? 1 : -1, low = L[M >> 1][4] > 0.45; g.save(); g.lineJoin = 'round';
  ribbon(low ? 1 : -side, 0.42, 1.5, 0.4, 'rgb(62,72,136)', 0.6); ribbon(low ? 1 : -side, 0.5, 1.15, 0.42, 'rgb(88,86,146)', 0.9);
  if (!low) { ribbon(side, 0.5, 1.5, 0.4, 'rgb(150,114,146)', 0.55); ribbon(side, 0.55, 1.15, 0.42, 'rgb(178,134,148)', 0.95); }
  g.restore();
}

const INFO = BODIES.map((b, i) => {
  const o = { i, t: b.tree, fire: b.tree.fire || 0, go: null, land: null, lands: [] };
  for (const [k, , , foot_, keys] of b.tr) { const n = foot_ ? 4 : 7; for (let j = n; j < keys.length && !o.go; j += n) if (Math.hypot(...[1, 2, 3].map(q => (keys[j + n - q] - keys[n - q]) / 20)) > 2.5) o.go = [k, keys[j] / 20]; }
  STANDS.forEach((s, k) => s.ev.forEach(e => { if ((e[1] === 'land' || e[1] === 'butt') && e[2] === i) { o.lands.push([k, e[0], e[1], e[3], e[4], e[5]]); if (e[1] === 'land' && !o.land) o.land = [k, e[0]]; } })); if (!o.land && o.lands[0]) o.land = o.lands[0];
  const h = q => hash(i * 7.3 + q); o.split = [b.b - b.a > 0.7 ? 0.06 + 0.14 * h(1) : 0.05, b.b - b.a > 0.7 ? 0.52 + 0.3 * h(2) : 0.9]; o.first = b.tr[0] ? b.tr[0][1] : 0; return o;
});
const since = (W, q, t) => (q && W.at[q[0]] != null ? t - W.at[q[0]] - q[1] : -1);
const flick = (t, k) => 1 + 0.12 * Math.sin(t * 7.3 + k * 2.1) + 0.08 * Math.sin(t * 13.1 + k * 5.3);
function heat(W, q, R) {
  if (!q.fire) return 0; const f = flick(R.now, q.i), e = since(W, q.land, R.d), go = since(W, q.go, R.d);
  if (q.fire === 3) return e < 0 ? 0 : (0.35 + 1.1 * Math.exp(-1.6 * e)) * f; const v = q.fire === 2 ? 0.8 : 0.42; return (v + (e >= 0 ? 1.1 * Math.exp(-1.7 * e) : go > 0 ? 0.35 * ss(go) : 0)) * f;
}

const RUNS = new WeakMap();
function runOf(S, o) {
  const t = (S.time || 0) + (o.stop ? o.stop.t : 0); let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, seen: S.world.ev.length, bits: [], puffs: [], due: {}, shown: -1, jolt: -9, hard: 0, flash: [], row: 0, P: new Map(), W: new Map(), roll: new Map() });
  if (t !== R.t) { R.dt = Math.min(0.05, Math.max(0, t - R.t)); R.t = t; R.n++; }
  const d = t - (o.back || 0); if (d !== R.d) R.P.clear(); R.x = o.x; R.y = o.y; R.d = d; R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  return see(S, R);
}
const at = (S, R, i) => { let p = R.P.get(i); if (p === undefined) R.P.set(i, p = pose(S.world, BODIES[i], R.d)); return p; };
const bits = (R, n, f) => { for (let j = 0; j < n; j++) { const q = f(Math.random(), Math.random(), j); R.bits.push({ ...q, at: R.d + (q.wait || 0) }); } };
const every = (R, key, n, f) => { let q = (R.due[key] || 0) + n * R.dt; while (q >= 1) { q--; bits(R, 1, f); } R.due[key] = q; };
function placeOf(b, t) { const e = t - b.at, q = b.drag ? (1 - Math.exp(-b.drag * e)) / b.drag : e; return [b.x + b.vx * q + (b.sway ? b.sway * Math.sin(e * 5 + b.x) : 0), b.y + b.vy * q, Math.max(0, b.z + b.vz * q - 0.5 * (b.g || 0) * e * e), e / b.life]; }
const outAt = b => ({ ...b, life: Math.min(b.life, 0.08 + (b.vz + Math.sqrt(Math.max(0, b.vz * b.vz + 2 * b.g * b.z))) / (b.g || 1e-3)) });
const spark = (x, y, vx, vy, vz, h, o) => outAt({ x, y, z: 0.6, vx, vy, vz, r: 0.13 + 0.2 * h * h, life: 0.45 + 0.75 * h, g: 46, drag: 1.1, a: 1, fire: 1, ...o });
const flash = (R, x, y, r, k) => R.flash.push({ x, y, r, k, at: R.d });
const puff = (R, name, x, y, z, k, a, o = {}) => R.puffs.push({ name, x, y, z, k, a, at: R.d + (o.wait || 0), from: o.from || 0, wide: o.wide || 1, pace: o.pace || 1, up: o.up || 0, ...(o.dark ? { dark: 1 } : {}) });

const TUNE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
function see(S, R) {
  if (R.shown === R.n) return R; R.shown = R.n; const W = S.world, E = W.ev;
  for (; R.seen < E.length; R.seen++) { const e = E[R.seen]; if (R.t - e[0] <= 1.5) happen(S, R, e); }
  if (R.dt > 0) {
    BODIES.forEach((b, i) => {
      const q = INFO[i]; if (b.lo - 20 > R.y + 190 || b.hi + 20 < R.y - 90) return; const go = since(W, q.go, R.d), e = since(W, q.land, R.d), falling = moving(W, b, R.d) && go > 0; if (!q.fire && !falling) return; const p = at(S, R, i); if (!p) return; const H = q.t.H * (b.b - b.a), on = s => [lerp(p[0], p[3], s), lerp(p[1], p[4], s), lerp(p[2], p[5], s)];
      if (falling && q.fire && q.fire < 3) {
        every(R, 'f' + i, (q.fire === 2 ? 60 : 22) * H / 70, (h, h2) => { const [x, y, z] = on(0.15 + 0.8 * h); return spark(x, y, 12 * (h2 - 0.5), 8 * (h2 - 0.4), 4 + 8 * h2, h2, { z, g: 5, life: 0.5 + 0.9 * h, drag: 1.8 }); });
        if (e < 0 || e > 0.4) { R.due['p' + i] = (R.due['p' + i] || 0) + R.dt * (q.fire === 2 ? 7 : 4); if (R.due['p' + i] > 1) { R.due['p' + i] = 0; const h = Math.random(), [x, y, z] = on(0.25 + 0.7 * h); puff(R, 'xb' + (1 + Math.floor(3 * Math.random())), x, y, z, 0.5 + 0.35 * h, 0.4, { from: 1.1 + 0.5 * Math.random(), pace: 0.7, up: 5 }); } }
      }
      if (falling && go < 0.7) every(R, 'c' + i, 16, (h, h2) => ({ x: b.tree.x + (h - 0.5) * 3 * b.tree.r, y: b.tree.y + 0.5, z: 1 + b.a * b.tree.H, vx: 26 * (h2 - 0.5), vy: 10 * h, vz: 14 + 22 * h2, r: 0.2 + 0.3 * h, g: 60, life: 0.6, a: 1, wood: 1 }));
      if (q.fire && (q.fire < 3 || e > 0)) every(R, 'm' + i, (q.fire === 2 ? 7 : q.fire === 3 ? 6 : 1.6) * (e > 0 && e < 3 ? 2.5 : 1), (h, h2) => { const [x, y, z] = on(q.fire === 3 ? lerp(q.split[0], q.split[1], h) : 0.1 + 0.8 * h); return spark(x, y, 4 + 5 * (h2 - 0.5), -1, 6 + 8 * h2, h2, { z, g: -4, life: 0.9 + 1.3 * h, drag: 0.8, sway: 0.7 }); });
    });
    every(R, 'air', 4, (h, h2) => spark(100 * h, R.y - 60 + 190 * h2, 6 + 4 * (h2 - 0.5), -2 - 3 * h, 2, h2, { g: 0, life: 2.4, r: 0.1 + 0.1 * h2, sway: 1.4, a: 0.7, drag: 0.4 }));
  }
  R.flash = R.flash.filter(f => R.d - f.at < 1.4); R.bits = R.bits.filter(b => R.d - b.at < b.life); if (R.bits.length > 760) R.bits.splice(0, R.bits.length - 760); R.puffs = R.puffs.filter(q => R.d - q.at < (fxOf(q.name) ? (fxOf(q.name).n / fxOf(q.name).fps - q.from) / q.pace : 0)); return R;
}
function crash(S, R, i, v) {
  const b = BODIES[i], q = INFO[i], p = pose(S.world, b, R.d + 0.05) || at(S, R, i); if (!p) return; const len = q.t.H * (b.b - b.a), big = clamp(Math.sqrt(q.t.r * len / 110) * clamp(v / 110, 0.55, 1.25), 0.35, 1.9), dx = (p[3] - p[0]) / len, dy = (p[4] - p[1]) / len, sd = [-dy, dx], on = s => [lerp(p[0], p[3], s), lerp(p[1], p[4], s)], n = Math.round(len / 5 * big), across = Math.abs(dx) > 0.6, giant = q.t.giant;
  if (across) { const [x, y] = on(0.56); puff(R, 'xs' + (1 + i % 2), x, y + 1, 0, 0.95 * big, 0.95, { wide: clamp(len * Math.abs(dx) / (36 * big), 0.5, 2.2) }); if (giant) { const [x2, y2] = on(0.3); puff(R, 'xs2', x2, y2 + 1, 0, 1.3, 0.9, { wait: 0.05 }); } }
  else for (const s of [0.35, 0.65, 0.95]) { const [x, y] = on(s); puff(R, 'xs' + (1 + (i + Math.round(s * 10)) % 2), x, y + 1, 0, 0.62 * big * (0.7 + 0.4 * s), 0.9, { wide: 0.75, wait: 0.03 * (1 - s) }); }
  bits(R, 3 * n, (h, h2, j) => { const e = j % 2 ? 1 : -1, w = 14 + 40 * h2, [x, y] = on(0.1 + 0.9 * h); return { x, y, z: 0.4, vx: sd[0] * e * w + 10 * (Math.random() - 0.5), vy: sd[1] * e * w * 0.85 + 8 * (Math.random() - 0.5), vz: 14 + 30 * Math.random(), r: 0.16 + 0.3 * h2, g: 46, life: 0.55 + 0.6 * h, a: 0.95, drag: 0.7 }; });
  bits(R, 2 * n, (h, h2, j) => { const e = j % 2 ? 1 : -1, w = 10 + 30 * h2, [x, y] = on(0.15 + 0.85 * h); return { x, y, z: 1.5, vx: sd[0] * e * w + 16 * (h - 0.5), vy: sd[1] * e * w + 12 * (h - 0.5), vz: 12 + 26 * Math.random(), r: 0.18 + 0.4 * h2 * h2, g: 60, life: 0.7 + 0.4 * h, a: 1, wood: 1, drag: 0.4 }; });
  if (!q.fire) return; const hid = q.fire === 3, many = hid ? 5 : q.fire === 2 ? 3 : 1.4, [s0, s1] = hid ? q.split : [0.1, 0.9];
  bits(R, Math.round(many * n), (h, h2, j) => { const e = j % 2 ? 1 : -1, w = 10 + 46 * h2 * h2, [x, y] = on(lerp(s0, s1, h)); return spark(x, y, sd[0] * e * w + 14 * (h - 0.5), sd[1] * e * w * 0.8 + 10 * (h2 - 0.3), (14 + 40 * Math.random()) * Math.sqrt(big), h2, { life: 0.6 + 1.0 * h2 }); });
  bits(R, Math.round(0.4 * many * n), (h, h2) => { const [x, y] = on(lerp(s0, s1, h)); return spark(x, y, 8 + 16 * (h2 - 0.5), -4 - 6 * h, 8 + 14 * h2, h2, { g: -2, life: 1.4 + 1.6 * h2, drag: 0.9, sway: 1.1 }); });
  const k = hid ? 1.5 * big : q.fire === 2 ? 1.05 * big : 0.7 * big, spots = hid ? (giant ? [0.12, 0.34, 0.56, 0.78] : [lerp(s0, s1, 0.22), lerp(s0, s1, 0.75)]) : [0.55]; spots.forEach((s, j) => { const [x, y] = on(s); puff(R, (q.fire > 1 ? 'xd' : 'xb') + (1 + (i + j) % 3), x, y, 0.5, k * (0.85 + 0.3 * hash(i + j)), hid ? 1 : 0.85, { wait: 0.03 + 0.07 * j, pace: 0.95 + 0.15 * hash(i * 3 + j), wide: across ? 1.05 : 0.8 }); if (hid || j === 0) flash(R, x, y, (hid ? 18 : 12) * Math.sqrt(big), hid ? 0.55 : 0.36); });
}
function happen(S, R, [, k, i, b, c, d, e, f]) {
  const q = /^(break|knock|land|butt|snap|drop2)$/.test(k) ? INFO[i] : null, x = q ? (k === 'knock' || k === 'snap' ? c : c) : R.x, y = q ? d : R.y, pan = clamp((x - 50) / 60, -0.8, 0.8), far = clamp(1 - Math.abs(y - R.y - 15) / 210, 0.12, 1), m = q ? clamp(q.t.r * q.t.H / 150, 0.3, 2.2) : 1, giant = q && q.t.giant, low = clamp(1.15 - 0.32 * m, 0.45, 1.1);
  const powder = (X, Y, K, A = 0.8) => puff(R, 'xs' + (1 + Math.floor(2 * Math.random())), X, Y, 0, K, A);
  const spray = (n, v) => bits(R, n, (h, h2, j) => ({ x: R.x + 5 * (h - 0.5), y: R.y - 1 - 2 * h2, z: 0.4, vx: (j % 2 ? 1 : -1) * v * (0.3 + 0.7 * h), vy: 22 * h2 - 4, vz: 8 + 20 * h2, r: 0.16 + 0.26 * h, g: 54, life: 0.4 + 0.4 * h2, a: 0.9, drag: 0.8 }));
  const note = vel => { const n = Math.min(R.row++, TUNE.length - 1); bell(TUNE[n], { vel, pan: 0 }); if (n > 5) bell(TUNE[n] - 12, { vel: 0.6 * vel, after: 0.07 }); };
  const shower = (n, v) => bits(R, n, (h, h2) => spark(R.x + (h - 0.5) * 9, R.y - 2 + 4 * h2, (h - 0.5) * v, S.speed * 0.5 * h2 - 6, 8 + 30 * Math.random(), h2, { life: 0.5 + 0.9 * h2 }));
  if (k === 'stand') {
    if (i === 0) { R.touch = R.t; bits(R, 26, (h, h2) => ({ x: R.x + (h - 0.5) * 12, y: R.y - 1, z: 9 + 3 * h2, vx: 40 * (h - 0.5), vy: 20 * h2, vz: 16 * h2, r: 0.2 + 0.4 * h * h2, g: 60, life: 0.8, a: 1, wood: 1 })); powder(R.x, R.y, 0.5); snd(() => { play('twigs', { gain: 1.3, rate: 0.9 }); play('snap', { gain: 1.3, rate: 0.62, delay: 0.05 }); play('trunk3', { gain: 1.2, rate: 0.5, delay: 0.12 }); }); }
  } else if (k === 'break') {
    if (q.fire && q.fire < 3) flash(R, q.t.x, q.t.y, 9, 0.5);
    snd(() => { play(giant ? 'trunk3' : m > 0.9 ? 'trunk' + (1 + i % 3) : 'snap', { gain: (giant ? 1.7 : 0.55 + 0.45 * m) * far, rate: giant ? 0.42 : low * 0.8, pan }); if (m > 0.8) play('barkscrape', { gain: 0.5 * m * far, rate: 0.5 * low + 0.2, pan, lp: 1800, delay: 0.1 }); });
  } else if (k === 'knock') {
    const h = clamp(f / 60, 0.2, 1.4), L = [INFO[i], INFO[b]].some(v => v.t.live); bits(R, Math.round(10 * h), (u, w) => ({ x: c + 3 * (u - 0.5), y: d, z: e, vx: 40 * (u - 0.5), vy: 26 * (w - 0.5), vz: 18 * w, r: 0.18 + 0.35 * u * w, g: 60, life: 0.9, a: 1, wood: 1 })); if (L) puff(R, 'xs' + (1 + i % 2), c, d, e, 0.7 * Math.sqrt(h), 0.7, { from: 0.15 }); if ([INFO[i], INFO[b]].some(v => v.fire === 1 || v.fire === 2)) bits(R, Math.round(14 * h), (u, w) => spark(c, d, 44 * (u - 0.5), 30 * (w - 0.5), 14 * w, w, { z: e }));
    snd(() => play('log' + (1 + (i + b) % 2), { gain: 0.75 * h * far, rate: 0.62 + 0.3 * hash(i + 3 * b), pan, lp: 2600 }));
  } else if (k === 'snap') { bits(R, 26, (u, w) => ({ x: c, y: d, z: e, vx: 50 * (u - 0.5), vy: 40 * (w - 0.5), vz: 26 * w, r: 0.2 + 0.4 * u * w, g: 60, life: 1, a: 1, wood: 1 })); snd(() => { play('snap', { gain: 1.2 * far, rate: 0.7, pan }); play('twigs', { gain: 0.8 * far, rate: 0.8, pan, delay: 0.06 }); }); }
  else if (k === 'land' || k === 'butt') {
    const near = clamp(1.3 - Math.abs(R.y - y) / 130, 0, 1), v = f || 60; crash(S, R, i, v); const j = (giant ? 1.7 : 0.4 * m) * near; if (j > R.hard * Math.exp(-7 * (R.t - R.jolt))) { R.jolt = R.t; R.hard = j; }
    snd(() => { play(giant ? 'thud3' : m > 0.9 ? 'thud' + (1 + i % 3) : 'log' + (1 + i % 2), { gain: (giant ? 1.9 : 0.5 + 0.55 * m) * far, rate: giant ? 0.5 : low * 0.75, pan, lp: giant ? 700 : 1500 }); play('snowfall', { gain: (giant ? 1.7 : 0.35 + 0.4 * m) * far, rate: giant ? 0.55 : low, pan, delay: 0.03 }); if (q.fire > 1) play('torch', { gain: (giant ? 1.3 : 0.75) * far, rate: giant ? 0.6 : 0.8 + 0.3 * hash(i), pan, delay: 0.02 }); if (giant) play('thud1', { gain: 1.4, rate: 0.4, lp: 420 }); });
  } else if (k === 'under') {
    const v = b ? 1 - 0.5 * clamp(c / BURN.close, 0, 1) : 0; note(0.26 + 0.24 * v); if (b) { R.gust = R.t; spray(16, 34); snd(() => { play('silk', { gain: 0.5 + 0.6 * v, rate: 1.25, pan: 0 }); }); }
  } else if (k === 'hop') { spray(12, 26); snd(() => play('silk', { gain: 0.45, rate: 1.3 })); }
  else if (k === 'down') { spray(16, 40); powder(R.x, R.y - 2, 0.62, 0.55); snd(() => play('plop1', { gain: 0.5, rate: 0.9 })); }
  else if (k === 'over') { if (b) note(0.42); else { bits(R, 12, (h, h2) => ({ x: R.x, y: R.y, z: S.world.up, vx: 34 * (h - 0.5), vy: 50 * h2, vz: 16 * h2, r: 0.18 + 0.3 * h * h2, g: 60, life: 0.7, a: 1, wood: 1 })); snd(() => play('barkscrape', { gain: 0.7, rate: 1.35 })); } if (INFO[i] && INFO[i].fire) shower(12, 30); }
  else if (k === 'hit' || k === 'trip') { R.row = 0; R.jolt = R.t; R.hard = k === 'hit' ? 1.6 : 0.9; if (INFO[i] && INFO[i].fire) shower(k === 'hit' ? 60 : 30, 60); powder(b, c, k === 'hit' ? 0.9 : 0.7, 0.9); bits(R, 20, (h, h2) => ({ x: b, y: c, z: 3, vx: 50 * (h - 0.5), vy: 40 * h2, vz: 26 * h2, r: 0.2 + 0.4 * h * h2, g: 60, life: 0.9, a: 1, wood: 1 })); snd(() => { play('log1', { gain: 1.2, rate: k === 'hit' ? 0.7 : 0.9 }); play('plunge2', { gain: 0.8, rate: 0.9 }); play('twigs', { gain: 0.9 }); }); }
  else if (k === 'snag' || k === 'rub') { R.row = 0; bits(R, 22, (h, h2) => ({ x: R.x, y: R.y, z: 1, vx: 46 * (h - 0.5), vy: 40 * h2, vz: 20 * h2, r: 0.2 + 0.35 * h * h2, g: 60, life: 0.8, a: 1, wood: 1 })); snd(() => { play('barkscrape', { gain: 0.9, rate: 1.1 }); play('twigs', { gain: 0.8 }); }); }
  else if (k === 'wall') { R.row = 0; powder(i, b, 0.8, 0.9); shower(26, 40); snd(() => play('barkscrape', { gain: 1, rate: 0.7 })); }
  else if (k === 'leap') { note(0.5); powder(b, c - 6, 0.6, 0.8); snd(() => { play('silk', { gain: 0.9, rate: 0.8 }); [0, 4, 7, 12].forEach((n, j) => bell(n + 12, { vel: 0.3 + 0.2 * i, after: 0.09 * (j + 1) })); }); }
  else if (k === 'drop' && c == null) snd(() => play('silk', { gain: 0.9, rate: 0.7 }));
  else if (k === 'landed') { powder(i, b, 1.1, 1); R.jolt = R.t; R.hard = 0.6; snd(() => { play('plunge2', { gain: 0.9, rate: 0.85 }); play('snowfall', { gain: 1 }); }); }
  else if (k === 'flop') { R.row = 0; powder(i, b, 1.3, 1); snd(() => { play('plunge2', { gain: 1, rate: 0.7 }); play('snowfall', { gain: 1.2 }); }); }
}

export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), W = S.world; snowGlints(g, openPictures(PICS), R.now, sx, sy, u, top, bottom);
  keep(() => {
    g.save(); g.globalCompositeOperation = 'darken'; g.fillStyle = g.strokeStyle = SHADE; g.lineJoin = 'round'; const path = []; let any = false;
    BODIES.forEach((b, i) => {
      const t = b.tree; if (t.live || t.still || b.lo > bottom + 8 || b.hi + 0.5 * t.H + 70 < top) return; const p = at(S, R, i); if (!p) return; const go = since(W, INFO[i].go, R.d), st = styleOf(t);
      if (go < 0 && !t.old && !t.arch && t.y < G.cliff.y - 110) { if (t.y > bottom + 4 || t.y + 0.5 * t.H + 6 < top) return; const s = shadowOf(t.k); if (!s) return; const X = sx(t.x), Y = sy(t.y), kx = t.r / 2 * u, ky = t.H / HIGH * u, L = Math.max(1, p[5] - p[2]), lx = (p[3] - p[0]) / L, ly = (p[4] - p[1]) / L; g.save(); g.globalAlpha = 0.9; g.transform(1, 0, -(SUN[0] + lx), -(SUN[1] + ly), X, Y); g.drawImage(s.im, s.x * kx, s.y * ky, s.w * kx, s.h * ky); g.restore(); return; }
      path.push([b, p, st, t]);
    });
    g.beginPath(); for (const [b, p, st, t] of path) { shadowPath(g, t, st, placed(p, t.H, b.a, b.b), sx, sy, b.a, Math.min(b.b, st.top), t.giant ? 0 : 1); any = true; }
    if (any) { g.globalAlpha = 0.3; g.lineWidth = 0.55 * u; g.stroke(); g.globalAlpha = 0.93; g.fill('nonzero'); }
    g.globalCompositeOperation = 'source-over'; const J = soft('shade'); for (const q of R.puffs) { const e = R.d - q.at, f = fxOf(q.name); if (!f || e < 0 || q.y < top - 20 || q.y > bottom + 20) continue; const p = (q.from + e * q.pace) / (f.n / f.fps), w = f.w / f.u * q.k * q.wide * (0.3 + 0.7 * ss(p * 2)), z = q.z + 14 * q.k; g.globalAlpha = 0.24 * q.a * ss(p * 6) * (1 - p); dab(g, J, sx(q.x + SUN[0] * z * 0.6), sy(q.y + SUN[1] * z * 0.6), 0.62 * w * u, 0.3 * w * u); }
    const O = soft('light'), lay = (im, x, y, r, a, flat = 0.6) => { if (a > 0.01 && y > top - r && y < bottom + r) { g.globalAlpha = Math.min(1, a); dab(g, im, sx(x), sy(y), r * u, flat * r * u); } };
    BODIES.forEach((b, i) => { const q = INFO[i]; if (!q.fire || b.lo > bottom + 24 || b.hi + 24 < top) return; const h = heat(W, q, R); if (h < 0.05) return; const p = at(S, R, i); if (!p) return; const k = Math.sqrt(q.t.r / 2); for (const s of q.fire === 3 ? [0.2, 0.5, 0.75] : q.fire === 2 ? [0, 0.3, 0.6, 0.85] : [0.05, 0.5]) { const z = lerp(p[2], p[5], s); if (z > 30) continue; lay(O, lerp(p[0], p[3], s), lerp(p[1], p[4], s) + 0.6, (11 + 0.35 * z) * k, 0.62 * h * (1 - z / 30)); } });
    g.globalCompositeOperation = 'lighter'; const L = soft('glow'); for (const f of R.flash) { const e = R.d - f.at; if (e >= 0) lay(L, f.x, f.y, f.r * (0.75 + 0.5 * ss(e / 0.4)), 0.95 * f.k * Math.exp(-3.4 * e) * Math.min(1, e / 0.04 + 0.2), 0.7); }
    g.restore();
  }, null, []);
}

const veil = (S, R, x0, x1, y0, y1, least = 0.2, soft_ = 11) => { const Y = R.y - S.world.up - 4, dx = Math.max(x0 - R.x, R.x - x1, 0), dy = Math.max(y0 - Y, Y - y1, 0); return least + (1 - least) * ss(Math.hypot(dx, dy) / soft_); };
const gentle = (R, key, v) => { const was = R.W.get(key) ?? v, n = was + (v - was) * Math.min(1, 9 * R.dt); R.W.set(key, n); return n; };
const edgeOf = (P, u) => P.map(([x, y, r], j) => { const a = P[Math.max(0, j - 1)], b = P[Math.min(P.length - 1, j + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, s = dx > 0 ? 1 : -1; return [x + s * dy / l * r * u * 0.86, y - s * dx / l * r * u * 0.86]; });
function catches(g, E, k, [x, u, t]) {
  let y = E[0][1]; for (let j = 1; j < E.length; j++) { const a = E[j - 1], b = E[j]; if ((a[0] - x) * (b[0] - x) <= 0) { y = lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0] || 1)); break; } }
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round'; const line = (w, c, a, far) => { const q = g.createRadialGradient(x, y, 0, x, y, far * u); q.addColorStop(0, `rgba(${c},${a * k})`); q.addColorStop(0.45, `rgba(${c},${0.7 * a * k})`); q.addColorStop(1, `rgba(${c},0)`); g.strokeStyle = q; g.lineWidth = w * u; g.beginPath(); E.forEach(([X, Y], j) => (j ? g.lineTo(X, Y) : g.moveTo(X, Y))); g.stroke(); };
  const v = 0.9 + 0.1 * Math.sin(t * 9); line(4.6, '255,150,60', 0.16 * v, 26); line(2, '255,176,84', 0.34 * v, 25); line(0.8, '255,212,130', 0.95, 24); g.restore();
}
export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = runOf(S, o), W = S.world, A = openPictures(PICS), out = [], live = !o.calm; if (live) paced(R.now); const tm = R.now, L = live ? LOOK.lean : { x: 0, y: 0, cy: 0 };
  const see3 = P => { const X = sx(P[0]), Y = sy(P[1]), z = P[2] * u; return [X + L.x * (X - w / 2) / w * z, Y - z * (1 - L.y * (Y - h * L.cy) / h)]; };
  const smoke = (name, x, y, z, k, a, seed, wide = 1) => { const f = G.fx[name]; if (!f || a < 0.02 || (lite() && hash(seed) > 0.5)) return; const hh = f.oy / f.u * k, ww = f.w / f.u * k * wide; if (y - z - hh > bottom || y - z < top) return; out.push({ y: y + 0.2, real: q => { const v = veil(S, R, x - 0.2 * ww, x + 0.9 * ww, y - z - hh, y - z, 0.16, 13); const [X, Y] = see3([x, y, z]); flip(q, name, X, Y, k, R.d + seed, u, a * v, wide); } }); };
  const spruce = (x, y, k, name, leanX, leanY, i) => { if (y < top - 7 || y > bottom + 90 * k) return; const s = A.s[name]; if (!s) return; out.push({ y, real: q => { q.translate(sx(x), sy(y)); if (live) lean(q, sx(x), sy(y), w, h); q.transform(1, 0, -(leanX + 0.006 * Math.sin(tm * 0.9 + x * 0.3 + y * 0.05) + 0.004 * Math.sin(tm * 2.3 + i)), 1 - leanY, 0, 0); q.drawImage(s.im, s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u); foot(q, 0, 0.9 * k * u, 2.5 * k * u, i, u); } }); };
  G.firs.forEach(([x, y, k, name], i) => spruce(x, y, k, 's' + name, 0, 0, i));
  BODIES.forEach((b, i) => {
    const t = b.tree, q = INFO[i]; if (b.lo > bottom + t.H + 6 || b.hi + 12 < top) return; const p = at(S, R, i); if (!p) return; const len = t.H * (b.b - b.a) || 1; let ty = t.y;
    if (t.live) { const D = Math.max(20, p[5] - p[2]); spruce(t.x, t.y, t.H / 80, 's' + t.live % 4, (p[3] - p[0]) / D, (p[4] - p[1]) / D, i); return; }
    const go = since(W, q.go, R.d), e = t.old ? 99 : since(W, q.land, R.d), st = styleOf(t), up = go < 0 && !b.tr[0][1] && !t.old, act = moving(W, b, R.d), hot = heat(W, q, R), bark = barkOf(t.bark);
    if (t.giant) t.lit = ss(go / 0.8);
    if (up && !act && !t.giant && !t.arch) {
      if (t.y < top - 4) return; const s = stillOf(t.k, t.bark, 0, t.cut), gl = q.fire && q.fire < 3 ? stillOf(t.k, 0, 1, t.cut) : null; if (!s) return; const kx = t.r / 2 * u, ky = t.H / HIGH * u, LL = Math.max(1, p[5] - p[2]), lx = (p[3] - p[0]) / LL, ly = (p[4] - p[1]) / LL, over = t.x > 20 && t.x < 80 && t.y > R.y ? gentle(R, 'v' + i, veil(S, R, t.x - t.r, t.x + t.r, t.y - t.H, t.y - 3, 0.3, 7)) : 1;
      out.push({ y: t.y, real: g => { g.translate(sx(t.x), sy(t.y)); if (live) lean(g, sx(t.x), sy(t.y), w, h); g.transform(1, 0, -lx, 1 - ly, 0, 0); g.globalAlpha *= over; g.drawImage(s.im, s.x * kx, s.y * ky, s.w * kx, s.h * ky); if (gl) { g.globalCompositeOperation = 'lighter'; const a0 = g.globalAlpha; for (let v = hot * (q.fire === 1 ? 0.8 : 1.1); v > 0.02; v -= 1) { g.globalAlpha = a0 * Math.min(1, v); g.drawImage(gl.im, gl.x * kx, gl.y * ky, gl.w * kx, gl.h * ky); } } } });
    } else {
      const [s] = by(p, R.x, R.y), line = lerp(p[1], p[4], s), z = lerp(p[2], p[5], s); let y = Math.abs(line - R.y) > 26 ? (p[5] > 20 && !act ? (p[1] + p[4]) / 2 : lerp(p[1], p[4], 0.35)) : line > R.y && !(W.hop && !W.hop.leap && W.up > z) ? Math.max(line, R.y + 0.1) : Math.min(line, R.y - 0.1);
      if (up && !act) y = t.y; ty = y; const lies = Math.max(p[2], p[5]) < 15, still = !act && !t.giant && (lies ? e > 0.35 : go > 0.5),
        bed = ss(e / 0.4) * ss((12 - Math.max(p[2], p[5])) / 8), lens = u / (o.u0 || u);
      let whip = null; if (act && !t.giant) { const a = pose(W, b, R.d - 0.07), c = a && [p[3] - a[3], p[4] - a[4], p[5] - a[5]]; if (c) { const m = Math.min(1, 7 / (Math.hypot(...c) + 1e-6)) * 0.42; whip = c.map(v => -v * m); if (e >= 0 && e < 0.5) whip[2] += -0.4 * Math.min(8, p[5]) * Math.exp(-9 * e); } }
      const mx = (p[0] + p[3]) / 2, my = (p[1] + p[4]) / 2; let roll = 0; if (q.first || b.a > 0.3) { const d = ((mx - (b.x0 ??= mx)) * (p[4] - p[1]) - (my - (b.y0 ??= my)) * (p[3] - p[0])) / len; roll = d / Math.max(0.8, t.r * 0.8); }
      const vx = p[3] - p[0], vy = p[4] - p[5] - p[1] + p[2], hx = R.x - p[0], hy = R.y - W.up - 4 - p[1] + p[2], vs = clamp((hx * vx + hy * vy) / (vx * vx + vy * vy + 1e-6), 0, 1), off = Math.hypot(hx - vx * vs, hy - vy * vs) - t.r;
      const over = y > R.y && z > 7 ? gentle(R, 'v' + i, act ? 1 : 0.5 + 0.5 * ss((off - 4) / 9)) : 1; void lens;
      if (b.a > 0.002 && !b.tr[0][1] && b.tr[0][3]) out.push({ y: t.y, real: g => stump(g, t, st, bark, see3, u, b.a) }); else if (!b.tr[0][1] && b.a < 0.002 && go > 0) out.push({ y: t.y - 0.3, real: g => root(g, t, st, see3, u, hot) }); else if (!b.tr[0][1] && b.a < 0.002 && go <= 0) out.push({ y: y + 0.01, real: g => { const [X, Y] = see3([p[0], p[1], 0]); const r = half(t.r, 0, st.thin) * u; if (t.giant) { foot(g, X - 0.62 * r, Y - 0.16 * r, 0.62 * r, i, u); foot(g, X + 0.6 * r, Y - 0.1 * r, 0.6 * r, i + 2, u); foot(g, X, Y + 0.02 * r, 0.7 * r, i + 1, u); } else foot(g, X, Y, r, i, u); } });
      out.push({ y, real: g => {
        g.imageSmoothingEnabled = true; g.globalAlpha *= over; let P;
        if (still) { const c = restOf(b, i, p, roll, u, 11); if (!c) return; 
          const A0 = [sx(p[0]), sy(p[1]) - p[2] * u], B0 = [sx(p[3]), sy(p[4]) - p[5] * u], A1 = see3([p[0], p[1], p[2]]), B1 = see3([p[3], p[4], p[5]]), ax = B0[0] - A0[0], ay = B0[1] - A0[1], bx = B1[0] - A1[0], by_ = B1[1] - A1[1], m2 = ax * ax + ay * ay, c1 = m2 > 9 * u * u ? (ax * bx + ay * by_) / m2 : 1, c2 = m2 > 9 * u * u ? (ax * by_ - ay * bx) / m2 : 0, on2 = (x, y) => [A1[0] + c1 * (x - A0[0]) - c2 * (y - A0[1]), A1[1] + c2 * (x - A0[0]) + c1 * (y - A0[1])];
          g.save(); g.transform(c1, c2, -c2, c1, ...on2(0, 0)); const box = [sx(c.x0), sy(c.y0), c.w * u, c.h * u]; g.drawImage(c.im, ...box); P = c.P.map(([x, y_, r, f]) => [...on2(sx(x), sy(y_)), r, f]); if (c.glow && hot > 0.02) { const a0 = g.globalAlpha; g.globalCompositeOperation = 'lighter'; for (let v = hot; v > 0.02; v -= 1) { g.globalAlpha = a0 * Math.min(1, v); g.drawImage(c.glow, ...box); } } g.restore(); }
        else { const at_ = placed(p, t.H, b.a, b.b, roll, whip); if (b.a > 0.002) at_.off = 1; P = drawBody(g, bark, b, t, st, at_, see3, u, t.giant ? 0.62 + 0.2 * flick(tm, 3) : q.fire === 3 ? 0 : hot, bed); }
        if (q.fire === 3 && e > 0) hollow(g, P, u, ss(e / 0.22) * (b.b - b.a > 0.7 ? 1 : 0.9), hot, tm, q.split[0], q.split[1], i);
        if (W.sign === i && W.lit > 0.02) catches(g, edgeOf(P, u), W.lit, [sx(R.x), u, tm]);
      } });
    }
    if (!q.fire) return; const on = f => [lerp(p[0], p[3], f), lerp(p[1], p[4], f), lerp(p[2], p[5], f)], small = clamp(t.r / 2.2, 0.55, 1.5), down = e > 0;
    if (q.fire === 2 || (q.fire === 3 && down)) {
      const flat = Math.abs(p[5] - p[2]) < 0.35 * len, k = small * (q.fire === 3 ? 0.62 * ss((e - 0.15) / 0.5) * (0.55 + 0.6 * Math.exp(-0.5 * e)) : 0.8), v = act ? clamp((p[3] - (pose(W, b, R.d - 0.05) || p)[3]) * 0.03, -0.7, 0.7) : 0;
      const spots = flat ? (q.fire === 3 ? [lerp(...q.split, 0.25), lerp(...q.split, 0.7)] : [0.15, 0.45, 0.75]) : [0.03, 0.3, 0.55];
      spots.forEach((f0, j) => { const h1 = hash(i * 3.7 + j * 1.9), f = flat ? clamp(f0 + 0.14 * (h1 - 0.5), 0.06, 0.94) : f0, [x, y, z] = on(f); if (y - z < top - 40 || y - z > bottom + 60) return; out.push({ y: flat ? ty - 0.02 : y + 0.15 + 0.01 * j, real: g => { const [X, Y] = see3([x, y, z]), a = veil(S, R, x - 5, x + 5, y - z - 26, y - z, 0.3, 8) * (0.85 + 0.15 * flick(tm, i + j)); g.translate(X, Y); if (v) g.transform(1, 0, v, 1, 0, 0); const n = flat && Math.abs(p[3] - p[0]) > 0.75 * len ? 'xe' + (1 + (i + j) % 2) : 'xf' + (1 + (i + j) % 2); if (n[1] === 'e') g.rotate(clamp(Math.atan((p[4] - p[1] - p[5] + p[2]) / (p[3] - p[0])), -0.4, 0.4)); const kk = n[1] === 'e' ? k * (0.6 + 0.75 * h1) * (0.75 + 0.25 * Math.exp(-0.4 * e)) : k * (flat ? 0.3 + 0.3 * h1 : 0.62 - 0.1 * j); flip(g, n, 0, (flat ? -0.3 : 0.6) * u, kk, R.d + 0.37 * j + 0.1 * i, u, a, 1, true); g.globalCompositeOperation = 'lighter'; flip(g, n, 0, (flat ? -0.3 : 0.6) * u, kk, R.d + 0.37 * j + 0.1 * i, u, 0.4 * a, 1, true); } }); });
    }
    const seed = 1.7 * i, name = q.fire === 2 ? 'xo1' : 'xp' + (1 + i % 2);
    if (go < 0.9 && !b.tr[0][1]) { const a = (1 - ss(go / 0.9)); if (q.fire === 2) { if (Math.abs(t.x - 50) < 34 || hash(i * 1.9) > 0.45) smoke(name, ...on(0.72), 1.45 * small, 0.8 * a, seed); } else if (q.fire === 1) smoke(name, ...on(0.5), 0.95 * small, 0.72 * a, seed); else if (q.fire === 3) smoke(name, ...on(0.94 * st.top), (t.giant ? 0.75 : 0.3) * small, (t.giant ? 0.7 : 0.3) * a, seed); }
    if (down && !act || e > 1.2) { const a = ss((e - 0.8) / 1.6), hid = q.fire === 3; [[0.3, 1], [0.7, 0.8]].forEach(([f, m], j) => { if (j && (lite() || q.fire === 1 || (!hid && Math.abs((p[0] + p[3]) / 2 - 50) > 34))) return; const [x, y, z] = on(hid ? lerp(...q.split, f) : f); smoke(hid ? 'xo1' : name, x, y, z + 1, (hid ? 1.5 : q.fire === 2 ? 1.2 : 0.8) * small * m, 0.8 * a, seed + 2.1 * j); }); }
  });
  if (W.sign === 'rim' && W.lit > 0.02) out.push({ y: G.cliff.y - 6, real: g => catches(g, Array.from({ length: 25 }, (_, j) => { const x = R.x - 24 + 2 * j; return [sx(x), sy(rimAt(x))]; }).filter((q, j) => side(R.x - 24 + 2 * j) > 0.5), W.lit, [sx(R.x), u, tm]) });
  for (const q of R.puffs) { const e = R.d - q.at, f = fxOf(q.name); if (!f || e < 0) continue; const hh = f.oy / f.u * q.k, ww = f.w / f.u * q.k * q.wide, z = q.z + q.up * e; if (q.y - z - hh > bottom || q.y - z + 10 < top) continue; out.push({ y: q.y + 1.5, real: g => { const own = Math.hypot(q.x - R.x, q.y - R.y) < 7 && q.k < 0.7, a = own ? 0.6 : veil(S, R, q.x - 0.32 * ww, q.x + 0.42 * ww, q.y - z - 0.7 * hh, q.y - z + 2, 0.14, 12), [X, Y] = see3([q.x, q.y, z]); flip(g, q.name, X, Y, q.k, q.from + e * q.pace, u, q.a * a * Math.min(1, e / 0.06 + 0.1) * (q.name[1] === 's' ? 1 - ((q.from + e * q.pace) * f.fps / f.n) ** 2 : 1), q.wide); } }); }
  return out;
}
function stump(g, t, st, bark, see3, u, a) { const P = trunk(g, bark, t, st, upright(t.x, t.y), see3, u, { top: a, n: 3, limbs: false }), n = P.length - 1; broken(g, P[n][0], P[n][1], P[n][2] * u, 0, -1, t.i + 11, t.fire ? 0.7 : 0, 1.5); foot(g, P[0][0], P[0][1], P[0][2] * u, t.i, u); }
function root(g, t, st, see3, u, hot) { const [x, y] = see3([t.x, t.y, 0]), r = half(t.r, 0.01, st.thin) * u; g.fillStyle = '#130e14'; g.beginPath(); g.ellipse(x, y - 0.5 * r, 0.95 * r, 0.6 * r, 0, Math.PI, 0); g.lineTo(x + 1.05 * r, y); g.ellipse(x, y, 1.05 * r, 0.6 * r, 0, 0, Math.PI); g.fill(); broken(g, x, y - 0.5 * r, 0.75 * r, 0, -1, t.i + 11, 0.62 * hot, 1.1); foot(g, x, y, r, t.i, u); }
function glowOn(g, P, u, hot, t) { const im = barkOf(0); if (!im) return; const a0 = g.globalAlpha; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < P.length - 1; i++) { const [x0, y0, r0, f0] = P[i], [x1, y1, r1, f1] = P[i + 1], q = hot((f0 + f1) / 2); if (q < 0.03) continue; const len = Math.hypot(x1 - x0, y1 - y0), w = (r0 + r1) * u, v1 = (t.i * 97) % 120 + f1 * t.H / t.r * BARK.per * 0.82, dv = Math.max(1, (f1 - f0) * t.H / t.r * BARK.per * 0.82), sv = clamp(BARK.h - v1 % BARK.h, 0, BARK.h - dv); g.save(); g.translate(x0, y0); g.rotate(Math.atan2(x1 - x0, y0 - y1)); for (let v = q; v > 0.02; v -= 1) { g.globalAlpha = a0 * Math.min(1, v); g.drawImage(im, 3 * BARK.w, sv, BARK.w, dv, -w / 2, -len, w, len + 0.1 * u); } g.restore(); } g.restore(); }

const HEATS = ['#fff2c0', '#ffc558', '#ff8420', '#d8400e'];
export function air(g, S, o, u, sx, sy, top, bottom, behind = false) {
  if (behind) return; const R = runOf(S, o);
  keep(() => {
    const A = soft('warm'), O = soft('glow'), H = soft('hot'); if (!A) return; g.save(); g.imageSmoothingEnabled = true;
    for (const q of R.bits) { if (q.fire || (q.r < 0.3 && !q.wood && lite())) continue; const [x, y, z, p] = placeOf(q, R.d); if (p < 0 || p >= 1 || y < top - 20 || y > bottom + 60) continue; g.globalAlpha = q.a * (1 - p * p); if (q.wood) { const r = q.r * u, a = q.at * 31 + p * 9 * (q.vx > 0 ? 1 : -1); g.fillStyle = q.r > 0.3 ? '#2a2024' : '#5c463e'; g.save(); g.translate(sx(x), sy(y) - z * u); g.rotate(a); g.fillRect(-1.7 * r, -0.45 * r, 3.4 * r, 0.9 * r); g.restore(); } else dab(g, A, sx(x), sy(y) - z * u, 1.5 * q.r * u); }
    const by_ = HEATS.map(() => []);
    for (const q of R.bits) { if (!q.fire) continue; const [x, y, z, p] = placeOf(q, R.d); if (p < 0 || p >= 1 || y - z < top - 10 || y - z > bottom + 10) continue; by_[Math.min(3, Math.floor(p * 4))].push([q, x, y - z, p]); }
    g.lineCap = 'round'; for (let k = 0; k < 4; k++) for (const thick of [0, 1]) { g.beginPath(); let any = 0; for (const [q, x, y] of by_[k]) { if ((q.r > 0.2) !== !!thick) continue; const [x0, y0, z0] = placeOf(q, Math.max(q.at, R.d - 0.045)); g.moveTo(sx(x0), sy(y0 - z0)); g.lineTo(sx(x) + 0.01, sy(y)); any = 1; } if (any) { g.globalAlpha = 1 - 0.2 * k; g.strokeStyle = HEATS[k]; g.lineWidth = (thick ? 0.52 : 0.3) * u; g.stroke(); } }
    g.globalCompositeOperation = 'lighter'; if (!lite()) for (const l of by_) for (const [q, x, y, p] of l) if (q.r > 0.24) { g.globalAlpha = 0.34 * (1 - p); dab(g, O, sx(x), sy(y), 1.7 * u); }
    for (const f of R.flash) { const e = R.d - f.at; if (e >= 0 && e < 0.4 && f.y > top - 30 && f.y < bottom + 30) { g.globalAlpha = 0.5 * f.k * (1 - e / 0.4) ** 2 * Math.min(1, e / 0.04 + 0.2); dab(g, H, sx(f.x), sy(f.y), 0.8 * f.r * u, 0.5 * f.r * u); } }
    g.restore();
  }, null, []);
}

export function camera(S, o) {
  if (o.calm) return { z: 1, at: 0 }; const R = RUNS.get(S), e = R ? R.d - R.jolt : 9, W = S.world; return { z: W.wide, at: 0.35 * (1 - W.wide) + (e >= 0 && e < 0.7 ? 0.007 * R.hard * Math.exp(-7 * e) * Math.sin(27 * e) : 0) };
}
export const lookUp = S => S.world.eye, height = S => (S.air > 0 ? S.world.up : 0), up = S => S.world.up, floor = () => 0, over = S => (S.world.up > 0.5 ? 0.2 : 0), under = S => over(S) - 0.1;
const leapt = S => { const h = S.world.hop; return h && h.leap && S.air > 0 ? h : null; };
export const sheer = S => { const h = leapt(S); return h ? G.cliff.high * (1 - clamp((S.time - h.t0) / h.F, 0, 1) ** 2) : 0; }, nearer = S => { const h = leapt(S); return h ? 0.25 * (S.world.up - G.cliff.high * (1 - ss((S.time - h.t0) / 0.5))) : null; };
const Q = [];
function overhead(S) { const W = S.world; let v = 0; for (let i = 0; i < BODIES.length; i++) { const b = BODIES[i]; if (b.lo - 16 > S.y || b.hi + 8 < S.y || b.tree.live) continue; const p = pose(W, b, S.time, Q); if (!p) continue; const [s, , z, h] = by(p, S.x, S.y); if (h < 4 || s <= 0 || s >= 1) continue; const line = lerp(p[1], p[4], s) - S.y; v = Math.max(v, ss(1.15 - Math.abs(line - 2) / 14) * ss(1.5 - (z - b.tree.r) / 24) * (z > 5 ? 1 : 0)); } return v; }
export function stance(S) {
  const W = S.world, h = W.hop, hump = (x, c, w) => Math.max(0, 1 - ((x - c) / w) ** 2), ln = clamp((S.vx || 0) / 66, -0.9, 0.9); if (S.down > 0) return null;
  if (h && S.air > 0) { const p = clamp((S.time - h.t0) / h.F, 0, 1), big = h.leap && !h.lost, w = h.leap ? 0 : (h.H - BURN.hop[1]) / BURN.far[1]; return { lift: 0.35 * Math.sin(Math.PI * p), ln, cast: 1, trick: { ext: Math.max(hump(p, 0, 0.3), 0.7 * hump(p, 0.94, 0.26)), tuck: big ? 0.1 : (0.9 - 0.5 * w) * hump(p, 0.5, 0.42), arms: 0, spread: big ? ss(p / 0.12) * (1 - ss((p - 0.86) / 0.12)) : (0.35 + 0.5 * w) * hump(p, 0.45, 0.4) } }; }
  const d = overhead(S), run = ss((W.run - 0.25) / 0.6); if (run > 0.02 && d < 0.03) return { lift: 0, ln, cast: 1, trick: { tuck: 0.85 * run, arms: 0 } };
  return d > 0.03 ? { lift: 0, ln, cast: 1, trick: { absorb: d, arms: 0 } } : null;
}
export const wet = S => !!S.world.hop;
export const ownWind = true;
export const shadow = () => 'rgba(30,40,96,.6)', falls = () => SUN;
export const dark = () => true, dusky = () => true, crumbs = () => '150,130,176';
