import { SEA, Shoal, warmPod } from './slalompolarpod.js';
const { sin, floor, PI } = Math;
export const LEAD = { y: 5391, far: 5416 };
const mid = x => LEAD.far + 0.1 * (x - 50), rnd = n => { const v = sin(n * 127.1 + 311.7) * 43758.5453; return v - floor(v); };
function glints(g, R, sx, sy, u) {
  g.save(); g.lineCap = 'round'; g.strokeStyle = '#cfe9f2'; for (let i = 0; i < 90; i++) { const q = R.t * (0.35 + 0.3 * rnd(i)) + 9 * rnd(i + 200), n = floor(q), p = q - n, x = -12 + 124 * rnd(i * 3.1 + n * 7.7), y = mid(x) + 30 * (rnd(i * 5.3 + n * 3.9) - 0.5), a = 0.42 * sin(PI * p) ** 2 * (0.4 + 0.6 * rnd(i + n)), w = 0.6 + 1.6 * rnd(i * 2.3 + n); g.globalAlpha = a; g.lineWidth = 0.2 * u; g.beginPath(); g.moveTo(sx(x - w + p), sy(y)); g.quadraticCurveTo(sx(x + p), sy(y + 0.35), sx(x + w + p), sy(y)); g.stroke(); }
  g.restore();
}
export const MEET = { from: 4900, y: 5170, at: 2.2 };
export function water(g, S, R, sx, sy, u, bottom) {
  if (!R.polar) { R.polar = 1; warmPod('courses/ends/35-polar-star/'); }
  if (S.y > MEET.from && R.podN !== R.n) {
    if (!R.pod) R.pod = new Shoal(); R.podN = R.n; const P = R.pod, near = S.y > MEET.y;
    for (let i = 0; P.t < MEET.at && (i < 2 || near); i++) P.step(1 / 30); if (near) P.step(R.dt, S.ended ? 1 : 0.5);
  }
  if (bottom < LEAD.y - 14) return; glints(g, R, sx, sy, u); if (R.pod) R.pod.draw(g, sx, sy, u, u * (g.getTransform ? g.getTransform().a : 1));
}
