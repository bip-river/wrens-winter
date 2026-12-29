import { surpriseOn } from './slalomsurprise.js';
import { keep } from './slalompalette.js';
import { play } from '../core/sfx.js';
import { bell } from './slalomsong.js';
import { giveWay } from './slalomgiveway.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const DARK = { at: 1162, from: 1190, tree: 1, street: 1310, after: 1.5, run: 85, on: 0.22 };
export const isDark = S => surpriseOn(S, 'village');
const WHEN = y => (y < DARK.street - 10 ? 0.1 : DARK.after + (y - DARK.street) / DARK.run);
export const lit = (R, y, late = 0) => (!R.dark || y < DARK.from ? 1 : R.sw == null ? 0 : ss((R.t - R.sw - late - WHEN(y)) / DARK.on));
export const flare = (R, y) => (!R.dark || R.sw == null || y < DARK.from ? 0 : 1.5 * Math.exp(-(((R.t - R.sw - WHEN(y) - 0.2) / DARK.on) ** 2)));
export const climbed = R => (R.sw == null ? 0 : clamp((R.t - R.sw) / DARK.tree, 0, 1.2));

export const treeGlow = (R, far = 0) => ss((climbed(R) - 0.3 * far) / (1.05 - 0.3 * far));
const great = l => l[2] > 30, share = (R, l, far) => (great(l) ? treeGlow(R, far) : lit(R, l[1]));

export const FOLK = { n: [10, 20, 20], z: 10, wait: 2.7, up: 0.78 };
export const WAITING = [[9, 1268, 1.2, 0, 45, 149, -1.9, -13.6], [14, 1277, 0.62, 149, 31, 108, -1.3, -9.9], [11, 1286, 0.72, 257, 40, 117, -1.5, -10.6], [18.5, 1288, 1.3, 374, 40, 109, -1.6, -9.8], [23.5, 1294, 1.4, 483, 53, 127, -2.4, -11.7], [29, 1297, 0.58, 610, 42, 100, -2.1, -9.3], [34, 1300.5, 0.8, 710, 64, 126, -3.2, -11.8], [40, 1301.5, 0.9, 836, 57, 131, -2.9, -12.2], [16, 1297, 1.2, 967, 55, 126, -2.5, -11.4], [22, 1302, 1.3, 1093, 76, 138, -3.6, -12.8], [46, 1299.5, 0.66, 1231, 52, 120, -2.8, -11.1], [17.4, 1270.5, 0.9, 1351, 44, 141, -1.8, -12.9]].map(([x, y, T, row, w, h, dx, dy], n) => ({ x, y, z: 0, n: n + 60, waits: 1, T, row, w, h, dx, dy, late: 0.2 + 0.012 * Math.hypot(x - 37, y - 1272.7) + 0.2 * (((n * 7) % 5) / 5) }));
export function folkAt(p, clock, at, live = true) {
  const [W, I, C] = FOLK.n, e = at == null ? -1 : at - p.late, q = live ? ((clock / FOLK.wait + p.n * 0.37) % 1) * W : 0, w = Math.floor(q), quick = k => ss((k - 0.3) / 0.4);
  if (e < 0) return [w, (w + 1) % W, quick(q - w)]; if (e < FOLK.up) return [W + Math.floor(e / FOLK.up * I), 0, 0];
  const c = live ? ((e - FOLK.up) / p.T % 1) * C : 4, j = Math.floor(c); return [W + I + j, W + I + (j + 1) % C, quick(c - j)];
}
export function drawFolk(g, im, p, [f, next, k], X, Y, u) {
  const one = (i, a) => { g.globalAlpha = a; g.drawImage(im, i * p.w, p.row, p.w, p.h, X + p.dx * u, Y + p.dy * u, p.w / FOLK.z * u, p.h / FOLK.z * u); }; one(f, 1); if (k > 0.04) one(next, k); g.globalAlpha = 1;
}
const SOLID = [[37, 1272.7, 7], [4, 1283.9, 3.5], [15, 1251.9, 3], [13, 1323.4, 3.5], [8, 1219.4, 3]];
export const standsAt = (R, p) => (p.waits && R.gives && R.gives[p.n]) || p;

export function village(S, R) {
  R.dark = isDark(S); if (R.dark) giveWay(WAITING, R.gives || (R.gives = {}), R, R.dt, SOLID); if (!R.dark || R.sw != null || !(S.y > DARK.at)) return;
  const late = S.y > DARK.at + 60; R.sw = late ? R.t - 60 : R.t; if (late || !S.started) return;
  try {
    play('trunk1', { gain: 0.5, rate: 1.9, lp: 2400, pan: -0.3 }); play('ohh', { gain: 0.6, rate: 1.04, lp: 4400, delay: 0.12, pan: -0.25 }); play('cheer', { gain: 0.9, rate: 1.02, lp: 5600, delay: 0.5, pan: -0.2 }); play('cowbell', { gain: 0.5, delay: 0.85, pan: -0.3 });
    [0, 2, 4, 7, 9, 12].forEach((s, i) => bell(2 + s, { vel: 0.32 + 0.03 * i, after: 0.18 * i, pan: -0.3 })); [16, 14, 12, 11, 9, 7].forEach((s, i) => bell(2 + s, { vel: 0.34 - 0.03 * i, after: DARK.after + 0.62 * i, pan: 0.3 * (i % 2 ? 1 : -1) }));
  } catch {  }
}

const NIGHT = [128, 138, 200];
const out = E => E.LAMPS.filter(l => l[1] > DARK.from);
const night = (E, A) => A.s.dusk && E.once('night', () => keep(() => {
  const { FROM, LAST, DIM, WARM } = E, c = E.canvas(124, LAST - FROM), q = c.getContext('2d'), I = q.createImageData(c.width, c.height), near = E.LAMPS.filter(l => l[1] <= DARK.from), d = A.s.dusk;
  for (let j = 0, o = 0; j < c.height; j++) {
    const y = j + FROM + 0.5, late = ss((y - 720) / 900), more = ss((y - 1010) / 190), L = near.filter(l => Math.abs(l[1] - y) < l[2] * 2.2);
    for (let i = 0; i < c.width; i++, o += 4) {
      const x = i - 11.5, k = y < 710 ? E.sunAt(x, y) : 0; let w = 0; for (const l of L) w = 1 - (1 - w) * (1 - l[3] * Math.exp(-(((x - l[0]) / l[2]) ** 2) - ((y - l[1]) / (l[2] * 0.8)) ** 2));
      for (let n = 0; n < 3; n++) I.data[o + n] = lerp(lerp(lerp(DIM[n] * (1 - late * [0.17, 0.15, 0.05][n]) * (1 - 0.13 * more), WARM[n], w), 255, k), NIGHT[n], more); I.data[o + 3] = 255;
    }
  }
  q.putImageData(I, 0, 0); q.globalCompositeOperation = 'multiply'; q.drawImage(d.im, 0, d.y - FROM, d.w, d.h); return c;
}, null, []));
const pool = (E, l, k = 2.9) => E.once('pool' + l[0] + ',' + l[1] + ',' + k, () => keep(() => {
  const r = Math.ceil(l[2] * k), c = E.canvas(2 * r, 2 * r), h = c.getContext('2d'); h.drawImage(E.evening(), r - l[0] - 12, r - l[1] + E.FROM); h.globalCompositeOperation = 'destination-in';
  const f = h.createRadialGradient(r, r, 0, r, r, r); f.addColorStop(0, '#000'); f.addColorStop(0.55, 'rgba(0,0,0,.75)'); f.addColorStop(1, 'rgba(0,0,0,0)'); h.fillStyle = f; h.fillRect(0, 0, 2 * r, 2 * r); return c;
}, null, []));
export function dusk(E, R, A, top, bottom) {
  const L0 = night(E, A) || E.evening(); if (!A.s.dusk || R.sw == null) return L0;
  const c = E.once('dusk', () => E.canvas(L0.width, L0.height)), q = c.getContext('2d'), y0 = clamp(Math.floor(top - E.FROM) - 4, 0, c.height - 1), h = clamp(Math.ceil(bottom - top) + 34, 1, c.height - y0);
  q.save(); q.beginPath(); q.rect(0, y0, c.width, h); q.clip(); q.globalAlpha = 1; q.drawImage(L0, 0, y0, c.width, h, 0, y0, c.width, h);
  for (const l of out(E)) for (const [k, far] of great(l) ? [[1.3, 0], [2.9, 1]] : [[2.9, 0]]) { const a = share(R, l, far), r = Math.ceil(l[2] * k); if (a > 0 && l[1] + r > top - 4 && l[1] - r < bottom + 34) { q.globalAlpha = a; q.drawImage(pool(E, l, k), l[0] + 12 - r, l[1] - E.FROM - r); } }
  q.restore(); return c;
}

export function coolAgain(g, E, R, sx, sy, u, top, bottom) {
  for (const l of out(E)) {
    const a = 1 - share(R, l, 0.5); if (a < 0.02 || l[1] < top - 50 || l[1] > bottom + 50) continue; const r = l[2] * (great(l) ? 1.15 : 1.1), X = sx(l[0]), Y = sy(l[1]);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.translate(X, Y); g.scale(1, 0.8); const f = g.createRadialGradient(0, 0, 0, 0, 0, r * u), c = great(l) ? '12,13,38' : '5,6,16'; f.addColorStop(0, `rgba(${c},1)`); f.addColorStop(0.45, `rgba(${c},.7)`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.beginPath(); g.arc(0, 0, r * u, 0, 7); g.fill(); g.restore();
  }
}

const putOut = (E, s) => E.once('out' + s.x + s.w, () => keep(() => {
  const c = E.canvas(s.im.width, s.im.height), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(s.im, 0, 0); const I = q.getImageData(0, 0, c.width, c.height), D = I.data;
  for (let i = 0; i < D.length; i += 4) { const r = D[i], g = D[i + 1], b = D[i + 2]; if (r > 120 && g > 85 && b < g - 12) { const l = (r + g + b) / 765; D[i] = 40 + 40 * l; D[i + 1] = 42 + 44 * l; D[i + 2] = 72 + 60 * l; } }
  q.putImageData(I, 0, 0); return c;
}, null, []));
export function standsDark(E, R, A, name, y, put) {
  const s = A.s[name]; if (!R.dark || y < DARK.from || !s || !/^t(8|9|12|13|14)$/.test(name)) return false;
  const d = name === 't8' ? A.s.t8d : { ...s, im: putOut(E, s) }; if (!d) return false;
  if (name !== 't8') { const a = lit(R, y); if (a < 1) put(d, 1); if (a > 0) put(s, a); return true; }
  const q = climbed(R); if (q >= 1.15) { put(s, 1); return true; } if (!(q > 0)) { put(d, 1); return true; }
  const [c, both] = ['climb', 'climbing'].map(k => E.once(k, () => E.canvas(s.im.width, s.im.height))), h = c.getContext('2d'), b = both.getContext('2d'), e = 1 - q * 1.17, f = h.createLinearGradient(0, 0, c.width * 0.25, c.height);
  h.globalCompositeOperation = 'copy'; h.drawImage(s.im, 0, 0); h.globalCompositeOperation = 'destination-in'; f.addColorStop(clamp(e - 0.1, 0, 1), 'rgba(0,0,0,0)'); f.addColorStop(clamp(e + 0.06, 0, 1), '#000'); h.fillStyle = f; h.fillRect(0, 0, c.width, c.height);
  b.globalCompositeOperation = 'copy'; b.drawImage(d.im, 0, 0, c.width, c.height); b.globalCompositeOperation = 'source-over'; b.drawImage(c, 0, 0); put({ ...s, im: both }, 1); return true;
}
