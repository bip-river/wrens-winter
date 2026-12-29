import { el } from '../core/util.js';
import { play as sfx } from '../core/sfx.js';
import { keep } from './slalompalette.js';
import { Evening, endWords, nightPicture } from './slalomlast.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const span = (a, b, x) => clamp((x - a) / (b - a), 0, 1);
const mix = (a, b, k) => a + (b - a) * k;


const KEY = 'slalom:whole';
export const wholeOf = st => { try { const o = JSON.parse(st.getItem(KEY)); return o && typeof o === 'object' ? o : null; } catch { return null; } };
export function keepWhole(st, left, now = null) {
  const was = wholeOf(st); if (was || left > 0) return was;
  const o = { at: now ? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}` : null };
  try { st.setItem(KEY, JSON.stringify(o)); } catch {  }
  return o;
}
export const dayWords = at => { if (!at) return ''; const [y, m, d] = String(at).split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); };


const PIC = { w: 920, h: 1300 };
export const PART = { x: 28, y: 14, w: 864, h: 1186 };
const WOOD = 0.036, CARD = 0.082, FOOT = 0.106, WIDE = 1 + 2 * (WOOD + CARD), TALL = PART.h / PART.w + 2 * WOOD + CARD + FOOT;
export function sizes(W, H) {
  const side = W > H * 1.1, held = Math.min(side ? H * 0.78 / TALL : Math.min(W * 0.76 / WIDE, H * 0.52 / TALL), 560);
  return { side, held, hung: Math.min(held * 0.94, 452 / WIDE, Math.max(H - 176, 190) / TALL) };
}

export function drawFramed(g, img, r, x, y, w, { k = 1, shade = 0, q = 1, dim = false } = {}) {
  const h = w * r.h / r.w, t = Math.max(3, w * WOOD) * k, m = w * CARD * k, f = w * FOOT * k;
  if (k > 0.01) {
    const X = x - m - t, Y = y - m - t, W = w + 2 * (m + t), H = h + m + f + 2 * t;
    if (shade > 0) { g.save(); g.shadowColor = `rgba(3,7,18,${0.62 * shade})`; g.shadowBlur = w * 0.09 * q; g.shadowOffsetY = w * 0.045 * q; g.fillStyle = '#6d5236'; g.fillRect(X, Y, W, H); g.restore(); }
    const side = (P, a, b, x0, y0, x1, y1) => { const l = g.createLinearGradient(x0, y0, x1, y1); l.addColorStop(0, a); l.addColorStop(0.55, b); l.addColorStop(1, a); g.fillStyle = l; g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); g.fill(); };
    const A = [X, Y], B = [X + W, Y], C = [X + W, Y + H], D = [X, Y + H], a = [X + t, Y + t], b = [X + W - t, Y + t], c = [X + W - t, Y + H - t], d = [X + t, Y + H - t];
    g.fillStyle = '#a3835a'; g.fillRect(X, Y, W, H);
    side([A, B, b, a], '#cbac80', '#dcc096', X, Y, X, Y + t); side([A, a, d, D], '#b0905f', '#c2a274', X, Y, X + t, Y); side([B, C, c, b], '#8f7149', '#a18157', X + W - t, Y, X + W, Y); side([D, d, c, C], '#7d613d', '#90724b', X, Y + H - t, X, Y + H);
    g.fillStyle = dim ? '#d8d2c6' : '#f7f3ea'; g.fillRect(X + t, Y + t, W - 2 * t, H - 2 * t);
    const in1 = g.createLinearGradient(0, Y + t, 0, Y + t + m * 0.5); in1.addColorStop(0, 'rgba(52,38,22,.3)'); in1.addColorStop(1, 'rgba(52,38,22,0)'); g.fillStyle = in1; g.fillRect(X + t, Y + t, W - 2 * t, m * 0.5);
    const e = Math.max(0.6, w * 0.006) * k; g.fillStyle = dim ? '#b9b2a4' : '#d9d2c3'; g.fillRect(x - e, y - e, w + 2 * e, e); g.fillRect(x - e, y - e, e, h + 2 * e); g.fillStyle = dim ? '#e6e1d6' : '#ffffff'; g.fillRect(x - e, y + h, w + 2 * e, e); g.fillRect(x + w, y - e, e, h + 2 * e);
  }
  if (img) { const s = img.width / PIC.w; g.imageSmoothingQuality = 'high'; g.drawImage(img, r.x * s, r.y * s, r.w * s, r.h * s, x, y, w, h); }
}
const darkRoom = () => document.documentElement.classList.contains('mn-dark');

function framed(list, w) {
  const q = Math.min(3, devicePixelRatio || 1), c = el('canvas', { class: 'kp-pic', 'aria-hidden': 'true' }), W = Math.round(w * WIDE), H = Math.round(w * TALL);
  c.width = Math.round(W * q); c.height = Math.round(H * q);
  const draw = img => { const g = c.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); keep(drawFramed, null, [g, img, PART, w * (WOOD + CARD), w * (WOOD + CARD), w, { dim: darkRoom() }]); };
  draw(null); nightPicture(list, clamp(w * q / PART.w, 0.5, 1.6)).then(img => { if (img) { draw(img); c.classList.add('in'); } });
  return el('span', { class: 'kp-frame', style: `width:${W}px;height:${H}px` }, c);
}

export function hung(list, { onOpen, w = sizes(innerWidth, innerHeight).hung }) {
  const say = 'Watch the torches come down', b = el('button', { class: 'kp-one', type: 'button', 'aria-label': 'Your mountain, framed. ' + say }, framed(list, w), el('span', { class: 'kp-say', text: say }));
  b.addEventListener('click', onOpen); return b;
}


const T = { on: 0.35, back: [0.8, 2.7], words: [2.5, 3.2], go: [7.2, 8.15] }, HUSH = 0.45;

export class Hanging {
  constructor(o) {
    this.o = o; this.c = el('canvas', { class: 'kp-c' }); this.root = el('div', { class: 'kp-over', role: 'status', 'aria-label': o.words.join(', ') }, this.c); this.t = 0;
  }
  play() {
    document.body.append(this.root); this.size();
    const on = () => { if (this.t > T.back[1] && this.t < T.go[0] - HUSH) this.t = T.go[0] - HUSH; }, key = e => { e.preventDefault(); e.stopPropagation(); if (!e.repeat) on(); };
    this.root.addEventListener('pointerdown', on); addEventListener('keydown', key, true);
    return new Promise(done => {
      Promise.race([nightPicture(this.o.list, clamp(Math.max(this.W / PIC.w, this.H / PIC.h) * this.q, 0.8, 2)), new Promise(ok => setTimeout(() => ok(null), 2500))]).then(b => {
        const end = () => { removeEventListener('keydown', key, true); this.root.remove(); this.c.width = this.c.height = 1; if (this.at) this.at.style.visibility = ''; done(); };
        if (!b) { this.o.cover(); end(); return; }
        this.base = b; this.root.classList.add('on'); let last = performance.now();
        const frame = () => {
          const now = performance.now(), { t: was } = this, t = this.t = was + Math.min(0.25, (now - last) / 1000); last = now;
          if (t >= T.on + 0.1 && !this.covered) { this.covered = true; this.o.cover(); }
          if (t >= T.back[1] - 0.05 && !this.said) { this.said = true; sfx('setdown', { gain: 0.7 }); }
          if (this.o.calm && t >= T.go[0] - HUSH) { this.root.classList.remove('on'); setTimeout(end, 400); return; }
          if (t >= T.go[1]) { end(); return; }
          this.draw(this.o.calm ? T.words[1] : t); requestAnimationFrame(frame);
        };
        frame();
      });
    });
  }
  size() { const q = Math.min(2, devicePixelRatio || 1); this.W = innerWidth; this.H = innerHeight; this.q = q; this.c.width = Math.round(this.W * q); this.c.height = Math.round(this.H * q); }
  draw(t) {
    if (Math.abs(innerWidth - this.W) > 1 || Math.abs(innerHeight - this.H) > 1) this.size();
    const g = this.c.getContext('2d'), { q } = this; g.setTransform(q, 0, 0, q, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, this.W, this.H);
    keep(this.scene, this, [g, t]);
  }
  scene(g, t) {
    const { W, H, o } = this, away = ease(span(...T.go, t)), { side, held } = sizes(W, H);
    g.globalAlpha = 1 - ease(away * 1.25);
    const cx = side ? W * 0.36 : W / 2, wall = g.createLinearGradient(0, 0, 0, H); wall.addColorStop(0, '#222d47'); wall.addColorStop(1, '#35425f'); g.fillStyle = wall; g.fillRect(0, 0, W, H);
    const lamp = g.createRadialGradient(cx, H * 0.3, 0, cx, H * 0.36, Math.max(W * 0.75, H * 0.46)); lamp.addColorStop(0, 'rgba(255,214,160,.32)'); lamp.addColorStop(0.5, 'rgba(240,190,150,.12)'); lamp.addColorStop(1, 'rgba(255,240,220,0)'); g.fillStyle = lamp; g.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
    const k = ease(span(...T.back, t)), s0 = Math.max(W / PIC.w, H / PIC.h), full = { w: W / s0, h: H / s0 }; full.x = clamp(460 - full.w / 2, 0, PIC.w - full.w); full.y = clamp(PIC.h * 0.5 - full.h / 2, 0, PIC.h - full.h);
    const s1 = held / PART.w, r = { x: mix(full.x, PART.x, k), y: mix(full.y, PART.y, k), w: mix(full.w, PART.w, k), h: mix(full.h, PART.h, k) }, s = s0 * (s1 / s0) ** k, cy = side ? H / 2 : H * 0.44;
    let w = r.w * s, x = mix(W / 2, cx, k) - w / 2, y = mix(H / 2, cy, k) - r.h * s / 2;
    if (away > 0) {
      if (!this.at) { this.at = o.place(); if (this.at) this.at.style.visibility = 'hidden'; }
      const p = this.at && this.at.getBoundingClientRect();
      if (p) { const u = p.width / WIDE; x = mix(x, p.left + u * (WOOD + CARD), away); y = mix(y, p.top + u * (WOOD + CARD), away); w = mix(w, u, away); } else g.globalAlpha = 1 - away;
    }
    drawFramed(g, this.base, r, x, y, w, { k, shade: k * mix(1, 0.55, away), q: this.q, dim: away > 0 && darkRoom() });
    const n = ease(span(...T.words, t)) * (1 - ease(span(T.go[0] - HUSH, T.go[0], t))); if (n <= 0) { g.globalAlpha = 1; return; }
    const z = clamp(Math.min(W, H) / 390, 1, 1.5), tx = side ? cx + held * WIDE / 2 + 40 : W / 2, ty = side ? H / 2 - 4 * z : cy + s1 * PART.h / 2 + held * (FOOT + WOOD) + 52 * z;
    g.textAlign = side ? 'left' : 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#f2ede4'; g.globalAlpha = n; g.font = `500 ${25 * z}px Jost, system-ui, sans-serif`; g.fillText(o.words[0], tx, ty); g.globalAlpha = n * 0.8; g.font = `400 ${17 * z}px Jost, system-ui, sans-serif`; g.fillText(o.words[1], tx, ty + 27 * z);
    g.globalAlpha = 1;
  }
}


export function lastNight(list, calm = false) {
  const E = new Evening({ courses: list, whole: true, calm, words: endWords('all'), alone: true }), root = el('div', { class: 'kp-over kp-night', role: 'dialog', 'aria-modal': 'true', 'aria-label': `${endWords('all').join(' ')}. Touch to close`, tabindex: '-1' }, E.c), back = document.activeElement, from = performance.now();
  let off = false;
  const end = () => { if (off) return; off = true; removeEventListener('keydown', key, true); root.classList.remove('on'); setTimeout(() => { E.stop(); root.remove(); E.c.width = E.c.height = 1; if (back && back.focus) back.focus({ preventScroll: true }); }, 600); };
  const touch = () => { if (performance.now() - from > 900) end(); }, key = e => { e.preventDefault(); e.stopPropagation(); if (!e.repeat) touch(); };
  root.addEventListener('click', touch); addEventListener('keydown', key, true);
  document.body.append(root); requestAnimationFrame(() => root.classList.add('on')); root.focus({ preventScroll: true });
  E.start({ then: end });
  return end;
}
