import { store } from '../core/store.js';

export const SHARP = {
  on: true,
  low: 2,
  top: 3,
  late: 0.08,
  smooth: 0.02,
  frames: 240,
  gap: 25,
  retry: 20,
  most: 160,
};
const KEY = 'opt:slalom:sharp';
const read = () => { const s = store.get(KEY, null); return s && typeof s === 'object' ? s : { low: false, smooth: 0, wait: SHARP.retry }; };
let mem = null;
const state = () => (mem || (mem = read()));
const save = () => store.set(KEY, state());

const screen = () => (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
export function sharpness(dev = screen()) {
  const full = Math.min(SHARP.top, dev);
  return SHARP.on && state().low && full > SHARP.low ? SHARP.low : full;
}
export const lowered = () => SHARP.on && !!state().low && Math.min(SHARP.top, screen()) > SHARP.low;

let gaps = [], draws = [], lastT = 0;
export function frame(now, draw = 0) {
  if (lastT && now > lastT) { gaps.push(now - lastT); draws.push(draw); }
  lastT = now;
}
export const pause = () => { lastT = 0; };

const at = (a, q) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; };
export const lateShare = g => (g.length ? g.filter(x => x > SHARP.gap).length / g.length : 0);

export let judged = null;

export function settle(dev = screen()) {
  const g = gaps, d = draws;
  gaps = []; draws = []; lastT = 0;
  if (g.length) judged = { frames: g.length, late: Math.round(lateShare(g) * 100) / 100, quick: Math.round(at(g, 0.1)), usual: Math.round(at(g, 0.5)), draw: d.length ? Math.round(at(d, 0.5)) : 0 };
  if (!SHARP.on || Math.min(SHARP.top, dev) <= SHARP.low || g.length < SHARP.frames) return false;
  const st = state(), late = lateShare(g);
  if (!st.low) {
    if (late < SHARP.late) return false;
    st.low = true; st.smooth = 0; save();
    return true;
  }
  if (late >= SHARP.smooth) { st.smooth = 0; save(); return false; }
  st.smooth = (st.smooth || 0) + 1;
  if (st.smooth < (st.wait || SHARP.retry)) { save(); return false; }
  st.low = false; st.smooth = 0; st.wait = Math.min(SHARP.most, (st.wait || SHARP.retry) * 2);
  save();
  return true;
}

export function resetSharp() { store.del(KEY); mem = null; gaps = []; draws = []; lastT = 0; }
