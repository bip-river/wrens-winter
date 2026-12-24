import { el } from '../core/util.js';
import { keep } from './slalompalette.js';
import { RIBBONS } from './slalomcollectart.js';
import { FIN } from './slalomfinish.js';
import { M_PER_UNIT, distOf, distText } from './slalommeasure.js';
import { OPEN_START } from './slalomhill.js';
import { drawRunMark } from './slalomclear.js';

export const OPENS = { look: 'real', flag: true, wait: true, goals: 'all', day: 'weekday', week: 'row', sound: true };
export function setOpens(o = {}) { for (const k of Object.keys(OPENS)) if (typeof o[k] === typeof OPENS[k]) OPENS[k] = o[k]; return OPENS; }
try {
  const h = typeof location !== 'undefined' ? decodeURIComponent('') : '', m = h.match(/[#&]opens=(\{[^}]*\})/);
  if (m) setOpens(JSON.parse(m[1]));
} catch {  }
export const opensOn = () => OPENS.look === 'real';
export const hillEnd = S => opensOn() && FIN.look === 'painted' && !!S && S.mode === 'open' && !S.free && !S.practice;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const out3 = k => 1 - (1 - clamp(k, 0, 1)) ** 3;
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const css = (c, a = 1) => `rgba(${c.map(v => Math.round(clamp(v, 0, 255))).join(',')},${a})`;
const [MID, LOW, HIGH] = RIBBONS.saffron.map(hex);


export const PLANT = { drop: 0.17, open: 0.62 };
export function drawFlag(g, u, x, y, t, { e = null, whip = 0, k = 1, dark = 0, a = 1 } = {}) { keep(flag, null, [g, u * k, x, y, t, e, whip, dark, a]); }
function flag(g, u, x, y, t, e, whip, dark, a) {
  const down = e == null ? 1 : ease(e / PLANT.drop), shown = e == null ? 1 : out3((e - PLANT.drop * 0.7) / PLANT.open);
  if (e != null && e < 0) return;
  const lift = (1 - down) * 5, tall = 8.2, shake = e == null ? 0 : 0.5 * Math.exp(-(e - PLANT.drop) * 7) * Math.sin((e - PLANT.drop) * 38) * (e > PLANT.drop ? 1 : 0);
  const at = (X, z) => [x + (X + shake * z / tall * 0.5) * u, y - (z + lift) * u], fall = (X, z) => [x + (X + (z + lift) * 0.55) * u, y + (0.2 + (z + lift) * 0.3) * u];
  g.save(); g.globalAlpha *= a * (e == null ? 1 : ease(e / 0.08)); g.lineCap = g.lineJoin = 'round';
  const N = 16, long = 6, top = tall - 0.25, C = [];
  for (let i = 0; i <= N; i++) {
    const f = i / N, amp = (0.34 + 0.5 * whip) * f ** 0.8, ph = f * 6.4 - t * (5.6 + 4 * whip);
    const X = f * long * shown * (1 - 0.05 * Math.sin(ph) * f), z = top - 0.95 - (1 - shown) * f * 3.4 - 0.25 * f + amp * 0.62 * Math.sin(ph), h = 1.16 * (1 - 0.86 * f);
    C.push({ X, z, h, c: Math.cos(ph) });
  }
  g.strokeStyle = g.fillStyle = `rgba(52,76,116,${(0.17 * (1 - 0.6 * dark)).toFixed(3)})`; g.lineWidth = 0.34 * u;
  g.beginPath(); g.moveTo(...fall(0, 0)); g.lineTo(...fall(0, tall)); g.stroke();
  g.beginPath(); C.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...fall(p.X, p.z + p.h))); for (let i = N; i >= 0; i--) g.lineTo(...fall(C[i].X, C[i].z - C[i].h)); g.closePath(); g.fill();
  const line = (w, c, dx = 0) => { g.strokeStyle = c; g.lineWidth = w * u; g.beginPath(); g.moveTo(at(dx, 0)[0], at(0, 0)[1]); g.lineTo(at(dx, tall)[0], at(0, tall)[1]); g.stroke(); };
  line(0.4, '#26303f'); line(0.13, 'rgba(255,255,255,.55)', -0.08);
  g.fillStyle = css(MID); g.beginPath(); g.arc(...at(0, tall + 0.1), 0.34 * u, 0, 7); g.fill();
  if (shown > 0.02) {
    for (let i = 0; i < N; i++) {
      const p = C[i], q = C[i + 1], c = (p.c + q.c) / 2, shine = Math.max(0, Math.cos(Math.acos(clamp(c, -1, 1)) - 0.5)) ** 12 * 0.6;
      const col = css(mix(c >= 0 ? mix(LOW, MID, 0.4 + 0.6 * c) : mix(LOW.map(v => v * 0.86), LOW, 1 + c), [255, 240, 200], shine));
      g.fillStyle = g.strokeStyle = col; g.lineWidth = 0.6;
      const A = at(p.X, p.z + p.h), B = at(q.X, q.z + q.h), D = at(q.X, q.z - q.h), E = at(p.X, p.z - p.h);
      g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.lineTo(...D); g.lineTo(...E); g.closePath(); g.fill(); g.stroke();
    }
    g.strokeStyle = css(HIGH, 0.9); g.lineWidth = Math.max(0.5, 0.12 * u);
    g.beginPath(); C.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...at(p.X, p.z + p.h * 0.84))); g.stroke();
  }
  g.fillStyle = 'rgba(255,255,255,.96)'; g.beginPath(); g.ellipse(x, y + 0.08 * u, 0.95 * u * down, 0.36 * u * down, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(120,150,190,.22)'; g.beginPath(); g.ellipse(x + 0.25 * u, y + 0.24 * u, 0.8 * u * down, 0.2 * u * down, 0, 0, 7); g.fill();
  if (e != null && e > PLANT.drop && e < PLANT.drop + 0.7) {
    const s = (e - PLANT.drop) / 0.7;
    for (let i = 0; i < 22; i++) {
      const r1 = ((i * 37) % 23) / 23, r2 = ((i * 17) % 19) / 19, an = Math.PI * (0.08 + 0.84 * r1), d = (1.2 + 2.6 * r2) * out3(s);
      g.fillStyle = `rgba(255,255,255,${(0.95 * (1 - s)).toFixed(3)})`;
      g.beginPath(); g.arc(x - Math.cos(an) * d * u, y - (Math.sin(an) * d * 0.9 - 2.6 * s * s) * u, (0.16 + 0.2 * r2) * u, 0, 7); g.fill();
    }
  }
  g.restore();
}

export function flagOf(S, best, from = S && (S.meas ? S.meas.y0 : S.y)) {
  if (!opensOn() || !OPENS.flag || !S || S.mode !== 'open' || S.free || best == null) return null;
  const y = from + (best - distOf({ mode: 'open', from: S.from, y: 0, meas: { y0: 0 } })) / M_PER_UNIT;
  return y > from + 30 && y > S.y ? { y, x: null, best, by: null } : null;
}
export function flagSpot(S, F) {
  const i = S.gates.findIndex(q => q.y >= F.y);
  if (i < 0) return false;
  const b = S.gates[i], a = S.gates[i - 1] || b, mid = q => (q.kind === 'single' ? q.pole + q.pass * 4 : q.x);
  const way = a === b ? mid(b) : mid(a) + (mid(b) - mid(a)) * clamp((F.y - a.y) / (b.y - a.y), 0, 1);
  let top = -Infinity, x = way;
  for (let c = 12; c <= 86; c += 2) {
    const off = Math.abs(c - way), near = Math.min(...(S.obs || []).filter(o => Math.abs(o.y - F.y) < 12).map(o => Math.hypot(o.x - c, (o.y - F.y) * 1.3) - (o.r || 2)), 14);
    const poles = Math.min(...S.gates.slice(Math.max(0, i - 2), i + 2).filter(q => Math.abs(q.y - F.y) < 15).flatMap(q => (q.kind === 'single' ? [q.pole] : [q.x - q.w / 2, q.x + q.w / 2])).map(p => Math.abs(p - c - 2)), 13);
    const s = -0.7 * Math.abs(off - 17) + 1.4 * Math.min(12, near) + 1.6 * poles - (off < 9 ? 30 : 0);
    if (s > top) { top = s; x = c; }
  }
  F.x = x;
  return true;
}


export function underName(g, o, x, y, L, a, night) {
  const px = Math.max(12, L * 0.47), ink = k => (night ? `rgba(238,244,252,${k})` : `rgba(22,38,58,${k})`);
  g.save();
  g.font = `600 ${px.toFixed(1)}px Jost, system-ui, sans-serif`; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  if ('letterSpacing' in g) g.letterSpacing = (px * 0.12).toFixed(1) + 'px';
  const parts = [];
  if (o.run != null) parts.push({ w: px * 1.7, draw: X => drawRunMark(g, o.run, X + px * 0.85, y - px * 0.36, px * 0.85, a, night) });
  if (o.chances) { const r = px * 0.3, d = r * 3.1; parts.push({ w: d * (o.chances - 1) + r * 2, draw: X => { g.fillStyle = ink(0.86 * a); for (let i = 0; i < o.chances; i++) { g.beginPath(); g.arc(X + r + d * i, y - px * 0.36, r, 0, 7); g.fill(); } } }); }
  if (o.flag) parts.push({ w: px * 0.95, tight: 1, draw: X => drawFlag(g, px / 7.2, X + px * 0.12, y + px * 0.06, o.t, { a, k: 1 }) });
  if (o.text) parts.push({ w: g.measureText(o.text).width, draw: X => {
    g.shadowColor = night ? `rgba(4,10,20,${0.7 * a})` : `rgba(255,255,255,${a})`; g.shadowBlur = px * 0.5;
    g.fillStyle = ink((night ? 0.88 : 0.82) * a); g.fillText(o.text, X, y); g.shadowBlur = 0;
  } });
  const gap = px * 0.95, all = parts.reduce((s, p, i) => s + p.w + (i ? (parts[i - 1].tight ? px * 0.3 : gap) : 0), 0);
  let X = x - all / 2;
  parts.forEach((p, i) => { if (i) X += parts[i - 1].tight ? px * 0.3 : gap; p.draw(X); X += p.w; });
  g.restore();
}


let turns = null;
export const hillTurns = () => turns || (turns = OPEN_START.at.map(([n], run) => ({ run, m: distOf({ mode: 'open', from: n, y: 0, meas: { y0: 0 } }) })));
export const nextTurn = far => hillTurns().find(q => q.m > far) || null;
const TURN_WORD = ['', 'blue', 'black', 'double black'];
export const turnWords = far => { const q = nextTurn(far); return q ? `The hill turns ${TURN_WORD[q.run]} in ${distText(q.m - far)}` : ''; };
export const hillSun = (far, was, best) => (best && was != null ? 1 : was == null ? 0.62 : 0.4 + 0.45 * clamp(far / Math.max(1, was), 0, 1));

export const hillLight = S => { const d = S.light === 'cycle' ? S.dark || 0 : S.light ? 1 : 0; return d < 0.25 ? 'day' : d < 0.8 ? 'dusk' : S.aurora && S.aurora.k > 0.3 ? 'stars' : 'moon'; };

export class HillLine {
  constructor({ far, was = null, best = false, kind = 'day', calm = false, at = 1 }) {
    Object.assign(this, { far, was, best, kind, calm, at0: at, off: false });
    const deep = Math.max(far, was || 0), next = nextTurn(deep);
    this.long = next ? Math.max(next.m * 1.1, deep * 1.06) : deep * 1.12;
    this.next = next;
    this.c = el('canvas', { class: 'fin-hill', role: 'img', 'aria-label': `You came ${distText(far)} down the hill` });
  }
  line(k) { return 0.21 + 0.17 * k + 0.4 * Math.abs(k) ** 1.6 * Math.sign(k) + 0.026 * Math.sin(k * 11.5 - 0.4) * clamp(k * 4, 0, 1); }
  start() {
    this.t0 = performance.now();
    const frame = () => {
      if (this.off || !this.c.isConnected) return;
      const t = (performance.now() - this.t0) / 1000;
      this.draw(this.calm ? 99 : t);
      if (!this.calm && t < 40) requestAnimationFrame(frame);
    };
    frame();
  }
  stop() { this.off = true; }
  draw(t) {
    const W = this.c.clientWidth, H = this.c.clientHeight, q = Math.min(window.devicePixelRatio || 1, 3);
    if (!W || !H) return;
    if (this.c.width !== Math.round(W * q) || this.c.height !== Math.round(H * q)) { this.c.width = Math.round(W * q); this.c.height = Math.round(H * q); }
    const g = this.c.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H);
    keep(this.paint, this, [g, W, H, t]);
  }
  get done() { return this.at0 + 0.35 + 0.95 * Math.sqrt(clamp(this.far / this.long, 0.05, 1)); }
  paint(g, W, H, t) {
    const night = this.kind !== 'day', X = k => 14 + (W - 28) * k, Y = k => H * this.line(k), at = m => clamp(m / this.long, 0, 1);
    const path = (a, b) => { const n = 60; for (let i = 0; i <= n; i++) { const k = a + (b - a) * i / n; g[i ? 'lineTo' : 'moveTo'](X(k), Y(k)); } };
    const S = this.sheet || (this.sheet = document.createElement('canvas')); if (S.width !== g.canvas.width || S.height !== g.canvas.height || !this.drawn) {
      S.width = g.canvas.width; S.height = g.canvas.height; const s = S.getContext('2d'), k = g.canvas.width / W; s.setTransform(k, 0, 0, k, 0, 0);
      const body = () => { s.beginPath(); for (let i = 0; i <= 80; i++) { const f = -0.05 + 1.1 * i / 80; s[i ? 'lineTo' : 'moveTo'](X(f), H * this.line(clamp(f, 0, 1.1))); } s.lineTo(W + 20, H + 4); s.lineTo(-20, H + 4); s.closePath(); };
      const c = { day: ['255,255,255', '190,208,230', '96,128,168'], dusk: ['176,166,202', '78,86,126', '20,26,54'], moon: ['140,164,206', '48,68,104', '8,16,34'], stars: ['112,142,178', '34,54,84', '4,12,26'] }[this.kind] || ['255,255,255', '190,208,230', '96,128,168'];
      const far = s.createLinearGradient(0, H * 0.06, 0, H * 0.7); far.addColorStop(0, `rgba(${c[1]},.55)`); far.addColorStop(1, `rgba(${c[1]},0)`);
      s.fillStyle = far; s.beginPath(); for (let i = 0; i <= 60; i++) { const f = i / 60; s[i ? 'lineTo' : 'moveTo'](W * f, H * (0.1 + 0.5 * f ** 1.4 + 0.045 * Math.sin(f * 7 + 1.5) + 0.02 * Math.sin(f * 19))); } s.lineTo(W, H); s.lineTo(0, H); s.closePath(); s.fill();
      body(); s.save(); s.clip();
      for (let x = 0; x < W; x += 1) {
        const y = H * this.line((x - 14) / (W - 28)), gr = s.createLinearGradient(0, y, 0, y + H * 0.62);
        gr.addColorStop(0, `rgba(${c[0]},1)`); gr.addColorStop(0.16, `rgba(${c[0]},.96)`); gr.addColorStop(0.52, `rgba(${c[1]},.62)`); gr.addColorStop(1, `rgba(${c[1]},0)`);
        s.fillStyle = gr; s.fillRect(x, y, 1.02, H);
      }
      s.lineCap = 'round';
      for (let i = 0; i < 9; i++) {
        const f0 = 0.04 + i * 0.105, w = 0.1 + 0.05 * ((i * 7) % 3), d0 = 12 + ((i * 13) % 5) * 5; s.lineWidth = 5 + (i % 3) * 2; s.strokeStyle = `rgba(${c[2]},${night ? 0.13 : 0.075})`;
        s.beginPath(); for (let q = 0; q <= 10; q++) { const f = f0 + w * q / 10; s[q ? 'lineTo' : 'moveTo'](X(f), H * this.line(f) + d0 + 9 * Math.sin(q / 10 * Math.PI * 0.6)); } s.stroke();
      }
      const P = Array.from({ length: 19 }, (_, i) => { const r = n => { const v = Math.sin((i + 1) * n) * 43758.5453; return v - Math.floor(v); }, f = 0.03 + 0.93 * ((i + 0.75 * r(12.99)) / 19), dy = 10 + 30 * r(78.23) ** 1.3; return { x: X(f), y: H * this.line(f) + dy, h: 10 + 5 * r(39.4) + dy * 0.16, dy }; }).sort((p, q) => p.y - q.y);
      for (const p of P) { s.fillStyle = `rgba(${c[2]},.2)`; s.save(); s.translate(p.x, p.y); s.transform(1, 0.12, 0, 1, 0, 0); s.beginPath(); s.ellipse(p.h * 0.42, 0.5, p.h * 0.5, p.h * 0.1, 0, 0, 7); s.fill(); s.restore(); pine(s, p.x, p.y, p.h, night, 0.92 - 0.5 * (p.dy - 10) / 30); }
      s.restore();
      s.lineWidth = 1.4; s.strokeStyle = night ? 'rgba(226,236,250,.6)' : 'rgba(255,255,255,1)'; s.beginPath(); for (let i = 0; i <= 80; i++) { const f = i / 80; s[i ? 'lineTo' : 'moveTo'](X(f), Y(f)); } s.stroke();
      s.globalCompositeOperation = 'destination-in'; const m = s.createLinearGradient(0, 0, W, 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(0.12, '#000'); m.addColorStop(0.88, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); s.fillStyle = m; s.fillRect(0, 0, W, H);
      const lo = s.createLinearGradient(0, H * 0.74, 0, H); lo.addColorStop(0, '#000'); lo.addColorStop(1, 'rgba(0,0,0,0)'); s.fillStyle = lo; s.fillRect(0, 0, W, H);
      this.drawn = true;
    }
    g.drawImage(S, 0, 0, W, H);
    for (const q of hillTurns()) {
      if (!q.m || q.m > this.long) continue;
      const f = at(q.m), been = this.far >= q.m, on = been ? ease((t - this.at0 - 0.2) / 0.4) : 1, r = 8.5;
      g.strokeStyle = night ? 'rgba(226,236,250,.4)' : 'rgba(22,38,58,.28)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X(f), Y(f)); g.lineTo(X(f), Y(f) - 9); g.stroke();
      drawRunMark(g, q.run, X(f), Y(f) - 9 - r, r, been ? 0.45 + 0.55 * on : 0.72, night);
    }
    const run = t - this.at0, to = at(this.far), k = to * ease(run / Math.max(0.1, this.done - this.at0));
    if (k > 0.001) {
      g.lineCap = g.lineJoin = 'round';
      for (const [w, c] of [[7, css(HIGH, night ? 0.16 : 0.22)], [3, css(LOW)], [1.6, css(MID)], [0.7, css([255, 236, 190], 0.95)]]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); path(0, k); g.stroke(); }
      if (k < to) { g.fillStyle = css([255, 244, 214]); g.beginPath(); g.arc(X(k), Y(k), 2.6, 0, 7); g.fill(); }
    }
    const end = run - (this.done - this.at0), old = this.was != null && (!this.best || end < 0) ? at(this.was) : null;
    if (old != null) drawFlag(g, 4, X(old), Y(old), t, { dark: night ? 0.6 : 0 });
    if (this.best && end >= 0) drawFlag(g, 4, X(to), Y(to), t, { e: this.calm ? null : end, dark: night ? 0.6 : 0 });
    if (!this.best && end >= 0) {
      const p = out3(end / 0.3); g.fillStyle = css(night ? [240, 246, 252] : [255, 255, 255]); g.strokeStyle = css(LOW); g.lineWidth = 2;
      g.beginPath(); g.arc(X(to), Y(to), 4.2 * p, 0, 7); g.fill(); g.stroke();
    }
  }
}
function pine(g, x, y, h, night, a) {
  g.save(); g.globalAlpha *= a; g.translate(x, y);
  for (let i = 0; i < 4; i++) {
    const w = h * (0.2 + 0.085 * i), y0 = -h + h * 0.2 * i, y1 = y0 + h * 0.36;
    g.fillStyle = night ? ['#33476a', '#2c3f60', '#263855', '#20304a'][i] : ['#5f7f8c', '#54727f', '#496673', '#3f5a67'][i];
    g.beginPath(); g.moveTo(0, y0); g.lineTo(w, y1); g.quadraticCurveTo(0, y1 + h * 0.07, -w, y1); g.closePath(); g.fill();
    g.strokeStyle = night ? 'rgba(214,226,245,.5)' : 'rgba(255,255,255,.85)'; g.lineWidth = Math.max(0.6, h * 0.06); g.beginPath(); g.moveTo(-h * 0.02, y0 + h * 0.05); g.lineTo(-w * 0.82, y1 - h * 0.01); g.stroke();
  }
  g.restore();
}


export function clearStop(S, stop, at) {
  const near = (S.obs || []).filter(o => o.y > S.y - 6 && o.y < S.y + 50 && o.kind !== 'block');
  const room = q => { let m = Infinity; for (let i = 1; i <= 6; i++) { const p = at(q, q.T * i / 6), x = S.x + p.x, y = S.y + p.y; for (const o of near) m = Math.min(m, Math.hypot(o.x - x, (o.y - y) * 0.8) - (o.r || 2)); if (x < 5 || x > 95) m = Math.min(m, 0); } return m; };
  let best = stop, most = room(stop);
  if (most >= 3.4) return stop;
  for (const f of [1, 0.8, 0.6, 0.45, 0.3]) for (const d of [0, 14, -14, 28, -28]) {
    const q = { ...stop, T: stop.T * f, vx0: clamp(stop.vx0 + d, -stop.v0 * 0.8, stop.v0 * 0.8) }, m = room(q);
    if (m >= 3.4) return q;
    if (m > most) { most = m; best = q; }
  }
  return best;
}

export function standBy(S) {
  const f = S.fall, x = f ? clamp(f.x + f.dx * f.dist, 0, 100) : S.x, y = f ? f.y + f.dist : S.y;
  const near = (S.obs || []).filter(o => Math.abs(o.y - y) < 12 && o.kind !== 'block');
  let at = clamp(x, 9, 91), top = -Infinity;
  for (const d of [3, -3, 5, -5, 8, -8, 11, -11, 0]) {
    const c = clamp(x + d, 9, 91), room = Math.min(...near.map(o => Math.hypot(o.x - c, (o.y - y) * 0.8) - (o.r || 2)), 6), s = room * 2 - Math.abs(c - x) * 0.5 + (Math.abs(50 - c) < Math.abs(50 - x) ? 1 : 0);
    if (s > top) { top = s; at = c; }
  }
  return at;
}
export function endTimes(up, T, best) {
  const still = up + T, plant = best && OPENS.flag ? still + 0.12 : null;
  return { up, still, plant, mist: plant != null ? plant + PLANT.drop + PLANT.open + 0.25 : still + 0.5 };
}
