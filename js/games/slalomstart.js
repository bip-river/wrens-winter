import { coachThumb } from './slalomflow.js';
import { store } from '../core/store.js';
import { NAME, titleLines, appName } from './slalomhername.js';
import { Summit, lightFor, shadePic } from './slalomsummit.js';
import { drawGuide, guideGone, guideLook } from './slalomguide.js';
import { Waiting } from './slalomwaits.js';
import { slopeHidden, menusOn } from './slalommenu.js';
import { mapped } from './slalompalette.js';
import { Flags, backOn } from './slalomback.js';

export const START = { look: 'painted', often: 'day', extra: 'all', go: 'touch', when: 'hour', pace: 'even', skip: 'name', powder: 'slow' };
export const START_KEYS = {
  look: ['flat', 'painted'], often: ['day', 'full', 'short'],
  extra: ['none', 'course', 'links', 'all'], go: ['touch', 'count', 'auto'], when: ['open', 'hour'],
  pace: ['quick', 'even', 'slow'], powder: ['quick', 'slow', 'slower'], skip: ['wait', 'go', 'name'],
};
export function setStart(o = {}) {
  for (const k of Object.keys(START_KEYS)) if (START_KEYS[k].includes(o[k])) START[k] = o[k];
  return START;
}
try {
  const h = typeof location !== 'undefined' ? decodeURIComponent('') : '';
  const m = /^#start=(\{[^}]*\})/.exec(h); if (m) setStart(JSON.parse(m[1]));
} catch {  }

export const HOUR = 60 * 60 * 1000;

const FAMILY = {
  bold: '500 {px}px Jost, system-ui, sans-serif',
  carve: '400 {px}px Jost, system-ui, sans-serif',
};
const font = (k, px) => FAMILY[k].replace('{px}', px.toFixed(1));
const ink = (night, a = 1) => night ? `rgba(238,243,248,${a})` : `rgba(22,38,58,${a})`;
const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const easeOut = k => (k <= 0 ? 0 : k >= 1 ? 1 : 1 - (1 - k) ** 3);
const easeIn = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * k);
const rnd = seed => { seed = (Math.abs(Math.floor(seed)) * 48271 + 12345) % 2147483647 || 1; const f = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; f(); f(); return f; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

const WIDTH = { bold: [0.84, 430], carve: [0.7, 360] };
const AT = 0.17;
export const DRAWN_BACK = 0.2;
const NAME_CLEAR = 34;
const upOf = Wd => (Wd.sub ? Wd.subPx * 1.3 : 0);
export const FOCUS = { blur: 2.2, soft: 6 };
export const COACH = { rest: 1.2 };
export const BUTTONS = { after: 0.3 };
const COURSES_ICON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 19.5l6-12 3.5 6 2-3 5.5 9z"/><path d="M9.5 7.5l1.6-3"/></svg>';
export const START_WIND = { gain: 0.09, lp: 650, tau: 0.6 };
export const ZOOMS = { slope: 0.08, name: 0.45 };
export const OPEN = { shade: 0.42, zoom: 0.3, land: 0.6, drop: 0.4 };
export const POWDER = { front: 1.3, life: 2.3, grains: 1500, curl: 10 };
const PW = { quick: 0.55, slow: 1, slower: 1.35 }, pw = () => PW[START.powder] || 1;
export const PACE = { quick: 0.95, even: 1.25, slow: 1.6 };
export const FADE_IN = 1.4;
export function planOf(calm = false, pace = 'even', look = 'flat', short = false) {
  if (calm) return { nameAt: 0, len: 0 };
  const f = PACE[pace] || 1, at = q => q.map(x => x * f);
  if (look === 'painted') {
    const P = { painted: true, light: at([0.35, 2.15]), swoop: at([1.35, 3.3]), cloud: at([2.05, 3.55]), sweep: at([2.85, 4.15]), nameAt: f * 3.45, bold: true, f, from: 0 };
    if (short) { P.from = f * 2.62; P.short = true; }
    P.len = Math.max(P.nameAt, P.sweep[1]);
    return P;
  }
  const P = { sun: at([0.3, 1.5]), swoop: at([1.0, 3.0]), sweep: at([2.35, 3.45]), nameAt: f * 3.05, bold: true };
  P.len = Math.max(P.nameAt, ...[P.sun, P.swoop, P.sweep].filter(Boolean).map(a => a[1]));
  return P;
}
const span = (q, x) => Math.max(0, Math.min(1, (x - q[0]) / (q[1] - q[0])));
const easeDive = k => ease(k) * 0.55 + k * k * k * 0.45;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const seenToday = () => { try { return store.get('opened', '') === today(); } catch { return false; } };
export function freshly() {
  try {
    const o = JSON.parse(sessionStorage.getItem('slalom:fresh')); sessionStorage.removeItem('slalom:fresh');
    const h = document.documentElement; if (!h.dataset.season) return o;
    return { ...o, clear() { h.classList.add('season-go'); setTimeout(() => { delete h.dataset.season; h.classList.remove('season-go'); }, 1100); } };
  } catch { return null; }
}
const unstyle = game => { if (game && game.canvas) { game.canvas.style.filter = ''; game.canvas.style.transform = ''; } };

function wordOf(W, dpr, night, bold = false, painted = false) {
  const own = NAME.name, [big, small] = titleLines();
  const word = own ? big : 'SLALOM', fk = bold ? 'bold' : 'carve';
  const [share, most] = WIDTH[fk], room = Math.min(W * share, most);
  const probe = canvas(4, 4).getContext('2d');
  const track = bold ? 0.3 : 0.44;
  probe.font = font(fk, 100);
  if ('letterSpacing' in probe) probe.letterSpacing = (100 * track).toFixed(1) + 'px';
  const wide = t => probe.measureText(t).width - (('letterSpacing' in probe) ? 100 * track : 0) + (('letterSpacing' in probe) ? 0 : 100 * track * (t.length - 1));
  const px = Math.min(100 * room / Math.max(1, wide(word)), 100 * room / Math.max(1, wide('SLALOM')) * 1.12);
  const want = Math.min(room, wide(word) * px / 100);
  const sub = own && small ? small : '';
  const subPx = Math.max(10, px * (sub === 'SLALOM' ? 0.26 : painted ? 0.44 : 0.32));
  const m = Math.ceil(px * 0.5), w = want + m * 2, h = px * 1.5 + m * 2 + px * 1.1 + (sub ? subPx * 2.2 : 0);
  const c = canvas(w * dpr, h * dpr), g = c.getContext('2d');
  g.scale(dpr, dpr);
  const cy = m + px * 0.75;
  const text = gg => {
    gg.font = font(fk, px); gg.textAlign = 'center'; gg.textBaseline = 'middle';
    if ('letterSpacing' in gg) gg.letterSpacing = (px * track).toFixed(1) + 'px';
    const dx = ('letterSpacing' in gg) ? px * track / 2 : 0;
    gg.fillText(word, w / 2 + dx, cy);
  };
  g.shadowColor = night ? 'rgba(6,14,26,.55)' : 'rgba(255,255,255,.95)';
  g.shadowBlur = px * 0.16;
  g.fillStyle = ink(night, 0.92);
  text(g);
  g.shadowBlur = 0;
  text(g);
  if (sub) {
    const y = cy + px * 1.05 + px * 0.2 + subPx * 1.45;
    g.font = font('carve', subPx); g.textAlign = 'center'; g.textBaseline = 'middle';
    const sp = subPx * (sub.length > 7 ? 0.32 : 0.62);
    if ('letterSpacing' in g) g.letterSpacing = sp.toFixed(1) + 'px';
    g.shadowColor = night ? 'rgba(6,14,26,.55)' : 'rgba(255,255,255,.95)'; g.shadowBlur = subPx * 0.4;
    g.fillStyle = ink(night, 0.8);
    g.fillText(sub, w / 2 + (('letterSpacing' in g) ? sp / 2 : 0), y);
    g.shadowBlur = 0; g.fillText(sub, w / 2 + (('letterSpacing' in g) ? sp / 2 : 0), y);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
  }
  let pts = [];
  const split = cy + px * 1.05 + px * 0.2 + subPx * 0.62;
  try {
    const id = g.getImageData(0, 0, c.width, c.height), A = id.data, s = Math.max(2, Math.round(dpr * Math.max(2, px / 30)));
    const R = rnd(7 + Math.round(px));
    for (let y = 0; y < c.height; y += s) for (let x = 0; x < c.width; x += s) if (A[(y * c.width + x) * 4 + 3] > 120) pts.push([x / dpr, y / dpr, R(), R(), R()]);
    if (pts.length > POWDER.grains) { const k = pts.length / POWDER.grains; pts = Array.from({ length: POWDER.grains }, (_, i) => pts[Math.floor(i * k)]); }
  } catch { pts = []; }
  const tr = { x0: m + want * 0.06, x1: m + want * 0.94, y: cy + px * 1.05, a: px * 0.2, gap: px * 0.15, lw: Math.max(1, px * 0.034) };
  return { c, w, h, px, pts, tr, cy, sub, subPx, split };
}

function trackPts(tr, k, side) {
  const out = [], n = 60, end = Math.max(0, Math.min(1, k));
  for (let i = 0; i <= n * end; i++) {
    const f = i / n, x = tr.x0 + (tr.x1 - tr.x0) * f;
    const y = tr.y + tr.a * Math.sin(f * Math.PI * 2 + Math.PI * 0.08);
    const dy = tr.a * Math.PI * 2 / (tr.x1 - tr.x0) * Math.cos(f * Math.PI * 2 + Math.PI * 0.08), len = Math.hypot(1, dy);
    out.push([x - side * tr.gap * (-dy / len) / 2, y + side * tr.gap * (1 / len) / 2]);
  }
  return out;
}

function summitArt(W, H, dpr, night, rising = false) {
  const layers = [], R = rnd(4242);
  let g;
  const extend = () => { const L = layers[layers.length - 1]; if (!L) return; const x = L.c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(L.c, 0, H * dpr - 1, L.c.width, 1, 0, H * dpr, L.c.width, H * dpr); };
  const layer = k => { extend(); const c = canvas(W * dpr, H * 2 * dpr); g = c.getContext('2d'); g.scale(dpr, dpr); layers.push({ c, k }); };
  layer(0.25);
  const sky = g.createLinearGradient(0, 0, 0, H * 0.62);
  if (night) { sky.addColorStop(0, '#0b1828'); sky.addColorStop(1, '#22374f'); } else { sky.addColorStop(0, '#c9dbea'); sky.addColorStop(1, '#f2f6f9'); }
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  if (night) {
    for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(230,238,248,${(0.25 + R() * 0.6).toFixed(2)})`; const s = R() < 0.1 ? 1.6 : 0.9; g.fillRect(R() * W, R() * H * 0.5, s, s); }
    if (!rising) { g.fillStyle = 'rgba(240,244,250,.92)'; g.beginPath(); g.arc(W * 0.82, H * 0.29, Math.max(8, W * 0.03), 0, Math.PI * 2); g.fill(); }
  } else if (!rising) {
    const sun = g.createRadialGradient(W * 0.12, H * 0.08, 0, W * 0.12, H * 0.08, W * 0.7);
    sun.addColorStop(0, 'rgba(255,250,238,.85)'); sun.addColorStop(1, 'rgba(255,250,238,0)');
    g.fillStyle = sun; g.fillRect(0, 0, W, H);
  }
  const ridge = (base, amp, seed, peaks) => {
    const r = rnd(seed), pts = [];
    for (let i = 0; i <= 48; i++) {
      const x = i / 48 * W;
      let y = base;
      for (const [px, py, sp] of peaks) y -= py * Math.max(0, 1 - Math.abs(x - px * W) / (sp * W));
      y += (r() - 0.5) * amp;
      pts.push([x, y]);
    }
    return pts;
  };
  const fill = (pts, color, bottom = H) => { g.beginPath(); g.moveTo(0, bottom); for (const [x, y] of pts) g.lineTo(x, y); g.lineTo(W, bottom); g.closePath(); g.fillStyle = color; g.fill(); };
  layer(0.45);
  fill(ridge(H * 0.47, H * 0.02, 11, [[0.15, H * 0.06, 0.2], [0.42, H * 0.04, 0.18], [0.85, H * 0.08, 0.22]]), night ? '#203249' : '#c3d1de');
  layer(0.7);
  const peakX = W * 0.6, peakY = H * 0.34, baseY = H * 0.66;
  const left = [], right = [];
  for (let i = 0; i <= 14; i++) { const f = i / 14; left.push([peakX - f * W * 0.95, peakY + (baseY - peakY) * (f ** 0.85) + (R() - 0.5) * H * 0.012 * (1 - f * 0.4)]); }
  for (let i = 0; i <= 14; i++) { const f = i / 14; right.push([peakX + f * W * 0.75, peakY + (baseY - H * 0.04 - peakY) * (f ** 0.8) + (R() - 0.5) * H * 0.012]); }
  g.beginPath(); g.moveTo(left[14][0], H); for (let i = 14; i >= 0; i--) g.lineTo(...left[i]); for (const p of right) g.lineTo(...p); g.lineTo(W + 10, H); g.closePath();
  g.fillStyle = night ? '#5b7090' : '#f4f7fa'; g.fill();
  g.beginPath(); g.moveTo(peakX, peakY);
  for (let i = 1; i <= 12; i++) { const f = i / 12; g.lineTo(peakX + W * 0.05 * Math.sin(f * 5) + f * W * 0.07, peakY + f * (baseY - peakY + H * 0.05)); }
  g.lineTo(W + 10, H); for (let i = 14; i >= 0; i--) g.lineTo(...right[i]); g.closePath();
  g.fillStyle = night ? '#33465e' : '#cbd7e2'; g.fill();
  g.strokeStyle = night ? 'rgba(10,18,30,.45)' : 'rgba(70,90,115,.32)'; g.lineWidth = 1.2; g.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const sx = peakX + (R() - 0.65) * W * 0.32, sy = peakY + H * 0.03 + R() * H * 0.16, len = H * (0.03 + R() * 0.05);
    if (sy < peakY + Math.abs(sx - peakX) * 0.6) continue;
    g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(sx + (R() - 0.5) * 8, sy + len / 2, sx + (R() - 0.5) * 12, sy + len); g.stroke();
  }
  const hill = (base, seed, color, woods) => {
    const pts = ridge(base, H * 0.01, seed, [[R(), H * 0.03, 0.4], [R(), H * 0.025, 0.3]]);
    fill(pts, color);
    if (!woods) return;
    g.fillStyle = night ? '#1b2a2c' : '#3d5551';
    for (let i = 0; i < 70; i++) {
      const x = R() * W, j = Math.min(47, Math.max(0, Math.round(x / W * 48))), y = pts[j][1] + 2 + R() * H * 0.03, s = 3 + R() * 5;
      if (x > W * 0.38 && x < W * 0.62) continue;
      g.beginPath(); g.moveTo(x, y - s * 2.2); g.lineTo(x - s * 0.7, y); g.lineTo(x + s * 0.7, y); g.closePath(); g.fill();
    }
  };
  layer(1); hill(H * 0.7, 21, night ? '#425673' : '#e9eff5', true);
  layer(1.25); hill(H * 0.8, 33, night ? '#4c6080' : '#f1f5f9', true);
  layer(1.5); hill(H * 0.9, 45, night ? '#566b8a' : '#f7f9fb', false);
  const flag = (x, y, s) => { g.fillStyle = night ? '#ff6a4d' : '#e0452c'; g.beginPath(); g.moveTo(x, y - s * 2); g.lineTo(x + s * 1.3, y - s * 1.55); g.lineTo(x, y - s * 1.1); g.closePath(); g.fill(); g.fillStyle = night ? '#c9d5e3' : '#3b4b60'; g.fillRect(x - 0.4, y - s * 2, 0.9, s * 2); };
  [[0.53, 0.705, 2.2], [0.47, 0.74, 2.6], [0.535, 0.78, 3], [0.465, 0.83, 3.5], [0.54, 0.885, 4.2]].forEach(([x, y, s]) => flag(x * W, y * H, s));
  extend();
  return layers;
}

const copy = e => ({ pointerId: e.pointerId, pointerType: e.pointerType, button: 0, clientX: e.clientX, clientY: e.clientY });

export class StartScreen {
  constructor(game, o = {}) {
    this.game = game; this.o = o;
    this.calm = !!game.calm;
    this.night = !!o.night;
    this.painted = START.look === 'painted' && !this.calm;
    if (this.painted) this.summit = new Summit(lightFor(game.S, o.name));
    this.launch = this.painted ? this.summit.L.veil : this.night ? '#0a1422' : '#e6ecf1';
    store.set('launch', mapped(this.launch));
    this.fresh = freshly();
    const short = !(this.fresh && this.fresh.full) && (START.often === 'short' || (START.often === 'day' && seenToday()));
    this.plan = planOf(this.calm, START.pace, this.painted ? 'painted' : 'flat', short);
    this.waits = new Waiting();
    if (this.painted && !short && o.courses && backOn('flags')) this.flags = new Flags(o.courses);
    const root = this.root = document.createElement('div');
    root.className = 'sl-opening' + (this.night ? ' night' : '') + (this.painted ? ' painted' : '');
    root.setAttribute('role', 'button');
    root.setAttribute('aria-label', `${appName()}. Touch to ski.`);
    this.c = document.createElement('canvas');
    this.c.className = 'sl-start-c';
    root.append(this.c);
    if ((START.extra === 'course' || START.extra === 'all') && o.name) {
      const n = document.createElement('div'); n.className = 'sl-start-name'; n.style.opacity = '0'; n.textContent = o.name; if (this.painted && o.mark) n.insertAdjacentHTML('afterbegin', o.mark); root.append(n); this.nameEl = n;
    }
    if (START.extra === 'links' || START.extra === 'all') {
      const b = this.coursesBtn = document.createElement('button');
      b.type = 'button'; b.className = 'sl-start-courses';
      b.innerHTML = COURSES_ICON + '<span>Courses</span>';
      for (const t of ['pointerdown', 'pointermove', 'pointerup', 'touchstart']) b.addEventListener(t, e => e.stopPropagation(), { passive: true });
      b.addEventListener('click', e => { e.stopPropagation(); if (this.outAt == null && game.pickRun) game.pickRun(); });
      game.wrap.append(b);
    }
    if (o.wren) { root.append(o.wren); this.wren = o.wren; }
    root.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
    root.addEventListener('pointermove', e => {
      e.stopPropagation();
      this.moved(e);
      const g = this.game;
      if ((g.drag && g.drag.id === e.pointerId || g.early && g.early.pointerId === e.pointerId) && !g.dead) g.move(e);
    }, { passive: true });
    const lift = e => {
      e.stopPropagation();
      this.lifted(e);
      const g = this.game;
      if (g.drag && g.drag.id === e.pointerId) g.drag = null;
      if (g.early && g.early.pointerId === e.pointerId) g.early = null;
    };
    root.addEventListener('pointerup', lift, { passive: true });
    root.addEventListener('pointercancel', lift, { passive: true });
    root.addEventListener('pointerdown', e => this.touch(e));
    game.wrap.append(root);
    game.wrap.classList.add('sl-starting');
    game.startLift = DRAWN_BACK;
    this.size();
    this.ready = false;
    const asked = performance.now(), fonts = typeof document !== 'undefined' && document.fonts;
    Promise.all(fonts ? [fonts.load('400 40px Jost'), this.plan.bold ? fonts.load('500 40px Jost') : null].map(p => p && p.catch(() => null)) : []).then(() => (this.summit ? this.summit.loading : null)).then(() => {
      if (this.summit && this.summit.failed) { this.summit = null; this.painted = false; this.root.classList.remove('painted'); this.plan = planOf(this.calm, START.pace); this.word = null; }
      this.ready = true;
    });
    this.asked = asked;
    this.loop = () => { if (this.dead) return; this.frame(performance.now() / 1000); requestAnimationFrame(this.loop); };
    requestAnimationFrame(this.loop);
  }

  size() {
    const r = this.root.getBoundingClientRect();
    this.W = Math.max(1, r.width); this.H = Math.max(1, r.height);
    this.dpr = Math.min(3, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1);
    this.c.width = Math.round(this.W * this.dpr); this.c.height = Math.round(this.H * this.dpr);
    this.c.style.width = this.W + 'px'; this.c.style.height = this.H + 'px';
    this.word = null; this.art = null;
  }

  moved(e) { if (this.press && this.press.pointerId === e.pointerId) this.press = copy(e); }
  lifted(e) { if (this.press && this.press.pointerId === e.pointerId) this.press = null; }

  touch(e) {
    e.stopPropagation();
    if (this.outAt != null) { if (!this.game.dead) this.game.down(e); return; }
    if (START.skip === 'wait' && (this.readyAt == null || this.tv < this.readyAt)) return;
    if (START.skip === 'name' && this.settleAt != null && this.tv < this.settleAt) { this.hurry = true; this.press = copy(e); return; }
    const r = this.root.getBoundingClientRect();
    this.leave(e.clientX - r.left, START.go === 'touch' ? e : null);
  }

  leave(x = this.W / 2, e = null) {
    if (this.outAt != null) return;
    this.outAt = performance.now() / 1000;
    this.outX = x;
    this.root.classList.add('out');
    if (this.coursesBtn) this.coursesBtn.classList.add('out');
    if (this.wren && this.wren.redraw) this.wren.redraw({ pose: 'goggles', mood: 'focus' });
    const g = this.game;
    if (e) { this.went = true; g.down(e); }
    else this.goAfter = 'count';
  }

  dur() {
    return this.calm ? 0.55 : POWDER.front * pw() + POWDER.life * pw() * 0.85;
  }

  frame(now) {
    if (slopeHidden() && this.outAt == null && this.tv > 0) { this.tPrev = now; return; }
    const g0 = this.c.getContext('2d'), W = this.W, H = this.H, dpr = this.dpr, night = this.night;
    const r = this.root.getBoundingClientRect();
    if (Math.abs(r.width - W) > 1 || Math.abs(r.height - H) > 1) this.size();
    if (!this.ready && now * 1000 - this.asked < (this.summit ? 4000 : 1000)) { this.veilIn(g0, 1); return; }
    const first = this.t0 == null || this.tv === 0;
    if (this.t0 == null) { document.documentElement.classList.toggle('sl-short', !!this.plan.short); document.documentElement.classList.add('sl-lit'); this.t0 = now; this.tv = this.plan.from || 0; this.tPrev = now; if (this.fresh && this.fresh.clear) this.fresh.clear(); }
    this.tv += Math.min(0.1, Math.max(0, now - this.tPrev)) * (this.hurry ? 6 : 1); this.tPrev = now;
    if (this.summit && !this.summit.ready && first) { this.summit = null; this.painted = false; this.root.classList.remove('painted'); this.plan = planOf(this.calm, START.pace); }
    const t = this.tv, P = this.plan;
    const arrive = P.bold ? 'land' : 'still';
    const inFor = arrive === 'land' ? 1.4 : 0.6;
    const tn = t - P.nameAt;
    this.settleAt = P.nameAt + inFor;
    this.readyAt = Math.max(P.len, P.nameAt + (arrive === 'land' ? OPEN.land + 0.25 : inFor * 0.6));
    if (this.hurry && t >= this.settleAt) this.hurry = false;
    if (P.painted && !P.short && !this.told && t >= P.nameAt) { this.told = true; store.set('opened', today()); if (this.flags) this.flags.saw(); }
    if (P.painted) {
      this.idle = 3 + t;
      const w = this.outAt == null ? this.waits.at(t, this.settleAt) : null, to = guideLook(t, P.f, this.W, this.H, this.W / 2, this.H * (0.25 + this.low()));
      const want = to == null || this.outAt != null ? 0 : Math.max(-1.35, Math.min(1.35, to));
      this.follow = (this.follow || 0) + (want - (this.follow || 0)) * (1 - Math.exp(-Math.max(0, t - (this.tWas ?? t)) / 0.11)); this.tWas = t;
      this.wait = w || (Math.abs(this.follow) > 0.004 ? { look: this.follow, turn: this.follow * 0.16 } : null);
    }
    if (this.press && this.outAt == null && t >= this.settleAt) {
      const p = this.press; this.press = null;
      const r = this.root.getBoundingClientRect();
      this.leave(p.clientX - r.left, START.go === 'touch' ? p : null);
    }
    if (!this.buttons && (START.extra === 'links' || START.extra === 'all') && t >= this.settleAt + BUTTONS.after) {
      this.buttons = true;
      this.game.wrap.classList.add('sl-start-ui');
    }
    if (START.go === 'auto' && this.outAt == null && tn > inFor + 2.6) this.leave();
    const out = this.outAt != null ? now - this.outAt : -1, D = this.dur();
    const L = this.calm ? 'fade' : 'powder';
    if (out >= D) { this.done(); return; }
    if (out > 1 && this.game.wrap.classList.contains('sl-starting')) this.game.wrap.classList.remove('sl-starting', 'sl-start-coach');
    if (out > 1.25 && this.goAfter === 'count' && menusOn()) { this.goAfter = null; const G = this.game; if (G.loop && G.loop.held && G.S && !G.S.started && !G.counting) G.countIn(); }
    const part = q => (q ? span(q, t) : 1);
    const swK = part(P.swoop), sunK = part(P.sun), swpK = part(P.sweep);
    const cut = out < 0 ? 1 : 1 - ease(out / 0.35);
    this.game.startLift = this.low() * (out < 0 ? 1 : 1 - ease(out / Math.min(1, D)));
    if (this.game.loop && this.game.loop.held && !this.game.counting) this.game.draw(0);
    const foc = !this.calm, zm = !this.calm;
    const cs = this.game.canvas.style, kOut = out < 0 ? 0 : ease(out / Math.min(0.9, D));
    const dive = P.swoop ? 1 - ease(swK) : 0;
    if (foc || dive > 0) {
      const settle = foc ? (P.painted ? FOCUS.blur * 0.7 : P.swoop ? FOCUS.blur : FOCUS.blur * ease(Math.max(0, tn) / inFor)) : 0;
      const b = out < 0 ? settle + (4 - settle) * dive : (settle + (4 - settle) * dive) * (1 - kOut);
      cs.filter = b > 0.05 ? `blur(${b.toFixed(2)}px)` : '';
      if (foc) this.c.style.filter = out >= 0 ? `blur(${(FOCUS.soft * (L === 'powder' ? 0.2 : 1) * kOut).toFixed(2)}px)` : '';
    }
    if (zm || dive > 0) {
      const z = 1 + ((zm ? ZOOMS.slope : 0) + OPEN.zoom * dive) * (1 - kOut);
      cs.transformOrigin = `50% ${((0.25 + this.low()) * 100).toFixed(0)}%`;
      cs.transform = z > 1.0005 ? `scale(${z.toFixed(4)})` : '';
    }
    const grow = zm && out >= 0 ? ZOOMS.name * ease(out / D) : 0;
    if (!this.thumb && out < 0 && tn > inFor + COACH.rest) {
      this.thumb = document.createElement('div'); this.thumb.className = 'sl-start-thumb'; this.thumb.append(coachThumb());
      this.thumb.style.top = ((this.low() - DRAWN_BACK) * H).toFixed(1) + 'px';
      this.root.append(this.thumb); if (this.o.rest) this.o.rest();
    }
    const rush = P.swoop && out < 0 ? Math.sin(Math.PI * swK) : 0;
    if (this.o.wind) this.o.wind((ease(Math.min(1, t / 1.5)) + 2.2 * rush) * (out < 0 ? 1 : 1 - kOut), START_WIND.lp + 1100 * rush);
    const g = g0;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.c.width, this.c.height);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const fade = out >= 0 && L === 'fade' ? 1 - ease(out / D) : 1;
    g.save();
    g.globalAlpha = fade;
    if (P.painted) this.dusking(g, swpK, tn, W, H, cut);
    else if (P.sweep && swpK < 1 && cut > 0.01) this.ridgeShade(g, swpK, W, H, night, cut);
    const veilIn = P.len ? ease((tn + 0.6) / 0.9) : 1;
    const veil = (out < 0 ? 1 : L === 'powder' ? 1 - ease(out / 0.8) : 1) * veilIn;
    const top = g.createLinearGradient(0, 0, 0, H * 0.42);
    top.addColorStop(0, night ? `rgba(10,20,34,${0.86 * veil})` : `rgba(246,249,252,${0.94 * veil})`);
    top.addColorStop(0.55, night ? `rgba(10,20,34,${0.5 * veil})` : `rgba(246,249,252,${0.6 * veil})`);
    top.addColorStop(1, night ? 'rgba(10,20,34,0)' : 'rgba(246,249,252,0)');
    g.fillStyle = night ? `rgba(10,20,34,${0.14 * veil})` : `rgba(246,249,252,${0.16 * veil})`; g.fillRect(0, 0, W, H);
    g.fillStyle = top; g.fillRect(0, 0, W, H * 0.42);
    if (P.painted) {
      this.sharpHer(g, ease((tn - 0.1) / 0.9) * (out < 0 ? 1 : 1 - kOut), W, H);
      const c0 = t - P.cloud[0], cl = P.cloud[1] - P.cloud[0], M = this.summit;
      if (cut > 0.01 && !Summit.hidden(c0, cl)) { M.draw(g, W, H, dpr, t, easeDive(swK), span(P.light, t), cut); if (this.flags) this.flags.draw(g, M, W, H, t, easeDive(swK), span(P.light, t), cut); }
      if (cut > 0.01) M.clouds(g, W, H, c0, cl, cut, 'back');
      if (cut > 0.01 && t < guideGone(P.f) + 1) {
        const light = { day: 0.72 + 0.28 * span(P.light, t), dusk: 0.86 - 0.36 * span(P.light, t), moon: 0.45, stars: 0.35 }[M.kind];
        drawGuide(g, W, H, t, P.f, { a: cut, light, snow: ease(span([P.cloud[0] + cl * 0.62, P.cloud[1]], t)), rise: s => easeDive(span(P.swoop, s * P.f)) * H * 0.5 });
      }
      if (cut > 0.01) M.clouds(g, W, H, c0, cl, cut, 'front');
    } else if ((P.swoop || P.sun) && swK < 1 && cut > 0.01) this.mountain(g, swK, sunK, W, H, night, cut);
    else this.mtn = null;
    const Wd = this.theWord(), up = upOf(Wd), X = W / 2 - Wd.w / 2, Y = H * AT - Wd.cy - up;
    const arriveK = Math.min(1, tn / (arrive === 'land' ? OPEN.land : inFor));
    if (tn >= 0) {
      g.save();
      const drop = arrive === 'land' ? (P.painted ? 0.13 : OPEN.drop) * (1 - easeOut(arriveK)) : 0, sc = (1 + grow) * (1 + drop);
      if (sc !== 1) { const cx = W / 2, cy = H * AT; g.translate(cx, cy - drop * Wd.px * 0.5); g.scale(sc, sc); g.translate(-cx, -cy); }
      this.drawWord(g, Wd, X, Y, arrive, tn, inFor, arriveK, out, L, night);
      g.restore();
    }
    g.restore();
    const since = t - (P.from || 0), fadeIn = P.short ? 0.6 : FADE_IN;
    if (since < fadeIn) this.veilIn(g, 1 - ease(since / fadeIn));
    if (this.nameEl) this.nameEl.style.cssText = `top:${this.nameAt().toFixed(1)}px;opacity:${(ease((tn - inFor * 0.7) / 0.6) * fade * (out >= 0 && L === 'powder' ? 1 - ease(out / 0.5) : 1)).toFixed(3)}`;
  }

  theWord() { return this.word || (this.word = wordOf(this.W, this.dpr, this.night, this.plan.bold, this.plan.painted)); }
  nameAt() { const Wd = this.theWord(), P = this.plan; return this.H * AT + Wd.px * (P.painted ? 1.75 : 1.9) + (Wd.sub ? Wd.subPx * (P.painted ? 2.35 : 1.9) : 0) - upOf(Wd); }
  low() { return this.o.behind ? Math.max(DRAWN_BACK, (this.nameAt() + NAME_CLEAR + this.o.behind * this.W / 100) / this.H - 0.25) : DRAWN_BACK; }

  drawWord(g, Wd, X, Y, arrive, t, inFor, k, out, L, night) {
    const blow = out >= 0 && L === 'powder';
    const scratch = this.scratch || (this.scratch = canvas(1, 1));
    if (scratch.width !== Wd.c.width || scratch.height !== Wd.c.height) { scratch.width = Wd.c.width; scratch.height = Wd.c.height; }
    const s = scratch.getContext('2d'), dpr = this.dpr;
    s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'source-over'; s.globalAlpha = 1;
    s.clearRect(0, 0, scratch.width, scratch.height);
    s.drawImage(Wd.c, 0, 0);
    const alpha = ease(k), down = t - OPEN.land * 0.7;
    if (this.painted && arrive === 'land' && down > 0 && down < 1.7 && !blow) this.landPuff(g, Wd, X, Y, down / 1.7);
    const cx = blow ? this.outX - X : 0, reach = Wd.w * 0.75, rad = blow ? out / (POWDER.front * pw()) * reach : 0;
    if (blow) {
      s.globalCompositeOperation = 'destination-out';
      const R0 = Math.max(0, rad - Wd.w * 0.14) * dpr, R1 = Math.max(1, rad * dpr);
      const gr = s.createRadialGradient(cx * dpr, Wd.cy * dpr, R0, cx * dpr, Wd.cy * dpr, R1 + 0.01);
      gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      s.fillStyle = gr; s.fillRect(0, 0, scratch.width, scratch.height);
    }
    g.save();
    g.globalAlpha *= alpha;
    if (this.painted && Wd.sub) {
      const q = Math.round(Wd.split * dpr), y = q / dpr, on = blow ? 1 : ease((t - OPEN.land * 0.8 - (inFor - OPEN.land * 0.8) * 0.3) / 0.7);
      g.drawImage(scratch, 0, 0, scratch.width, q, X, Y, Wd.w * scratch.width / (Wd.w * dpr), y);
      g.globalAlpha *= on;
      g.drawImage(scratch, 0, q, scratch.width, scratch.height - q, X, Y + y, scratch.width / dpr, (scratch.height - q) / dpr);
    } else g.drawImage(scratch, X, Y, Wd.w, Wd.h);
    g.restore();
    if (Wd.tr) {
      const tk = arrive === 'land' ? ease((t - OPEN.land * 0.8) / (inFor - OPEN.land * 0.8)) : 1;
      const ta = (arrive === 'land' ? 1 : ease(k)) * (blow ? Math.max(0, 1 - out / (POWDER.front * pw() * 0.9)) : 1);
      if (ta > 0.01) {
        g.save();
        g.translate(X, Y);
        g.globalAlpha *= ta;
        g.lineWidth = Wd.tr.lw; g.lineCap = 'round'; g.lineJoin = 'round';
        const gr = g.createLinearGradient(Wd.tr.x0, 0, Wd.tr.x1, 0);
        gr.addColorStop(0, ink(night, 0)); gr.addColorStop(0.14, ink(night, 0.42)); gr.addColorStop(0.86, ink(night, 0.42)); gr.addColorStop(1, ink(night, 0));
        g.strokeStyle = gr;
        for (const side of [-1, 1]) { const p = trackPts(Wd.tr, tk, side); if (p.length < 2) continue; g.beginPath(); g.moveTo(...p[0]); for (const q of p.slice(1)) g.lineTo(...q); g.stroke(); }
        if (arrive === 'land' && tk > 0 && tk < 1) {
          const p = trackPts(Wd.tr, tk, 0).pop(), R = rnd(Math.floor(t * 30) + 1);
          if (p) for (let i = 0; i < 10; i++) { g.fillStyle = night ? 'rgba(220,232,248,.7)' : 'rgba(255,255,255,.95)'; const a = R() * Math.PI * 2, d = R() * Wd.px * 0.25; g.fillRect(p[0] + Math.cos(a) * d - d * 0.5, p[1] - Math.abs(Math.sin(a)) * d, 1.4, 1.4); }
        }
        g.restore();
      }
    }
    const pa = t - OPEN.land * 0.8;
    if (!this.painted && arrive === 'land' && pa > 0 && pa < 1.2 && !blow) {
      const base = Wd.cy + Wd.px * 0.36, f = pa / 1.2;
      for (let i = 0; i < Wd.pts.length; i += 3) {
        const [x0, , a, b, c] = Wd.pts[i], dir = Math.sign(x0 - Wd.w / 2) || 1;
        const gx = x0 + dir * (8 + a * 34) * easeOut(f) + (x0 - Wd.w / 2) * 0.08 * f, gy = base - (3 + b * 13) * Math.sin(Math.min(1, f * 1.3) * Math.PI * 0.85);
        const al = (1 - f) ** 1.5 * 0.7, sz = 0.8 + c * 1.5;
        g.fillStyle = night ? `rgba(215,228,246,${al.toFixed(3)})` : `rgba(60,80,106,${(al * 0.55).toFixed(3)})`;
        g.fillRect(X + gx, Y + gy, sz, sz);
      }
    }
    if (!blow || !Wd.pts.length) return;
    const L0 = POWDER.life * pw(), grain = night ? [215, 228, 246] : this.painted ? [96, 122, 160] : [60, 80, 106];
    if (this.painted) for (let i = 0; i < 16; i++) {
      const q = (i * 0.618) % 1, x0 = Wd.w * (0.1 + 0.8 * i / 15), st = Math.abs(x0 - cx) / reach * POWDER.front * pw(), f = (out - st) / (L0 * (0.6 + 0.4 * q));
      if (f > 0 && f < 1) this.summit.puff(g, X + x0 + (Math.sign(x0 - cx) || 1) * (20 + 50 * q) * easeOut(f) + 26 * f, Y + Wd.cy + Wd.px * (q - 0.5) * 0.9 + (q * 74 - 58) * easeOut(f), Wd.px * (0.9 + q * 0.7 + 2 * easeOut(f)), 0.5 * Math.sin(Math.PI * f ** 0.5) * (1 - 0.3 * f), i);
    }
    for (const [x0, y0, a, b, c] of Wd.pts) {
      const start = Math.hypot(x0 - cx, (y0 - Wd.cy) * 0.6) / reach * POWDER.front * pw(), age = out - start;
      if (age <= 0 || age > L0) continue;
      const f = age / L0, dir = Math.sign(x0 - cx) || 1;
      const curl = Math.sin(age * (2.2 + a * 2) + b * 6.3) * POWDER.curl * Math.min(1, age);
      const gx = x0 + (dir * (5 + a * 13) + (12 + b * 18)) * age + 16 * age * age + curl, gy = y0 + (-10 - c * 16) * age - 4 * age * age + curl * 0.5;
      const sz = (1.1 + c * 1.9) * (1 - f * 0.45), al = (1 - f) ** 1.4 * Math.min(1, age * 4) * (grain[0] < 100 ? 0.55 : 1);
      if ((a * 7 | 0) === 0) {
        const r = 4 + f * 14 + c * 5, hz = g.createRadialGradient(X + gx, Y + gy, 0, X + gx, Y + gy, r);
        hz.addColorStop(0, `rgba(${grain[0]},${grain[1]},${grain[2]},${(al * (grain[0] < 100 ? 0.1 : 0.22)).toFixed(3)})`); hz.addColorStop(1, `rgba(${grain[0]},${grain[1]},${grain[2]},0)`);
        g.fillStyle = hz; g.fillRect(X + gx - r, Y + gy - r, r * 2, r * 2);
      }
      if (grain[0] === 255) { g.fillStyle = `rgba(120,145,180,${(0.35 * al).toFixed(3)})`; g.fillRect(X + gx + 0.4, Y + gy + 0.5, sz, sz); }
      g.fillStyle = `rgba(${grain[0]},${grain[1]},${grain[2]},${al.toFixed(3)})`;
      g.fillRect(X + gx, Y + gy, sz, sz);
    }
  }

  veilIn(g, a) {
    if (a <= 0.003) return;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    g.globalAlpha = a; g.fillStyle = this.launch;
    g.fillRect(0, 0, this.c.width, this.c.height); g.restore();
  }

  landPuff(g, Wd, X, Y, f) {
    const base = Y + Wd.cy + Wd.px * 0.52, a = (this.night ? 0.2 : 0.5) * Math.min(1, f * 7) * (1 - f) ** 1.6, R = rnd(91), n = 26;
    for (let i = 0; i < n; i++) {
      const s = i / (n - 1) * 2 - 1, b = R(), x = X + Wd.w / 2 + s * Wd.w * 0.41 * (1 + 0.22 * easeOut(f)) + (b - 0.5) * 10;
      this.summit.puff(g, x, base - (1 + 9 * b) * Math.sin(Math.PI * Math.min(1, f * 1.1)) + (R() - 0.5) * 4, Wd.px * (1 + 0.7 * b + 1.6 * easeOut(f)), a * (0.55 + 0.45 * b) * (1 - 0.55 * s * s), i);
    }
  }

  dusking(g, k, tn, W, H, cut) {
    const kind = this.summit.kind;
    if (kind === 'day' || kind === 'moon') {
      if (k >= 1 || cut < 0.01) return;
      if (!this.shade) this.shade = kind === 'day' ? shadePic([44, 62, 104], [255, 214, 160]) : shadePic([6, 12, 26], [150, 178, 232]);
      const h = H * 2.3, y = -H * 0.86 + ease(k) * H * 1.72;
      g.save(); g.globalAlpha = (kind === 'day' ? 0.4 : 0.5) * cut; g.drawImage(this.shade, 0, y, W, h);
      if (y + h < H) { g.fillStyle = kind === 'day' ? 'rgb(44,62,104)' : 'rgb(6,12,26)'; g.fillRect(0, y + h, W, H - y - h); }
      g.restore();
    } else {
      const a = 0.8 * (1 - ease((tn - 0.35) / 0.55)) * cut;
      if (a > 0.004) { g.fillStyle = kind === 'dusk' ? `rgba(22,24,48,${a.toFixed(3)})` : `rgba(5,12,24,${a.toFixed(3)})`; g.fillRect(0, 0, W, H); }
    }
  }

  sharpHer(g, k, W, H) {
    const src = this.game.canvas;
    if (k < 0.01 || !src || !src.width) return;
    const back = (this.o.behind || 0) * W / 200, x = W / 2, y = H * (0.25 + this.low()) - back, r = Math.min(W, H) * 0.19 + back * 0.8, d = this.dpr, n = Math.ceil(r * 2 * d);
    const c = this.lens || (this.lens = canvas(n, n)); if (c.width !== n) c.width = c.height = n;
    const q = c.getContext('2d'), at = src.getBoundingClientRect(), me = this.c.getBoundingClientRect(), sx = src.width / at.width, sy = src.height / at.height;
    q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, n, n);
    q.drawImage(src, (me.left + x - r - at.left) * sx, (me.top + y - r - at.top) * sy, 2 * r * sx, 2 * r * sy, 0, 0, n, n);
    if (!this.lensMask) { const m = q.createRadialGradient(n / 2, n / 2, n * 0.2, n / 2, n / 2, n * 0.5); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)'); this.lensMask = m; }
    q.globalCompositeOperation = 'destination-in'; q.fillStyle = this.lensMask; q.fillRect(0, 0, n, n);
    g.save(); g.globalAlpha = k; g.drawImage(c, x - r, y - r, r * 2, r * 2); g.restore();
  }

  mountain(g, swK, sunK, W, H, night, cut) {
    const P = this.plan, rising = !!P.sun;
    const md = Math.min(this.dpr, 1.5);
    if (!this.mtn) this.mtn = summitArt(W, H, md, night, rising);
    const lift = ease(swK) * H * 1.1, endFade = (1 - ease((swK - 0.55) / 0.45)) * cut;
    const sc = 1 + 0.16 * ease(swK);
    const sx = W * 0.43, sy = H * (0.475 - 0.12 * easeOut(sunK)), sr = Math.max(9, W * 0.045);
    g.save();
    g.translate(W / 2, H * 0.62); g.scale(sc, sc); g.translate(-W / 2, -H * 0.62);
    this.mtn.forEach(({ c, k }, i) => {
      const a = 1 - ease(lift / H * k * 0.95);
      if (a * endFade > 0.01) { g.globalAlpha = a * endFade; g.drawImage(c, 0, -lift * k, W, c.height / md); }
      if (i === 1 && rising && endFade > 0.01) {
        const y = sy - lift * 0.55;
        g.globalAlpha = endFade * ease(sunK * 3);
        const halo = g.createRadialGradient(sx, y, sr * 0.6, sx, y, sr * 4);
        halo.addColorStop(0, night ? 'rgba(225,235,250,.45)' : 'rgba(255,236,200,.6)'); halo.addColorStop(1, night ? 'rgba(225,235,250,0)' : 'rgba(255,232,190,0)');
        g.fillStyle = halo; g.fillRect(sx - sr * 5, y - sr * 5, sr * 10, sr * 10);
        g.fillStyle = night ? 'rgba(244,247,252,.96)' : 'rgba(255,247,228,1)';
        g.beginPath(); g.arc(sx, y, sr, 0, Math.PI * 2); g.fill();
      }
    });
    if (rising) {
      const y = sy - lift * 0.55, r0 = easeIn(sunK) * W * 1.7 + sr * 1.5;
      const wash = g.createRadialGradient(sx, y, r0, sx, y, r0 + W * 0.55);
      const col = night ? '4,10,22' : '30,46,72', a = OPEN.shade * 1.25 * (1 - ease(sunK)) * endFade;
      wash.addColorStop(0, `rgba(${col},0)`); wash.addColorStop(1, `rgba(${col},${a.toFixed(3)})`);
      g.globalAlpha = 1; g.fillStyle = wash; g.fillRect(-W, -H, W * 3, H * 3);
      const bloom = Math.sin(Math.PI * Math.min(1, sunK * 1.1)) * 0.3 * endFade;
      if (bloom > 0.01) {
        const bl = g.createRadialGradient(sx, y, sr, sx, y, W * 0.65), bc = night ? '205,220,250' : '255,210,150';
        bl.addColorStop(0, `rgba(${bc},${bloom.toFixed(3)})`); bl.addColorStop(1, `rgba(${bc},0)`);
        g.fillStyle = bl; g.fillRect(-W, -H, W * 3, H * 3);
      }
    }
    g.restore();
    if (P.swoop) {
      const R = rnd(616);
      for (let i = 0; i < 14; i++) {
        const cy = H * (1.85 + (i / 14) * 1.05 + R() * 0.08) - lift * 2.6, cx = W * (R() * 1.2 - 0.1), rx = W * (0.5 + R() * 0.45), ry = H * (0.09 + R() * 0.08);
        if (cy < -ry * 2 || cy > H + ry * 2) continue;
        const a = (night ? 0.6 : 0.9) * cut;
        g.save(); g.translate(cx, cy); g.scale(1, ry / rx);
        const cl = g.createRadialGradient(0, 0, 0, 0, 0, rx);
        const cc = night ? '150,170,200' : '255,255,255';
        cl.addColorStop(0, `rgba(${cc},${a.toFixed(3)})`); cl.addColorStop(0.6, `rgba(${cc},${(a * 0.55).toFixed(3)})`); cl.addColorStop(1, `rgba(${cc},0)`);
        g.fillStyle = cl; g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill(); g.restore();
      }
    }
    g.globalAlpha = 1;
  }

  ridgeShade(g, k, W, H, night, cut) {
    const yb = -H * 0.14 + ease(k) * H * 1.32, col = night ? '4,10,22' : '30,46,72';
    const edge = x => yb + H * 0.035 * Math.sin(x / W * 3.1 + 0.7) + H * 0.018 * Math.sin(x / W * 7.3 + 2);
    const a = OPEN.shade * cut;
    for (let j = 0; j < 6; j++) {
      g.beginPath(); g.moveTo(0, H + 2);
      for (let x = 0; x <= W; x += W / 24) g.lineTo(x, edge(x) + j * 7);
      g.lineTo(W, H + 2); g.closePath();
      g.fillStyle = `rgba(${col},${(a / 6).toFixed(3)})`; g.fill();
    }
    const band = H * 0.16, gl = g.createLinearGradient(0, yb - band, 0, yb + 10);
    const lc = night ? '190,210,255' : '255,222,170';
    gl.addColorStop(0, `rgba(${lc},0)`); gl.addColorStop(0.8, `rgba(${lc},${(0.3 * cut).toFixed(3)})`); gl.addColorStop(1, `rgba(${lc},0)`);
    g.fillStyle = gl; g.fillRect(0, yb - band, W, band + 10 + H * 0.06);
  }

  done() {
    if (this.dead) return;
    this.dead = true;
    const g = this.game;
    g.startLift = 0;
    g.wrap.classList.remove('sl-starting', 'sl-start-coach', 'sl-start-ui');
    unstyle(g);
    if (this.o.wind) this.o.wind(0);
    this.root.remove();
    if (this.coursesBtn) this.coursesBtn.remove();
    if (g.startScr === this) g.startScr = null;
    if (!g.dead && this.o.rest) this.o.rest();
    if (!g.dead && g.feelSync) g.feelSync();
    if (!g.dead) {
      if (this.goAfter === 'go' && g.loop && g.loop.held) g.go();
      else if (this.goAfter === 'count' && g.loop && g.loop.held && g.S && !g.S.started) g.countIn();
      else if (!g.counting) g.draw(0);
    }
    if (this.o.onGone) this.o.onGone();
  }

  remove() { this.dead = true; if (this.game) { this.game.startLift = 0; this.game.wrap.classList.remove('sl-starting', 'sl-start-coach', 'sl-start-ui'); unstyle(this.game); if (this.o.wind) this.o.wind(0); } this.root.remove(); if (this.coursesBtn) this.coursesBtn.remove(); }
}
