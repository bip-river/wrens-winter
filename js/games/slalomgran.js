import { surpriseOn } from './slalomsurprise.js';
import { KIT } from './slalomgranshillart.js';
import { SKIER, drawSkier, skierState } from './slalomskier.js';
import { seenAt } from './slalomrise.js';
import { play } from '../core/sfx.js';
import { bell } from './slalomsong.js';
import { giveWay } from './slalomgiveway.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, snd = f => { try { f(); } catch {  } };
export const TOSS = { x: 67, y: 240, at: 160, wind: 0.4, fly: 0.95, hold: 0.55, into: 0.4, high: 4.5, faces: 1.25 };
export const isGran = S => surpriseOn(S, 'gran');
const ONE = { r: 1.12, roll: 0, turn: 0, way: 0, hang: 2, h: 0.3 }, HOME = [{ x: TOSS.x, y: TOSS.y, n: 'gran' }]; let stands = null;
const since = R => (R.toss == null ? null : R.d - R.toss), flown = R => { const e = since(R); return e == null ? -1 : (e - TOSS.wind) / TOSS.fly; }, held = R => { const e = since(R); return e == null || R.dropped ? -1 : e - TOSS.wind - TOSS.fly; };
const NEAR = [4.6, -2.6], glove = (R, at = 1) => { const p = R.palm || NEAR; return [R.x + lerp(NEAR[0], p[0], at), R.y + lerp(NEAR[1], p[1], at)]; };
const gran = R => (R.gives && R.gives.gran) || HOME[0];

export function granSees(S, R) {
  if (!isGran(S)) return; giveWay(HOME, R.gives || (R.gives = {}), R, R.dt, []);
  if (R.toss == null && S.y > TOSS.at) R.toss = S.y > TOSS.at + 40 ? R.t - 60 : R.t; if (R.toss == null) return;
  const q = flown(R), live = R.live && R.t - R.toss < 4; R.runs = S.ended || S.down > 0 ? 0 : S.speed;
  if (q > 0 && !R.threw) { R.threw = 1; if (live) snd(() => play('silk', { gain: 0.5, rate: 1.5, lp: 4200, pan: 0.3 })); }
  if (q > 0 && q < 1 && S.down > 0 && !R.dropped) R.dropped = [clamp(R.x + 7.5, 6, 94), R.y + 2];
  if (q >= 1 && !R.caught) { R.caught = 1; if (live) snd(() => { if (R.dropped) { play('plop1', { gain: 0.5, rate: 0.9 }); return; } play('plop2', { gain: 0.55, rate: 1.7, lp: 3000 }); [4, 7, 11].forEach((s, i) => bell(3 + s, { vel: 0.46 - 0.05 * i, after: 0.07 * i, pan: 0.15 })); }); }
}
function arm(S, R) {
  const e = since(R), me = { to: -1, free: -1, spin: TOSS.faces, look: 0 }, W = TOSS.wind, to = Math.atan2(gran(R).x - R.x, R.y - gran(R).y), eyes = spin => clamp(to - spin, -0.9, 0.9);
  if (e == null) { const far = TOSS.at - S.y; return { ...me, look: eyes(me.spin), wave: ss((150 - far) / 14) * (1 - 0.5 * ss((14 - far) / 14)), ph: R.now * 8 }; }
  const spin = TOSS.faces * (1 - 0.5 * ss((e - W - 0.45) / 1.2)), w = e < W * 0.6 ? 0 : e < W ? ss((e - W * 0.6) / (W * 0.4)) : 1 + ss((e - W) / 0.22), hurl = ss(e / (W * 0.5)) * (1 - ss((e - W - 0.45) / 0.45));
  return { ...me, spin, look: eyes(spin), lead: hurl * (w < 1 ? lerp(-0.45, 0.25, w) : 0.4), hurl, w, wave: e < W ? 0.5 * (1 - ss(e / 0.15)) : ss((e - 1.6) / 0.25) * (1 - ss((e - 5) / 0.4)), ph: R.now * 9 };
}
const SIZE = 1.05;
export function drawGran(g, S, R, u, sx, sy, { SUN, SHADE, apple }) {
  const was = { jacket: SKIER.jacket, helmet: SKIER.helmet }, at = gran(R), walks = at.step || 0, T = arm(S, R), [X, Y, near] = seenAt(at.x, at.y, 0), k = near * SIZE; let hand = null; T.tell = (x, y, c, v) => { hand = [x * 1.4 * k, y * 1.4 * k]; if (flown(R) <= 0) { ONE.turn = 0; apple(x * v, y * v, u, ONE); } }; T.look += clamp(-walks / 60, -0.3, 0.3);
  const px = sx(X + 4.4), py = sy(Y + 3), tx = px + 1.9 * u, ty = py - 3.6 * u, line = (c, w, x0, y0, x1, y1) => { g.strokeStyle = c; g.lineWidth = w * u; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }, on = q => [lerp(px, tx, q), lerp(py, ty, q)]; g.save(); g.lineCap = 'round';
  line(`rgba(${SHADE},.5)`, 0.42, px, py, tx + (4.6 * SUN[0]) * u, ty + (1.3 + 4.6 * SUN[1]) * u); g.fillStyle = '#33363f'; g.beginPath(); g.ellipse(...on(0.09), 0.62 * u, 0.42 * u, 0, 0, 7); g.fill(); line('#4a4f5b', 0.3, px, py, tx, ty); line('#8d95a3', 0.1, ...on(0.12), ...on(0.8)); line('#2d2f37', 0.56, ...on(0.8), tx, ty); line('#d9b15a', 0.2, ...on(0.96), ...[on(0.8)[0] + 0.7 * u, on(0.8)[1] + 0.5 * u]); g.restore();
  Object.assign(SKIER, KIT); g.save(); g.translate(sx(X), sy(Y)); g.scale(k, k);
  drawSkier(g, u * 1.4, { rise: 1, cast: 1, below: 0, grown: 1, falls: SUN, shadow: `rgba(${SHADE},.5)`, vx: 0, speed: 0, floor: 20, down: false, lift: 0, time: 0, wob: null, st: stands || (stands = skierState()), fall: null, p: 0, slid: 1, back: null, on: null, float: 1, idle: 40 + R.now % 1000, wait: null, push: null, stop: null, trick: T, wall: null });
  g.restore(); Object.assign(SKIER, was); if (!hand) return;
  if (flown(R) <= 0) R.gone = [at.x + hand[0], at.y + hand[1]];
}
const course = (R, q) => { const [x0, y0] = R.gone || [TOSS.x - 5, TOSS.y - 3], [x1, y1] = R.dropped || glove(R, ss((q - 0.62) / 0.38)); return [lerp(x0, x1, q), lerp(y0, y1 + (R.dropped ? 0 : (R.runs || 0) * TOSS.fly * (1 - q)), q), 4 * TOSS.high * q * (1 - q)]; };
export function appleUnder(R, u, sx, sy, SUN, shade) { const q = flown(R); if (!(q > 0) || (q >= 1 && !R.dropped)) return; const [x, y, h] = course(R, Math.min(1, q)), z = h + (R.dropped ? 5 * (1 - Math.min(1, q)) : 5 * (1 - 0.7 * ss((q - 0.6) / 0.4))), [X, Y, n] = seenAt(x + z * SUN[0], y + (R.dropped ? 0 : 1.5) + z * SUN[1], 0); shade(sx(X), sy(Y), 1.3 * u * n, Math.min(z, 4)); }
export function appleThrown(g, R, u, sx, sy, apple) {
  const q = flown(R), c = held(R);
  if (q > 0 && (q < 1 || R.dropped)) { const [x, y, z] = course(R, Math.min(1, q)), [X, Y, n] = seenAt(x, y, z); ONE.turn = 9 * Math.min(1, q); apple(sx(X), sy(Y), u * n * (1 + 0.02 * z), ONE); return; }
  if (c < 0 || c >= TOSS.hold + TOSS.into) return;
  const [x, y] = glove(R);
  if (c < 0.45) { g.globalAlpha = 0.9 * (1 - c / 0.45); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 0.3 * u; for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, r0 = 2.2 + 5 * c, r1 = r0 + 1.6; g.beginPath(); g.moveTo(sx(x + Math.cos(a) * r0), sy(y + Math.sin(a) * r0)); g.lineTo(sx(x + Math.cos(a) * r1), sy(y + Math.sin(a) * r1)); g.stroke(); } g.globalAlpha = 1; }
}
export function reaches(S, R) {
  if (!isGran(S) || !R || R.dropped || S.air > 0 || S.down > 0) return null; const e = since(R); if (e == null) return null;
  const c = held(R), t = ss((c - TOSS.hold) / TOSS.into), off = ss((c - TOSS.hold - TOSS.into) / 0.3), pick = ss((c + 0.4) / 0.35) * (1 - t) * (1 - 0.2 * Math.sin(Math.PI * clamp(c / 0.26, 0, 1))), stow = t * (1 - off);
  if (!(pick + stow > 0)) { R.palm = null; return null; }
  return { lift: 0, cast: 1, trick: { pick, stow, to: 1, hang: Math.max(pick, stow), tell: (x, y, g, v) => { R.palm = [x * 1.4, y * 1.4]; if (c >= 0 && t < 1 && R.fruit) { g.save(); g.globalAlpha = 1 - ss((t - 0.75) / 0.2); R.fruit(g, x * v, y * v, v / 1.4 * (1 - 0.35 * t), ONE); g.restore(); } } } };
}
