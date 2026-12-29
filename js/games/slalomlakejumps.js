import { LAY as G } from './slalomlakelay.js';
import { keep } from './slalompalette.js';
import { inLight } from './slalompictures.js';
import { isUp, seenAt } from './slalomrise.js';
import { before, house, ramp, wall } from './slalomlakehigh.js';
import { resting } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const RAMPS = ['snow0', 'ice0', 'wood2'];
const set = (g, s, x, y, sx, sy, u) => g.drawImage(s.im, sx(x + s.x), sy(y + s.y), s.w * u, s.h * u);

export function ramps(g, P, top, bottom, sx, sy, u) {
  G.ramps.forEach(([lip, back, high, mid], i) => { const s = P[RAMPS[i]]; if (!s || lip + 26 < top || lip - back - 18 > bottom) return; if (isUp()) ramp(g, s, RAMPS[i], mid, lip, back, high, sx, sy, u); else set(g, s, mid, lip, sx, sy, u); });
}

const SEA = { w: 64, h: 66, n: 12, across: 3, fast: 6 };
let MOMENTS = null;
resting(() => { MOMENTS = null; });
const moments = im => (MOMENTS && MOMENTS.im === im ? MOMENTS : (MOMENTS = Object.assign(Array.from({ length: SEA.n }, (_, i) => { const w = im.width / SEA.across, h = im.height / (SEA.n / SEA.across), c = Object.assign(document.createElement('canvas'), { width: w, height: h }); c.getContext('2d').drawImage(im, (i % SEA.across) * w, Math.floor(i / SEA.across) * h, w, h, 0, 0, w, h); return c; }), { im })));
const ADRIFT = [[-3, 724, 4, 8], [57, 689, 0, 8], [38, 686, 3, 3.5], [20, 685, 5, 5], [63, 732, 3, 3.5], [103, 728, 0, 8], [103, 703, 1, 5], [-15, 702, 4, 9], [118, 716, 2, 7], [-22, 726, 5, 5], [125, 698, 5, 5]];
function adrift(R) {
  const F = R.floes || (R.floes = ADRIFT.map(([x, y, i, r]) => ({ x, y, i, r, dx: 0, dy: 0, vx: 0, vy: 0 }))); if (!(R.dt > 0)) return F;
  for (const f of F) { const x = f.x + f.dx - R.x, y = f.y + f.dy - R.y, d = Math.hypot(x, y) || 1, on = R.up < 2 ? Math.max(0, f.r + 3 - d) : 0; f.vx += (x / d * on * 90 - 0.8 * f.dx - 1.6 * f.vx) * R.dt; f.vy += (y / d * on * 40 + on * 50 - 0.8 * f.dy - 1.6 * f.vy) * R.dt; f.dx += f.vx * R.dt; f.dy = clamp(f.dy + f.vy * R.dt, -8, 6); }
  return F;
}
export function water(g, R, P, soft, top, bottom, sx, sy, u) {
  const [x0, step, ...E] = G.shores; for (const [a, b] of G.water) {
    if (a - 24 > bottom || b + 24 < top || !P.water) continue; g.save();
    g.save(); g.beginPath(); E[0].forEach((y, i) => g[i ? 'lineTo' : 'moveTo'](sx(x0 + i * step), sy(y))); for (let i = E[1].length - 1; i >= 0; i--) g.lineTo(sx(x0 + i * step), sy(E[1][i])); g.closePath(); g.clip();
    const M = moments(P.water.im), t = R.wind * SEA.fast, i = Math.floor(t), f = t - i, m = k => M[((k % SEA.n) + SEA.n) % SEA.n], y0 = (a + b - SEA.h) / 2, off = (R.wind * 1.4) % SEA.w;
    for (const [c, k] of [[m(i), 1], [m(i + 1), f]]) { g.globalAlpha = k; for (let x = off - SEA.w * 2; x < 150; x += SEA.w) g.drawImage(c, sx(x), sy(y0), SEA.w * u + 0.6, SEA.h * u); }
    g.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 46; j++) { const n = Math.floor(R.wind * 1.7 + hash(j)), h = hash(j * 3.1 + n * 7.7), h2 = hash(j * 5.3 + n * 2.9), e = (R.wind * 1.7 + hash(j)) % 1, k = Math.sin(Math.PI * e) ** 3 * (0.4 + 0.6 * hash(j + n)), x = -30 + 160 * h, y = a + 3 + (b - a - 6) * h2, r = 0.7 + 1.5 * hash(j * 9.1 + n); g.globalAlpha = k; g.drawImage(soft[2], sx(x) - r * u, sy(y) - 0.45 * r * u, 2 * r * u, 0.9 * r * u); g.globalAlpha = 0.8 * k; g.drawImage(soft[0], sx(x) - 0.4 * r * u, sy(y) - 0.3 * r * u, 0.8 * r * u, 0.6 * r * u); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    adrift(R).forEach((q, j) => { const s = P['floe' + q.i]; if (s) set(g, s, q.x + q.dx + 0.7 * Math.sin(R.wind * 0.5 + j * 2), q.y + q.dy + 0.35 * Math.sin(R.wind * 1.3 + j * 1.7), sx, sy, u); });
    g.restore(); if (P.bank) set(g, P.bank, 0, 0, sx, sy, u);
  }
}

export function iceWall(T, P, sx, sy, u, top, bottom) {
  const [a, b] = G.ridge.y, stands = (g, s, high) => { if (isUp()) wall(g, s, high, G.ridge.at, sx, sy, u); else set(g, s, 0, G.ridge.at, sx, sy, u); }; if (P.peaks && b + 46 > top && a - 60 < bottom) T.push({ y: a - 5, real: g => keep(() => stands(g, P.peaks, true), null, []) });
  if (P.wall && b + 12 > top && a - 24 < bottom) T.push({ y: a - 4, real: g => keep(() => stands(g, P.wall, false), null, []) });
}
const SMOKE = { 0: [6, -20, 28], 2: [6.5, -21, 29] }, BACK = Math.min(...G.houses.map(q => q[1])) - 38;
export function houses(T, R, P, soft, dusk, sx, sy, u, top, bottom) {
  G.houses.forEach(([x, y, i], n) => {
    const s = P['house' + i]; if (!s || y + 22 < top || y - 72 > bottom) return; T.push({ y: BACK + n * 0.01, real: g => keep(() => {
      if (isUp()) house(g, s, P['glow' + i], dusk, i, x, y, sx, sy, u); else g.drawImage(inLight(s.im, dusk), sx(x + s.x), sy(y + s.y), s.w * u, s.h * u); const c = SMOKE[i]; if (!c || !soft[0]) return;
      g.save(); for (let j = 0; j < 14; j++) { const q = ((R.wind * 0.16 + j / 14) % 1), r = 1.2 + 6.5 * q, [X, Y] = seenAt(x + c[0] + 7 * q * q + 1.6 * Math.sin(j * 2.4 + R.wind * 0.8) * q, y + c[1] + 13 * q * q + 3 * q, c[2] + 10 * q); g.globalAlpha = 0.22 * ss(q * 8) * (1 - q) ** 1.3; g.drawImage(inLight(soft[0], dusk), sx(X) - r * u, sy(Y) - r * u, 2 * r * u, 2 * r * u); } g.restore();
    }, null, []) });
  });
}
export function lit(g, R, P, soft, n, top, bottom, sx, sy, u) {
  g.save(); g.globalCompositeOperation = 'lighter'; const [lip, back, high, mid, half] = G.ramps[2];
  if (lip + 10 > top && lip - back < bottom) for (const [x, y, rx, ry, a, z] of [[-half, lip - 3, 20, 13, 0.3, high], [half, lip - 3, 20, 13, 0.3, high], [0, lip + 1, half + 8, 7, 0.26, high], [-half, lip - back + 3, 17, 11, 0.2, 0], [half, lip - back + 3, 17, 11, 0.2, 0]]) { const [X, Y] = seenAt(mid + x, y, z); g.globalAlpha = a * n; g.drawImage(soft[2], sx(X) - rx * u, sy(Y) - ry * u, 2 * rx * u, 2 * ry * u); }
  if (!isUp()) G.houses.forEach(([x, y, i], j) => { const s = P['glow' + i]; if (!s || y + 22 < top || y - 40 > bottom) return; g.globalAlpha = clamp(n * (0.95 + 0.05 * Math.sin(R.wind * 7 + j * 2.1) * Math.sin(R.wind * 4.3 + j)), 0, 1); set(g, s, x, y, sx, sy, u); }); g.restore();
}
export function doorsteps(g, R, P, n, top, bottom, sx, sy, u) {
  if (!isUp() || n <= 0.02) return; g.save(); g.globalCompositeOperation = 'lighter'; G.houses.forEach(([x, y, i], j) => { const s = P['glow' + i]; if (!s || y + 22 < top || y - 40 > bottom) return; g.globalAlpha = clamp(n * (0.95 + 0.05 * Math.sin(R.wind * 7 + j * 2.1) * Math.sin(R.wind * 4.3 + j)), 0, 1); before(g, s, x, y, sx, sy, u); }); g.restore();
}
