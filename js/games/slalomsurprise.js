const HAS = { glade: 'wood', lift: 'village', orchard: 'gran' }, HAS_REMIX = { orchard: 'barrel', glade: 'race', lift: 'fight' };
export const GAPS = [2, 4, 6, 9, 12, 16];
const SEEN = { wood: S => S.ended, village: S => S.y > 1330, gran: S => S.y > 330, barrel: S => S.y > 760, race: S => S.y > 300, fight: S => S.y > 1440 };

export const surpriseOf = S => (S && S.mode === 'course' && S.world ? (S.remix ? HAS_REMIX : HAS)[S.world.kind] || null : null);
export const surpriseOn = (S, k) => !!S.world && S.world.sur === k;
export const surpriseRival = S => surpriseOn(S, 'race');
export const surpriseDue = s => { const q = s.sur; return (s.won || 0) > 0 && (!q || !q.n || q.since >= (GAPS[q.n - 1] ?? GAPS.at(-1) + 4 * (q.n - GAPS.length))); };

export function surpriseMeets(S, s, came) {
  const k = came && surpriseOf(S); if (!k) return;
  S.world.came = 1; if (surpriseDue(s)) S.world.sur = k;
}
export function surpriseSeen(S, s) {
  const W = S.world; if (!W || !W.sur || !W.came || W.met || !SEEN[W.sur](S)) return false;
  W.met = 1; s.sur = { n: ((s.sur || {}).n || 0) + 1, since: 0 }; return true;
}
export function surpriseKeeps(S, s) {
  const W = S.world; if (!W || !W.came || surpriseSeen(S, s) || W.met) return;
  const q = s.sur || { n: 0, since: 0 }; s.sur = { n: q.n, since: q.since + 1 };
}
