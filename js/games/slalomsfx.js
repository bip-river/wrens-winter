import { sound } from '../core/sound.js';
import { play, VARY, loopAt } from '../core/sfx.js';
import { PUSH, SETOFF, setoffOn } from './slalomsetoff.js';
import { REAL } from './slalomreal.js';
import { finOn } from './slalomfinish.js';
import { medal } from './slalomscore.js';
import { under, total } from './slalomski.js';
import { onSlush } from './slalomhill.js';
import { bell } from './slalomsong.js';
import { skims } from './slalomworlds.js';
import { BODY as WREN, bodyOn } from './slalombody.js';
import { RISE } from './slalomposes.js';
import { linesOf } from './slalombankcrowd.js';
import { RAMS } from './slalomcanyon.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const SPEED = { slow: 10, fast: 60 };
const fast = v => clamp(((v || 0) - SPEED.slow) / (SPEED.fast - SPEED.slow), 0, 1);

export const SHAPE = { quiet: 0.35, dull: 1100, open: 14000, heavy: 0.06 };
function shaped(f, o = {}) {
  const r = VARY.range, j = VARY.jitter;
  const k = 1 - r + r * f;
  const jr = j ? 1 + (Math.random() * 2 - 1) * j : 1, jg = j ? 1 - Math.random() * j * 3 : 1;
  return {
    ...o,
    gain: (o.gain ?? 1) * (SHAPE.quiet + (1 - SHAPE.quiet) * k) * jg * (VARY.gain ?? 1),
    lp: SHAPE.dull * Math.pow(SHAPE.open / SHAPE.dull, k),
    rate: (o.rate ?? 1) * (1 + SHAPE.heavy * r * (0.5 - f)) * jr,
  };
}
function tier(names, f) {
  const i = clamp(Math.floor(f * names.length), 0, names.length - 1);
  const lo = i / names.length, hi = (i + 1) / names.length, inner = clamp((f - lo) / (hi - lo), 0, 1);
  return [names[i], 0.6 + 0.4 * inner];
}
function hitT(names, f, o = {}) {
  const [name, inner] = tier(names, f);
  play(name, shaped(0.5 + 0.5 * inner, o));
}

const BODY = ['body1', 'body2', 'body3'];
const TRUNK = ['trunk1', 'trunk2', 'trunk3'];
const ROCK = ['rock1', 'rock2'];
const LOG = ['log1', 'log2'];
const THUD = ['thud1', 'thud2', 'thud3'];
const PLUNGE = ['plunge1', 'plunge2'];
const plunge = (f, o) => hitT(PLUNGE, f, o);

export function surfaceOf(S) {
  if (S.inPond || skims(S)) return 'water';
  if (S.air > 0) return null;
  try { if (onSlush(S)) return 'slush'; const on = under(S); return on === 'powder' ? 'deep' : on; } catch { return null; }
}
const BIG = new Set(['moose', 'elk', 'bear', 'cat']);

const felt = name => sound.play(name, { quiet: true });

function objectSound(what, f, o, size = 0.5) {
  const pan = o.pan || 0;
  if (what === 'tree') {
    hitT(TRUNK, f, { pan });
    play('needles', shaped(0.4 + 0.6 * size, { pan, delay: 0.03 }));
    if (f > 0.55) play('treehit', shaped(f, { pan, delay: 0.01 }));
    play(size > 0.5 || f > 0.6 ? 'plop2' : 'plop1', shaped(clamp(size * (0.5 + f), 0, 1), { pan, delay: 0.25 + 0.25 * Math.random() }));
  } else if (what === 'sapling') {
    play('shake', shaped(clamp(0.3 + 0.7 * size * (0.4 + 0.6 * f), 0, 1), { pan }));
    if (f > 0.5) play(f > 0.8 && size > 0.5 ? 'snap' : 'twigs', shaped(f, { pan, delay: 0.04 }));
    play('plop1', shaped(clamp(size * (0.4 + 0.6 * f), 0, 1), { pan, delay: 0.18 + 0.2 * Math.random() }));
  } else if (what === 'rock') {
    hitT(ROCK, f, { pan });
    if (f < 0.6) play('scrape', shaped(0.4 + 0.6 * f, { pan, delay: 0.02 }));
  } else if (what === 'log') {
    hitT(LOG, f, { pan });
  } else if (what === 'pole') {
    if (f < 0.35) play('poletick', shaped(0.4 + f, { pan }));
    else play('thwack', shaped(f, { pan }));
  } else if (what === 'slush') {
    play('slush', shaped(0.5 + 0.5 * f, { pan }));
  } else if (what === 'pond' || what === 'water') {
    plunge(f, { pan });
  } else if (what === 'creek') {
    play('splash1', shaped(0.4 + 0.5 * f, { pan, delay: 0.12 }));
  } else if (BIG.has(what)) {
    hitT(THUD, f, { pan });
    if (what === 'moose' || what === 'elk') play('grunt', shaped(0.5 + 0.5 * f, { pan, delay: 0.08, rate: what === 'elk' ? 1.12 : 0.94 }));
  }
}

function fallSound(S, e, o) {
  const F = S.fall || {}, h = F.hit || e.hit || {};
  const what = h.what || (e.slush ? 'slush' : e.sink ? 'pond' : e.creek ? 'creek' : e.ridge ? 'ridge' : e.pole ? 'pole' : (e.fall && e.fall.kind) || F.what || 'snow');
  const f = clamp(h.force ?? fast(F.v ?? h.speed) * 1.05, 0, 1), size = h.size ?? 0.5;
  if (what === 'pit' || F.what === 'pit') return;
  const how = F.how || (f > 0.85 ? 'tumble' : f < 0.25 ? 'sit' : 'side');
  const gear = Array.isArray(F.gear) ? F.gear : null;
  const pan = o.pan || 0, mode = VARY.mode;
  if (mode === 'shape') { play('fall', shaped(f, { pan })); return; }
  if (mode === 'tiers') { if (what === 'pond') plunge(f, { pan }); else if (how === 'tumble') play('tumble', shaped(f, { pan })); else hitT(BODY, f, { pan }); return; }
  const late = (what === 'snow' || what === 'slush' || what === 'ridge' ? 0 : 0.05) + (bodyOn() && how !== 'tumble' ? 0.14 : 0);
  objectSound(what, f, { pan }, size);
  if (what === 'pond') return;
  if (how === 'tumble' || how === 'yard' || what === 'ridge') play('tumble', shaped(f, { pan, delay: late }));
  else if (how === 'sit') play('body1', shaped(0.3 + 0.4 * f, { pan, delay: late }));
  else if (how === 'bounce') { play('body1', shaped(0.5 + 0.3 * f, { pan, delay: late })); play('skid', shaped(f, { pan, delay: late + 0.05 })); }
  else hitT(BODY, how === 'face' ? Math.max(f, 0.6) : f, { pan, delay: late });
  if (how === 'spin') play('skid', shaped(f, { pan }));
  if (gear) gear.forEach((g, i) => play(g.what === 'pole' ? 'poletick' : i ? 'clatter1' : 'clatter2', shaped(f, { pan: (i % 2 ? 1 : -1) * 0.5, delay: late + 0.1 + 0.12 * i + 0.05 * Math.random() })));
  else {
    if (f > 0.45 || how === 'yard') play(f > 0.75 || how === 'yard' ? 'clatter2' : 'clatter1', shaped(f, { pan: -pan * 0.6, delay: late + 0.1 + 0.1 * Math.random() }));
    if (how === 'yard') play('clatter1', shaped(f, { pan: pan * 0.8, delay: late + 0.35 }));
  }
  if (F.t > 0.25 && how !== 'sit' && how !== 'bounce') play('slide', shaped(f, { pan, delay: late + 0.08, dur: F.t, loop: F.t > 2.3 }));
}

export function actionSound(e, S, ctx) {
  const mode = VARY.mode, side = x => ctx.side(x);
  crowdSound(e, S);
  if (e.rub) { play('scrape', { gain: 0.35 + 0.5 * e.hard, rate: 0.95 + 0.15 * Math.random(), pan: e.rub * 0.5 }); play('plop1', { gain: 0.35 + 0.3 * e.hard, rate: 0.9, pan: e.rub * 0.5, delay: 0.16 }); }
  if (e.corner) play('swish', { gain: 0.5, rate: 0.58, lp: 1500, pan: e.corner * 0.55 });
  if (e.under) play('swish', { gain: 0.95, rate: 0.44, lp: 900 });
  if (e.rams) for (let i = 0; i < e.rams.n; i++) { const t = RAMS.wait + i * RAMS.gap + 0.3, r = 0.95 + 0.1 * (i % 3); for (const [d, g, pan] of [[-0.12, 0.2, -0.6], [0, 0.34, -0.5], [RAMS.fly, 0.42, 0.45], [RAMS.fly + 0.12, 0.24, 0.6]]) play('plop1', { gain: g, rate: r, pan: pan * -e.rams.side, delay: Math.max(0, t + d) }); }
  if (e.gapOut) play('swish', { gain: 0.8, rate: 0.7, lp: 4200 });
  if (e.roofOff) play('plop1', { gain: 0.4, rate: 0.85, pan: e.side * 0.3 });
  if (mode === 'fixed') return fixed(e, S, ctx);
  const sp = fast(S.speed);
  if (e.gate) {
    if (!e.made) { sound.play('gatemiss'); return; }
    const pan = side(e.gate.x) * 0.45;
    felt('gate');
    if (mode === 'shape' || mode === 'tiers' || mode === 'layers') play('swish', shaped(sp, { pan, rate: 0.96 + 0.08 * sp }));
  }
  if (e.jump) {
    felt('skijump');
    const air = clamp((S.air || 0) / 1.2, 0, 1), f = clamp(0.5 * sp + 0.5 * air, 0, 1);
    ctx.air = S.air || 0;
    play('jump', shaped(f, { rate: 1.02 - 0.04 * air }));
  }
  if (e.land) {
    const air = clamp((ctx.air || 0.6) / 1.2, 0, 1);
    const f = e.soft ? 0.12 : clamp(0.2 + 0.45 * air + (e.hard ? 0.35 : 0) - (e.zone ? 0.1 : 0), 0, 1);
    play('land', shaped(f, { rate: e.soft ? 1.3 : e.zone ? 1.06 : 0.94 }));
    if (mode === 'layers' && f > 0.55) play(f > 0.8 ? 'body2' : 'body1', shaped(f * 0.7, { delay: 0.02 }));
    if (mode === 'layers' && e.hard) play('skid', shaped(f * 0.8, { delay: 0.05 }));
    ctx.air = 0;
  }
  if (e.pole && !e.fall) {
    felt('brush');
    const h = e.hit || {}, k = e.square ?? 0.5;
    const f = clamp(h.force ?? sp * (0.3 + 0.7 * k), 0, 1), pan = side(e.pole.hit ? e.pole.hit.x : e.pole.x) * 0.45;
    if (mode === 'shape') play('thwack', shaped(f, { pan }));
    else objectSound('pole', h.glance ? Math.min(f, 0.3) : f, { pan });
  }
  if (e.fall) {
    felt('spill');
    fallSound(S, e, { pan: side(S.x) * 0.3 });
  }
  if (e.stumble && !e.animal) {
    felt('brush');
    const o = e.stumble, h = e.hit || {}, f = clamp((h.force ?? 0.5 * sp) * (h.glance ? 0.6 : 1), 0, 1), pan = side(o.x) * 0.45;
    if (mode === 'shape') play('thwack', shaped(f, { pan }));
    else if (mode === 'tiers') objectSound(o.kind === 'rock' ? 'rock' : o.kind === 'log' ? 'log' : 'tree', f * 0.7, { pan }, 0.3);
    else { objectSound(h.what || o.kind || 'tree', Math.min(f, 0.6), { pan }, h.size ?? 0.4); play('skid', shaped(f, { pan, delay: 0.03 })); }
  }
  if (e.bend) {
    const h = e.hit || {}, f = clamp(h.force ?? sp, 0, 1);
    objectSound('sapling', f, { pan: side(e.bend.x ?? S.x) * 0.45 }, h.size ?? 0.4);
  }
  if (e.animal && !e.fall) {
    const h = e.hit || {}, where = { head: 0.15, shoulder: 0.08, flank: 0, rump: -0.12 }[e.where] || 0;
    const f = clamp((h.force ?? sp) + where, 0, 1), pan = side(h.x ?? S.x) * 0.45;
    if (h.outcome !== 'fall') objectSound(e.animal, h.glance ? f * 0.6 : f, { pan });
    if (mode === 'layers' && e.animal !== 'bear' && (e.react === 'down' || e.react === 'stagger' || e.react === 'bolt' || h.knocked)) play('hooves', shaped(e.react === 'down' || h.knocked ? f : f * 0.6, { pan, delay: 0.25 }));
  }
  if (e.wobble && !e.stumble && !e.bend && !e.animal) {
    felt('brush');
    const pan = side(S.x) * 0.3, f = clamp(sp * (e.skid ? 1 : 0.8), 0, 1);
    if (mode === 'shape') play('thwack', shaped(f * 0.7, { pan }));
    else if (e.grab && mode === 'layers') play('slush', shaped(f, { pan }));
    else play('skid', shaped(f, { pan }));
  }
  if (e.edge) {
    felt('brush');
    const f = clamp(sp, 0, 1), pan = (e.side || 1) * 0.45;
    if (mode === 'shape') play('thwack', shaped(f, { pan }));
    else { play('skid', shaped(f, { pan })); if (mode === 'layers') play('poletick', shaped(f * 0.6, { pan, delay: 0.04 })); }
  }
  if (e.pivot && mode !== 'shape') play('skid', shaped(clamp(e.pivot * (0.4 + 0.6 * sp), 0, 1), { pan: side(S.x) * 0.3, gain: 0.55 }));
  if (e.whoosh > 0.15 && mode !== 'shape') play('swish', { gain: 0.35 + 0.75 * e.whoosh, rate: 0.72 - 0.12 * e.whoosh, lp: 1500 + 1700 * e.whoosh, pan: e.side * 0.35 });
  if (e.ghost && mode !== 'shape') { const pan = side(e.ghost.x) * 0.45; play('shake', { gain: 1, rate: 0.85, pan }); play('plop1', { gain: 0.9, rate: 0.85, pan, delay: 0.18 }); play('plop2', { gain: 1, rate: 0.8, pan, delay: 0.36 }); }
  if (e.skim && mode === 'layers') play('splash1', shaped(clamp(fast(e.speed), 0, 1) * 0.8, { pan: side(S.x) * 0.3 }));
}

function fixed(e, S, ctx) {
  const side = x => ctx.side(x);
  if (e.gate) {
    if (e.made) sound.play('gate', { streak: e.streak, last: e.last, side: side(e.gate.x) });
    else sound.play('gatemiss');
  }
  if (e.jump) sound.play('skijump');
  if (e.land) play('land', e.soft ? { gain: 0.3, rate: 1.3 } : e.zone ? { gain: 0.75, rate: 1.08 } : { gain: 1, rate: 0.92 });
  if (e.pole) sound.play('brush', { side: side(e.pole.hit ? e.pole.hit.x : e.pole.x) });
  if (e.fall) sound.play('spill');
  if (e.stumble) sound.play('brush', { side: side(e.stumble.x) });
  if (e.wobble) sound.play('brush', { side: side(S.x) });
  if (e.edge) sound.play('brush', { side: e.side });
}

export function sample(kind, f, o = {}) {
  const [k, what, how] = kind.split(':');
  const speed = SPEED.slow + f * (SPEED.fast - SPEED.slow);
  const S = { speed, x: 50, air: 0.3 + f * 0.9 };
  const ctx = { side: x => (x < 50 ? -1 : 1), air: S.air };
  const hit = { what, force: f, speed, size: o.size ?? 0.5, glance: !!o.glance };
  const e = {};
  if (k === 'gate') Object.assign(e, { gate: { x: 40 }, made: true });
  if (k === 'miss') Object.assign(e, { gate: { x: 40 }, made: false });
  if (k === 'pole') Object.assign(e, { pole: { x: 52 }, square: o.glance ? 0.1 : 0.4 + 0.6 * f, hit });
  if (k === 'jump') e.jump = {};
  if (k === 'land') Object.assign(e, { land: true, zone: !o.hard, hard: o.hard ? 0.12 : 0 });
  if (k === 'wobble') Object.assign(e, { wobble: true, skid: what === 'ice', grab: what === 'slush' });
  if (k === 'stumble') Object.assign(e, { stumble: { x: 54, kind: what }, hit });
  if (k === 'bend') Object.assign(e, { bend: { x: 54 }, hit });
  if (k === 'animal') Object.assign(e, { animal: what, react: how, hit: { ...hit, knocked: how === 'down' } });
  if (k === 'skim') Object.assign(e, { skim: {}, speed });
  if (k === 'fall') {
    const v = speed;
    S.fall = { v, what, how, hit, t: how === 'sit' ? 0 : clamp(0.3 + f * 1.6, 0, 2.4) };
    Object.assign(e, { fall: { kind: what }, sink: what === 'pond', slush: what === 'slush', creek: what === 'creek', ridge: what === 'ridge' });
  }
  if (k === 'jump' || k === 'land') { if (k === 'land') ctx.air = S.air; }
  actionSound(e, S, ctx);
}

const air = { calm: 0, endAt: null };
export const RUSH = { from: 28, full: 95, curve: 1.6, low: 900, high: 3400, settle: { after: 5, over: 12, low: 0.6 } };
const rose = { at: null, p: 1 };
function riseSound(S) {
  const f = S.fall;
  if (!bodyOn() || !WREN.sound || VARY.mode === 'fixed' || !f || !(S.down > 0)) { rose.at = null; return; }
  const p = clamp((S.time - f.at - (f.t || 0)) / (f.up || 1), 0, 1), was = rose.at === f.at ? rose.p : p, pass = q => was < q && p >= q;
  rose.at = f.at; rose.p = p;
  if (pass(RISE.knees - 0.06)) play('plop1', { gain: 0.3, rate: 1.15 });
  if (pass(RISE.clip)) (f.gear || []).filter(q => q.what === 'ski').forEach((q, i) => play('clatter1', { gain: 0.32, rate: 1.35, delay: i * 0.09 }));
  if (pass(RISE.push - 0.02)) play('poletick', { gain: 0.4 });
  [0.08, 0.31, 0.54, 0.77].forEach((q, i) => { if (pass(RISE.stand + q * (0.985 - RISE.stand))) play('swish', { gain: 0.22, rate: 0.8 + 0.06 * (i % 2), lp: 5000, pan: (i % 2 ? 1 : -1) * 0.2 }); });
}
export const HERD_SOUND = { gain: 1, settle: { after: 5, over: 10, low: 0.7 } };
export const setHerdSound = o => Object.assign(HERD_SOUND, o);
let hoofT = 0;
export function hoofLevel(S) {
  let n = 0;
  for (const h of S.herds || []) for (const e of h.elk || []) if (e.x != null && !e.gone && !e.stay) n += Math.exp(-(((e.x - S.x) / 45) ** 2) - ((e.y - S.y) / 60) ** 2) * (e.lead ? 1.5 : 1);
  return Math.min(1, n / 9) ** 0.8;
}
function hooves(S, dt) {
  if (!S.herds || !S.herds.length) return;
  const k = S.ended ? 0 : hoofLevel(S), st = HERD_SOUND.settle;
  if (k < 0.02) { hoofT = 0; return; }
  hoofT += dt;
  loopAt('herd', k * (1 - (1 - st.low) * clamp((hoofT - st.after) / st.over, 0, 1)) * HERD_SOUND.gain, 700 + 1300 * k, 0.25);
}
const offed = { S: null, n: 0 };
function setoffSound(S) {
  if (!setoffOn() || !SETOFF.sound || VARY.mode === 'fixed' || !S.started || S.time > 2.2 || S.down > 0) return;
  if (offed.S !== S) { offed.S = S; offed.n = S.time > 0.4 ? 9 : 0; }
  const at = [0.02, PUSH.long * 0.3, ...PUSH.steps.map(t => t + 0.05)];
  while (offed.n < at.length && S.time >= at[offed.n]) {
    const n = offed.n++, side = n % 2 ? 1 : -1;
    if (n === 0) { play('poletick', { gain: 0.6, pan: -0.15 }); play('poletick', { gain: 0.55, rate: 0.94, pan: 0.15, delay: 0.012 }); }
    else if (n === 1) play('swish', { gain: 0.42, rate: 0.72, lp: 5200 });
    else if (!(S.air > 0)) play('swish', { gain: 0.36 - 0.05 * (n - 2), rate: 0.86 + 0.05 * (n - 2), lp: 6000, pan: side * 0.2 });
  }
}
export function placeSound(S, dt) {
  riseSound(S);
  setoffSound(S);
  if (REAL.rush.on) {
    const x = clamp(((S.speed || 0) - RUSH.from) / (RUSH.full - RUSH.from), 0, 1) ** RUSH.curve;
    const up = S.air > 0, down = S.down > 0 || S.ended;
    if (up || down || x < 0.15) air.calm = 0; else air.calm += dt;
    const st = RUSH.settle, settle = 1 - (1 - st.low) * clamp((air.calm - st.after) / st.over, 0, 1);
    const k = down ? 0 : x * settle * (up ? 0.08 : 1) * REAL.rush.gain * 2;
    loopAt('rush', k, RUSH.low * Math.pow(RUSH.high / RUSH.low, x), up ? 0.12 : 0.3);
  }
  hooves(S, dt);
  const C = REAL.crowd;
  if (C.on && C.level > 0 && S.mode !== 'open' && S.finish != null) {
    const d = S.finish - S.y;
    if (S.ended) { if (air.endAt == null) air.endAt = S.time; } else air.endAt = null;
    const after = air.endAt == null ? 1 : clamp(1 - (S.time - air.endAt) / 4, 0, 1);
    const loud = C.level > 1 ? 1.5 : 1;
    const bed = clamp(1 - (d - 12) / 110, 0, 1) ** 1.3 * after * loud;
    const bells = clamp(1 - (d - 25) / 85, 0, 1) * after * loud;
    let by = 0; for (const b of S.banks && S.banks.length && !S.ended ? linesOf(S) : []) by = Math.max(by, Math.min(1, 0.35 + 0.75 * b.race) * clamp(1 - Math.max(b.y0 + 30 - S.y, S.y - b.y1 + 20, 0) / 95, 0, 1) ** 1.4);
    const all = Math.max(bed, 0.62 * by * loud), ring = Math.max(bells, 0.8 * by * loud);
    if (all > 0.001 || ring > 0.001) { loopAt('crowd', all, 5000, 0.4); loopAt('cowbell', ring * 0.9, 4500, 0.4); }
  }
}
export function crowdSound(e, S) {
  const C = REAL.crowd;
  if (!C.on || !(C.level > 0) || S.mode === 'open' || S.finish == null) return;
  const loud = C.level > 1 ? 1.4 : 1;
  if (e.finish) play('cheer', { gain: 0.8 * loud * cheerFor(S), lp: 5500 });
  else if (e.tricked && e.tricked.word && S.finish - S.y < 80) { play('cheer', { gain: 0.55 * loud, lp: 5000 }); play('cowbell', { gain: 0.5 * loud }); }
  else if (e.jump && e.jump.roof && S.roofs[e.jump.roof - 1].hut !== 'cabin') { const pan = clamp((e.jump.x - 50) / 60, -0.6, 0.6); play('cheer', { gain: 0.42 * loud, rate: 1.05, delay: 0.12, lp: 4600, pan }); play('cowbell', { gain: 0.34 * loud, delay: 0.3, pan }); }
  else if (e.bankOff && e.bankOff.race > 0.3 && e.q > 0.45) { const pan = e.bankOff.side * 0.5, k = (0.3 + 0.5 * e.q) * Math.min(1, 0.4 + 0.6 * e.bankOff.race); play('cheer', { gain: k * loud, rate: 1.04, lp: 5000, pan }); }
  else if (e.fall && S.finish - S.y < 70) play('ohh', { gain: 0.8 * loud * clamp(1 - (S.finish - S.y - 20) / 50, 0.4, 1), lp: 4500 });
}

const cheerFor = S => (finOn(S) ? [0.65, 0.85, 1, 1.15, 1.3][medal(S, total(S))] ?? 1 : 1);
export function silkSound(pan = 0) { play('silk', { delay: 0.05, gain: 1, pan }); }
export function medalSound(m) {
  if (m > 0 && !bell(5, { vel: 0.5 })) play('medal', { gain: 0.65 + 0.09 * Math.min(4, m), lp: 9000 }); else if (m > 2) bell(10, { vel: 0.4, after: 0.12 });
}
export function plantSound(pan = 0) { play('plop1', { gain: 0.5, rate: 1.25, pan }); play('poletick', { gain: 0.5, rate: 0.8, pan }); play('silk', { delay: 0.12, gain: 0.75, rate: 0.92, pan }); }
export function pastFlagSound(pan = 0) { play('silk', { gain: 0.9, rate: 1.12, pan }); play('medal', { delay: 0.05, gain: 0.42, rate: 1.12, lp: 8000 }); }
export function mistSound(off = false) { play('mist', off ? { gain: 0.6, rate: 1.3, lp: 3000 } : { gain: 0.9, lp: 3800 }); }
export function crowdAfter(S, t, mist) {
  const C = REAL.crowd;
  if (!C.on || !(C.level > 0) || t > mist + 2.2) return;
  const under = clamp((t - mist) / 0.8, 0, 1), k = (C.level > 1 ? 1.5 : 1) * clamp(1 - (t - mist) / 2.2, 0, 1) ** 1.4, lp = 5000 * (0.12 ** under);
  loopAt('crowd', k, lp, 0.2); loopAt('cowbell', k * 0.9, lp * 0.9, 0.2);
}
