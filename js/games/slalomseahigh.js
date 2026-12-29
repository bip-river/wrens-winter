import { eyeNow, isUp, seated, seenAt } from './slalomrise.js';
import { keep } from './slalompalette.js';
import { resting } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const RISE = { cols: 4, lo: -42, hi: 20, eye: 230, down: 75 };
export let WATER = -9;
export const GULFED = -24, FLOE = 3, BERG = 5;
const deep = y => -9 - 24 * (1 - ss((y - 1250) / 800)); export const tide = y => { WATER = deep(y); };
export const level = y => deep(y) * ss((y - 976) / 126) * (1 - ss((y - 2378) / 36));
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
  let c = CUT.get(s); if (c || typeof document === 'undefined') return c;
  keep(() => {
    const made = () => Object.assign(document.createElement('canvas'), { width: s.im.width, height: s.im.height }), a = made(), b = made(), q = a.getContext('2d', { willReadFrequently: true }); q.drawImage(s.im, 0, 0);
    const I = q.getImageData(0, 0, a.width, a.height), D = I.data; for (let i = 3; i < D.length; i += 4) D[i] = 255 * ss((D[i] - 196) / 50); q.putImageData(I, 0, 0);
    const p = b.getContext('2d'); p.drawImage(a, 0, 0); p.globalCompositeOperation = 'source-atop'; const f = p.createLinearGradient(0, 0, 0, b.height); f.addColorStop(0, 'rgba(70,132,178,.86)'); f.addColorStop(1, 'rgba(104,176,204,.86)'); p.fillStyle = f; p.fillRect(0, 0, b.width, b.height);
    CUT.set(s, c = { top: { ...s, im: a }, side: { ...s, im: b } });
  }, null, []);
  return c;
}
const lay = (g, s, u, k) => g.drawImage(s.im, s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u);
export function ice(g, s, k, x, y, turn, high, sx, sy, u) {
  if (!s) return; const put = (p, z) => { const [X, Y, U] = lying(WATER + z, sx, sy, u); g.save(); g.translate(X(x), Y(y)); if (turn) g.rotate(turn); lay(g, p, U, k); g.restore(); };
  put(s, 0); const c = isUp() && high > 0.5 ? cut(s) : null; if (!c) return;
  const E = eyeNow(), n = clamp(Math.ceil(Math.hypot(x - E[0], y - E[1]) * high / E[2] * u / 2.5), 1, 6); for (let i = 1; i < n; i++) put(c.side, high * i / n); put(c.top, high);
}
