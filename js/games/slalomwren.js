import { wrenSvg, KIT, poseFor } from './slalomwrenart.js';
import { liveWren } from './slalomwrenlive.js';
import { headOn } from './slalomheadshow.js';
import { mapped } from './slalompalette.js';

const LOOK = { style: 'paint', age: 'young', emblem: true };

export function moodOf(r = {}) {
  if (r.falls >= 2) return 'snowy';
  if (r.medal >= 4 || (r.medal === 3 && r.clean)) return 'proud';
  if (r.best && r.medal > 0) return 'laugh';
  if (r.medal > 0) return 'grin';
  if (r.falls === 1) return 'snowy';
  if (r.first) return 'wow';
  return 'calm';
}

export function wrenNode(o = {}, cls = '') {
  if (!o.pose) o = { ...o, pose: poseFor(o.mood) };
  const d = typeof document !== 'undefined' ? document.createElement('div') : null;
  if (!d) return null;
  d.className = 'sl-wren' + (cls ? ' ' + cls : '') + ' moving';
  d.setAttribute('role', 'img');
  d.setAttribute('aria-label', o.label || 'Wren');
  const real = o.face && o.sky && headOn();
  if (!real) d.innerHTML = wrenSvg({ ...LOOK, ...o });
  d.redraw = (more = {}) => { d.innerHTML = wrenSvg({ ...LOOK, ...o, ...more }); };
  if (typeof requestAnimationFrame !== 'undefined') {
    const live = liveWren(d, { ...LOOK, ...o }, { filter: svg => svg.replace(/#[0-9a-fA-F]{6}\b/g, mapped) });
    if (live) { d.classList.add('live', 'sl-calmed'); d.redraw = (more = {}) => live.set(more); d.live = live; }
  }
  return d;
}

export const wearNow = (night = false) => ({ ...KIT, lamp: !!night });
