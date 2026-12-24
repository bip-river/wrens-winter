import { el, fmtNum } from '../core/util.js';
import { play as sfx } from '../core/sfx.js';
import { keep } from './slalompalette.js';
import { Summit } from './slalomsummit.js';
import { medalSvg, diamondSvg } from './slalomcards.js';
import { ALBUM, cardRow, album, cardOpen } from './slalomalbum.js';

const calm = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
export const METAL = [null, '#c26f38', '#a3b4ca', '#f0b02c', '#7fdcf4'];
const SHEEN = [null, '#e9a878', '#f4f8fc', '#ffe28a', '#e2fbff'];

const UP = [[452, 1128], [492, 1084], [430, 1030], [398, 978], [470, 930], [512, 880], [438, 838], [396, 786], [452, 738], [404, 690], [352, 640], [372, 588], [414, 542], [438, 482], [476, 424], [522, 366]];
const OVER = [[552, 420], [592, 490], [640, 548], [694, 596], [742, 652], [772, 716], [834, 760], [862, 828]];
function along(P, n, from = 0) {
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const all = L[L.length - 1];
  return Array.from({ length: n }, (_, k) => { const d = all * (from ? (k + 1) / n : k / Math.max(1, n - 1)); let i = 1; while (i < P.length - 1 && L[i] < d) i++; const f = (d - L[i - 1]) / (L[i] - L[i - 1]); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f]; });
}
export const places = n => [...along(UP, Math.min(24, n)), ...(n > 24 ? along([UP[UP.length - 1], ...OVER], n - 24, 1) : [])];

export class Climb {
  constructor(courses, { dark = false, kind = dark ? 'moon' : 'day', lit = 1, done = false, onPick = () => {} } = {}) {
    this.list = courses; this.onPick = onPick; this.at = null; this.t = 0; this.last = 0; this.dark = kind !== 'day'; this.lit = lit; this.pick = null; this.pop = courses.map(() => 0);
    this.P = places(courses.length); this.next = done ? -1 : courses.findIndex(c => !c.done);
    this.c = el('canvas', { class: 'wt-hill', role: 'img', 'aria-label': `${courses.filter(c => c.done).length} of ${courses.length} courses finished` });
    this.sky = new Summit(kind); this.sky.loading.then(() => { this.stale = true; });
    let down = null;
    const near = e => { const r = this.c.getBoundingClientRect(), x = e.clientX - r.x, y = e.clientY - r.y; let b = null, bd = 44; this.P.forEach((p, i) => { const [px, py] = this.spot(p), d = Math.hypot(px - x, (py - 5 - y) * 0.9); if (d < bd) { bd = d; b = i; } }); return b; };
    const set = i => { if (i === this.pick) return; this.pick = i; this.stale = true; this.onPick(i == null ? null : this.list[i], i); if (i != null) sfx('poletick', { gain: ALBUM.sound ? 0.8 : 0, rate: 0.9 + 0.012 * i, lp: 5200 }); };
    this.c.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, was: this.pick }; const i = near(e); set(i === down.was && i != null ? null : i); });
    this.c.addEventListener('pointermove', e => { if (down && Math.abs(e.clientX - down.x) > 6) { const i = near(e); if (i != null) set(i); } });
    for (const n of ['pointerup', 'pointercancel']) this.c.addEventListener(n, () => { down = null; });
  }
  spot([x, y]) { const s = this.s; return [this.W / 2 + (x - 460) * s, y * s - this.up]; }
  size() {
    const W = this.c.parentNode ? this.c.parentNode.clientWidth : 0; if (!W || (W === this.W && this.px)) return !!W;
    this.W = W; this.s = Math.min(W, 520) / 860; this.up = 358 * this.s - this.top; this.H = Math.round(1128 * this.s - this.up + 74); this.px = Math.min(3, devicePixelRatio || 1);
    this.c.width = Math.round(W * this.px); this.c.height = Math.round(this.H * this.px); this.c.style.height = this.H + 'px'; this.back = null; return true;
  }
  start(top = 118) {
    this.top = top; const still = calm(), n = this.list.filter(c => c.done).length, gap = Math.min(0.075, 1.5 / Math.max(1, n));
    let k = 0; this.when = this.list.map(c => (c.done ? 0.35 + gap * k++ : 0));
    const step = ms => {
      if (!this.c.isConnected) { if (this.t > 0) return; requestAnimationFrame(step); return; }
      if (!this.size()) { requestAnimationFrame(step); return; }
      const dt = this.last ? Math.min(0.05, (ms - this.last) / 1000) : 0; this.last = ms; this.t = still ? 9 : this.t + dt;
      const sc = this.c.closest('.dialog'), seen = (!sc || sc.scrollTop < this.H) && !cardOpen();
      if (seen) { const busy = this.t < 0.35 + gap * n + 0.8 || !still; if (busy || this.stale) { this.stale = false; this.draw(); } }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    return this;
  }
  draw() {
    const g = this.c.getContext('2d'), { W, H, px, s, t } = this;
    g.setTransform(px, 0, 0, px, 0, 0); g.clearRect(0, 0, W, H);
    if (this.sky.ready) {
      if (!this.back) {
        const c = this.back = document.createElement('canvas'); c.width = this.c.width; c.height = this.c.height; const q = c.getContext('2d'); q.setTransform(px, 0, 0, px, 0, 0); q.imageSmoothingQuality = 'high';
        keep(() => {
          const w = 920 * s, h = 1300 * s; q.save(); q.translate(W / 2 - w / 2, -this.up); if (W > w) { q.save(); q.translate(w / 2 - W / 2, 0); q.scale(W / w, 1); this.sky.draw(q, w, h, px, 0, 0, this.lit, 1); q.restore(); } else this.sky.draw(q, w, h, px, 0, 0, this.lit, 1); q.restore();
          q.globalCompositeOperation = 'destination-in'; const m = q.createLinearGradient(0, 0, 0, H); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(1 - 150 / H, 'rgba(0,0,0,1)'); m.addColorStop(1 - 46 / H, 'rgba(0,0,0,.28)'); m.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = m; q.fillRect(0, 0, W, H);
        }, null, []);
        this.born = t;
      }
      g.globalAlpha = calm() ? 1 : ease((t - this.born) / 0.35); g.drawImage(this.back, 0, 0, W, H); g.globalAlpha = 1;
    }
    keep(this.flags, this, [g]);
  }
  flags(g) {
    const { t, s } = this, P = this.P.map(p => this.spot(p)), D = this.dark, k0 = clamp(s / 0.4535, 0.8, 1.25);
    g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = D ? `rgba(210,226,250,${0.34 * (this.trail || 1)})` : `rgba(44,72,118,${0.3 * (this.trail || 1)})`; g.lineWidth = 1.3 * k0; g.setLineDash([0.1, 4.6 * k0]); const far = this.reveal ? Math.max(0, this.reveal(t)) : P.length - 1; if (far > 0) this.path(g, P, 0, far); else g.beginPath(); g.stroke(); g.setLineDash([]);
    let i = 0; while (i < P.length) { if (!this.list[i].done) { i++; continue; } let j = i; while (j + 1 < P.length && this.list[j + 1].done) j++; if (j > i) { const a = i, live = this.list.findIndex((c, q) => q > a && q <= j && t < this.when[q]), e = live < 0 ? j : Math.max(a, live - 1 + clamp((t - this.when[live - 1]) / Math.max(0.01, this.when[live] - this.when[live - 1]), 0, 1)); if (e > a) { for (const [w, c] of [[4.2, D ? 'rgba(6,16,34,.4)' : 'rgba(60,44,16,.16)'], [2.1, '#eab64a'], [0.8, 'rgba(255,246,214,.85)']]) { g.strokeStyle = c; g.lineWidth = w * k0; this.path(g, P, a, e); g.stroke(); } } } i = j + 1; }
    const order = P.map((_, q) => q).sort((a, b) => P[a][1] - P[b][1]);
    for (const q of order) {
      const [x, y] = P[q], c = this.list[q], sel = this.pick === q, far = clamp((P[q][1] - P[Math.min(23, P.length - 1)][1]) / (300 * k0), 0, 1), z = k0 * (0.78 + 0.32 * far);
      if (!c.done) {
        const up = this.reveal ? ease((this.reveal(t) - q + 0.6) / 0.6) : 1, lit = this.glow ? this.glow(q, t) : 0;
        if (up <= 0) continue;
        const nx = q === this.next && up >= 1, r = ((nx ? 3.1 : 2.1) * up + 1.5 * lit) * z;
        if (lit > 0) { g.globalAlpha = lit; g.fillStyle = D ? 'rgba(255,214,130,.34)' : 'rgba(255,255,255,.72)'; g.beginPath(); g.arc(x, y, r + 3.4 * z, 0, 7); g.fill(); g.globalAlpha = 1; }
        if (nx && !calm()) { const u = (t * 0.55) % 1; g.strokeStyle = D ? `rgba(255,214,130,${(0.8 * (1 - u)).toFixed(3)})` : `rgba(200,50,42,${(0.7 * (1 - u)).toFixed(3)})`; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, r + u * 11 * z, 0, 7); g.stroke(); }
        g.fillStyle = D ? 'rgba(8,18,36,.5)' : `rgba(40,62,100,${0.3 * (this.trail || 1)})`; g.beginPath(); g.arc(x, y + 0.7, r + 0.9, 0, 7); g.fill();
        g.fillStyle = nx ? '#d6402f' : lit > 0.5 ? this.o.ink : D ? '#c9d8f0' : '#ffffff'; g.beginPath(); g.arc(x, y, sel ? r + 1.2 : r, 0, 7); g.fill();
        if (sel) { g.strokeStyle = D ? '#fff' : '#16263a'; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, r + 4, 0, 7); g.stroke(); }
        continue;
      }
      const a = clamp((t - this.when[q]) / 0.42, 0, 1); if (a <= 0) continue;
      const over = a < 1 ? 1 + 0.35 * Math.sin(Math.PI * a) * (1 - a) : 1, h = (sel ? 27 : 19.5) * z * ease(a * 1.6) * over, w = (sel ? 17 : 12.4) * z;
      g.fillStyle = D ? 'rgba(4,10,24,.42)' : 'rgba(44,66,108,.28)'; g.beginPath(); g.ellipse(x + 2.6 * z, y + 0.6, 4.4 * z, 1.3 * z, 0.1, 0, 7); g.fill();
      g.strokeStyle = D ? '#dfe8f6' : '#33435c'; g.lineWidth = 1.25 * z; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke();
      const b = calm() ? 0 : Math.sin(t * 2.6 + q * 1.3), v = calm() ? 0 : Math.sin(t * 3.4 + q * 1.3 + 0.8), m = METAL[c.medal] || '#ffffff', y0 = y - h + 0.6, fh = 8.6 * z * (sel ? 1.35 : 1);
      g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + w * 0.5, y0 + b * 1.1 * z, x + w, y0 + fh * 0.46 + v * 1.1 * z); g.quadraticCurveTo(x + w * 0.5, y0 + fh * 0.74 + b * 1.1 * z, x, y0 + fh); g.closePath();
      g.shadowColor = D ? 'rgba(4,10,24,.6)' : 'rgba(30,48,84,.42)'; g.shadowBlur = 2.4 * z; g.shadowOffsetY = 0.8 * z * this.px;
      const l = g.createLinearGradient(x, y0, x + w, y0 + fh); l.addColorStop(0, m); l.addColorStop(0.36 + 0.12 * b, m); l.addColorStop(0.54 + 0.12 * b, SHEEN[c.medal] || '#ffffff'); l.addColorStop(0.74 + 0.12 * b, m); l.addColorStop(1, m); g.fillStyle = l; g.fill(); g.shadowColor = 'transparent';
      g.strokeStyle = 'rgba(40,34,26,.42)'; g.lineWidth = 0.55; g.stroke();
    }
  }
  path(g, P, a, b) {
    g.beginPath(); g.moveTo(P[a][0], P[a][1]);
    for (let i = a; i < b; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[Math.min(P.length - 1, i + 1)], p3 = P[Math.min(P.length - 1, i + 2)], f = Math.min(1, b - i), n = 5; for (let k = 1; k <= n; k++) { const u = f * k / n, u2 = u * u, u3 = u2 * u, q = j => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u2 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * u3); g.lineTo(q(0), q(1)); } }
  }
}

const art = (m, size) => { const n = el('span', { class: 'medal wt-art', 'aria-hidden': 'true' }); n.innerHTML = m === 4 ? diamondSvg(size) : medalSvg(m, size); return n; };
const NAMES = ['', 'Bronze', 'Silver', 'Gold', 'Diamond'];
function rolls(n, text) {
  const m = /^([\d,]+)(\.\d+)?(.*)$/.exec(text); if (!m || calm()) { n.textContent = text; return; }
  const to = Number((m[1] + (m[2] || '')).replace(/,/g, '')), dp = m[2] ? m[2].length - 1 : 0, put = v => { n.textContent = (dp ? v.toFixed(dp) : fmtNum(Math.round(v))) + m[3]; };
  put(0); let t0 = 0;
  const go = ms => { if (!n.isConnected && t0) return; t0 = t0 || ms; const k = clamp((ms - t0) / 900, 0, 1); put(to * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(go); else n.textContent = text; };
  if (typeof IntersectionObserver === 'undefined') { n.textContent = text; return; }
  const io = new IntersectionObserver(l => { if (l.some(e => e.isIntersecting)) { io.disconnect(); requestAnimationFrame(go); } }, { threshold: 0.6 }); io.observe(n);
}
function fold(label, make, note = '') {
  const b = el('button', { class: 'wt-fold', type: 'button', 'aria-expanded': 'false' }, el('span', { text: label }), el('small', { text: note }), el('i', { 'aria-hidden': 'true' })), box = el('div', { class: 'wt-in' }), wrap = el('div', { class: 'wt-more' }, box);
  b.addEventListener('click', () => { const on = b.getAttribute('aria-expanded') !== 'true'; if (on && !box.childNodes.length) box.append(...make()); b.setAttribute('aria-expanded', String(on)); wrap.classList.toggle('on', on); wrap.inert = !on; });
  wrap.inert = true;
  return [b, wrap];
}
export const timeRow = r => el('div', { class: 'wt-t' + (r.time ? '' : ' none') }, el('span', { class: 'wt-tn', text: r.name }), el('b', { text: r.time || '–' }), r.medal ? el('span', { class: 'wt-tm', role: 'img', 'aria-label': NAMES[r.medal] }, art(r.medal, 22)) : el('span', { class: 'wt-tm' }));

export function winterPage(o) {
  const done = o.courses.filter(c => c.done).length, all = o.courses.length, next = o.courses.find(c => !c.done);
  const big = el('b', { class: 'wt-big' }), small = el('span', { class: 'wt-small' }), cap = el('div', { class: 'wt-cap', 'aria-live': 'polite' }, big, small);
  const rest = () => {
    cap.classList.remove('pick'); big.textContent = o.kept ? o.kept[0] : done === 0 ? 'Your winter starts here' : done === all ? 'The whole mountain' : `${done} of ${all} courses`;
    small.textContent = o.kept ? o.kept[1] : done === 0 ? `Finish ${o.courses[0].name} to plant your first flag` : next ? `Next: ${next.name}` : 'Every course finished';
  };
  const climb = new Climb(o.courses, { dark: o.dark, ...(o.kind ? { kind: o.kind, lit: o.lit, done: true } : {}), onPick: c => {
    if (!c) { rest(); return; }
    cap.classList.add('pick'); big.textContent = c.name; small.replaceChildren(...(c.done ? [...(c.medal ? [art(c.medal, 20)] : []), `${c.time}${c.medal ? ' · ' + NAMES[c.medal] : ''}`] : ['Not yet']));
  } });
  rest();
  const count = m => o.courses.filter(c => c.medal === m).length;
  const medals = el('div', { class: 'wt-medals' }, [1, 2, 3, 4].map(m => { const n = el('b'), k = count(m); rolls(n, String(k)); return el('div', { class: 'wt-medal' + (k ? '' : ' none') }, art(m, m === 4 ? 38 : 34), n, el('small', { text: NAMES[m] })); }));
  const cards = o.kept ? [] : album(o.st, o.won), got = cards.filter(c => c.got).length;
  const facts = el('div', { class: 'wt-facts' }, o.facts.map(([v, l]) => { const n = el('b'); rolls(n, v); return el('div', {}, n, el('small', { text: l })); }));
  const list = () => { const out = []; let g = null; for (const c of o.courses) { if (c.group !== g) { g = c.group; if (g) out.push(el('h4', { text: g })); } out.push(timeRow(c)); } if (o.remixes.length) { out.push(el('h4', { text: 'Remixes' })); for (const r of o.remixes) out.push(timeRow(r)); } return out; };
  const page = el('div', { class: 'wt' + (o.dark ? ' dark' : '') + (o.kept ? ' in-' + o.kind : '') },
    el('div', { class: 'wt-top' }, climb.c, ...(o.season ? [el('p', { class: 'wt-season', text: o.season })] : []), cap),
    medals,
    ...(o.kept ? [] : [el('h3', {}, 'Postcards', el('small', { text: `${got} of ${cards.length}` })), cardRow(o.st, o.won, o.nameOf)]),
    facts,
    ...fold('Every best time', list, `${o.courses.filter(c => c.time).length} of ${all}`),
    ...(!o.more.length ? [] : fold('Every other number', () => [el('dl', {}, o.more.flatMap(([k, v]) => [el('dt', { text: k }), el('dd', { text: v })]))])),
    ...(o.foot ? [o.foot] : []),
    ...(o.shelf ? [el('h3', {}, 'Seasons', el('small', { text: o.seasonNote || '' })), o.shelf] : []));
  climb.start(o.top || 118);
  page.climb = climb;
  return page;
}
