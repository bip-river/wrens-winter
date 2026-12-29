import { surpriseOn } from './slalomsurprise.js';
import { BIRCHES, LAYOUT as G } from './slalomglade.js';
import { play } from '../core/sfx.js';
import { bell } from './slalomsong.js';

const r1 = v => Math.round(v * 10) / 10, roll = n => { const v = Math.sin(n * 91.7 + 13.1) * 9341.7; return v - Math.floor(v); };
export const WAVE = { from: 1520, run: 64, first: 0.35, leaves: 120 };
const FREE = [1612, 1650], ARCH = 1669;
const MIDDLE = [[29, 1706, 1, 30], [74, 1722, -1, 29], [22, 1741, 1, 31], [79, 1757, -1, 30], [33, 1772, 1, 29], [70, 1789, -1, 30], [25, 1806, 1, 30], [78, 1822, -1, 29], [59, 1733, -1, 27], [41, 1750, 1, 28], [61, 1766, -1, 28], [45, 1783, 1, 29], [57, 1800, -1, 28], [42, 1816, 1, 28]];
let made = null;
export const WOOD = () => made || (made = (() => {
  const L = [], out = []; let i = 1000;
  const add = (x, y, dir, d) => { i++; L.push({ i: i - 1, k: 'big', wood: 1, rough: 1, slow: 1.18, x0: r1(x), y0: r1(y), x1: r1(x + dir * d), y1: r1(y - 1.5 + 3 * roll(i)), z0: 0, z1: 0, d }); };
  for (let y = 1528, n = 0; y < 1850; y += 17, n++) for (const side of [-1, 1]) {
    const Y = y + (side > 0 ? 8 : 0) + 11 * roll(n * 7 + side); if ((Y > FREE[0] && Y < FREE[1]) || (side > 0 && Y < 1548) || Math.abs(Y - ARCH) < 9) continue;
    const back = 13 - 17 * roll(n * 3.3 + side * 5), long = 20 + 13 * roll(n * 5.1 + side); const off = Y < FREE[1] ? Math.max(back, 4) : back; add(side < 0 ? -off : 100 + off, Y, -side, Y < FREE[1] ? Math.min(long, 24 + off) : long);
  }
  for (const q of MIDDLE) add(...q);
  const inTree = b => G.trees.some(([x, y]) => Math.abs(b.y0 - y) < 3.6 && x > Math.min(b.x0, b.x1) - 3 && x < Math.max(b.x0, b.x1) + 3), inOther = b => out.some(q => Math.abs(q.y0 - b.y0) < 5 && Math.abs((q.x0 + q.x1) / 2 - (b.x0 + b.x1) / 2) < 22);
  for (const b of L) for (const m of [0, 2, -2, 4, -4, 6, -6, 8, -8]) { const c = { ...b, y0: b.y0 + m, y1: b.y1 + m }; if (inTree(c) || inOther(c)) continue; c.wait = WAVE.first + (c.y0 - WAVE.from) / WAVE.run + 0.12 * ((c.i * 7) % 3 - 1); out.push(c); break; }
  return out;
})());
export const isWood = S => surpriseOn(S, 'wood');
let all = null;
export const birches = S => (isWood(S) ? all || (all = [...BIRCHES, ...WOOD()]) : BIRCHES);
const lastOf = k => BIRCHES.filter(b => b.k === k).at(k === 'big' ? -1 : 0).i;
const begun = (S, R) => { if (R.wood == null) { const a = S.world.sp[lastOf('big')] ?? R.nudge, b = S.world.sp[lastOf('arch')]; R.wood = a ?? (b != null ? b - (G.fin - WAVE.from) / WAVE.run - WAVE.first : null); } return R.wood; };
export const freedAt = (S, R, b) => { if (!b.wood) return S.world.sp[b.i] ?? (R.nudge != null && b.i === lastOf('big') ? R.nudge : S.world.sp[b.i]); const at = begun(S, R), woke = R.woke && R.woke[b.i]; if (woke != null && !(at != null && at + b.wait < woke)) return woke; return at != null && R.t >= at + b.wait ? at + b.wait : null; };
export function wood(S, R, burst) {
  if (!isWood(S)) return; const up = R.up || (R.up = new Set()), woke = R.woke || (R.woke = {});
  if (R.nudge == null) { const b = BIRCHES[lastOf('big')]; if (S.world.sp[b.i] == null && S.y > Math.max(b.y0, b.y1) + 7.2 && S.y < G.fin) { R.nudge = R.t; burst(b); try { play('silk', { gain: 0.8, rate: 0.85, lp: 3600 }); } catch {  } } }
  if (!S.ended) for (const b of WOOD()) if (!up.has(b.i) && woke[b.i] == null && b.y0 > R.y - 2 && b.y0 < R.y + 21 && R.x > Math.min(b.x0, b.x1) - 5 && R.x < Math.max(b.x0, b.x1) + 5) woke[b.i] = R.t;
  for (const b of WOOD()) {
    const at = up.has(b.i) ? null : freedAt(S, R, b); if (at == null) continue; up.add(b.i); if (R.t - at > 1) continue; burst(b);
    try { const n = up.size, pan = Math.max(-0.6, Math.min(0.6, ((b.x0 + b.x1) / 2 - 50) / 60)), far = Math.max(0.35, 1 - n / 40); play('silk', { gain: 0.75 * far, rate: 0.8 + 0.2 * roll(n), lp: 3400, pan }); if (n % 3 === 1) play('snowfall', { gain: 0.6 * far, rate: 0.9 + 0.2 * roll(n + 5), delay: 0.12, pan }); if (n % 2) bell([0, 2, 4, 7, 9][n % 5] + (n > 14 ? 7 : 2), { vel: 0.2 + 0.2 * far, pan }); } catch {  }
  }
}
