import { keep } from './slalompalette.js';
import { play as sfx } from '../core/sfx.js';

export const MENUS = { look: 'glass', veil: 'clear', glass: 0.72, snow: true, bird: 'stay', more: 'face', resume: 'count', first: 'says', word: true, show: true, sound: true, music: 'under' };
export function setMenus(o = {}) { for (const k of Object.keys(MENUS)) if (typeof o[k] === typeof MENUS[k]) MENUS[k] = o[k]; if (typeof document !== 'undefined') dress(); return MENUS; }
try {
  const h = typeof location !== 'undefined' ? decodeURIComponent('') : '', m = h.match(/[#&]menus=(\{[^}]*\})/);
  if (m) Object.assign(MENUS, JSON.parse(m[1]));
} catch {  }

export const X_ICON = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
const root = () => document.documentElement;
export const menusOn = () => MENUS.look === 'glass' && typeof document !== 'undefined' && root().classList.contains('sl-full');
const still = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));

export const MOVE = { rise: 420, sink: 300, turn: 340 };


const kindOf = n => (n.classList.contains('set') || n.classList.contains('sm-map') || n.querySelector(':scope > .dialog.page') ? 'page' : n.querySelector(':scope > .sheet.menu') ? 'menu' : null);
const depthOf = n => (n.querySelector(':scope > .sheet.mn-more') ? 1 : kindOf(n) === 'menu' ? 0 : 2);

let pane = null, shade = null, sill = null, now = null, y0 = null, watch = null, wait = false, leaving = [], grow = null;
const wrapOf = () => document.querySelector('.sl-wrap');

export function leave(node) {
  if (!node || !node.parentNode || node.classList.contains('going')) return;
  if (!menusOn()) { node.remove(); return; }
  const kind = kindOf(node);
  node.classList.add('going');
  node.setAttribute('inert', '');
  leaving.push({ node, kind, depth: kind ? depthOf(node) : 0 });
  soon();
}
function soon() { if (wait) return; wait = true; queueMicrotask(settle); }

function dress() {
  const on = menusOn(), h = root();
  h.classList.toggle('mn', on);
  h.classList.toggle('mn-soft', on && MENUS.veil === 'soft');
  h.classList.toggle('mn-word', on && MENUS.word);
  h.style.setProperty('--mn-snow', String(clamp(MENUS.glass, 0, 1)));
  if (!on && pane) { for (const n of [pane, shade, bird && bird.c]) if (n) n.remove(); pane = shade = sill = now = bird = null; clearTimeout(birdT); }
  else if (now) paintSill();
  dark();
}
const scheme = typeof matchMedia !== 'undefined' ? matchMedia('(prefers-color-scheme: dark)') : null;
function dark() {
  const h = root(), d = h.classList.contains('sl-night') || !!(scheme && scheme.matches);
  if (h.classList.contains('mn-dark') !== d) { h.classList.toggle('mn-dark', d); if (sill) sill.done = ''; if (now) paintSill(); }
}

export function startMenus() {
  if (watch || typeof MutationObserver === 'undefined') return;
  const over = document.getElementById('overlay');
  watch = new MutationObserver(list => { if (list.some(m => m.type === 'childList')) soon(); if (list.some(m => m.type === 'attributes')) dress(); });
  watch.observe(over, { childList: true });
  watch.observe(root(), { attributes: true, attributeFilter: ['class'] });
  if (scheme && scheme.addEventListener) scheme.addEventListener('change', dark);
  addEventListener('resize', () => { if (now) place(false); });
  dress();
}
export function watchWrap(wrap) { if (watch && wrap) watch.observe(wrap, { childList: true }); }

function make(wrap) {
  if (pane && pane.parentNode === wrap) return;
  if (pane) { pane.remove(); shade.remove(); }
  shade = document.createElement('div'); shade.className = 'mn-shade'; shade.setAttribute('aria-hidden', 'true');
  pane = document.createElement('div'); pane.className = 'mn-pane'; pane.setAttribute('aria-hidden', 'true');
  const c = document.createElement('canvas'); c.className = 'mn-sill';
  pane.append(c); sill = { c, done: '' };
  wrap.append(shade, pane);
}

let shut = null, opened = null;
export const whenShut = (fn, open = null) => { shut = fn; opened = open; };
export const menuOpen = () => !!now;

function settle() {
  wait = false;
  if (!menusOn()) return;
  const wrap = wrapOf(), over = document.getElementById('overlay');
  if (!wrap || !over) return;
  const open = [...wrap.querySelectorAll(':scope > .sm-map'), ...over.children].filter(n => !n.classList.contains('going') && kindOf(n));
  const top = open[open.length - 1] || null, was = now, gone = leaving;
  leaving = [];
  const old = gone.filter(g => g.kind).pop() || null;
  const fresh = top && top !== (was && was.node);
  const under = fresh && top.classList.contains('mn-under');
  const back = under || (fresh && was ? depthOf(top) < (old ? old.depth : was.depth) : false);
  for (const g of gone) {
    const how = !g.kind ? 'mn-fade' : top ? (back ? 'mn-out-right' : 'mn-out-left') : 'mn-sink';
    g.node.classList.remove('mn-rise', 'mn-in-right', 'mn-in-left');
    g.node.classList.add(how);
    setTimeout(() => g.node.remove(), (still() ? 160 : how === 'mn-sink' ? MOVE.sink : how === 'mn-fade' ? 200 : MOVE.turn) + 20);
  }
  if (!top) {
    if (was) { now = null; make(wrap); pane.classList.remove('down'); pane.classList.add('sinking'); lower(); say('close'); birdOff(); if (shut) shut(); }
    return;
  }
  if (!fresh) { if (was) place(true); return; }
  make(wrap);
  const n = { node: top, kind: kindOf(top), depth: depthOf(top), at: performance.now() };
  now = n; if (opened) opened();
  top.classList.remove('mn-under');
  for (const o of open) if (o !== top) { o.classList.remove('mn-rise', 'mn-in-right', 'mn-in-left'); o.classList.add('mn-under'); }
  top.classList.add(!was ? 'mn-rise' : back ? 'mn-in-left' : 'mn-in-right');
  pane.classList.remove('sinking'); pane.classList.toggle('down', back && was.kind === 'page');
  shade.classList.toggle('page', n.kind === 'page');
  if (!was) { set(innerHeight + 60, false); void pane.offsetWidth; }
  paintSill();
  place(true);
  say(!was ? 'open' : back ? 'back' : 'on');
  if (grow) grow.disconnect();
  const box = n.kind === 'menu' && top.querySelector('.sheet.menu');
  if (box && typeof ResizeObserver !== 'undefined') { let h = box.offsetHeight; grow = new ResizeObserver(() => { if (now === n && box.offsetHeight !== h) { h = box.offsetHeight; place(true); birdOff(); } }); grow.observe(box); }
  if (n.kind === 'menu') birdSoon(); else birdOff();
}

export const slopeHidden = () => !!now && now.kind === 'page' && performance.now() - now.at > MOVE.rise + 80;

function place(move) {
  if (!now || !pane) return;
  const box = now.kind === 'menu' && now.node.querySelector('.sheet.menu');
  if (box && now.depth === 0) root().style.setProperty('--mn-tall', String(box.offsetHeight));
  const y = box ? Math.round(innerHeight - box.offsetHeight) : -70;
  shade.classList.add('on');
  set(y, move);
}
function set(y, move) {
  y0 = y;
  pane.classList.toggle('quick', !move);
  pane.style.setProperty('--mn-y', y + 'px');
}
function lower() { shade.classList.remove('on', 'page'); set(innerHeight + 60, true); }
export function pull(dy, going = false) { if (pane && y0 != null) { pane.classList.toggle('quick', !going); pane.style.setProperty('--mn-y', (y0 + Math.max(0, dy)) + 'px'); } }


export function knob(seg, i, n) {
  if (!menusOn()) return;
  seg.classList.add('mn-seg');
  seg.style.setProperty('--n', n); seg.style.setProperty('--i', Math.max(0, i)); seg.classList.toggle('none', i < 0);
}

export const COUNT_AT = [0.44, 0.5, 0.56, 0.38, 0.62, 0.68, 0.74, 0.8];
export function countSpot(gates, w, h, r = 52) {
  const near = f => Math.min(999, ...gates.filter(q => q.x1 > w / 2 - r - 10 && q.x0 < w / 2 + r + 10).map(q => Math.abs(q.y - f * h)));
  return COUNT_AT.find(f => near(f) >= r + 24) ?? COUNT_AT.reduce((a, b) => (near(b) > near(a) ? b : a));
}


export function say(what, k = 0) {
  if (!menusOn() || !MENUS.sound) return;
  if (what === 'open') { sfx('mist', { gain: 0.75, rate: 1.35, lp: 2600 }); sfx('plop1', { delay: 0.2, gain: 0.54, rate: 0.85, lp: 1800 }); }
  else if (what === 'close') { sfx('mist', { gain: 0.6, rate: 1.65, lp: 2200 }); sfx('plop2', { delay: 0.14, gain: 0.46, rate: 0.95, lp: 1500 }); }
  else if (what === 'on') sfx('slide', { gain: 0.7, rate: 1.5, lp: 3200, dur: 0.24 });
  else if (what === 'back') sfx('slide', { gain: 0.62, rate: 1.25, lp: 2600, dur: 0.24 });
  else if (what === 'knob') sfx('poletick', { gain: 1.2, rate: 0.95 + 0.14 * k, lp: 5200 });
  else if (what === 'switch') sfx('poletick', { gain: 1.2, rate: k ? 1.18 : 0.88, lp: 5200 });
  else if (what === 'land') sfx('plop1', { gain: 0.32, rate: 1.7, lp: 2400 });
}
export const muffled = () => (menusOn() && MENUS.music === 'under' ? 1100 : 20000);


const LIP = 58;
const TONES = {
  day: { hi: [255, 255, 255], mid: [240, 246, 252], low: [196, 212, 231], rim: [255, 255, 255], shade: [58, 86, 128], cast: 0.16 },
  dusk: { hi: [255, 236, 224], mid: [226, 214, 230], low: [142, 146, 190], rim: [255, 240, 226], shade: [30, 34, 70], cast: 0.3 },
  night: { hi: [206, 222, 244], mid: [142, 164, 198], low: [70, 90, 126], rim: [226, 238, 255], shade: [4, 9, 20], cast: 0.36 },
};
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const css = (c, a = 1) => `rgba(${c.map(v => Math.round(clamp(v, 0, 255))).join(',')},${a})`;
const rnd = i => { const s = Math.sin(i * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const soft = x => { const i = Math.floor(x), f = ease(x - i); return rnd(i) + (rnd(i + 1) - rnd(i)) * f; };
export const heightAt = (x, W) => {
  const end = ease(clamp(Math.min(x + 26, W - x + 26) / 90, 0, 1));
  return (6 + 11 * soft(x / 74 + 3.3) + 3.2 * soft(x / 21 + 9.1) + 7 * Math.exp(-(((x - W * 0.3) / 46) ** 2))) * (0.55 + 0.45 * end);
};
function toneNow() { const h = root(), l = h.dataset.light || ''; return h.classList.contains('sl-night') ? (l === 'dusk' ? 'dusk' : 'night') : h.classList.contains('mn-dark') ? 'night' : 'day'; }

function paintSill() {
  if (!sill) return;
  const W = Math.max(1, wrapOf().clientWidth), H = LIP + 34, dpr = Math.min(3, devicePixelRatio || 1), t = toneNow(), key = [W, dpr, t, MENUS.snow].join();
  if (sill.done === key) return;
  sill.done = key;
  const c = sill.c; c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); c.style.width = W + 'px'; c.style.height = H + 'px';
  if (!MENUS.snow) return;
  keep(snow, null, [c.getContext('2d'), W, H, dpr, TONES[t], t]);
}
function snow(g, W, H, dpr, T, tone) {
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, W, H);
  const top = x => LIP - heightAt(x, W), under = x => LIP + 2.5 + 4.6 * soft(x / 17 + 5) ** 2 + 2.2 * soft(x / 6.3 + 1) ** 3;
  for (const [d, a] of [[17, 0.4], [9, 0.6], [4, 0.8]]) {
    const s = g.createLinearGradient(0, LIP, 0, LIP + d + 9);
    s.addColorStop(0, css(T.shade, T.cast * a * 0.55)); s.addColorStop(1, css(T.shade, 0));
    g.fillStyle = s; g.fillRect(0, LIP, W, d + 9);
  }
  const shape = () => { g.beginPath(); g.moveTo(-2, top(-2)); for (let x = -2; x <= W + 2; x += 2) g.lineTo(x, top(x)); for (let x = W + 2; x >= -2; x -= 2) g.lineTo(x, under(x)); g.closePath(); };
  const b = g.createLinearGradient(0, LIP - 26, 0, LIP + 8);
  b.addColorStop(0, css(T.hi)); b.addColorStop(0.5, css(T.mid)); b.addColorStop(0.86, css(T.low)); b.addColorStop(1, css(mix(T.low, T.shade, 0.18)));
  shape(); g.fillStyle = b; g.fill();
  g.save(); shape(); g.clip();
  for (let x = 0; x < W; x++) {
    const fall = top(x + 3) - top(x - 3);
    if (Math.abs(fall) < 0.05) continue;
    const c = fall > 0 ? T.low : T.rim, y = top(x), deep = fall > 0 ? 13 + fall * 6 : 13, s = g.createLinearGradient(0, y, 0, y + deep);
    s.addColorStop(0, css(c, fall > 0 ? clamp(fall * 0.38, 0, 0.55) : clamp(-fall * 0.34, 0, 0.6))); s.addColorStop(1, css(c, 0));
    g.fillStyle = s; g.fillRect(x, y, 1, deep);
  }
  for (let i = 0; i < W * 0.9; i++) {
    const x = rnd(i + 900) * W, y = top(x) + 1 + rnd(i + 5) ** 1.4 * (heightAt(x, W) + 3), up = rnd(i + 77) > 0.5;
    g.fillStyle = css(up ? T.rim : T.low, up ? 0.5 : 0.22); g.fillRect(x, y, 0.8, 0.8);
  }
  g.restore();
  g.lineWidth = 1.1; g.lineJoin = 'round'; g.strokeStyle = css(T.rim, tone === 'day' ? 0.95 : 0.8);
  g.beginPath(); for (let x = -2; x <= W + 2; x += 2) g[x < 0 ? 'moveTo' : 'lineTo'](x, top(x) + 0.5); g.stroke();
  if (tone === 'day') {
    g.globalCompositeOperation = 'destination-over';
    for (const [w, a] of [[9, 0.035], [5, 0.05], [2.4, 0.09]]) { g.lineWidth = w; g.strokeStyle = css(T.shade, a); g.beginPath(); for (let x = -2; x <= W + 2; x += 2) g[x < 0 ? 'moveTo' : 'lineTo'](x, top(x) - 0.4); g.stroke(); }
    g.globalCompositeOperation = 'source-over';
  }
  for (let i = 0; i < 7; i++) {
    const x = (0.06 + 0.88 * rnd(i + 41)) * W, y = top(x) + 2 + rnd(i + 12) * 6, r = 1.1 + rnd(i + 60) * 1.2;
    g.fillStyle = css(T.rim, 0.95); g.beginPath(); g.moveTo(x, y - r * 1.7); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r * 1.7); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r * 1.7); g.fill();
  }
}


const AFTER = { stay: 2600, soon: 500 };
const BIRD = { h: 190, fly: 0.8 };
let bird = null, birdT = 0;
function birdSoon() {
  clearTimeout(birdT);
  if (bird && bird.off == null) { bird.y0 = null; return; }
  if (MENUS.bird === 'off' || !MENUS.snow) return;
  birdT = setTimeout(birdIn, AFTER[MENUS.bird] || AFTER.stay);
}
function birdOff() {
  clearTimeout(birdT);
  if (bird && bird.off == null) { bird.off = bird.t; bird.from = { ...bird.p }; bird.side = bird.p.x < bird.W / 2 ? -1 : 1; }
}
function birdIn() {
  const wrap = wrapOf();
  if (!now || now.kind !== 'menu' || !wrap || bird || document.hidden) return;
  const W = wrap.clientWidth, c = document.createElement('canvas'), dpr = Math.min(3, devicePixelRatio || 1);
  c.className = 'mn-bird'; c.setAttribute('aria-hidden', 'true');
  c.width = Math.round(W * dpr); c.height = Math.round(BIRD.h * dpr); c.style.width = W + 'px'; c.style.height = BIRD.h + 'px';
  c.style.top = (y0 - BIRD.h + 20) + 'px';
  wrap.append(c);
  const calm = still(), side = Math.random() < 0.5 ? -1 : 1, x = (0.24 + 0.5 * Math.random()) * W;
  bird = { c, g: c.getContext('2d'), W, dpr, t: 0, last: 0, side, off: null, calm, at: x, p: { x, y: 0, face: -side, head: 0, tail: 0.75, dip: 0, puff: 0, wing: 0, open: 0, hop: 0 }, act: null, next: BIRD.fly + 0.7, puffs: [] };
  if (calm) c.classList.add('calm');
  requestAnimationFrame(birdFrame);
}
const ACTS = {
  hop: { len: 0.24, go(b, k) { b.p.x = b.a0 + b.dx * k; b.p.hop = Math.sin(Math.PI * k) * 5.5; b.p.dip = k < 0.15 ? k * 4 : k > 0.85 ? (1 - k) * 4 : 0; } },
  look: { len: 1.1, go(b, k) { b.p.head = b.to * ease(clamp(k / 0.12, 0, 1)) * (1 - ease(clamp((k - 0.88) / 0.12, 0, 1))); } },
  turn: { len: 0.2, go(b, k) { if (k > 0.5 && !b.did) { b.did = true; b.p.face *= -1; } b.p.hop = Math.sin(Math.PI * k) * 2.5; } },
  flick: { len: 0.5, go(b, k) { b.p.tail = 0.75 + 0.42 * Math.sin(k * Math.PI * 4) * (1 - k); } },
  peck: { len: 0.95, go(b, k) { const q = (k * 2.4) % 1; b.p.dip = k < 0.83 ? 1.5 * Math.sin(Math.PI * clamp(q * 1.5, 0, 1)) : 0; b.p.head = 0; } },
  fluff: { len: 2.6, go(b, k) { b.p.puff = ease(k / 0.12) * (1 - ease((k - 0.86) / 0.14)) * (1 + 0.05 * Math.sin(k * 60) * (k < 0.3 ? 1 : 0)); } },
  sing: { len: 1.5, go(b, k) { const on = ease(k / 0.1) * (1 - ease((k - 0.9) / 0.1)); b.p.up = on; b.p.open = on * (0.55 + 0.45 * Math.sin(k * 118)); b.p.puff = on * 0.4; b.p.tail = 0.75 + 0.3 * on; } },
};
const NEXT = ['hop', 'hop', 'look', 'flick', 'peck', 'look', 'hop', 'turn', 'fluff', 'sing'];
function birdFrame(ms) {
  const b = bird;
  if (!b) return;
  const dt = b.last ? Math.min(0.05, (ms - b.last) / 1000) : 0; b.last = ms; b.t += dt;
  const W = b.W, base = BIRD.h - 20, ground = x => base - heightAt(clamp(x, 0, W), W) + 1.2, p = b.p;
  let fly = null, a = 1;
  if (b.off != null) {
    const e = (b.t - b.off) / 0.62, x = b.from.x + b.side * (W * 0.5 + 40) * e ** 1.35, y = ground(b.from.x) - 105 * Math.sin(Math.min(1, e) * 1.35);
    if (e >= 1 || b.calm) { b.c.remove(); bird = null; return; }
    p.face = b.side; fly = { x, y, tilt: -0.5 + 0.25 * e }; a = 1 - ease((e - 0.75) / 0.25);
  } else if (b.t < BIRD.fly && !b.calm) {
    const k = b.t / BIRD.fly, q = 1 - (1 - k) ** 1.9, x0 = b.side < 0 ? -26 : W + 26;
    fly = { x: x0 + (b.at - x0) * q, y: ground(b.at) - (1 - k) * 74 - Math.sin(k * Math.PI) * 15, tilt: k > 0.72 ? -0.55 * ((k - 0.72) / 0.28) : 0.14 };
  } else {
    if (!b.landed) { b.landed = true; for (let i = 0; i < 9; i++) b.puffs.push({ x: b.at, v: (rnd(i + b.t * 97) - 0.5) * 38, u: 14 + rnd(i + 3) * 20, t: 0 }); say('land'); }
    p.dip = Math.max(0, 1.4 - (b.t - BIRD.fly) * 9);
    if (!b.act && b.t >= b.next && !b.calm) {
      let kind = NEXT[Math.floor(Math.random() * NEXT.length)];
      if (kind === b.lastAct && kind !== 'hop') kind = 'hop';
      b.act = { kind, at: b.t }; b.lastAct = kind; b.did = false; b.a0 = p.x; b.to = (Math.random() < 0.5 ? -1 : 1) * (0.7 + 0.3 * Math.random());
      b.dx = p.face * (7 + 8 * Math.random());
      if (kind === 'hop' && (p.x + b.dx < W * 0.12 || p.x + b.dx > W * 0.84)) b.act.kind = 'turn';
    }
    if (b.act) {
      const A = ACTS[b.act.kind], k = (b.t - b.act.at) / A.len;
      A.go(b, clamp(k, 0, 1));
      if (k >= 1) { Object.assign(p, { hop: 0, head: 0, tail: 0.75, dip: 0, puff: 0, open: 0, up: 0 }); b.next = b.t + (b.act.kind === 'hop' && Math.random() < 0.6 ? 0.07 : 0.3 + 1.2 * Math.random()); b.act = null; }
    }
  }
  const g = b.g; g.setTransform(b.dpr, 0, 0, b.dpr, 0, 0); g.clearRect(0, 0, W, BIRD.h);
  keep(drawBird, null, [g, b, fly, ground, a, dt]);
  requestAnimationFrame(birdFrame);
}
function drawBird(g, b, fly, ground, a, dt) {
  const p = b.p, x = fly ? fly.x : p.x, gy = ground(x), y = fly ? fly.y : gy - p.hop;
  if (fly && b.off == null) p.x = b.at;
  const T = TONES[toneNow()], dim = toneNow() === 'day' ? 0 : toneNow() === 'dusk' ? 0.3 : 0.42;
  const col = (c, k = 1) => css(mix(c, T.shade, dim), k);
  if (!fly) { g.fillStyle = css(T.shade, 0.24 * a); g.beginPath(); g.ellipse(x + 2.5, gy + 0.3, 8 - p.hop * 0.4, 1.7, 0, 0, 7); g.fill(); }
  for (const q of b.puffs) { q.t += dt; const k = q.t / 0.5; if (k < 1) { g.fillStyle = css(T.rim, (1 - k) * 0.9); g.beginPath(); g.arc(q.x + q.v * q.t, gy - q.u * q.t + 60 * q.t * q.t, 1.25 * (1 - k * 0.4), 0, 7); g.fill(); } }
  paintBird(g, p, { x, y, fly, t: b.t, col, a });
}
export { ACTS as BIRD_ACTS, NEXT as BIRD_NEXT };
export const birdTone = (tone = 'day', dim = 0) => (c, k = 1) => css(mix(c, TONES[tone].shade, dim), k);
export function paintBird(g, p, { x = 0, y = 0, fly = null, t: beat = 0, k: size = 1.12, col = birdTone(), a = 1 } = {}) {
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(p.face, 1); g.scale(size, size);
  const DARK = [70, 42, 26], BACK = [122, 76, 45], WARM = [160, 106, 66], PALE = [222, 192, 156], BELLY = [188, 148, 108];
  const by = -8.4 + p.dip * 1.1, r = 1 + 0.13 * p.puff;
  if (!fly) { g.strokeStyle = col([92, 62, 46]); g.lineWidth = 0.85; g.lineCap = 'round'; g.beginPath(); g.moveTo(-0.9, by + 5); g.lineTo(-0.3, -0.2); g.moveTo(1.7, by + 5); g.lineTo(2.1, -0.2); g.moveTo(-0.3, -0.2); g.lineTo(1.4, 0.1); g.moveTo(2.1, -0.2); g.lineTo(3.8, 0.1); g.stroke(); }
  if (fly) g.rotate(fly.tilt); else { g.translate(0.4, by + 4); g.rotate(p.dip * 0.5 - (p.up || 0) * 0.32); g.translate(-0.4, -by - 4); }
  g.save(); g.translate(-5.4 * r, by - 1); g.rotate(fly ? -0.06 : p.tail);
  g.fillStyle = col(BACK); g.beginPath(); g.moveTo(1.5, -1.9); g.lineTo(-7.4, -1.7); g.quadraticCurveTo(-8.3, 0, -7.2, 1.5); g.lineTo(1.5, 2); g.closePath(); g.fill();
  g.strokeStyle = col(DARK, 0.75); g.lineWidth = 0.6; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-1.5 - i * 1.6, -1.8); g.lineTo(-1.8 - i * 1.6, 1.7); g.stroke(); }
  g.restore();
  const bg = g.createLinearGradient(0, by - 6.5 * r, 0, by + 6.2 * r); bg.addColorStop(0, col(WARM)); bg.addColorStop(0.42, col(BACK)); bg.addColorStop(0.72, col(BELLY)); bg.addColorStop(1, col(mix(BELLY, DARK, 0.25)));
  g.fillStyle = bg; g.beginPath(); g.ellipse(-0.3, by, 6.9 * r, 5.9 * r, -0.16, 0, 7); g.fill();
  g.strokeStyle = col(DARK, 0.42); g.lineWidth = 0.55; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-4.2 + i * 1.7, by + 4.1 * r - Math.abs(i - 2) * 0.5, 1.1, 0.4, 2.6); g.stroke(); }
  if (fly) {
    const w = Math.sin(beat * 88);
    g.fillStyle = col(BACK, 0.62); g.beginPath(); g.moveTo(1.6, by - 2.4); g.quadraticCurveTo(-2, by - 9 - 7 * w, -7.4, by - 7 - 9 * w); g.quadraticCurveTo(-6, by - 2, -2.4, by - 0.6); g.closePath(); g.fill();
    g.fillStyle = col(WARM, 0.34); g.beginPath(); g.moveTo(1.6, by - 2.4); g.quadraticCurveTo(-2, by - 8 + 8 * w, -7.4, by - 6 + 10 * w); g.quadraticCurveTo(-6, by - 1, -2.4, by - 0.6); g.closePath(); g.fill();
  } else {
    g.fillStyle = col(mix(BACK, DARK, 0.2)); g.beginPath(); g.moveTo(2.4, by - 2.6); g.quadraticCurveTo(-2, by - 4, -6.6 * r, by + 0.4); g.quadraticCurveTo(-3.2, by + 3.1, 1.2, by + 1.9); g.quadraticCurveTo(3.4, by + 0.4, 2.4, by - 2.6); g.fill();
    g.strokeStyle = col(DARK, 0.7); g.lineWidth = 0.5; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0.6 - i * 1.6, by - 1.9 + i * 0.45); g.lineTo(-0.2 - i * 1.6, by + 1.7); g.stroke(); }
    g.strokeStyle = col(PALE, 0.55); g.beginPath(); g.moveTo(1.8, by - 2.3); g.quadraticCurveTo(-1.8, by - 3.2, -5.6, by - 0.2); g.stroke();
  }
  const t = p.head, hx = 4.7 - 0.5 * Math.abs(t), hy = by - 5 - (p.up || 0) * 1.1, turn = Math.cos(t * 1.25), out = 3.7 * turn;
  g.fillStyle = col(WARM); g.beginPath(); g.ellipse(hx, hy, 4.15 * (1 + 0.05 * p.puff), 3.9, 0, 0, 7); g.fill();
  g.fillStyle = col(BACK); g.beginPath(); g.ellipse(hx - 0.4, hy - 1.7, 3.6, 2, -0.1, 0, 7); g.fill();
  g.fillStyle = col(PALE); g.beginPath(); g.ellipse(hx + 1.1 * turn, hy + 2.1, 2.3, 1.5, 0.2, 0, 7); g.fill();
  g.strokeStyle = col(PALE); g.lineWidth = 0.95; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx + 2.6 * turn, hy - 1.2); g.quadraticCurveTo(hx, hy - 1.9, hx - 2.9 * turn, hy - 0.7); g.stroke();
  g.fillStyle = col([58, 42, 34]); const op = (p.open || 0) * 1.1;
  g.beginPath(); g.moveTo(hx + 3.4 * turn, hy - 0.5); g.quadraticCurveTo(hx + 3.4 * turn + out * 0.7, hy - 0.6 - op, hx + 3.6 * turn + out, hy + 0.35 - op); g.lineTo(hx + 3.4 * turn, hy + 0.45); g.closePath(); g.fill();
  if (op > 0.05) { g.beginPath(); g.moveTo(hx + 3.4 * turn, hy + 0.3); g.lineTo(hx + 3.2 * turn + out * 0.85, hy + 0.9 + op); g.lineTo(hx + 3 * turn, hy + 1); g.closePath(); g.fill(); }
  const ex = hx + 1.5 * turn + (Math.abs(t) > 0.6 ? 0.3 : 0);
  g.fillStyle = col([24, 18, 16]); g.beginPath(); g.arc(ex, hy - 0.1, 0.95, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(ex + 0.3, hy - 0.45, 0.32, 0, 7); g.fill();
  g.restore();
}
