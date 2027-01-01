import { scout, scoutStep } from './slalomski.js';
import { worldLine } from './slalomworlds.js';

export const AHEAD = { reach: 150, more: 30, each: 10, spare: 2, first: 40, late: 0.5, wide: 12, rest: 0.8, ease: 0.5 };
const clock = () => (typeof performance !== 'undefined' ? performance.now() : 0);
const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
function at(L, y, key = 'x') {
  let a = 0, b = L.length - 1; if (b < 1 || y < L[0].y || y > L[b].y) return null;
  while (b - a > 1) { const m = (a + b) >> 1; if (L[m].y <= y) a = m; else b = m; }
  const p = L[a], q = L[b]; return q.gap ? null : p[key] + (q[key] - p[key]) * (y - p.y) / ((q.y - p.y) || 1);
}

export class Ahead {
  constructor(S, reach = AHEAD.reach) {
    this.S = S; this.now = scout(S); this.next = null; this.was = null; this.since = S.time; this.stale = false;
    this.reach = reach; this.on(this.now, reach, 900, AHEAD.first);
  }
  on(Q, reach, n, ms) { const t = clock(); for (let i = 0; i < n && !this.far(Q, reach) && (i % 4 || clock() - t < ms); i++) scoutStep(Q, this.S, true); }
  far(Q, reach) { return Q.over || Q.T.y > this.S.y + reach; }
  again() { this.stale = true; }
  tick(reach = AHEAD.reach) {
    const S = this.S; if (S.ended) return;
    const L = this.now.pts; let k = 0; while (k < L.length - 2 && L[k + 1].y < S.y - 30) k++; if (k > 40) L.splice(0, k);
    const free = !(S.air > 0) && !(S.down > 0);
    if (!this.next && free && S.time - this.since > AHEAD.rest) {
      const x = at(L, S.y), t = at(L, S.y, 't');
      if (this.stale || (x == null ? this.now.over && !this.now.T.ended : Math.abs(S.x - x) > AHEAD.wide || Math.abs(S.time - t) > AHEAD.late)) { this.next = scout(S, at(L, S.y, 's') ?? 0); this.stale = false; }
    }
    const Q = this.next || this.now;
    this.on(Q, reach + AHEAD.more, AHEAD.each, AHEAD.spare);
    if (this.next && this.far(this.next, reach)) { this.was = this.points(); this.now = this.next; this.next = null; this.since = S.time; }
  }
  points() {
    const S = this.S, L = this.now.pts, k = this.was ? ease((S.time - this.since) / AHEAD.ease) : 1;
    if (k >= 1) this.was = null;
    if (!S.started) this.on(this.now, this.reach, 90, AHEAD.spare * 2);
    const pts = k >= 1 ? L : L.map(p => { const x = at(this.was, p.y); return x == null ? p : { ...p, x: x + (p.x - x) * k }; });
    return S.world ? worldLine(S, pts) : pts;
  }
}
