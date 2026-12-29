import { CAME, COLLECT, plucks } from './slalomcollect.js';
import { setoffOn } from './slalomsetoff.js';
import { keep } from './slalompalette.js';

export const COLLECT_LOOK = { bright: true, ribbon: "saffron", look: 'real' };
export const setCollectLook = o => Object.assign(COLLECT_LOOK, o);
let countAt = null;
export const setCountAt = p => { countAt = p; };
export const FLY_UP = 0.5;
export const RIBBONS = {
  saffron: ['#e0a23a', '#c9822a', '#f0c35e'],
};
const ribbonCols = () => RIBBONS[COLLECT_LOOK.ribbon] || RIBBONS.saffron;
const h01 = n => { const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };

function silk(g, u, len, t, ph, col, wind = 1, w = 0.55) {
  const n = 10, pts = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    pts.push([wind * k * len * u, (k * 0.6 * len + Math.sin(t * 7 + ph + k * 5) * 0.55 * k * len * 0.5) * u * 0.6]);
  }
  g.fillStyle = col;
  g.beginPath();
  pts.forEach(([x, y], i) => { const ww = w * u * (1 - i / n * 0.55); i ? g.lineTo(x, y - ww / 2) : g.moveTo(x, y - ww / 2); });
  for (let i = n; i >= 0; i--) { const [x, y] = pts[i], ww = w * u * (1 - i / n * 0.55); g.lineTo(x, y + ww / 2); }
  g.closePath(); g.fill();
}
function bow(g, u, t, ph, cols, wind = 1, k = 1) {
  const L = 1.5 * u * k;
  for (const [dx, d] of [[-0.25, -1], [0.25, 1]]) {
    g.save(); g.translate(dx * L, 0.2 * L); g.rotate(d * 0.5 + wind * 0.25);
    silk(g, u, 2.2 * k, t, ph + d, cols[1], 0.35 * d + wind * 0.4, 0.55 * k);
    g.restore();
  }
  for (const d of [-1, 1]) {
    g.save(); g.scale(d, 1); g.rotate(-0.3 + Math.sin(t * 4 + ph + d) * 0.06);
    const loop = (a, h) => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * 0.5, -h * 1.15, L * 1.55 * a, -h * 1.05, L * 1.62 * a, -h * 0.1); g.bezierCurveTo(L * 1.6 * a, h * 0.75, L * 0.6, h * 0.62, 0, 0); g.closePath(); };
    loop(1, L * 0.62); g.fillStyle = cols[0]; g.fill(); g.strokeStyle = RIM; g.lineWidth = Math.max(0.4, 0.09 * u); g.stroke();
    g.save(); g.translate(L * 0.42, 0.06 * L); loop(0.62, L * 0.34); g.fillStyle = tone(cols, false, -0.7); g.fill(); g.restore();
    g.strokeStyle = tone(cols, true, 0.9); g.lineWidth = 0.16 * L; g.lineCap = 'round'; g.beginPath(); g.moveTo(L * 0.42, -0.42 * L); g.quadraticCurveTo(L * 0.95, -0.62 * L, L * 1.4, -0.32 * L); g.stroke();
    g.restore();
  }
  g.fillStyle = cols[1]; g.beginPath(); g.ellipse(0, 0, L * 0.27, L * 0.33, 0, 0, 7); g.fill(); g.strokeStyle = RIM; g.lineWidth = Math.max(0.4, 0.09 * u); g.stroke();
}
function shadow(g, u, r, lift) {
  const k = 1 - Math.min(0.35, lift * 0.06);
  g.fillStyle = `rgba(70,95,125,${0.2 * k})`;
  g.beginPath(); g.ellipse(0.3 * u, 0.2 * u, r * k * u, r * 0.3 * k * u, 0, 0, 7); g.fill();
}
const bobOf = (t, ph, h, amp = 0.35, rate = 2.1) => h + Math.sin(t * rate + ph) * amp;
function sheen(g, u, t, ph, r, every = 3.2) {
  const p = ((t + ph * 0.8) % every) / every;
  if (p > 0.16) return;
  const a = Math.sin(p / 0.16 * Math.PI), x = (p / 0.16 - 0.5) * r * 1.2 * u, y = -(p / 0.16 - 0.5) * r * 0.6 * u;
  g.save(); g.globalAlpha = a;
  g.fillStyle = '#fff3d6';
  const d = (0.7 + 0.5 * a) * u;
  g.beginPath(); g.moveTo(x, y - d); g.quadraticCurveTo(x, y, x + d, y); g.quadraticCurveTo(x, y, x, y + d); g.quadraticCurveTo(x, y, x - d, y); g.quadraticCurveTo(x, y, x, y - d); g.fill();
  if (COLLECT_LOOK.look !== 'real') { g.fillStyle = 'rgba(240,195,94,.55)'; g.beginPath(); g.arc(x, y, d * 0.55, 0, 7); g.fill(); }
  g.restore();
}
function ribbonItem(g, u, it, t, wind) {
  const hov = bobOf(t, it.ph, 2.6);
  if (COLLECT_LOOK.look === 'one') shadow(g, u, 2.4, hov); else { g.fillStyle = 'rgba(70,95,125,.16)'; g.beginPath(); g.ellipse(0, 0.2 * u, 2.6 * u, 0.7 * u, 0, 0, 7); g.fill(); }
  g.save(); g.translate(0, -hov * u); g.rotate(Math.sin(t * 1.3 + it.ph) * 0.12);
  bow(g, u, t, it.ph, ribbonCols(), wind, 1.45);
  if (COLLECT_LOOK.look === 'one') sheen(g, u, t, it.ph + it.j * 0.18, 2.2, 3.6);
  g.restore();
}
function glint(g, u, x, y, d) {
  if (d <= 0) return;
  g.fillStyle = 'rgba(255,255,255,.95)';
  g.beginPath(); g.moveTo(x, y - d * u); g.quadraticCurveTo(x, y, x + d * u, y); g.quadraticCurveTo(x, y, x, y + d * u); g.quadraticCurveTo(x, y, x - d * u, y); g.quadraticCurveTo(x, y, x, y - d * u); g.fill();
}
const real = () => COLLECT_LOOK.look === 'real';
const BAMBOO = ['#b8955a', '#7d5d2e', '#ead9ae'];
const CAST = ['#46608f', '#46608f'];
function wand(g, u, h, lean, w = 0.3, sun = null) {
  const tx = Math.sin(lean) * h * u, ty = -Math.cos(lean) * h * u, W = Math.max(1.1, w * u);
  g.lineCap = 'round';
  const far = sun ? 0.5 * sun.k * h * u : 0; g.strokeStyle = sun ? `rgba(70,95,150,${0.34 * sun.alpha})` : 'rgba(62,86,128,.3)'; g.lineWidth = W;
  g.beginPath(); g.moveTo(0.1 * u, 0.1 * u); g.lineTo(sun ? Math.sin(sun.a) * far : h * 0.5 * u, sun ? Math.cos(sun.a) * far : h * 0.2 * u); g.stroke();
  g.strokeStyle = BAMBOO[0]; g.lineWidth = W;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(tx, ty); g.stroke();
  g.strokeStyle = BAMBOO[2]; g.lineWidth = Math.max(0.5, W * 0.35);
  g.beginPath(); g.moveTo(-W * 0.22, -0.2 * u); g.lineTo(tx - W * 0.22, ty + 0.2 * u); g.stroke();
  g.strokeStyle = BAMBOO[1]; g.lineWidth = Math.max(0.6, W * 0.45);
  for (let k = 0.3; k < 0.95; k += 0.32) { const x = tx * k, y = ty * k; g.beginPath(); g.moveTo(x - W * 0.55, y); g.lineTo(x + W * 0.55, y); g.stroke(); }
  return [tx, ty];
}
const EDGE = 0.13, RIM = 'rgba(104,54,8,.72)', TONES = new Map();
const tone = (cols, front, q) => {
  const i = Math.round((q + 1) * 14), key = cols[0] + cols[1] + (front ? 'f' : 'b') + i; let c = TONES.get(key); if (c) return c;
  const hex = h => [1, 3, 5].map(n => parseInt(h.slice(n, n + 2), 16)), base = hex(cols[front ? 0 : 1]), k = i / 14 - 1, to = k > 0 ? [255, 238, 190] : [116, 62, 14], m = k > 0 ? 0.62 * k : -0.5 * k;
  c = `rgb(${base.map((v, n) => Math.round(v + (to[n] - v) * m)).join()})`; TONES.set(key, c); return c;
};
const over = a => a - 0.46 * Math.sin(2 * a);
function strip(g, pts, w, cols, edge = 0) {
  const n = pts.length - 1; if (n < 2) return;
  const side = pts.map(([x, y, turn], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(n, i + 1)], d = Math.hypot(bx - ax, by - ay) || 1, c = Math.cos(turn), h = w(i / n) * Math.max(EDGE, Math.abs(c)) / 2;
    return { x, y, nx: -(by - ay) / d * h, ny: (bx - ax) / d * h, tx: (bx - ax) / d, ty: (by - ay) / d, c, h, turn };
  });
  const E = side[n], cut = E.h * 1.7, L = side.map(q => [q.x + q.nx, q.y + q.ny]), R = side.map(q => [q.x - q.nx, q.y - q.ny]);
  g.lineJoin = 'round';
  if (edge || cols === CAST) {
    g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineTo(E.x - E.tx * cut, E.y - E.ty * cut); for (let i = n; i >= 0; i--) g.lineTo(R[i][0], R[i][1]); g.closePath();
    if (cols === CAST) { g.fillStyle = CAST[0]; g.fill(); return; }
    g.strokeStyle = RIM; g.lineWidth = edge * 2; g.stroke();
  }
  for (let i = 0; i < n; i++) {
    const p = side[i], q = side[i + 1], c = p.c + q.c, bend = Math.sin((p.turn + q.turn) * 0.5) * (c < 0 ? -1 : 1), slope = (p.ty + q.ty) * 0.5 - (p.tx + q.tx) * 0.22, on = i < n - 1 ? 0.35 : 0;
    g.fillStyle = tone(cols, c >= 0, Math.max(-1, Math.min(1, 0.95 * bend - 0.75 * slope + 0.1)));
    g.beginPath(); g.moveTo(L[i][0], L[i][1]); g.lineTo(L[i + 1][0] + q.tx * on, L[i + 1][1] + q.ty * on); if (i === n - 1) g.lineTo(E.x - E.tx * cut, E.y - E.ty * cut); g.lineTo(R[i + 1][0] + q.tx * on, R[i + 1][1] + q.ty * on); g.lineTo(R[i][0], R[i][1]); g.closePath(); g.fill();
  }
}
function tape(g, u, len, t, ph, cols, wind = 1, w = 0.9, edge = 0) {
  const n = 24, pts = [], c = Math.max(-1, Math.min(1, wind)), s = Math.sqrt(1 - c * c), far = len * (1 + 0.5 * Math.max(0, Math.abs(wind) - 1));
  for (let i = 0; i <= n; i++) {
    const k = i / n, wave = Math.sin(t * 7 + ph - k * 4.4) * (0.08 + 0.8 * k);
    pts.push([(c * k * far - s * wave) * u, (0.9 * s * k * far + (1 - 0.5 * s) * 0.3 * k * far + (1 - 0.6 * s) * wave) * u, over(0.35 * Math.sin(t * 2.1 + ph) + Math.min(1, k * 3) * (t * 2.3 + ph - k * len * 0.62))]);
  }
  strip(g, pts, k => w * u * (1 - 0.15 * k), cols, edge);
}
const sprung = e => Math.exp(-3.4 * e) * Math.cos(15 * e), soft = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const AWAY = new WeakMap();
let sunThere = null;
let her = null, others = null, knotsNow = [];
function ribbonReal(g, u, it, t, wind) {
  const cols = ribbonCols(), lean0 = (it.seed - 0.5) * 0.14;
  const e = it.got ? Math.max(0, t - it.at) : 9; let press = 0, side = 1; if (!it.got) AWAY.delete(it); else if (!AWAY.has(it)) AWAY.set(it, her && her.x > it.x ? -1 : 1);
  if (it.got && e < 2) { press = sprung(e); side = AWAY.get(it); } else for (const q of [!it.got && her, ...(others || [])]) if (q && Math.abs(q.x - it.x) < 5.2) { const d = it.y - q.y, v = d > 13 || d < -90 ? 0 : d > 0 ? soft((13 - d) / 8) : sprung(-d / 48); if (Math.abs(v) > Math.abs(press)) { press = v; side = q.x > it.x ? -1 : 1; } }
  let reach = 0, dir = 0;
  if (!it.got && her) {
    const d = it.y - her.y;
    if (d > 0 && d < 16) { const k = (1 - d / 16) * Math.max(0, Math.min(1, (plucks() + 1.6 - Math.abs(her.x - it.x)) / 1.6)); reach = k * k * (3 - 2 * k); dir = Math.sign(her.x - it.x) || 1; }
  }
  const [tx, ty] = wand(g, u, 6.2 * (1 - 0.45 * Math.max(0, press)), lean0 + side * 0.95 * press, 0.42, sunThere && sunThere(it.x, it.y));
  if (it.got) {
    for (const k of knotsNow) {
      if (k.s !== it.s) continue;
      const e = t - k.at - (it.j || 0) * 0.07;
      if (e > 0 && e < 0.34) glint(g, u, tx, ty, 1.3 * Math.sin(e / 0.34 * Math.PI));
    }
    return;
  }
  const live = 1.3, w2 = wind * (1 - reach) + dir * 1.35 * reach, long = 7.6 * (1 + 0.35 * reach);
  g.save(); g.translate(tx + 3.6 * u, 1.5 * u); g.scale(1, 0.55); g.globalAlpha *= 0.3; tape(g, u, long * 0.92, t * live, it.ph, CAST, w2, 1.35); g.restore();
  g.save(); g.translate(tx, ty + 0.6 * u);
  tape(g, u, 5.0 * (1 + 0.3 * reach), t * 1.1 * live, it.ph + 3.1, cols, w2 * 0.95, 1.0, 0.13 * u);
  tape(g, u, long, t * live, it.ph, cols, w2, 1.35, 0.13 * u);
  g.lineCap = 'round'; for (const [y, c] of [[-0.24, cols[0]], [0.24, cols[1]]]) for (const [col, wd] of [[RIM, 0.66], [c, 0.44]]) { g.strokeStyle = col; g.lineWidth = wd * u; g.beginPath(); g.moveTo(-0.2 * u, (y + 0.05) * u); g.lineTo(0.2 * u, (y - 0.05) * u); g.stroke(); }
  const p = ((t + 60 - (it.j || 0) * 0.16 - (it.s || 0) * 0.9) % 2.2) / 2.2;
  if (p < 0.14) glint(g, u, Math.max(-1, Math.min(1, w2)) * 3.4 * u, 1.2 * u, 2.1 * Math.sin(p / 0.14 * Math.PI));
  if (reach > 0.45) glint(g, u, dir * long * 0.96 * u, 2.2 * u, (0.5 + 0.35 * Math.sin(t * 16 + it.ph)) * (reach - 0.45) / 0.55);
  g.restore();
}
function drawItem(g, u, it, t, wind) {
  if (real()) ribbonReal(g, u, it, t, wind);
  else ribbonItem(g, u, it, t, wind);
}
const paintRaw = (fn) => (COLLECT_LOOK.bright ? keep(fn, null, []) : fn());

function came(C, S, it) {
  if (it.turn != null) { const k = Math.max(0, Math.min(1, ((S.time || 0) - it.turn) / 0.35)), up = 1 - (1 - k) ** 3; return it.off ? 1 - up : up; }
  const at = setoffOn() ? CAME.get(C) : null;
  if (at == null || it.y > 170 || S.time > 2) return 1;
  const k = Math.max(0, Math.min(1, (performance.now() / 1000 - at - (S.started ? 0 : 0.7) - (S.started ? it.y * 0.002 : it.y * 0.006)) / 0.35));
  return 1 - (1 - k) ** 3;
}

export function collectThings(S, sx, sy, u, top, bottom, wind = 1, sun = null, rests = null, passers = null) {
  sunThere = sun; others = passers;
  const C = S.collect;
  if (!C) return [];
  const t = S.time || 0, out = [];
  her = S.started && !(S.down > 0) ? { x: S.x, y: S.y } : null; knotsNow = C.knots || [];
  for (const it of C.items) {
    if (it.under || it.y < top - 8 || it.y > bottom + 8) continue;
    if (it.got && !real()) continue;
    const up = came(C, S, it);
    if (up <= 0.01) continue;
    out.push({ x: it.x, y: it.y, real: g => paintRaw(() => {
      g.translate(sx(it.x), sy(it.y) - (it.lift || 0) * u);
      if (up < 1) { g.globalAlpha *= Math.min(1, up * 1.5); g.scale(0.4 + 0.6 * up, up); }
      drawItem(g, u, it, t, wind);
    }) });
  }
  for (const q of C.loose) {
    if (q.got || q.under) continue;
    const e = t - q.at, k = Math.min(1, e / 0.75), m = 1 - (1 - k) * (1 - k);
    const x = q.fx + (q.x - q.fx) * m, y = q.fy + (q.y - q.fy) * m, hop = Math.sin(Math.PI * k) * 5.5 + (rests ? rests(x, y) : 0);
    if (y < top - 6 || y > bottom + 6) continue;
    const down = q.sinks ? Math.min(1, Math.max(0, e - 0.3) / 0.6) : 0; if (down >= 1) continue;
    const blink = q.until - t < 2 ? (Math.sin(t * 18) > 0 ? 1 : 0.25) : 1;
    out.push({ x, y, real: g => paintRaw(() => {
      g.translate(sx(x), sy(y) - (hop - 16 * down * down) * u); g.globalAlpha = blink * (1 - down); if (down) g.scale(1 - 0.5 * down, 1 - 0.5 * down);
      g.translate(0, -1 * u);
      const rot = (q.seed - 0.5) * 5 + (1 - k) * (1 - k) * (q.seed > 0.5 ? 1 : -1) * 10 + (k >= 1 ? Math.sin(t * 3 + q.ph) * 0.18 : 0);
      g.rotate(rot); bow(g, u, t, q.ph, ribbonCols(), 1, 1);
      if (k >= 1) { const p = ((t + q.ph * 0.7) % 1.4) / 1.4; if (p < 0.18) glint(g, u, 0.6 * u, -0.8 * u, 1.1 * Math.sin(p / 0.18 * Math.PI)); }
      g.globalAlpha = 1;
    }) });
  }
  return out;
}
export function drawPops(g, u, S, sx, sy) {
  const C = S.collect;
  if (!C || !C.pops.length) return;
  const t = S.time || 0, cols = ribbonCols();
  paintRaw(() => {
    for (const p of C.pops) {
      const e = t - p.at, k = e / 0.9;
      if (k < 0 || k > 1) continue;
      const X = sx(p.x), Y = sy(p.y) - 2 * u;
      if (p.kind === 'back') {
        for (let i = 0; i < 7; i++) {
          const a = i / 7 * 6.283 + p.x, d = (0.8 + k * 3.5) * u;
          glint(g, u, X + Math.cos(a) * d, Y + Math.sin(a) * d * 0.8, 0.55 * (1 - k));
        }
        continue;
      }
      const n = 16, Y0 = Y - 1.4 * u;
      if (k < 0.32) glint(g, u, X, Y0, 3.4 * Math.sin(k / 0.32 * Math.PI));
      for (let i = 0; i < n; i++) {
        const a = i / n * 6.283 + p.x * 3, sp = 4.5 + h01(i + p.at * 7) * 4, d = sp * k * (1.5 - 0.6 * k);
        glint(g, u, X + Math.cos(a) * d * u, Y0 + Math.sin(a) * d * 0.8 * u + k * k * 3 * u, 1.05 * (1 - k));
      }
      g.save(); g.globalAlpha = 1 - k * k;
      for (let i = 0; i < 9; i++) {
        const r = h01(i * 3.1 + p.at * 5), fxp = X + (r - 0.5) * 11 * u * Math.min(1, k * 2.5), r2 = h01(i * 5.7 + p.at * 3), fy = Y0 - Math.sin(Math.min(1, k * (1.2 + 0.7 * r2)) * Math.PI) * (1.5 + 5 * r2) * u + k * k * (5 + 5 * r2) * u + (r2 - 0.5) * 1.6 * u;
        g.save(); g.translate(fxp, fy); g.rotate(t * (7 + 5 * r) + i); g.fillStyle = cols[i % 3];
        const f = Math.max(0.18, Math.abs(Math.cos(t * (9 + 6 * r) + i * 2))) * 0.62 * u, w = (0.5 + 0.5 * r2) * u;
        g.beginPath(); g.moveTo(-w, -f / 2); g.quadraticCurveTo(0, -f, w, -f / 2); g.lineTo(w * 0.6, 0); g.lineTo(w, f / 2); g.quadraticCurveTo(0, 0, -w, f / 2); g.closePath(); g.fill(); g.restore();
      }
      g.restore();
    }
    if (real() && C.flies) {
      for (const f of C.flies) {
        const k = Math.min(1, (t - f.at) / 0.42);
        if (k >= 1) continue;
        if (f.dir == null) f.dir = Math.sign(S.x - f.x) || 1;
        const e = 1 - (1 - k) ** 2.4, x = f.x + (S.x - f.x) * e, y = f.y + (S.y - f.y) * e, m = (a, b) => a + (b - a) * e;
        g.save(); g.translate(sx(x), sy(y) - (m(5.6, 2.4) + (f.lift || 0) * (1 - e) + 1.6 * Math.sin(Math.PI * k)) * u); g.globalAlpha = 1 - 0.6 * Math.max(0, k - 0.7) / 0.3; g.rotate(-f.dir * 1.35 * e);
        tape(g, u, m(10.2, 4.6), t * 1.3, f.ph, cols, f.dir * m(1.35, 1), m(1.35, 0.95), 0.13 * u);
        g.restore();
      }
    }
  });
}

export function drawRibbonScreen(g, u, S, SX, SY) {
  const C = S.collect;
  if (!C) return;
  const t = S.time || 0, cols = ribbonCols();
  paintRaw(() => {
    if (countAt && C.ups) for (const f of C.ups) {
      const k = (t - f.at) / FLY_UP;
      if (k < 0 || k >= 1) continue;
      const e = k * k * (3 - 2 * k), x0 = SX(f.x), y0 = SY(f.y) - 3.6 * u;
      const x = x0 + (countAt.x - x0) * e - Math.sin(Math.PI * k) * 26, y = y0 + (countAt.y - y0) * e;
      if (k > 0.08) glint(g, u, x - (countAt.x - x0) * 0.06, y - (countAt.y - y0) * 0.06, 0.5 * (1 - k));
      g.save(); g.translate(x, y); g.rotate(k * 5 + f.ph); g.globalAlpha = 0.7 + 0.3 * (1 - k);
      tape(g, u * (1.3 - 0.6 * k), 4, t, f.ph, cols, 1, 0.85);
      g.restore();
      if (k > 0.82) glint(g, u, countAt.x, countAt.y, 1.1 * Math.sin((k - 0.82) / 0.18 * Math.PI));
    }
    if (S.ended && !C.shower && C.held > 0 && !(S.world && S.world.lost != null)) {
      C.shower = { at: (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000, x: SX(S.x), y: SY(S.y) - 3 * u, n: Math.min(32, 8 + Math.round(C.held * 1.4)) };
    }
    const sh = C.shower;
    if (sh) {
      const a = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000 - sh.at;
      if (a < 2.6) for (let i = 0; i < sh.n; i++) {
        const r = h01(i + 0.37), r2 = h01(i * 1.9 + 4.1), r3 = h01(i * 2.7 + 1.3), b = a - r2 * 0.42;
        if (b < 0) continue;
        const slow = 1 - Math.exp(-b * 2.1), up = (30 + r3 * 34) * slow, fall = 9 * Math.max(0, b - 0.35) ** 1.5, sway = Math.sin(b * (3 + 2 * r3) + i) * 2.2 * Math.min(1, b);
        const x = sh.x + ((r - 0.5) * 58 * slow + sway) * u, y = sh.y - (up - fall) * u, long = i % 4 === 1 ? 8.5 : 3.2 + 2.6 * r3;
        g.save(); g.translate(x, y); g.rotate((r - 0.5) * 2.4 + Math.sin(b * (2.4 + 2 * r) + i) * 0.9 + b * (r2 - 0.5) * 5); g.globalAlpha = Math.max(0, Math.min(1, (2.6 - a) / 0.7)) * Math.min(1, b / 0.06);
        tape(g, u, long * (0.45 + 0.55 * Math.min(1, b / 0.3)), a * (0.7 + 0.5 * r) + i, i * 1.7, i % 3 ? cols : [cols[2], cols[0]], i % 2 ? 1 : -1, 0.95);
        g.restore();
        if (b < 0.5 && i % 4 === 0) glint(g, u, x, y, 0.9 * (1 - b / 0.5));
      }
    }
  });
}
export function drawTail(g, u, S, o, sx, sy) {
  const C = S.collect;
  if (!C || C.held <= 0 || S.ended) return;
  const fell = S.fall && S.fall.at != null ? (S.time || 0) - S.fall.at : 9, rose = S.down > 0 ? (C.up = null, 0) : ((C.up ??= fell < 9 ? S.time : -9), Math.min(1, (S.time - C.up) / 1.1));
  const out1 = S.down > 0 ? Math.max(0, 1 - fell / 0.22) : 0.12 + 0.88 * rose * (2 - rose); if (out1 <= 0) return;
  const tr = o.way || o.trail || [];
  const cap = COLLECT.open || 25, one = COLLECT_LOOK.look === 'one';
  const t = S.time || 0, n = one ? Math.min(5, 1 + Math.floor(C.held * 5 / (cap + 1))) : Math.min(5, 1 + Math.floor(C.held / 3)), L = out1 * (o.long || 1) * (1 - 0.85 * (o.deep || 0)) * (one ? 4 + Math.min(C.held, cap) / cap * 19 : 6.5 + Math.min(C.held, 24) * 0.72);
  const armed = one && S.mode === 'open' && !S.free && COLLECT.shield && C.held >= COLLECT.shield;
  const pts = [{ x: o.x, y: o.y - 0.9 }];
  for (let i = tr.length - 1; i >= 0 && pts.length < 40; i--) { const p = tr[i]; if (p.gap) break; if (p.y < o.y - 0.9) pts.push({ x: p.x, y: p.y }); }
  if (pts.length < 2) pts.push({ x: o.x - (S.vx || 0) * 0.05, y: o.y - 4 });
  const along = d => {
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], seg = Math.hypot(b.x - a.x, b.y - a.y);
      if (acc + seg >= d) { const f = (d - acc) / (seg || 1); return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, nx: -(b.y - a.y) / (seg || 1), ny: (b.x - a.x) / (seg || 1) }; }
      acc += seg;
    }
    const a = pts[pts.length - 2], b = pts[pts.length - 1], seg = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: b.x + (b.x - a.x) / seg * (d - acc), y: b.y + (b.y - a.y) / seg * (d - acc), nx: -(b.y - a.y) / seg, ny: (b.x - a.x) / seg };
  };
  const Z = o.tie ? [o.x + o.tie.x - pts[0].x, o.y + o.tie.y - pts[0].y + 2.6] : [0, 0];
  const cols = ribbonCols();
  const flut = 1 + Math.min(1, (S.speed || 0) / 50) * 0.7;
  paintRaw(() => {
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    if (armed) {
      g.strokeStyle = 'rgba(240,195,94,.4)'; g.lineWidth = Math.max(7, (3 + 0.5 * Math.sin(t * 4)) * u);
      g.beginPath();
      for (let i = 0; i <= 12; i++) { const d = (i / 12) * L * 0.85, p = along(d); const X = sx(p.x), Y = sy(p.y) - 2.6 * u * (1 - Math.min(1, d / (L * 0.8)) * 0.75); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }
      g.stroke();
    }
    const tips = [];
    for (let s = 0; s < n; s++) {
      const len = L * (s ? 0.62 + 0.3 * h01(s * 1.7 + 1) : 1), order = n > 1 ? (s % 2 ? (s + 1) / 2 : -s / 2) : 0, N = 26, path = [];
      for (let i = 0; i <= N; i++) {
        const k = i / N, d = k * len, p = along(d), loose = Math.min(1, d / 5);
        const fl = Math.sin(t * 7 - d * 0.42 + s * 0.55) * (0.12 + 0.72 * k) * flut + order * 1.05 * loose * loose * (3 - 2 * loose) * (1 + 0.3 * k);
        const on = Math.max(0, 1 - d / Math.min(len, 9)) ** 1.5;
        path.push([sx(p.x + p.nx * fl) + Z[0] * on * u, sy(p.y + p.ny * fl) - 2.6 * u * (1 - Math.min(1, d / (len * 0.9)) * 0.75) + Z[1] * on * u, over(s * 1.9 + Math.min(1, d / 3) * (t * (1.9 + 0.35 * s) - d * 0.46))]);
      }
      strip(g, path, k => (s ? 1.05 : 1.3) * u * (0.45 + 0.55 * Math.min(1, k * 5)) * (1 - 0.15 * k), s % 3 === 1 ? [cols[2], cols[0]] : cols, 0.09 * u);
      if (C.held >= 10) {
        g.fillStyle = '#fff6dc';
        for (let i = 2; i < N; i++) { const [x0, y0, a0] = path[i], [x1, y1, a1] = path[i + 1], c0 = Math.cos(a0), c1 = Math.cos(a1), d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d * 0.13 * u, ny = (x1 - x0) / d * 0.13 * u; if (c0 + c1 < 1) continue; g.beginPath(); g.moveTo(x0 + nx * c0, y0 + ny * c0); g.lineTo(x1 + nx * c1, y1 + ny * c1); g.lineTo(x1 - nx * c1, y1 - ny * c1); g.lineTo(x0 - nx * c0, y0 - ny * c0); g.fill(); }
      }
      tips.push(path[path.length - 1]);
      { const q = ((t * 0.9 + s * 0.37) % 1.2) / 1.2; if (q < 0.8) { const [X, Y] = path[Math.min(N, Math.floor(q / 0.8 * N))]; g.globalAlpha = 1; glint(g, u, X, Y, 0.75 * Math.sin(q / 0.8 * Math.PI)); } }
    }
    g.globalAlpha = 1;
    tips.forEach(([X, Y], s) => {
      const w = Math.sin(t * 4 + s * 2.1);
      if (C.held >= 15) glint(g, u, X, Y, 0.45 + 0.3 * (0.5 + 0.5 * w));
      else if (w > 0.75) glint(g, u, X, Y, (w - 0.75) / 0.25 * 0.7);
    });
    if (C.held >= 5) { g.save(); g.translate(sx(o.x) + Z[0] * u, sy(o.y - 0.9) + (Z[1] - 2.8) * u); bow(g, u, t, 0.3, cols, 0.4, 0.75); g.restore(); }
    g.restore();
  });
}
export function drawTies(g, u, S, o, sx, sy) {
  const C = S.collect;
  if (!C) return;
  const t = S.time || 0, cols = ribbonCols();
  if (C.knots && C.knots.length && !(S.down > 0)) paintRaw(() => {
    for (const b of C.knots) {
      const k = (t - b.at) / 1.1;
      if (k < 0 || k > 1) continue;
      const pop = k < 0.22 ? Math.sin(k / 0.22 * Math.PI / 2) * 1.15 : k < 0.3 ? 1.15 - (k - 0.22) / 0.08 * 0.15 : 1;
      const sc = (k < 0.7 ? 1.5 : 1.5 - (k - 0.7) / 0.3 * 0.8) * pop;
      const X = sx(o.x), Y = sy(o.y - 0.9) - (2.8 + 2.4 * (k < 0.7 ? Math.min(1, k / 0.22) : 1 - (k - 0.7) / 0.3)) * u;
      g.save(); g.translate(X, Y); g.globalAlpha = k < 0.85 ? 1 : (1 - k) / 0.15;
      bow(g, u, t, 0.4, cols, 0.4, sc);
      g.restore();
      if (k < 0.35) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, d = (1.4 + k * 14) * u; glint(g, u, X + Math.cos(a) * d, Y + Math.sin(a) * d * 0.8, 0.75 * (1 - k / 0.35)); }
    }
  });
  if (!C.ties || !C.ties.length) return;
  paintRaw(() => {
    for (const b of C.ties) {
      const k = (t - b.at) / 1.6;
      if (k < 0 || k > 1) continue;
      const X = sx(o.x) + k * 6 * u, Y = sy(o.y) - (4 + k * 14) * u, sc = 1.8 + Math.sin(Math.min(1, k * 4) * Math.PI / 2) * 1.2;
      g.save(); g.translate(X, Y); g.globalAlpha = k < 0.75 ? 1 : (1 - k) / 0.25;
      bow(g, u, t, 0.4, cols, 1, sc);
      g.restore();
      if (k < 0.4) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, d = (1 + k * 12) * u; glint(g, u, X + Math.cos(a) * d, Y + Math.sin(a) * d * 0.8, 0.6 * (1 - k / 0.4)); }
    }
  });
}
let iconN = 0;
export function iconOf(fill = 1) {
  const c = ribbonCols();
  const loops = 'M11 10C8 5.5 2.5 5 2.5 9C2.5 12.6 7.5 12.2 11 10ZM11 10C14 5.5 19.5 5 19.5 9C19.5 12.6 14.5 12.2 11 10Z';
  const tails = 'M10.2 10.8L6.8 18.6L9.3 18.1L11 12.2ZM11.8 10.8L15.2 18.6L12.7 18.1L11 12.2Z';
  const shine = '<path d="M4.4 8.2C5.6 6.9 7.6 7.2 8.8 8.6" stroke="' + c[2] + '" stroke-width="1.1" fill="none" stroke-linecap="round"/>';
  const bowSvg = (fl, f2) => `<path d="${tails}" fill="${f2}"/><path d="${loops}" fill="${fl}"/><circle cx="11" cy="10.3" r="1.9" fill="${f2}"/>`;
  if (fill >= 1) return `<svg viewBox="0 0 22 22" width="22" height="22" aria-hidden="true">${bowSvg(c[0], c[1])}${shine}</svg>`;
  const id = 'slf' + (++iconN % 1000);
  return `<svg viewBox="0 0 22 22" width="22" height="22" aria-hidden="true"><defs><clipPath id="${id}"><rect x="0" y="0" width="${(2 + 18 * Math.max(0, fill)).toFixed(1)}" height="22"/></clipPath></defs><g opacity=".22">${bowSvg('currentColor', 'currentColor')}</g><g clip-path="url(#${id})">${bowSvg(c[0], c[1])}</g></svg>`;
}

export function drawNightGlints(g, u, S, sx, sy, top, bottom, dark) {
  const C = S.collect;
  if (!C || !(dark > 0.2)) return;
  const t = S.time || 0;
  paintRaw(() => {
    g.save();
    for (const it of C.items) {
      if (it.got || it.y < top - 6 || it.y > bottom + 6) continue;
      const X = sx(it.x), Y = sy(it.y) - (2.6 + (it.lift || 0)) * u;
      const warm = '255,232,180';
      const gl = g.createRadialGradient(X, Y, 0, X, Y, 3.4 * u);
      gl.addColorStop(0, `rgba(${warm},${0.55 * dark})`); gl.addColorStop(0.4, `rgba(${warm},${0.18 * dark})`); gl.addColorStop(1, `rgba(${warm},0)`);
      g.fillStyle = gl; g.beginPath(); g.arc(X, Y, 3.4 * u, 0, 7); g.fill();
      const tw = 0.5 + 0.5 * Math.sin(t * 3 + it.ph * 3);
      g.globalAlpha = dark; glint(g, u, X + 0.4 * u, Y - 0.3 * u, 0.5 + 0.5 * tw); g.globalAlpha = 1;
    }
    g.restore();
  });
}

export function drawOne(g, u, it, t = 1, wind = 1) { paintRaw(() => drawItem(g, u, { ph: 0.7, seed: 0.37, ...it }, t, wind)); }
