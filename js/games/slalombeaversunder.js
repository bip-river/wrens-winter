import { openPictures } from './slalompictures.js';
import { PICS, LAY as G } from './slalombeaverslay.js';
import { iceOf, pondPic } from './slalombeaversice.js';
import { resting, restPics } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (v === undefined) MADE.set(key, v = f()); return v; };
resting(() => restPics(MADE));
const dice = h => { const rnd = () => ((h = (h * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 9; i++) rnd(); return rnd; };
export const BELOW = {
  0: { store: [27, 106], trunks: [[52, 72, 12, 0.5], [66, 104, 10, 2.5]], swim: [[70, 78], [58, 84], [44, 93], [30, 101], [17, 105]], from: 12, v: 17 },
  1: { store: [60, 404], trunks: [[30, 420, 13, 0.9], [46, 452, 11, 2.7]] },
  2: { store: [82, 600], trunks: [[40, 592, 12, 0.3], [62, 622, 10, 2.2]] },
  3: { store: [55, 1006], trunks: [[24, 1026, 12, 2.4], [48, 1062, 13, 0.6]], swim: [[20, 1062], [30, 1048], [42, 1032], [56, 1014], [67, 1001]], from: 966, v: 16 },
  4: { store: [42, 1212], trunks: [[70, 1230, 13, 0.7], [54, 1262, 11, 2.6]] },
  5: { store: [31, 1414], trunks: [[62, 1402, 12, 2.6], [46, 1446, 13, 0.4]], swim: [[74, 1450], [60, 1440], [46, 1428], [32, 1416], [21, 1410]], from: 1352, v: 17 },
};
const EYE = 62, BED = 8, SWIMS = 2.4, DOTS = 4;
const clearOf = i => once('clear' + i, () => { const P = pondPic(i), c = canvas(P.im.width, P.im.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(P.im, 0, 0); const D = g.getImageData(0, 0, c.width, c.height); for (let k = 0; k < D.data.length; k += 4) D.data[k + 3] = 255 * ss((D.data[k + 2] - 70) / 110); g.putImageData(D, 0, 0); return c; });
const bedOf = (i, pale) => once(`bed${i}${pale}`, () => {
  const P = pondPic(i), B = BELOW[i], k = 3, c = canvas(P.w * k, P.h * k), g = c.getContext('2d'), rnd = dice(77 + 31 * i); g.scale(k, k); g.translate(-P.x, -P.y); g.lineCap = 'round';
  const stick = (x, y, a, l, w, bow, col) => { const X = Math.cos(a) * l / 2, Y = Math.sin(a) * l / 2; for (const [m, al] of [[2.2, 0.25], [1.4, 0.35], [0.8, 0.6]]) { g.globalAlpha = al; g.strokeStyle = col; g.lineWidth = w * m; g.beginPath(); g.moveTo(x - X, y - Y); g.quadraticCurveTo(x - Y * bow, y + X * bow, x + X, y + Y); g.stroke(); } };
  for (const [x, y, l, a] of B.trunks) if (!pale) { stick(x, y, a, l, 1.1, 0.12, '#1f4450'); for (let j = 0; j < 4; j++) stick(x + Math.cos(a) * l * (0.1 + 0.1 * j), y + Math.sin(a) * l * (0.1 + 0.1 * j), a + (j % 2 ? 0.9 : -0.8), 3.4, 0.4, 0.2, '#1f4450'); }
  for (let j = 0; j < 44; j++) { const r = 9 * Math.sqrt(rnd()), t = rnd() * TAU, x = B.store[0] + r * 1.25 * Math.cos(t), y = B.store[1] + r * 0.8 * Math.sin(t), a = rnd() * TAU, l = 3 + 7 * rnd(), w = 0.28 + 0.42 * rnd(), bow = 0.4 * (rnd() - 0.5), own = rnd() < 0.3; if (own === !!pale) stick(x, y, a, l, w, bow, pale ? '#b9d2cc' : '#183a46'); }
  return c;
});
const WAYS = new Map(), wayOf = i => { let L = WAYS.get(i); if (L) return L; const R = BELOW[i].swim, at = k => R[clamp(k, 0, R.length - 1)]; L = []; let s = 0; for (let k = 0; k < R.length - 1; k++) for (let j = 0; j < 8; j++) { const t = j / 8, [a, b, c, d] = [at(k - 1), at(k), at(k + 1), at(k + 2)], m = n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3), p = [m(0), m(1)]; if (L.length) s += Math.hypot(p[0] - L.at(-1)[0], p[1] - L.at(-1)[1]); L.push([...p, s]); } WAYS.set(i, L); return L; };
const along = (L, s) => { let k = 0; while (k < L.length - 2 && L[k + 1][2] < s) k++; const a = L[k], b = L[k + 1], t = clamp((s - a[2]) / (b[2] - a[2] || 1), 0, 1); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), Math.atan2(b[1] - a[1], b[0] - a[0])]; };

let pad = null, tint = null;
export function under(g, S, R, top, bottom, sx, sy, u) {
  const s = openPictures(PICS).s;
  for (const key of Object.keys(BELOW)) {
    const i = +key, B = BELOW[i], P = pondPic(i); if (!P || P.y > bottom || P.y + P.h < top) continue;
    const K = iceOf(R, i), W = S.world, e = K.hit != null ? R.clock - K.hit : K.rel != null ? R.clock - K.rel : -1, broke = i === 5 ? W.wave : W.open[G.dams[i].gap] > 0, al = e >= 0 ? 1 - ss(e / 0.45) : broke || W.free[i] === -9 ? 0 : 1; if (al <= 0) continue;
    const w = Math.round(P.w * DOTS), h = Math.round(P.h * DOTS); if (!pad) { pad = canvas(w, h); tint = canvas(90, 90); } if (pad.width < w || pad.height < h) { pad.width = Math.max(w, pad.width); pad.height = Math.max(h, pad.height); }
    const c = pad.getContext('2d'), deep = (d, f) => { const k = 1 / (1 + d / EYE); c.save(); c.scale(DOTS, DOTS); c.translate(-P.x, -P.y); c.translate(50, R.mid); c.scale(k, k); c.translate(-50, -R.mid); f(); c.restore(); };
    let one = null; if (B.swim && s.swim && s.swim.im && G.cells.swim) { R.below ||= {}; if (S.y > B.from && R.below[i] == null && !R.calm) R.below[i] = R.clock; const t = R.below[i] == null ? 0 : R.clock - R.below[i], L = wayOf(i), long = L.at(-1)[2], d = B.v * (t - 0.35 * (1 - Math.exp(-t / 0.35))); if (d < long) one = { d, t, at: along(L, d), fade: ss((long - d) / 6) }; else one = { d: long, t, gone: 1 }; one.L = L; }
    const beaver = (color, a) => { if (!one || one.gone) return; const C = G.cells.swim, n = ((Math.round(one.at[2] / TAU * 16) % 16) + 16) % 16 * 3 + Math.floor((one.t * 7) % 3), q = tint.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 90, 90); q.drawImage(s.swim.im, n % C.cols * C.w, Math.floor(n / C.cols) * C.h, C.w, C.h, 0, 0, 90, 90); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = color[1]; q.fillStyle = color[0]; q.fillRect(0, 0, 90, 90); q.globalAlpha = 1; c.globalAlpha = a * one.fade; c.drawImage(tint, one.at[0] + C.x, one.at[1] + C.y, C.w / C.p, C.h / C.p); };
    const lay = (mode, a, draw) => { c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, pad.width, pad.height); draw(); c.globalCompositeOperation = 'destination-in'; c.globalAlpha = 1; c.drawImage(clearOf(i), 0, 0, w, h); g.globalCompositeOperation = mode; g.globalAlpha = a; g.drawImage(pad, 0, 0, w, h, sx(P.x), sy(P.y), P.w * u, P.h * u); };
    g.save(); g.imageSmoothingQuality = 'high';
    lay('multiply', 0.9 * al, () => { deep(BED, () => { c.globalAlpha = 0.85; c.drawImage(bedOf(i, false), P.x, P.y, P.w, P.h); }); deep(BED - 1, () => { c.translate(4, 3); beaver(['#4d7f8c', 1], 0.6); }); });
    lay('source-over', al, () => {
      deep(BED, () => { c.globalAlpha = 0.42; c.drawImage(bedOf(i, true), P.x, P.y, P.w, P.h); }); deep(SWIMS, () => beaver(['#3f6f7a', 0.30], 0.86));
      if (one) { c.save(); c.scale(DOTS, DOTS); c.translate(-P.x, -P.y); c.fillStyle = '#e4f3f5'; for (let d = 3; d < one.d - 2; d += 1.7) { const j = Math.round(d / 1.7), a = Math.sin(j * 12.9 + i) * 43758.5, h1 = a - Math.floor(a), b = Math.sin(j * 78.2 + i) * 12543.1, h2 = b - Math.floor(b), age = (one.d - d) / B.v, [x, y] = along(one.L, d); if (age < 0.25) continue; c.globalAlpha = 0.8 * ss((age - 0.25) / 0.4) * (1 - 0.5 * ss(age / 7)); c.beginPath(); const r = (0.22 + 0.5 * h1 * h1) * ss((age - 0.2) / 0.5); c.ellipse(x + 2.2 * (h2 - 0.5), y + 1.6 * (h1 - 0.5) - 0.6, r * 1.15, r * 0.85, h1 * 3, 0, TAU); c.fill(); } c.restore(); }
    });
    g.restore();
  }
}
