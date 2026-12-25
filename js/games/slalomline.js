import { worldTape } from './slalomworlds.js';
import { clamp } from '../core/util.js';
import { store } from '../core/store.js';
import { newCourse, lastCourse, PENALTY } from './slalomhill.js';
import { follow, steer, step, total } from './slalomski.js';
import { STILLS, GHOST_STEP, stillAim, ghostTimeAt, fastest } from './slalomscore.js';
import { job, need } from './slalomwork.js';
import { trying } from './slalomrides.js';
import { LINES } from './slalomlines.js';
import { QLINE, rideAim, stripsOf } from './slalomquick.js';

export const LINE = { name: 'Fastest line', show: 'diamond', beat: 'outright', within: 0.005, pace: true };
export const SPLITS = { count: 4, vs: 'best', sum: true, tap: true };
export const CLOSE = { from: 'diamond', unit: '%' };
export const CEILING_READ = { line: { ...LINE }, splits: { ...SPLITS }, close: { ...CLOSE } };
export const setCeiling = o => { if (o.line) Object.assign(LINE, o.line); if (o.splits) Object.assign(SPLITS, o.splits); if (o.close) Object.assign(CLOSE, o.close); };

export const LINE_BASES = ['line', 'tight', ...STILLS.map((_, i) => i)];
const fresh = S => newCourse(S.course);
export function lineRun(S, p, keep = false, quick = QLINE.line) {
  const T = fresh(S), base = LINE_BASES[p.b] ?? 'line', off = p.off || [], xs = [], ys = [];
  if (quick) { T.quick = stripsOf(S.course); if (!T.quick.length) delete T.quick; }
  if (p.way && T.world) T.world.line = p.way;
  if (base === 'tight') T.tight = true;
  else if (base !== 'line') T.stillHow = STILLS[base];
  for (let i = 0; i < 60 * 300 && !T.ended; i++) {
    if (keep && i % Math.round(GHOST_STEP * 60) === 0) { xs.push(Math.round(T.x * 10) / 10); ys.push(Math.round(T.y * 10) / 10); }
    const tx = base === 'line' || base === 'tight' ? follow(T) : stillAim(T);
    steer(T, rideAim(T, tx + (off[T.next] || 0)));
    step(T, 1 / 60);
  }
  if (keep) { xs.push(Math.round(T.x * 10) / 10); ys.push(Math.round(T.y * 10) / 10); }
  return { time: total(T), clean: !!(T.ended && !T.missed && !T.falls), x: xs, y: ys, ...(keep && T.world ? { w: worldTape(T) } : {}) };
}
const lines = new Map();
const lineKey = S => 'line:' + S.course + JSON.stringify(LINES[S.course] || null) + (QLINE.line ? JSON.stringify([QLINE.top, QLINE.half, QLINE.count, QLINE.look]) : '');
function* lineSteps(S) {
  const key = lineKey(S);
  if (lines.has(key)) return lines.get(key);
  yield;
  const p = LINES[S.course];
  let g = null;
  if (p && S.mode === 'course') {
    let r = lineRun(S, p, true, false);
    if (QLINE.line) { const q = lineRun(S, p, true, true); if (q.clean && q.time < r.time) r = q; }
    if (r.clean) g = { time: r.time, x: r.x, y: r.y, ...(r.w ? { w: r.w } : {}), line: true };
  }
  lines.set(key, g);
  return g;
}
export function lineOf(S) {
  if (!S || S.mode !== 'course' || S.remix || trying(S)) return null;
  const key = lineKey(S);
  if (!lines.has(key)) { need(key); if (!lines.has(key)) { const it = lineSteps(S); let r; do r = it.next(); while (!r.done); } }
  return lines.get(key);
}
export function warmLine(S, pri = 2e7) {
  if (!S || S.mode !== 'course' || S.remix || trying(S) || !(S.course >= 1 && S.course <= lastCourse())) return;
  const key = lineKey(S);
  if (!lines.has(key)) job(key, () => lineSteps({ mode: 'course', course: S.course }), pri);
}
export const lineTime = S => { const g = lineOf(S); const f = fastest(S); return Math.round(Math.min(g ? g.time : Infinity, f) * 100) / 100; };
export const lineShows = (S, have) => S && S.mode === 'course' && !S.practice && !S.remix && (LINE.show === 'always' || have >= (LINE.show === 'gold' ? 3 : 4));
export const beatsLine = (S, t) => !S.missed && !S.falls && !(S.assist && S.assist < 1) && t <= lineTime(S) * (LINE.beat === 'within' ? 1 + LINE.within : 1) + 1e-9;
const beatKey = S => 'slalom:line:c' + S.course;
export const lineBeaten = S => !!store.get(beatKey(S), false);
export const markBeaten = S => store.set(beatKey(S), true);

export function stretchEdges(S, count = SPLITS.count) {
  const n = S.gates.length, ys = [0];
  for (let i = 1; i < count; i++) { const g = S.gates[clamp(Math.round(n * i / count) - 1, 0, n - 1)]; ys.push(g.y + 0.5); }
  ys.push(S.finish);
  return ys;
}
export const stretchGate = (S, i, count = SPLITS.count) => (i === 0 ? 1 : clamp(Math.round(S.gates.length * i / count), 1, S.gates.length));
export function stretchTimes(S, tape, count = SPLITS.count, end = null) {
  const e = stretchEdges(S, count), at = e.map((y, i) => (i === 0 ? 0 : ghostTimeAt(tape, y)));
  if (end != null && at[count - 1] != null) at[count] = Math.max(at[count - 1], end);
  if (at[count] == null && tape && tape.x && tape.x.length > 1 && at[count - 1] != null) at[count] = Math.max(at[count - 1], (tape.x.length - 1) * GHOST_STEP);
  return at.slice(1).map((t, i) => (t == null || at[i] == null ? null : Math.round((t - at[i]) * 100) / 100));
}
export function runStretches(S, tape, count = SPLITS.count) {
  const t = stretchTimes(S, tape, count, S.ended ? S.time : null), e = stretchEdges(S, count);
  if (t.some(v => v == null)) return t;
  for (const g of S.gates) if (g.state === 2) { const i = clamp(e.findIndex(y => y > g.y) - 1, 0, count - 1); t[i] = Math.round((t[i] + PENALTY) * 100) / 100; }
  return t;
}
const bestKey = S => 'slalom:stretch:c' + S.course + (S.remix ? 'r' : '') + ':' + SPLITS.count;
export const bestStretches = S => store.get(bestKey(S), null);
export function keepStretches(S, times) {
  if (!times || times.some(t => t == null) || S.missed || S.falls || (S.assist && S.assist < 1)) return bestStretches(S);
  const had = bestStretches(S), best = had && had.length === times.length ? had.map((b, i) => Math.min(b, times[i])) : times.slice();
  store.set(bestKey(S), best);
  return best;
}
export function splitsOf(S, mine, theirs, best = null) {
  if (!mine || mine.some(t => t == null)) return null;
  if (theirs && (theirs.length !== mine.length || theirs.some(t => t == null))) theirs = null;
  const parts = mine.map((t, i) => ({ t, d: theirs && theirs[i] != null ? Math.round((t - theirs[i]) * 100) / 100 : null, worst: false }));
  let w = -1, most = 0.04;
  parts.forEach((q, i) => { if (q.d != null && q.d > most) { most = q.d; w = i; } });
  if (w >= 0) parts[w].worst = true;
  const sum = best && best.length === parts.length ? Math.round(best.reduce((a, b) => a + b, 0) * 100) / 100 : null;
  return { parts, sum };
}
export function closeWords(S, t, have) {
  if (!S || S.mode !== 'course' || S.remix) return '';
  if (have < (CLOSE.from === 'diamond' ? 4 : CLOSE.from === 'gold' ? 3 : 0)) return '';
  const L = lineTime(S), d = t - L, name = LINE.name.toLowerCase();
  if (d <= 0) return `${Math.abs(d).toFixed(2)} s under the ${name}!`;
  return CLOSE.unit === 's' ? `${d.toFixed(2)} s off the ${name}` : `${(100 * d / L).toFixed(1)}% off the ${name}`;
}
