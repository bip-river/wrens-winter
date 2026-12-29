import { clamp } from '../core/util.js';
import { levelSkid } from './slalomlevel.js';

export const REAL = {
  pitch: { amp: 0.15, green: 0.6, calm: 1, shade: 1 },
  skid: { loss: 0.35, scrub: 0.22, yank: 55, need: 0.15 },
  crowd: { level: 1 },
  people: { every: 12, from: 3, fade: 400 },
  clouds: { every: 1 },
  wind: { k: 1 },
  rush: { gain: 0.5 },
};

const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };

export const PITCH_SEEDS = { 4: 1, 9: 7, 24: 6, 30: 2, 31: -190.056, 34: -15.838 };
function shapeOf(S) {
  const s = ((S.seed | 0) + (S.mode === 'course' ? (PITCH_SEEDS[S.course] || 0) * 1000 : 0)) * 0.731 + (S.mode === 'open' ? 91 : S.mode === 'daily' ? 37 : 0);
  return { L1: 150 + 70 * hash(s + 1), L2: 60 + 25 * hash(s + 2), f1: 6.283 * hash(s + 3), f2: 6.283 * hash(s + 4) };
}
const SHAPES = new WeakMap();
export function pitchRaw(S, y) {
  let sh = SHAPES.get(S);
  if (!sh) { sh = shapeOf(S); SHAPES.set(S, sh); }
  const v = 0.72 * Math.sin(6.283 * y / sh.L1 + sh.f1) + 0.42 * Math.sin(6.283 * y / sh.L2 + sh.f2);
  return clamp(v, -1, 1) * smooth((y - 10) / 30);
}
const CALMS = new WeakMap();
const sigOf = a => (a && a.length ? a.length + ':' + a[0].y : '0');
function calmList(S) {
  const sig = sigOf(S.ramps) + '|' + sigOf(S.crests);
  let c = CALMS.get(S);
  if (c && c.sig === sig) return c.list;
  const list = [];
  for (const r of S.ramps || []) list.push([r.y - 45, Math.max(r.y + 20, r.zone ? r.zone.y + (r.zone.ry || 4) + 4 : r.y + 30)]);
  for (const q of S.crests || []) list.push([q.y - 40, q.y + 8]);
  list.sort((a, b) => a[0] - b[0]);
  CALMS.set(S, { sig, list });
  return list;
}
export function calmAt(S, y) {
  if (!REAL.pitch.calm) return 1;
  const list = calmList(S);
  let k = 1;
  let lo = 0, hi = list.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (list[m][0] < y - 200) lo = m + 1; else hi = m; }
  for (let i = lo; i < list.length && list[i][0] < y + 12; i++) {
    const [a, b] = list[i];
    const d = y < a ? a - y : y > b ? y - b : 0;
    k = Math.min(k, smooth(d / 12));
    if (!k) break;
  }
  return k;
}
export function pitchAt(S, y = S.y, t = 1) {
  const P = REAL.pitch;
  if (S.mode === 'open' && (S.bear || (S.wild && S.wild.ask != null) || (S.dens && S.dens.some(d => d.state === 'sleep')))) return 0;
  const easy = P.green + (1 - P.green) * clamp(t, 0, 1);
  return pitchRaw(S, y) * calmAt(S, y) * easy;
}
export const pitchTop = (S, t = 1, soft = false) => !soft ? 1 + REAL.pitch.amp * pitchAt(S, S.y, t) : 1;

export function skidStep(S, ask, carve, dt, ev) {
  const K = REAL.skid;
  const need = carve > 1e-6 ? ask / carve : 0;
  const k = clamp(((S.lat || 0) - K.yank) / K.yank, 0, 1) * clamp((need - K.need) / 0.15, 0, 1) * clamp((S.speed || 0) / 12, 0, 1) * calmAt(S, S.y);
  S.pivot = (S.pivot || 0) + (k - (S.pivot || 0)) * Math.min(1, dt / (k > (S.pivot || 0) ? 0.05 : 0.2));
  if (S.pivot > 0.02) S.speed *= 1 - K.loss * levelSkid(S) * S.pivot * dt;
  if (k > 0.4 && !(S.pivotAt > S.time - 0.6)) { S.pivotAt = S.time; ev.push({ pivot: Math.round(k * 100) / 100 }); }
  return S.pivot;
}
export const scrubOf = (S, base) => base + (REAL.skid.scrub - base) * calmAt(S, S.y);

export function sunPhase(S, dayPos) {
  if (S.mode === 'open') return dayPos;
  if (S.light === 'dawn' || S.sunup) return 0.04;
  if (S.sundown) return 0.92;
  if (S.light === 'dusk' || S.light === 'nightfall') return 0.95;
  if (S.light === 'night') return null;
  const n = S.mode === 'course' ? S.course : (S.seed | 0);
  return 0.18 + 0.64 * hash(n * 3.17 + 5);
}
export const SUN_STEPS = 12;
export function sunShadow(u, base) {
  if (u == null) return base;
  const q = Math.round(clamp(u, 0, 1) * SUN_STEPS) / SUN_STEPS;
  const low = Math.abs(q - 0.5) * 2;
  const a = -0.5 + 1.55 * q;
  const k = 0.75 + 1.3 * low * low;
  return { a: Math.round(a * 1000) / 1000, k: Math.round(k * 1000) / 1000, alpha: base.alpha };
}

const vn = (t, seed) => { const i = Math.floor(t), f = t - i, a = hash(i * 1.31 + seed), b = hash((i + 1) * 1.31 + seed); return a + (b - a) * smooth(f); };
export function windOf(S, t = S.time || 0) {
  const seed = ((S.seed | 0) % 97) + (S.course || 0) * 3.7 + 0.5;
  const base = (vn(t / 11, seed) - 0.45) * 2;
  const gust = smooth(clamp((vn(t / 3.4, seed + 9) - 0.68) / 0.18, 0, 1));
  const dir = Math.sign(base) || 1;
  return { x: REAL.wind.k * (base + dir * 0.9 * gust), gust };
}

export function peopleAt(S, n, nearLift = false) {
  const P = REAL.people;
  if (S.mode !== 'open' || n < P.from) return 0;
  const left = clamp(1 - (n - P.from) / (P.fade - P.from), 0, 1);
  return (nearLift ? 2 : 1) / P.every * left;
}
