import { store, stats } from '../core/store.js';
import { play as sfx } from '../core/sfx.js';
import { keep } from './slalompalette.js';
import { courseLine, coursesOf, runOf, dayOf, likeOf } from './slalomhill.js';
import { courseKey, nextCourse, runOpen, dailyStats } from './slalomscore.js';
import { places, METAL } from './slalomwinter.js';

export const BACK = { look: 'known', title: 'next', flags: 'light', list: 'pinned', tell: 'new', on: 'climb', offer: 'first', left: 'title', sound: true };
export function setBack(o = {}) { for (const k of Object.keys(BACK)) if (typeof o[k] === typeof BACK[k]) BACK[k] = o[k]; return BACK; }
try {
  const h = typeof location !== 'undefined' ? decodeURIComponent('') : '', m = h.match(/[#&]back=(\{[^}]*\})/);
  if (m) setBack(JSON.parse(m[1]));
} catch {  }
export const backOn = k => BACK.look === 'known' && !['last', 'none', 'plain', 'like', 'again', 'score', false].includes(BACK[k]);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));


const wonIt = n => (stats.get(courseKey(n)).medal || 0) >= 1;
export function climb() {
  const n = courseLine().find(c => runOpen(runOf(c)) && !wonIt(c));
  return n == null ? null : n;
}
export function pickUp({ mode = 'course', course = 1, remix = false } = {}, day = dayOf()) {
  const same = { mode, course, remix };
  if (!backOn('title') || mode === 'open') return same;
  if (mode === 'daily') { const d = dailyStats(day), n = climb(); return !(d.played > 0 || d.won > 0) || n == null ? same : { mode: 'course', course: n, remix: false }; }
  if (!wonIt(course) || store.get('back:stay', 0) === course) return same;
  const run = coursesOf(runOf(course)), over = run.slice(0, run.indexOf(course)), unmet = over.length > 1 && over.every(c => !(stats.get(courseKey(c)).played > 0));
  const after = unmet ? run[0] : nextCourse(course), n = after != null && !wonIt(after) ? after : climb();
  return n == null ? same : { mode, course: n, remix: false };
}
export function goingBack(mode, course) {
  if (mode !== 'course') return;
  const n = wonIt(course) ? course : 0;
  if (store.get('back:stay', 0) !== n) store.set('back:stay', n);
}
export const onFrom = mode => (backOn('on') && mode === 'daily' ? climb() : null);


export const todayNew = (day = dayOf()) => { const d = dailyStats(day); return !(d.played > 0 || d.won > 0); };
export function offerToday(finishes, day = dayOf()) {
  if (!backOn('offer') || finishes < 3 || !dayBegins(finishes, day) || store.get('back:day', 0) === day) return false;
  if (!runOpen(likeOf(day))) return false;
  store.set('back:day', day);
  return todayNew(day);
}
export function dayBegins(finishes, day = dayOf()) {
  if (!store.get('back:first', 0)) store.set('back:first', finishes > 0 ? 1 : day);
  return store.get('back:first', 0) !== day;
}


export const FLAGS = { size: 17, rise: 0.7, way: 0.85 };
const GLINT = { day: '255,232,178', dusk: '255,196,150', moon: '206,228,255', stars: '206,228,255' };
export class Flags {
  constructor(courses) {
    const seen = store.get('back:flags', null), had = new Set(Array.isArray(seen) ? seen : courses.filter(c => c.done).map(c => c.n));
    this.list = courses; this.P = places(courses.length); this.n = courses.filter(c => c.done).length;
    this.fresh = courses.map(c => c.done && !had.has(c.n)); this.up = courses.map(() => null); this.told = false;
    this.runs = [[]]; courses.forEach((c, i) => { if (c.done) this.runs.at(-1).push(i); else if (this.runs.at(-1).length) this.runs.push([]); });
  }
  hear(q, W, x) {
    if (!BACK.sound) return; const pan = clamp((x / W - 0.5) * 1.2, -0.6, 0.6);
    sfx('poletick', { gain: 0.42, rate: 0.72 + 0.02 * (q % 5), lp: 2600, pan }); sfx('plop1', { delay: 0.05, gain: 0.26, rate: 0.9, lp: 1300, pan });
  }
  saw() { if (this.told) return; this.told = true; store.set('back:flags', this.list.filter(c => c.done).map(c => c.n)); }
  draw(...a) { if (this.n) keep(this.paint, this, a); }
  paint(g, M, W, H, t, d, lit, a) {
    const dark = M.kind !== 'day', s0 = Math.max(H / 1300, W / 920), L = { mid: M.place('mid', W, H, t, d), near: M.place('near', W, H, t, d) };
    const at = this.P.map(([x, y]) => { const p = L[y > 756 && x < 600 ? 'near' : 'mid']; return [p.x + x * p.k, p.y + y * p.k, p.k / s0]; });
    const { edge, soft } = M.light(W, H, t, d, lit), dusk = M.kind === 'dusk';
    const on = y => clamp((edge - y) / soft + 0.5, 0, 1), now = y => Math.max(0, 1 - Math.abs(edge - y) / soft);
    g.save(); g.lineCap = g.lineJoin = 'round';
    g.globalAlpha = a * FLAGS.way;
    const lit2 = (c, k) => { const gr = g.createLinearGradient(0, edge - soft * 0.6, 0, edge + soft * 0.5); gr.addColorStop(0, `rgba(${c},${k})`); gr.addColorStop(0.55, `rgba(${c},${k * 0.9})`); gr.addColorStop(1, `rgba(${c},0)`); return gr; };
    for (const all of this.runs) {
      const run = dusk ? all.filter(i => !this.fresh[i]) : all; if (run.length < 2) continue; const z = run.reduce((v, i) => v + at[i][2], 0) / run.length;
      g.beginPath(); g.moveTo(at[run[0]][0], at[run[0]][1]);
      for (let j = 0; j + 1 < run.length; j++) { const A = at[run[Math.max(0, j - 1)]], B = at[run[j]], C = at[run[j + 1]], D = at[run[Math.min(run.length - 1, j + 2)]]; g.bezierCurveTo(B[0] + (C[0] - A[0]) / 5, B[1] + (C[1] - A[1]) / 5, C[0] - (D[0] - B[0]) / 5, C[1] - (D[1] - B[1]) / 5, C[0], C[1]); }
      g.strokeStyle = lit2(dark ? '8,18,36' : '120,80,20', dark ? 0.3 : 0.16); g.lineWidth = 3.2 * z; g.stroke();
      g.strokeStyle = lit2(dark ? '255,212,130' : '226,160,52', dark ? 0.8 : 0.95); g.lineWidth = 1.3 * z; g.stroke();
    }
    for (const q of at.map((_, i) => i).sort((x, y) => at[x][1] - at[y][1])) {
      const c = this.list[q]; if (!c.done) continue;
      const [x, y, k] = at[q], l = on(y), b = now(y); if (x < -30 || x > W + 30 || y < -30 || y > H + 40) continue;
      if (this.fresh[q] && this.up[q] == null && (dusk ? b > 0.3 || (l < 0.5 && t > 0.6) : l > 0.5)) { this.up[q] = t; this.hear(q, W, x); }
      const u = this.fresh[q] ? (this.up[q] == null ? 0 : ease((t - this.up[q]) / FLAGS.rise)) : 1; if (u <= 0) continue;
      const big = FLAGS.size * k * (0.86 + 0.2 * clamp((y - at[Math.min(23, at.length - 1)][1]) / (H * 0.5), 0, 1)), h = big * (0.35 + 0.65 * u), w = big * 0.66 * u, z = big / 17;
      const glint = Math.max(b * (dark ? 0.6 : 0.9), this.fresh[q] && u < 1 ? Math.sin(Math.PI * u) : 0);
      if (glint > 0.02) { const r = big * (0.6 + 0.6 * glint), gr = g.createRadialGradient(x + w * 0.4, y - h * 0.75, 0, x + w * 0.4, y - h * 0.75, r); gr.addColorStop(0, `rgba(${GLINT[M.kind] || GLINT.moon},${0.8 * glint})`); gr.addColorStop(0.4, `rgba(${GLINT[M.kind] || GLINT.moon},${0.28 * glint})`); gr.addColorStop(1, `rgba(${GLINT[M.kind] || GLINT.moon},0)`); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - r, y - h - r, r * 2.6, r * 2.4); }
      g.globalAlpha = a;
      g.fillStyle = dark ? 'rgba(4,10,24,.42)' : 'rgba(44,66,108,.3)'; g.beginPath(); g.ellipse(x + 2.4 * z, y + 0.5, 4 * z, 1.2 * z, 0.1, 0, 7); g.fill();
      g.strokeStyle = l > 0.5 ? (dark ? '#dfe8f6' : '#33435c') : '#2b3a55'; g.lineWidth = 1.15 * z; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke();
      const v = Math.sin(t * 3 + q * 1.3), v2 = Math.sin(t * 3.9 + q * 1.3 + 0.8), y0 = y - h + 0.5, fh = big * 0.44;
      g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + w * 0.5, y0 + v * z, x + w, y0 + fh * 0.46 + v2 * z); g.quadraticCurveTo(x + w * 0.5, y0 + fh * 0.74 + v * z, x, y0 + fh); g.closePath();
      g.fillStyle = METAL[c.medal] || '#ffffff'; g.fill();
      if (l < 0.99) { g.fillStyle = `rgba(48,66,104,${(dark ? 0.5 : 0.56) * (1 - l)})`; g.fill(); }
      if (glint > 0.02) { g.fillStyle = `rgba(255,248,226,${0.6 * glint})`; g.fill(); }
      g.strokeStyle = 'rgba(40,34,26,.4)'; g.lineWidth = 0.5; g.stroke();
    }
    g.restore();
  }
}
