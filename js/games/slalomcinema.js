import { resting } from './slalomrest.js';
export const CINE = { on: true, far: 480, zoom: 0.93, at: 0.225, from: 26, wide: 0.92, soon: 2.3, deep: 0.72, air: 1 };
export const LENS = { off: false, level: 0, n: 0, late: 0, last: 0 };
const paced = dpr => { const now = performance.now(), gap = now - LENS.last; LENS.last = now; if (gap > 400 || dpr > 2) return; LENS.n++; if (gap > 38) LENS.late++; };
const judged = () => { if (LENS.n > 240 && LENS.late > 0.3 * LENS.n && LENS.level < 2) LENS.level++; LENS.n = LENS.late = 0; };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const clock = () => (typeof performance !== 'undefined' ? performance.now() / 1000 : 0);

const SHOTS = new WeakMap();
const follow = d => { const a = Math.abs(d), k = 9; return Math.sign(d) * CINE.wide * (a <= CINE.from - k ? 0 : a >= CINE.from + k ? a - CINE.from : (a - CINE.from + k) ** 2 / (4 * k)); };
function moved(S, o) {
  const now = clock(), t = S.started ? (S.time || 0) + (o.stop ? o.stop.t : 0) : -1, off = o.x - 50, x = off + (S.down > 0 ? 0 : 0.30 * (S.vx || 0) * ss((Math.abs(off) - 14) / 14)); let M = SHOTS.get(S);
  if (!M) judged(); if (!M || Math.abs(o.y - M.y) > 150 || t < M.t - 0.05) SHOTS.set(S, M = { x: 50 + follow(x), v: 0, t, now, y: o.y });
  const to = S.ended ? M.x : 50 + follow(x), dt = clamp(S.started ? t - M.t : now - M.now, 0, 0.1), w = CINE.soon + 1.6 * ss((Math.abs(o.x - M.x) - 32) / 16); M.t = t;
  M.now = now; M.y = o.y;
  for (let left = dt; left > 1e-6; left -= 1 / 60) { const h = Math.min(left, 1 / 60); M.v += (w * w * (to - M.x) - 2 * w * M.v) * h; M.x += M.v * h; } return M;
}
export function shot(S, o, view, q, at = 0) {
  const { w, h, unit: u } = view, M = moved(S, o), e = Math.max(0, q.e || 0), lens = CINE.on && canDo(), zoom = CINE.zoom * (o.far || 1), far = CINE.far, c = far / 2, H = c + e, z = zoom * c / H;
  const Y0 = h * (CINE.at - (S.started ? 0 : at)), A = lens ? far * u * zoom : 1e9, back = Y => Y / (1 + Y / A);
  const y0 = back(-Y0) - 6, y1 = back(h - Y0) + 6, half = w / 2 / (1 - Y0 / A) + 6, Wf = lens ? Math.ceil(2 * half) : w, Hf = lens ? Math.ceil(y1 - y0) : h, row = o.y - e;
  const C = { soft: LENS.level ? 0 : CINE.deep * ss((e - 12) / 44), cx: M.x, H, c, z, zoom, e, row, w: Wf, h: Hf, Y0, lens, A, u, top: row - (lens ? -y0 : Y0) / (z * u), ox: Wf / 2 / z - M.x * u, at0: lens ? -y0 : Y0 };
  C.bottom = C.top + Hf / (z * u); C.left = -C.ox / u; C.right = (Wf / z - C.ox) / u;
  C.lift = (x, y, up = 0) => { const p = up > 0 ? up / Math.max(40, H - up) : 0, r = y - up; return [x + (x - M.x) * p, r + (r - row) * p]; };
  C.big = up => H / Math.max(40, H - up);
  { const f = o.far || 1; C.her = f * lerp(zoom / f, 1, 0.5) / zoom; }
  C.point = (x, r) => { const px = (x - M.x) * u * z, py = (r - row) * u * z, d = 1 - py / A; return [w / 2 + px / d, Y0 + py / d]; };
  C.under = (X, Y) => { const q = 1 + (Y - Y0) / A; return [((X - w / 2) / q + Wf / 2) / z - C.ox, ((Y - Y0) / q + C.at0) / z]; };
  C.tilt = (gg, X, Y, tall = 12) => gg.transform(1, 0, -(X / u - M.x) / (H - 0.6 * tall), 1 - 0.5 * (Y / u + C.top - row) / H, 0, 0);
  return C;
}

const canDo = () => LENS.level < 2 && !LENS.off && typeof document !== 'undefined';
let SHEET = null;
export const sheet = (C, dpr) => { const w = Math.ceil(C.w * dpr), h = Math.ceil(C.h * dpr); if (!SHEET) { const c = document.createElement('canvas'); c.width = Math.ceil(w / 32) * 32 + 32; c.height = Math.ceil(h / 32) * 32 + 32; SHEET = c.getContext('2d', { alpha: false }); } const c = SHEET.canvas; if (c.width < w || c.height < h || c.width > w * 1.5) { c.width = Math.ceil(w / 32) * 32 + 32; c.height = Math.ceil(h / 32) * 32 + 32; } SHEET.setTransform(1, 0, 0, 1, 0, 0); return SHEET; };
let BLUR = null;
export function deep(g, by) {
  if (!(by > 0.02) || typeof document === 'undefined') return; const s = g.canvas, n = 3.4 * Math.max(1, s.width / 1100), w = Math.ceil(s.width / n), h = Math.ceil(s.height / n); BLUR ||= document.createElement('canvas'); if (BLUR.width !== w || BLUR.height !== h) { BLUR.width = w; BLUR.height = h; }
  const b = BLUR.getContext('2d'); b.imageSmoothingEnabled = true; b.imageSmoothingQuality = 'high'; b.drawImage(s, 0, 0, w, h); for (const [i, x, y] of [[2, 1.2, 0.5], [3, -0.5, 1.2], [4, -1.2, -0.5], [5, 0.5, -1.2]]) { b.globalAlpha = 1 / i; b.drawImage(BLUR, x, y); } b.globalAlpha = 1; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, by); g.imageSmoothingQuality = 'high'; g.drawImage(BLUR, 0, 0, s.width, s.height); g.restore();
}
const STEP = 4;
export function develop(g, C, view) {
  paced(view.dpr); const { w, h, dpr } = view, s = SHEET.canvas, W = Math.round(w * dpr), H = Math.round(h * dpr), n = Math.max(2, Math.round(STEP * dpr)), from = Y => { const q = 1 + (Y / dpr - C.Y0) / C.A; return [((Y / dpr - C.Y0) / q + C.at0) * dpr, q]; };
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true;
  for (let Y = 0, a = from(0)[0]; Y < H; Y += n) { const b = from(Y + n)[0], q = from(Y + n / 2)[1], half = w / 2 / q * dpr; g.drawImage(s, C.w / 2 * dpr - half, a, 2 * half, b - a, 0, Y, W, n); a = b; }
  if (CINE.air) g.drawImage(aired(w, h, C), 0, 0, W, H);
}
let AIR = null;
resting(() => { SHEET = BLUR = AIR = null; });
function aired(w, h, C) {
  const key = [w, h, C.Y0 | 0, CINE.air].join(); if (AIR && AIR.key === key) return AIR.c; const c = AIR ? AIR.c : document.createElement('canvas'), a = Math.ceil(w / 4), b = Math.ceil(h / 4), ex = c.getContext('2d'); c.width = a; c.height = b;
  const im = ex.createImageData(a, b), D = im.data, back = Y => Y / (1 + Y / C.A), top = back(-C.Y0);
  for (let j = 0, i = 0; j < b; j++) for (let k = 0; k < a; k++, i += 4) {
    const x = (k + 0.5) / a, y = (j + 0.5) / b, up = clamp(back(y * h - C.Y0) / top, 0, 1), m = 0.20 * CINE.air * up * up, l = CINE.air * Math.exp(-((x - 0.02) ** 2 + (y - 0.02) ** 2) * 4), v = 1 - 0.16 * CINE.air * ss(((x - 0.5) ** 2 + (y - 0.5) ** 2 - 0.16) / 0.4);
    const add = [0.90 * m + 0.050 * l, 0.80 * m + 0.026 * l, 0.88 * m + 0.004 * l].map(q => q * v), A = Math.max(1 - v * (1 - m) * (1 - 0.6 * 0.027 * l), ...add); D[i] = add[0] / A * 255; D[i + 1] = add[1] / A * 255; D[i + 2] = add[2] / A * 255; D[i + 3] = A * 255;
  }
  ex.putImageData(im, 0, 0); AIR = { key, c }; return c;
}
