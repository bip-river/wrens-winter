import { wrenSvg, KIT, poseFor, FINISH_OFF } from './slalomwrenart.js';
import { POSTCARDS, POSTCARD_LIST } from './slalomwrenpost.js';
import { liveWren } from './slalomwrenlive.js';
import { headOn } from './slalomheadshow.js';
import { mapped } from './slalompalette.js';

export const WREN_READ = { start: 'none', finish: 'face', card: 'postcards', look: { style: 'paint', age: 'young', emblem: true }, move: true };
export const WREN_SHOW = { ...WREN_READ, look: { ...WREN_READ.look } };
export function setWren(o = {}) {
  for (const k of ['start', 'finish', 'card', 'move']) if (o[k] !== undefined) WREN_SHOW[k] = o[k];
  if (o.look) Object.assign(WREN_SHOW.look, o.look);
  if (o.finOff != null) WREN_SHOW.look.fin = o.finOff === 'all' ? { ...FINISH_OFF } : Object.fromEntries(String(o.finOff).split(',').filter(Boolean).map(k => [k.trim(), false]));
  return WREN_SHOW;
}
try {
  const h = typeof location !== 'undefined' ? decodeURIComponent((location.search || '') + ('')) : '';
  const m = h.match(/[#?&]wren=(\{.*?\})(?=$|&|#)/);
  if (m) setWren(JSON.parse(m[1]));
} catch {  }

export function moodOf(r = {}) {
  if (r.falls >= 2) return 'snowy';
  if (r.medal >= 4 || (r.medal === 3 && r.clean)) return 'proud';
  if (r.best && r.medal > 0) return 'laugh';
  if (r.medal > 0) return 'grin';
  if (r.falls === 1) return 'snowy';
  if (r.first) return 'wow';
  return 'calm';
}

export const COVER_POSES = ['lean', 'sit', 'hips', 'look', 'skis', 'wave', 'clap', 'blow', 'shoulder', 'lookback', 'stretch', 'tuck'];
export const REST_POSES = ['sit', 'skis', 'shoulder'];
export const wrenFlowOf = pose => REST_POSES.includes(pose) ? 'rest' : 'start';
const POSE_KEY = 'slalom:wren:pose';
export function nextPose() {
  let n = 0;
  try { n = (+localStorage.getItem(POSE_KEY) || 0); localStorage.setItem(POSE_KEY, String((n + 1) % 1000)); } catch {  }
  return COVER_POSES[n % COVER_POSES.length];
}
export const coverMood = pose => pose === 'wave' ? 'grin' : pose === 'tuck' ? 'focus' : 'calm';

export function wrenNode(o = {}, cls = '') {
  if (!o.pose) o = { ...o, pose: poseFor(o.mood) };
  const d = typeof document !== 'undefined' ? document.createElement('div') : null;
  if (!d) return null;
  d.className = 'sl-wren' + (cls ? ' ' + cls : '') + (WREN_SHOW.move ? ' moving' : '');
  d.setAttribute('role', 'img');
  d.setAttribute('aria-label', o.label || 'Wren');
  const real = o.face && o.sky && WREN_SHOW.move && headOn();
  if (!real) d.innerHTML = wrenSvg({ ...WREN_SHOW.look, ...o });
  d.redraw = (more = {}) => { d.innerHTML = wrenSvg({ ...WREN_SHOW.look, ...o, ...more }); };
  if (WREN_SHOW.move && typeof requestAnimationFrame !== 'undefined') {
    const live = liveWren(d, { ...WREN_SHOW.look, ...o }, { filter: svg => svg.replace(/#[0-9a-fA-F]{6}\b/g, mapped) });
    if (live) { d.classList.add('live', 'sl-calmed'); d.redraw = (more = {}) => live.set(more); d.live = live; }
  }
  return d;
}

export const wearNow = (night = false) => ({ ...KIT, lamp: !!night });

export function wrenBoard(won = 0, { her: withHer = true } = {}) {
  if (typeof document === 'undefined') return null;
  const box = document.createElement('div');
  box.className = 'sl-wren-board';
  const n = withHer ? nextPose() : 'sit', pose = REST_POSES[Math.max(0, COVER_POSES.indexOf(n)) % REST_POSES.length];
  const her = withHer && wrenNode({ wear: wearNow(), pose, mood: coverMood(pose), flow: 'rest' }, 'sl-wren-board-her');
  const row = document.createElement('div');
  row.className = 'sl-wren-cards';
  for (const p of POSTCARD_LIST) {
    const c = document.createElement('div');
    const got = won >= p.at;
    c.className = 'sl-wren-card' + (got ? '' : ' shut');
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', got ? p.name : 'Not yet');
    if (got) c.innerHTML = POSTCARDS[p.id]({ look: WREN_SHOW.look });
    row.append(c);
  }
  if (withHer) box.append(her); box.append(row);
  return box;
}

export function postcardAt(before = 0, after = 0) {
  const p = POSTCARD_LIST.find(c => before < c.at && after >= c.at);
  return p ? p.id : null;
}
export function postcardNode(id, cls = '') {
  if (typeof document === 'undefined' || !POSTCARDS[id]) return null;
  const c = document.createElement('div');
  const p = POSTCARD_LIST.find(x => x.id === id);
  c.className = 'sl-wren-card' + (cls ? ' ' + cls : '');
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', p ? p.name : 'A postcard');
  c.innerHTML = POSTCARDS[id]({ look: WREN_SHOW.look });
  return c;
}
