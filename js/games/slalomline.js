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

export const LINE = { name: 'Fastest line' };
export const SPLITS = { count: 4 };

export const LINE_BASES = ['line', 'tight', ...STILLS.map((_, i) => i)];
const fresh = S => newCourse(S.course);
export function lineRun(S, p, keep = false, quick = true) {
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
const lineKey = S => 'line:' + S.course + JSON.stringify(LINES[S.course] || null) + JSON.stringify([QLINE.top, QLINE.half, QLINE.count, 'rut']);
function* lineSteps(S) {
  const key = lineKey(S);
  if (lines.has(key)) return lines.get(key);
  yield;
  const p = LINES[S.course];
  let g = null;
  if (p && S.mode === 'course') {
    let r = lineRun(S, p, true, false);
    const q = lineRun(S, p, true, true); if (q.clean && q.time < r.time) r = q;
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
export const lineShows = (S, have) => S && S.mode === 'course' && !S.practice && !S.remix && have >= 4;
export const beatsLine = (S, t) => !S.missed && !S.falls && !(S.assist && S.assist < 1) && t <= lineTime(S) + 1e-9;
const beatKey = S => 'slalom:line:c' + S.course;
export const lineBeaten = S => !!store.get(beatKey(S), false);
export const markBeaten = S => store.set(beatKey(S), true);

export function stretchEdges(S, count = SPLITS.count) {
  const n = S.gates.length, ys = [0];
  for (let i = 1; i < count; i++) { const g = S.gates[clamp(Math.round(n * i / count) - 1, 0, n - 1)]; ys.push(g.y + 0.5); }
  ys.push(S.finish);
  return ys;
}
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
