import { surpriseOn } from './slalomsurprise.js';
import { groundAt } from './slalomorchard.js';
import { LAY as G } from './slalomorchardlay.js';
import { pipeHalf, pipeMid } from './slalompipe.js';

const { abs, min, max, sin, cos, atan2, hypot, sign, PI } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const P = G.pipe, FLAGS = G.flags.map(([s, y]) => [y + 12, s]);
export const BARREL = { from: 506, to: 1110, lead: [46, 17], swing: 0.8, late: 2.3, near: 1, off: 36, half: 5.2, r: 3.7, body: 3.1, cost: 0.34, apples: 4, again: 1.4, away: 46 };
const DROP = 52;
const ROLLS = [-3.4, -2.4, -1.2, 0, 1.2, 2.4, 3.4].map(d => [d, BARREL.r - Math.sqrt(BARREL.r ** 2 - d * d)]);
export const barrelLies = (x, y) => ROLLS.reduce((h, [d, less]) => max(h, groundAt(x + d, y) - less), -99);
const swingAt = y => { const L = FLAGS; if (y <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (y < L[i][0]) return lerp(L[i - 1][1], L[i][1], 0.5 - 0.5 * cos(PI * (y - L[i - 1][0]) / (L[i][0] - L[i - 1][0]))); return L.at(-1)[1]; };
const leadAt = y => lerp(...BARREL.lead, ss((y - 560) / 420));
const OUT = 46, TREES = G.trees.map(([x, y]) => [x, y, 4.5]);
export function clearOut(S, B, s) {
  const q = { x: B.x, y: B.y, h: 0 }, near = [...TREES, ...S.gates.flatMap(g => (g.pipe ? [[g.x - g.w / 2, g.y, 1.4], [g.x + g.w / 2, g.y, 1.4]] : []))].filter(o => o[1] > B.y - 12 && o[1] < B.y + 160); let v = B.vx;
  for (let i = 0; i < 60 && q.x > -14 && q.x < 114; i++) { v += (s * OUT - v) * 0.1; q.x += v / 30; q.y += B.vy / 30; q.h = clamp(atan2(v, max(20, B.vy)), -0.95, 0.95); if (abs(q.x - pipeMid(P, q.y)) > pipeHalf(P, q.y) - 9 && near.some(([x, y, r]) => gapTo(q, x, y)[0] < r)) return false; }
  return true;
}
export function gapTo(B, x, y) {
  const c = cos(B.h), s = -sin(B.h), a = clamp((x - B.x) * c + (y - B.y) * s, -(BARREL.half - 1), BARREL.half - 1), dx = x - B.x - c * a, dy = y - B.y - s * a, d = hypot(dx, dy) || 1e-3; return [d - BARREL.r, dx / d, dy / d];
}
export function barrel(S, W, dt, lose, say) {
  if (!surpriseOn(S, 'barrel') || S.practice || W.barrel === 0) return;
  let B = W.barrel;
  if (!B) {
    if (S.y < BARREL.from || S.y > BARREL.to - 200) return;
    const y = S.y + BARREL.lead[0] - 2, side = -swingAt(S.y) || -1; B = W.barrel = { side, x: 50 + side * 66, y, z: 0, vx: -side * 44, vy: S.speed * 0.95, vz: 0, h: 0, m: 'in', late: 0, up: 0, missed: S.missed, hit: -9, n: 0, t: S.time }; say('barrel');
  }
  if (B.push) { const q = min(1, dt / B.push.for); S.vx += (B.push.vx - S.vx) * q; B.push.for -= dt; if (B.push.for <= 0) B.push = null; }
  const down = S.down > 0; B.up = S.air > 0 ? 0.6 : max(0, (B.up || 0) - dt); const fly = B.up > 0;
  if (S.missed > B.missed && B.m === 'roll' && B.done == null && S.y < BARREL.to) B.late = BARREL.late; B.missed = S.missed; if (B.late > 0) B.late = down || S.y > BARREL.to ? 0 : B.late - (fly ? 0.4 : 1) * dt;
  if (B.m === 'in' && !B.air && S.time - B.t > 0.5) { B.m = 'roll'; B.lands = S.time + 0.4; }
  if (B.m === 'roll' && !B.air && (B.done != null ? S.time - B.done > 0.7 : S.y > BARREL.to && !(B.late > 0))) { const s = sign(B.vx) || 1; if (abs(B.vx) > 14 && ((S.x - B.x) * s < 4 || S.y > BARREL.to + 160) && clearOut(S, B, s)) { B.m = 'out'; B.t = S.time; B.side = s; say('barrel out', s); } }
  if (B.m === 'out' && (B.x < -14 || B.x > 114 || B.y > S.y + 210 || B.y < S.y - 90)) { W.barrel = 0; return; }
  const late = B.late > 0 && !down && !fly, lead = late ? BARREL.near : B.done != null || S.y > BARREL.to + 100 ? BARREL.off : B.late > 0 ? max(leadAt(S.y), min(B.y - S.y, 30)) : leadAt(S.y), on = down ? 34 : S.speed;
  if (B.m !== 'out') { const want = clamp(on + (S.y + lead - B.y) * (late ? 1.3 : 2), 14, on + 40); B.vy += (want - B.vy) * min(1, dt * 4); } B.y += B.vy * dt;
  if (B.m === 'out') B.vx += (B.side * OUT - B.vx) * min(1, dt * 3);
  else if (!B.air) {
    let to = pipeMid(P, B.y) - swingAt(B.y - leadAt(S.y) + 2) * (late ? 0.42 : BARREL.swing) * pipeHalf(P, B.y);
    if (!late) { const near = ss((13 - abs(B.y - S.y)) / 5), s = B.x < S.x ? -1 : 1, c = pipeMid(P, B.y), w = pipeHalf(P, B.y) - BARREL.half; if (near > 0 && (to - S.x) * s < 13) to = lerp(to, clamp(S.x + s * 13, c - w, c + w), near); }
    const w = B.m === 'in' ? 3.4 : 6.5, free = B.done == null ? 1 : ss((S.time - B.done - 0.25) / 0.9), a = clamp(w * w * (to - B.x) - 1.9 * w * B.vx, -420, 420) * free; B.vx += a * dt;
  }
  if (B.m === 'roll' && B.done != null) { const o = B.x - pipeMid(P, B.y), e = abs(o) - (pipeHalf(P, B.y) - 12); if (e > 0) B.vx -= sign(o) * min(1500, 130 * e + 14 * max(0, B.vx * sign(o))) * dt; }
  B.x += B.vx * dt;
  const flat = groundAt(B.x, B.y), g = B.m === 'out' ? lerp(flat, barrelLies(B.x, B.y), ss((S.time - B.t) / 0.3)) : B.m === 'in' ? barrelLies(B.x, B.y) : B.lands > S.time ? lerp(flat, barrelLies(B.x, B.y), (B.lands - S.time) / 0.4) : flat; B.vz -= DROP * dt; B.z += B.vz * dt; if (B.z <= g) { if (B.vz < -16) say('thump', Math.round(-B.vz)); B.vz = B.air ? max(0, -B.vz * 0.22) : (g - (B.g ?? g)) / dt; B.vz = clamp(B.vz, -30, B.m === 'out' ? 24 : 14); B.z = g; B.air = 0; } else if (!B.air && B.m === 'roll' && B.vz < 12 && B.z - g < 0.7) B.z = g; else if (B.z > g + 0.8) B.air = 1; B.g = g;
  const h = clamp(atan2(B.vx, max(20, B.vy)), -0.95, 0.95); if (!B.air) B.h += (h - B.h) * min(1, dt * 12);
  touch(S, W, B, dt, lose, say);
}
function touch(S, W, B, dt, lose, say) {
  const high = S.air > 0 ? (W.up || 0) - B.z : 0; if (high > 2 * BARREL.r + 1) return;
  const G0 = gapTo(B, S.x, S.y), G1 = gapTo(B, S.x, S.y + 4.2), [d, nx, ny] = G1[0] < G0[0] ? G1 : G0, in_ = BARREL.body - d; if (in_ <= 0) return;
  const off = S.air > 0 ? min(in_, 110 * dt) : in_; B.x -= nx * off; B.y -= ny * off;
  const into = -((S.vx - B.vx) * nx + (S.speed - B.vy) * ny);
  if (S.guess || S.down > 0 || S.air > 0 || S.time - B.hit < BARREL.again) return;
  const side = -(sign(nx) || 1), hard = clamp(0.35 + into / 50, 0.35, 1); B.hit = S.time; B.n++; B.late = 0; B.done = S.time; if (B.m !== 'out') { B.vx = side * (24 + 14 * hard); B.vy = max(B.vy, S.speed * 1.05) + 16; } B.vz = max(B.vz, 2.5 * hard);
  S.speed *= 1 - BARREL.cost * hard; S.sling = 0; S.flow = 0; B.push = { vx: -side * 16 * hard, for: 0.13 }; S.stumble = { at: S.time, side: -side }; S.wob = { at: S.time, in: 0.09, dur: 0.95 + 0.35 * hard, amp: 0.5 + 0.4 * hard, side: -side, style: hard > 0.8 ? 'hand' : 'ski', what: 'barrel' };
  lose(Math.round(BARREL.apples * hard)); say('knock', Math.round(S.x * 10) / 10, Math.round(S.y * 10) / 10, side, Math.round(hard * 100) / 100); return true;
}
