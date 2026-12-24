import { WAITS } from './slalomwaits.js';

export const SETOFF = { look: 'real', ready: true, line: true, tracks: true, settle: 1, sound: true };
export function setSetoff(o = {}) { for (const k of Object.keys(SETOFF)) if (typeof o[k] === typeof SETOFF[k]) SETOFF[k] = o[k]; return SETOFF; }
try {
  const h = typeof location !== 'undefined' ? decodeURIComponent('') : '', m = h.match(/[#&]setoff=(\{[^}]*\})/);
  if (m) setSetoff(JSON.parse(m[1]));
} catch {  }
export const setoffOn = () => SETOFF.look === 'real';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const hump = (e, a, b, c, d) => ease((e - a) / (b - a)) * (1 - ease((e - c) / (d - c)));

export const phaseOf = (c, now) => { const e = now - c.at; return clamp(e < c.first ? e / c.first : 1 + (e - c.first) / c.each, 0, 3); };
export const MIST_WAIT = 0.42;

const of = (name, long) => (q, d) => WAITS[name][1](q * long, d);
export const READY = {
  goggles: { pose: of('goggles', 2), sounds: [[0.32, 'poletick', { gain: 0.1, rate: 1.5 }]] },
  knock: { pose: q => { const k = hump(q, 0, 0.22, 0.72, 1), w = hump(q, 0.24, 0.34, 0.36, 0.47) + hump(q, 0.47, 0.58, 0.6, 0.74); return { look: 0, bob: 0.12 * k, both: { k, x: 1.45 - 0.35 * w, y: 2.3, px: 1.25 - 1.12 * w, py: 5.2, pz: 1.5 } }; }, sounds: [[0.35, 'poletick', { gain: 0.42, rate: 1.12 }], [0.59, 'poletick', { gain: 0.5, rate: 1.06 }]] },
  stamp: { pose: (q, d) => { const a = hump(q, 0, 0.2, 0.26, 0.42), b = hump(q, 0.46, 0.66, 0.72, 0.88), l = d < 0 ? a : b, r = d < 0 ? b : a; return { lift: [l, r], x: 0.42 * (l - r), turn: 0.06 * (l - r), look: 0.1 * (r - l) }; }, sounds: [[0.42, 'plop1', { gain: 0.2, rate: 1.3 }], [0.88, 'plop1', { gain: 0.24, rate: 1.2 }]] },
  plant: { pose: of('plant', 2.1), sounds: [[0.29, 'poletick', { gain: 0.3 }], [0.62, 'poletick', { gain: 0.36 }]] },
  loosen: { pose: (q, d) => { const a = hump(q, 0, 0.26, 0.32, 0.56), b = hump(q, 0.4, 0.68, 0.72, 1); return { turn: 0.5 * (a - b) * d, look: -0.28 * (a - b) * d, x: 0.18 * (a - b) * d, bob: 0.18 * (a + b) }; }, sounds: [] },
  slide: { pose: of('slide', 2.4), sounds: [[0.12, 'swish', { gain: 0.12, rate: 0.8, lp: 4000 }], [0.42, 'swish', { gain: 0.12, rate: 0.86, lp: 4000 }], [0.7, 'swish', { gain: 0.1, rate: 0.8, lp: 4000 }]] },
  brush: { pose: of('brush', 2.5), sounds: [[0.3, 'swish', { gain: 0.08, rate: 1.5, lp: 3500 }], [0.5, 'swish', { gain: 0.08, rate: 1.6, lp: 3500 }]] },
};
export const READY_KINDS = Object.keys(READY);
const FROM = 0.12, TO = 1.9;
export const SET = { from: 1.72, by: 2.35 };

export function readyPose(kind, p, side = 1, gate = 0) {
  const R = READY[kind], q = (p - FROM) / (TO - FROM), W = R && q > 0 && q < 1 ? { ...R.pose(q, side) } : { look: 0 };
  const c = ease((p - SET.from) / (SET.by - SET.from));
  W.look = (W.look || 0) * (1 - c) + gate * (0.35 + 0.65 * c) * (q > 0 && q < 1 ? c : 1);
  W.set = c;
  W.back = 0.55 * c + 0.45 * ease((p - 2.45) / 0.4);
  W.bob = (W.bob || 0) * (1 - c) + 0.75 * c + 0.22 * ease((p - 2.45) / 0.4);
  return W;
}
export function nextReady(last, rnd = Math.random()) { const pool = READY_KINDS.filter(k => !last.includes(k)); return pool[Math.floor(rnd * pool.length) % pool.length]; }
export const readySounds = (kind, p0, p1) => (READY[kind] ? READY[kind].sounds : []).filter(([q]) => { const p = FROM + q * (TO - FROM); return p > p0 && p <= p1; });

export const PUSH = { long: 0.7, steps: [0.5, 0.97, 1.44] };
export const headFloor = (S, floor = 20) => (setoffOn() && S.started && S.time < 1.6 ? floor + 62 * (1 - ease(S.time / 1.6)) : floor);

export const LINE_IN = { from: 0.25, over: 2.1 };
export const lineShare = p => (setoffOn() && SETOFF.line ? ease((p - LINE_IN.from) / LINE_IN.over) : 1);

export function tracksIn(S, side = 1) {
  if (!setoffOn() || !SETOFF.tracks) return [];
  const out = [];
  for (let y = -58; y <= -1; y += 3) { const k = -y / 58; out.push({ x: S.x + side * 9 * Math.sin(k * Math.PI * 0.85) * k ** 0.7, y: S.y + y }); }
  out.push({ x: S.x, y: S.y + 0.4 }, { gap: true, set: true, x: S.x, y: S.y + 0.4 });
  return out;
}
export const STEP_OFF = 3;
export const ghostIn = t => ease((t - 0.9) / 0.8);

export const settleOf = t => (setoffOn() && SETOFF.settle > 0 && t < 1.5 ? 1 + 0.05 * SETOFF.settle * (1 - clamp(t / 1.5, 0, 1)) ** 3 : 1);
