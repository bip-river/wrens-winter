import { keep } from './slalompalette.js';
import { LAY as G } from './slalomflowerslay.js';
import { onSnow } from './slalomflowers.js';
import { eyeNow, isUp, seenAt, seenOn, standUp, through } from './slalomrise.js';
import { resting } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const RISE = { cols: 4, lo: -14, hi: 8, eye: 230, down: 75 };
const LOW = 2.6, HOLLOW = 3.4, BROOK = -5.5;
export const lowAt = y => {
  if (y > 1290) return 0; let z = -LOW * ss((1262 - y) / 50);
  for (const [, a, , b] of G.leaps) if (y > a && y < b + 4) z -= HOLLOW * ss((y - a) / 19) * ss((b + 4 - y) / (b - a - 10)) * ss((1290 - y) / 50);
  return z;
};
const bank = (x, y) => 3.5 * (ss((8 - x) / 20) + ss((x - 92) / 20)) * ss((y - 60) / 100);
export const groundAt = (x, y) => (onSnow(clamp(x, 0, 100), y) ? 0 : lowAt(y) + bank(x, y));
export function sinks(R, S) { const to = S.world.in ? lowAt(R.y) : 0; R.low = (R.low || 0) + (to - (R.low || 0)) * (1 - Math.exp(-9 * R.dt)); }
export const seat = (x, y, z = 0) => { if (!isUp()) return [x, y - z, 1]; const b = groundAt(x, y); return seenAt(x, y + b, b + z); };
export const brookAt = (x, y) => (isUp() ? seenAt(x, y + BROOK, BROOK) : [x, y, 1]);

const SIDE = new Map();
resting(() => { SIDE.clear(); });
const side = s => {
  let c = SIDE.get(s.im); if (c || typeof document === 'undefined') return c || s;
  keep(() => { const im = Object.assign(document.createElement('canvas'), { width: s.im.width, height: s.im.height }), q = im.getContext('2d'); q.drawImage(s.im, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(84,124,190,.62)'; q.fillRect(0, 0, im.width, im.height); SIDE.set(s.im, c = { ...s, im }); }, null, []);
  return c;
};
export function slab(g, thick, u, dots, turn, draw) {
  const n = isUp() ? Math.min(9, Math.ceil(thick * dots / 2.5)) : 0; for (let i = n; i > 0; i--) { g.save(); g.translate(0, thick * i / n * u); if (turn) g.rotate(turn); draw(g, side); g.restore(); }
  g.save(); if (turn) g.rotate(turn); draw(g, s => s); g.restore();
}

const TALL = 0.95, TREE = v => TALL * Math.max(0, -v);
const hides = (s, x, y, z, k, px, py) => { const [d, v] = seenOn(x, y - z, px, py - 3, v => z + TREE(v)), h = -s.y * k; return v < -2 && v > -h * 0.97 && Math.abs(d - (s.x + s.w / 2) * k) < s.w * k * 0.5 + 1.5; };
export function fir(g, s, x, y, k, S, R, id, sx, sy, u) {
  if (!s) return; const z = groundAt(x, y), Y = y + z, veils = R.veils || (R.veils = new Map()), hid = isUp() && y > R.y + 2 && y < R.y + 48 && !S.ended && [0, 0.1, 0.2].some(q => hides(s, x, Y, z, k, R.x + (S.vx || 0) * q, R.y + (S.speed || 0) * q)); let veil = veils.get(id) || 0;
  if (R.dt > 0 && R.veiled !== R.n) { R.veiled = R.n; R.fresh = new Set(); } if (R.dt > 0 && !R.fresh.has(id)) { R.fresh.add(id); veil = clamp(veil + (hid ? 7 : -5) * R.dt, 0, 1); if (veil) veils.set(id, veil); else veils.delete(id); }
  through(g, sx(R.x), sy(R.y - 3), 9 * u, 0.6 * ss(veil), h => standUp(h, k === 1 ? s : { ...s, x: s.x * k, y: s.y * k, w: s.w * k, h: s.h * k }, x, Y, u, sx, sy, z, TREE, 24));
}
export { isUp };
