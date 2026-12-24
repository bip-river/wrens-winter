import { keep } from './slalompalette.js';
import { inLight } from './slalompictures.js';

const RISE = 14, FLY = 48, FPS = 24, LIFT = 0.62, FALL = 1.15, DRAG = 0.55, OVER = 0.3;
const CLOTH = 2, SHADE = [CLOTH + RISE + FLY, CLOTH + 2 * (RISE + FLY)];
const ease = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };

export function gateNow(S, q) {
  const t = S.time || 0, i = S.gates.indexOf(q), was = S.gates[i - 1], next = i === S.next && q.state === 0 && !S.ended;
  const since = (was && was.at) || 0, age = next ? Math.max(0, t - since) : 0, gone = q.state && q.at != null ? Math.max(0, t - q.at) : null;
  return { next, age, gone, flown: gone == null ? age : Math.max(0, q.at - since) + gone, w: next ? ease(age / 0.7) : gone == null ? 0 : 1 - ease((gone - (q.state === 1 ? DRAG : 0)) / 1.1) };
}
export function postsOf(q) {
  if (q.kind === 'single') return [[q.pole, q.y, q.pass]];
  if (q.kind === 'closed') return [[q.x, q.y + q.h / 2, 1], [q.x, q.y - q.h / 2, 1]];
  return [q, q.alt, q.alt2].filter(Boolean).flatMap(a => [[a.x - a.w / 2, q.y, 1], [a.x + a.w / 2, q.y, 1]]);
}
const flying = (now, i, a = now.flown - i * 0.09) => (a < LIFT ? Math.min(RISE - 1, Math.floor(ease(a / LIFT) * RISE)) : RISE + Math.floor((a - LIFT) * FPS * (i % 2 ? 1.07 : 1)) % FLY);
const falling = (now, q) => (now.gone == null ? -1 : now.gone - (q.state === 1 ? DRAG : 0));
export function clothAt(now, q, t, i) {
  const s = falling(now, q), up = now.flown - i * 0.09 - Math.max(0, s), still = Math.round(0.9 + 0.9 * Math.sin(t * 1.3 + q.n * 1.7 + i));
  if (!now.next && now.gone == null) return still;
  if (s < 0) return Math.max(still, flying(now, i));
  return s < FALL ? Math.max(Math.min(still, 1), Math.floor((1 - ease(s / FALL)) * (up < LIFT ? RISE * ease(up / LIFT) : RISE - 1))) : still;
}
export function clothWas(now, q, i) { const s = falling(now, q); return s < 0 || s >= OVER || now.flown - s - i * 0.09 < LIFT ? null : [flying(now, i), 1 - ease(s / OVER)]; }

const MADE = new WeakMap();
const once = (key, f) => { let v = MADE.get(key); if (!v) MADE.set(key, v = f()); return v; };
const over = (im, paint) => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = im.width; c.height = im.height; x.drawImage(im, 0, 0); paint(x, c); return c; };
const flat = (x, c, how, color) => { x.globalCompositeOperation = how; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); };
const patch = im => once(im, () => ['#a07c3a', '#fcecdc'].map(k => over(im, (x, c) => flat(x, c, 'source-in', k))));
const lit = im => once(im, () => over(im, (x, c) => { flat(x, c, 'color-dodge', '#6e5f34'); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); }));
const patchAt = (A, q, x0, z) => once(q, () => ({}))[x0] ??= (() => {
  const [x, y, p] = A.sun, two = patch(A.sunIm), near = (A.bare ? A.bare() : []).filter(([a, b, r]) => Math.abs(a - x0) < r + 32 && Math.abs(b - q.y) < r + 20);
  return !near.length ? two : two.map(im => over(im, g => {
    g.globalCompositeOperation = 'destination-out';
    for (const [a, b, r] of near) {
      const R = r * p / z, f = g.createRadialGradient(0, 0, R * 0.82, 0, 0, R * 1.12); f.addColorStop(0, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)');
      g.save(); g.translate(((a - x0) / z - x) * p, ((b - q.y) / z - y) * p); g.scale(1, 0.86); g.fillStyle = f; g.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4); g.restore();
    }
  }));
})();
function sunlight(g, A, q, x0, z, u, k) {
  const [x, y, p] = A.sun, [up, most] = patchAt(A, q, x0, z), at = [x * u * z, y * u * z, up.width / p * u * z, up.height / p * u * z];
  g.save(); g.globalAlpha *= k; g.globalCompositeOperation = 'color-dodge'; g.drawImage(up, ...at); g.globalCompositeOperation = 'darken'; g.drawImage(most, ...at); g.restore();
}

function pic(g, A, u, i, p, im = A.im) { const [x, y, w, h, a, b] = A.s[i]; g.drawImage(im, x, y, w, h, a * u, b * u, w / p * u, h / p * u); }
export const drawGate = (g, S, q, A, at) => keep(draw, null, [g, S, q, A, at]);
function draw(g, S, q, A, { u, sx, sy, lean, tilt }) {
  const now = gateNow(S, q), t = S.time || 0, single = q.kind === 'single';
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  if (A.sun && now.w > 0.01) for (const x of single ? [q.pole + q.pass * 14] : [q, q.alt, q.alt2].filter(Boolean).map(a => a.x)) {
    g.save(); g.translate(sx(x), sy(q.y)); sunlight(g, A, q, x, single ? 0.7 : 1, u, now.w * (0.95 + 0.05 * Math.sin(t * 1.7))); g.restore();
  }
  const posts = postsOf(q).map(([x, y, f], i) => ({ x: sx(x), y: sy(y - (A.lies ? A.lies(x, y) : 0)), f, i, m: clothAt(now, q, t, i), was: clothWas(now, q, i) }));
  const cloth = (m, was, at, p, im) => { if (!was) return pic(g, A, u, at + m, p, im); const a = g.globalAlpha; g.globalAlpha = a * Math.min(1, 2 * was[1]); pic(g, A, u, at + was[0], p, im); g.globalAlpha = a * Math.min(1, 2 - 2 * was[1]); pic(g, A, u, at + m, p, im); g.globalAlpha = a; };
  g.save(); g.globalCompositeOperation = 'darken'; g.globalAlpha *= 0.82;
  for (const { x, y, f, m, was } of posts) { g.save(); g.translate(x, y); cloth(m, was, SHADE[f < 0 ? 1 : 0], A.sp); g.restore(); }
  g.restore();
  for (const { x, y, f, i, m, was } of posts) {
    g.save(); g.translate(x, y); if (tilt) tilt(x, y);
    const a = lean(i);
    if (a) { const tx = Math.sin(a.ax), ty = Math.sin(a.ay) * Math.cos(a.ax) - Math.cos(a.ax) * Math.cos(a.ay); g.rotate(Math.atan2(tx, -ty)); g.scale(1, Math.max(0.12, Math.hypot(tx, ty))); }
    if (f < 0) g.scale(-1, 1);
    pic(g, A, u, i % 2, A.p, inLight(A.im, A.air));
    if (A.sun) { const hx = 1.4 * u, hy = -11.2 * u; g.translate(hx, hy); g.rotate(-now.w * (0.07 + 0.12 * Math.sin(t * 2.3 - i * 0.7))); g.translate(-hx, -hy); }
    cloth(m, was, CLOTH, A.p);
    if (A.sun && now.w > 0.01) { g.globalAlpha *= now.w; cloth(m, was, CLOTH, A.p, lit(A.im)); }
    g.restore();
  }
  g.restore();
}
