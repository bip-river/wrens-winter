import { sound } from './sound.js';
import { switches } from './switches.js';
import { haptics } from './haptics.js';
import { turn } from './turn.js';

export const SFX = ['carve', 'edge', 'swish', 'thwack', 'miss', 'fall', 'jump', 'land', 'tick'];
export const VARIED = ['body1', 'body2', 'body3', 'tumble', 'slide', 'clatter1', 'clatter2', 'poletick', 'trunk1', 'trunk2', 'trunk3', 'treehit',
  'needles', 'shake', 'twigs', 'snap', 'plop1', 'plop2', 'scrape', 'rock1', 'rock2', 'log1', 'log2', 'thud1', 'thud2', 'thud3', 'grunt', 'hooves',
  'splash1', 'slush', 'skid',
  'plunge1', 'plunge2', 'carveice', 'carveslush', 'carvewater',
  'rush', 'crowd', 'cowbell', 'cheer', 'ohh',
  'silk', 'medal', 'mist',
  'herd',
  'card1', 'card2', 'pen',
  'torch', 'fire', 'setdown', 'snowfall',
  'alight', 'feathers', 'tek',
  'brook', 'wing1', 'wing2',
  'waves', 'swash', 'blow', 'bark', 'puffin', 'wings', 'breach', 'ice', 'bubbles', 'gulls',
  'barkbrush', 'barkscrape',
  'howl1', 'howl2', 'howl3',
  'boulder', 'stonebreak',
  'whistle', 'whistlelong', 'chuff', 'trainroll', 'steamjet',
  'marmot',
  'song3', 'song2', 'song1', 'songgo', 'songgom', 'songend'];
export const LATER = ['green', 'black', 'double', 'back', 'spring'].flatMap(r => ['3', '2', '1', 'go', 'end'].map(n => `count-${r}-${n}`));
export const HORSES = ['neigh1', 'neigh2', 'snort1', 'snort2', 'hoof1', 'hoof2', 'hoof3'];
export const DOGS = ['dogbark1', 'dogbark2'];
export const FROST = ['tinkle1', 'tinkle2', 'tinkle3'];
export const WAXWINGS = ['waxwing', 'waxwings'];
export const SNOWCAT = ['snowcat', 'toot'];
export const MONKEYS = ['monkey1', 'monkey2', 'monkey3', 'monkey4'];
export const BOAT = ['motor', 'buoybell', 'toot'];
export const LOGYARD = ['chainsaw', 'diesel', 'toot'];
export const FLOES = ['squeal1', 'squeal2', 'squeal3', 'letgo'];
export const PENGUIN = ['peng1', 'peng2'];
export const VARY = { range: 1, jitter: 0.02, gain: 0.8 };
export const LEVEL = { carve: 0.1, edge: 0.062, swish: 0.056, thwack: 0.119, miss: 0.119, fall: 0.139, jump: 0.1, land: 0.127, tick: 0.072,
  body1: 0.139, body2: 0.139, body3: 0.139, tumble: 0.12, slide: 0.1, clatter1: 0.09, clatter2: 0.09, poletick: 0.08,
  trunk1: 0.12, trunk2: 0.12, trunk3: 0.12, treehit: 0.11, needles: 0.09, shake: 0.09, twigs: 0.08, snap: 0.09, plop1: 0.1, plop2: 0.1,
  boulder: 0.04, stonebreak: 0.12, scrape: 0.08, rock1: 0.11, rock2: 0.11, log1: 0.11, log2: 0.11, thud1: 0.13, thud2: 0.13, thud3: 0.13, grunt: 0.09, hooves: 0.1,
  splash1: 0.1, slush: 0.09, skid: 0.07,
  plunge1: 0.11, plunge2: 0.11, carveice: 0.08, carveslush: 0.08, carvewater: 0.08,
  rush: 0.07, crowd: 0.05, cowbell: 0.035, cheer: 0.07, ohh: 0.06,
  silk: 0.11, medal: 0.075, mist: 0.075, herd: 0.13, card1: 0.075, card2: 0.075, pen: 0.05, torch: 0.075, fire: 0.045, setdown: 0.08, snowfall: 0.075, alight: 0.07, feathers: 0.075, tek: 0.04,
  brook: 0.085, wing1: 0.12, wing2: 0.12,
  waves: 0.07, swash: 0.09, blow: 0.1, bark: 0.075, puffin: 0.055, wings: 0.09, breach: 0.14, ice: 0.08, bubbles: 0.08, gulls: 0.045,
  barkbrush: 0.07, barkscrape: 0.12, howl1: 0.075, howl2: 0.06, howl3: 0.085,
  whistle: 0.085, whistlelong: 0.085, chuff: 0.09, trainroll: 0.1, steamjet: 0.1,
  marmot: 0.045, neigh1: 0.06, neigh2: 0.06, snort1: 0.09, snort2: 0.09, hoof1: 0.1, hoof2: 0.1, hoof3: 0.1, dogbark1: 0.07, dogbark2: 0.07, tinkle1: 0.04, tinkle2: 0.04, tinkle3: 0.04, waxwing: 0.03, waxwings: 0.04, monkey1: 0.028, monkey2: 0.026, monkey3: 0.028, monkey4: 0.03,
  motor: 0.11, buoybell: 0.13, snowcat: 0.075, toot: 0.05, chainsaw: 0.055, diesel: 0.06, squeal1: 0.05, squeal2: 0.05, squeal3: 0.05, letgo: 0.12,
  peng1: 0.075, peng2: 0.05, song3: 0.17, song2: 0.17, song1: 0.18, songgo: 0.31, songgom: 0.31, songend: 0.34 };
export const EASE = { settle: { after: 4, over: 10, low: 0.55 }, top: 6500, most: 4, within: 0.25 };
export const CARVE = { from: 4, full: 60, quiet: 0.12, low: 900, high: 4000, tau: 0.12 };
export const TURN = { glide: 0.15, lo: 8, hi: 120, curve: 0.8, bright: 0.4 };
export const SURFACE = {
  on: true, tau: 0.18,
  ice: { carve: 0.45, lp: 1.3, layer: 'carveice', mix: 0.8, turn: 0.6 },
  glass: { carve: 0.12, lp: 1.6, layer: 'carveice', mix: 0.22, turn: 0.9 },
  deep: { carve: 0.65, lp: 0.45 },
  moguls: { carve: 0.9, lp: 0.8 },
  slush: { carve: 0.35, lp: 0.6, layer: 'carveslush', mix: 0.9, turn: 0.3 },
  water: { carve: 0, lp: 1, layer: 'carvewater', mix: 0.9, turn: 0.2 },
};
export const NAMES = { gate: 'swish', gatemiss: 'miss', brush: 'thwack', spill: 'fall', skijump: 'jump', tap: 'tick', select: 'tick' };

const URL_OF = name => { try { return new URL('../../assets/sounds/sfx/' + name + '.mp3', import.meta.url).href; } catch { return 'assets/sounds/sfx/' + name + '.mp3'; } };
const bufs = new Map();
for (const k of LATER) LEVEL[k] = LEVEL['song' + k.split('-')[2]];
export const heard = {};
let loading = null;

function out() { return switches.sounds ? sound.toyOut() : null; }
export function load() {
  if (loading || typeof fetch === 'undefined') return loading;
  const o = sound.toyOut();
  if (!o) return null;
  const names = SFX.concat(VARIED), next = async () => { while (names.length) { await turn(names.length > VARIED.length ? 1 : 2); const n = names.shift(); if (n) await fetched(n, o.ac, 'low'); } };
  loading = Promise.all(Array.from({ length: ONCE }, next)).catch(() => {});
  return loading;
}
const ONCE = 10;
async function fetched(name, ac, priority = 'auto') {
  try {
    const r = await fetch(URL_OF(name), { priority });
    if (!r.ok) return;
    const a = await r.arrayBuffer();
    bufs.set(name, await new Promise((ok, no) => { const p = ac.decodeAudioData(a, ok, no); if (p && p.then) p.then(ok, no); }));
  } catch {  }
}
const asked = new Set();
export function want(names) {
  const Off = typeof window !== 'undefined' && (window.OfflineAudioContext || window.webkitOfflineAudioContext);
  if (!Off || typeof fetch === 'undefined') return;
  for (const n of names) if (!bufs.has(n) && !asked.has(n)) { asked.add(n); fetched(n, new Off(1, 1, 44100)).then(() => asked.delete(n)); }
}
export const ready = names => names.every(n => bufs.has(n));

const ALWAYS = new Set(['song3', 'song2', 'song1', 'songgo', 'songgom', 'songend', ...LATER, 'miss', 'tick']);
let recent = [];
let panSide = 1;
export const setPanFlip = on => { panSide = on ? -1 : 1; };
let hushed = false;
export function hush(f) { const was = hushed; hushed = true; try { return f(); } finally { hushed = was; } }
export const isHushed = () => hushed;
export function play(name, o = {}) {
  if (hushed) return;
  const b = bufs.get(name), dst = out();
  if (!dst) return;
  if (!b) { load(); return; }
  try {
    const { ac } = dst, t = ac.currentTime + 0.005 + (o.delay || 0);
    if (!ALWAYS.has(name)) {
      recent = recent.filter(x => Math.abs(x - t) < EASE.within);
      if (recent.length >= EASE.most && (o.gain ?? 1) < 0.6) return;
      if (recent.length >= EASE.most + 1) return;
      recent.push(t);
    }
    const src = ac.createBufferSource(), g = ac.createGain();
    src.buffer = b; if (o.rate) src.playbackRate.value = o.rate;
    if (o.loop) { src.loop = true; src.loopStart = 0.03; src.loopEnd = b.duration - 0.03; }
    const level = LEVEL[name] * (o.gain ?? 1);
    g.gain.value = level;
    let head = g;
    if (o.lp && o.lp < 16000) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; f.Q.value = 0.5; f.connect(g); head = f; }
    let tail = g;
    if (o.pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan * panSide)); g.connect(p); tail = p; }
    src.connect(head); tail.connect(dst.out);
    if (o.dur) {
      const n = 12;
      g.gain.setValueAtTime(level, t);
      for (let i = 1; i <= n; i++) { const k = i / n; g.gain.linearRampToValueAtTime(level * Math.pow(1 - k, 1.6), t + o.dur * k); }
    }
    src.start(t);
    if (o.dur) src.stop(t + o.dur + 0.05);
    heard[name] = (heard[name] || 0) + 1;
  } catch {  }
}

let carve = null;
let fed = 0, watch = 0;
const LAYERS = ['carveice', 'carveslush', 'carvewater'];
const clock = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
export function carveAt(speed, onSnow, turn = TURN.hi, surf = null) {
  fed = clock();
  if (!watch && typeof setInterval !== 'undefined') watch = setInterval(() => { if (carve && clock() - fed > 150) carveStop(); }, 100);
  const dst = out();
  if (!dst || !bufs.has('carve')) { if (carve && !dst) carveStop(); if (!bufs.has('carve')) load(); return; }
  if (!carve || carve.ac !== dst.ac) {
    carveStop();
    const { ac } = dst, src = ac.createBufferSource(), lp = ac.createBiquadFilter(), g = ac.createGain(), b = bufs.get('carve');
    src.buffer = b; src.loop = true; src.loopStart = 0.03; src.loopEnd = b.duration - 0.03;
    lp.type = 'lowpass'; lp.frequency.value = CARVE.low; g.gain.value = 0;
    src.connect(lp); lp.connect(g); g.connect(dst.out); src.start();
    carve = { ac, src, lp, g, lay: {} };
    heard.carve = (heard.carve || 0) + 1;
  }
  const x = onSnow ? Math.max(0, Math.min(1, (speed - CARVE.from) / (CARVE.full - CARVE.from))) : 0;
  const u = Math.pow(Math.max(0, Math.min(1, (turn - TURN.lo) / (TURN.hi - TURN.lo))), TURN.curve);
  const on = onSnow && speed > CARVE.from, sf = surf && SURFACE[surf] || null;
  const t = carve.ac.currentTime, level = on ? LEVEL.carve * (CARVE.quiet + (1 - CARVE.quiet) * x) * (TURN.glide + (1 - TURN.glide) * u) : 0;
  const tau = sf || carve.sf ? Math.max(CARVE.tau, SURFACE.tau) : CARVE.tau;
  carve.g.gain.setTargetAtTime(level * (sf ? sf.carve ?? 1 : 1), t, tau);
  carve.lp.frequency.setTargetAtTime(Math.min(16000, CARVE.low * Math.pow(CARVE.high / CARVE.low, x * (1 - TURN.bright + TURN.bright * u)) * (sf ? sf.lp ?? 1 : 1)), t, tau);
  carve.sf = sf;
  const now = clock() / 1000, layer = sf && on ? sf.layer : null;
  if (layer && (layer !== carve.layer || now - (carve.seen || 0) > 1.5)) { carve.since = now; carve.layer = layer; }
  if (layer) carve.seen = now;
  const S2 = EASE.settle, long = now - (carve.since || now);
  const settle = 1 - (1 - S2.low) * Math.max(0, Math.min(1, (long - S2.after) / S2.over));
  for (const name of LAYERS) {
    const want = sf && sf.layer === name && on ? LEVEL[name] * (sf.mix ?? 1) * settle * (CARVE.quiet + (1 - CARVE.quiet) * x) * (1 - (sf.turn ?? 0) + (sf.turn ?? 0) * u) : 0;
    let l = carve.lay[name];
    if (!l && want > 0 && bufs.has(name)) {
      const ls = carve.ac.createBufferSource(), lf = carve.ac.createBiquadFilter(), lg = carve.ac.createGain(), b = bufs.get(name);
      ls.buffer = b; ls.loop = true; ls.loopStart = 0.03; ls.loopEnd = b.duration - 0.03; lg.gain.value = 0;
      lf.type = 'lowpass'; lf.frequency.value = EASE.top; lf.Q.value = 0.5;
      ls.connect(lf); lf.connect(lg); lg.connect(dst.out); ls.start();
      l = carve.lay[name] = { src: ls, g: lg };
      heard[name] = (heard[name] || 0) + 1;
    }
    if (l) l.g.gain.setTargetAtTime(want, t, SURFACE.tau);
  }
  sound.awake();
}
export function carveStop() {
  if (!carve) return;
  const c = carve; carve = null;
  try {
    const t = c.ac.currentTime; c.g.gain.setTargetAtTime(0, t, 0.08); c.src.stop(t + 0.5);
    for (const l of Object.values(c.lay || {})) { l.g.gain.setTargetAtTime(0, t, 0.08); l.src.stop(t + 0.5); }
  } catch {  }
}

const loops = {};
let loopWatch = 0;
export function loopAt(name, k, lp = EASE.top, tau = 0.25) {
  if (hushed) return;
  const dst = out(), was = loops[name];
  if (!dst || !bufs.has(name)) { if (was && !dst) loopStop(name); if (!bufs.has(name)) load(); return; }
  if (!loopWatch && typeof setInterval !== 'undefined') loopWatch = setInterval(() => { for (const n of Object.keys(loops)) if (clock() - loops[n].fed > 150) loopStop(n); }, 100);
  let l = was;
  if (!l || l.ac !== dst.ac) {
    if (l) loopStop(name);
    if (!(k > 0.001)) return;
    const { ac } = dst, src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), b = bufs.get(name);
    src.buffer = b; src.loop = true; src.loopStart = 0.03; src.loopEnd = b.duration - 0.03;
    f.type = 'lowpass'; f.frequency.value = Math.min(lp, EASE.top); f.Q.value = 0.5; g.gain.value = 0;
    src.connect(f); f.connect(g); g.connect(dst.out); src.start(0, Math.random() * (b.duration - 0.1));
    l = loops[name] = { ac, src, g, lp: f };
    heard[name] = (heard[name] || 0) + 1;
  }
  l.fed = clock(); l.tau = tau;
  const t = l.ac.currentTime;
  l.g.gain.setTargetAtTime(LEVEL[name] * Math.max(0, Math.min(1.5, k)), t, tau);
  l.lp.frequency.setTargetAtTime(Math.min(lp, EASE.top), t, tau);
}
export function loopStop(name) {
  const l = loops[name];
  if (!l) return;
  delete loops[name];
  try { const t = l.ac.currentTime, f = Math.max(0.08, l.tau || 0.08); l.g.gain.setTargetAtTime(0, t, f); l.src.stop(t + f * 6); } catch {  }
}

sound.play = (name, opts = {}) => {
  const to = NAMES[name];
  haptics.heard(name);
  if (!to) return undefined;
  if (opts.quiet) return undefined;
  play(to, { pan: opts.side ? opts.side * 0.45 : 0 });
  return undefined;
};
switches.watch(() => { if (!switches.sounds) { carveStop(); for (const n of Object.keys(loops)) loopStop(n); } });
