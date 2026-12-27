import { el } from '../core/util.js';
import { store } from '../core/store.js';
import { play as sfx } from '../core/sfx.js';
import { STEER, WIDE } from './slalomhill.js';
import { steer, follow } from './slalomski.js';
import { Climb } from './slalomwinter.js';
import { keep } from './slalompalette.js';

export const FIRST = { look: 'led', lead: 'thumb', score: 'grow', words: 'later', way: 'once', help: 'line', back: 'place', pause: 'pill', keep: 'card', sound: true };
export function setFirst(o = {}) { for (const k of Object.keys(FIRST)) if (typeof o[k] === typeof FIRST[k]) FIRST[k] = o[k]; return FIRST; }
try {
  const h = typeof location !== 'undefined' ? decodeURIComponent('') : '', m = h.match(/[#&]first=(\{[^}]*\})/);
  if (m) setFirst(JSON.parse(m[1]));
} catch {  }
export const firstOn = k => FIRST.look === 'led' && !['none', 'all', 'now', 'snow', 'bare', false].includes(FIRST[k]);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));


export const LEAD = { gates: 2, again: 2, slide: 14, own: 3, in: 0.3, ease: 7 };
const KEY = 'first:slid';
export const leadWanted = (finished = 0) => firstOn('lead') && STEER.mode === 'move' && !store.get(KEY, store.get('flow:coached', false) || finished > 0);
export const leadBegins = () => { if (store.get(KEY, null) == null) store.set(KEY, false); };

export class Lead {
  constructor(game, S) {
    this.game = game; this.S = S; this.on = FIRST.lead !== 'missed'; this.left = LEAD.gates; this.miss = 0; this.own = 0; this.slid = -9; this.aim = null; this.v = 0; this.gone = false; this.seen = false; this.owed = null;
    leadBegins();
    this.dot = el('div', { class: 'slf-dot' }, el('i', { class: 'slf-tail' }), el('div', { class: 'slc-dot' }, el('span', { class: 'slc-ring' })));
    this.n = el('div', { class: 'slf-lead', role: 'img', 'aria-label': 'Slide your thumb left and right to steer' }, el('div', { class: 'slc-track' }), el('i', { class: 'slc-chev l' }), el('i', { class: 'slc-chev r' }), this.dot);
    game.wrap.append(this.n);
  }
  tick(dt) {
    const S = this.S, o = this.owed;
    if (o) { const k = o.by * Math.min(1, dt * 4); if (this.game.drag !== o.d || Math.abs(o.by) < 0.3) this.owed = null; else { o.d.x0 -= k; o.by -= k; } }
    if (this.gone || S.ended) { this.drop(); return; }
    if (!this.on) return;
    if (S.down > 0) { this.aim = null; return; }
    const want = clamp(follow(S), 4, WIDE - 4), was = this.aim ?? S.tx;
    this.aim = was + (want - was) * Math.min(1, dt * LEAD.ease);
    this.v += ((this.aim - was) / Math.max(dt, 1e-3) - this.v) * Math.min(1, dt * 10);
    steer(S, this.aim);
  }
  gate(made, soon = false) {
    if (this.gone) return;
    if (this.on) { if (--this.left <= 0) this.rest(); return; }
    const S = this.S, sliding = S.time - this.slid < 3;
    if (made && sliding) { this.miss = 0; if (++this.own >= LEAD.own) { store.set(KEY, true); this.drop(); } return; }
    if (made) return;
    this.own = 0;
    if (++this.miss >= (soon ? 1 : LEAD.again) + (sliding ? 1 : 0)) { this.miss = 0; this.left = LEAD.gates; this.aim = null; this.on = true; }
  }
  rest() {
    this.on = false; this.v = 0;
    const d = this.game.drag; if (d) { d.x0 = d.at; d.tx0 = this.S.tx; d.c0 = this.S.carry || 0; d.off = 0; }
  }
  moved(d, x) {
    if (this.gone) return false;
    if (Math.abs(x - (d.lead0 ?? (d.lead0 = d.x0))) < LEAD.slide) return this.on;
    this.slid = this.S.time;
    if (this.on) { if (this.seen) { this.rest(); d.x0 = x; this.owed = { d, by: x - d.lead0 }; } else { this.on = false; this.v = 0; } }
    return false;
  }
  show(unit, w, h, mirror) {
    const S = this.S, on = this.on && S.time > LEAD.in && !(S.down > 0) && !this.game.loop.held;
    this.n.classList.toggle('on', on);
    if (!on) return;
    this.seen = true;
    const m = mirror ? -1 : 1, x = clamp(m * ((this.aim ?? S.tx) - WIDE / 2) * unit / STEER.ratio, -w * 0.36, w * 0.36), d = this.game.drag;
    const base = Math.round(h * 0.73), y = d && d.y != null && Math.abs(d.y - base) < 78 ? Math.min(base, d.y) - 96 : base;
    if (this.y == null || Math.abs(y - this.y) > 1) { this.y = y; this.n.style.top = y + 'px'; }
    this.dot.style.transform = `translate(${x.toFixed(1)}px, ${(9 - 15 * (x / (w * 0.36)) ** 2).toFixed(1)}px)`;
    const v = clamp(m * this.v * unit / STEER.ratio / 170, -1, 1);
    this.dot.style.setProperty('--v', v.toFixed(3));
    this.n.classList.toggle('left', v < -0.12); this.n.classList.toggle('right', v > 0.12);
  }
  drop() { if (this.gone) return; this.gone = true; this.n.classList.remove('on'); setTimeout(() => this.n.remove(), 400); }
}


export const GROW = { stats: 2, next: 3, words: 3, all: 10 };
const MEANS = { clean: 'Clean: every gate, and no falls', smooth: 'Smooth: no big skid, and no flag hit hard', style: 'Style: a trick off every jump' };
export function growth(n, got, { old = false, met = store.get('first:met', []), save = true } = {}) {
  if (!firstOn('score') || old || n >= GROW.all) return null;
  const known = new Set(Array.isArray(met) ? met : []);
  let fresh = null;
  if (n >= 2) fresh = ['clean', 'smooth', 'style', 'ribbons'].find(id => got.includes(id) && !known.has(id)) || null;
  if (fresh) { known.add(fresh); if (save) store.set('first:met', [...known]); }
  return { stats: n >= GROW.stats, next: n >= GROW.next, badges: n >= 2 ? known : new Set(), means: MEANS[fresh] || '' };
}


export const WAY = { near: 0.95, plant: 0.95, away: 1.75, back: 1.7, draw: 2.0, climb: 1.5, close: 2.45, stay: 5.2, calm: 2.6, run: { draw: 1.25, back: 1.5, stay: 4.0 } };
const RUN_INK = [null, '#2f6fb0', '#1c2633', '#1c2633'];

let made = null;
const Way = () => made || (made = class extends Climb {
  constructor(courses, o) { super(courses, { kind: o.kind, lit: o.lit }); this.o = o; this.next = -1; this.trail = 1.9; }
  start(top) {
    super.start(top);
    const { plant, stretch } = this.o, first = !stretch.length;
    this.when = this.list.map((c, i) => (i === plant ? WAY.plant : c.done ? -9 : 0));
    this.reveal = plant >= 0 && first ? t => (this.list.length - 1) * ease((t - WAY.draw) / WAY.climb) - 0.01 : null;
    this.glow = first ? null : (q, t) => { const i = stretch.indexOf(q); return i < 0 ? 0 : ease((t - WAY.run.draw - i * 0.13) / 0.4); };
    return this;
  }
  size() {
    const W = this.W, ok = super.size(); if (!ok || (W === this.W && this.F)) return ok;
    this.F = this.c.parentNode.clientHeight || this.H; this.c.height = Math.round(this.F * this.px); this.c.style.height = this.F + 'px';
    this.low = Math.round(Math.min(clamp((this.F - this.H) * 0.3, 0, Math.max(0, this.up)), (this.o.floor || this.F) - this.H - 62)); return true;
  }
  view(t) {
    const { from, calm, plant, stretch } = this.o, rest = [1, 0, this.low]; if (calm) return rest;
    const k = from.s / this.s, x = this.W / 2, a = [k, x - x * k, from.top - this.top * k], mix = (A, B, f) => A.map((v, i) => v + (B[i] - v) * f);
    if (stretch.length) return mix(a, rest, ease(t / WAY.run.back));
    const p = this.spot(this.P[Math.max(0, plant)]), z = WAY.close + 0.05 * clamp((t - WAY.near) / 0.8, 0, 1), near = [z, x - p[0] * z, this.H * 0.84 - p[1] * z];
    return t < WAY.near ? mix(a, near, ease(t / WAY.near)) : mix(near, rest, ease((t - WAY.away) / WAY.back));
  }
  draw() {
    const g = this.c.getContext('2d'), { W, H, F, px, s, t } = this, [z, x, y] = this.view(t), w = 920 * s, h = 1300 * s;
    g.setTransform(px, 0, 0, px, 0, 0); g.clearRect(0, 0, W, F);
    if (this.sky.ready) {
      if (!this.back) {
        const c = this.back = document.createElement('canvas'), q = c.getContext('2d'); this.wide = Math.max(W, w); c.width = Math.round(this.wide * px); c.height = Math.round(h * px); q.setTransform(px, 0, 0, px, 0, 0); q.imageSmoothingQuality = 'high';
        keep(() => { q.scale(this.wide / w, 1); this.sky.draw(q, w, h, px, 0, 0, this.lit, 1); }, null, []);
        this.born = t;
      }
      g.setTransform(px * z, 0, 0, px * z, px * x, px * y); g.imageSmoothingQuality = 'high';
      g.drawImage(this.back, W / 2 - this.wide / 2, -this.up, this.wide, h);
    }
    g.setTransform(px * z, 0, 0, px * z, px * x, px * y);
    keep(this.flags, this, [g]); keep(this.puff, this, [g]);
    g.setTransform(px, 0, 0, px, 0, 0); g.globalCompositeOperation = 'destination-in';
    const b = Math.min(H + this.low, (h - this.up) * z + y), m = g.createLinearGradient(0, 0, 0, b); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(1 - 96 / b, 'rgba(0,0,0,1)'); m.addColorStop(1 - 34 / b, 'rgba(0,0,0,.34)'); m.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = m; g.fillRect(0, 0, W, F); g.globalCompositeOperation = 'source-over';
  }
  puff(g) {
    const { plant, calm } = this.o, u = (this.t - WAY.plant - 0.1) / 0.75; if (plant < 0 || calm || u <= 0 || u >= 1) return;
    const [x, y] = this.spot(this.P[plant]);
    for (let i = 0; i < 11; i++) { const a = -Math.PI * (0.06 + 0.88 * ((i * 0.618) % 1)), v = 9 + 9 * ((i * 0.37) % 1), d = v * (1 - (1 - u) ** 2); g.globalAlpha = 0.95 * (1 - u) ** 0.8; g.fillStyle = i % 3 ? '#ffffff' : '#dfe9f8'; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8 + 9 * u * u, (1.5 - 0.7 * u) * (0.6 + 0.6 * ((i * 0.77) % 1)), 0, 7); g.fill(); }
    g.globalAlpha = 1;
  }
});

export function wayUp(box, o) {
  const run = o.stretch.length > 0, way = new (Way())(o.courses, o), top = Math.max(96, (o.sat || 0) + 66), layer = el('div', { class: 'slf-way' + (run ? ' run' : '') + (o.calm ? ' calm' : '') });
  const cap = el('div', { class: 'slf-cap', 'aria-live': 'polite' }, el('b', { text: o.words[0] }), el('span', { text: o.words[1] }));
  const m = document.querySelector('.sl-pause'), r = m && m.getBoundingClientRect(); if (r && r.height) o.floor = r.top - box.getBoundingClientRect().top - 4;
  layer.append(way.c, cap); box.append(layer); way.start(top);
  requestAnimationFrame(() => {
    if (way.size()) cap.style.top = `${way.H + way.low - 6}px`;
    void layer.offsetWidth; box.classList.add('way'); layer.classList.add('on');
  });
  if (firstOn('sound') && !o.calm) {
    if (o.plant >= 0) { sfx('poletick', { delay: WAY.plant + 0.12, gain: 1.1, rate: 0.72, lp: 3600 }); sfx('plop1', { delay: WAY.plant + 0.16, gain: 0.5, rate: 0.8, lp: 1500 }); }
    o.stretch.forEach((_, i) => sfx('poletick', { delay: WAY.run.draw + 0.1 + i * 0.13, gain: 0.5, rate: 1 + 0.05 * i, lp: 5200 }));
  }
  return new Promise(done => {
    let over = false; const go = () => { if (over) return; over = true; clearTimeout(t); done(); };
    const t = setTimeout(go, (o.calm ? WAY.calm : run ? WAY.run.stay : WAY.stay) * 1000);
    setTimeout(() => layer.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); go(); }), 250);
  });
}
export const wayWords = (kind, run, next) => (kind === 'first' ? ['Your first flag', 'One for every course, up and over the top'] : [/^The /.test(run) ? run : `The ${run} is open`, next ? `Next: ${next}` : '']);
export const wayInk = r => RUN_INK[r] || '#2f6fb0';


const SHARE = '<svg viewBox="0 0 20 20" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 8H5.2v8.6h9.6V8H13"/><path d="M10 12V2.8M7.2 5.4 10 2.6l2.8 2.8"/></svg>';
const PLUS = '<svg viewBox="0 0 20 20" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><rect x="3.4" y="3.4" width="13.2" height="13.2" rx="3.4"/><path d="M10 6.9v6.2M6.9 10h6.2"/></svg>';
export function keepNote() {
  const s = (svg, text) => el('span', { class: 'slf-step' }, el('i', { html: svg }), text);
  return el('p', { class: 'slf-keep' }, el('b', { text: 'To keep it:' }), s(SHARE, 'Share'), el('em', { text: 'then' }), s(PLUS, 'Add to Home Screen'));
}
