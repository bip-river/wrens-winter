import { reliefOf, keepUp } from './slalomrelief.js';
import { LOOK, lean } from './slalomdepth.js';

export const EYE = { x: 50, down: 90, up: 380 };
let now = null;
const sunk = y => (now.drop ? now.drop[2] * Math.max(0, Math.min(1, (y - now.drop[0]) / (now.drop[1] - now.drop[0]))) : 0);
const at = o => o.y + (o.stop ? o.stop.dy || 0 : 0), clock = () => (typeof performance !== 'undefined' ? performance.now() / 1000 : 0);
const put = (g, it, [x, y, w, h], sx, sy, u) => { g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(it.canvas, sx(x), sy(y), w * u, h * u); g.restore(); };

function stands(W, S, o, R, sx, sy, u) { const up = R.eye || EYE.up, x = R.x ?? EYE.x, y = at(o) + (R.down ?? EYE.down); now = { x, y, up, nought: 0, deep: 1, box: null, u }; LOOK.eye = { x: sx(x), y: sy(y), up: up * u }; }
export function groundUp(g, W, P, A, S, o, top, bottom, sx, sy, u) {
  now = LOOK.eye = null; const R = W.RISE; if (R && !R.cols) { stands(W, S, o, R, sx, sy, u); return false; }
  const it = R && A.s.high && top >= P.y0 ? reliefOf(P, A.s.high, R) : null; if (!it) return false;
  for (let i = Math.max(0, Math.floor((top - P.y0) / P.strip)); i <= Math.min(P.g.length - 1, Math.floor((bottom - P.y0) / P.strip)); i++) if (!A.g[i]) return false;
  const T = g.getTransform(), x0 = Math.max(P.x0 - 36, (-T.e / T.a - sx(0)) / u), x1 = Math.min(P.x1 + 36, ((g.canvas.width - T.e) / T.a - sx(0)) / u), up = R.eye || EYE.up, x = R.x ?? EYE.x, more = W.rise && W.rise(S, o, top, bottom), nought = more && more.nought || 0, y = at(o) + (more && more.down != null ? more.down : R.down ?? EYE.down), box = [x0, top, x1 - x0, bottom - top];
  const drop = more && more.drop, deep = Math.max(0, nought - R.lo + (drop ? drop[2] : 0)) * (R.deep || 1) / up, reach = deep > 0.02 ? [Math.max(0, y - top) * deep + 2, Math.max(0, bottom - y) * deep + 2] : null;
  if (o.live !== false) keepUp(it, clock()); it.draw(A.g, box, T.a * u, [x, y], { more: reach, up: drop ? [nought, ...drop] : [nought, 1e6, 2e6, 0], ...more }); put(g, it, box, sx, sy, u);
  now = { x, y, up, nought, deep: R.deep || 1, drop, box, u: T.a * u }; LOOK.eye = { x: sx(x), y: sy(y), up: up * u }; return true;
}
export function layerUp(P, s, high, shape) {
  const it = now && s && high ? reliefOf(P, high, shape) : null; if (!it) return s; const [x, y, w, h] = now.box; it.draw([s.im], now.box, now.u, [now.x, now.y], { up: [now.nought, 1e6, 2e6, 0] }); return { im: it.canvas, x, y, w, h };
}
export function asPainted(g, P, A, path, sx, sy, u, rule) {
  if (!now) return; const [, y0, , h] = now.box; g.save(); g.beginPath(); path(); g.clip(rule || 'nonzero'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  if (!A) g.drawImage(P.im, sx(P.x), sy(P.y), P.w * u, P.h * u);
  else for (let i = Math.max(0, Math.floor((y0 - P.y0) / P.strip)); i <= Math.min(P.g.length - 1, Math.floor((y0 + h - P.y0) / P.strip)); i++) if (A.g[i]) g.drawImage(A.g[i], sx(P.x0), sy(P.y0 + i * P.strip), (P.x1 - P.x0) * u, A.g[i].height / P.p * u + 0.8);
  g.restore();
}
const nearer = h => { const z = h - now.nought; return 1 / Math.max(0.2, 1 - (z < 0 ? z * now.deep : z) / now.up); };
export const isUp = () => !!(now && now.box);
export const seenAt = (x, y, z, deeper = null) => { if (!now) return [x, y - z, 1]; const k = nearer(z - (deeper ?? sunk(y - z))); return [now.x + (x - now.x) * k, now.y + (y - z - now.y) * k, k]; };
const DRAWN = new WeakMap();
export const drawnAt = (S, o) => { if (o) DRAWN.set(S, o); const d = DRAWN.get(S); return d && Math.abs(d.y - S.y) < 2 ? d : S; };
export const seated = (high, up, seen = false, over = null) => (S, o, top, bottom) => { const far = now && over && up(S, o), more = far > 0 ? over(S) / far : 0, at = (x, y, z = 0) => { const h = high(x, y), [X, Y, k] = seenAt(x, seen ? y + h : y, h + z, more && z > 0 ? sunk(y) - more * Math.min(z, far) : null); return { x: X, y: Y, k }; }; return { at, up: up(S, o), reach: [top - 14, bottom + 40], get her() { return at(o.x, o.y); } }; };
export function stood(g, x, y, z, tall, u, sx, sy) { const [X0, Y0, k0] = seenAt(x, y, z), [X1, Y1, k1] = seenAt(x, y, z + tall); g.translate(sx(X0), sy(Y0)); g.transform((k0 + k1) / 2, 0, (X0 - X1) / tall, (Y0 - Y1) / tall, 0, 0); }
export function allAt(g, z, sx, sy) { if (!now) return; const k = nearer(z), X = sx(now.x), Y = sy(now.y); g.translate(X, Y); g.scale(k, k); g.translate(-X, -Y); }
export const eyeNow = () => now && [now.x, now.y, now.up, now.nought];
export const boxNow = () => (now && now.box ? [now.box, now.u] : null);
export const upright = (g, x, y, sx, sy) => { if (now) lean(g, sx(x), sy(y), 1, 1); };
const STEP = 0.7;
export function standUp(g, s, x, y, u, sx, sy, z = 0, high = null, most = 90) {
  if (!s) return; if (!now) { g.drawImage(s.im, sx(x) + s.x * u, sy(y - z) + s.y * u, s.w * u, s.h * u); return; }
  const T = g.getTransform(), dots = Math.abs(T.a) || 1, wide = Math.max(Math.abs(s.x), Math.abs(s.x + s.w)) * u * dots, n = Math.max(1, Math.min(most, Math.ceil(-s.y / 5), Math.ceil(-s.y * wide / now.up / STEP))), foot = s.y + s.h, ih = s.im.height / s.h, over = 1.6 / (u * dots), low = foot > 1 && n > 2 ? 1 : 0;
  const lies = sunk(y - z), seen = v => { const k = nearer(z - lies + (high ? high(v) : Math.max(0, -v))); return [now.x + (x - now.x) * k, now.y + (y - z + v - now.y) * k, k]; };
  for (let i = -low; i < n; i++) {
    const v0 = i > -low ? s.y * i / n : foot, v1 = s.y * (i + 1) / n, [X0, Y0, k0] = seen(v0), [X1, Y1, k1] = seen(v1), a = v1 - v0, h = Math.min(foot - v1, v0 - v1 + (i > -low ? over : 0));
    g.setTransform(T); g.transform((k0 + k1) / 2, 0, (X1 - X0) / a, (Y1 - Y0) / a, sx(X0), sy(Y0)); g.drawImage(s.im, 0, (v1 - s.y) * ih, s.im.width, h * ih, s.x * u, a * u, s.w * u, h * u);
  }
  g.setTransform(T);
}
export function sheetUp(g, s, x, y, u, sx, sy, across, down) {
  if (!s) return; if (!now) { g.drawImage(s.im, sx(x) + s.x * u, sy(y) + s.y * u, s.w * u, s.h * u); return; }
  const T = g.getTransform(), over = 1.2 / (u * (Math.abs(T.a) || 1)), iw = s.im.width / s.w, ih = s.im.height / s.h, P = across.map(d => down.map(f => { const [v, z] = f(d), [X, Y] = seenAt(x + d, y + v + z, z); return [v, sx(X), sy(Y)]; }));
  for (let i = 0; i < across.length - 1; i++) for (let j = 0; j < down.length - 1; j++) {
    const a = P[i][j], b = P[i + 1][j], c = P[i][j + 1], d = P[i + 1][j + 1], w = across[i + 1] - across[i], v0 = (a[0] + b[0]) / 2, h = (c[0] + d[0]) / 2 - v0; if (w < 0.01 || h < 0.01) continue;
    const off = Math.hypot(a[1] - b[1] - c[1] + d[1], a[2] - b[2] - c[2] + d[2]) / 2 / u, on = over + Math.min(off, w / 2);
    const v1 = Math.min(s.y + s.h, Math.max(c[0], d[0]) + (j < down.length - 2 ? on : 0)), top = Math.max(s.y, Math.min(a[0], b[0])), left = Math.max(s.x, across[i] - (i > 0 ? on : 0)), right = Math.min(s.x + s.w, across[i + 1] + (i < across.length - 2 ? on : 0)); if (right <= left || v1 <= top) continue;
    const xx = (b[1] - a[1] + d[1] - c[1]) / (2 * w), xy = (b[2] - a[2] + d[2] - c[2] - ((b[0] - a[0] + d[0] - c[0]) * (c[2] - a[2] + d[2] - b[2])) / (2 * h)) / (2 * w), yx = (c[1] - a[1] + d[1] - b[1]) / (2 * h), yy = (c[2] - a[2] + d[2] - b[2]) / (2 * h), mx = across[i] + w / 2, mv = v0 + h / 2, X = (a[1] + b[1] + c[1] + d[1]) / 4, Y = (a[2] + b[2] + c[2] + d[2]) / 4;
    g.setTransform(T); g.transform(xx, xy, yx, yy, X - xx * mx - yx * mv, Y - xy * mx - yy * mv); g.drawImage(s.im, (left - s.x) * iw, (top - s.y) * ih, (right - left) * iw, (v1 - top) * ih, left, top, right - left, v1 - top);
  }
  g.setTransform(T);
}
let PANE = null;
export function through(g, X, Y, r, a, draw) {
  if (!(a > 0) || typeof document === 'undefined') { draw(g); return; }
  const T = g.getTransform(), d = Math.hypot(T.a, T.b), x = T.a * X + T.c * Y + T.e, y = T.b * X + T.d * Y + T.f, R = Math.ceil(r * d) + 1, n = 2 * R, x0 = Math.floor(x) - R, y0 = Math.floor(y) - R;
  if (!PANE) PANE = document.createElement('canvas'); if (Math.min(PANE.width, PANE.height) < n) PANE.width = PANE.height = n; const q = PANE.getContext('2d');
  q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, PANE.width, PANE.height); q.beginPath(); q.rect(0, 0, n, n); q.clip(); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.setTransform(T.a, T.b, T.c, T.d, T.e - x0, T.f - y0); draw(q);
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'destination-out'; const f = q.createRadialGradient(x - x0, y - y0, 0, x - x0, y - y0, r * d); f.addColorStop(0, `rgba(0,0,0,${0.88 * a})`); f.addColorStop(0.55, `rgba(0,0,0,${0.74 * a})`); f.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = f; q.fillRect(0, 0, n, n); q.restore();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(0, 0, g.canvas.width, g.canvas.height); g.rect(x0, y0, n, n); g.clip('evenodd'); g.setTransform(T); draw(g); g.restore();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(PANE, 0, 0, n, n, x0, y0, n, n); g.restore();
}
export function seenOn(x, y, px, py, high = null) {
  if (!now) return [px - x, py - y]; let v = py - y, k = 1; for (let i = 0; i < 12; i++) { k = nearer(high ? high(v) : Math.max(0, -v)); v = (py - now.y) / k - (y - now.y); }
  return [(px - now.x) / k - (x - now.x), v];
}
const SLOW = 26, LONG = 0.5, GONE = new WeakMap();
export const hidesHer = (s, x, y, z, high, S, o) => {
  if (!now || !S.started || S.ended || S.air > 0 || y - z < o.y + 3 || y - z > o.y + 62) return false;
  const behind = (q, wide, more) => { const [d, v] = seenOn(x, y - z, o.x + (S.vx || 0) * q, o.y + (S.speed || 0) * q - 3, v => z - sunk(y - z) + (high ? high(v) : Math.max(0, -v))); return v < -2 && v > s.y * 0.97 && Math.abs(d - s.x - s.w / 2) < s.w * wide + more; };
  if (behind(0, 0.28, 0)) { const g = GONE.get(S), on = g && S.time >= g.last && S.time - g.last < 0.1; GONE.set(S, { from: on ? g.from : S.time, last: S.time }); }
  const g = GONE.get(S), long = g && Math.abs(S.time - g.last) < 0.1 && g.last - g.from > LONG;
  return (S.down > 0 || S.speed < SLOW || !!long) && [0, 0.1, 0.2].some(q => behind(q, 0.5, 1.5));
};
export const opening = (V, id, hid, dt) => { const a = Math.max(0, Math.min(1, (V.get(id) || 0) + (hid ? 7 : -5) * (dt || 0))); if (a) V.set(id, a); else V.delete(id); return a * a * (3 - 2 * a); };
