import { CANYON, RAMS, rockFoot, rockRim, rockTall } from './slalomcanyon.js';
import { ROCKS, KINDS, GROWS } from './slalomrocks.js';
import { keep } from './slalompalette.js';

const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t, ss = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const OUT = 19, T = CANYON.tilt, DIR = 'assets/rock/';

export const CARVED = { late: null, busy: 0, top: 0 };
const pics = new Map(), wait = [], LONGEST = 100, FIRST = -1e9;
const seen = name => { const p = pics.get(name); return p && p.ok ? p.im : null; };
function next() {
  while (CARVED.busy < 4 && wait.length) {
    const far = p => (p.at > FIRST && p.at + LONGEST < CARVED.top ? 1e6 : 0) + p.at; wait.sort((a, b) => far(a) - far(b)); const p = wait.shift(), im = new Image(); CARVED.busy++;
    const done = ok => { p.ok = ok; p.im = im; CARVED.busy--; next(); if (ok && CARVED.late) CARVED.late(); };
    im.onload = () => (im.decode ? im.decode().then(() => done(true), () => done(true)) : done(true)); im.onerror = () => { p.again = Date.now() + 4000; done(false); }; im.src = DIR + p.name + '.webp';
  }
}
function want(name, at) { const was = pics.get(name); if (was && !(was.again < Date.now())) return; const p = { name, at, ok: false, im: null }; pics.set(name, p); wait.push(p); }
const PIECES = Object.keys(ROCKS).filter(n => /^[LRC]\d/.test(n)).map(name => ({ name, ...ROCKS[name] }));
const WALLS = PIECES.filter(p => p.name[0] !== 'C'), CREEK = PIECES.filter(p => p.name[0] === 'C');
const alone = c => c.alone || Object.defineProperty(c, 'alone', { enumerable: false, value: [...(c.towers || []).filter(t => t.kind).map(t => ({ ...t, s: 1.14 * t.r / ROCKS[t.kind].r, z: 0 })), ...(c.stands || []).map(t => ({ z: 0, over: !t.z, ...t }))].map(t => ({ ...t, R: ROCKS[t.kind] })).sort((a, b) => a.y - b.y) }).alone;
export function warmCanyons(S, u, dpr, bottom, top = 0) {
  if (typeof Image !== 'function') return;
  CARVED.top = top;
  for (const c of S.canyons) {
    if (bottom < c.y0 - 200) continue;
    for (const p of PIECES) want(p.name, p.y); want('plants', FIRST); want('plants-shade', FIRST); if (c.rams) want('rams', c.rams.y - 420);
    for (const t of alone(c)) { want(t.kind, t.y - 60); want(t.kind + '-shade', t.y - 50); } if (c.bridge) { want('bridge', c.bridge.y - 120); want('bridge-shade', c.bridge.y - 110); }
  }
  next();
}

function drawLight(g, u, c, sx, sy, top, bottom) {
  const [a, b] = c.gap, end = c.y1 + 60, band = (y0, y1, stops) => {
    if (y1 < top || y0 > bottom) return;
    const f = g.createLinearGradient(0, sy(y0), 0, sy(y1)); for (const [t, col] of stops) f.addColorStop(t, col);
    g.fillStyle = f; const p = Math.max(y0, top - 1), q = Math.min(y1, bottom + 1); g.fillRect(sx(-OUT), sy(p), (100 + 2 * OUT) * u, sy(q) - sy(p));
  };
  const m = b - a + 100, e = 40 / m;
  band(a - 80, b + 20, [[0, 'rgba(98,130,190,0)'], [Math.min(0.4, 110 / m), 'rgba(98,130,190,.32)'], [1 - e, 'rgba(98,130,190,.38)'], [1, 'rgba(98,130,190,0)']]);
  for (let w = 13; w > 0; w -= 1) {
    const y0 = Math.max(c.y0, top - 4), y1 = Math.min(c.y1 - 20, bottom + 4); if (y1 <= y0) continue;
    g.beginPath(); for (let y = y0; y <= y1; y += 2.5) g.lineTo(sx(rockFoot(c, y, 1) - w), sy(y)); g.lineTo(sx(110), sy(y1)); g.lineTo(sx(110), sy(y0)); g.closePath(); g.fillStyle = `rgba(255,150,96,${(0.012 + 0.03 * (1 - w / 13)).toFixed(3)})`; g.fill();
  }
  const out = c.bridge ? c.bridge.y - 6 : b + 4;
  g.save(); g.globalCompositeOperation = 'soft-light';
  band(out, end, [[0, 'rgba(255,226,170,0)'], [0.05, 'rgba(255,226,170,.85)'], [0.7, 'rgba(255,232,190,.6)'], [1, 'rgba(255,240,210,0)']]);
  g.restore();
}
function plain(g, u, c, side, y0, y1, sx, sy) {
  const a = Math.max(y0, c.y0), b = Math.min(y1, c.y1 - 1); if (b <= a) return; const line = (at, up) => { for (let y = a; y <= b + 0.1; y += 4) g.lineTo(sx(at(c, y, side)), sy(y - up * rockTall(c, y, side) * T)); };
  g.beginPath(); line(rockFoot, 0); g.lineTo(sx(50 + side * 90), sy(b)); g.lineTo(sx(50 + side * 90), sy(a)); g.closePath(); g.fillStyle = side < 0 ? '#96503c' : '#c4714c'; g.fill();
  g.beginPath(); line(rockRim, 0.5); g.lineTo(sx(50 + side * 90), sy(b)); g.lineTo(sx(50 + side * 90), sy(a)); g.closePath(); g.fillStyle = '#eef2f8'; g.fill();
}
const lay = (g, u, im, R, x, y, s, sx, sy) => g.drawImage(im, sx(x + R.x * s), sy(y + R.y * s), R.w * s * u, R.h * s * u);
const shade = (g, u, name, R, x, y, s, sx, sy) => { const im = seen(name + '-shade'); if (im) g.drawImage(im, sx(x + R.x * s), sy(y + R.sy * s), R.sw * s * u, R.sh * s * u); };
const about = (t, top, bottom) => t.y + (t.R.y + t.R.h) * t.s > top && t.y - t.z * T + t.R.y * t.s < bottom || (t.y + (t.R.sy + t.R.sh) * t.s > top && t.y < bottom);
const plantsIn = (top, bottom) => { let i = 0; const out = []; while (i < GROWS.length && GROWS[i][2] < top - 16) i++; for (; i < GROWS.length && GROWS[i][2] < bottom + 26; i++) out.push(GROWS[i]); return out; };
function plant(g, u, im, q, sx, sy, sort = '') { const R = ROCKS[KINDS[q[0]] + sort], [a, b, w, h] = R.at; g.drawImage(im, a, b, w, h, sx(q[1] + R.x), sy(q[2] - q[3] * T + R.y), R.w * u, R.h * u); }
function onTheHill(g, u, S, sx, sy, top, bottom) {
  const D = g.getTransform(), snap = y => (Math.round(sy(y) * D.d + D.f) - D.f) / D.d;
  for (const c of S.canyons) {
    drawLight(g, u, c, sx, sy, top, bottom);
    for (const p of CREEK) if (p.y < bottom && p.y + p.h > top) { const im = seen(p.name); if (im) g.drawImage(im, sx(p.x), snap(p.y), p.w * u, snap(p.y + p.h) - snap(p.y)); }
    const low = plantsIn(top, bottom), dim = seen('plants-shade'); if (dim) { g.globalAlpha = 0.62; for (const q of low) plant(g, u, dim, q, sx, sy, '-shade'); g.globalAlpha = 1; }
    const L = alone(c).filter(t => about(t, top, bottom)), B = c.bridge, bridge = B && B.y - 40 < bottom && B.y + 60 > top; g.globalAlpha = 0.76;
    for (const t of L) if (!t.z) shade(g, u, t.kind, t.R, t.x, t.y, t.s, sx, sy); if (bridge) shade(g, u, 'bridge', { ...ROCKS.bridge, sy: ROCKS.bridge.sy - B.y }, 0, B.y, 1, sx, sy); g.globalAlpha = 1;
    for (const p of WALLS) if (p.y < bottom && p.y + p.h > top) { const im = seen(p.name); if (im) g.drawImage(im, sx(p.x), snap(p.y), p.w * u, snap(p.y + p.h) - snap(p.y)); else plain(g, u, c, p.name[0] === 'L' ? -1 : 1, p.y, p.y + p.h, sx, sy); }
    const im = seen('plants'), all = [...(im ? low : []).map(q => ({ y: q[2], q })), ...L.filter(t => !t.over).map(t => ({ y: t.y, t }))].sort((a, b) => a.y - b.y);
    for (const { q, t } of all) { if (q) plant(g, u, im, q, sx, sy); else { const r = seen(t.kind); if (r) { if (t.z) { g.globalAlpha = 0.76; shade(g, u, t.kind, t.R, t.x, t.y - t.z * T, t.s, sx, sy); g.globalAlpha = 1; } lay(g, u, r, t.R, t.x, t.y - t.z * T, t.s, sx, sy); } } }
  }
}
export function drawCanyons(g, u, S, sx, sy, top, bottom) {
  if (typeof Image !== 'function') return;
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; keep(onTheHill, null, [g, u, S, sx, sy, top, bottom]); g.restore();
}

const TRUE = 5.3 / 8.6;
const RUN = ['run1', 'run2', 'run3', 'run4'];
function ram(g, u, im, pose, x, y, z, sx, sy, k = 1) { const R = ROCKS['ram-' + pose], [a, b, w, h] = R.at; k *= TRUE; g.drawImage(im, a, b, w, h, sx(x) + R.x * u * k, sy(y - z * T) + R.y * u * k, R.w * u * k, R.h * u * k); }
function drawRams(g, u, S, c, sx, sy) {
  const im = seen('rams'), r = c.rams; if (!im) return; const back = 11.5;
  if (!r.way) Object.defineProperty(r, 'way', { enumerable: false, value: Array.from({ length: r.n }, (_, i) => { const y = r.y + (i - (r.n - 1) / 2) * 9.5, l = rockFoot(c, y, -1) - back, q = rockFoot(c, y, 1) + back; return { y, a: l, za: rockTall(c, y, -1), b: q + 2, zb: rockTall(c, y, 1), from: l - 6 - 9 * hash(i * 3 + 2), to: q + 15 + 9 * hash(i * 5 + 1) }; }) });
  for (let i = 0; i < r.n; i++) {
    const w = r.way[i], dash = 0.3, on = 0.6, t = r.at == null ? -9 : S.time - r.at - RAMS.wait - i * RAMS.gap - dash;
    if (t < -dash) { ram(g, u, im, 'stand', w.from, w.y, w.za, sx, sy); continue; }
    if (t < 0) { const q = 1 + t / dash; ram(g, u, im, RUN[Math.floor((t + dash) * 12) % 4], mix(w.from, w.a, q * q * 0.4 + q * 0.6), w.y, w.za, sx, sy); }
    else if (t < RAMS.fly) {
      const q = t / RAMS.fly, x = mix(w.a, w.b, q), air = 4 * q * (1 - q), z = mix(w.za, w.zb, q) + 8 * air, R = ROCKS['ram-shade'], [a, b, W, H] = R.at;
      if (x > w.a + 9 && x < w.b - 9) { g.globalAlpha = 0.5; g.drawImage(im, a, b, W, H, sx(x + 5) + R.x * u * TRUE, sy(w.y + 6) + R.y * u * TRUE, R.w * u * TRUE, R.h * u * TRUE); g.globalAlpha = 1; }
      ram(g, u, im, q < 0.26 ? 'up' : q < 0.74 ? 'over' : 'down', x, w.y, z, sx, sy, 1 + 0.1 * air);
    } else if (t < RAMS.fly + on) { const q = (t - RAMS.fly) / on; ram(g, u, im, RUN[Math.floor((t - RAMS.fly) * 11) % 4], mix(w.b, w.to, 1 - (1 - q) ** 1.7), w.y, w.zb, sx, sy); }
    else ram(g, u, im, 'stand', w.to, w.y, w.zb, sx, sy);
    for (const [at, x0, z0] of [[0, w.a, w.za], [RAMS.fly, w.b, w.zb]]) { const v = t - at; if (v < 0 || v > 0.7) continue; const a = (1 - v / 0.7) ** 1.5; g.fillStyle = `rgba(255,255,255,${(0.85 * a).toFixed(3)})`; for (let j = 0; j < 12; j++) { const h = hash(j * 7.1 + w.y), e = hash(j * 3.7 + w.y + at); g.beginPath(); g.arc(sx(x0 + (h - 0.4) * 8 * Math.sqrt(v * 1.7)), sy(w.y - z0 * T - (1 + 6 * e) * Math.sqrt(v) + 11 * v * v), (0.4 + 0.9 * e) * (1 + v) * TRUE * u, 0, 7); g.fill(); } }
  }
}

function drawPuffs(g, u, S, c, sx, sy) {
  for (const p of c.puffs || []) {
    const t = S.time - p.at; if (t < 0 || t > 0.9) continue;
    const a = (1 - t / 0.9) ** 1.4;
    for (let i = 0; i < 12; i++) {
      const h = hash(i * 7.3 + p.y), q = hash(i * 3.1 + p.x), r = (0.5 + 1.1 * h) * (0.6 + p.k * 0.7) * (1 + t * 1.6), x = p.x - p.sd * (0.4 + (1.5 + 6 * q * p.k) * Math.min(1, t * 2.6)), y = p.y - 2 + 5 * (h - 0.5) + t * (3 + 9 * q);
      g.fillStyle = `rgba(255,255,255,${(0.75 * a).toFixed(3)})`; g.beginPath(); g.arc(sx(x), sy(y), r * u, 0, 7); g.fill();
    }
    g.fillStyle = `rgba(150,72,52,${(0.8 * a).toFixed(3)})`; for (let i = 0; i < 4; i++) { const h = hash(i * 5.7 + p.y), x = p.x - p.sd * (1 + 5 * h * Math.min(1, t * 2)), y = p.y + (2 + 9 * hash(i * 2.9 + p.x)) * t; g.fillRect(sx(x), sy(y), 0.34 * u, 0.3 * u); }
  }
}
function overHer(g, u, S, o, sx, sy, top, bottom) {
  const hid = (R, x, y, s) => o.y < y - 0.5 && o.y > y + R.y * s - 3 && o.x > x + R.x * s - 4 && o.x < x + (R.x + R.w) * s + 4, green = seen('plants');
  for (const c of S.canyons) {
    drawPuffs(g, u, S, c, sx, sy);
    if (green) for (const q of plantsIn(o.y - 14, o.y + 22)) if (q[2] > o.y + 0.5 && hid(ROCKS[KINDS[q[0]]], q[1], q[2], 1)) plant(g, u, green, q, sx, sy);
    for (const t of alone(c)) if (about(t, top, bottom) && (t.over || (!t.z && hid(t.R, t.x, t.y, t.s)))) { const im = seen(t.kind); if (im) lay(g, u, im, t.R, t.x, t.y, t.s, sx, sy); }
    const B = c.bridge, im = B && seen('bridge'); if (im && B.y + 12 > top && B.y - 40 < bottom) lay(g, u, im, { ...ROCKS.bridge, y: ROCKS.bridge.y - B.y }, 0, B.y, 1, sx, sy);
    if (c.rams && c.rams.y > top - 20 && c.rams.y - 50 < bottom) drawRams(g, u, S, c, sx, sy);
    if (c.lookout && c.lookout.y > top - 10 && c.lookout.y - 40 < bottom) { const r = seen('rams'), q = c.lookout; if (r) ram(g, u, r, 'stand', q.x, q.y, q.z, sx, sy); }
    const t = c.under == null ? -1 : S.time - c.under; if (t > 0 && t < 1.5) { const v = ss(t / 0.22) * (1 - ss((t - 0.3) / 1.2)); g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = `rgba(255,238,200,${(0.62 * v).toFixed(3)})`; g.fillRect(sx(-60), sy(top - 5), 220 * u, sy(bottom + 5) - sy(top - 5)); g.restore(); }
  }
}
export function drawOver(g, u, S, o, sx, sy, top, bottom) {
  if (typeof Image !== 'function') return;
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; keep(overHer, null, [g, u, S, o, sx, sy, top, bottom]); g.restore();
}
