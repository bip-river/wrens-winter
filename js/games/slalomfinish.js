import { el } from '../core/util.js';
import { keep } from './slalompalette.js';
import { RIBBON } from './slalomcollectart.js';
import { Summit, lightFor } from './slalomsummit.js';
import { byLamps, dusky, finish } from './slalomworlds.js';
import { View, viewFor, warmView } from './slalomview.js';
import { drawHill, hillSize } from './slalomrun.js';

export const FIN = { slow: 0.5, tape: 1, stay: 3.4 };
export const finOn = S => !!S && !S.practice && (S.mode === 'course' || S.mode === 'daily') && S.finish != null;
export const placeOf = S => (finOn(S) ? viewFor(S) : null);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const css = (c, a = 1) => `rgba(${c.map(v => Math.round(clamp(v, 0, 255))).join(',')},${a})`;


const SLOW = { hold: 0.16, back: 0.5 };
export function slowed(t, k = FIN.slow) {
  if (!(k > 0) || t <= 0) return t;
  const r = 1 - 0.78 * Math.min(1, k), { hold, back } = SLOW;
  if (t < hold) return t * r;
  const e = Math.min(t, back) - hold, w = back - hold;
  return hold * r + e * r + (1 - r) * e * e / (2 * w) + Math.max(0, t - back);
}
export const slowBy = (k = FIN.slow) => SLOW.back - slowed(SLOW.back, k);
export const CLOSE = { at: 0.37, past: 20, from: 150, hill: 0.44 };
export const gliding = d => ease(1 - d / CLOSE.from);
export function coast(t, v, far) {
  if (!(far > 0)) return far; const T = Math.min(2.6, Math.max(0.5, v > 1 ? 3 * far / v : 1.6)), s = Math.min(1, Math.max(0, t / T));
  return far * s * s * (3 - 2 * s) + Math.min(v * T, 3 * far) * s * (1 - s) * (1 - s);
}
export const closing = t => ease((t - 0.1) / 1.8);


const POSTS = [10.4, 89.6], HIGH = 1.5, N = 22, GIVE = 0.045, REACH = 1.7;
const G = 34, DRAG = 3.6, STEP = 1 / 120;
export class Tape {
  constructor(fy, ends = POSTS) { this.fy = fy; this.ends = ends; this.halves = null; this.t = 0; this.x = 50; }
  whole(t, hx, hy) {
    const [L, R] = this.ends, P = [], n = N * 2, push = Math.max(0, hy + REACH - (this.fy - HIGH));
    const at = clamp(hx, L + 3, R - 3), to = Math.min(6, push);
    for (let i = 0; i <= n; i++) {
      const x = L + (R - L) * i / n, f = i / n, sag = Math.sin(Math.PI * f);
      const d = x < at ? (at - x) / Math.min(26, at - L) : (x - at) / Math.min(26, R - at), out = to * Math.max(0, 1 - d) ** 1.15;
      P.push({ x, y: this.fy + out + 0.1 * Math.sin(t * 3.1 + f * 14) * sag, z: HIGH - 0.35 * sag + 0.12 * Math.sin(t * 2.3 + f * 9) * sag, turn: 0.42 * Math.sin(f * 17 - t * 2.6) * sag });
    }
    return P;
  }
  part(hx, hy, v, vx) {
    const [L, R] = this.ends, P = this.whole(0, hx, hy), at = clamp(hx, L + 3, R - 3), w = P;
    const y = x => { const i = clamp((x - L) / (R - L) * (w.length - 1), 0, w.length - 1.001), j = Math.floor(i), f = i - j; return [w[j].y + (w[j + 1].y - w[j].y) * f, w[j].z + (w[j + 1].z - w[j].z) * f]; };
    this.x = at; this.t = 0;
    this.halves = [-1, 1].map(s => {
      const post = s < 0 ? L : R, pts = [], long = Math.abs(at - post);
      for (let i = 0; i <= N; i++) {
        const f = i / N, x = post + (at - post) * f, [yy, z] = y(x), k = f ** 5;
        pts.push({ x, y: yy, z, vx: s * 70 * k + vx * 0.2 * k, vy: v * 0.6 * k, vz: 22 * k });
      }
      return { s, pts, seg: long / N * 1.012 };
    });
  }
  run(t) { while (this.halves && this.t + STEP <= t) { this.t += STEP; this.step(STEP); } }
  step(dt) {
    for (const h of this.halves) {
      const P = h.pts, was = P.map(p => [p.x, p.y, p.z]), air = Math.exp(-DRAG * dt);
      for (let i = 1; i <= N; i++) {
        const p = P[i], f = i / N, w = 5 * Math.exp(-this.t * 0.7) * f;
        p.vx = p.vx * air + w * Math.sin(this.t * 13 + i * 0.7) * dt * 9; p.vy = p.vy * air + w * Math.cos(this.t * 11 + i * 0.6) * dt * 9; p.vz = p.vz * air - G * 0.4 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      }
      for (let q = 0; q < 14; q++) {
        for (let i = 1; i <= N; i++) {
          const a = P[i - 1], b = P[i], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz) || 1e-6;
          if (d <= h.seg) continue;
          const e = (d - h.seg) / d, m = i === 1 ? 0 : 0.5, o = 1 - m;
          a.x += dx * e * m; a.y += dy * e * m; a.z += dz * e * m; b.x -= dx * e * o; b.y -= dy * e * o; b.z -= dz * e * o;
        }
      }
      for (let i = 1; i <= N; i++) {
        const p = P[i], o = was[i];
        if (p.z < 0.05) p.z = 0.05;
        const hold = p.z <= 0.06 ? 0.82 : 1;
        p.vx = (p.x - o[0]) / dt * hold; p.vy = (p.y - o[1]) / dt * hold; p.vz = (p.z - o[2]) / dt;
      }
    }
  }
}
const TAPES = new WeakMap(), endsOf = S => { const f = finish(S); return f ? [f.from + 0.4, f.to - 0.4] : POSTS; };
export const tapeOf = S => { let T = TAPES.get(S); if (!T) TAPES.set(S, T = new Tape(S.finish, endsOf(S))); return T; };

export function drawTape(g, u, sx, sy, S, her, live, e, v, vx, dark = 0) {
  const T = tapeOf(S);
  if (e == null || e < GIVE) { T.halves = null; keep(strip, null, [g, u, sx, sy, T.whole(live, her.x, her.y), live, 0, dark]); return; }
  if (!T.halves) T.part(her.x, her.y, v, vx);
  T.run(e - GIVE);
  const t = T.t, slip = 0.75 * (1 - Math.exp(-t / 0.75)), wild = Math.exp(-t / 1.1);
  for (const h of T.halves) {
    const P = h.pts.map((p, i) => ({ ...p, turn: (0.35 + 2.1 * (0.3 + 0.7 * wild) * (i / N) ** 1.4) * Math.sin(i * 0.62 - slip * 13 + h.s) }));
    keep(strip, null, [g, u, sx, sy, P, live, h.s, dark]);
  }
}
const [MID, LOW, HIGHL] = RIBBON.map(hex);
const own = c => `color(srgb ${c.map(v => (v / 255).toFixed(3)).join(' ')})`;
function strip(g, u, sx, sy, P, t, side, dark) {
  const Q = [], n = P.length, W = 0.92 * u * FIN.tape;
  for (let i = 0; i < n - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)];
    for (let k = 0; k < 3; k++) {
      const f = k / 3, cr = q => 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f ** 3);
      const x = cr('x'), y = cr('y'), z = cr('z');
      Q.push({ X: sx(x), Y: sy(y) - z * u, GX: sx(x) + z * 0.55 * u, GY: sy(y) + (0.35 + z * 0.3) * u, turn: b.turn + (c.turn - b.turn) * f, z });
    }
  }
  const l = P[n - 1]; Q.push({ X: sx(l.x), Y: sy(l.y) - l.z * u, GX: sx(l.x) + l.z * 0.55 * u, GY: sy(l.y) + (0.35 + l.z * 0.3) * u, turn: l.turn, z: l.z });
  const m = Q.length;
  g.save(); g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = `rgba(52,76,116,${(0.13 * (1 - 0.6 * dark)).toFixed(3)})`;
  for (const lw of [1.5, 0.9]) { g.lineWidth = lw * u * FIN.tape; g.beginPath(); Q.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q.GX, q.GY)); g.stroke(); }
  for (let i = 0; i < m; i++) {
    const a = Q[Math.max(0, i - 1)], b = Q[Math.min(m - 1, i + 1)], q = Q[i], dx = b.X - a.X, dy = b.Y - a.Y, d = Math.hypot(dx, dy) || 1;
    let nx = -dy / d, ny = dx / d; if (ny > 0 && side === 0) { nx = -nx; ny = -ny; }
    const c = Math.cos(q.turn), h = W * (Math.abs(c) < 0.16 ? 0.16 : Math.abs(c));
    q.ax = q.X + nx * h; q.ay = q.Y + ny * h; q.bx = q.X - nx * h; q.by = q.Y - ny * h; q.c = c;
  }
  for (let i = 0; i < m - 1; i++) {
    const a = Q[i], b = Q[i + 1], c = (a.c + b.c) / 2, tr = (a.turn + b.turn) / 2;
    const face = c >= 0 ? mix(LOW, MID, 0.35 + 0.65 * c) : mix(LOW.map(v => v * 0.82), MID, 0.25 * -c), shine = Math.max(0, Math.cos(tr - 0.55)) ** 10 * 0.75;
    const col = css(mix(face, [255, 240, 200], shine * (c >= 0 ? 1 : 0.4)));
    g.fillStyle = g.strokeStyle = col; g.lineWidth = 0.6;
    g.beginPath(); g.moveTo(a.ax, a.ay); g.lineTo(b.ax, b.ay); g.lineTo(b.bx, b.by); g.lineTo(a.bx, a.by); g.closePath(); g.fill(); g.stroke();
  }
  g.lineWidth = Math.max(0.5, 0.12 * u); g.strokeStyle = css(HIGHL, 0.85);
  for (const k of ['a', 'b']) { g.beginPath(); Q.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[k + 'x'] * 0.86 + q.X * 0.14, q[k + 'y'] * 0.86 + q.Y * 0.14)); g.stroke(); }
  g.restore();
}
export const finishLights = (S, top, bottom) => (!finOn(S) || S.finish > bottom + 40 || S.finish < top - 40 ? [] : [
  ...[[11, 23, 0.72], [30, 31, 0.5], [50, 34, 0.5], [70, 31, 0.5], [89, 23, 0.72]].map(([x, r, a]) => ({ x, y: S.finish - 4, r, a })),
  ...[10.2, 89.8].map(x => ({ x, y: S.finish - 7.6, r: 4, a: 0.6, glow: 1, color: '255,176,96' })),
]);


let kept = null;
const WAYS = [{ lines: 0 }, { lines: 1 }, { lines: 2 }, { lines: 2, plain: true }, { lines: 9 }, { lines: 9, plain: true }];
function layStats(s, way, few = s.children.length) {
  const wide = s.clientWidth, all = [...s.children], seen = all.slice(0, few);
  s.classList.toggle('line', way.lines > 0); s.classList.toggle('plain', !!way.plain);
  all.forEach((c, i) => { c.hidden = i >= few; c.classList.remove('own', 'first'); });
  const w = seen.map(c => c.offsetWidth);
  if (way.lines > 1) seen.filter((c, i) => w.every((v, j) => j === i || v + w[i] > wide)).forEach(c => c.classList.add('own'));
  const rows = [];
  for (const c of [...seen].sort((p, q) => p.classList.contains('own') - q.classList.contains('own'))) { const r = rows.at(-1); if (r && Math.abs(r[0].offsetTop - c.offsetTop) < 4) r.push(c); else rows.push([c]); }
  for (const [c] of rows) c.classList.add('first');
  const lines = rows.reduce((n, r) => n + Math.max(1, Math.round(Math.max(...r.map(c => c.offsetHeight)) / 24)), 0);
  return way.lines ? lines <= way.lines : seen.at(-1).offsetLeft + seen.at(-1).offsetWidth - seen[0].offsetLeft <= wide + 1;
}
export function fitFin(box) {
  if (box.classList.contains('vw')) { fitView(box); return; }
  const n = box.querySelector('.sl-sc-in'), last = n && n.lastElementChild; if (!last) return;
  const s = box.querySelector('.fin-stats'), all = s ? s.children.length : 0, ways = !s ? [null] : s.classList.contains('one') ? WAYS.slice(1) : WAYS;
  const over = () => last.offsetTop + last.offsetHeight + 6 > n.clientHeight;
  const fits = few => ways.some(w => (!w || layStats(s, w, few)) && !over());
  box.classList.remove('snug'); box.style.removeProperty('--fin-k');
  const k0 = parseFloat(getComputedStyle(box).getPropertyValue('--fin-k')) || 1, small = i => box.style.setProperty('--fin-k', (k0 * (1 - 0.04 * i)).toFixed(3));
  for (const b of box.querySelectorAll('.fin-main .sl-sc-act')) fitWords(b);
  if (fits(all)) return;
  box.classList.add('snug');
  for (let i = 0; i < 5; i++) { if (i) small(i); if (fits(all)) return; }
  for (let few = all - 1; few > 0; few--) if (fits(few)) return;
  for (let i = 5; over() && i < 11; i++) small(i);
}
function fitView(box) {
  const n = box.querySelector('.sl-sc-in'), low = box.querySelector('.fv-low-part'), top = box.querySelector('.fv-top-part'), rest = box.querySelector('.fin-rest'), s = box.querySelector('.fin-stats'), V = box.fin.sky; if (!n || !low) return;
  box.classList.remove('snug'); box.style.removeProperty('--fin-k');
  const k0 = parseFloat(getComputedStyle(box).getPropertyValue('--fin-k')) || 1, H = box.clientHeight;
  for (const b of box.querySelectorAll('.fin-main .sl-sc-act')) fitWords(b);
  if (s) { const ways = s.classList.contains('one') ? WAYS.slice(1) : WAYS, room = low.offsetHeight + H * 0.06; for (const w of ways) if (layStats(s, w) && (!rest || rest.offsetHeight <= room)) break; }
  const side = H < 480 && box.clientWidth > H, gap = () => side ? n.clientHeight - top.offsetHeight - low.offsetHeight - 10 : low.offsetTop - (top.offsetTop + top.offsetHeight), want = side ? 0 : H * 0.2;
  for (let i = 0; i < 9 && gap() < want; i++) { if (!i) box.classList.add('snug'); else box.style.setProperty('--fin-k', (k0 * (1 - 0.045 * i)).toFixed(3)); }
  const turn = box.querySelector('.fv-turn'), more = rest && turn ? Math.min(56, Math.max(0, rest.offsetHeight - turn.offsetHeight)) : 0;
  n.style.setProperty('--low', low.offsetHeight + more + 'px');
  V.place(low.getBoundingClientRect().top - box.getBoundingClientRect().top - more - (H > 740 ? 12 : 4), top.offsetTop + top.offsetHeight);
  if (box.classList.contains('open')) placeHill(box);
}
function placeHill(box) {
  const c = box.querySelector('.fv-hill'), V = box.fin.sky; if (!c) return;
  const B = box.getBoundingClientRect(), top = box.querySelector('.fv-top-part').getBoundingClientRect(), turn = box.querySelector('.fv-turn').getBoundingClientRect(), rest = box.querySelector('.fin-rest');
  const side = B.height < 480 && B.width > B.height, col = box.querySelector('.sl-sc-in').getBoundingClientRect(), end = turn.bottom - B.top - rest.offsetHeight - 12;
  let y = top.bottom - B.top + 14, tall = false; if (!side && end - y < 300) { const t = box.querySelector('.fv-top-part'), big = box.querySelector('.fin-big'); box.style.setProperty('--lift', t.offsetTop - big.offsetTop + 'px'); y = t.offsetTop + big.offsetHeight * 0.55 + 8; tall = true; }
  const at = side ? { x: 12, y: 12, w: col.left - B.left - 24, h: box.querySelector('.fin-acts').getBoundingClientRect().top - B.top - 18 } : { x: 12, y, w: B.width - 24, h: end - y };
  box.classList.toggle('hill-tall', tall);
  const size = hillSize(at.w, at.h, V.fin), key = size.cw + 'x' + size.ch;
  c.hidden = at.h < 130; if (c.hidden) { box.classList.remove('hill-tall'); return; }
  c.style.left = at.x + (at.w - size.w) / 2 + 'px'; c.style.top = at.y + (at.h - size.h) / 2 + 'px';
  if (c.dataset.size === key) return;
  c.dataset.size = key;
  const still = () => !V.off && c.dataset.size === key;
  drawHill(c, V.v, V.path, V.fin, size, { mirror: V.mirror, still }).then(whole => { if (!whole && still()) delete c.dataset.size; });
  c.classList.add('up');
}
export function fitWords(b) {
  const t = el('span', { style: 'position:absolute;visibility:hidden;white-space:nowrap', text: b.textContent }), pad = parseFloat(getComputedStyle(b).paddingLeft) || 12, full = parseFloat(getComputedStyle(b).fontSize) || 16.5;
  const long = () => { t.textContent = b.firstChild.textContent; b.append(t); const w = t.getBoundingClientRect().width; t.remove(); return w > b.clientWidth - pad * 2 - 1; };
  for (let px = full - 0.5; long() && px >= 14; px -= 0.5) b.style.fontSize = px + 'px';
  if (long()) { b.textContent = b.textContent.replace(/^Next: /, ''); b.style.fontSize = ''; for (let px = full - 0.5; long() && px >= 13; px -= 0.5) b.style.fontSize = px + 'px'; }
}
export function mountain(kind) { if (typeof Image === 'undefined') return null; if (!kept || kept.kind !== kind || kept.failed) kept = new Summit(kind); return kept; }
export const finLight = (S, name) => { const l = lightFor(S, name); return l === 'day' && (dusky(S) || byLamps(S)) ? 'dusk' : l; };
export const warmFinish = (S, name) => { if (!finOn(S) || typeof Image === 'undefined') return; const v = placeOf(S); if (v) warmView(v); else mountain(finLight(S, name)).sea(); };
export const SUN = [0.4, 0.55, 0.7, 0.86, 1, 1];
const PEAK = 358;
const SEA = 0.585;

class Sky {
  constructor(kind, m, calm, sun = null) {
    this.kind = kind; this.to = sun ?? SUN[m] ?? 1; this.calm = calm;
    this.c = el('canvas', { class: 'fin-sky', 'aria-hidden': 'true' }); this.M = mountain(kind); this.off = false;
  }
  start() {
    const box = this.c.parentElement; if (!box) return;
    this.size = () => {
      const W = this.c.clientWidth, H = this.c.clientHeight, q = Math.min(window.devicePixelRatio || 1, 2);
      this.W = W; this.H = H; this.q = q; this.c.width = Math.round(W * q); this.c.height = Math.round(H * q);
    };
    const go = () => {
      if (this.off || !this.c.isConnected) return;
      this.size(); this.c.classList.add('up'); this.t0 = performance.now();
      const frame = () => {
        if (this.off || !this.c.isConnected) return;
        const t = (performance.now() - this.t0) / 1000;
        if (this.c.clientWidth !== this.W || this.c.clientHeight !== this.H) this.size();
        this.draw(t);
        if (!this.calm && t < 16) requestAnimationFrame(frame);
      };
      frame();
    };
    Promise.all([this.M.loading, this.M.sea()]).then(() => { if (this.M.ready) go(); });
  }
  draw(t) {
    const { W, H, q } = this, g = this.c.getContext('2d'), sat = parseFloat(getComputedStyle(this.c).scrollMarginTop) || 0;
    const s = Math.max(W / 920, 0.424), tall = 1300 * s, top = Math.max(46, sat + 16);
    const up = Math.max(0, PEAK * s - top), k = this.calm ? 1 : ease(t / 2.8), drift = this.calm ? 0 : 5 * (1 - Math.exp(-t / 6));
    g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H);
    g.translate(0, -up + (this.calm ? 0 : 16 * Math.exp(-t / 0.8)));
    keep(this.M.draw, this.M, [g, W, tall, q, drift, 0, this.to * (0.25 + 0.75 * k), 1, true]);
    g.setTransform(q, 0, 0, q, 0, 0);
    const mist = this.mist || (this.mist = getComputedStyle(this.c).getPropertyValue('--mist').trim() || '#e8eff6');
    keep(this.M.drawSea, this.M, [g, W, H, H * SEA, this.calm ? 9 : t, `rgba(${hex(mist).join(',')},`]);
  }
  stop() { this.off = true; }
}


export class Clock {
  constructor(into, text, from, night) {
    const w = into.getBoundingClientRect();
    this.into = into;
    this.n = el('div', { class: 'fin-clock' + (night ? ' night' : ''), text, 'aria-hidden': 'true' });
    into.append(this.n);
    const size = parseFloat(getComputedStyle(this.n).fontSize) || 58;
    this.size = size; this.x = from.x - w.left; this.y = from.y - w.top; this.k = from.size / size;
    this.n.style.transform = `translate(${this.x}px, ${this.y}px) scale(${this.k})`;
    void this.n.offsetWidth; this.n.classList.add('stop');
  }
  to(node, ms = 900, then, night = this.n.classList.contains('night')) {
    const w = this.into.getBoundingClientRect(), r = node.getBoundingClientRect(), n = this.n;
    n.classList.add('land'); void n.offsetWidth;
    n.style.transition = `transform ${ms}ms cubic-bezier(.45, .02, .16, 1), color ${ms * 0.25}ms ease ${ms * 0.22}ms`;
    n.classList.toggle('night', night);
    n.style.transform = `translate(${r.left - w.left}px, ${r.top - w.top}px) scale(${(parseFloat(getComputedStyle(node).fontSize) || this.size) / this.size})`;
    this.timer = setTimeout(() => { this.drop(); if (then) then(); }, ms + 20);
  }
  drop() { clearTimeout(this.timer); this.n.remove(); }
  away() { this.n.classList.add('away'); this.timer = setTimeout(() => this.drop(), 600); }
}


export const BEAT = { clock: 0.3, fly: 0.95, rung: 1.35, gap: 0.13, rest: 0.32 };
export function nearWords(time, m, next, name, asks = '') {
  if (next == null || m >= 4) return '';
  const d = time - next;
  if (d <= 0) return asks ? `Fast enough for ${name}: it asks for ${asks}` : '';
  if (m > 0 && d > 1) return '';
  const r = Math.round(d); return `${d < 10 ? `${d.toFixed(2)} s` : r < 60 ? `${r} s` : `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`} from ${name}`;
}

export function askLine(q, then = '') {
  const n = el('div', { class: 'fin-ask' }, ...(q.also ? [el('p', { class: 'sl-sc-next', text: q.also })] : []), el('span', { text: q.text }), ...q.acts.map(a => {
    const b = el('button', { type: 'button', class: 'sl-sc-act fin-answer', 'aria-label': a.label }, el('i', { text: a.label }));
    b.addEventListener('click', e => { e.stopPropagation(); a.onTap(); if (a.done) { n.style.minHeight = n.offsetHeight + 'px'; n.replaceChildren(el('p', { class: 'sl-sc-next', text: then || q.also || '' })); } });
    return b;
  }));
  return n;
}
export function finBox(o) {
  if (o.view && !o.sky) return viewBox(o);
  const sky = o.sky || new Sky(o.kind, o.medal, o.calm, o.sun);
  const main = o.acts.filter(b => !b.classList.contains('quiet')), news = o.acts.filter(b => b.classList.contains('news')), quiet = o.acts.filter(b => b.classList.contains('quiet') && !b.classList.contains('news'));
  const time = el('span', { class: 'fin-time', text: o.time });
  const rungs = o.ladder ? [...o.ladder.querySelectorAll('.sl-sc-rung')] : [];
  let at = BEAT.rung, landed = null;
  rungs.forEach((n, i) => {
    const got = n.classList.contains('under') || n.classList.contains('won');
    if (got) { n.style.setProperty('--at', at.toFixed(2) + 's'); if (n.classList.contains('won')) landed = at + 0.24; at += BEAT.gap; }
    if (n.classList.contains('won')) { const a = n.querySelector('.sl-sc-rart'), g = el('span', { class: 'fin-ghost', 'aria-hidden': 'true' }); g.innerHTML = a.innerHTML.replace(/\bsl([md])(\d+)/g, 'slg$1$2'); n.insertBefore(g, a); }
  });
  const rest = (o.hill ? o.hill.done : landed || BEAT.rung) + BEAT.rest - 0.1;
  const box = el('div', { class: `sl-score fin stay kind-${o.kind}${o.calm ? ' calm' : ''}${o.sky ? ' eve' : ''}`, role: 'dialog', 'aria-label': o.title, style: `--rest:${rest.toFixed(2)}s;--rib:${own(MID)};--rib-lo:${own(LOW)};--rib-hi:${own(HIGHL)}` },
    el('div', { class: 'fin-fog', 'aria-hidden': 'true' }, el('div', { class: 'fin-puffs' }, el('i'), el('i'))), sky.c,
    el('div', { class: 'sl-sc-in' },
      ...(o.wren ? [el('div', { class: 'fin-her' }, o.wren)] : []),
      el('h2', { class: 'sl-sc-title', text: o.title }),
      ...(o.date ? [el('p', { class: 'fin-date', text: o.date })] : []),
      el('p', { class: 'fin-big' }, time),
      ...(o.sub ? [el('p', { class: 'fin-sub', text: o.sub })] : []),
      ...(o.ladder ? [o.ladder] : []),
      ...(o.hill ? [o.hill.c] : []),
      ...(o.near ? [el('p', { class: 'fin-near', text: o.near })] : []),
      el('div', { class: 'fin-rest' }, ...o.lines,
        ...(o.stats.length ? [el('dl', { class: 'fin-stats' + (o.week && o.stats.length === 1 ? ' one' : '') }, ...o.stats.map(([l, v, best]) => el('div', {}, el('dt', { text: l }), el('dd', { text: v }, ...(best ? [el('small', { text: best })] : [])))))] : []),
        ...(o.goals && o.goals.length ? [el('ul', { class: 'fin-goals' }, ...o.goals.map(q => el('li', { class: (q.done ? 'done' : '') + (q.now ? ' now' : ''), 'aria-label': q.text + (q.done ? ': done' : ''), style: `--part:${(q.part || 0).toFixed(3)}` }, el('i'), q.text)))] : []),
        ...(o.week ? [o.week] : []),
        ...(o.ask ? [askLine(o.ask, o.next)] : o.next ? [el('p', { class: 'sl-sc-next', text: o.next })] : []))),
    el('div', { class: 'fin-acts sl-sc-acts' },
      ...news, el('div', { class: 'fin-main' }, ...main), el('div', { class: 'fin-quiet' }, ...quiet)));
  box.fin = { sky, time, landed, hill: o.hill || null };
  return box;
}

function viewBox(o) {
  const v = o.view, sky = new View(v, { calm: o.calm, sun: SUN[o.medal] ?? 1, run: o.run, fin: o.fin, mirror: o.mirror });
  const hill = sky.path.length > 8 ? el('canvas', { class: 'fv-hill', role: 'img', 'aria-label': 'Your line down the whole hill', width: '0', height: '0' }) : null;
  const main = o.acts.filter(b => !b.classList.contains('quiet')), news = o.acts.filter(b => b.classList.contains('news')), quiet = o.acts.filter(b => b.classList.contains('quiet') && !b.classList.contains('news')), time = el('span', { class: 'fin-time', text: o.time });
  let at = BEAT.rung, landed = null;
  for (const n of o.line.querySelectorAll('.sl-sc-rung')) if (n.matches('.under, .won')) { n.style.setProperty('--at', at.toFixed(2) + 's'); if (n.matches('.won')) landed = at + 0.24; at += BEAT.gap; }
  const rest = (landed || BEAT.rung) + BEAT.rest - 0.1, stats = o.stats.length ? [el('dl', { class: 'fin-stats' + (o.week && o.stats.length === 1 ? ' one' : '') }, ...o.stats.map(([l, x, best]) => el('div', {}, el('dt', { text: l }), el('dd', { text: x }, ...(best ? [el('small', { text: best })] : [])))))] : [];
  const more = el('div', { class: 'fin-rest' }, ...o.lines, ...stats, ...(o.week ? [o.week] : []), ...(!o.ask && o.next ? [el('p', { class: 'sl-sc-next', text: o.next })] : []));
  const flip = more.childElementCount || hill ? el('button', { type: 'button', class: 'fv-more sl-sc-act', 'aria-expanded': 'false', text: 'More' }) : null;
  const top = [el('h2', { class: 'sl-sc-title', text: o.title }), ...(o.date ? [el('p', { class: 'fin-date', text: o.date })] : []), el('p', { class: 'fin-big' }, time), ...(o.sub ? [el('p', { class: 'fin-sub', text: o.sub })] : [])];
  const low = el('div', { class: 'fv-low-part' }, el('div', { class: 'fv-turn' }, el('div', { class: 'fv-won' }, o.line, el('p', { class: 'fin-near', text: o.near || '' }), ...(o.ask ? [askLine(o.ask, o.next)] : [])), more), ...(flip ? [flip] : []));
  const ink = v.sky === 'dark' ? '#16263a' : '#ffffff';
  const box = el('div', { class: `sl-score fin stay vw kind-${sky.kind}${o.calm ? ' calm' : ''}`, role: 'dialog', 'aria-label': o.title, style: `--rest:${rest.toFixed(2)}s;--mist:${v.snow};--sky-ink:${ink};--rib:${own(MID)};--rib-lo:${own(LOW)};--rib-hi:${own(HIGHL)}` },
    el('div', { class: 'fin-fog', 'aria-hidden': 'true' }, el('div', { class: 'fin-puffs' }, el('i'), el('i'))), sky.c,
    el('div', { class: 'sl-sc-in' }, el('div', { class: 'fv-top-part' }, ...top), low),
    el('div', { class: 'fin-acts sl-sc-acts' }, ...news, el('div', { class: 'fin-main' }, ...main), el('div', { class: 'fin-quiet' }, ...quiet)), ...(hill ? [hill] : []));
  if (flip) flip.addEventListener('click', () => { const open = box.classList.toggle('open'); flip.textContent = open ? 'Medals' : 'More'; flip.setAttribute('aria-expanded', String(open)); if (open) placeHill(box); });
  sky.look(box); box.fin = { sky, time, landed, pool: v.snow, hill: null, ink };
  return box;
}
