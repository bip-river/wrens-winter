import { makeLand, sheet } from './slalomweight.js';
import { play } from '../core/sfx.js';
import { resting, restPics } from './slalomrest.js';

export const FEELS = { on: true };
const MADE = new Map(), RUNS = new WeakMap();
resting(() => restPics(MADE));
function landOf(W, A) {
  const K = W.FEEL; if (!K || typeof document === 'undefined') return null; if (K.high) { let q = MADE.get(K); if (!q) MADE.set(K, q = makeLand({ high: (x, y) => K.high(x, y) * (K.gain ?? 1), hop: K.hop ?? 4, thump: K.thump ?? 14, fall: K.fall ?? 330 })); return q; }
  const s = A.s.land; if (!s) return null; let q = MADE.get(s.im); if (q !== undefined) return q; q = null;
  try {
    const { width: n, height: m } = s.im, c = Object.assign(document.createElement('canvas'), { width: n, height: m }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(s.im, 0, 0);
    const D = g.getImageData(0, 0, n, m).data, P = new Float32Array(n * m), k = (K.hi - K.lo) / 255 * (K.gain ?? 1); for (let i = 0; i < P.length; i++) P[i] = K.lo * (K.gain ?? 1) + D[i * 4] * k;
    q = makeLand({ high: sheet({ P, n, x0: K.x0, y0: K.y0, d: K.d }), hop: K.hop ?? 4, thump: K.thump ?? 14 });
  } catch {  }
  MADE.set(s.im, q); return q;
}
export function feel(W, S, A) {
  const land = FEELS.on && S.started ? landOf(W, A) : null; if (!land) { RUNS.delete(S); return; }
  const t = S.time || 0; let F = RUNS.get(S); if (!F || t < F.t) { RUNS.set(S, F = land.fresh({ t, land })); return; } const dt = Math.min(0.05, t - F.t); F.t = t; if (dt <= 0) return;
  if (S.ended || S.down > 0 || S.air > 0 || (W.FEEL.level && W.FEEL.level(S))) { land.fresh(F); return; }
  const ev = [], n = Math.max(1, Math.round(dt * 60)), x = S.x, y = S.y, x0 = F.x ?? x, y0 = F.y ?? y; for (let i = 1; i <= n; i++) land.weigh({ x: x0 + (x - x0) * i / n, y: y0 + (y - y0) * i / n }, F, dt / n, ev); F.x = x; F.y = y;
  for (const e of ev) try { play('snowfall', { gain: Math.min(0.5, e.thump / 90), rate: 0.9 }); play('land', { gain: Math.min(0.5, e.thump / 110), rate: 0.8 }); } catch {  }
}
const of = S => RUNS.get(S);
export const feltMoved = (S, d) => { const F = of(S); if (F && F.y != null) F.y += d; };
export const feltUp = S => { const F = of(S); return F ? F.up : 0; }, feltOff = S => feltUp(S) > 0.6, feltKnees = S => { const F = of(S); return F ? F.land.knees({ world: F }) : null; };
