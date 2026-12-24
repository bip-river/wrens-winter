
import { wrenSvg, FACE_REST, FACE_OF } from './slalomwrenart.js';
import { faceLife } from './slalomwrenface.js';
import { ensureGrain } from './slalomwrengrain.js';
import { headOn, headIn } from './slalomheadshow.js';

const wander = (t, seed, rate = 1) => Math.sin(t * rate * 0.91 + seed) * 0.5 + Math.sin(t * rate * 1.73 + seed * 2.1) * 0.3 + Math.sin(t * rate * 2.97 + seed * 3.7) * 0.2;
const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const env = (u, a = 0.25, b = 0.3) => u < a ? ease(u / a) : u > 1 - b ? ease((1 - u) / b) : 1;
const bump = (u, u0, u1) => u <= u0 || u >= u1 ? 0 : Math.sin(Math.PI * (u - u0) / (u1 - u0));
const TAU = Math.PI * 2;

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const STANDING = ['skis', 'lean', 'shoulder', 'cheer', 'wave', 'goggles', 'stretch', 'look', 'blow', 'hips', 'chin', 'clap', 'lookback'];

export const MOMENTS = {
  glance:    { dur: [1.6, 2.6], w: 3, make: r => ({ s: r() < 0.5 ? -1 : 1, a: 0.4 + r() * 0.35 }),
               at: (u, p) => { const e = env(u, 0.18, 0.32), eye = env(u, 0.08, 0.3); return { head: [p.s * 3 * e, p.s * p.a * e], look: p.s * 1.3 * eye }; }, blink: true },
  lookabout: { dur: [3.2, 4.2], w: 1.5, make: r => ({ s: r() < 0.5 ? -1 : 1 }),
               at: (u, p) => { const k = Math.sin(u * TAU) * env(u, 0.12, 0.15); return { head: [p.s * 2.5 * k, p.s * 0.55 * k], look: p.s * 1.2 * Math.sin(u * TAU + 0.5) * env(u, 0.08, 0.15) }; }, blink: true },
  settle:    { dur: [2.8, 4.4], w: 2, make: r => ({ s: r() < 0.5 ? -1 : 1 }),
               at: (u, p) => { const e = env(u, 0.3, 0.35); return { hip: [p.s * 5 * e, p.s * 3 * e], sh: -p.s * 2 * e, lean: -p.s * 0.8 * e }; } },
  shrug:     { dur: [1.3, 1.8], w: 1.2, make: () => ({}),
               at: u => ({ breath: 1.6 * bump(u, 0.05, 0.6), sh: 1.6 * Math.sin(u * TAU) * env(u, 0.15, 0.25) }) },
  stamp:     { dur: [1.3, 1.7], w: 1.6, poses: STANDING, make: r => ({ s: r() < 0.5 ? 0 : 1 }),
               at: (u, p) => {
                 const a = bump(u, 0.08, 0.42), b = bump(u, 0.52, 0.88), f = [[0, 0], [0, 0]];
                 f[p.s][1] = 9 * a; f[1 - p.s][1] = 9 * b;
                 const lean = (p.s ? -1 : 1) * (a - b);
                 return { feet: f, hip: [lean * 3, lean * 2.5], sh: -lean * 1.2, drop: 1.5 * (a + b) };
               } },
  bounce:    { dur: [1.1, 1.5], w: 1.3, poses: STANDING, make: () => ({}),
               at: u => ({ drop: 3.6 * (1 - Math.cos(u * TAU * 2)) / 2 * env(u, 0.1, 0.1), breath: 0.4 * bump(u, 0, 1) }) },
  wave:      { dur: [1.6, 2.6], w: 5, poses: ['wave', 'sitwave'], make: r => ({ n: 3 + Math.floor(r() * 3) }),
               at: (u, p) => { const e = env(u, 0.15, 0.2); return { hR: [Math.sin(u * TAU * p.n) * 9 * e, -5 * e], head: [2 * e, 0.1 * e], sh: -1 * e }; } },
  pump:      { dur: [1.2, 1.6], w: 4, poses: ['cheer'], make: () => ({}),
               at: u => { const k = Math.abs(Math.sin(u * TAU)) * env(u, 0.08, 0.1); return { hL: [0, -9 * k], hR: [0, -9 * k], drop: -5 * k, feet: [[0, 5 * k], [0, 5 * k]] }; } },
  regrip:    { dur: [1.1, 1.5], w: 2.5, poses: ['skis'], make: () => ({}),
               at: u => ({ hR: [0, -7 * bump(u, 0.05, 0.55) + 2 * bump(u, 0.55, 0.95)], sh: 1 * bump(u, 0.05, 0.55) }) },
  rockskis:  { dur: [2.2, 3], w: 2, poses: ['skis'], make: r => ({ s: r() < 0.5 ? -1 : 1 }),
               at: (u, p) => ({ hR: [p.s * 5 * Math.sin(u * TAU) * env(u, 0.2, 0.2), 0], head: [0, 0.15 * p.s * env(u)] }) },
  hitch:     { dur: [1, 1.4], w: 3, poses: ['shoulder'], make: () => ({}),
               at: u => ({ hR: [0, -7 * bump(u, 0.05, 0.45) + 2 * bump(u, 0.45, 0.85)], sh: -2.2 * bump(u, 0.05, 0.5), drop: 1.5 * bump(u, 0.4, 0.9) }) },
  leanin:    { dur: [2.2, 3], w: 2.5, poses: ['lean'], make: () => ({}),
               at: u => { const e = env(u, 0.3, 0.35); return { drop: 4 * e, lean: 1.6 * e, head: [2 * e, -0.15 * e] }; } },
  press:     { dur: [1.1, 1.5], w: 3, poses: ['goggles'], make: () => ({}),
               at: u => ({ hL: [0, 1.5 * bump(u, 0, 1)], hR: [0, 1.5 * bump(u, 0, 1)], head: [0, 0.14 * Math.sin(u * TAU * 2) * env(u, 0.1, 0.2)] }) },
  rock:      { dur: [2.6, 3.4], w: 2.5, poses: ['sit', 'sitlook'], make: r => ({ s: r() < 0.5 ? -1 : 1 }),
               at: (u, p) => { const k = p.s * Math.sin(u * TAU) * env(u, 0.15, 0.15); return { lean: 3.2 * k, hip: [2 * k, 0], head: [-2 * k, 0] }; } },
  hug:       { dur: [1.8, 2.4], w: 2, poses: ['sit'], make: () => ({}),
               at: u => { const e = env(u, 0.3, 0.4); return { hL: [1.5 * e, -3 * e], hR: [-1.5 * e, -3 * e], breath: 1.2 * e, sh: 0.8 * e }; } },
  deeper:    { dur: [3.4, 4.6], w: 3, poses: ['stretch'], make: () => ({}),
               at: u => { const e = env(u, 0.35, 0.35); return { lean: -5 * e, hR: [-9 * e, -5 * e], hip: [3 * e, 1 * e], head: [-3 * e, 0], breath: 0.8 * e }; } },
  comeup:    { dur: [2.6, 3.4], w: 2, poses: ['stretch'], make: () => ({}),
               at: u => { const e = env(u, 0.3, 0.4); return { lean: 8 * e, hR: [12 * e, 8 * e], hip: [-4 * e, 2 * e], head: [7 * e, 0], sh: -1 * e }; } },
  tuckpump:  { dur: [1.5, 2], w: 3, poses: ['tuck'], make: () => ({}),
               at: u => ({ drop: 5 * (1 - Math.cos(u * TAU * 2)) / 2 * env(u, 0.1, 0.1), hL: [0, 1.5 * bump(u, 0, 1)], hR: [0, 1.5 * bump(u, 0, 1)] }) },
  wiggle:    { dur: [1.4, 1.8], w: 2.5, poses: ['tuck'], make: () => ({}),
               at: u => { const k = Math.sin(u * TAU * 2) * env(u, 0.15, 0.15); return { hip: [4 * k, 2 * k], sh: -1.5 * k, head: [-1.5 * k, 0] }; } },
  scan:      { dur: [2.6, 3.6], w: 3, poses: ['look', 'sitlook'], make: r => ({ s: r() < 0.5 ? -1 : 1 }),
               at: (u, p) => { const k = Math.sin(u * Math.PI) * env(u, 0.2, 0.2); return { head: [0, p.s * 0.3 * k], look: p.s * 0.8 * k, hR: [p.s * 2 * k, 0] }; } },
  rub:       { dur: [1.6, 2.2], w: 3, poses: ['blow'], make: () => ({}),
               at: u => { const k = Math.sin(u * TAU * 3) * env(u, 0.15, 0.2); return { hL: [0, 2 * k], hR: [0, -2 * k], breath: 0.6 * bump(u, 0, 1), sh: 0.8 * k }; } },
  sway:      { dur: [2.2, 3], w: 3, poses: ['hips'], make: r => ({ s: r() < 0.5 ? -1 : 1 }),
               at: (u, p) => { const k = p.s * Math.sin(u * TAU) * env(u, 0.2, 0.2); return { hip: [5 * k, 2.5 * Math.abs(k)], sh: -1.6 * k, head: [3 * k, 0.12 * k] }; } },
  strap:     { dur: [1.4, 2], w: 4, poses: ['chin'], make: () => ({}),
               at: u => { const k = Math.sin(u * TAU * 3) * env(u, 0.15, 0.2), e = env(u, 0.2, 0.3); return { hL: [0, 2 * k], hR: [0, -2 * k], head: [-3 * e, 0], squint: 0.3 * e }; } },
  clapping:  { dur: [1.5, 2.2], w: 5, poses: ['clap'], make: r => ({ n: 3 + Math.floor(r() * 3) }),
               at: (u, p) => { const k = Math.abs(Math.sin(u * Math.PI * p.n)) * env(u, 0.08, 0.12); return { hL: [-7 * k, -1 * k], hR: [7 * k, -1 * k], breath: 0.5 * bump(u, 0, 1), drop: 1 * k }; } },
  peer:      { dur: [2.2, 3.2], w: 3, poses: ['lookback'], make: () => ({}),
               at: u => { const e = env(u, 0.3, 0.3); return { head: [-3 * e, -0.12 * e], look: -0.5 * e, lean: -1 * e, hip: [-2 * e, 1 * e] }; } },
  sun:       { dur: [3, 4.4], w: 3, poses: ['sitback'], make: () => ({}),
               at: u => { const e = env(u, 0.3, 0.35); return { head: [-4 * e, 0], lean: -2 * e, squint: 0.7 * e, breath: 1 * e }; } },
  shake:     { dur: [1.4, 1.8], w: 0, make: () => ({}),
               at: u => { const e = env(u, 0.1, 0.3); return { head: [0, 0.28 * Math.sin(u * TAU * 4) * e], sh: 1.2 * Math.sin(u * TAU * 4 + 1) * e, snowPuff: u < 0.15 ? 0 : Math.min(0.999, (u - 0.15) / 0.8) }; } },
  sneeze:    { dur: [1.6, 1.9], w: 0, make: () => ({}),
               at: u => {
                 const pre = ease(u / 0.45) * (u < 0.5 ? 1 : 0), hit = bump(u, 0.45, 0.8);
                 return { head: [-4 * pre + 7 * hit, 0], breath: 1.5 * pre, squint: 0.5 * pre, blink: u > 0.44 && u < 0.62 ? 1 : 0, drop: 2.5 * hit, sh: 1.5 * hit, snowPuff: u > 0.48 ? Math.min(0.999, (u - 0.48) / 0.5) : 0 };
               } },
  shiver:    { dur: [0.7, 0.9], w: 0, make: () => ({}),
               at: (u, p, t) => { const e = env(u, 0.1, 0.4); return { hip: [Math.sin(t * 61) * 0.9 * e, 0], sh: Math.sin(t * 53) * 1.1 * e, head: [Math.sin(t * 47) * 1.3 * e, 0], breath: 0.8 * e }; } },
};

const ADD = (m, k, v) => {
  if (v == null) return;
  if (typeof v === 'number') { m[k] = (m[k] || 0) + v; return; }
  if (k === 'feet') { m.feet = m.feet || [[0, 0], [0, 0]]; for (const i of [0, 1]) for (const j of [0, 1]) m.feet[i][j] += v[i][j]; return; }
  m[k] = m[k] || [0, 0]; m[k][0] += v[0]; m[k][1] += v[1];
};

export const DOING = {
  lean:    { dur: [4, 7.5], next: { look: 2, wave: 1, blow: 1.4, stretch: 1.4, goggles: 1.2, hips: 1.2, lookback: 1, chin: 0.8, clap: 0.8 } },
  look:    { dur: [3, 5], next: { lean: 2, wave: 1, stretch: 0.6, lookback: 0.6, hips: 0.6 } },
  wave:    { dur: [2.6, 4], next: { lean: 2, look: 1, hips: 0.5 } },
  blow:    { dur: [3, 4.5], next: { lean: 2, stretch: 1, look: 0.6, clap: 1 } },
  stretch: { dur: [4.5, 7], next: { lean: 2, goggles: 1, hips: 0.6 } },
  hips:    { dur: [3.5, 6], next: { lean: 1.5, look: 1, lookback: 1, clap: 0.6 } },
  lookback: { dur: [2.6, 4], next: { lean: 2, hips: 1, look: 0.6 } },
  chin:    { dur: [2.4, 3.4], next: { lean: 1.5, goggles: 1, hips: 0.6 } },
  clap:    { dur: [2.2, 3.2], next: { lean: 1.5, blow: 0.8, hips: 0.8 } },
  goggles: { dur: [1.6, 2.2], next: { tuck: 1 }, back: { lean: 2, look: 1, hips: 0.6 } },
  tuck:    { dur: [3.5, 5.5], next: { goggles: 1 } },
  cheer:   { dur: [2.6, 3.4], next: { lean: 1 } },
  sit:     { dur: [5, 9], next: { sitback: 1.4, sitwave: 1, sitlook: 1.2 } },
  sitback: { dur: [5, 8], next: { sit: 2, sitlook: 0.8 } },
  sitwave: { dur: [2.6, 3.6], next: { sit: 1.5, sitback: 1 } },
  sitlook: { dur: [3, 5], next: { sit: 1.6, sitback: 0.8, sitwave: 0.6 } },
  skis:    { dur: [1e9, 1e9], next: {} },
  shoulder: { dur: [1e9, 1e9], next: {} },
};
export const REACT = {
  proud: { doing: 'cheer', moments: ['pump', 'pump'], after: 'grin' },
  laugh: { doing: 'cheer', moments: ['pump'], after: 'grin' },
  grin:  { doing: 'wave', moments: ['wave'], after: 'grin' },
  snowy: { doing: 'lean', moments: ['shake'], after: 'snowy' },
  wow:   { doing: 'look', moments: ['scan'], after: 'calm' },
  calm:  { doing: 'lean', moments: ['shrug'], after: 'calm' },
};
export const RARE = {
  bird:   { dur: [9, 12], w: 1, not: ['tuck', 'goggles'] },
  flake:  { dur: [3.4, 4], w: 1.2, not: ['blow', 'goggles', 'tuck', 'look', 'chin', 'sitlook'] },
  sneeze: { dur: [1.6, 1.9], w: 0.8, not: ['tuck', 'blow', 'goggles', 'chin'] },
  hare:   { dur: [5.5, 6.5], w: 1, not: ['tuck', 'goggles'], full: true },
  clump:  { dur: [4.6, 5.4], w: 0.9, not: ['tuck', 'goggles'] },
  yawn:   { dur: [2.6, 3.2], w: 0.7, not: ['tuck', 'goggles', 'blow', 'chin', 'sitwave'] },
};

export function wrenLife(spec, { seed = (Math.random() * 1e9) | 0, reduced = false, face = false, recent = [], did = null } = {}) {
  const r = rng(seed), S = (seed % 997) / 97;
  const flow = typeof spec === 'object' && spec ? spec.flow : null;
  const baseMood = (typeof spec === 'object' && spec && spec.mood) || 'calm';
  const react = flow === 'finish' ? REACT[baseMood] || REACT.calm : null;
  const pose = typeof spec === 'string' ? spec : react ? react.doing : spec.pose || 'lean';
  const st = {
    pose, reduced, t: 0, ph: r(), wt: 0, flow, bust: !!(spec && spec.bust),
    from: null, trAt: 0, trDur: 1, doingUntil: 0, goggDown: pose === 'tuck', mood: baseMood,
    queue: react ? react.moments.slice() : [], hard: flow === 'finish' ? 1 : 0,
    rare: null, rareAt: 3 + r() * 30,
    wdir: r() < 0.5 && !face ? -1 : 1,
    blinkAt: 0.6 + r() * 2, blinks: [],
    act: null, actAt: 1.2 + r() * 2,
    gust: null, gustAt: 4 + r() * 6,
  };
  if (face) st.face = faceLife({ mood: baseMood, r, reduced, recent, did });
  const pick = () => {
    const list = Object.entries(MOMENTS).filter(([, m]) => m.w && (!m.poses || m.poses.includes(st.pose)) && !(st.pose === 'cheer' && m !== MOMENTS.pump && m.poses));
    let tot = list.reduce((a, [, m]) => a + m.w, 0), x = r() * tot;
    for (const [k, m] of list) { x -= m.w; if (x <= 0) return k; }
    return list[0][0];
  };
  const start = (k, t) => {
    const m = MOMENTS[k];
    st.act = { k, t0: t, dur: m.dur[0] + r() * (m.dur[1] - m.dur[0]), p: m.make(r) };
    if (m.blink && r() < 0.6) st.blinkAt = t + 0.02;
  };
  const weighted = (o) => { const e = Object.entries(o); let x = r() * e.reduce((a, [, w]) => a + w, 0); for (const [k, w] of e) { x -= w; if (x <= 0) return k; } return e[0] && e[0][0]; };
  const durOf = k => { const d = (DOING[k] || DOING.lean).dur; return d[0] + r() * (d[1] - d[0]); };
  st.doingUntil = (flow === 'finish' ? 3 : 2.5) + r() * 3;
  const moveOn = (t) => {
    const D = DOING[st.pose]; if (!D) return;
    let nx = st.pose === 'goggles' && !st.goggDown ? D.back : D.next;
    if (st.bust && nx) nx = Object.fromEntries(Object.entries(nx).filter(([k0]) => !['tuck', 'goggles', 'stretch', 'sit', 'sitback', 'sitwave', 'sitlook'].includes(k0)));
    const k = nx && weighted(nx); if (!k) { st.doingUntil = 1e12; return; }
    st.from = st.pose; st.pose = k; st.trAt = t; st.trDur = k === 'tuck' || st.from === 'tuck' ? 1.6 : 1.1 + r() * 0.6;
    st.doingUntil = t + st.trDur + durOf(k);
    st.actAt = Math.max(st.actAt, t + st.trDur + 0.4);
  };
  st.at = (t) => {
    const dt = Math.max(0, Math.min(0.2, t - st.t)); st.t = t;
    const a = reduced ? 0.6 : 1, m = {};
    if (flow && !reduced) {
      if (!st.from && !st.act && t >= st.doingUntil) moveOn(t);
      if (st.from) {
        const u = (t - st.trAt) / st.trDur;
        if (u >= 1) st.from = null;
        else { m.from = st.from; m.mixK = u; }
      }
      if (st.pose === 'goggles' && !st.from) {
        if (!st.gFlip && t >= st.doingUntil - 0.9) { st.goggDown = !st.goggDown; st.gFlip = true; }
      } else st.gFlip = false;
      st.hard = Math.max(0, st.hard - dt / 12);
    }
    m.pose = st.pose;
    const shown = st.from && m.mixK < 0.5 ? st.from : st.pose;
    m.mood = !flow ? st.mood
      : st.goggDown && (shown === 'tuck' || shown === 'goggles') ? 'focus'
      : shown === 'wave' && st.mood !== 'snowy' ? 'grin'
      : react && t > 4 ? react.after
      : st.mood === 'focus' ? 'calm' : st.mood;
    const per = (4.2 + 0.5 * wander(t, S + 1, 0.05)) * (1 - 0.5 * st.hard);
    st.ph = (st.ph + dt / per) % 1;
    const b = 0.5 - 0.5 * Math.cos(st.ph * TAU);
    m.breath = b * a;
    if (st.ph > 0.5) { const pa = (st.ph - 0.5) / 0.5; m.puffAge = pa; m.puff = env(pa, 0.12, 0.65) * (st.pose === 'tuck' ? 0.6 : 1); }
    const w1 = wander(t, S + 3, 0.11);
    ADD(m, 'hip', [3.2 * w1 * a, 1.6 * w1 * a]); ADD(m, 'sh', -1.1 * w1 * a);
    ADD(m, 'lean', 1.2 * wander(t, S + 5, 0.17) * a);
    ADD(m, 'head', [2.2 * wander(t, S + 9, 0.23) * a, 0.08 * wander(t, S + 13, 0.19) * a]);
    ADD(m, 'hL', [0.8 * wander(t, S + 17, 0.31), 0.8 * wander(t, S + 19, 0.27)]);
    ADD(m, 'hR', [0.8 * wander(t, S + 23, 0.29), 0.8 * wander(t, S + 29, 0.33)]);
    if (t >= st.blinkAt) {
      st.blinks.push(t); if (r() < 0.18) st.blinks.push(t + 0.26);
      st.blinkAt = t + 1.8 + r() * 3.8;
    }
    st.blinks = st.blinks.filter(b0 => t - b0 < 0.2);
    m.blink = Math.max(0, ...st.blinks.map(b0 => bump(t - b0, 0, 0.17)));
    let gust = 0;
    if (!reduced) {
      if (!st.gust && t >= st.gustAt) st.gust = { t0: t, dur: 2.4 + r() * 2, peak: 0.45 + r() * 0.55 };
      if (st.gust) {
        const u = (t - st.gust.t0) / st.gust.dur;
        if (u >= 1) {
          if (st.gust.peak > 0.78 && !face && !st.act && r() < 0.5) start('shiver', t);
          st.gust = null; st.gustAt = t + (face ? 4 + r() * 6 : 7 + r() * 10);
        } else gust = st.gust.peak * (u < 0.25 ? ease(u / 0.25) : 1 - ease((u - 0.25) / 0.75));
      }
    }
    const wind = st.wdir * (0.24 + 0.08 * wander(t, S + 31, 0.4) + gust) * (reduced ? 0.6 : 1);
    st.wt += dt * (0.7 + Math.abs(wind) * 1.6);
    m.wind = wind; m.wt = st.wt; m.gust = gust; m.calm = reduced ? 1 : 0;
    if (gust) { ADD(m, 'lean', -st.wdir * 1.6 * gust); ADD(m, 'head', [-st.wdir * 2 * gust, st.wdir * 0.22 * gust]); m.squint = Math.max(0, gust - 0.35) * 1.1; }
    if (!reduced && !face) {
      if (!st.act && !st.from && st.queue.length && t > 0.35) start(st.queue.shift(), t);
      if (!st.act && !st.from && t >= st.actAt) start(pick(), t);
      if (flow && !st.rare && t >= st.rareAt && !st.from) {
        const ok = Object.entries(RARE).filter(([, q]) => !q.not.includes(st.pose) && !(q.full && st.bust));
        if (ok.length) { const k = st.forceRare && RARE[st.forceRare] ? st.forceRare : weighted(Object.fromEntries(ok.map(([k0, q]) => [k0, q.w]))); const q = RARE[k]; st.forceRare = null; st.rare = { k, t0: t, dur: q.dur[0] + r() * (q.dur[1] - q.dur[0]) }; if (k === 'sneeze' && !st.act) start('sneeze', t); }
        st.rareAt = t + 25 + r() * 40;
      }
      if (st.rare) {
        const u = (t - st.rare.t0) / st.rare.dur;
        if (u >= 1) { st.rare = null; st.clumpShook = false; }
        else if (st.rare.k === 'bird') {
          m.bird = { k: u, hop: 1 };
          const on = env((u - 0.18) / 0.7, 0.15, 0.2) * (u > 0.18 && u < 0.88 ? 1 : 0);
          ADD(m, 'head', [-3 * on, -0.25 * on]); m.look = (m.look || 0) - 0.6 * on;
          if (on > 0.5) m.mood = m.mood === 'calm' ? 'grin' : m.mood;
        } else if (st.rare.k === 'flake') {
          const e = env(u, 0.25, 0.2);
          m.tongue = e; m.flake = Math.min(1, u / 0.8); ADD(m, 'head', [-2 * e, 0]); m.look = (m.look || 0) + 0.4 * e;
          if (u > 0.82) m.mood = 'grin';
        } else if (st.rare.k === 'hare') {
          const x = 1 - 2 * u, on = env(u, 0.12, 0.15);
          m.hare = { k: u };
          ADD(m, 'head', [3 * on, 0.35 * Math.max(-1, Math.min(1, x * 1.3)) * on]); m.look = (m.look || 0) + 0.9 * Math.max(-1, Math.min(1, x * 1.4)) * on;
          ADD(m, 'lean', 1.5 * on);
          if (u > 0.25 && u < 0.9 && m.mood === 'calm') m.mood = 'grin';
        } else if (st.rare.k === 'clump') {
          m.clump = u;
          const hit = bump(u, 0.42, 0.62);
          if (u > 0.42) { m.snowPuff = Math.min(0.999, (u - 0.42) / 0.3); ADD(m, 'drop', 2.5 * hit); ADD(m, 'head', [3 * hit, 0]); m.squint = Math.max(m.squint || 0, 0.9 * hit); ADD(m, 'breath', 1.2 * hit); }
          if (u > 0.42 && u < 0.88) m.mood = 'snowy';
          if (u > 0.62 && !st.clumpShook) { st.clumpShook = true; if (st.act) st.act = null; start('shake', t); }
        } else if (st.rare.k === 'yawn') {
          const e = env(u, 0.3, 0.35);
          m.yawn = e; ADD(m, 'head', [-3 * e, 0]); ADD(m, 'breath', 1.6 * bump(u, 0, 0.6)); m.squint = Math.max(m.squint || 0, 0.8 * e);
          if (e > 0.75) m.blink = 1;
          if (u > 0.25 && u < 0.8) m.mood = 'calm';
        }
      }
      if (st.act) {
        const u = (t - st.act.t0) / st.act.dur;
        if (u >= 1) { st.act = null; st.actAt = t + 1.2 + r() * 2.6; }
        else { const o = MOMENTS[st.act.k].at(u, st.act.p, t); for (const k in o) ADD(m, k, o[k]); }
      }
    }
    const gT = m.mood === 'focus' ? 1 : 0;
    if (st.gk == null || t === 0) st.gk = gT;
    else st.gk += Math.max(-dt / 0.32, Math.min(dt / 0.32, gT - st.gk));
    m.gogg = ease(st.gk);
    if (m.blink > 1) m.blink = 1;
    if (st.face) { st.face.next(t, dt, m); if (m.blinkNow) st.blinkAt = t; return m; }
    const F1 = { ...FACE_REST, ...(FACE_OF[m.mood] || {}) }, kf = 1 - Math.exp(-dt / 0.09);
    if (!st.look) st.look = { ...F1 };
    for (const k in F1) if (k !== 'lx') st.look[k] += (F1[k] - st.look[k]) * kf;
    m.face = { ...st.look, lx: null };
    return m;
  };
  st.soon = (k) => { st.forceRare = k; st.rareAt = st.t; st.rare = null; };
  st.repose = (p) => { st.from = st.pose === p ? null : st.pose; st.trAt = st.t; st.trDur = 0.7; st.pose = p; st.act = null; st.actAt = st.t + 0.8; st.doingUntil = 1e12; if (p === 'goggles') { st.goggDown = true; } };
  return st;
}

const DID = 'slalom:wren:did';
const lately = () => { try { return JSON.parse(localStorage.getItem(DID)) || []; } catch { return []; } };
const keepLately = list => { try { localStorage.setItem(DID, JSON.stringify(list.slice(-80))); } catch {  } };
let lives = 0;
export function liveWren(node, o, { fps = 30, seed, reduced, filter = null } = {}) {
  if (typeof window === 'undefined' || !node) return null;
  ensureGrain(node.ownerDocument);
  const still = reduced != null ? reduced : !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  let opts = { ...o, id: o.id || 'lw' + (lives++).toString(36), keepId: true };
  const frameOf = x => (wrenSvg(x).match(/viewBox="([^"]+)"/) || [])[1];
  let vb = frameOf(opts);
  const life = wrenLife({ flow: o.flow || null, pose: opts.pose, mood: opts.mood, bust: opts.crop === 'bust' || opts.crop === 'face' }, { seed, reduced: still, face: !!o.face, recent: o.face ? lately() : [], did: o.face ? keepLately : null });
  const live = { life };
  let real = o.face && o.sky && headOn() ? headIn(node, o.sky) : null;
  live.real = () => real;
  let t0 = performance.now(), from0 = t0, last = -1, raf = 0, seen = true, gone = 0, cost = 0, step = 1000 / fps;
  const draw = (now) => {
    const a = performance.now();
    if (real && real.state === 'wait') { if (now - from0 < 2500) { t0 = now; return; } real.stop(); }
    if (real && real.state === 'no') { real = null; step = 1000 / fps; node.classList.remove('real'); }
    const m = life.at((now - t0) / 1000);
    if (real) {
      if (!real.draw(m, (now - t0) / 1000)) { real = null; node.classList.remove('real'); return; }
      cost = cost * 0.9 + (performance.now() - a) * 0.1; live.cost = cost;
      step = Math.max(real.wait(), cost > 14 ? 1000 / 30 : cost < 10 ? 0 : step > 34 ? 0 : step);
      return;
    }
    const svg = wrenSvg({ ...opts, vb, mo: m, pose: m.pose || opts.pose, from: m.from, mixK: m.mixK, mood: o.flow && m.mood ? m.mood : opts.mood });
    node.innerHTML = filter ? filter(svg) : svg;
    cost = cost * 0.9 + (performance.now() - a) * 0.1;
    if (cost > 20) step = 1000 / 15; else if (cost < 15) step = 1000 / fps;
    live.cost = cost;
  };
  const tick = (now) => {
    raf = 0; if (real && real.state === 'on') real.pace(now);
    if (!node.isConnected) { if (++gone > 120) return stop(); }
    else gone = 0;
    if (seen && !document.hidden && node.isConnected && now - last >= step - 2) { last = now; draw(now); }
    raf = requestAnimationFrame(tick);
  };
  let io = null;
  if (typeof IntersectionObserver !== 'undefined') { io = new IntersectionObserver(es => { for (const e of es) seen = e.isIntersecting; }); io.observe(node); }
  draw(performance.now());
  raf = requestAnimationFrame(tick);
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; if (real) real.stop(); if (io) io.disconnect(); io = null; }
  return Object.assign(live, {
    set(more = {}) { opts = { ...opts, ...more }; if (more.pose) { life.repose(more.pose); vb = frameOf(opts); } draw(performance.now()); },
    stop,
  });
}
