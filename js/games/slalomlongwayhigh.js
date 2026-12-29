import { LAY as Y } from './slalomlongwaylay.js';
import { FEET, LAMPS, TORCHES } from './slalomlongwayland.js';
import { eyeNow, isUp, seenAt, standUp, stood } from './slalomrise.js';
import { resting } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const RISE = { cols: 4, lo: -12, hi: 20, eye: 230, down: 75 }, TARN = -11;
const Z = Float32Array.from(atob(FEET), c => c.charCodeAt(0) / 7 - 12), AT = new Map(Y.trees.map((t, i) => [t, Z[i]]));
export const treeFoot = t => (isUp() ? AT.get(t) || 0 : 0), lampFoot = i => (isUp() ? LAMPS[i] || 0 : 0), torchFoot = i => (isUp() ? TORCHES[i] || 0 : 0), tarnAt = () => (isUp() ? TARN : 0);
export const floorAt = y => (isUp() ? TARN * ss((y - Y.lip + 2) / 17) : 0);
export function sunk(S, R) {
  const L = S.world.leap; if (!L || S.y < Y.lip - 1) return (R.sunk = S.y > Y.lip + 60 ? TARN : 0);
  return (R.sunk = Math.min(R.sunk || 0, TARN * ss(L.down || !(S.air > 0) || !S.flight ? 1 : 1 - S.air / S.flight.air)));
}
export const seat = (x, y, z = 0, foot = 0) => (isUp() ? seenAt(x, y + foot, foot + z) : [x, y - z, 1]);
export const seatsOf = up => (S, o, top, bottom) => (bottom < Y.lip - 30 ? null : { at(x, y, z = 0) { const [X, Y2, k] = seat(x, y, z, floorAt(y)); return { x: X, y: Y2, k }; }, up: up(S), reach: [top - 14, bottom + 40], her: { x: o.x, y: o.y, k: 1 } });
export function lying(z, sx, sy, u) {
  const E = isUp() && eyeNow(); if (!E) return [sx, sy, u]; const k = 1 / Math.max(0.2, 1 - (z - E[3]) / E[2]);
  return [x => sx(E[0] + (x - E[0]) * k), y => sy(E[1] + (y - E[1]) * k), u * k];
}
export function leaned(g, x, y, foot, tall, u, sx, sy) { if (!isUp()) return false; stood(g, x, y + foot, foot, tall, u, sx, sy); return true; }
const TALL = 0.92;
export const tree = (g, s, x, y, foot, k, slim, u, sx, sy) => standUp(g, { im: s.im, x: s.x * k * slim, y: s.y * k, w: s.w * k * slim, h: s.h * k }, x, y + foot, u, sx, sy, foot, v => TALL * Math.max(0, -v), 14);
const SHEETS = new Map(), ROOM = 120, AFTER = 0.1, FEW = 2; let last = -1, left = 0;
resting(() => { SHEETS.clear(); });
export function litTree(g, id, s, lights, turn, ...at) {
  if (turn !== last) { last = turn; left = FEW; }
  let c = SHEETS.get(id); const off = c && c.im === s.im ? lights.reduce((a, [, l], i) => a + Math.abs(Math.min(1, l) - c.lit[i]), 0) : 9;
  if (off > 0.6 || (off > AFTER && left > 0)) {
    left--; const w = s.im.width, h = s.im.height; if (!c) { if (SHEETS.size >= ROOM) { const [k, v] = SHEETS.entries().next().value; SHEETS.delete(k); c = v; } else c = { c: document.createElement('canvas') }; } if (c.c.width !== w || c.c.height !== h) { c.c.width = w; c.c.height = h; }
    const q = c.c.getContext('2d'); q.globalAlpha = 1; q.globalCompositeOperation = 'copy'; q.drawImage(s.im, 0, 0); q.globalCompositeOperation = 'lighter';
    for (const [l, a] of lights) if (l && a > 0.02) { q.globalAlpha = Math.min(1, a); q.drawImage(l.im, 0, 0, w, h); }
    q.globalAlpha = 1; q.globalCompositeOperation = 'destination-in'; q.drawImage(s.im, 0, 0); c.im = s.im; c.lit = lights.map(([, a]) => Math.min(1, a));
  }
  SHEETS.delete(id); SHEETS.set(id, c); tree(g, { ...s, im: c.c }, ...at);
}
export { isUp };
