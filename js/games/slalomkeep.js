import { el } from '../core/util.js';
import { play as sfx } from '../core/sfx.js';
import { keep } from './slalompalette.js';
import { Summit, LIGHTS } from './slalomsummit.js';
import { places, METAL } from './slalomwinter.js';

export const KEEP = { look: 'picture', shelf: 'pictures', light: 'each', begin: 'snow', ask: 'lines', sound: true };
export function setKeep(o = {}) { for (const k of Object.keys(KEEP)) if (typeof o[k] === typeof KEEP[k]) KEEP[k] = o[k]; return KEEP; }
try {
  const h = typeof location !== 'undefined' ? decodeURIComponent('') : '', m = h.match(/[#&]keep=(\{[^}]*\})/);
  if (m) setKeep(JSON.parse(m[1]));
} catch {  }
export const keepOn = () => KEEP.look === 'picture';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const span = (a, b, x) => clamp((x - a) / (b - a), 0, 1);
const mix = (a, b, k) => a + (b - a) * k;
const say = (n, o) => { if (KEEP.sound) sfx(n, o); };
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };


const PIC = { w: 920, h: 1300 };
export const PART = { x: 236, y: 316, w: 648, h: 864 };
const LIGHT = ['day', 'dusk', 'moon', 'stars'];
export const lightOf = n => (KEEP.light === 'each' ? LIGHT[(Math.max(1, n | 0) - 1) % LIGHT.length] : 'day');
const LIT = { day: 1, dusk: 0.34, moon: 1, stars: 1 };

export const flagsOf = (s, nums) => nums.map(n => { const c = s.courses && s.courses[n]; return { n, medal: c ? c[1] || 0 : 0, done: !!c && c[0] != null, time: c ? c[0] : null }; });

function flag(g, x, y, h, medal, dark, wave = 0) {
  const w = h * 0.62, m = METAL[medal] || '#ffffff';
  g.fillStyle = dark ? 'rgba(4,10,24,.4)' : 'rgba(44,66,108,.26)'; g.beginPath(); g.ellipse(x + h * 0.13, y + h * 0.03, h * 0.23, h * 0.07, 0.1, 0, 7); g.fill();
  g.strokeStyle = dark ? '#d9e3f2' : '#33435c'; g.lineWidth = Math.max(0.5, h * 0.062); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke();
  const y0 = y - h + h * 0.03, f = h * 0.44, b = wave * h * 0.055;
  g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + w * 0.5, y0 + b, x + w, y0 + f * 0.46 + b * 0.8); g.quadraticCurveTo(x + w * 0.5, y0 + f * 0.74 + b, x, y0 + f); g.closePath(); g.fillStyle = m; g.fill();
  g.strokeStyle = 'rgba(30,28,30,.4)'; g.lineWidth = Math.max(0.3, h * 0.026); g.stroke();
}

const PAINT = new Map();
export function mountainIn(kind, K = 1) {
  const key = kind + K; let P = PAINT.get(key);
  if (!P) {
    const M = new Summit(kind);
    P = M.loading.then(() => {
      if (!M.ready) { PAINT.delete(key); return null; }
      const c = sheet(PIC.w * K, PIC.h * K), g = c.getContext('2d'); g.setTransform(K, 0, 0, K, 0, 0); g.imageSmoothingQuality = 'high';
      keep(() => M.draw(g, PIC.w, PIC.h, K, 6, 0, LIT[kind] ?? 1, 1), null, []);
      return c;
    });
    PAINT.set(key, P);
  }
  return P;
}
export const letGo = () => PAINT.clear();

export function paintPart(g, base, list, r, x, y, w, kind, { t = null, flags = 1, tall = 24 } = {}) {
  const s = w / r.w, h = r.h * s, K = base.width / PIC.w, P = places(Math.max(24, list.length)), dark = kind !== 'day';
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.imageSmoothingQuality = 'high';
  g.drawImage(base, x - r.x * s, y - r.y * s, PIC.w * s, PIC.h * s);
  const X = q => x + (q - r.x) * s, Y = q => y + (q - r.y) * s, F = tall * Math.max(s, 0.24 + 0.3 * s);
  if (flags > 0) keep(() => {
    g.globalAlpha = flags; g.lineCap = g.lineJoin = 'round'; g.lineWidth = Math.max(0.7, 1.6 * s); g.strokeStyle = dark ? 'rgba(255,214,140,.55)' : 'rgba(196,142,44,.62)';
    g.beginPath(); let on = false; P.forEach((p, i) => { if (list[i] && list[i].done) { g[on ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1])); on = true; } else on = false; }); g.stroke();
    P.map((p, i) => i).filter(i => list[i] && list[i].done).sort((a, b) => P[a][1] - P[b][1]).forEach(i => {
      const [px, py] = P[i], z = 0.72 + 0.4 * clamp((py - 366) / 762, 0, 1); flag(g, X(px), Y(py), F * z, list[i].medal, dark, t == null ? Math.sin(i * 1.7) * 0.6 : Math.sin(t * 2.5 + i * 1.3));
    });
  }, null, []);
  g.restore();
}

export function framed(s, nums, { w = 150, still = true } = {}) {
  const q = Math.min(3, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1), h = w * PART.h / PART.w, kind = lightOf(s.n), c = el('canvas', { class: 'kp-pic', 'aria-hidden': 'true' });
  c.width = Math.round(w * q); c.height = Math.round(h * q);
  mountainIn(kind).then(b => { if (!b) return; const g = c.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); paintPart(g, b, flagsOf(s, nums), PART, 0, 0, w, kind); c.classList.add('in'); });
  return el('span', { class: 'kp-frame' + (still ? '' : ' live'), style: `--w:${w}px` }, c);
}


export function gallery(list, nums, { onOpen, nameOf, datesOf }) {
  const rows = []; for (let i = 0; i < list.length; i += 2) rows.push(list.slice(i, i + 2));
  return el('div', { class: 'kp-wall' }, rows.map(r => el('div', { class: 'kp-row' }, r.map(s => {
    const b = el('button', { class: 'kp-one', type: 'button', 'aria-label': `${nameOf(s)}, ${datesOf(s)}. Open` }, framed(s, nums, { w: 132 }), el('b', { text: nameOf(s) }), el('small', { text: datesOf(s) }));
    b.addEventListener('click', () => onOpen(s)); return b;
  }))));
}

export function askNode(s, nums, lines) {
  return el('div', { class: 'kp-ask' }, framed(s, nums, { w: 118 }), el('ul', {}, lines.map(([b, t]) => el('li', {}, el('b', { text: b }), ' ' + t))));
}


const SNOW = '201,211,230';
const TIMES = { on: 0.35, back: [0.55, 1.85], down: 2.1, snow: 2.35, veil: [3.5, 5.3], words: 4.7, end: 6.3 };

export class Between {
  constructor(o) {
    this.o = o; this.kind = lightOf(o.s.n); this.list = flagsOf(o.s, o.nums); this.calm = !!o.calm;
    this.c = el('canvas', { class: 'kp-c' }); this.root = el('div', { class: 'kp-between', role: 'status', 'aria-label': o.words.join(' ') }, this.c);
    this.veil = o.to || LIGHTS.day.veil; this.T = o.come ? { ...TIMES, back: [0.5, 1.9], down: -1, snow: 1.2, veil: [2.0, 3.1], words: 2.6, end: 4.3 } : TIMES;
    let r = 991; const R = () => ((r = (r * 16807) % 2147483647) - 1) / 2147483646; R();
    this.flakes = Array.from({ length: 420 }, (_, i) => ({ x: R(), y: R(), z: 0.35 + 0.65 * R() ** 1.6, v: 0.75 + R() * 0.5, w: R() * 7, a: 0.5 + R() * 0.5, at: i / 420 }));
    this.said = {};
  }
  play() {
    document.body.append(this.root); this.size();
    return new Promise(done => {
      this.done = done;
      Promise.race([Promise.all([mountainIn(this.kind, 1.3), this.o.before ? mountainIn(lightOf(this.o.before.n)) : null]), new Promise(ok => setTimeout(() => ok([null, null]), 2500))]).then(([a, b]) => {
        this.base = a; this.other = b; this.t0 = performance.now(); this.jump = 0; this.root.classList.add('on');
        this.root.addEventListener('pointerdown', () => { const t = this.now(); if (t < this.T.veil[0]) this.jump += this.T.veil[0] - t; });
        const frame = () => { const t = this.now(); this.draw(t); this.hear(t); if (t >= TIMES.on + 0.1 && !this.covered) { this.covered = true; if (this.cover && this.cover() === false) return; } if (t >= (this.calm ? 2.6 : this.T.end)) { this.done(); return; } requestAnimationFrame(frame); };
        frame();
      });
    });
  }
  now() { return (performance.now() - this.t0) / 1000 + this.jump; }
  size() { const q = Math.min(2, devicePixelRatio || 1); this.W = innerWidth; this.H = innerHeight; this.q = q; this.c.width = Math.round(this.W * q); this.c.height = Math.round(this.H * q); }
  hear(t) {
    const once = (k, at, f) => { if (t >= at && !this.said[k]) { this.said[k] = 1; if (this.jump === 0 || at > this.T.veil[0]) f(); } };
    if (this.T.down > 0 && !this.calm) once('down', this.T.down - 0.02, () => say('setdown', { gain: 0.8 }));
    once('snow', this.calm ? 0.4 : this.T.snow + 0.4, () => say('snowfall', { gain: 0.8 }));
  }
  draw(t) {
    const g = this.c.getContext('2d'), { W, H, q, T } = this, still = this.calm;
    if (Math.abs(innerWidth - W) > 1 || Math.abs(innerHeight - H) > 1) { this.size(); return this.draw(t); }
    g.setTransform(q, 0, 0, q, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H);
    keep(this.scene, this, [g, still ? 9 : t, t]);
  }
  scene(g, t0, tr) {
    const { W, H, T, o } = this, t = this.calm ? T.snow : t0, dark = this.kind !== 'day';
    const wall = g.createLinearGradient(0, 0, 0, H); const [a, b] = dark ? ['#26324e', '#39476a'] : ['#e9eff6', '#cfdbe9']; wall.addColorStop(0, a); wall.addColorStop(1, b); g.fillStyle = wall; g.fillRect(0, 0, W, H);
    const lamp = g.createRadialGradient(W / 2, H * 0.3, 0, W / 2, H * 0.36, Math.max(W * 0.75, H * 0.46)); lamp.addColorStop(0, dark ? 'rgba(255,214,160,.30)' : 'rgba(255,250,238,.95)'); lamp.addColorStop(0.5, dark ? 'rgba(240,190,150,.11)' : 'rgba(255,248,236,.4)'); lamp.addColorStop(1, 'rgba(255,240,220,0)'); g.fillStyle = lamp; g.fillRect(0, 0, W, H);
    const j = ease(span(...T.back, t)), k = o.come ? 1 - j : j;
    const s0 = Math.max(W / PIC.w, H / PIC.h), full = { w: W / s0, h: H / s0 }; full.x = clamp(460 - full.w / 2, 0, PIC.w - full.w); full.y = clamp(PIC.h * 0.5 - full.h / 2, 0, PIC.h - full.h);
    const fw = Math.min(W * 0.58, H * 0.32, 300), s1 = fw / PART.w, ledge = Math.round(H * 0.42 + fw * PART.h / PART.w / 2 + 12);
    const r = { x: mix(full.x, PART.x, k), y: mix(full.y, PART.y, k), w: mix(full.w, PART.w, k), h: mix(full.h, PART.h, k) }, s = s0 * (s1 / s0) ** k, w = r.w * s, h = r.h * s;
    const drop = T.down > 0 ? -16 * k * (1 - ease(span(T.down - 0.22, T.down, t)) ** 1.4) : 0, mat = 12 * k, x = W / 2 - w / 2, y = mix(H / 2 - h / 2, ledge - h - mat, k) + drop;
    if (k > 0.02) this.shelf(g, W, H, ledge, k, dark, fw, t);
    if (mat > 0.2) {
      const lift = clamp(-drop / 16, 0, 1);
      g.save(); g.shadowColor = dark ? 'rgba(3,7,18,.6)' : 'rgba(34,52,84,.36)'; g.shadowBlur = (14 + 14 * lift) * this.q * k; g.shadowOffsetY = (5 + 12 * lift) * this.q * k;
      g.fillStyle = '#a98a63'; g.fillRect(x - mat, y - mat, w + mat * 2, h + mat * 2); g.restore();
      const wood = g.createLinearGradient(x - mat, y - mat, x + w + mat, y + h + mat); wood.addColorStop(0, '#c9ab82'); wood.addColorStop(0.5, '#a98a63'); wood.addColorStop(1, '#8d7050'); g.fillStyle = wood; g.fillRect(x - mat, y - mat, w + mat * 2, h + mat * 2);
      const m = mat * 0.68; g.fillStyle = '#fbf8f1'; g.fillRect(x - m, y - m, w + m * 2, h + m * 2);
    }
    if (this.base) paintPart(g, this.base, this.list, r, x, y, w, this.kind, { t: this.calm ? null : t, tall: 25 });
    else { g.fillStyle = `rgb(${SNOW})`; g.fillRect(x, y, w, h); }
    const n = o.come ? k : ease(span(T.back[1] - 0.25, T.down + 0.2, t));
    if (n > 0) { g.globalAlpha = n; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = dark ? '#eef2f8' : '#1a2a40'; g.font = '500 23px Jost, system-ui, sans-serif'; g.fillText(o.name, W / 2, ledge + 46); g.globalAlpha = n * 0.72; g.font = '400 15.5px Jost, system-ui, sans-serif'; g.fillText(o.dates, W / 2, ledge + 69); g.globalAlpha = 1; }
    const cap = ease(span(T.snow + 0.5, T.veil[1] - 0.3, t)); if (cap > 0 && k > 0.9) { this.cap(g, x - mat, x + w + mat, y - mat, 11 * cap); this.cap(g, 0, x - mat - 2, ledge, 13 * cap); this.cap(g, x + w + mat + 2, W, ledge, 13 * cap); }
    if (!this.calm) this.snow(g, t);
    const v = this.calm ? ease(span(1.1, 1.8, tr)) : ease(span(...T.veil, t)); if (v > 0) { g.globalAlpha = v; g.fillStyle = this.veil; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    const wd = this.calm ? ease(span(1.5, 2.1, tr)) : ease(span(T.words, T.words + 0.9, t)); if (wd > 0) words(g, W, H, o.words, wd, this.veil);
  }
  shelf(g, W, H, y, k, dark, fw, t) {
    const p = this.o.before; if (p && this.other) {
      const s = fw * 0.8 / PART.w, w = PART.w * s, h = PART.h * s, m = 9, x = W / 2 - fw / 2 - w - 44, yy = y - h - m; g.globalAlpha = k;
      g.save(); g.shadowColor = dark ? 'rgba(3,7,18,.6)' : 'rgba(34,52,84,.34)'; g.shadowBlur = 14 * this.q; g.shadowOffsetY = 5 * this.q; g.fillStyle = '#a98a63'; g.fillRect(x - m, yy - m, w + m * 2, h + m * 2); g.restore(); g.fillStyle = '#fbf8f1'; g.fillRect(x - m * 0.68, yy - m * 0.68, w + m * 1.36, h + m * 1.36);
      paintPart(g, this.other, flagsOf(p, this.o.nums), PART, x, yy, w, lightOf(p.n)); g.globalAlpha = 1;
    }
    g.globalAlpha = k; const sh = g.createLinearGradient(0, y + 8, 0, y + 30); sh.addColorStop(0, dark ? 'rgba(4,8,20,.5)' : 'rgba(40,58,92,.26)'); sh.addColorStop(1, 'rgba(40,58,92,0)'); g.fillStyle = sh; g.fillRect(0, y + 8, W, 22);
    const wd = g.createLinearGradient(0, y, 0, y + 9); wd.addColorStop(0, '#cdb088'); wd.addColorStop(0.35, '#b39267'); wd.addColorStop(1, '#8a6c4b'); g.fillStyle = wd; g.fillRect(0, y, W, 9); g.globalAlpha = 1;
  }
  cap(g, x0, x1, y, h) {
    if (x1 - x0 < 4) return; const n = Math.max(3, Math.round((x1 - x0) / 13)); g.fillStyle = '#f7fafd'; g.beginPath(); g.moveTo(x0 - 2, y + 1.5); const at = i => y - h * (0.72 + 0.28 * Math.sin(i * 1.9 + x0) + 0.1 * Math.sin(i * 4.3)) * Math.min(1, (i + 0.35) / 1.6, (n - i + 0.35) / 1.6);
    let px = x0 - 2, py = at(0); g.lineTo(px, py); for (let i = 1; i <= n; i++) { const x = mix(x0 - 2, x1 + 2, i / n), yy = at(i); g.quadraticCurveTo(px, py, (px + x) / 2, (py + yy) / 2); px = x; py = yy; } g.lineTo(px, py); g.lineTo(x1 + 2, y + 1.5); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(150,172,204,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y + 1.5); g.lineTo(x1, y + 1.5); g.stroke();
  }
  snow(g, t) {
    const { W, H, T } = this, e = t - T.snow; if (e <= 0) return;
    const many = ease(span(0, T.veil[1] - T.snow - 0.6, e)); if (!FLAKE) { FLAKE = sheet(32, 32); const q = FLAKE.getContext('2d'), gr = q.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(252,254,255,.85)'); gr.addColorStop(1, 'rgba(240,246,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 32, 32); }
    for (const f of this.flakes) {
      if (f.at > 0.06 + 0.94 * many) continue;
      const y = -0.06 - f.y * 0.5 + e * f.v * (0.2 + 0.34 * f.z), yy = y > 1.06 ? ((y + 0.06) % 1.12) - 0.06 : y; if (yy < -0.06) continue;
      const x = (f.x + 0.035 * Math.sin(e * 0.9 * f.v + f.w) + 0.03 * e * f.z) % 1.08 - 0.04, r = (1.6 + 5.4 * f.z ** 3) * (1 + 1.1 * many * f.z);
      g.globalAlpha = f.a * Math.min(1, 0.5 + many); g.drawImage(FLAKE, x * W - r, yy * H - r, r * 2, r * 2);
    }
    g.globalAlpha = 1;
  }
}
let FLAKE = null;

export const NAME_AT = 0.4;
const inkOn = veil => { const v = parseInt(veil.slice(1), 16), l = ((v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) / 255; return l > 0.5 ? '#1d2d44' : '#eef2f8'; };
function words(g, W, H, [small, large], k, veil) {
  const px = clamp(W * 0.12, 38, 58), y = H * NAME_AT; g.save(); g.globalAlpha = k; g.fillStyle = inkOn(veil); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const put = (t, size, wt, sp, yy) => { g.font = `${wt} ${size}px Jost, system-ui, sans-serif`; if ('letterSpacing' in g) g.letterSpacing = (sp * size).toFixed(2) + 'px'; const m = g.measureText(t), up = m.fontBoundingBoxAscent == null ? 0.35 * size : (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
    g.fillText(t, W / 2 + sp * size / 2, yy + up); };
  if (small) { g.globalAlpha = k * 0.8; put(small, 18, 400, 0.08, y - px * 0.55 - 15); g.globalAlpha = k; }
  put(large.toUpperCase(), px, 500, 0.1, y); g.restore();
}
export function markFresh(large, veil, full = true) { try { sessionStorage.setItem('slalom:fresh', JSON.stringify({ large, ink: inkOn(veil), full })); localStorage.setItem('slalom:launch', JSON.stringify(veil)); } catch {  } }
