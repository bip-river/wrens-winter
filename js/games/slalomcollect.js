import { railX } from './slalomrides.js';
import { ROOF, roofHigh } from './slalomroof.js';
import { herdWay } from './slalomherd.js';
import { clamp } from '../core/util.js';
import { store } from '../core/store.js';
import { WIDE, EDGE, SKIER } from './slalomhill.js';
import { planKey, planned, warmPlan, planNow, openPlan, warmCourse, keepPlan } from './slalomcollectplan.js';
import { LAID } from './slalomlaid.js';
import { GREAT, bankFoot, bankHigh } from './slalombank.js';
import { rockFoot } from './slalomcanyon.js';

export const COLLECT = {
  on: true, many: 'some', reach: 'some', fall: 'half',
  open: 25, shield: 10, catch: 5, reachR: 1.7, climb: true, layout: 'course',
  modes: { course: true, daily: true, open: true, free: true },
};
export const COLLECT_V1 = JSON.parse(JSON.stringify(COLLECT));
export const setCollect = o => { for (const k in o) { if (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) && COLLECT[k] && typeof COLLECT[k] === 'object') Object.assign(COLLECT[k], o[k]); else COLLECT[k] = o[k]; } };

export const HERD_STRING = { out: 1.5 };

const dayNo = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5);
export const h01 = n => { const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };

export function collectOn(S) {
  if (!COLLECT.on || !S || S.practice || S.planner) return false;
  const m = S.mode === 'open' ? (S.free ? 'free' : 'open') : S.mode;
  return !!COLLECT.modes[m];
}
export const seedOf = (S, fresh = true) => (S.mode === 'course' ? S.course * 101 + (S.remix ? 7 : 0) : S.mode === 'daily' ? (S.day || 3) * 13 : (S.seed || 1)) * 0.0137
  + (COLLECT.layout === 'run' && fresh ? Math.floor(Math.random() * 1e5) * 0.731 : COLLECT.layout === 'day' ? dayNo() * 0.917 : 0);
const browser = () => typeof document !== 'undefined';
export function laidRibbons() { for (const [k, q] of Object.entries(LAID)) { const S = { mode: 'course', course: parseInt(k, 10), remix: k.endsWith('r') }; keepPlan(planKey({ ...S, collect: { key: seedOf(S, false) } }), q.plan); } }
export function attachCollect(S) {
  if (!collectOn(S)) { if (S) delete S.collect; return S; }
  S.collect = {
    items: [], loose: [], got: 0, all: 0, held: 0, chain: 0, best: 0, pops: [],
    bows: 0, ties: [], flies: [], knots: [], ups: [], key: seedOf(S), course: S.mode === 'course' ? S.course : 0,
  };
  const C = S.collect;
  if (S.mode === 'open') { C.ready = true; C.tried = new Set(); C.strGaps = new Set(); return S; }
  C.pkey = planKey(S);
  const P = planned(C.pkey);
  if (P) use(C, P, S);
  else if (browser()) warmPlan(S, C.pkey, C.key, 0);
  else use(C, planNow(S, C.pkey, C.key), S);
  return S;
}
function use(C, P, S) {
  C.items = P.items.map(it => ({ ...it })); C.all = P.all;
  (S.rails || []).forEach((r, k) => {
    const by = new Set(C.items.filter(it => it.y > r.y0 - 6 && it.y < r.y1 + 12).map(it => it.s));
    C.items = C.items.filter(it => !by.has(it.s));
    for (let j = 0; j < 5; j++) { const y = r.y0 + (r.y1 - r.y0) * (0.28 + 0.155 * j), x = railX(r, y); C.items.push({ x, y, x0: x, kind: 'ribbon', s: 900 + k, j, ph: h01(y) * 6.28, seed: h01(y * 3), shape: 'ride' }); }
    C.items.sort((p, q) => p.y - q.y);
  });
  for (const p of S.pipes || []) {
    C.items = C.items.filter(it => it.y < p.y0 || it.y > p.y1);
    S.gates.filter(g => g.pipe).forEach((q, k) => {
      if (k % 2 === 0) return;
      for (let j = 0; j < 5; j++) { const y = q.y - 20 + 10 * j, x = p.x + q.pipe * (p.half + 4.4 + 3.6 * Math.sin(Math.PI * (j + 0.5) / 5)); C.items.push({ x, y, x0: x, kind: 'ribbon', s: 950 + k, j, ph: h01(y) * 6.28, seed: h01(y * 3), shape: 'ride' }); }
    });
    C.items.sort((a, b) => a.y - b.y);
  }
  for (const w of S.powders || []) if (w.bowl) C.items = C.items.filter(it => it.y < w.bowl[0] - 10 || it.y > w.bowl[1]);
  for (const h of S.herds || []) {
    C.items = C.items.filter(it => it.y < h.y0 - 20 || it.y > h.y1 + 20);
    h.turns.filter(q => q.out).forEach((q, k) => { for (let j = 0; j < 4; j++) { const y = q.y - 15 + 10 * j, x = herdWay(h, y) + q.out * HERD_STRING.out; C.items.push({ x, y, x0: x, kind: 'ribbon', s: 930 + k, j, ph: h01(y) * 6.28, seed: h01(y * 3), shape: 'ride' }); } });
    C.items.sort((a, b) => a.y - b.y);
  }
  (S.roofs || []).forEach((r, k) => {
    C.items = C.items.filter(it => it.y < r.y0 - r.drift - 8 || it.y > r.y1 + (r.fly || 60) * 0.85);
    for (let j = 0; j < 5; j++) { const y = r.y0 - 8 + (r.y1 - r.y0 + 4) * j / 4, x = r.x; C.items.push({ x, y, x0: x, lift: roofHigh(r, x, y) * ROOF.tilt, kind: 'ribbon', s: 990 + k, j, ph: h01(y) * 6.28, seed: h01(y * 3), shape: 'ride' }); }
    C.items.sort((a, b) => a.y - b.y);
  });
  (S.banks || []).filter(b => b.star).forEach((b, k) => {
    C.items = C.items.filter(it => it.y < b.y0 - 4 || it.y > b.y1);
    for (let j = 0; j < 10; j++) { const y = b.y0 + (b.y1 - b.y0) * (0.3 + 0.058 * j), x = bankFoot(b, y) + b.side * b.wide * 0.74; C.items.push({ x, y, x0: x, lift: bankHigh(b, x, y) * GREAT.tilt, kind: 'ribbon', s: 910 + k, j, ph: h01(y) * 6.28, seed: h01(y * 3), shape: 'ride' }); }
    C.items.sort((a, b) => a.y - b.y);
  });
  for (const c of S.canyons || []) {
    C.items = C.items.filter(it => it.y < c.gap[0] - 24 || it.y > c.gap[1] + 24);
    const A = c.at.filter(q => q[0] > c.gap[0] && q[0] < c.gap[1]);
    for (let i = 0; i + 1 < A.length; i += 2) for (let j = 0; j < 5; j++) { const y = A[i][0] + (A[i + 1][0] - A[i][0]) * (0.2 + 0.15 * j), x = (rockFoot(c, y, -1) + rockFoot(c, y, 1)) / 2; C.items.push({ x, y, x0: x, kind: 'ribbon', s: 890 + i, j, ph: h01(y) * 6.28, seed: h01(y * 3), shape: 'ride' }); }
    C.items.sort((a, b) => a.y - b.y);
  }
  if ((S.canyons || []).length || (S.banks || []).length || (S.roofs || []).length || (S.rails || []).length || (S.pipes || []).length || (S.powders || []).length || (S.herds || []).length) C.all = C.items.length;
  C.ready = true;
  if (browser()) CAME.set(C, performance.now() / 1000);
}
export const CAME = new WeakMap();
export function collectReady(S) {
  const C = S && S.collect;
  if (!C || C.ready) return;
  use(C, planNow(S, C.pkey, C.key), S);
}
export function warmCollect(course, remix = false) {
  if (!COLLECT.on || !COLLECT.modes.course || COLLECT.layout === 'run') return;
  warmCourse(course, remix, (c, r) => seedOf({ mode: 'course', course: c, remix: r }, false));
}

export function collectStep(S, ev, dt) {
  const C = S.collect;
  if (!C) return;
  if (!C.ready) collectReady(S);
  if (S.mode === 'open' && C.tried) { openPlan(S, C); C.items = C.items.filter(it => it.y > S.y - 60); }
  const t = S.time || 0, R = SKIER + COLLECT.reachR;
  const up = !(S.down > 0);
  for (const it of C.items) {
    if (it.got) continue;
    if (it.y < S.y - 12) { if (!it.passed) { it.passed = true; if (it.kind === 'ribbon') C.chain = 0; } continue; }
    if (it.y > S.y + 30) break;
    if (!up) continue;
    if (Math.hypot(it.x - S.x, (it.y - S.y) * 1.2) < R) take(S, it, ev);
  }
  for (const q of C.loose) {
    if (q.got || t < q.ready || t > q.until) continue;
    if (up && Math.hypot(q.x - S.x, (q.y - S.y) * 1.2) < R + 0.4) { q.got = true; if (q.own) C.got++; C.held++; C.pops.push({ x: q.x, y: q.y, at: t, kind: 'back' }); ev.push({ collect: q, back: true }); bowCheck(S, ev); }
  }
  C.ties = C.ties.filter(b => t - b.at < 1.6);
  if (C.flies) C.flies = C.flies.filter(f => t - f.at < 0.5);
  if (C.knots) C.knots = C.knots.filter(b => t - b.at < 1.6);
  if (C.ups) C.ups = C.ups.filter(f => t - f.at < 0.8);
  C.loose = C.loose.filter(q => !q.got && t < q.until + 0.6);
  C.pops = C.pops.filter(p => t - p.at < 0.9);
}
export const reachOf = () => SKIER + COLLECT.reachR;
function take(S, it, ev) {
  const C = S.collect, t = S.time || 0;
  it.got = true; it.at = t;
  C.pops.push({ x: it.x, y: it.y - (it.lift || 0), at: t, kind: it.kind });
  if (it.kind === 'ribbon' && C.flies) C.flies.push({ x: it.x, y: it.y, at: t, ph: it.ph || 0 });
  if (C.ups) C.ups.push({ x: it.x, y: it.y, at: t, ph: it.ph || 0 });
  C.got++; C.held++;
  const prev = C.lastS === it.s && C.lastJ === it.j - 1;
  C.chain = prev ? C.chain + 1 : 1;
  C.best = Math.max(C.best, C.chain);
  C.lastS = it.s; C.lastJ = it.j;
  const whole = C.items.filter(q => q.s === it.s && q.kind === 'ribbon');
  const done = whole.every(q => q.got);
  if (done && C.knots) C.knots.push({ s: it.s, at: t, n: whole.length });
  ev.push({ collect: it, chain: C.chain, whole: done ? whole.length : 0 });
  bowCheck(S, ev);
}
const scoredOpen = S => S.mode === 'open' && !S.free && !S.planner;
function bowCheck(S, ev) {
  const C = S.collect;
  if (!scoredOpen(S) || !COLLECT.open || C.held < COLLECT.open) return;
  C.held -= COLLECT.open; C.bows++;
  C.ties.push({ at: S.time || 0, x: S.x, y: S.y });
  S.warm = (S.warm || 0) + 1;
  ev.push({ chance: true, bow: true });
}
export function collectGuard(S, ev) {
  const C = S.collect;
  if (!C) return;
  if ((S.mode === 'course' || S.mode === 'daily') && !S.planner && COLLECT.catch > 0) {
    for (const e of ev.slice()) {
      if (!(e.gate && !e.made) || C.held < COLLECT.catch) continue;
      const n = C.held;
      throwOff(S, n, 0.6);
      S.caught = (S.caught || 0) + 1; e.caught = true; e.gate.caught = true;
      ev.push({ shield: n, missed: true, caught: true });
    }
    return;
  }
  if (!scoredOpen(S)) return;
  for (const e of ev.slice()) {
    const fell = !!e.fall, missed = !!(e.gate && !e.made);
    if (!fell && !missed) continue;
    if (!COLLECT.shield || C.held < COLLECT.shield) continue;
    const n = C.held;
    throwOff(S, n, missed ? 0.6 : 1);
    S.warm = (S.warm || 0) + 1;
    ev.push({ shield: n, missed });
  }
}
function throwOff(S, n, spread = 1) {
  const C = S.collect, t = S.time || 0, x0 = S.x, y0 = S.y, own = Math.min(n, C.got);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 0.9 + 0.15 * Math.PI + (h01(t + i) - 0.5) * 0.4;
    const d = (5 + 9 * h01(t * 3 + i * 1.7)) * spread;
    const x = clamp(x0 + Math.cos(a) * d * 1.1, EDGE + 1, WIDE - EDGE - 1), y = y0 + 3 + Math.sin(a) * d;
    C.loose.push({ x, y, fx: x0, fy: y0, at: t, ready: t + 0.7, until: t + 7, kind: 'ribbon', seed: h01(i + t), ph: i, own: i < own });
  }
  C.got -= own; C.held -= n;
}

export function collectFall(S) {
  const C = S.collect;
  if (!C) return null;
  C.chain = 0;
  const n = COLLECT.fall === 'all' ? C.held : COLLECT.fall === 'half' ? Math.ceil(C.held / 2) : 0;
  if (!n) return null;
  throwOff(S, n);
  return { lost: n };
}

export function collectSum(S) {
  const C = S.collect;
  if (!C) return null;
  return { got: C.got, all: C.all, best: C.best, every: C.all > 0 && C.got >= C.all, bows: C.bows || 0 };
}
const RIBBONS_KEY = 'measure:ribbons';
export const seasonRibbons = () => store.get(RIBBONS_KEY, 0) || 0;
export function ribbonsKeep(S) {
  const C = S && S.collect;
  if (!C) return 0;
  const add = Math.max(0, C.got - (C.kept || 0));
  if (add) { store.set(RIBBONS_KEY, seasonRibbons() + add); C.kept = C.got; }
  return add;
}
