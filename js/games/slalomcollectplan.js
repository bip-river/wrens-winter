import { clamp } from '../core/util.js';
import { WIDE, EDGE, TUNE, rOf, ridgeAt, inPatch, onSlush, onWall, pondAt, newCourse } from './slalomhill.js';
import { blobReach } from './slalomnature.js';
import { follow, steer, step } from './slalomski.js';
import { job, need, pending } from './slalomwork.js';
import { worldGaps, worldHole, worldHoles } from './slalomworlds.js';
import { COLLECT, h01, reachOf } from './slalomcollect.js';

export const THUMB = {
  ribbon: { look: 1.5, rate: 80, reach: 0.5, lead: 1, wob: 0 },
};
export const setThumb = o => { for (const k in o) Object.assign(THUMB[k], o[k]); };
const BUDGET = 90;
const OFF = { line: [0, 0.6], easy: [1, 3], some: [3.5, 6.5], daring: [7, 11] };
const SHAPES = ['arc', 'diagonal', 'ess', 'fall'];
const PIECE = 40;

export function clear(S, x, y, pad = 2.2) {
  if (x < EDGE + 2 || x > WIDE - EDGE - 2) return false;
  for (const o of S.obs) {
    if (Math.abs(o.y - y) > 14) continue;
    if (o.kind === 'log') { if (Math.abs(o.x - x) < (o.half || 10) + pad && Math.abs(o.y - y) < 2.5) return false; continue; }
    if (o.kind === 'block') { if (Math.abs(o.y - y) < 4 && Math.abs(o.x - x) < (o.half || o.r || 4) + pad) return false; continue; }
    if (Math.hypot(o.x - x, (o.y - y) * 1.1) < rOf(o) + pad) return false;
  }
  for (const g of S.gates) {
    if (Math.abs(g.y - y) > 4) continue;
    const half = (g.w || 10) / 2;
    if (Math.abs(Math.abs(g.x - x) - half) < 2.6) return false;
  }
  if (S.world && worldHole(S, x, y)) return false;
  for (const c of S.creeks || []) if (Math.abs(c.y - y) < (c.amp || 2) * 2 + 6) return false;
  for (const c of S.cornices || []) if (Math.abs(c.y - y) < 9) return false;
  for (const r of S.ramps || []) if (Math.abs(r.y - y) < 8 && Math.abs(r.x - x) < 9) return false;
  for (const p of S.patches || []) {
    if (p.kind === 'zone' || Math.abs(p.y - y) > blobReach(p).y + 4) continue;
    if (inPatch(p, x, y) || inPatch(p, x - 2.5, y) || inPatch(p, x + 2.5, y) || inPatch(p, x, y - 2.5) || inPatch(p, x, y + 2.5)) return false;
  }
  for (const d of [-2, 0, 2]) if (onSlush(S, y + d, x) || onWall(S, y + d, x) || pondAt(S, y + d, x)) return false;
  for (const c of S.crests || []) if (Math.abs(c.y - y) < 6) return false;
  for (const r of S.ridges || []) if (y > r.y0 - 4 && y < r.y1 + 4) return false;
  return true;
}

function bare(S) {
  const T = structuredClone(S);
  delete T.collect; delete T.quick;
  T.started = true;
  return T;
}

function* rideSteps(S0, out) {
  const T = bare(S0), snaps = [], path = [];
  let last = -1;
  for (let i = 0; i < 60 * 300 && !T.ended; i++) {
    if (T.next !== last) { last = T.next; snaps[last] = structuredClone(T); }
    if (i % 3 === 0) path.push({ x: T.x, y: T.y, t: T.time, v: T.speed });
    steer(T, follow(T));
    step(T, 1 / 60);
    if (i % (PIECE * 3) === 0) yield;
  }
  path.push({ x: T.x, y: T.y, t: T.time, v: T.speed });
  out.snaps = snaps; out.path = path; out.end = T.time;
}
export function lineAt(path, y) {
  let lo = 0, hi = path.length - 1;
  if (!path.length) return { x: WIDE / 2, t: 0 };
  if (y <= path[0].y) return path[0];
  if (y >= path[hi].y) return path[hi];
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (path[m].y < y) lo = m; else hi = m; }
  const a = path[lo], b = path[hi], f = (y - a.y) / ((b.y - a.y) || 1);
  return { x: a.x + (b.x - a.x) * f, t: a.t + (b.t - a.t) * f, v: a.v + (b.v - a.v) * f };
}
function wayAt(S, path, y) {
  for (const r of S.ridges || []) if (y >= r.y0 && y <= r.y1) return ridgeAt(r, y).x;
  return lineAt(path, y).x;
}

function* trySteps(snap, gi, targets, th, res) {
  const T = structuredClone(snap), m0 = T.missed, f0 = T.falls;
  const Rs = targets.map(q => reachOf(q) - th.reach), got = targets.map(() => false);
  const stopN = (T.gates[gi + 1] || T.gates[gi]).n, past = () => !T.gates[T.next] || T.gates[T.next].n > stopN;
  let aim = follow(T);
  res.ok = false; res.got = got;
  for (let i = 0; i < 60 * 14 && !T.ended; i++) {
    let want = follow(T);
    const j = targets.findIndex((q, k) => !got[k] && q.y > T.y - 1);
    const ng = T.gates[T.next];
    if (j >= 0 && targets[j].y - T.y < Math.max(8, T.speed * th.look) && (!ng || targets[j].y < ng.y + 0.5)) {
      const q = targets[j], soon = Math.max(0.12, (q.y - T.y) / Math.max(5, T.speed));
      want = T.x + clamp((q.x - T.x) / soon / TUNE.follow * th.lead, -16, 16) + (th.wob ? th.wob * Math.sin(T.time * 2.9 + q.y * 0.37) : 0);
    }
    const mx = th.rate / 60;
    aim += clamp(want - aim, -mx, mx);
    steer(T, aim);
    step(T, 1 / 60);
    if (res.trace) res.trace.push([T.x, T.y, aim]);
    targets.forEach((q, k) => {
      if (got[k] || Math.hypot(q.x - T.x, (q.y - T.y) * 1.2) >= Rs[k]) return;
      got[k] = true;
    });
    if (T.falls > f0 || T.missed > m0) { res.why = T.falls > f0 ? 'fall' : 'miss'; return; }
    if (past()) break;
    if (i % PIECE === PIECE - 1) yield;
  }
  res.ok = got.every(Boolean) && T.missed === m0 && T.falls === f0;
  if (!res.ok) res.why = 'got ' + got.filter(Boolean).length + '/' + got.length;
  res.t = T.time; res.y = T.y;
}

const STEP = 8, SLOPE = 0.5;
function layString(S, path, a, b, k, o0, o1, n, tweak = 0) {
  const span = b.y - a.y, room = span * 0.62;
  const shape = SHAPES[Math.floor(h01(k + 4.1 + tweak * 0.37) * SHAPES.length)];
  const count = Math.min(3 + Math.floor(h01(k + tweak * 0.11) * 3), 1 + Math.floor(room / STEP));
  if (count < 3) return null;
  const len = (count - 1) * STEP, y0 = a.y + span * 0.19 + (room - len) * h01(k + 2.9 + (tweak > 3 ? tweak * 0.53 : 0));
  const side = (h01(k + 0.5) < 0.5 ? -1 : 1) * (tweak % 2 ? -1 : 1);
  const off = (o0 + (o1 - o0) * h01(k + 0.9 + tweak * 0.23)) * (tweak >= 2 ? 0.7 : 1);
  const back = h01(k + 6.1) < 0.5;
  const pts = [];
  for (let j = 0; j < count; j++) {
    const u = j / (count - 1), y = y0 + j * STEP, x0 = wayAt(S, path, y);
    let dx;
    if (shape === 'arc') { const amp = Math.min(off * 0.7, SLOPE * len / Math.PI); dx = off - amp + amp * Math.sin(Math.PI * u); }
    else if (shape === 'diagonal') { const d0 = off * 0.25, d1 = Math.min(off, d0 + SLOPE * len), v = back ? 1 - u : u; dx = d0 + (d1 - d0) * v; }
    else if (shape === 'ess') { const amp = Math.min(off * 0.4, SLOPE * len / (2 * Math.PI)); dx = off * 0.7 + amp * Math.sin(2 * Math.PI * u); }
    else dx = off * 0.8;
    pts.push({ x: x0 + side * dx, y });
  }
  if (!pts.every(p => clear(S, p.x, p.y))) return null;
  return pts.map((p, j) => ({ x: p.x, y: p.y, x0: p.x, kind: 'ribbon', s: n, j, ph: h01(k + j) * 6.28, seed: h01(k * 3 + j), shape }));
}
const plans = new Map();
export const planKey = S => [S.mode, S.mode === 'daily' ? S.day : S.course, S.remix ? 'r' : '', JSON.stringify([COLLECT.many, COLLECT.reach, COLLECT.layout, THUMB]), S.collect ? S.collect.key : 0].join(':');
export const planned = key => plans.get(key);
export const forgetPlans = () => plans.clear();
export const keepPlan = (key, plan) => plans.set(key, plan);

export function* planSteps(S0, key, seed) {
  if (plans.has(key)) return plans.get(key);
  const R = {};
  yield* rideSteps(S0, R);
  const { snaps, path } = R, G = S0.gates, items = [];
  let tries = 0;
  const stat = {};
  const attempt = function* (gi, targets, th) {
    if (!snaps[gi] || tries >= BUDGET) return { ok: false };
    tries++;
    const res = {};
    yield* trySteps(snaps[gi], gi, targets, th, res);
    const kk = targets[0].kind + ':' + (Object.keys(THUMB).find(k => THUMB[k] === th) || '?') + (res.ok ? '+' : '-' + (res.why || '').split(' ')[0]); stat[kk] = (stat[kk] || 0) + 1;
    return res;
  };
  const aloft = (a, b) => !!S0.world && worldGaps(S0, a.y, b.y);
  const gaps = G.map((g, i) => i).filter(i => i > 0 && G[i].y - G[i - 1].y >= 14 && snaps[i] && !aloft(G[i - 1], G[i]));
  const want = Math.round(({ few: 10, some: 15, plenty: 20 }[COLLECT.many] || 15) * (0.7 + 0.3 * h01(seed + 0.37)));
  const [o0, o1] = OFF[COLLECT.reach] || OFF.some;
  const order = gaps.slice();
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(h01(seed + i * 0.91) * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const strGaps = new Set(), turns = S0.world && worldHoles(S0) ? 16 : 4;
  let all = 0;
  for (const i of gaps.slice(0, S0.world ? 8 : 3)) {
    let done = false;
    for (let tw = 0; tw < turns && !done; tw++) {
      const str = layString(S0, path, G[i - 1], G[i], seed + i * 1.37, OFF.line[0], OFF.line[1], i, tw);
      if (!str) continue;
      const res = yield* attempt(i, str, THUMB.ribbon);
      if (!res.ok) continue;
      items.push(...str); all += str.length; strGaps.add(i); done = true;
    }
    if (done) break;
  }
  for (const i of order) {
    if (strGaps.has(i)) continue;
    if (all >= want) break;
    if (strGaps.has(i - 1) || strGaps.has(i + 1)) continue;
    for (let tw = 0; tw < turns; tw++) {
      const str = layString(S0, path, G[i - 1], G[i], seed + i * 1.37, o0, o1, i, tw);
      if (!str) continue;
      const res = yield* attempt(i, str, THUMB.ribbon);
      if (!res.ok) continue;
      items.push(...str); all += str.length; strGaps.add(i);
      break;
    }
  }
  items.sort((p, q) => p.y - q.y);
  const plan = { items, all, tries, stat };
  plans.set(key, plan);
  return plan;
}
function finish(it) { let r; do r = it.next(); while (!r.done); return r.value; }

export function warmPlan(S, key, seed, pri = 0) {
  if (plans.has(key) || pending('collect:' + key)) return;
  const S0 = bare(S);
  job('collect:' + key, () => planSteps(S0, key, seed), pri);
}
export function warmCourse(course, remix, seedOf, pri = 2e7) {
  const fake = { mode: 'course', course, remix, collect: { key: seedOf(course, remix) } };
  const key = planKey(fake);
  if (plans.has(key) || pending('collect:' + key)) return;
  job('collect:' + key, () => (function* () { const S = newCourse(course, remix); yield; return yield* planSteps(bare(S), key, fake.collect.key); })(), pri);
}
export function planNow(S, key, seed) {
  if (plans.has(key)) return plans.get(key);
  if (pending('collect:' + key)) need('collect:' + key);
  if (plans.has(key)) return plans.get(key);
  return finish(planSteps(bare(S), key, seed));
}

const GAPS = { few: 0.1, some: 0.15, plenty: 0.21 };
export function* openSteps(S, bn, C) {
  if (C.tried.has(bn)) return;
  C.tried.add(bn);
  const G = S.gates, gi = G.findIndex(g => g.n === bn);
  if (gi < 1 || S.next >= gi) return;
  const a = G[gi - 1], b = G[gi];
  if (b.y - a.y < 14) return;
  const k = C.key + bn * 1.37, chance = GAPS[COLLECT.many] || GAPS.some;
  const wantStr = h01(k + 0.13) < chance && !C.strGaps.has(bn - 1) && !C.strGaps.has(bn - 2);
  if (!wantStr) return;
  const T = bare(S), at = () => (T.gates[T.next] ? T.gates[T.next].n : Infinity);
  for (let i = 0; i < 60 * 20 && !T.ended && at() < bn; i++) { steer(T, follow(T)); step(T, 1 / 60); if (i % PIECE === PIECE - 1) yield; }
  if (T.ended || at() !== bn) return;
  const ti = T.next, path = [{ x: T.x, y: T.y }];
  { const R = structuredClone(T); for (let i = 0; i < 60 * 6 && !R.ended && (R.gates[R.next] ? R.gates[R.next].n : 1e9) <= bn + 1; i++) { steer(R, follow(R)); step(R, 1 / 60); if (i % 3 === 0) path.push({ x: R.x, y: R.y }); } }
  const [o0, o1] = OFF[COLLECT.reach] || OFF.some;
  for (let tw = 0; tw < 3; tw++) {
    const str = layString(S, path, a, b, k, o0, o1, bn, tw);
    if (!str) continue;
    const res = {};
    yield* trySteps(T, ti, str, THUMB.ribbon, res);
    if (res.ok) { C.items.push(...str); C.all += str.length; C.strGaps.add(bn); break; }
  }
  C.items.sort((p, q) => p.y - q.y);
}
export function openPlan(S, C) {
  const G = S.gates;
  for (let k = 1; k <= 3 && S.next + k < G.length; k++) {
    const bn = G[S.next + k].n, jk = 'collect-open:' + C.key + ':' + bn, near = k === 1;
    if (pending(jk)) { if (near) need(jk); continue; }
    if (C.tried.has(bn)) continue;
    if (near) finish(openSteps(S, bn, C)); else job(jk, () => openSteps(S, bn, C), 0);
  }
}
export const _plan = { layString, trySteps, rideSteps };
