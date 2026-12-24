import { runOf, likeOf } from './slalomhill.js';

export const RUN_TRACKS = ['green', 'blue', 'black', 'double', 'back', 'spring'];

export function trackFor(S) {
  if (!S) return 'lodge';
  if (S.mode === 'open') return 'open';
  const r = S.mode === 'daily' ? likeOf(S.day) : runOf(S.course);
  return RUN_TRACKS[r] || 'green';
}
