import { el } from '../core/util.js';
import { store } from '../core/store.js';
import { hush } from '../core/sfx.js';
import { newCourse, WIDE, r1 } from './slalomhill.js';
import { setPlan } from './slalomrides.js';
import { step, steer, follow, line } from './slalomski.js';
import { drawScene } from './slalomart.js';
import { hintLine } from './slalomscore.js';
import { worldBring, worldReady, worldPics, worldDark } from './slalomworlds.js';
import { switches } from '../core/switches.js';

export const SHOW = { h: 150, from: 40, gates: 8, miss: 2, help: 5.2, fade: 1.1, bold: 1.45, at: -0.03, course: 2, far: 0.72, long: 15 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const GATES = [36, 64, 35, 65, 35, 64, 36, 65, 35, 62], ROOM = 15.5, APART = 5;
function wood(S, P, L) {
  S.fast = 4; L.part('wood', 'In among the birches');
  GATES.forEach((x, i) => L.gate(x, i ? 51 : 68, i ? 17 : 18));
  const h = n => { const v = Math.sin(n * 91.7 + 26.6) * 43758.5453; return v - Math.floor(v); }, way = [{ x: 50, y: 0 }, ...L.gates], end = L.y + 60;
  const near = (x, y) => way.some((a, i) => { const b = way[i + 1] || { x: a.x, y: a.y + 60 }, dx = b.x - a.x, dy = b.y - a.y, u = clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - a.x - u * dx, y - a.y - u * dy) < ROOM; });
  for (let k = 0; k < end / 1.6; k++) {
    const x = r1(5 + 90 * h(k * 2.1)), y = r1(20 + (end - 20) * h(k * 3.7 + 5));
    if (!near(x, y) && !S.obs.some(o => Math.hypot(o.x - x, o.y - y) < APART)) S.obs.push({ x, y, r: 1.6, kind: 'birch' });
  }
}
export function showHill() {
  setPlan(SHOW.course, { lay: wood });
  try { return structuredClone(newCourse(SHOW.course)); } finally { setPlan(SHOW.course, null); }
}
const evenOf = c => { const q = el('canvas', {}); q.width = q.height = 1; const g = q.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; return `rgb(${d[0]},${d[1]},${d[2]})`; };
const still = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function settingsShow(at = null) {
  const c = el('canvas', { class: 'mn-show-c', 'aria-hidden': 'true' });
  const node = el('div', { class: 'mn-show' }, c);
  const g = c.getContext('2d');
  let S, trail, raf = 0, last = 0, acc = 0, on = true, dead = false, W = 0, H = SHOW.h, dpr = 1, end = null, came = 0, helped = -99, n = 0, here = false, far = SHOW.far, was = null, tint = '#fff', gone = 0;
  const hill = () => {
    if (n) try { const q = newCourse(n); if (q.world) return q; } catch {  }
    n = 0; return showHill();
  };
  const reset = () => {
    S = hill();
    S.started = true; S.weather = 'steady'; S.seed = 41; S.aside = true; S.thick = 2;
    trail = []; end = null; came = 0; helped = -99;
    while (S.y < SHOW.from && !S.ended) { steer(S, follow(S)); step(S, 1 / 60); }
  };
  const size = () => {
    const w = node.clientWidth, h = node.clientHeight || SHOW.h;
    if (!w || (w === W && h === H)) return;
    W = w; H = h; dpr = Math.min(2, devicePixelRatio || 1);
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
    if ((S.next >= SHOW.gates || came > SHOW.long || S.ended) && end == null) end = 0;
  };
  const draw = () => {
    if (!W) return;
    const hint = hintLine(), way = hint === 'always' || (hint === 'slip' && came - helped < SHOW.help && S.missed > 0), u = W / WIDE;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const cam = drawScene(g, { w: W, h: H, dpr, unit: u }, S, { x: S.x, y: S.y, trail, at: SHOW.at, far, pins: true, line: way ? line(S, 4) : null, bold: SHOW.bold, boldDark: worldDark(S), calm: switches.calm, aside: true });
    const M = n && worldPics(S);
    if (M && cam && cam.ox > 0 && !cam.point) { const wide = Math.min(-M.x0, M.x1 - 100) - 0.5, z = 100 / (100 + 2 * wide); if (cam.z < z - 0.002) { far *= z / cam.z; return draw(); } }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (was && gone < SHOW.fade) { const k = gone / SHOW.fade * 2, q = k < 1 ? k : 2 - k; if (k < 1) g.drawImage(was, 0, 0, W, H); g.globalAlpha = q * q * (3 - 2 * q); g.fillStyle = tint; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } else was = null;
  };
  const frame = ts => hush(() => {
    raf = 0;
    if (dead) return;
    if (!node.isConnected) { if (last) return; }
    raf = requestAnimationFrame(frame);
    if (!here || !on || document.hidden || !node.isConnected) { last = ts; return; }
    size();
    const dt = Math.min(0.05, last ? (ts - last) / 1000 : 0); last = ts;
    const rate = clamp(+store.get('opt:slalom:speed', 1) || 1, 0.5, 1);
    acc += dt * rate;
    gone += dt;
    while (acc >= 1 / 60) { acc -= 1 / 60; go(1 / 60); }
    if (end != null) { was = el('canvas', {}); was.width = c.width; was.height = c.height; was.getContext('2d').drawImage(c, 0, 0); tint = evenOf(was); gone = 0; reset(); }
    draw();
  });
  const begin = () => {
    if (dead) return; here = true; node.classList.add('here');
    if (still()) { node.redraw = () => hush(() => { size(); draw(); }); requestAnimationFrame(node.redraw); } else if (!raf) raf = requestAnimationFrame(frame);
  };
  n = at || Math.max(1, store.get('opt:slalom:course', 1) | 0); reset();
  if (!n || worldReady(S)) begin();
  else worldBring(S).catch(() => false).then(ok => { if (dead) return; if (!ok) { n = 0; reset(); } begin(); });
  return { node, get S() { return S; }, on: v => { on = v; }, stop: () => { dead = true; if (raf) cancelAnimationFrame(raf); } };
}
