import { play, ready, want } from '../core/sfx.js';
import { REGIONS, regionOf } from './slalomsong.js';

export const COUNT = { own: true };
export const countFiles = region => { const r = REGIONS[region]; return r && r.lead && r.lead !== 'piano' ? ['3', '2', '1', 'go', 'end'].map(n => `count-${region}-${n}`) : []; };
export function countPlays(n, region = 'blue', own = true) {
  const r = REGIONS[region] || {};
  if (own && countFiles(region).length) return [`count-${region}-${n || 'go'}`, {}];
  return ['song' + (n === 0 ? (r.minor ? 'gom' : 'go') : n), r.key ? { rate: 2 ** (r.key / 12) } : {}];
}
export const countAhead = S => want(countFiles(regionOf(S)));
let own = false;
export function countSound(S, n) {
  const r = regionOf(S); if (n === 3 || n === 'end') own = COUNT.own && ready(countFiles(r));
  play(...countPlays(n, r, own));
}
export const lineSound = S => countSound(S, 'end');
