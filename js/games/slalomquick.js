import { store } from '../core/store.js';
import { trying } from './slalomrides.js';
import { QUICKS } from './slalomquicks.js';

export const QLINE = { top: 1.12, half: 1.3, count: 3, look: 'rut', show: 0.6, found: true, line: true };
export const QLINE_READ = { ...QLINE };
export const setQline = o => Object.assign(QLINE, o);
export const STRIP_DY = 1;

export function stripsOf(c) {
  const list = QUICKS[c] || [];
  return list.slice(0, QLINE.count).map((q, i) => ({ i, y0: q.y0, y1: q.y0 + q.xs.length - 1, xs: q.xs, half: QLINE.half, top: QLINE.look === 'ice' ? 1 : QLINE.top, look: QLINE.look, rode: 0, seen: 0 }));
}
export function attachQuick(S) {
  if (!S || S.mode !== 'course' || S.remix || trying(S)) { if (S) delete S.quick; return S; }
  S.quick = stripsOf(S.course);
  if (!S.quick.length) delete S.quick;
  return S;
}
export const stripX = (q, y) => {
  const u = (y - q.y0) / STRIP_DY, i = Math.floor(u);
  if (i < 0 || i >= q.xs.length - 1) return null;
  return q.xs[i] + (q.xs[i + 1] - q.xs[i]) * (u - i);
};
export function stripAt(S) {
  if (!S.quick || S.noQuick || S.air > 0 || S.down > 0) return null;
  for (const q of S.quick) {
    if (S.y < q.y0 || S.y > q.y1) continue;
    const x = stripX(q, S.y);
    if (x != null && Math.abs(S.x - x) < q.half) return q;
  }
  return null;
}
export const quickTop = S => { const q = stripAt(S); return q ? q.top : 1; };
export const quickIce = S => { const q = stripAt(S); return !!q && q.look === 'ice'; };

export function quickStep(S, ev) {
  if (!S.quick) return;
  const on = stripAt(S);
  for (const q of S.quick) {
    if (S.y >= q.y0 && S.y <= q.y1) { q.seen++; if (on === q) q.rode++; }
    else if (S.y > q.y1 && q.seen && !q.done) {
      q.done = true;
      if (q.rode / q.seen >= 0.7) { q.held = true; ev.push({ quick: q }); }
    }
  }
}
const foundKey = c => 'slalom:quick:c' + c;
export const foundOf = c => new Set(store.get(foundKey(c)) || []);
export function markFound(c, i) {
  const f = foundOf(c);
  if (f.has(i)) return false;
  f.add(i); store.set(foundKey(c), [...f]);
  return true;
}
export const quickTotal = last => { let n = 0; for (let c = 1; c <= last; c++) n += Math.min(QLINE.count, (QUICKS[c] || []).length); return n; };
export const quickFound = last => { let n = 0; for (let c = 1; c <= last; c++) n += foundOf(c).size; return n; };

const LEAD = 14, LOOK = 6;
export function rideAim(T, tx) {
  if (!T.quick) return tx;
  for (const q of T.quick) if (T.y > q.y0 - LEAD && T.y < q.y1 - 2) {
    const x = stripX(q, Math.max(q.y0, Math.min(q.y1 - 1, T.y + LOOK)));
    if (x != null) { const k = Math.min(1, (T.y - (q.y0 - LEAD)) / LEAD); return tx + (x - tx) * k; }
  }
  return tx;
}
