import { eyeNow, isUp, seated, seenAt } from './slalomrise.js';
import { MORE } from './slalomsealong.js';
import { keep } from './slalompalette.js';
import { resting } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const RISE = { cols: 4, lo: -42, hi: 20, eye: 230, down: 75 };
export let WATER = -9;
export const GULFED = -24, FLOE = 3, BERG = 5;
const deep = y => -9 - 24 * (1 - ss((y - 1250) / 800)); export const tide = y => { WATER = deep(y); };
export const level = y => deep(y) * ss((y - 976) / 126) * (1 - ss((y - 2378 - MORE) / 36));
export const sea = () => (isUp() ? WATER : 0);
export function lying(z, sx, sy, u) {
  const E = isUp() && eyeNow(); if (!E) return [sx, sy, u]; const k = 1 / Math.max(0.2, 1 - (z - E[3]) / E[2]);
  return [x => sx(E[0] + (x - E[0]) * k), y => sy(E[1] + (y - E[1]) * k), u * k];
}
export const seaAt = (x, y, z) => { const b = sea(); return seenAt(x, y + b, b + z); };
export const seatsOf = riding => { const on = seated((x, y) => (isUp() ? level(y) : 0), S => riding(S), true); return (S, o, top, bottom) => on(S, o, top, bottom); };

const CUT = new Map();
resting(() => { CUT.clear(); });
function cut(s) {
  let c = CUT.get(s); if (c || typeof document === 'undefined' || !s.im.width) return c;
  keep(() => {
    const made = () => Object.assign(document.createElement('canvas'), { width: s.im.width, height: s.im.height }), a = made(), b = made(), q = a.getContext('2d', { willReadFrequently: true }); q.drawImage(s.im, 0, 0);
    const I = q.getImageData(0, 0, a.width, a.height), D = I.data, w = made(), z = w.getContext('2d'), O = z.createImageData(w.width, w.height), P = O.data; for (let i = 0; i < D.length; i += 4) {
      const v = D[i + 3], ice_ = ss((v - 196) / 50), m = Math.min(1, v / 196), k = m ** 2.6, n = 1 - ice_; P[i] = D[i] * ice_ + (18 + 78 * k) * n; P[i + 1] = D[i + 1] * ice_ + (78 + 112 * k) * n; P[i + 2] = D[i + 2] * ice_ + (98 + 92 * k) * n; P[i + 3] = Math.max(255 * ice_, 178 * m ** 2.3); D[i + 3] = 255 * ice_;
    } q.putImageData(I, 0, 0); z.putImageData(O, 0, 0);
    const p = b.getContext('2d'); p.drawImage(a, 0, 0); p.globalCompositeOperation = 'source-atop'; const f = p.createLinearGradient(0, 0, 0, b.height); f.addColorStop(0, 'rgba(70,132,178,.86)'); f.addColorStop(1, 'rgba(104,176,204,.86)'); p.fillStyle = f; p.fillRect(0, 0, b.width, b.height);
    CUT.set(s, c = { top: { ...s, im: a }, side: { ...s, im: b }, base: { ...s, im: w } });
  }, null, []);
  return c;
}
const lay = (g, s, u, k) => g.drawImage(s.im, s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u);
export function ice(g, s, k, x, y, turn, high, sx, sy, u, only) {
  if (!s) return; const put = (p, z) => { const [X, Y, U] = lying(WATER + z, sx, sy, u); g.save(); g.translate(X(x), Y(y)); if (turn) g.rotate(turn); lay(g, p, U, k); g.restore(); };
  const c = cut(s); if (only !== 'top' || !c) put(c ? c.base : s, 0); if (!c || only === 'low') return; if (!isUp() || high <= 0.5) { if (only) put(c.top, 0); return; }
  const E = eyeNow(), n = clamp(Math.ceil(Math.hypot(x - E[0], y - E[1]) * high / E[2] * u / 2.5), 1, 6); for (let i = 1; i < n; i++) put(c.side, high * i / n); put(c.top, high);
}
