import { ACT, FLAT, METER as K, overAt, placeAt } from './slalommoose.js';

const { sin, cos, abs, min, max, exp, PI } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const bump = (t, a, b, c) => ss((t - a) / (b - a)) * (1 - ss((t - b) / (c - b)));
export const jolt = t => (t < 0 || t > 0.6 ? 0 : t < 0.035 ? t / 0.035 : exp(-7 * (t - 0.035)) * cos(14 * (t - 0.035)));
export const hop = t => (t < 0 || t > 0.32 ? 0 : sin(PI * t / 0.32));
const LIES = { fore: [[0.96, 0.14, 0.05], [0.62, 0.02, 0.22]], hind: [[-0.7, 0.05, 0.05], [-1.1, 0.18, 0.26]] };
export const LEAN = 1.36, DROP = 0.12, SPLAYS = 6;

export const ROUND = 3.1, HICS = 1.0;
const waits = (c, w) => { const t = c % ROUND, down = 1 - ss((t - 0.65) / 0.35) * (1 - ss((t - 2.55) / 0.5)), e = t - HICS - 0.15, on = ss(e / 0.3) * (1 - ss((e - 1.15) / 0.55)), a = e * 5.4; return { graze: down, jaw: 0.3 * down * (1 + sin(c * 6.6)), sway: (0.07 * sin(c * 2) + 0.4 * on * sin(a)) * w, look: [0.95 * on * sin(a - 0.9) * w, (0.35 + 0.6 * cos(a - 0.9)) * on * w], sweep: on * sin(a - 0.6) * w }; };

export function carry(M, P, q, v, calm) {
  const p = placeAt(P, q), c = M.clock, w = calm ? 0.4 : 1, over = overAt(P, q), r = P.down ? q - P.reel : -99, f = P.down ? q - P.down.q : -99, how = f > 0 ? P.down.how : '', way = P.down ? P.down.side : 1, on = ss(v / 3), body = M.body, idle = 1 - ss(q / 6);
  const e = M.hit ? c - M.hit.at : 9, k = M.hit && M.hit.k, side = M.hit ? M.hit.side : 1, reels = ss((r + 8) / 22) * (1 - over), lolls = (1 - over) * (1 - reels) * (1 - idle) * w, l = M.lain, s = sin(p.a), d = cos(p.a), h = M.hic == null ? 9 : c - M.hic;
  const beat = c * 3.1, turn = clamp(r, 0, 99) * 2 * PI / ACT.reel, lean = lolls * (0.24 * sin(beat) + 0.08 * sin(beat * 1.63 + 1)) - way * reels * 0.44 * sin(turn) * w, roll = lolls * (0.7 * sin(beat - 1.1) + 0.2 * sin(beat * 1.63)), round = reels * w, W = waits(c + (P.first || 0), w * idle);
  body.who.wide = clamp(0.95 + lolls * 0.75 * sin(beat * 0.61 + 2) * on, 0.1, 1.75) + 0.5 * reels + 0.6 * idle;
  const trips = k === 'feet' ? 1 : k === 'basket' ? 0.62 : k === 'drift' ? 0.3 : k === 'flag' ? 0.12 : 0, down = trips * bump(e, 0, 0.16, 0.62), up = trips * bump(e, 0.42, 0.66, 1.05), hurt = e < 1 ? exp(-5 * e) * sin(15 * e + 0.4) : 0, shakes = k === 'tree' || k === 'drift' ? bump(e, 0.42, 0.6, 1.25) : 0;
  const nose = how === 'nose' ? ss(f / 11) * (1 - over) : 0, flat = how === 'slip' ? ss(f / 10) ** 1.5 * (1 - over) : 0, back = l == null ? 0 : exp(-6 * l) * abs(sin(10 * l)), hopped = 0.4 * hop(h) * w * (1 - over);
  const to = { x: p.x / K, y: p.y / (K * FLAT), z: -0.30 * down - 0.12 * nose - 0.72 * flat - 0.1 * reels + DROP * over + 0.1 * back + hopped, a: p.a, v: v * (1 - over), tip: -0.44 * down + 0.14 * up - 0.66 * nose + 0.1 * jolt(h) * (1 - over), sway: lean + W.sway * idle + (M.shove || 0) * side - LEAN * over * way * (1 - 0.12 * back) + (nose + flat) * 0.12 * sin(f * 0.5) * w,
    graze: max(0.55 * down, 0.3 * nose, W.graze * idle), alert: 0.5 * (1 - over) * (1 - idle), gather: 0.5 * up, look: [M.look[0] * (1 - over) * (1 - reels) * (1 - idle) + 0.3 * roll + 1.0 * round * sin(turn * 1.5) + W.look[0] * idle, M.look[1] + 0.2 * lolls * sin(beat * 0.8) + 0.5 * nose + 0.5 * flat - 0.4 * hurt + 0.8 * round * cos(turn * 1.5) + W.look[1] * idle + 0.6 * jolt(h)],
    sweep: 0.75 * roll - 0.7 * side * hurt + 1.0 * round * sin(turn * 1.5 - 0.6) + W.sweep * idle - 0.35 * over * way, ears: clamp(0.35 + 0.3 * sin(c * 2.3) + 0.8 * abs(hurt) - jolt(h), -0.3, 1), jaw: 0.25 * lolls * on + 0.6 * abs(hurt) + 0.35 * round + W.jaw * idle + max(0, jolt(h)), shake: shakes * w, breath: 1 + 3 * over, hook: [0.35 * max(0, hurt) + 0.55 * max(0, jolt(h)), side] };
  if (over > 0.02 || nose > 0.02 || flat > 0.02) {
    const t = 1 - exp(-(M.dt || 1 / 60) * (4 + 34 * over)), still = l == null ? 0 : ss(l / 0.4) * (0.3 + 0.7 * exp(-0.5 * l)); to.feet = body.foot.map((F, i) => {
      const hind = i > 1, m = i % 2 ? -1 : 1, under = m === way, [g0, r0, z0] = LIES[hind ? 'hind' : 'fore'][under ? 0 : 1], run = l * 7 + [0, 2.2, 3.4, 5.6][i]; let g = g0, r = r0 * way, z = z0 + 0.3 * back, turned = 0.2, n = t, stays = false;
      if (still) { g += (under ? 0.16 : 0.4) * still * sin(run); z += (under ? 0.06 : 0.22) * still * (1 + cos(run)); turned += 0.4 * still * (1 + cos(run)); }
      if (over < 0.12) { if (flat) { g = hind ? -1.15 : 0.95; r = m * 1.0; z = 0.03; n = max(n, flat * 0.4); } else if (nose) { if (hind) stays = true; else { g = 0.28; r = m * 0.24; z = 0.06; turned = 1.7; n = max(n, nose * 0.4); } } }
      if (stays) return { x: F.x, y: F.y, z: 0, turned: 0, load: 0.5, on: true }; const x = to.x + s * g - d * r, y = to.y + d * g + s * r; return { x: mix(F.x, x, n), y: mix(F.y, y, n), z: mix(F.z, z, n), turned: mix(F.turned, turned, n), load: 0, on: false }; });
  }
  else if (r > SPLAYS) {
    const z = placeAt(P, P.down.q), S = sin(z.a), D = cos(z.a); to.feet = body.foot.map((F, i) => {
      const n = [2, 1, 3, 0].indexOf(i), t = clamp((r - SPLAYS - 7 * n) / 11, 0, 1), hind = i > 1, m = i % 2 ? -1 : 1, g = hind ? -1.12 : 0.86, R = m * (hind ? 0.72 : 0.78); if (t <= 0) return { x: F.x, y: F.y, z: F.z * 0.8, turned: F.turned * 0.8, load: 0.5, on: F.z < 0.02 };
      const u = 1 - exp(-(M.dt || 1 / 60) * (4 + 40 * t)); return { x: mix(F.x, z.x / K + S * g - D * R, u), y: mix(F.y, z.y / (K * FLAT) + D * g + S * R, u), z: 0.22 * sin(PI * t) + 0.8 * hopped, turned: 0.9 * sin(PI * t), load: t < 1 ? 0 : 0.6, on: t >= 1 && hopped < 0.05 }; });
  }
  return to;
}
