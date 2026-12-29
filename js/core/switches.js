import { sound, VOL_DEFAULT } from './sound.js';
import { store } from './store.js';
import { reducedMotion } from './util.js';

let music = store.get('opt:music', true) !== false;
let sounds = store.get('opt:sounds', true) !== false;
let calm = store.get('opt:calm', null);
let right = store.get('opt:buttons', 'left') === 'right';
const watchers = new Set();

function tell() { for (const f of watchers) { try { f(); } catch {  } } }
const place = () => { if (typeof document !== 'undefined') document.documentElement.classList.toggle('sl-buttons-right', right); };
function apply() { sound.setVolume(music || sounds ? VOL_DEFAULT : 0); tell(); }

export const switches = {
  get music() { return music; },
  get sounds() { return sounds; },
  setMusic(on) { music = !!on; store.set('opt:music', music); apply(); },
  setSounds(on) { sounds = !!on; store.set('opt:sounds', sounds); apply(); },
  get calm() { return typeof calm === 'boolean' ? calm : reducedMotion(); },
  setCalm(on) { calm = !!on; store.set('opt:calm', calm); tell(); },
  get right() { return right; },
  setRight(on) { right = !!on; store.set('opt:buttons', right ? 'right' : 'left'); place(); tell(); },
  watch(fn) { watchers.add(fn); return () => watchers.delete(fn); },
};
place();
apply();
