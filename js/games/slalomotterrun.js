import { play } from '../core/sfx.js';
import { AT, family, go } from './slalomotters.js';
import { SHOW, bodies, marks, paint, shades } from './slalomottershow.js';
import { draws } from './slalomluck.js';
import { LAY as G } from './slalombeaverslay.js';
import { lies } from './slalombeavers.js';

export const about = (won = 0) => { let odd = 0; for (let n = won; n > 0; n = Math.floor(n / 2)) odd ^= n % 2; return !odd; };
export const meets = (S, s) => { S.world.otters = about(s.won); };

const { sin, cos, min, max, round, random } = Math, FROM = 520, TO = 1090, pan = x => max(-0.6, min(0.6, (x - 50) / 60));
let SOLID = null; const solid = () => (SOLID ||= [...G.stands.filter(p => p[0] > 50 && p[1] > 660 && p[1] < 1040).map(p => [p[0], p[1], p[3]]), ...G.gates.filter(q => q[2] > 700 && q[2] < 960).flatMap(q => [-0.5, 0.5].map(e => [q[0] + e * q[1], q[2], 0.4]))]);
const some = (R, f) => { const O = R.otters; return O && !SHOW.off && R.y > FROM - 30 && R.y < TO ? f(O) : null; };
export function along(S, R, dt, puffs, snd) {
  if (R.otters === undefined && R.y > FROM) { const r = draws(S, 'otters'); R.otters = S.world.otters !== false && R.y < AT.off + 30 ? family({ ground: lies, solid: solid(), seed: r ? 1 + Math.floor(r() * 1e6) : 1 }) : null; }
  some(R, O => { const left = S.speed || 0; go(O, dt, { x: R.x, y: R.y, vx: S.vx || 0, v: S.down > 0 ? 0 : left, down: S.down > 0, broke: S.world.open[1] > 0 }, (what, x, y, z, k, h) => flies(R, what, x, y, z, k, h, puffs, snd)); });
}
function flies(R, what, x, y, z, k, h, puffs, snd) {
  const s = sin(h || 0), c = cos(h || 0), from = a => ({ on: 1, x: x + c * a * 0.8 * k, y: y - s * a * 0.8 * k, z: z + 0.15, behind: 1 });
  const out = (n, wide, up, r, on = 0) => {
    puffs(R, max(1, round(n * 0.5)), (a, b) => { const e = (a - 0.5) * 2, f = on * (0.6 + 0.6 * b); return { ...from(e), vx: c * e * wide * 0.7 + s * f, vy: -s * e * wide * 0.7 + c * f, vz: up * (0.3 + 0.5 * random()), r: r * (0.35 + 0.65 * b * b), life: 0.20 + 0.30 * a * b + 0.08, g: 40, drag: 2.4 }; });
    puffs(R, round(n * 0.9), (a, b) => { const e = (a - 0.5) * 2, f = on * (0.4 + 0.9 * b), vz = up * (0.35 + 0.95 * random()); return { ...from(e), lump: 1, vx: c * e * wide * 1.1 + s * f, vy: -s * e * wide * 1.1 + c * f, vz, r: (0.10 + 0.30 * b * b * b) * min(1.2, 0.5 + r), life: 2 * vz / 80 + 0.03, g: 80, drag: 0.5 }; });
  };
  if (what === 'foot') out(2 * k, 7, 9, 0.30, 12);
  else if (what === 'mole') out(3 * k, 9, 12, 0.42, 4);
  else if (what === 'spray') out(2, 13, 9 * k, 0.42, 24);
  else if (what === 'flop') { out(12 * k, 20, 13, 0.60, 34); if (R.live) snd(() => play('thud2', { gain: 0.16 * k, rate: 1.9, lp: 1500, pan: pan(x) })); }
  else if (what === 'land') { out(16 * k, 24, 16, 0.75, 34); if (R.live) snd(() => play('thud2', { gain: 0.22 * k, rate: 1.6, lp: 1300, pan: pan(x) })); }
  else if (what === 'plow') out(7 * k, 24, 24 * k, 0.95, 40);
  else if (what === 'bump') { out(26, 24, 24, 0.85, 36); if (R.live) snd(() => play('thud2', { gain: 0.3, rate: 1.3, lp: 1200, pan: pan(x) })); }
  else if (what === 'dive' || what === 'pop') { out(20 * k, 18, 24, 0.75, what === 'pop' ? 14 : -10); if (R.live) snd(() => play('thud2', { gain: 0.2 * k, rate: 1.8, lp: 1800, pan: pan(x) })); }
}
export const below = (g, R, top, bottom, sx, sy, u) => some(R, O => { paint(O, u * ((typeof window !== 'undefined' && window.devicePixelRatio) || 1)); if (SHOW.off) return; marks(g, O, top, bottom, sx, sy, u); shades(g, sx, sy, u); });
export const among = R => some(R, () => bodies()) || [];
