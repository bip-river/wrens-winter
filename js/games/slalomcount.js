import { play } from '../core/sfx.js';
import { REGIONS, regionOf } from './slalomsong.js';

export function countPlays(n, region = 'blue') {
  const r = REGIONS[region] || {};
  return ['song' + (n === 0 ? (r.minor ? 'gom' : 'go') : n), r.key ? { rate: 2 ** (r.key / 12) } : {}];
}
export const countSound = (S, n) => play(...countPlays(n, regionOf(S)));
export const lineSound = S => countSound(S, 'end');
