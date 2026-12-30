import { brushed, onDown } from './slalombrush.js';
import { keep } from './slalompalette.js';
import { inLight, inShade } from './slalompictures.js';
import { puffs } from './slalomspray.js';

const RISE = 14, FLY = 48, FPS = 24, LIFT = 0.62, FALL = 1.15, DRAG = 0.55, OVER = 0.3;
const CLOTH = 2, SHADE = [CLOTH + RISE + FLY, CLOTH + 2 * (RISE + FLY)];
export const SOFT = { on: true, droop: 0.82, pace: 0.35, up: 0.6, lean: [0.42, 0.62], wave: [0.16, 0.34] };
const ease = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };

export function gateNow(S, q) {
  const t = S.time || 0, i = S.gates.indexOf(q), was = S.gates[i - 1], next = i === S.next && q.state === 0 && !S.ended;
  const since = (was && was.at) || 0, age = next ? Math.max(0, t - since) : 0, gone = q.state && q.at != null ? Math.max(0, t - q.at) : null;
  const alone = SOFT.on && q.kind === 'single', waits = !next && gone == null;
  return { next, age, gone, made: q.state === 1, soft: !alone ? 0 : waits ? 1 : 1 - ease((gone == null ? age : q.at - since) / SOFT.up), waited: !alone ? null : waits ? t : since, flown: gone == null ? age : Math.max(0, q.at - since) + gone, w: next ? ease(age / 0.7) : gone == null ? 0 : 1 - ease((gone - (q.state === 1 ? DRAG : 0)) / 1.1) };
}
export function postsOf(q) {
  if (q.kind === 'single') return [[q.pole, q.y, q.pass]];
  if (q.kind === 'closed') return [[q.x, q.y + q.h / 2, 1], [q.x, q.y - q.h / 2, 1]];
  return [q, q.alt, q.alt2].filter(Boolean).flatMap(a => [[a.x - a.w / 2, q.y, 1], [a.x + a.w / 2, q.y, 1]]);
}
const flying = (now, i, a = now.flown - i * 0.09) => (now.waited != null ? RISE + Math.floor((now.waited * SOFT.pace + a) * FPS) % FLY : a < LIFT ? Math.min(RISE - 1, Math.floor(ease(a / LIFT) * RISE)) : RISE + Math.floor((a - LIFT) * FPS * (i % 2 ? 1.07 : 1)) % FLY);
const falling = (now, q) => (now.gone == null ? -1 : now.gone - (q.state === 1 ? DRAG : 0));
export function clothAt(now, q, t, i) {
  const s = falling(now, q), up = now.waited != null ? LIFT : now.flown - i * 0.09 - Math.max(0, s), still = Math.round(0.9 + 0.9 * Math.sin(t * 1.3 + q.n * 1.7 + i));
  if (!now.next && now.gone == null) return now.waited != null ? flying(now, i) : still;
  if (s < 0) return Math.max(still, flying(now, i));
  if (!now.made) return flying(now, i, now.flown - i * 0.09 - Math.max(0, now.gone - DOWN.takes));
  return s < FALL ? Math.max(Math.min(still, 1), Math.floor((1 - ease(s / FALL)) * (up < LIFT ? RISE * ease(up / LIFT) : RISE - 1))) : still;
}
export function clothWas(now, q, i) { const s = falling(now, q); return !now.made || s < 0 || s >= OVER || (now.waited == null && now.flown - s - i * 0.09 < LIFT) ? null : [flying(now, i), 1 - ease(s / OVER)]; }

export const DOWN = { takes: 0.36, apart: 0.07, turn: 1.05, puff: 0.8 };
export function downOf(S, q, i, n = 2, wide = false) {
  if (q.state !== 2 || q.at == null) return null;
  const off = q.off || 1, s = S.time - q.at - DOWN.apart * (off > 0 ? n - 1 - i : i), lay = s - DOWN.takes; if (s <= 0) return null;
  const flat = lay < 0 ? (s / DOWN.takes) ** 2 : 1 - 0.13 * Math.abs(Math.sin(lay * 15)) * Math.exp(-lay * 11), th = flat * Math.PI / 2, to = q.lie ?? (wide ? 0 : -off * DOWN.turn);
  return { ax: Math.asin(Math.sin(th) * Math.sin(to)), ay: Math.atan2(Math.sin(th) * Math.cos(to), Math.cos(th)), flat, lay };
}
export const given = (a, by) => (a && a.flat != null ? onDown(a, by) : a || by);
export const blown = (by, down) => (!down || (by && by.gone) ? by : by && by.fade != null ? { ...down, fade: by.fade } : down);
export const topOf = a => [Math.sin(a.ax), Math.sin(a.ay) * Math.cos(a.ax) - Math.cos(a.ax) * Math.cos(a.ay)];
export const leant = (a, x, y) => { const [tx, ty] = topOf(a), r = Math.atan2(tx, -ty), k = y * Math.hypot(tx, ty); return [x * Math.cos(r) - k * Math.sin(r), x * Math.sin(r) + k * Math.cos(r)]; };
function shadeDown(g, u, a, [, , w, h, x, y], sp, long, turn, slant) {
  const vx = Math.abs(x) > Math.abs(x + w / sp) ? x : x + w / sp, vy = Math.abs(y) > Math.abs(y + h / sp) ? y : y + h / sp, up = Math.cos(a.ax) * Math.cos(a.ay);
  const [mx, my] = slant ? [slant[0] * vx + slant[2] * vy, slant[1] * vx + slant[3] * vy] : [vx, vy], tx = mx * up + Math.sin(a.ax) * long, ty = my * up + Math.sin(a.ay) * Math.cos(a.ax) * long, cx = Math.cos(turn), cy = Math.sin(turn);
  g.translate(0.35 * a.flat * u, 0.3 * a.flat * u);
  if (Math.abs(vy) > 0.15 * Math.abs(vx)) g.transform(cx, cy, (tx - cx * vx) / vy, (ty - cy * vx) / vy, 0, 0);
  else { g.rotate(Math.atan2(ty, tx) - Math.atan2(vy, vx)); g.scale(Math.hypot(tx, ty) / Math.hypot(vx, vy), 1); }
}
export function snowUp(g, u, a, long, n, light = 1) {
  const k = a.lay / DOWN.puff, img = puffs(); if (!(k > 0 && k < 1) || !img) return;
  const [tx, ty] = topOf(a), H = m => { const s = Math.sin((n + m) * 91.7 + 13.1) * 43758.5453; return s - Math.floor(s); }, out = 1 - (1 - k) ** 3, ga = g.globalAlpha;
  for (const lit of [false, true]) for (let m = 0; m < 12; m++) {
    const at = (0.15 + 1.05 * (m + 0.9 * H(m + 60) - 0.45) / 11) * long, d = (m % 2 ? 1 : -1) * (0.6 + 3.4 * H(m)) * out, r = (0.7 + 1.2 * H(m + 20)) * (0.6 + 1.2 * out) * (0.7 + 0.5 * m / 11), x = tx * at - ty * d, y = ty * at + tx * d - (lit ? (0.8 + 2.2 * H(m + 40)) * out : -0.4);
    g.globalAlpha = ga * light * (lit ? 1 : 0.55) * (1 - k) ** 1.2; g.drawImage(lit ? img.w : img.s, (x - 1.6 * r) * u, (y - 1.3 * r) * u, 3.2 * r * u, 2.6 * r * u);
  }
  g.globalAlpha = ga;
}

const MADE = new WeakMap();
const once = (key, f) => { let v = MADE.get(key); if (!v) MADE.set(key, v = f()); return v; };
const over = (im, paint) => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = im.width; c.height = im.height; x.drawImage(im, 0, 0); paint(x, c); return c; };
const flat = (x, c, how, color) => { x.globalCompositeOperation = how; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); };
const lit = im => once(im, () => over(im, (x, c) => { flat(x, c, 'color-dodge', '#6e5f34'); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); }));

export const fate = now => (now.gone == null ? [0, 0] : now.made ? [0, ease(now.gone / 0.09) * (1 - ease((now.gone - 0.22) / 0.5))] : [0.6 * ease((now.gone - 0.5) / 0.6), 0]);
let SCRAP = null;
const DRAINED = x => { x.globalCompositeOperation = 'saturation'; x.fillStyle = '#808080'; x.fillRect(0, 0, x.canvas.width, x.canvas.height); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 0.42; x.fillStyle = '#b4bdcb'; x.fillRect(0, 0, x.canvas.width, x.canvas.height); x.globalAlpha = 1; };
const CAUGHT = ([how, color] = ['color-dodge', '#6e5f34']) => x => { x.globalCompositeOperation = how; x.fillStyle = color; x.fillRect(0, 0, x.canvas.width, x.canvas.height); };
function redone(im, [x, y, w, h], paint) {
  const c = SCRAP || (SCRAP = document.createElement('canvas')), g = c.getContext('2d'); if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); }
  g.globalCompositeOperation = 'copy'; g.drawImage(im, x, y, w, h, 0, 0, w, h); paint(g); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, x, y, w, h, 0, 0, w, h); g.globalCompositeOperation = 'source-over';
  return c;
}

const opened = (g, by, f = 1) => g.transform(Math.cos(by), 0.62 * Math.sin(by) * f, 0, 1, 0, 0);
export const hangs = (g, by, f, [vx, vy]) => { const n = Math.cos(by), c = 0.62 * Math.sin(by) * f, r = vx / vy; g.transform(n - c * vx, -c * vy, r * (1 - n + c * vx), 1 + c * vx, 0, 0); };
const sunOf = A => once(A.s[SHADE[0]], () => { const [, , w, h, x, y] = A.s[SHADE[0]], far = (a, b) => (Math.abs(a) > Math.abs(b) ? a : b), tall = -A.s[0][5]; return [far(x, x + w / A.sp) / tall, far(y, y + h / A.sp) / tall]; });
const windOn = (now, n) => { if (now.waited == null) return null; const k = now.gone == null ? 1 : now.w, of = ([a, b]) => k * (a * now.soft + b * (1 - now.soft)); return { lean: of(SOFT.lean), wave: of(SOFT.wave), at: 5.4 * (now.waited * SOFT.pace + now.flown) + 1.7 * n }; };
const STRIPS = 14;
function streaming(g, A, u, i, p, im, paint, { lean, wave, at }) {
  const [x, y, w, h, a, b] = A.s[i], from = paint ? redone(im, A.s[i], paint) : im, x0 = paint ? 0 : x, y0 = paint ? 0 : y, d = h / STRIPS; let X = 0, Y = b * u;
  for (let j = 0; j < STRIPS; j++) {
    const s = (j + 0.5) / STRIPS, q = lean * ease(2.4 * s + 0.15) + wave * s * Math.sin(4.6 * s - at), dx = Math.sin(q), dy = Math.cos(q), l = Math.min(d + 1, h - j * d);
    g.save(); g.transform(1, 0, dx, dy, X, Y); g.drawImage(from, x0, y0 + j * d, w, l, a * u, 0, w / p * u, l / p * u); g.restore(); X += dx * d / p * u; Y += dy * d / p * u;
  }
}
const sizeOf = A => (A && A.s ? once(A.s, () => ({ long: A.wide ? 0 : Math.max(...A.s.slice(CLOTH + RISE, CLOTH + RISE + FLY).map(([, , w, , a]) => a + w / A.p)), tall: -A.s[0][5] })) : {});

const footOf = (A, see, x, y) => (see ? see.at(x, y) : { x, y: y - (A.lies ? A.lies(x, y) : 0), k: 1 });
function pic(g, A, u, i, p, im = A.im, paint = null) { const [x, y, w, h, a, b] = A.s[i]; if (paint) g.drawImage(redone(im, A.s[i], paint), 0, 0, w, h, a * u, b * u, w / p * u, h / p * u); else g.drawImage(im, x, y, w, h, a * u, b * u, w / p * u, h / p * u); }
export const drawGate = (g, S, q, A, at) => keep(A.draw || draw, null, A.draw ? [g, S, q, at] : [g, S, q, A, at]);
function draw(g, S, q, A, { u, sx, sy, lean, tilt, see, part, only = null, passing }) {
  const size = sizeOf(A), now = gateNow(S, q), t = S.time || 0, [lost, won] = q.let ? [0, 0] : fate(now);
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  const posts = (A.posts || postsOf)(q).map(([x, y, f], i) => { const p = footOf(A, see, x, y); return { q0: x, x: sx(p.x), y: sy(p.y), k: p.k, f, i, a: given(lean(i), brushed(S, q, [x, y, f], size, passing)), m: clothAt(now, q, t, i), was: clothWas(now, q, i) }; }).filter(p => (only == null || p.i === only) && (!p.a || !p.a.gone)), long = -A.s[0][5];
  const droop = A.sun || A.wide ? 0 : SOFT.droop * now.soft, wind = A.sun ? windOn(now, q.n) : null;
  const cloth = (m, was, at, p, im, paint, wind) => { const piece = m => (wind ? streaming(g, A, u, at + m, p, im, paint, wind) : pic(g, A, u, at + m, p, im, paint)); if (!was) return piece(m); const a = g.globalAlpha; g.globalAlpha = a * Math.min(1, 2 * was[1]); piece(was[0]); g.globalAlpha = a * Math.min(1, 2 - 2 * was[1]); piece(m); g.globalAlpha = a; };
  g.save(); g.globalCompositeOperation = A.mix || 'darken'; g.globalAlpha *= 0.82;
  if (A.onto) A.onto(g, q, { u, sx, sy });
  const turnOf = a => { const [tx, ty] = topOf(a); return Math.atan2(tx, -ty); };
  for (const { q0, x, y, k, f, a, m, was } of part === 'flag' ? [] : posts) {
    const own = SHADE[f < 0 ? 1 : 0]; g.save(); if (A.cast) g.globalAlpha *= A.cast(q0, q.y); if (a && (a.dim ?? a.fade) != null) g.globalAlpha *= a.dim ?? a.fade; g.translate(x, y); if (k !== 1) g.scale(k, k);
    if (a && a.flat) shadeDown(g, u, a, A.s[own], A.sp, long, A.wide ? 0 : turnOf(a), A.slant); else if (A.slant) g.transform(...A.slant, 0, 0);
    if (A.fall != null) { const up = a && !a.flat ? Math.max(0.12, Math.cos(a.ax) * Math.cos(a.ay)) : 1; g.transform(up, A.fall * (a && a.flat ? 1 - a.flat : up), 0, 1, 0, 0); }
    if (a && a.open) opened(g, a.open, f);
    if (droop) hangs(g, droop, f, sunOf(A));
    cloth(m, was, own, A.sp, inShade(A.im, A.shade)); g.restore();
  }
  g.restore();
  for (const { x, y, k, i, a } of part === 'flag' ? [] : posts) if (a && a.lay > 0) { g.save(); if (a.fade != null) g.globalAlpha *= a.fade; g.translate(x, y); if (k !== 1) g.scale(k, k); snowUp(g, u, a, long, q.n * 7 + i * 3); g.restore(); }
  for (const { q0, x, y, k, f, i, a, m, was } of part === 'shadow' ? [] : posts) {
    g.save(); g.translate(x, y + (a && a.go ? a.go * u : 0)); if (k !== 1) g.scale(k, k); if (tilt) tilt(x, y);
    if (a && a.fade != null) g.globalAlpha *= a.fade;
    if (a && a.flat && A.wide) g.scale(1, -topOf(a)[1]);
    else if (a) { g.rotate(turnOf(a)); g.scale(1, Math.max(0.12, Math.hypot(...topOf(a)))); }
    if (f < 0) g.scale(-1, 1);
    if (A.wide && A.lies) g.transform(1, (A.lies(q0, q.y) - A.lies(q0 + f * A.wide, q.y)) / A.wide, 0, 1, 0, 0);
    pic(g, A, u, i % 2, A.p, inLight(A.im, A.air));
    if (lost) { g.save(); g.globalAlpha *= lost * 0.7; pic(g, A, u, i % 2, A.p, A.im, DRAINED); g.restore(); }
    if (A.sun && !wind) { const hx = 1.4 * u, hy = -11.2 * u; g.translate(hx, hy); g.rotate(-now.w * (0.07 + 0.12 * Math.sin(t * 2.3 - i * 0.7))); g.translate(-hx, -hy); }
    if (a && a.open && !A.wide) opened(g, a.open);
    if (droop) opened(g, droop);
    const flag = (im = A.im, paint = null) => cloth(m, was, CLOTH, A.p, im, paint, wind);
    flag();
    if (lost) { g.save(); g.globalAlpha *= lost; flag(A.im, DRAINED); g.restore(); }
    if (A.sun && now.w * (1 - lost) > 0.01) { g.globalAlpha *= now.w * (1 - lost); flag(lit(A.im)); } else if (won > 0.01) { g.globalAlpha *= won * 0.8; flag(A.im, CAUGHT(A.caught)); }
    g.restore();
  }
  g.restore();
}
let APART = null;
export function hung(g, q, A, { u, sx, sy, see }, flags, her) {
  const T = typeof document !== 'undefined' && g.getTransform && g.getTransform(); if (!T) { g.save(); flags(g); g.restore(); return; }
  const k = Math.hypot(T.a, T.b), long = u * Math.max(...A.s.slice(0, SHADE[0]).map(([, , w, h, a, b]) => Math.hypot(Math.max(-a, a + w / A.p), Math.max(-b, b + h / A.p)))); let x0 = g.canvas.width, y0 = g.canvas.height, x1 = 0, y1 = 0;
  for (const [x, y] of (A.posts || postsOf)(q)) { const p = footOf(A, see, x, y), r = 1.15 * long * p.k * k, X = T.a * sx(p.x) + T.c * sy(p.y) + T.e, Y = T.b * sx(p.x) + T.d * sy(p.y) + T.f; x0 = Math.min(x0, X - r); x1 = Math.max(x1, X + r); y0 = Math.min(y0, Y - r); y1 = Math.max(y1, Y + r); }
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); const w = Math.min(g.canvas.width, Math.ceil(x1)) - x0, h = Math.min(g.canvas.height, Math.ceil(y1)) - y0; if (!(w > 0 && h > 0)) return;
  if (!APART) APART = [0, 1].map(() => document.createElement('canvas').getContext('2d'));
  const [a, b] = APART; for (const c of APART) { if (c.canvas.width < w || c.canvas.height < h) { c.canvas.width = Math.max(c.canvas.width, w); c.canvas.height = Math.max(c.canvas.height, h); } c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); }
  for (const [c, f] of [[a, flags], [b, her]]) { c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.setTransform(T.a, T.b, T.c, T.d, T.e - x0, T.f - y0); f(c); c.restore(); }
  a.save(); a.globalCompositeOperation = 'source-atop'; a.drawImage(b.canvas, 0, 0, w, h, 0, 0, w, h); a.restore();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(a.canvas, 0, 0, w, h, x0, y0, w, h); g.restore();
}
