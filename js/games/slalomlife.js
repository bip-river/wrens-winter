
import { windOf } from './slalomreal.js';
import { setoffOn } from './slalomsetoff.js';
import { puffs } from './slalomspray.js';

export const LIFE_READ = {
  look: { arms: 1, skis: 1, legs: 1, head: 0.8, shadow: 1, build: 0.6, size: 1.1 },
  move: { lean: 0.8, stance: 1, skid: 1, skate: 1, air: 1 },
  act: { wait: 1, glance: 1, snowy: 1, stop: 0 },
  breath: { show: 0.7, pace: 'effort' },
  snow: { weather: 'course', most: 0.8, ebb: 22, size: 1, wind: 1, veil: 0.11, night: 'lamp' },
};
export const LIFE_PICK = { ...structuredClone(LIFE_READ), act: { ...LIFE_READ.act, stop: 1 } };
export const LIFE = structuredClone(LIFE_PICK);
export function setLife(o) {
  for (const k of Object.keys(o || {})) {
    if (o[k] && typeof o[k] === 'object' && LIFE[k] && typeof LIFE[k] === 'object') Object.assign(LIFE[k], o[k]);
  }
  return LIFE;
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = q => q * q * (3 - 2 * q);
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (t, seed) => { const i = Math.floor(t), f = t - i; return hash(i + seed * 17.3) + (hash(i + 1 + seed * 17.3) - hash(i + seed * 17.3)) * smooth(f); };

export const WEATHERS = {
  clear: { level: 0, swing: 0, name: 'Clear' },
  dust: { level: 0.32, swing: 0.5, name: 'Diamond dust', size: 0.3, fall: 0.22, flutter: 0.3, clump: 0, wind: 0.35, gusts: 0, drift: 0, glint: 1, near: 0 },
  light: { level: 0.22, swing: 0.8, name: 'A few big flakes', size: 1.25, fall: 0.7, flutter: 1.3, clump: 0.6, wind: 0.6, gusts: 0.1, drift: 0, glint: 0, near: 0.06 },
  flurries: { level: 0.4, swing: 1, name: 'Flurries', size: 1, fall: 1, flutter: 1, clump: 0.35, wind: 1, gusts: 0.55, drift: 0.15, glint: 0, near: 0.05 },
  steady: { level: 0.62, swing: 0.4, name: 'Steady snow', size: 0.85, fall: 1, flutter: 0.8, clump: 0.3, wind: 0.7, gusts: 0.2, drift: 0, glint: 0, near: 0.04 },
  heavy: { level: 0.88, swing: 0.35, name: 'Heavy wet snow', size: 1.3, fall: 1.25, flutter: 0.65, clump: 0.85, wind: 0.8, gusts: 0.3, drift: 0, glint: 0, near: 0.07 },
  powder: { level: 0.72, swing: 0.45, name: 'Big soft flakes', size: 1.55, fall: 0.55, flutter: 1.25, clump: 0.95, wind: 0.5, gusts: 0.1, drift: 0, glint: 0, near: 0.08 },
  blowing: { level: 0.55, swing: 0.6, name: 'Blowing snow', size: 0.8, fall: 1.3, flutter: 0.5, clump: 0.2, wind: 2.6, gusts: 0.9, drift: 1, glint: 0, near: 0.03 },
  graupel: { level: 0.5, swing: 0.85, name: 'Graupel (soft hail)', size: 0.55, fall: 2.3, flutter: 0.15, clump: 0, wind: 0.8, gusts: 0.3, drift: 0, glint: 0, near: 0 },
  build: { level: 0.3, swing: 0.4, name: 'Snow coming on', build: 1, size: 1, fall: 1, flutter: 0.9, clump: 0.5, wind: 1.2, gusts: 0.5, drift: 0.4, glint: 0, near: 0.05 },
};
export const WEATHER_OF = {
  open: 'clear', birch: 'clear', rhythm: 'light', lift: 'clear', giant: 'clear', narrowing: 'clear',
  larches: 'clear', deep: 'dust', lake: 'clear', tight: 'flurries', yard: 'clear', dawn: 'clear',
  field: 'clear', giants: 'clear', fork3: 'clear', rollers: 'clear', floe: 'clear', cornice: 'clear',
  narrows: 'clear', kickers: 'clear', moonless: 'clear', ridge: 'blowing', glacier: 'clear', melt: 'clear',
  delay: 'clear', bridge: 'dust', burn: 'clear', wall: 'clear', flowers: 'clear', slush: 'clear', sea: 'clear', gust: 'blowing',
};
const KINDS = ['clear', 'clear', 'dust', 'light', 'flurries', 'flurries', 'steady', 'heavy', 'powder', 'blowing', 'graupel'];
const OPEN_KINDS = ['light', 'flurries', 'steady', 'powder', 'flurries', 'blowing', 'graupel', 'heavy'];
export function weatherOf(S) {
  const W = LIFE.snow.weather;
  if (W === 'off' || !S) return 'clear';
  if (S.weather) return S.weather;
  if (W === 'always') return S.mode === 'open' ? 'flurries' : (WEATHER_OF[S.sig] && WEATHER_OF[S.sig] !== 'clear' ? WEATHER_OF[S.sig] : 'flurries');
  if (W === 'random') return KINDS[Math.floor(hash((S.seed || 1) * 0.37 + (S.course || 0)) * KINDS.length)];
  if (S.mode === 'open') return 'open';
  if (S.mode === 'daily') return KINDS[Math.floor(hash((S.seed || 1) * 0.11) * KINDS.length)];
  return WEATHER_OF[S.sig] || 'clear';
}
export function snowKind(S) {
  const kind = weatherOf(S);
  if (kind !== 'open') return WEATHERS[kind] || WEATHERS.clear;
  const seg = Math.floor((S.y || 0) / 900 + 0.5);
  return WEATHERS[OPEN_KINDS[Math.floor(hash(seg * 3.1 + ((S.seed || 3) % 89)) * OPEN_KINDS.length)]];
}
export function snowAmount(S, t) {
  const kind = weatherOf(S), sn = LIFE.snow;
  let w = WEATHERS[kind];
  if (kind === 'open') {
    const d = (S.y || 0) / 900;
    const lv = clamp(vnoise(d, (S.seed || 3) % 89) * 1.5 - 0.35, 0, 1);
    w = { level: lv * 0.85, swing: 0.6 };
  }
  if (!w || w.level <= 0) return 0;
  const ebb = Math.max(4, sn.ebb || 22), seed = ((S.seed || 7) % 97) + 0.5;
  const n = 0.7 * vnoise(t / ebb, seed) + 0.3 * vnoise(t / (ebb * 0.27), seed + 9);
  let level = w.level;
  if (w.build && S.finish) level = clamp(0.25 + 0.85 * ((S.y || 0) / S.finish), 0, 1);
  const a = level * (1 - w.swing) + level * w.swing * 2 * n;
  return clamp(a, 0, 1) * clamp(sn.most ?? 0.8, 0, 1);
}
export function gustNow(S, t, C) {
  const g = C && C.gusts ? C.gusts : 0;
  if (!g) return 0;
  const seed = ((S.seed || 5) % 61) + 0.75;
  return smooth(clamp((vnoise(t / 3.2, seed + 5) - (1 - 0.42 * g)) / 0.16, 0, 1));
}

export const FALLING = { on: true };
export const setFalling = on => { FALLING.on = !!on; };
const SNOW = new WeakMap();
const NMAX = 260;
let SPRITES = null, SPRITE_DPR = 0;
function canvasOf(px) {
  const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(px, px) : (typeof document !== 'undefined' ? Object.assign(document.createElement('canvas'), { width: px, height: px }) : null);
  if (!c) return null;
  const g = c.getContext('2d');
  return g && g.createRadialGradient ? [c, g] : null;
}
function sprites(dpr) {
  if (SPRITES && SPRITE_DPR === dpr) return SPRITES;
  const shadeOf = (g, x, y, r, a = 1) => {
    const sx = x + r * 0.14, sy = y + r * 0.2, gr = g.createRadialGradient(sx, sy, 0, sx, sy, r);
    gr.addColorStop(0, `rgba(118,138,166,${0.36 * a})`); gr.addColorStop(0.6, `rgba(118,138,166,${0.22 * a})`); gr.addColorStop(1, 'rgba(118,138,166,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(sx, sy, r, 0, 7); g.fill();
  };
  const whiteOf = (g, x, y, r, soft, a = 1) => {
    const gr = g.createRadialGradient(x - r * 0.1, y - r * 0.12, 0, x, y, r * 0.82);
    gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(soft ? 0.35 : 0.55, `rgba(255,255,255,${0.92 * a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 0.82, 0, 7); g.fill();
  };
  const lobe = (g, x, y, r, soft, a = 1) => { shadeOf(g, x, y, r, a); whiteOf(g, x, y, r, soft, a); };
  const disc = (px, soft) => { const m = canvasOf(px); if (!m) return null; lobe(m[1], px / 2, px / 2, px / 2, soft); return m[0]; };
  const clump = (px, n, seed) => {
    const m = canvasOf(px); if (!m) return null;
    const [c, g] = m, r = px / 2;
    const L = Array.from({ length: n }, (_, i) => { const a = hash(seed + i * 7.1) * 6.283, d = (i ? 0.2 + 0.25 * hash(seed + i * 3.3) : 0) * r; return [r + Math.cos(a) * d, r + Math.sin(a) * d * 0.75, r * (0.42 + 0.16 * hash(seed + i * 5.7))]; });
    for (const [x, y, rr] of L) shadeOf(g, x, y, rr, 0.7);
    for (const [x, y, rr] of L) whiteOf(g, x, y, rr, false);
    return c;
  };
  const glint = px => {
    const m = canvasOf(px); if (!m) return null;
    const [c, g] = m, r = px / 2;
    const ray = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(r, r * 0.08); g.lineTo(r, r * 1.92); g.moveTo(r * 0.22, r); g.lineTo(r * 1.78, r); g.stroke(); };
    shadeOf(g, r, r, r * 0.6, 1.2);
    ray(Math.max(2, px / 6), 'rgba(96,124,168,.55)');
    ray(Math.max(1, px / 14), 'rgba(255,255,255,1)');
    whiteOf(g, r, r, r * 0.45, false);
    return c;
  };
  SPRITES = {
    crisp: disc(Math.round(16 * dpr), false), soft: disc(Math.round(32 * dpr), true),
    clumps: [clump(Math.round(28 * dpr), 4, 1.3), clump(Math.round(28 * dpr), 5, 4.9), clump(Math.round(28 * dpr), 6, 8.2)],
    glint: glint(Math.round(20 * dpr)),
  };
  SPRITE_DPR = dpr;
  return SPRITES;
}
function flakeOf(w, h, z, C) {
  const near = C.near && Math.random() < C.near;
  if (near) z = 0.94 + 0.06 * Math.random();
  const glint = C.glint && Math.random() < C.glint * 0.8;
  const clump = !glint && !near && Math.random() < (C.clump || 0) * (0.45 + 0.75 * z);
  return {
    x: Math.random() * w, y: Math.random() * h, z, ph: Math.random() * 6.28, age: 0,
    life: near ? 1.2 + Math.random() : 2.5 + Math.random() * 4 + z * 3,
    k: 0.7 + Math.random() * 0.6,
    size: (C.size || 1) * (0.7 + 0.6 * Math.random()) * (near ? 2.3 : 1),
    fall: (C.fall || 1) * (0.75 + 0.5 * Math.random()), fl: C.flutter ?? 1,
    fq: 0.7 + 0.9 * Math.random(),
    type: glint ? 'glint' : near ? 'near' : clump ? 'clump' : z > 0.6 ? 'soft' : 'crisp',
    c: Math.floor(Math.random() * 3), rot: Math.random() * 6.28, spin: (Math.random() - 0.5) * 2.4 * (0.5 + (C.flutter ?? 1)),
  };
}
const wispOf = (w, h, dir) => ({ x: dir > 0 ? -60 - Math.random() * w * 0.4 : w + 60 + Math.random() * w * 0.4, y: Math.random() * h, age: 0, life: 1.4 + Math.random() * 1.6, len: 26 + Math.random() * 60, th: 3 + Math.random() * 4, v: 0.7 + Math.random() * 0.6, ph: Math.random() * 6.28 });
export function drawSnow(g, view, S, top, lit, calm) {
  const sn = LIFE.snow;
  if (sn.weather === 'off' || !FALLING.on || calm || !S) return;
  const { w, h, dpr, unit: u } = view;
  let st = SNOW.get(S);
  const now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  if (!st) { st = { flakes: [], wisps: [], top, at: now }; SNOW.set(S, st); }
  const dt = clamp(now - st.at, 0, 0.05); st.at = now;
  const t = S.time || 0, seed = ((S.seed || 5) % 53) + 0.25;
  const C = snowKind(S); let gust = gustNow(S, t, C);
  const want = snowAmount(S, t) * (1 + 0.25 * gust);
  const area = (w * h) / (390 * 700);
  const target = Math.round(NMAX * Math.min(1, want) * area);
  let dTop = (top - st.top) * u; st.top = top;
  if (Math.abs(dTop) > h * 0.8) { st.flakes = []; st.wisps = []; dTop = 0; }
  const one = windOf(S, t);
  if (one) gust = Math.max(gust, one.gust * (C.gusts ? 1 : 0.5));
  const base = one ? one.x * 1.1 + (S.gusts && S.gusts.length ? 0.6 * Math.sign(one.x || 1) : 0) : (vnoise(t / 9, seed) - 0.45) * 2.2 + (S.gusts && S.gusts.length ? 0.6 : 0);
  const dir = Math.sign(base) || 1;
  const wind = sn.wind * (C.wind ?? 1) * (base + dir * 1.6 * gust);
  const F = st.flakes;
  let born = 0;
  while (F.length < target && born < 9) {
    const f = flakeOf(w, h, Math.pow(Math.random(), 1.6), C);
    if (Math.random() < 0.5 && dTop > 0) f.y = h + Math.random() * 20;
    else if (gust > 0.3 && Math.random() < 0.5) f.x = wind > 0 ? -10 : w + 10;
    F.push(f); born++;
  }
  const W = st.wisps, wispWant = C.drift ? Math.round(30 * area * C.drift * (0.25 + 0.75 * gust) * Math.min(1, 0.4 + want)) : 0;
  if (W.length < wispWant && Math.random() < 0.5) W.push(wispOf(w, h, Math.sign(wind) || 1));
  if (!F.length && !W.length) return;
  const sp = sprites(dpr);
  g.save();
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const night = !!lit;
  const veil = (sn.veil ?? 0.11) * Math.min(1, F.length / Math.max(1, NMAX * area)) * (night ? 0.4 : 1) * (C.glint ? 0.3 : 1) * (1 + 0.4 * gust * (C.drift || 0));
  if (veil > 0.005) { g.globalAlpha = Math.min(0.2, veil); g.fillStyle = night ? '#9fb0c6' : '#eef3f8'; g.fillRect(0, 0, w, h); }
  for (let i = W.length - 1; i >= 0; i--) {
    const q = W[i];
    q.age += dt; q.y -= dTop;
    q.x += wind * (30 + 25 * q.v) * u * 0.5 * dt;
    if (q.age > q.life || q.y < -20 || q.y > h + 20 || q.x < -w * 0.6 || q.x > w * 1.6) { W.splice(i, 1); continue; }
    let a = 0.32 * Math.sin(Math.PI * q.age / q.life);
    if (night) a *= clamp(lit(q.x / u, top + q.y / u), 0.15, 1);
    if (a < 0.02 || !sp.soft) continue;
    const ang = Math.atan2(Math.sin(q.ph + q.age * 2) * 0.12, Math.sign(wind) || 1), ca = Math.cos(ang) * dpr, sa = Math.sin(ang) * dpr, L = q.len * (0.6 + 0.4 * Math.sin(Math.PI * q.age / q.life));
    g.globalAlpha = a;
    g.setTransform(ca * L / q.th, sa * L / q.th, -sa, ca, q.x * dpr, q.y * dpr);
    g.drawImage(sp.soft, -q.th, -q.th, q.th * 2, q.th * 2);
  }
  for (let i = F.length - 1; i >= 0; i--) {
    const f = F[i];
    f.age += dt;
    const par = 1 + 0.75 * f.z;
    f.y -= dTop * par;
    const eddy = Math.sin(f.x * 0.011 + t * 0.9 + f.y * 0.006) * 0.6 + Math.sin(f.y * 0.017 - t * 1.3 + f.x * 0.004) * 0.4;
    const vx = ((wind + eddy * 0.45 * (0.5 + f.fl * 0.5)) * (5 + 12 * f.z) * u + Math.sin(f.ph + f.age * (1.1 + f.z) * f.fq) * (3 + 9 * f.z) * f.fl) * f.k;
    const vy = ((1.2 + 2.5 * f.z) * u * 0.4 * f.fall - Math.abs(eddy) * gust * 0.6 * u) * f.k;
    f.x += vx * dt; f.y += vy * dt;
    const off = f.y < -30 || f.y > h + 40;
    if (f.x < -20) f.x += w + 40; else if (f.x > w + 20) f.x -= w + 40;
    if (f.age > f.life || off) {
      if (F.length <= target) { const nf = flakeOf(w, h, f.type === 'near' ? Math.pow(Math.random(), 1.6) : f.z, C); if (off) nf.y = dTop >= 0 ? h + Math.random() * 30 : -Math.random() * 20; F[i] = nf; continue; }
      F.splice(i, 1); continue;
    }
    const fin = clamp(f.age / (f.type === 'near' ? 0.25 : 0.5), 0, 1), fout = clamp((f.life - f.age) / 0.6, 0, 1);
    let a = fin * fout * (0.55 + 0.45 * (1 - f.z * 0.5));
    a *= 0.6 + 0.8 * vnoise(f.x / w * 2.4 - t * 0.07 * (Math.sign(wind) || 1), seed + 3);
    if (f.type === 'glint') a *= 0.4 + 0.6 * Math.pow(Math.max(0, Math.sin(f.age * (6 + 5 * f.fq) + f.ph)), 6);
    else if (f.type === 'near') a *= 0.42;
    if (night) a *= clamp(lit(f.x / u, top + f.y / u) * (f.z > 0.5 ? 1.15 : 1), f.type === 'glint' ? 0 : 0.2, 1);
    if (a < 0.02) continue;
    let r = (0.3 + 1.05 * f.z * f.z + 0.12 * f.z) * u * sn.size * f.size * (0.6 + 0.4 * fout);
    const svx = vx, svy = vy - (dt > 0 ? dTop * par / dt : 0), spd = Math.hypot(svx, svy);
    const stretch = f.type === 'glint' ? 1 : 1 + clamp((spd - 200) / 420, 0, 1.2) * (0.3 + 0.7 * f.z);
    let ang, sx = 1;
    if (stretch > 1.04) { ang = Math.atan2(svy, svx); sx = stretch; }
    else { ang = f.rot + f.age * f.spin; if (f.type === 'clump') sx = 0.55 + 0.45 * Math.abs(Math.cos(f.age * f.spin * 1.3 + f.ph)); }
    let img = sp.crisp, R = r * 1.25;
    if (f.type === 'soft' || f.type === 'near') { img = sp.soft; R = r * 1.6; }
    else if (f.type === 'clump') { img = sp.clumps[f.c]; R = r * 1.7; }
    else if (f.type === 'glint') { img = sp.glint; R = Math.max(3, r * 3.4); }
    g.globalAlpha = Math.min(1, a * (f.z > 0.75 && f.type !== 'near' ? 0.7 : 1));
    if (!img) { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#fff'; g.fillRect(f.x - r, f.y - r, r * 2, r * 2); continue; }
    const ca = Math.cos(ang) * dpr, sa = Math.sin(ang) * dpr;
    g.setTransform(ca * sx, sa * sx, -sa, ca, f.x * dpr, f.y * dpr);
    g.drawImage(img, -R, -R, R * 2, R * 2);
  }
  g.restore();
}
export const snowCount = S => { const st = SNOW.get(S); return st ? st.flakes.length : 0; };

const BREATH = new WeakMap();
const breathOf = S => { let b = BREATH.get(S); if (!b) BREATH.set(S, (b = { ph: Math.random(), puffs: [], pant: 0, t: null, out: 0 })); return b; };
const coldOf = S => (S.light === 'night' || S.light === 'nightfall' ? 1.2 : S.light === 'dusk' || S.light === 'dawn' ? 1.1 : ['flowers', 'slush', 'sea'].includes(S.sig) ? 0.45 : 1);
export function breathStep(S, mouth, ux, uy, effort, tt) {
  const B = LIFE.breath;
  if (!B.show || !S) return null;
  const b = breathOf(S);
  if (b.t == null) { b.t = tt; return b; }
  if (tt - b.t > 0.5 || tt < b.t) { const d = tt - b.t; for (const p of b.puffs) p.t += d; b.t = tt; return b; }
  const dt = tt - b.t; b.t = tt;
  b.pant = Math.max(0, b.pant - dt / 6);
  const e = B.pace === 'steady' ? 0.35 : clamp(Math.max(effort, b.pant), 0, 1);
  const period = 3.6 - 2.6 * e;
  const was = b.ph;
  b.ph = (b.ph + dt / period) % 1;
  if (b.ph < 0.3) {
    b.out += dt;
    const fine = setoffOn(), every = (0.07 + 0.05 * (1 - e)) * (fine ? 1.3 : 1), stray = fine ? (Math.random() - 0.5) * 3.2 : 0;
    while (b.out > every) {
      b.out -= every;
      const v = 7 + 5 * e, q = b.ph / 0.3;
      b.puffs.push({ x: mouth.x + ux * 0.3, y: mouth.y + uy * 0.3, vx: ux * v * (1 - q * 0.6) + (S.vx || 0) * 0.15 - uy * stray, vy: uy * v * (1 - q * 0.6) + (S.speed || 0) * 0.15 + ux * stray, a: Math.random() * 6.28, t: tt, life: 1.1 + 0.6 * (1 - e) + Math.random() * 0.3, r: 0.25 + 0.15 * Math.random(), big: 0.9 + 0.5 * (1 - q) });
    }
  } else b.out = 0;
  if (was > b.ph) b.out = 0;
  const W = windOf(S, tt), wind = (LIFE.snow.weather === 'off' ? 0.6 : 1.2) * (W ? W.x * 1.4 : 1);
  for (const p of b.puffs) {
    const k = Math.exp(-dt * 3.2);
    p.vx *= k; p.vy *= k;
    p.x += (p.vx + wind) * dt; p.y += p.vy * dt;
  }
  while (b.puffs.length && tt - b.puffs[0].t > b.puffs[0].life) b.puffs.shift();
  if (b.puffs.length > 40) b.puffs.splice(0, b.puffs.length - 40);
  return b;
}
export const breathHard = (S, k = 1) => { if (!LIFE.breath.show || !S) return; const b = breathOf(S); b.pant = Math.max(b.pant, k); };
export const breathOut = S => { if (LIFE.breath.show && S) breathOf(S).ph = 0; };
let PUFF = null, PUFF_DPR = 0;
function puffSprite(dpr) {
  if (PUFF && PUFF_DPR === dpr) return PUFF;
  const px = Math.round(40 * dpr);
  const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(px, px) : (typeof document !== 'undefined' ? Object.assign(document.createElement('canvas'), { width: px, height: px }) : null);
  if (!c) return null;
  const g = c.getContext('2d'); if (!g || !g.createRadialGradient) return null;
  const r = px / 2, gr = g.createRadialGradient(r * 0.9, r * 0.9, 0, r, r, r);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.4, 'rgba(250,252,254,.85)');
  gr.addColorStop(0.7, 'rgba(138,158,184,.42)');
  gr.addColorStop(1, 'rgba(138,158,184,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(r, r, r, 0, 7); g.fill();
  PUFF = c; PUFF_DPR = dpr;
  return c;
}
export function drawBreath(g, u, S, o, tt, dpr = 1) {
  const B = LIFE.breath;
  if (!B.show || !S) return;
  const b = BREATH.get(S);
  if (!b || !b.puffs.length) return;
  const cloud = setoffOn() ? puffs() : null, img = cloud ? null : puffSprite(dpr), cold = coldOf(S);
  g.save();
  for (const p of b.puffs) {
    const q = clamp((tt - p.t) / p.life, 0, 1);
    const a = B.show * cold * 0.95 * Math.pow(1 - q, 1.3) * clamp(q / 0.08, 0, 1);
    if (a < 0.02) continue;
    const r = (p.r + 1.5 * p.big * Math.sqrt(q)) * u * 1.4 * LIFE.look.size;
    const x = (p.x - o.x) * u, y = (p.y - o.y) * u;
    if (cloud) {
      const R = r * (1.15 + 0.75 * q);
      g.save(); g.translate(x, y);
      g.globalAlpha = Math.min(1, a * 0.16); g.drawImage(cloud.s, -R * 0.8, -R * 0.7, R * 2, R * 2);
      g.rotate((p.a || 0) + q * 0.6); g.globalAlpha = Math.min(1, a * 0.8); g.drawImage(cloud.w, -R, -R * 0.82, R * 2, R * 1.64);
      g.restore(); continue;
    }
    g.globalAlpha = Math.min(1, a);
    if (img) g.drawImage(img, x - r, y - r, r * 2, r * 2);
    else { g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  }
  g.restore();
}
export function lifeMoved(S, d) { const b = BREATH.get(S), st = SNOW.get(S); if (b) for (const p of b.puffs) p.y += d; if (st) st.top += d; }
export const breathPuffs = S => { const b = BREATH.get(S); return b ? b.puffs.length : 0; };

export function stopOf(S) {
  if (!LIFE.act.stop || !S || S.down > 0 || S.air > 0 || (S.speed || 0) < 10) return null;
  const v0 = S.speed, vx0 = S.vx || 0;
  return { v0, vx0, T: clamp(0.25 + v0 / 120, 0.4, 0.8) * ((S.world && S.world.heavy) || 1), side: Math.sign(vx0) || 1 };
}
export function stopAt(st, t) {
  const T = st.T, q = clamp(t, 0, T), f = q - (q * q) / (2 * T);
  return { x: st.vx0 * 0.45 * f, y: Math.sqrt(Math.max(0, st.v0 * st.v0 - st.vx0 * st.vx0)) * f, v: t < T ? 1 - t / T : 0, k: smooth(clamp(t / 0.2, 0, 1)) };
}
export const stopCard = st => (st ? st.T + 0.55 : 0);
