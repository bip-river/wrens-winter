import { el } from '../core/util.js';
import { play as sfx, loopAt, loopStop } from '../core/sfx.js';
import { keep } from './slalompalette.js';
import { Summit } from './slalomsummit.js';
import { places, METAL } from './slalomwinter.js';
import { TOP, courseLine } from './slalomhill.js';

const TORCHES = 84;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const span = (a, b, x) => clamp((x - a) / (b - a), 0, 1);
const mix = (a, b, k) => a + (b - a) * k;
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const PIC = { w: 920, h: 1300 }, PEAK = 358;

export function endingOf({ course, first, left, had = false }) {
  if (!first) return null;
  return left === 0 ? (had ? null : 'all') : course === TOP ? 'summit' : null;
}

export const endWords = kind => (kind === 'all' ? ['Every course of', 'Wren’s Winter'] : ['The top of', 'The mountain']);


const sizeAt = y => 0.26 + 0.74 * clamp((y - 366) / 762, 0, 1) ** 1.15;
export function wayDown(whole = false) {
  const P = places(courseLine().length), stops = (whole ? [...P.slice(23).reverse(), ...P.slice(0, 23).reverse()] : P.slice(0, 24).reverse()).map(p => p.slice());
  const out = [];
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[Math.max(0, i - 1)], b = stops[i], c = stops[i + 1], d = stops[Math.min(stops.length - 1, i + 2)];
    for (let k = 0; k < 12; k++) { const u = k / 12, u2 = u * u, u3 = u2 * u, q = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u3); out.push([q(0), q(1)]); }
  }
  out.push(stops[stops.length - 1]);
  const L = [0]; for (let i = 1; i < out.length; i++) L.push(L[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]) / sizeAt((out[i][1] + out[i - 1][1]) / 2));
  return { P: out, L, len: L[L.length - 1], at(s) {
    if (s <= 0) return out[0].slice(); if (s >= this.len) return out[out.length - 1].slice();
    let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (L[m] <= s) a = m; else b = m; }
    const f = (s - L[a]) / (L[b] - L[a]); return [mix(out[a][0], out[b][0], f), mix(out[a][1], out[b][1], f)];
  } };
}


let GLOW = null;
function glow() {
  if (GLOW) return GLOW;
  const one = stops => { const c = sheet(128, 128), g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [f, col] of stops) r.addColorStop(f, `rgba(${col})`); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return c; };
  return (GLOW = keep(() => ({
    pool: one([[0, '255,156,72,.62'], [0.22, '255,132,52,.34'], [0.55, '236,100,40,.1'], [1, '220,90,40,0']]),
    halo: one([[0, '255,214,140,.95'], [0.16, '255,178,88,.6'], [0.42, '255,140,60,.18'], [1, '255,120,50,0']]),
  }), null, []));
}


export const EVE = { light: [0.5, 2.7], from: 0.42, lit: 2.45, off: 2.95, down: 7.6, hers: 7.9, sink: [9.5, 11.1], score: 10.1 };
const WHOLE = { ...EVE, sink: [11.4, 13], score: 12 };
const SOON = 1.6, STAYS = 5.4;
const SIDE = 460;
const FOOT = [452, 1128];

export class Evening {
  constructor({ courses = [], whole = false, calm = false, words = null, alone = false } = {}) {
    this.list = courses; this.whole = whole; this.calm = calm; this.alone = alone; this.kind = 'dusk'; this.E = whole ? WHOLE : EVE; this.sunk = !calm;
    this.c = el('canvas', { class: 'fin-sky last', 'aria-hidden': 'true' });
    this.M = new Summit('dusk'); this.M.fine = true; this.way = wayDown(whole); this.P = places(Math.max(24, courses.length));
    this.n = TORCHES; this.off = false; this.t = 0; this.jump = 0; this.said = {};
    let r = 77; const R = () => ((r = (r * 16807) % 2147483647) - 1) / 2147483646; R();
    this.who = Array.from({ length: this.n }, (_, i) => ({ i, ph: R() * 9, w: (R() - 0.5) * 17, f: 9 + R() * 9, tone: R(), g: (R() - 0.5) * 0.7 }));
    const near = this.ring = clamp(Math.round(this.n / 6), 2, 15);
    for (let i = 0; i < near; i++) {
      const k = i % 2 ? near - 1 - (i - 1) / 2 : i / 2, a = Math.PI * (-0.09 + 1.18 * k / (near - 1)), r = (k % 2 ? 0.74 : 1) + (R() - 0.5) * 0.12;
      this.who[i].slot = [Math.cos(a) * 92 * r, 10 - Math.sin(a) * 40 * r + (R() - 0.5) * 4];
    }
    if (words) this.words = el('div', { class: 'last-words' + (calm ? ' calm' : '') }, el('span', { text: words[0] }), el('b', { text: words[1] }));
  }
  start(o = {}) {
    this.then = o.then || (() => {});
    const go = () => {
      if (this.off || !this.c.isConnected) return;
      this.size(); this.c.classList.add('up'); if (this.words) this.c.after(this.words);
      let last = performance.now(), past = 0; this.up = true;
      const { E } = this, frame = () => {
        if (this.off || !this.c.isConnected) return;
        const now = performance.now(); past += Math.min(0.25, (now - last) / 1000); last = now;
        const turned = this.c.clientWidth !== this.W || this.c.clientHeight !== this.H; if (turned) this.size();
        if (this.calm) { this.t = past; if (turned || !this.drawn) { this.drawn = true; this.draw(99); } if (past >= STAYS * (this.alone ? 2 : 1)) this.settle(); setTimeout(frame, 120); return; }
        this.t = past + this.jump; const rest = this.t > E.score + 26;
        if (turned || !rest) { this.draw(this.t); this.hear(this.t); }
        if (this.t >= E.score) this.done();
        if (rest) setTimeout(frame, 600); else requestAnimationFrame(frame);
      };
      frame();
    };
    this.M.loading.then(() => { if (this.told) return; if (this.M.ready) go(); else this.done(); });
    setTimeout(() => { if (!this.up) this.done(); }, 3000);
  }
  done() { if (this.told) return; this.told = true; if (this.words) this.words.classList.add('go'); this.then(); }
  hurry() {
    if (this.t < SOON) return;
    if (this.calm) { this.settle(); return; }
    if (this.t < this.E.sink[0]) { this.jump += this.E.sink[0] - this.t; this.hurried = true; } if (this.words) this.words.classList.add('go');
  }
  settle() {
    if (this.settled) return; this.settled = true; if (this.alone) { this.done(); return; }
    if (this.words) this.words.classList.add('go'); this.c.style.transition = 'opacity .4s ease'; this.c.style.opacity = 0;
    setTimeout(() => { if (this.off) return; this.sunk = true; this.draw(99); this.c.style.opacity = ''; this.done(); }, 420);
  }
  stop() { this.off = true; if (this.fire) { loopStop('fire'); this.fire = false; } if (this.words) this.words.remove(); }
  size() {
    const W = this.c.clientWidth, H = this.c.clientHeight, q = Math.min(window.devicePixelRatio || 1, 2);
    this.W = W; this.H = H; this.q = q; this.c.width = Math.round(W * q); this.c.height = Math.round(H * q);
    this.sat = parseFloat(getComputedStyle(this.c).scrollMarginTop) || 0;
    this.K = clamp(this.full().s * 1.22 * q, 0.6, 1.5); this.back = sheet(PIC.w * this.K, PIC.h * this.K); this.rock = null; this.still = false;
  }
  full() {
    const { W, H } = this; if (W > H) { const s = Math.max(H / 900, W / (PIC.w + 2 * SIDE)); return { s, x: 460, top: 1184 - H / s }; }
    const s = Math.max(H / PIC.h, W / PIC.w); return { s, x: 460, top: Math.max(0, (PIC.h - H / s) * 0.5) };
  }
  score() {
    const { W, H } = this;
    if (W > H && H <= 500) { const s = Math.max(this.full().s, 0.75 * W / (PIC.w + SIDE - 494)); return { s, x: 494 + 0.25 * W / s, top: Math.max(0, PEAK - 40 / s) }; }
    const s = W > H ? this.full().s : Math.max(W / PIC.w, 0.424), top = Math.max(46, this.sat + 16); return { s, x: 460, top: Math.max(0, PEAK - top / s) };
  }
  near() { const f = this.full(), s = f.s * 1.22; return { s, x: this.whole ? 640 : 494, top: Math.max(0, 372 - 0.4 * this.H / s) }; }
  cam(t) {
    if (this.held) return this.held;
    if (this.calm) return this.inside(this.sunk ? this.score() : this.full());
    const a = this.near(), b = this.full(), c = this.score(), k = ease(span(EVE.off - 0.5, EVE.down - 0.9, t)), j = this.alone ? 0 : ease(span(...this.E.sink, t));
    const m = (p, q, f) => ({ s: p.s * (q.s / p.s) ** f, x: mix(p.x, q.x, f), top: mix(p.top, q.top, f) });
    const v = m(m(a, b, k), c, j); v.s *= 1 + 0.012 * Math.exp(-t / 3); return this.inside(v);
  }
  inside(v) { const half = this.W / 2 / v.s, over = half > PIC.w / 2 ? SIDE : 0; return { ...v, x: half > PIC.w / 2 + over ? 460 : clamp(v.x, half - over, PIC.w + over - half) }; }

  torch(q, t) {
    const n = this.n - this.ring, gap = this.way.len / Math.max(1, n), total = this.way.len + gap * 0.2;
    const u = this.calm ? 1 : span(EVE.off, EVE.down, t), run = u < 0.12 ? u * u / 0.24 : u > 0.88 ? 0.94 - (1 - u) ** 2 / 0.24 : u - 0.06, k = run / 0.94;
    const lead = q.i < this.ring ? q.i * gap * 0.28 : this.ring * gap * 0.28 + (q.i - this.ring + 1 + q.g) * gap;
    const s = -lead + (total + this.ring * gap * 0.28) * k, z0 = s < 0 ? 0 : 1;
    let p = this.way.at(Math.min(s, this.way.len)), on = q.i === 0 ? ease(span(EVE.lit, EVE.lit + 0.5, t)) : z0 * ease(s / (gap * 0.35));
    const sway = q.w * sizeAt(p[1]) * (0.6 + 0.4 * Math.sin(s * 0.045 + q.ph));
    let x = p[0] + sway, y = p[1];
    if (q.slot) { const over = s - this.way.len + 26, j = this.calm ? 1 : ease(over / (gap * 0.28 * (this.ring - q.i) + 42)); if (over > 0 || this.calm) { x = mix(x, FOOT[0] + q.slot[0], j); y = mix(y, FOOT[1] + 10 + q.slot[1], j); } }
    return { x, y, z: sizeAt(y), on: this.calm ? 1 : on, going: u > 0 && u < 1 };
  }

  draw(t) {
    const g = this.c.getContext('2d'), { W, H, q } = this, v = this.cam(t), X = x => W / 2 + (x - v.x) * v.s, Y = y => (y - v.top) * v.s;
    const lit = this.calm || t >= EVE.light[1] ? 1 : mix(EVE.from, 0.999, ease(span(...EVE.light, t)));
    if (!this.still) {
      const b = this.back.getContext('2d'); b.setTransform(this.K, 0, 0, this.K, 0, 0); b.clearRect(0, 0, PIC.w, PIC.h); b.imageSmoothingQuality = 'high';
      keep(() => this.M.draw(b, PIC.w, PIC.h, this.K, 0, 0, lit, 1), null, []);
      if (lit >= 1) {
        this.still = true;
        if (this.whole) { const r = this.rock = sheet(PIC.w * this.K, PIC.h * this.K), x = r.getContext('2d'); x.setTransform(this.K, 0, 0, this.K, 0, 0); x.imageSmoothingQuality = 'high'; for (const n of ['far', 'mid', 'near']) this.M.layer(x, n, false, PIC.w, PIC.h, 0, 0); }
      }
    }
    g.setTransform(q, 0, 0, q, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H); g.imageSmoothingQuality = 'high';
    const sky = this.rock ? (this.calm ? 1 : ease(span(4.4, 8, t))) : 0, x0 = X(0), x1 = X(PIC.w);
    const all = () => { g.drawImage(this.back, 0, 0, PIC.w, PIC.h); if (sky > 0) { this.M.aurora(g, PIC.w, PIC.h, t * 0.8 + 3, 0, sky * 0.85, 1); g.globalAlpha = 1; g.drawImage(this.rock, 0, 0, PIC.w, PIC.h); } };
    const lay = (x, way) => { g.save(); g.translate(x, Y(0)); g.scale(way * v.s, v.s); if (x0 > 0 || x1 < W) { g.beginPath(); g.rect(0, 0, PIC.w, PIC.h); g.clip(); } all(); g.restore(); };
    if (x0 > 0) lay(x0 + 1, -1); if (x1 < W) lay(x1 + PIC.w * v.s - 1, -1); lay(x0, 1);
    for (const [x, to] of [[x0, X(-SIDE)], [x1, X(PIC.w + SIDE)]]) if (x > 0 && x < W) { const m = g.createLinearGradient(x, 0, to, 0); m.addColorStop(0, 'rgba(16,22,44,0)'); m.addColorStop(0.5, 'rgba(16,22,44,.45)'); m.addColorStop(1, 'rgba(16,22,44,.94)'); g.fillStyle = m; g.fillRect(Math.min(x, to < x ? 0 : x), 0, to < x ? x : W - x, H); }
    const dark = this.calm ? 1 : mix(0.3, 1, ease(span(0.6, 4.8, t)));
    if (dark > 0) { g.globalCompositeOperation = 'multiply'; g.fillStyle = `color(srgb ${mix(1, 0.62, dark).toFixed(3)} ${mix(1, 0.6, dark).toFixed(3)} ${mix(1, 0.6, dark).toFixed(3)})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
    keep(this.fires, this, [g, t, v, X, Y]);
    const j = this.alone || this.held ? 0 : this.calm ? (this.sunk ? 1 : 0) : ease(span(...this.E.sink, t));
    if (j > 0) { const b = Math.min(mix(1.3, 0.513, j), Y(PIC.h) / H), a = Math.min(mix(1, 0.238, j), b - 0.275), m = g.createLinearGradient(0, 0, 0, H * 1.3), at = f => clamp(f / 1.3, 0, 1); m.addColorStop(at(a), 'rgba(0,0,0,1)'); m.addColorStop(at(mix(a, b, 0.254)), 'rgba(0,0,0,.6)'); m.addColorStop(at(mix(a, b, 0.588)), 'rgba(0,0,0,.2)'); m.addColorStop(at(b), 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  }

  fires(g, t, v, X, Y) {
    const G = glow(), T = this.who.map(q => ({ q, ...this.torch(q, t) })).filter(p => p.on > 0), s = v.s;
    const up = this.calm ? 1 : ease(span(EVE.hers, EVE.hers + 0.7, t)), burn = p => (0.86 + 0.1 * Math.sin(t * p.q.f + p.q.ph) + 0.06 * Math.sin(t * 23 + p.q.ph * 3)) * (1 + 0.28 * up * (1 - 0.6 * ease(span(EVE.hers + 0.9, EVE.hers + 2.4, t))));
    const hers = { q: { f: 11, ph: 2, tone: 0 }, x: FOOT[0], y: FOOT[1] + 20, z: 1.2, on: up, her: true };
    g.globalCompositeOperation = 'lighter';
    for (const p of [...T, ...(up > 0 ? [hers] : [])]) { const r = (p.q.slot || p.her ? 48 : 30 + 34 * p.z ** 0.8) * (p.q.slot || p.her ? p.z : 0.42 + 0.58 * p.z) * s, b = burn(p) * p.on; g.globalAlpha = clamp((p.q.slot ? 0.34 : 0.5) * b, 0, 1); g.drawImage(G.pool, X(p.x) - r * 1.25, Y(p.y) - r * 0.62, r * 2.5, r * 1.3); }
    const come = this.calm ? 1 : ease(span(EVE.down - 0.9, EVE.hers + 0.8, t)); if (come > 0) { const r = 250 * s; g.globalAlpha = 0.3 * come; g.drawImage(G.pool, X(FOOT[0]) - r, Y(FOOT[1]) - r * 0.42, r * 2, r * 0.84); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    this.flags(g, t, X, Y, s, T, burn);
    const all = [...T, hers].sort((a, b) => a.y - b.y);
    for (const p of all) this.person(g, X(p.x), Y(p.y), p.z * s, p, t, up);
    g.globalCompositeOperation = 'lighter';
    for (const p of all) {
      if (!(p.on > 0.01)) continue;
      const z = p.z * s, b = burn(p), hold = p.hold || [0, 0], x = X(p.x) + hold[0], y = Y(p.y) + hold[1], r = 15 * Math.max(z, 0.2) * (0.7 + 0.3 * b) * (this.bold || 1);
      g.globalAlpha = clamp(p.on * b, 0, 1); g.drawImage(G.halo, x - r, y - r, r * 2, r * 2);
      if (p.q.i === 0 || p.her) { const f = t - (p.her ? EVE.hers : EVE.lit); if (f > 0 && f < 0.9 && !this.calm) { const R = r * (2.2 + 2.6 * f); g.globalAlpha = 0.7 * (1 - f / 0.9) ** 1.5; g.drawImage(G.halo, x - R, y - R, R * 2, R * 2); } }
      const h = Math.max(1.5, 5.4 * z * (0.85 + 0.3 * Math.sin(t * (p.q.f + 5) + p.q.ph))), w = Math.max(0.8, 1.9 * z), lean = 1.2 * z * Math.sin(t * 7 + p.q.ph);
      g.globalAlpha = p.on; g.fillStyle = '#ffe9b4'; g.beginPath(); g.moveTo(x - w, y + 0.6 * z); g.quadraticCurveTo(x - w * 0.9, y - h * 0.4, x + lean, y - h); g.quadraticCurveTo(x + w * 1.1, y - h * 0.3, x + w, y + 0.6 * z); g.quadraticCurveTo(x, y + 1.8 * z, x - w, y + 0.6 * z); g.fill();
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  person(g, x, y, z, p, t, up) {
    const h = 15 * z, her = p.her, lift = her ? mix(0.62, 1.16, up) : mix(0.92, 1.1, up * (p.q.slot ? 1 : 0)), side = p.q.i % 2 ? 1 : -1;
    p.hold = [side * h * (her ? 0.3 : 0.36), -h * lift];
    if (h < 2.2 && !her) return;
    if (!her && p.on < 0.5) return;
    const lean = side * h * 0.03, sh = y - h * 0.68, hip = y - h * 0.36, dark = her ? '#131a2b' : p.q.tone > 0.6 ? '#141b2e' : p.q.tone > 0.3 ? '#1d1a2a' : '#101a2c';
    g.save(); g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = 'rgba(6,10,20,.75)'; g.lineWidth = Math.max(0.45, h * 0.045); g.beginPath(); g.moveTo(x - h * 0.27, y + h * 0.045); g.lineTo(x + h * 0.2, y - h * 0.005); g.moveTo(x - h * 0.17, y + h * 0.085); g.lineTo(x + h * 0.3, y + h * 0.03); g.stroke();
    g.strokeStyle = dark; g.lineWidth = Math.max(0.6, h * 0.105); g.beginPath(); g.moveTo(x - h * 0.055, y); g.lineTo(x - h * 0.035, hip); g.moveTo(x + h * 0.06, y); g.lineTo(x + h * 0.035, hip); g.stroke();
    const coat = her ? '#b93728' : p.q.tone > 0.66 ? '#26314a' : p.q.tone > 0.33 ? '#372b3c' : '#1f2b42';
    g.fillStyle = coat; g.beginPath(); g.moveTo(x - h * 0.1, y - h * 0.3); g.quadraticCurveTo(x - h * 0.125 + lean, y - h * 0.5, x - h * 0.125 + lean, sh); g.quadraticCurveTo(x + lean, sh - h * 0.09, x + h * 0.125 + lean, sh); g.quadraticCurveTo(x + h * 0.125 + lean, y - h * 0.5, x + h * 0.1, y - h * 0.3); g.closePath(); g.fill();
    g.strokeStyle = coat; g.lineWidth = Math.max(0.55, h * 0.08); g.beginPath(); g.moveTo(x + side * h * 0.09 + lean, sh + h * 0.03); g.lineTo(x + p.hold[0] * 0.95, y + p.hold[1] + h * 0.2); g.stroke();
    g.strokeStyle = '#2a1d14'; g.lineWidth = Math.max(0.45, h * 0.05); g.beginPath(); g.moveTo(x + p.hold[0] * 0.92, y + p.hold[1] + h * 0.28); g.lineTo(x + p.hold[0], y + p.hold[1]); g.stroke();
    g.fillStyle = her ? '#e8dfd2' : dark; g.beginPath(); g.arc(x + lean * 1.4, y - h * 0.84, h * 0.105, 0, 7); g.fill();
    if (h > 5 && p.on > 0.3) { g.strokeStyle = `rgba(255,178,104,${(0.75 * p.on).toFixed(2)})`; g.lineWidth = Math.max(0.4, h * 0.035); g.beginPath(); g.arc(x + lean * 1.4, y - h * 0.84, h * 0.095, side > 0 ? -1.3 : 1.85, side > 0 ? 1.3 : 4.45); g.stroke(); g.beginPath(); g.moveTo(x + side * h * 0.115 + lean, sh + h * 0.02); g.lineTo(x + side * h * 0.09, y - h * 0.32); g.stroke(); }
    g.restore();
  }

  flags(g, t, X, Y, s, T, burn) {
    const order = this.P.map((p, i) => i).filter(i => this.list[i] && this.list[i].done).sort((a, b) => this.P[a][1] - this.P[b][1]);
    for (const i of order) {
      const [px, py] = this.P[i], z = sizeAt(py), x = X(px), y = Y(py); let l = 0;
      for (const p of T) { const d = Math.hypot(p.x - px, (p.y - py) * 1.5) / (52 * z); if (d < 1) l += (1 - d) ** 1.4 * burn(p) * p.on; }
      l = clamp(l, 0, 1); const B = this.bold || 1, h = 24 * z ** 0.72 * s * B, w = 14.5 * z ** 0.72 * s * B, m = METAL[this.list[i].medal] || '#ffffff', b = this.calm ? 0 : Math.sin(t * 2.4 + i * 1.3);
      g.strokeStyle = `rgba(${Math.round(mix(26, 120, l))},${Math.round(mix(34, 92, l))},${Math.round(mix(58, 70, l))},.95)`; g.lineWidth = Math.max(0.6, 1.5 * z ** 0.72 * s); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke();
      const flag = () => { const y0 = y - h + 0.4, f = h * 0.44; g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + w * 0.5, y0 + b * 1.1 * s, x + w, y0 + f * 0.46 + b * s); g.quadraticCurveTo(x + w * 0.5, y0 + f * 0.74 + b * 1.1 * s, x, y0 + f); g.closePath(); };
      flag(); g.fillStyle = m; g.fill(); g.fillStyle = `rgba(14,22,46,${(0.62 * (1 - l) * this.night(t)).toFixed(3)})`; g.fill();
      if (l > 0.02) { g.fillStyle = `rgba(255,196,120,${(0.34 * l).toFixed(3)})`; g.fill(); }
    }
  }
  night(t) { return this.calm ? 1 : mix(0.4, 1, ease(span(0.2, 2.8, t))); }

  hear(t) {
    if (this.calm) return;
    const once = (k, at, f) => { if (t >= at && !this.said[k]) { this.said[k] = true; if (!this.hurried) f(); } };
    once('catch', EVE.lit - 0.05, () => sfx('torch', { gain: 0.65 }));
    if (t > EVE.off && t < this.E.score + 12) { this.fire = true; loopAt('fire', (0.25 + 0.75 * ease(span(EVE.off, EVE.down, t))) * (1 - 0.72 * ease(span(...this.E.sink, t))) * (1 - ease(span(this.E.score + 4, this.E.score + 11, t))), mix(1500, 5200, ease(span(EVE.off, EVE.down, t))), 0.4); }
    once('cheer', EVE.down - 0.6, () => sfx('cheer', { gain: 0.75, lp: 1500 }));
    once('bells', EVE.down - 0.2, () => sfx('cowbell', { gain: 0.65, lp: 2600 }));
    once('hers', EVE.hers - 0.05, () => sfx('torch', { gain: 0.8, rate: 0.9 }));
  }
}

export async function nightPicture(list, K = 1) {
  const E = new Evening({ courses: list, whole: true, calm: true, alone: true }); await E.M.loading; if (!E.M.ready) return null;
  E.W = PIC.w; E.H = PIC.h; E.q = K; E.K = clamp(K, 0.6, 1.5); E.held = { s: 1, x: 460, top: 0 }; E.bold = 1.5;
  E.c.width = Math.round(PIC.w * K); E.c.height = Math.round(PIC.h * K); E.back = sheet(PIC.w * E.K, PIC.h * E.K); E.draw(99);
  return E.c;
}
