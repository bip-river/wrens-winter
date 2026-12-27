import { askTap, tapSettled } from './slalomtap.js';
import { PICS, GATES, LAY as G } from './slalomdawnlay.js';
import { wayAlong } from './slalomdawnway.js';
import { ELK, JUMP, MANY, WHO, herdRun, near, newHerd, placed } from './slalomelk.js';
import { hitAnimal } from './slalomimpact.js';
import { lies, swells } from './slalomswell.js';
import { SNOW } from './slalomdawnland.js';
export { G as LAYOUT, PICS, GATES };

const { abs, min, max, sign, exp } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, r1 = v => Math.round(v * 10) / 10;

export const RUN = { hear: 150, go: 84, from: 590, to: G.creek.y - 10, room: [4.5, 15], pace: [5, 24], gain: 0.34, rise: 0.8, fall: 0.5, hold: 0.9, lead: 26 };
export const KEEP = { crowd: [5.6, 0.14], settle: 4.6, scatter: 0.6, apart: 0.5, near: [14, 20], pull: 0.12, knock: 5 };
export const TOGETHER = { at: G.herd.slice(2, -3).filter((p, i, a) => p[0] < 45 || p[0] > 55), span: [26, 16], well: 0.76, up: 0.34, down: 0.5, late: 5, calm: 2, lead: 2 };
export const LEAP = { at: 13, tap: { early: 0.95, late: 0.26 }, off: 5, air: 0.98, arc: 9.5, clean: 0.17, kick: [3, 7], sling: [0.1, 0.26], ford: 0.86, wade: 0.7 };
export const ROLL = { run: 6.5, back: 3.4, most: [-0.2, 0.34], over: 1.021, clear: [66, 60], herd: 0.6 };
export const LANE = 1.09;

export function driftAt(x, y) { const c = G.creek; return y < c.y && y > c.y - c.up ? c.d * ((y - c.y + c.up) / c.up) ** 1.6 * ss(c.a - 7, c.a + 4, x) * ss(c.b + 7, c.b - 4, x) : 0; }
export const SNOWS = lies(SNOW);
const roll = swells(SNOWS, (x, y) => ss(20, 60, y) * (1 - ROLL.herd * ss(RUN.from - 60, RUN.from, y) * ss(RUN.to + 60, RUN.to, y)) * max(ss(G.creek.y - ROLL.clear[0], G.creek.y - ROLL.clear[0] - 30, y), ss(G.creek.y + ROLL.clear[1], G.creek.y + ROLL.clear[1] + 30, y)), ROLL);
export const knollAt = (x, y) => { const [a, b, w, l] = G.isle; return 5.2 * ss(1.06, 0.55, Math.hypot((x - a) / (w + 2.5), (y + 4.6 - b) / (l + 5))); };
const onRamp = x => x > G.creek.a - 5 && x < G.creek.b + 5;

const DOWN = -500;
export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0);
  S.world = { kind: 'dawn', ev: [], herd: newHerd(), off: null, q: 0, n: MANY, out: 0, crowd: 0, last: -9, g: 0, back: 0, top: 1, pace: 1, swell: { top: 1 }, lane: -1, wood: 0, file: 0, lead: 0, close: 0, near: 0, turn: 0, sum: 0, over: 0, good: 0, wary: -1, lip: G.creek.y, up: 0, eye: 0, eyeV: 0, hop: null, sun: DOWN, tap: { ...askTap('creek', G.creek.y - LEAP.at, LEAP.tap), ring: [0, 15] }, leapt: null };
  L.part('dark', 'Before sunrise'); for (const [x, w, y] of G.in) L.gate(x, y - L.y, w);
  L.part('herd', 'The herd', G.herd[1][1]);
  L.part('creek', 'The creek', G.creek.y - 60);
  L.part('fork', 'Two ways', G.creek.y + 60); for (const [x, w, y, x2, w2] of G.fork) L.gate(x, y - L.y, w).alt = { x: x2, w: w2, plain: y > G.fork[0][2] };
  L.part('deep', 'Untouched snow', G.deep[0]); for (const [x, w, y] of G.swing) L.gate(x, y - L.y, w);
  L.part('home', 'Home', G.deep[1] - 20); for (const [x, w, y] of G.home) L.gate(x, y - L.y, w);
  S.powders.push({ y0: G.deep[0], y1: G.deep[1], low: 0.92, high: 1.16, start: 0.6, width: 24, turns: [] });
  for (const [x, y, , , r] of G.trees) if (r && x > 1 && x < 99) S.obs.push({ x, y, r, kind: 'tree', edge: 1 });
  S.obs.sort((a, b) => a.y - b.y);
}
const inLane = S => (S.world.lane === 1 || (S.world.lane < 0 && S.world.line === 1) ? 1 : 0);
export const path = S => { const y = S.y + 8 + (S.speed || 40) * 0.1; return y > G.deep[0] + 40 && y < G.deep[1] - 34 ? null : wayAlong((S.tight ? 'way' : 'safe') + inLane(S), y); };
export const led = (S, y) => y > G.herd[1][1] && y < G.creek.y;
export const flown = (S, y) => y > G.creek.y - 8 && y < G.creek.y + 46;
export const keepsThumb = S => !!S.world.hop;
export const WAIT = 6900;
export const spot = S => S.gates.filter(g => g.y < G.herd[1][1]).at(-1).y + 1;
export function afresh(S) {
  const W = S.world, on = S.y > G.herd[1][1]; Object.assign(W, { off: on ? S.time - 9 : null, heard: on ? S.time - 11 : null, n: MANY, q: on && S.y < RUN.to ? 0.6 : 0, out: 0, crowd: 0, last: -9, g: S.next || 0, back: 0, hop: null, up: 0, eye: 0, eyeV: 0, lane: -1, wood: 0, file: 0, close: on ? 0.6 : 0, near: on ? 0.6 : 0, turn: TOGETHER.at.filter(p => p[1] < S.y + 30).length, sum: 0, over: 0, good: 0, wary: -1, lead: S.y > SUNUP.over ? 1 : 0 });
  for (const e of W.herd) e[4] = 1; if (on) placed(S);
  W.rose = W.shone = null; W.sun = DOWN; if (S.y > SUNUP.over) { W.rose = W.shone = S.time - 9; W.sun = G.fin + 400; } if (S.y > G.creek.y) { W.leapt = 'leap'; W.tap = null; }
}
export function words(S, g) {
  const y = S.y, at = { x: g.x, y: g.y }; if (y < G.in.at(-1)[2]) return null;
  if (y < G.creek.y - 130) return ['The bull knows the way. Stay in among the elk, and turn when they turn. Each time you do they run closer to you. Turn late, and one of them grows wary.', { x: G.isle[0], y: G.isle[1] }];
  if (y < G.creek.y) return ['The creek, and they all leap it. Tap as you come to the edge of the drift and you leap it with them. Or splash through, a little slower.', { x: 50, y: G.creek.y }];
  if (y < G.fork.at(-1)[2]) return ['They follow you now. Two ways on: the frosted trees, or the open slope. Turn early and round, and swing by any that strayed: they come back.', at];
  return y < G.swing.at(-1)[2] ? ['Snow that nobody has been in. Big, even turns carry you faster.', at] : null;
}
const RIBBONS = (() => {
  const along = (name, y0, out) => [0, 1, 2, 3, 4].map(j => [r1(wayAlong(name, y0 + 9 * j) + out * (1 - 0.3 * abs(j - 2))), r1(y0 + 9 * j)]), turns = G.herd.slice(2, -4).filter((p, i) => i !== 3), b = G.fork[1][2];
  return [[null, along('safe0', G.in[1][2] + 16, 0)], ...turns.map(([x, y]) => [null, along('herd', y - 18, (x < 50 ? -1 : 1) * 5.4)]), [0, along('open', b + 16, 0)], [1, along('lane', b + 16, 0)], [null, along('safe0', G.home[1][2] + 6, 0)]];
})();
const gone = (S, side) => side != null && S.world.lane >= 0 && S.world.lane !== side;
export const strings = S => ({ all: RIBBONS.reduce((n, [side, at]) => n + (side === (S.world.lane === 1 ? 0 : 1) ? 0 : at.length), 0), items: RIBBONS.flatMap(([side, at], s) => at.map(([x, y], j) => ({ x, y, s, j, ...(side == null ? {} : { side: side + 1, off: gone(S, side) }) }))) });
function putAway(S) { const C = S.collect; if (C && C.ready) for (const it of C.items) if (it.side && !it.got && !it.passed && !!it.off !== gone(S, it.side - 1)) { it.off = !it.off; it.turn = S.time; } }
export const lost = S => S.world.herd.flatMap((e, i) => { const q = e[4] ? null : S.world.ev.filter(v => v[1] === 'strays' && v[2] === i).at(-1); return q ? [{ k: 'elk', x: q[5], y: q[6] }] : []; });
export const tally = (S, most = 0) => { const n = S.world.n; return { label: 'Elk brought home', n, text: `${n} of ${MANY}`, best: most > n ? 'best ' + most : most === n && most ? 'your best' : most ? 'new best' : '' }; };

const say = (W, S, ...e) => W.ev.push([S.time, ...e]);
const outer = (S, W, side) => { let i = -1, far = -1; W.herd.forEach((e, k) => { if (!k || !e[4] || abs(e[1] - S.y) > 40) return; const d = side * (e[0] - S.x) - 0.25 * abs(e[1] - S.y); if (side * (e[0] - S.x) > 0 && (i < 0 || d > far)) { far = d; i = k; } }); return i; };
const hush = (S, W) => W.lead > 0 && S.y < G.creek.y;
function slips(S, W, why, side) {
  if (hush(S, W)) return; W.good = 0; if (S.time - W.last < KEEP.apart) return; if (W.wary > 0 && W.herd[W.wary][4]) { strays(S, W, why, W.wary); return; }
  const i = outer(S, W, side); if (i > 0) { W.wary = i; W.last = S.time; say(W, S, 'wary', i, why); }
}
function well(S, W) { if (++W.good >= TOGETHER.calm && W.wary > 0) { say(W, S, 'calm', W.wary); W.wary = -1; } }
function strays(S, W, why, i = -1) {
  if (i < 0) { let far = -1; W.herd.forEach((e, k) => { if (!k || !e[4]) return; const d = abs(e[0] - S.x) + 0.6 * abs(e[1] - S.y) + (WHO[k].calf ? -14 : 0); if (d > far && d < 130) { far = d; i = k; } }); }
  if (i <= 0 || !W.herd[i][4]) return; const e = W.herd[i]; e[4] = 0; e[5] = S.time; W.last = S.time; W.n--; if (W.wary === i) W.wary = -1; say(W, S, 'strays', i, W.n, why, r1(S.x), r1(S.y));
}
function returns(S, W, i) { const e = W.herd[i]; e[4] = 1; e[5] = S.time; W.n++; say(W, S, 'back', i, W.n); }

const keptBy = (d, v) => clamp((RUN.room[1] - d) / (RUN.room[1] - RUN.room[0]), 0, 1) * (0.4 + 0.6 * clamp((RUN.pace[1] - v) / (RUN.pace[1] - RUN.pace[0]), 0, 1));

export function step(S, dt, ev = [], down = null) {
  const W = S.world; if (!S.started) return;
  const first = W.herd.length && min(...G.graze.map(p => p[1])); if (W.heard == null && S.y > first - RUN.hear) { W.heard = S.time; say(W, S, 'hear'); } if (W.off == null && S.y > first - RUN.go) { W.off = S.time; say(W, S, 'off'); }
  sunrise(S, W, dt);
  if (!S.ended) { herd(S, W, dt); if (S.down > 0) { if (!W.fell) { W.fell = 1; W.hop = null; if (W.off != null) for (let k = 0; k < 3; k++) strays(S, W, 'fall'); } W.up = driftAt(S.x, S.y); if (W.tap && S.y > G.creek.y) { W.tap = null; W.leapt = 'ford'; } } else { W.fell = 0; if (W.hop) fly(S, W); else creek(S, W, ev); } }
  if (!S.ended && !(S.down > 0) && !(S.air > 0)) isle(S, dt);
  if (W.off != null) { herdRun(S, dt, S.time - W.off, W.back); if (!S.ended) meets(S, W, dt, ev, down); }
  { const w = 12; W.eyeV += (w * w * (W.up - W.eye) - 2 * w * W.eyeV) * dt; W.eye += W.eyeV * dt; }
}
export const SUNUP = { from: G.creek.y - 292, over: G.creek.y - 166, high: 128, by: [0.62, 0.016] };
export const EDGE = { slant: 0.3, waves: [4.6, 0.061, 1.1, 2.4, 0.137, 0.4, 1, 0.31, 0] };
export const edgeAt = (W, x) => { let y = W.sun + EDGE.slant * (x - 50); for (let i = 0; i < 9; i += 3) y += EDGE.waves[i] * Math.sin(x * EDGE.waves[i + 1] + EDGE.waves[i + 2]); return y; };
function sunrise(S, W, dt) {
  if (S.y < SUNUP.from || W.sun > G.fin + 300) return; const d = S.y - SUNUP.over, at = S.y + (d < 0 ? -SUNUP.high * (-d / (SUNUP.over - SUNUP.from)) ** 1.1 : SUNUP.by[0] * d + SUNUP.by[1] * d * d);
  if (!W.rose) { W.rose = S.time; W.sun = at; say(W, S, 'sun'); } W.sun = max(W.sun + 26 * dt, at); if (W.lead < 1 && d > 0) { if (!W.lead) { W.shone = S.time; say(W, S, 'lead'); } W.lead = min(1, W.lead + dt / TOGETHER.lead); }
}
function herd(S, W, dt) {
  const y = S.y, L = RUN, T = TOGETHER, on = W.off != null && y > L.from && y < L.to && !(S.down > 0); let top = 1;
  if (S.y > G.creek.y + 40 && W.lane < 0 && y > G.fork[0][2] - 14) { W.lane = S.x > 58 ? 1 : 0; putAway(S); say(W, S, 'way', W.lane); }
  W.wood += clamp((W.lane === 1 ? 1 : 0) - W.wood, -1.6 * dt, 1.6 * dt); W.file += clamp((W.lane < 0 && y > G.creek.y + 44 ? 1 : 0) - W.file, -1.4 * dt, 1.8 * dt); W.near += (W.close - W.near) * min(1, dt * 2.2);
  if (on) {
    const a = abs(S.x - wayAlong('herd', y)), b = abs(S.x - wayAlong('round', y)), d = min(a, b), side = a <= b ? 'herd' : 'round', turn = (wayAlong(side, y + 3) - wayAlong(side, y - 3)) / 6 * S.speed,
      kept = keptBy(d, abs(S.vx - turn)) * (a <= b + 0.5 ? 1 : 0.8), want = lerp(kept, max(kept, 0.8), W.lead);
    W.q += (want * lerp(0.62, 1, W.near) - W.q) * min(1, dt / (want > W.q ? L.rise : L.fall)); 
    let w = kept; for (let s = 8; s <= L.lead; s += 6) { const e = abs(S.x - wayAlong(side, y + s)), v = (wayAlong(side, y + s + 3) - wayAlong(side, y + s - 3)) / 6 * S.speed; w = max(w, keptBy(e, abs(S.vx - v))); }
    W.out = max(want, w) < 0.12 ? W.out + dt : 0;
    if (W.out > KEEP.scatter) { W.out = KEEP.scatter - KEEP.apart; if (!hush(S, W)) { W.close = max(0, W.close - T.down); strays(S, W, 'wide'); } }
    const q = T.at[W.turn]; if (q && !W.lead) { if (y > q[1] - T.span[0]) { W.sum += w * dt; W.over += dt; } if (y > q[1] + T.span[1]) { const m = W.sum / (W.over || 1), k = W.turn++; W.sum = W.over = 0; if (m > T.well) { W.close = min(1, W.close + T.up); say(W, S, 'turn', k, r1(m)); well(S, W); } else if (S.time - W.off > KEEP.settle) { W.close = max(0, W.close - T.down); say(W, S, 'late', k, r1(m)); slips(S, W, 'late', sign(S.x - wayAlong(side, y)) || 1); } } }
  } else W.q += (0 - W.q) * min(1, dt / (y > L.to ? 1.1 : L.fall));
  W.back += ((on ? L.lead * (1 - W.q) * (1 - W.lead) : 0) - W.back) * min(1, dt * 0.9); S.run = L.hold * W.q; top += L.gain * W.q;
  if (y > L.to) {
    top += KEEP.pull * (W.n / MANY); if (W.lane === 1 && y < G.fork.at(-1)[2] + 30) top *= LANE; if (W.wade > S.time) top *= 0.9;
    if (S.pivotAt > S.time - 0.02 && !(S.air > 0) && S.time - W.last > KEEP.apart) { W.skid = S.next; strays(S, W, 'skid'); }
    for (; W.g < (S.next || 0); W.g++) { const g = S.gates[W.g], p = S.gates[W.g - 1], q = S.gates[W.g + 1]; if (!g || g.y < G.creek.y) continue; const from = p.y < G.creek.y ? 50 : p.x, out = q && (q.x - g.x) * (g.x - from) > 0 ? 0 : sign(g.x - from) || 1;
      if (g.state === 2) { strays(S, W, 'gate'); strays(S, W, 'gate'); } else if (S.vx * out > T.late) slips(S, W, 'late', out); else { W.close = min(1, W.close + 0.25); well(S, W); } }
  }
  if (W.off != null && W.n < MANY && !(S.air > 0) && !(S.down > 0) && S.time - (W.got || -9) > 0.35) { const i = W.herd.findIndex(e => !e[4] && S.time - e[5] > 1.2 && abs(e[0] - S.x) < KEEP.near[0] && abs(e[1] - S.y) < KEEP.near[1]); if (i > 0) { W.got = S.time; returns(S, W, i); } }
  W.pace += clamp(top - W.pace, -0.5 * dt, 0.45 * dt); W.top = W.pace * roll(S, W, dt);
}
function isle(S, dt) {
  const [x, y, w, l] = G.isle, a = (S.x - x) / (w + 4), b = (S.y - y) / (l + 6), d = Math.hypot(a, b); if (d >= 1) return; const side = sign(S.x - x) || -1, m = side * min((1 - d) * (w + 4), 72 * dt);
  S.x += m; S.tx = clamp(S.tx + m, 4, 96); S.carry = (S.carry || 0) + m; if (S.vx * side < 0) S.vx *= 1 - min(1, 6 * dt); S.speed *= 1 - 0.3 * dt;
}
function meets(S, W, dt, ev, down) {
  let close = 0; if (S.down > 0 || S.air > 0 || S.time - (W.hit || -9) < 1.2) { W.crowd = 0; return; }
  for (let i = 0; i < W.herd.length; i++) {
    const e = W.herd[i]; if (abs(e[1] - S.y) > 14 || abs(e[0] - S.x) > 12 || (e[1] > JUMP[0] && e[1] < JUMP[1])) continue; const d = near(e, S.x, S.y);
    if (d < ELK.wide + 1.5) {
      W.hit = S.time; const vx = Math.sin(e[2]) * e[3], vy = Math.cos(e[2]) * e[3], k = hitAnimal(S, 'elk', { x: e[0], y: e[1] }, ev, { vx, vy, floor: KEEP.knock }); W.crowd = 0; e[3] *= 0.8; e[6] += sign(e[0] - S.x) * 5; say(W, S, 'hit', i, k.fall ? 1 : 0); if (i) strays(S, W, 'hit', i);
      if (k.fall && down) { down(S, 'elk', { x: e[0], y: e[1], kind: 'elk' }, null, k); ev.push({ fall: { kind: 'elk', x: e[0], y: e[1] }, hit: k.hit }); } return;
    }
    if (i && e[4] && d < KEEP.crowd[0] && S.y < RUN.to && !hush(S, W) && S.time - W.off > KEEP.settle) { close = 1; W.crowd += dt; if (W.crowd > KEEP.crowd[1]) { W.crowd = -0.35; e[6] += sign(e[0] - S.x) * 7; strays(S, W, 'crowd', i); } }
  }
  if (!close) W.crowd = min(0, W.crowd + dt);
}
function creek(S, W, ev) {
  const c = G.creek, q = W.tap; W.up = driftAt(S.x, S.y); if (!q || S.y < c.y - 70) return;
  if (q.t != null && !W.set) { W.set = S.time; say(W, S, 'set'); }
  if (q.t != null && S.y >= c.y - LEAP.off && S.y < c.y + 3 && onRamp(S.x)) return leap(S, W, ev);
  if (S.y < c.y + 1.5) return;
  tapSettled(S); W.tap = null; W.leapt = 'ford'; W.wade = S.time + LEAP.wade; strays(S, W, 'ford'); strays(S, W, 'ford'); S.speed *= LEAP.ford; S.sling = 0; S.flow = 0; ev.push({ wobble: true }); say(W, S, 'ford', r1(S.x), r1(S.y));
}
function leap(S, W, ev) {
  const off = S.hand ? abs(W.tap.t) : S.tight ? 0 : 0.12, clean = off <= LEAP.clean, k = clean ? 1 : clamp(1.35 - off, 0.4, 0.8); tapSettled(S); W.tap = null; W.leapt = clean ? 'clean' : 'leap'; W.set = 0;
  S.air = LEAP.air * (0.94 + 0.06 * k); S.flight = { air: S.air, zone: null, jump: true }; S.jumps = (S.jumps || 0) + 1; W.hop = { T: S.air, h0: max(W.up, G.creek.d * 0.8), arc: LEAP.arc * (0.74 + 0.26 * k) }; S.speed += lerp(...LEAP.kick, clean ? 1 : 0); S.vx *= 0.5; S.sling = max(S.sling || 0, LEAP.sling[clean ? 1 : 0]);
  ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 9, big: true } }); say(W, S, 'leap', r1(S.x), r1(S.y), clean ? 1 : 0, W.n);
}
function fly(S, W) {
  const h = W.hop, p = clamp(1 - S.air / h.T, 0, 1); if (S.air > 0) { W.up = h.h0 * (1 - p * p) + h.arc * Math.sin(Math.PI * p); return; }
  W.hop = null; W.up = 0; say(W, S, 'land', r1(S.x), r1(S.y));
}
