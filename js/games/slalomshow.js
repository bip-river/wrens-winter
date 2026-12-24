import { el } from '../core/util.js';
import { store } from '../core/store.js';
import { newCourse, WIDE } from './slalomhill.js';
import { step, steer, follow, line } from './slalomski.js';
import { drawScene } from './slalomart.js';
import { hintLine } from './slalomscore.js';

export const SHOW = { h: 150, from: 40, gates: 8, miss: 2, help: 5.2, fade: 0.55, course: 2, far: 0.72 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const still = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function settingsShow() {
  const c = el('canvas', { class: 'mn-show-c', 'aria-hidden': 'true' });
  const node = el('div', { class: 'mn-show' }, c);
  const g = c.getContext('2d');
  let S, trail, raf = 0, last = 0, acc = 0, on = true, dead = false, W = 0, H = SHOW.h, dpr = 1, end = null, came = 0, helped = -99, first = true;
  const reset = () => {
    S = structuredClone(newCourse(SHOW.course));
    S.started = true; S.weather = 'steady'; S.seed = 41;
    trail = []; end = null; came = 0; helped = -99;
    while (S.y < SHOW.from && !S.ended) { steer(S, follow(S)); step(S, 1 / 60); }
  };
  const size = () => {
    const w = node.clientWidth;
    if (!w || w === W) return;
    W = w; dpr = Math.min(2, devicePixelRatio || 1);
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
  };
  const go = dt => {
    const hint = hintLine(), G = S.gates[S.next];
    let to = follow(S);
    if (hint === 'slip' && S.next === SHOW.miss && G) to = G.x + (G.x < 50 ? 1 : -1) * (G.w / 2 + 6);
    steer(S, clamp(to, 6, WIDE - 6));
    const missed = S.missed;
    step(S, dt);
    if (S.missed > missed) helped = came;
    came += dt;
    const l = trail[trail.length - 1];
    if (S.down === 0 && !(S.air > 0) && (!l || S.y - l.y > 1.4)) trail.push({ x: S.x, y: S.y });
    if (trail.length > 400) trail.splice(0, 100);
    if (S.next >= SHOW.gates && end == null) end = 0;
  };
  const draw = () => {
    if (!W) return;
    const hint = hintLine(), way = hint === 'always' || (hint === 'slip' && came - helped < SHOW.help && S.missed > 0), u = W / WIDE;
    g.setTransform(1, 0, 0, 1, 0, 0);
    drawScene(g, { w: W, h: H, dpr, unit: u }, S, { x: S.x, y: S.y, trail, at: -0.03, far: SHOW.far, glass: true, bare: true, pins: true, line: way ? line(S, 4) : null, calm: still() });
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const m = Math.max(first ? 0 : 1 - came / SHOW.fade, end == null ? 0 : clamp(end / SHOW.fade, 0, 1));
    if (m > 0) { g.fillStyle = `rgba(240,245,250,${m.toFixed(3)})`; g.fillRect(0, 0, W, H); }
  };
  const frame = ts => {
    raf = 0;
    if (dead) return;
    if (!node.isConnected) { if (last) return; }
    raf = requestAnimationFrame(frame);
    if (!on || document.hidden || !node.isConnected) { last = ts; return; }
    size();
    const dt = Math.min(0.05, last ? (ts - last) / 1000 : 0); last = ts;
    const rate = clamp(+store.get('opt:slalom:speed', 1) || 1, 0.5, 1);
    acc += dt * rate;
    while (acc >= 1 / 60) { acc -= 1 / 60; go(1 / 60); if (end != null) end += 1 / 60; }
    if (end != null && end > SHOW.fade) { first = false; reset(); }
    draw();
  };
  reset();
  if (still()) { requestAnimationFrame(() => { size(); draw(); }); node.redraw = () => { size(); draw(); }; } else raf = requestAnimationFrame(frame);
  return { node, on: v => { on = v; }, stop: () => { dead = true; if (raf) cancelAnimationFrame(raf); } };
}
