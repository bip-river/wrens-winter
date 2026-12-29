import { keep } from './slalompalette.js';
import { inLight } from './slalompictures.js';
import { allAt, isUp, seenAt, seenOn, sheetUp, standUp, through } from './slalomrise.js';
import { resting } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const RISE = { cols: 4, lo: -26, hi: 10, eye: 230, down: 75 };
export const bankAt = (x, y) => 8 * (ss((18 - x) / 30) + ss((x - 82) / 30)) * (y < 300 ? ss((80 - y) / 40) : ss((y - 2530) / 40));

export function nearerOn(R, ramp, fly) {
  if (R.near == null) R.near = 0; if (ramp > 0 && !fly) R.near = ramp; else R.near += ((fly ? 0 : R.up) - R.near) * (1 - Math.exp(-R.dt * (fly ? 4.5 : 12)));
}
export const seat = (R, x, y, z = 0) => { if (!isUp()) return [x, y, 1]; const [X, Y, k] = seenAt(x, y + z, z); return [X, Y, k]; };
export const withHer = (g, R, sx, sy) => { if (isUp() && R.near > 0) allAt(g, R.near, sx, sy); };

const TALL = 0.9, TREE = v => TALL * Math.max(0, -v);
const hides = (s, x, y, z, k, px, py) => { const [d, v] = seenOn(x, y - z, px, py - 3, v => z + TREE(v)), h = -s.y * k; return v < -2 && v > -h * 0.97 && Math.abs(d - (s.x + s.w / 2) * k) < s.w * k * 0.5 + 1.5; };
export function tree(g, s, x, y, k, S, R, id, sx, sy, u) {
  const z = bankAt(x, y), veils = R.veils || (R.veils = new Map()), hid = y > R.y + 3 && y < R.y + 60 && !(R.up > 6) && [0, 0.1, 0.2].some(q => hides(s, x, y, z, k, R.x + (S.vx || 0) * q, R.y + (S.speed || 0) * q)); let veil = veils.get(id) || 0;
  if (R.dt > 0 && R.veiled !== R.n) { R.veiled = R.n; R.fresh = new Set(); } if (R.dt > 0 && !R.fresh.has(id)) { R.fresh.add(id); veil = clamp(veil + (hid ? 7 : -5) * R.dt, 0, 1); if (veil) veils.set(id, veil); else veils.delete(id); }
  through(g, sx(R.x), sy(R.y - 3), 9 * u, 0.82 * ss(veil), h => standUp(h, k === 1 ? s : { ...s, x: s.x * k, y: s.y * k, w: s.w * k, h: s.h * k }, x, y, u, sx, sy, z, TREE, 24));
}

const PARTS = new Map(), SHADE = [36, 32, 82, 84];
const made = im => Object.assign(document.createElement('canvas'), { width: im.width, height: im.height });
function parts(s, from = -1e3) {
  let c = PARTS.get(s.im); if (c || typeof document === 'undefined') return c || { up: s, shade: null };
  keep(() => {
    const a = made(s.im), b = made(s.im), q = a.getContext('2d', { willReadFrequently: true }), p = b.getContext('2d'); q.drawImage(s.im, 0, 0); const I = q.getImageData(0, 0, a.width, a.height), D = I.data, J = p.createImageData(a.width, a.height), E = J.data, top = Math.floor((from - s.y) * a.height / s.h) * a.width * 4;
    for (let i = 0; i < D.length; i += 4) { for (let j = 0; j < 4 && i >= top; j++) E[i + j] = D[i + 3] > 110 ? SHADE[j] : D[i + j]; D[i + 3] = 255 * ss((D[i + 3] - 170) / 60); }
    q.putImageData(I, 0, 0); p.putImageData(J, 0, 0); PARTS.set(s.im, c = { up: { ...s, im: a }, shade: { ...s, im: b } });
  }, null, []);
  return c;
}
const flat = (g, s, x, y, sx, sy, u) => { if (s) g.drawImage(s.im, sx(x + s.x), sy(y + s.y), s.w * u, s.h * u); };
const over = (rows, share) => rows.map(([v, z]) => d => [v, z * share(d)]);
const RAMP = {
  snow0: { x: [27.5, 32], foot: 5 }, ice0: { x: [25, 29], foot: 3.4 }, wood2: { x: [24.6, 34], foot: 0.6 } };
export function ramp(g, s, name, mid, lip, back, high, sx, sy, u) {
  const { up, shade } = parts(s), { x: [a, b], foot } = RAMP[name], rows = [[s.y, 0]]; for (let i = 0; i <= 5; i++) { const t = i / 5, z = high * t ** 1.45; rows.push([-back * (1 - t) - z, z]); } rows.push([(foot - high) / 2, high / 2], [foot, 0], [s.y + s.h, 0]);
  flat(g, shade, mid, lip, sx, sy, u); sheetUp(g, up, mid, lip, u, sx, sy, [s.x, -b, -(a + b) / 2, -a, a, (a + b) / 2, b, s.x + s.w].filter((d, i, A) => i === 0 || i === A.length - 1 || (d > A[0] && d < A.at(-1))), over(rows, d => clamp((b - Math.abs(d)) / (b - a), 0, 1)));
}
const LOW = [[-32, 13], [-13, 12], [-2, 7], [7, 0], [18, 0]], HIGH = [[-63.3, 31], [-40, 24], [-20, 15], [-4, 6], [5.5, 0], [28.2, 0]];
export function wall(g, s, high, y, sx, sy, u) { const { up, shade } = parts(s, -3); flat(g, shade, 0, y, sx, sy, u); sheetUp(g, up, 0, y, u, sx, sy, [-30, 0, 30, 50, 70, 100, 134], over(high ? HIGH : LOW, () => 1)); }
const HOUSE = [[15.3, 24, 12.5, 38], [14.4, 22.4, 11.6, 35], [15.8, 25, 13, 40], [14.2, 21.5, 11.2, 34]], LAMPLIT = new Map();
resting(() => { PARTS.clear(); LAMPLIT.clear(); });
function lamplit(up, glow, dusk) {
  if (!glow || !dusk) return inLight(up.im, dusk); let c = LAMPLIT.get(up.im); if (c && c.dusk === dusk) return c;
  LAMPLIT.set(up.im, c = Object.assign(made(up.im), { dusk })); keep(() => { const q = c.getContext('2d'), k = up.im.width / up.w; q.drawImage(inLight(up.im, dusk), 0, 0); q.globalCompositeOperation = 'lighter'; q.drawImage(glow.im, (glow.x - up.x) * k, (glow.y - up.y) * k, glow.w * k, glow.h * k); q.globalCompositeOperation = 'destination-in'; q.drawImage(up.im, 0, 0); }, null, []); return c;
}
export function house(g, s, glow, dusk, i, x, y, sx, sy, u) {
  const [w, top, eaves, back] = HOUSE[i], { up, shade } = parts(s, -back), h = d => top - (top - eaves) * Math.min(1, Math.abs(d) / w), q = { ...up, im: lamplit(up, glow, dusk) };
  flat(g, shade && { ...shade, im: inLight(shade.im, dusk) }, x, y, sx, sy, u); sheetUp(g, q, x, y, u, sx, sy, [-w - 0.4, 0, w + 0.4], [d => [-back - h(d), h(d)], d => [1.4 - h(d), h(d)]]);
  g.save(); g.beginPath(); for (const [d, v] of [[-w, eaves], [0, top], [w, eaves], [w, -1], [-w, -1]]) { const [X, Y] = seenAt(x + d, y + 0.9, v); g.lineTo(sx(X), sy(Y)); } g.closePath(); g.clip();
  sheetUp(g, q, x, y, u, sx, sy, [-w, 0, w], [24, 18, 12, 6, 0].map(z => () => [0.9 - z, z])); g.restore();
}
export const before = (g, glow, x, y, sx, sy, u) => { const k = glow.im.height / glow.h, a = -glow.y - 0.4; g.drawImage(glow.im, 0, a * k, glow.im.width, (glow.h - a) * k, sx(x + glow.x), sy(y - 0.4), glow.w * u, (glow.h - a) * u); };
