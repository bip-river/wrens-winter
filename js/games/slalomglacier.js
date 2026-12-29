import { keep } from './slalompalette.js';
import { play, want, FROST } from '../core/sfx.js';
import { bell } from './slalomsong.js';
import { LAY as Y, PICS, GATES } from './slalomglacierlay.js';
import { wayBy } from './slalomway.js';
import { openPictures } from './slalompictures.js';
import { lies, swells } from './slalomswell.js';
import { SNOW } from './slalomglacierland.js';
import { LANDS, RUSH, brows, highAt, onHill, stands } from './slalomglacierhills.js';
import { allAt, asPainted, boxNow, eyeNow, isUp, layerUp, seated, seenAt, upright } from './slalomrise.js';
import { reliefOf } from './slalomrelief.js';
import { openBlocks } from './slalomiceblocks.js';
import { draws } from './slalomluck.js';
import { flockOf, pottering, flying, takeOff, alight, drawChough } from './slalomchough.js';
import { resting } from './slalomrest.js';

export { PICS, GATES };
const art = () => openPictures(PICS);

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const r1 = v => Math.round(v * 10) / 10;

export const PACE = { fast: -2, boost: 0.36, gain: 0.2, side: 33, skid: 0.1, ice: 1.2, ramp: 1.5 };
export const SWELLS = { run: 2, back: 1.3, push: 120, most: [-0.22, 0.34], ease: [12, 50] };
const WRONG = 0.35;
export const FALLS = { roof: 24, heel: 76 };
export const BELLS = { all: 10, fast: 0.006 };
const LEAP = { up: [0.62, 0.62, 0.62, 0.5], lip: 10, half: 12.5, push: 9, aim: 0.75, out: [0.6, 60] };
const ROOF = { at: 1206, x: 106 }, BREAK = 88, NEAR = 17;
const GRACE = 0.9;
const HUG = 10;
const SKIM = 58;
const RING = 7.5;
const WIND = [2.8, 0.24];
const DROP = 0.85, OUT = 0.16, DEEP = 50;

const at = (T, x) => { const q = clamp((x - Y.x0) / Y.dx, 0, T.length - 1.001), i = Math.floor(q), a = T[i], b = T[i + 1]; return a == null || b == null ? null : a + (b - a) * (q - i); };
export const lips = (c, x) => { const t = at(c.top, x), b = at(c.bot, x); return b == null || t == null ? null : [t, b]; };
export const bridgeX = (c, y) => c.bx + c.k * (y - c.y);
const row = (T, y) => { const d = T[1][0] - T[0][0], q = clamp((y - T[0][0]) / d, 0, T.length - 1.001), i = Math.floor(q), k = q - i, a = T[i], b = T[i + 1]; return a.map((v, j) => v + (b[j] - v) * k); };
export const rib = (i, y) => row(i === 2 ? Y.rib3 : Y.rib, y).slice(1);
const sideX = y => { const q = clamp((y - 3200) / 4, 0, Y.side.length - 1.001), i = Math.floor(q); return Y.side[i] + (Y.side[i + 1] - Y.side[i]) * (q - i); };
export const footAt = (d, y) => { const T = d < 0 ? Y.feet.l : Y.feet.r, q = clamp((y - Y.feet.y0) / Y.feet.st, 0, T.length - 1.001), i = Math.floor(q); return T[i] + (T[i + 1] - T[i]) * (q - i); };
const ROCK = { body: 1.7, hard: 24, rub: 0.84, drag: 40 };
function rock(S, W, dt, ev, down) {
  const sd = S.x < 50 ? -1 : 1, x = footAt(sd, S.y) - sd * ROCK.body; if ((S.x - x) * sd <= 0) return;
  const v = S.vx * sd, fresh = !(W.rubAt > S.time - 0.5); S.x = x; S.vx = -sd * Math.min(10, Math.max(0, v) * 0.3); W.rubAt = S.time;
  if (v > ROCK.hard && S.speed > 25 && fresh && !(S.y - W.rockY < 130)) {
    W.rockY = S.y; const o = { kind: 'rock', x: x + sd * 7, y: S.y + 1, r: 5 }; down(S, 'rock', o, null, { how: 'side', spin: 0, slide: 0.5, up: 1, gear: [], dx: -sd * 0.3, hit: null }); W.mo = 0; if (ev) ev.push({ fall: o }); return; }
  if (fresh) { S.speed *= ROCK.rub; S.stumble = { at: S.time, side: -sd }; S.flow = 0; if (ev) ev.push({ wobble: true, scrape: true }); } else if (S.speed > 40) S.speed -= ROCK.drag * dt;
}
const inside = (c, x, y) => { const e = lips(c, x); return e && y > e[0] && y < e[1] && (!c.long || x > sideX(y)) ? e : null; };
export function holds(W, i, x, y, t) {
  const c = Y.cracks[i], b = W.br[i];
  if (i === 0) return c.half - Math.abs(x - bridgeX(c, y));
  if (i === 1) return b.bang == null ? 9 : roofX(b, t) - x;
  if (i === 2 && b.bang == null) return c.half - Math.abs(x - c.bx);
  const [m, h] = rib(i, y), k = h - Math.abs(x - m); return i === 3 && b.front != null ? Math.min(k, y - b.front) : k;
}
export const roofX = (b, t) => ROOF.x - (b.v ?? FALLS.roof) * (t - b.bang);
let ORDER = null; const bells = () => ORDER || (ORDER = Y.towers.map((_, i) => i).sort((p, q) => Y.towers[p][1] - Y.towers[q][1]));

export const FLAGS = {
  on: [[36, 18, 100], [61, 13, 154], [37, 13, 230], [60.5, 13, 277], [41, 13, 322], [62, 12.5, 368], [33, 16, 450], [60, 13, 512], [37.5, 12.5, 563], [61, 13, 616]],
  first: [[32, 20, 912], [61, 13, 970], [37, 13.5, 1051], [55.5, 12.5, 1092], [37, 12.5, 1136], [52.5, 14.5, 1186], [26, 19, 1226]],
  thin: [[75, 20, 1541], [37.5, 16.5, 1626], [30.5, 18.5, 1892]],
  ramp: [[57, 17, 1971], [38, 12.5, 2050], [58, 12.5, 2144], [36.5, 13.5, 2248], [66, 14.5, 2336], [50, 14, 2440], [32, 13.5, 2525], [62.5, 17.5, 2612]],
  long: [[50, 20, 2850], [31.5, 12.5, 2895], [61.5, 13.5, 2979], [40.5, 15.5, 3022], [62.5, 13, 3077], [45.5, 18.5, 3126]],
  off: [[33, 18, 3653], [62, 16, 3734], [36, 12.5, 3789], [65, 11.5, 3831], [41.5, 11.5, 3880], [69.5, 13, 3930], [38, 18, 4006]],
};
const KEEP = [[690, 880], [1250, 1500], [1640, 1830], [2640, 2800], [3130, 3600]];
export const WAY = { safe: wayBy(Y.safe, Object.values(FLAGS).flat(), KEEP), brave: wayBy(Y.way, Object.values(FLAGS).flat(), KEEP, 0.5) };
export function lay(S, P, L) {
  S.fast = PACE.fast + (P.fast || 0);
  S.world = { kind: 'glacier', led: 1, lip: Y.lip, mo: 0, top: 1, cap: 1, ev: [], ci: 0, hi: 0, bi: 0, rang: -9, peal: 0, rung: 0, lit: [], notes: [], leaps: 0, swell: { top: 1 }, br: Y.cracks.map(() => ({ bang: null, on: 0, done: 0 })), straight: 0, round: 0, fell: 0, hill: LANDS.fresh({}), rush: 0, grip: 1 };
  const gate = ([x, w, y]) => L.gate(x, y - L.y, w);
  L.part('on', 'Onto the ice'); FLAGS.on.forEach(gate);
  L.part('first', 'The first bridge'); FLAGS.first.forEach(gate);
  L.part('thin', 'The roof and the bend'); FLAGS.thin.forEach(gate);
  L.part('ramp', 'The blue ramp'); FLAGS.ramp.forEach(gate);
  L.part('long', 'The long crack'); FLAGS.long.forEach(gate);
  L.part('off', 'Off the ice'); FLAGS.off.forEach(gate);
  const [a, b] = Y.ice; for (let y = a + 40; y < b - 20; y += 60) S.patches.push({ kind: 'ice', x: 50, y, rx: 76, ry: 52, painted: true });
  S.ramps.push({ x: 50, y: Y.lip, half: 60, air: 0.92, roll: true, lip: true });
  S.ramps.push({ x: Y.roll[0], y: Y.roll[1], half: Y.roll[2], air: 0.42, roll: true });
  for (const [i, [x, y]] of Y.exits.entries()) S.ramps.push({ x, y: y - LEAP.lip, half: LEAP.half, air: LEAP.up[i], roll: true, leap: true, hole: i });
  for (const [x, y, k] of Y.towers) if (x + 5.7 * k > 0) S.obs.push({ x, y, r: r1(5.7 * k), kind: 'rock', edge: 1 });
  S.obs.sort((p, q) => p.y - q.y);
}

const LIES = lies(SNOW);
const ALONE = [...Y.cracks.map(c => [c.y - c.w, c.y + c.w]), ...Y.exits.map(e => [e[1], e[1]]), Y.ice], calm = y => ss((Math.min(...ALONE.map(([a, b]) => Math.max(a - y, y - b))) - SWELLS.ease[0]) / SWELLS.ease[1]);
const roll = swells(LIES, (x, y) => (onHill(y) ? 0 : calm(y)), SWELLS);
const spend = (W, k) => { W.mo = Math.max(0, W.mo - k); };
const wrong = (W, k = 1) => { W.cap = Math.min(W.cap, lerp(1, WRONG, k)); W.capN = W.ci; };
export function step(S, dt, ev, down) {
  const W = S.world; if (!S.started || S.ended) return;
  const flying = S.air > 0, lying = S.down > 0, ice = S.y > Y.ice[0] && S.y < Y.ice[1] + 60;
  if (ev && W.thrown) for (const e of ev) if (e.land) { e.deep = true; W.thrown = 0; }
  if (!lying) {
    const v = Math.abs(S.vx) / PACE.side;
    W.mo += (flying ? PACE.gain * 0.5 : PACE.gain * (1 - v * v) * (ice ? 2 : 1)) * dt;
    if (ice) { W.cap = Math.max(W.cap, Math.min(1, W.cap + 0.5 * dt)); W.mo += Math.max(0, 1 - W.mo) * PACE.ramp * dt * 0.5; }
    if (ev) for (const e of ev) { if (e.pivot) spend(W, PACE.skid); if (e.gate && !e.made) spend(W, 0.2); }
    W.mo = clamp(W.mo, 0, W.cap);
  } else W.mo = 0;
  const f = S.fall;
  if (lying && f && f.what === 'crack') { const p = depths(f, S.time - f.at); S.x = p.x; S.y = p.y; if (p.in !== W.under) { W.under = p.in; W.ev.push([S.time, 'u', f.i, p.in]); } }
  else if (W.under) {
    const g = S.gates.find(q => q.y > S.y + 12), [up, v] = LEAP.out; W.under = 0; W.thrown = 1; S.speed = v; W.mo = Math.min(W.cap, 0.15); S.air = up; S.flight = { air: up, zone: null, jump: true }; S.jumps = (S.jumps || 0) + 1;
    S.vx = g ? clamp((g.x - S.x) / (g.y - S.y) * v, -26, 26) : 0; S.risen = false; if (ev) ev.push({ jump: { x: S.x, y: S.y, roll: true, leap: true } });
  }
  if (ev) for (const e of ev) if (e.jump && e.jump.hole != null) {
    const g = S.gates.find(q => q.y > S.y + 20); W.leaps++; W.notes.push(-1); S.speed += LEAP.push; if (g) S.vx = lerp(S.vx, clamp((g.x - S.x) / (g.y - S.y) * S.speed, -30, 30), LEAP.aim); W.ev.push([S.time, 'j', e.jump.hole, r1(S.x)]);
  }
  W.top = 1 + PACE.boost * W.mo; if (W.wind) W.top *= 1 + WIND[1] * W.wind[1] * windOf(W, S.time); W.top *= 1 + BELLS.fast * Math.min(BELLS.all, W.rung);
  W.top *= roll(S, W, dt);
  W.grip = 1; const hilly = !flying && !lying && onHill(S.y), L = W.hill;
  if (!hilly) LANDS.fresh(L); else {
    const n = ev ? ev.length : 0; LANDS.weigh(S, L, dt, ev || []); if (ev && ev.length > n) { L.hit = S.time; W.ev.push([S.time, 'h', r1(S.x), r1(S.y), r1(ev.at(-1).thump)]); }
    W.grip = L.grip; LANDS.run(S, L, dt); if (L.up > 0.05) L.top += (1 - L.top) * Math.min(1, dt / 0.09);
     const f = (highAt(S.x, S.y - 1.5) - highAt(S.x, S.y + 1.5)) / 3; if (f > 0.05) W.rush = Math.min(RUSH.most, W.rush + RUSH.gain * f * dt);
  }
  W.rush = lying ? 0 : W.rush * Math.exp(-dt / RUSH.fades); if (W.rush > 0.02 && S.speed < 84 * W.top * (1 + W.rush)) S.speed += RUSH.push * W.rush * dt;
  W.top *= Math.min(1, L.top) * Math.max(1, L.top, 1 + W.rush);
  while (W.hi < Y.hair.length && S.y > Y.hair[W.hi][0]) { if (!flying && !lying) W.ev.push([S.time, 'c', r1(S.x)]); W.hi++; }
  for (const T = bells(); W.bi < T.length && S.y > Y.towers[T[W.bi]][1]; W.bi++) {
    const n = T[W.bi], [x, , k] = Y.towers[n], d = Math.abs(S.x - x) - 5.7 * k; if (lying || flying || d > RING || d < 0) continue;
    const q = 1 - d / RING; W.peal = S.time - W.rang < 3.2 ? W.peal + 1 : 0; W.rang = S.time; W.rung++; W.lit.push(n); W.notes.push(W.peal); S.speed += 2 + 4 * q; W.cap = Math.min(1, W.cap + 0.16); W.mo = Math.min(W.cap, W.mo + 0.1); W.ev.push([S.time, 't', n, r1(q), W.peal]);
  }
  const [, B1, B2, B3] = W.br, C2 = Y.cracks[2], C3 = Y.cracks[3], bang = (b, i) => { b.bang = S.time; W.ev.push([S.time, 'B', i]); };
  if (B1.bang == null && S.y > ROOF.at) { bang(B1, 1); B1.v = FALLS.roof; }
  if (B2.bang == null && S.y > C2.y - C2.w - BREAK) bang(B2, 2);
  if (B3.bang == null && S.y > C3.y - C3.w - 34) { bang(B3, 3); B3.front = S.y - NEAR; }
  if (B3.front != null && B3.front < C3.y + C3.w + 20) {
    const gap = S.y - B3.front, v = lying || B3.done ? 150 : clamp(FALLS.heel + (gap - NEAR) * (gap > NEAR ? 2.4 : 1.5), FALLS.heel * 0.72, 150); B3.front += v * dt;
  }
  W.pool = lying || flying ? -1 : Y.pools.findIndex(([x, y, a, h]) => Math.hypot((S.x - x) / a, (S.y - y) / h) < 0.86);
  if (W.pool >= 0) { const skim = S.speed > SKIM; if (W.wet !== W.pool) W.ev.push([S.time, 'w', W.pool, skim ? 1 : 0]); W.top *= skim ? 1.06 : 0.6; }
  W.wet = W.pool;
  if (!flying && !lying) rock(S, W, dt, ev, down);
  if (!flying && S.down <= 0) for (const [x, y] of Y.exits) if (Math.abs(S.x - x) < 6.5 && S.y > y - 4 && S.y < y + 6) { S.air = 0.42; S.flight = { air: S.air, zone: null, jump: true }; S.risen = false; W.thrown = 1; if (!(W.trip > S.time - 1)) { W.trip = S.time; S.speed *= 0.88; S.stumble = { at: S.time, side: Math.sign(S.x - x) || 1 }; if (ev) ev.push({ wobble: true, scrape: true }); } break; }
  const i = W.ci, c = Y.cracks[i], b = W.br[i];
  if (c && !lying) {
    const e = inside(c, S.x, S.y), tipIn = (c.tip - S.x) * c.sd;
    if (e && !flying) {
      const k = holds(W, i, S.x, S.y, S.time);
      if (k > (i === 1 ? 0 : -GRACE)) { if (!b.on) { b.on = S.time; b.least = 99; W.ev.push([S.time, 'b', i]); } b.least = Math.min(b.least, k); }
      else fall(S, W, c, i, ev, down);
    } else if (b.on && !b.done && !e && S.y > c.y - c.w * 0.5) {
      const near = i === 1 ? clamp(1 - b.least / 13, 0, 1) : 0; b.done = S.time; W.straight++; if (i) { W.wind = [S.time, i === 3 ? 1.7 : 0.4 + 0.6 * near]; S.speed += 13 * W.wind[1]; W.ev.push([S.time, 'g', W.wind[1]]); } W.ev.push([S.time, 'o', i, r1(near)]); W.ci++;
    } else if (!b.on && (i === 3 ? S.y > c.y + c.w - 8 : tipIn < 1.5 && S.y > c.y + c.w * 0.4)) {
      const near = i === 3 ? 0 : clamp(1 - (-tipIn - 1.5) / HUG, 0, 1); W.round++; if (i < 3) wrong(W, 1 - 0.45 * near); W.ev.push([S.time, 'r', i, r1(near)]); if (near > 0.3) S.speed += 7 * near; W.ci++;
    } else if (!b.on && lips(c, S.x) && S.y > lips(c, S.x)[1] + 6) W.ci++;
  }
}
export const WAIT = 3900;
export function path(S) {
  const W = S.world, i = W.ci, c = Y.cracks[i], b = W.br[i], y = S.y + 8 + (S.speed || 40) * 0.1, brave = () => (i === 1 ? overRoof(S, y) : null) ?? pts(WAY.brave, y);
  if (S.tight) return i === 1 && !b.on && overRoof(S, y) == null ? pts(WAY.safe, y) : brave();
  const on = c && (b.on || (S.y > lips(c, i === 1 ? 36 : c.bx)[0] - 60 && Math.abs(S.x - pts(WAY.brave, S.y)) < Math.abs(S.x - pts(WAY.safe, S.y)) - 1 && !(i === 1 && overRoof(S, y) == null)));
  return on ? brave() : pts(WAY.safe, y);
}
export function words(S, g) {
  const W = S.world, i = W.ci, c = Y.cracks[i], e = c && lips(c, i === 1 ? 36 : c.bx);
  if (c && e[0] < g.y && e[1] > S.y) {
    const at = { x: i === 1 ? 40 : c.bx, y: Math.max(S.y + 4, e[0]) }, side = c.sd > 0 ? 'right' : 'left';
    return [[`A bridge of snow over a deep crack. Cross it in the middle, or go round the crack’s end on the ${side}.`,
      `A roof of snow, falling in from the right. Keep left and get over ahead of it, or go round its end on the ${side}.`,
      `This bridge breaks as you come to it. Follow the bend that is left, or go round on the ${side}.`,
      `A thin fin of snow winds over the longest crack, and falls behind you. Stay on it and don’t slow down, or go round by the towers on the ${side}.`][i], at];
  }
  const h = Y.exits.findIndex(q => q[1] - LEAP.lip > S.y && q[1] < g.y); if (h >= 0) return ['A ramp with a hole under its lip. Go off the middle of it and it turns you toward the next gate.', { x: Y.exits[h][0], y: Y.exits[h][1] - LEAP.lip }];
  if (S.y < Y.lip && g.y > Y.lip) return ['The foot of the blue ramp. She flies off it, so point at the next gate before the edge.', { x: 50, y: Y.lip }];
  if (g.y > Y.ice[0] && g.y < Y.ice[1]) return ['The blue ramp: bare ice, and very fast. Start each turn early. A tower passed close chimes.', { x: g.x, y: g.y }];
  return null;
}
export const inky = S => { const c = Y.cracks[3]; return !!S.started && !S.ended && !S.mirror && ((S.y > c.y - c.w + 4 && S.y < c.y + c.w - 6) || (S.y > Y.ice[0] + 14 && S.y < Y.ice[1] - 4)); };
export const spot = S => S.gates.filter(g => g.y < Y.cracks[3].y - Y.cracks[3].w - 20).at(-1).y + 1;
export function afresh(S) {
  const W = S.world; Object.assign(W, { cap: 1, mo: Math.max(W.mo, 0.3), rang: -9, peal: 0, rung: 0, lit: [], notes: [], leaps: 0, straight: 0, round: 0, fell: 0, wind: null });
  W.br = W.br.map((b, i) => (i < W.ci ? { ...b, bang: b.bang == null ? null : -60, on: b.on && -60, done: b.done && -60, ...(b.gone == null ? {} : { gone: -60 }) } : { bang: null, on: 0, done: 0 }));
}
export const gaps = (S, y0, y1) => Y.cracks.some(c => c.y - c.w < y1 && c.y + c.w > y0) || (Y.lip > y0 && Y.lip < y1);
const windOf = (W, t) => (W.wind ? clamp(1 - (t - W.wind[0]) / WIND[0], 0, 1) : 0);
function fall(S, W, c, i, ev, down) {
  const x = S.x, y = S.y, v = Math.max(20, S.speed), vx = S.vx, [ex, ey] = Y.exits[i];
  down(S, 'creek', null, x); const f = S.fall, way = Math.max(30, ey - y);
  Object.assign(f, { what: 'crack', how: 'sit', i, x0: x, y0: y, v0: v, vx0: vx, ex, ey, t: DROP + Math.max(0.75, way / (c.long ? 104 : 88)), up: OUT, dist: 0, dx: 0, climb: ey + 9 });
  S.down = f.t + OUT; S.rise = ex; W.br[i].gone = S.time; W.fell++; if (i < 3) wrong(W); W.mo = 0; W.ev.push([S.time, 'f', i, r1(x), r1(y)]); W.ci++;
  if (ev) ev.push({ fall: c, creek: true });
}
export function depths(f, e) {
  const c = Y.cracks[f.i], lip = lips(c, f.x0)[1], D = c.long ? DEEP : Math.min(DEEP, lip - f.y0 + 16);
  const fall = q => { const a = 1 - (1 - q) ** 2; return [clamp(f.x0 + f.vx0 * 0.16 * a, 4, 96), f.y0 + clamp(f.v0 * 0.13, 4, 12) * a + D * q ** 2.1]; };
  if (e < DROP) { const q = e / DROP; let [x, y] = fall(q); if (c.long) x = lerp(x, floorX(f, y), ss(q)); return { x, y, z: q ** 1.6 * (D / DEEP), in: 1 }; }
  if (e >= f.t) { const q = clamp((e - f.t) / OUT, 0, 1); return { x: f.ex, y: f.ey + 9 * q, z: 0.3 * (1 - q), in: 4 }; }
  const q = (e - DROP) / (f.t - DROP), k = q * (0.7 + 0.3 * q * (3 - 2 * q)), [x1, y1] = fall(1), y = lerp(y1, f.ey, k);
  if (c.long) { const u = y < c.y + c.w, a = Math.max(c.y + c.w - 12, y1); return { x: lerp(floorX(f, y), f.ex, ss((y - a) / Math.min(34, f.ey - a))), y, z: 1, in: u ? 2 : 3 }; }
  return { x: lerp(x1, f.ex, ss(k)) + 3 * Math.sin(k * 6.28), y, z: 1, in: 3 };
}
const streamX = y => row(Y.stream, y)[1];
const floorX = (f, y) => { const [m0] = rib(3, f.y0), [m, h] = rib(3, y); return f.x0 < m0 ? Math.max(sideX(y) + 3, Math.min(streamX(y), m - h - 3)) : streamX(y); };
export const carried = S => LANDS.up(hillOf(S)), nearer = S => 0.75 * carried(S), wet = S => carried(S) > 0.2;
export const stance = S => { const up = carried(S); return S.air > 0 || S.down > 0 || up < 1.5 ? null : { lift: ss((up - 1.5) / 9), cast: true }; };
export const knees = S => { if (S.air > 0 || S.down > 0) return null; const L = hillOf(S), k = LANDS.knees(L); if (L.hit == null) return k;
  const t = S.time - L.hit, deep = t < 0.34 ? 0.95 * Math.sin(Math.PI * clamp(t / 0.34, 0, 1) ** 0.7) : 0;
  return k || deep > 0.03 ? { ext: 0, ...k, absorb: Math.max(deep, k ? k.absorb * clamp(0.25 + t / 0.1, 0, 1) : 0) } : k; };
const HANGS = 0.18, seat = seated((x, y) => (isUp() ? stands(x, y) : 0), S => HANGS * carried(S), true);
export const seats = (S, o, top, bottom) => (brows.some(b => b.at + b.down + 30 > top && b.at - b.up - 20 < bottom) ? seat(S, o, top, bottom) : null);
export const falls = S => (carried(S) > 0.01 ? [0.74, 0.67, 0.92, HANGS + 0.72] : null);
const inShade = (x, y) => Math.max(0, ...brows.map(b => { const t = y - b.edge(x); return ss(t / 5) * ss((b.down * 0.85 - t) / 10); }));
export const shadow = S => { const up = S.world ? carried(S) : 0; return up > 0.3 ? `rgba(18,48,132,${((0.56 + 0.16 * eveOf(S)) * (1 - 0.12 * Math.min(1, up / 20)) * (1 - 0.4 * inShade(S.x + 0.92 * up, S.y + 0.72 * up))).toFixed(2)})` : 'rgba(18,48,132,.56)'; };
const hillOf = S => ({ world: S.world.hill });
export function lost(S, x, y) {
  const W = S.world, i = Y.cracks.findIndex(c => y > c.y - c.w - 4 && y < c.y + c.w + 4); if (i < 1 || W.br[i].bang == null || !inside(Y.cracks[i], x, y)) return false;
  if (i === 3) return W.br[3].front != null && y < W.br[3].front - 2;
  const R = RUNS.get(S), C = R && R.cells[i]; if (!C) return false; let best = null, d = 1e9; for (const q of C) { const l = Math.hypot(q.x - x, (q.y - y) * 0.8); if (l < d) { d = l; best = q; } } return !!best && best.at != null;
}
export function holed(S, x, y) {
  const i = Y.cracks.findIndex(c => y > c.y - c.w - 4 && y < c.y + c.w + 4); return i >= 0 && !!inside(Y.cracks[i], x, y) && (lost(S, x, y) || holds(S.world, i, x, y, S.time) < 0.3);
}
export function sunk(S, X) {
  const f = S.fall; if (!(S.down > 0) || !f || f.what !== 'crack') return null;
  const p = depths(f, S.time - f.at), c = Y.cracks[f.i]; if (p.in === 3) return { hide: true };
  return { k: 1 - 0.56 * p.z, clip: g => {
    g.beginPath();
    if (p.in === 4) { const [a, b] = [X(f.ex - 30, f.ey - 1.5), X(f.ex + 30, f.ey + 60)]; g.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
    else { const L = c.bot.map((y, j) => [Y.x0 + j * Y.dx, y]).filter(q => q[1] != null), a = L[0], b = L[L.length - 1]; for (const q of [[a[0] - 30, f.y0 - 60], [a[0] - 30, a[1]], ...L, [b[0] + 30, b[1]], [b[0] + 30, f.y0 - 60]]) g.lineTo(...X(q[0], q[1] - 0.4)); g.closePath(); }
    g.clip();
  } };
}

const lights = W => Math.min(BELLS.all, W.rung + W.leaps);
export const LIGHTS = BELLS, lightsOf = S => lights(S.world);
export const eveOf = S => lights(S.world) / BELLS.all;
export const dark = S => eveOf(S) >= 0.75;

const RUNS = new WeakMap(), SUN = [1.12, 0.72];
const LINE_KEY = 'slalom:world:glacier:tracks';
let LAST; const lastLine = () => { if (LAST === undefined) { try { LAST = JSON.parse(localStorage.getItem(LINE_KEY) || 'null'); } catch { LAST = null; } } return LAST; };
const snd = f => { try { f(); } catch {  } };
function runOf(S, o) {
  const t = (S.time || 0) + (o && o.stop ? o.stop.t : 0);
  let R = RUNS.get(S);
  if (!R || t < R.t - 0.05) RUNS.set(S, R = { t, dt: 0, n: 0, seen: S.world.ev.length, cells: [], sw: [1, 1, 1, 1], fin: null, shot: [], lit: {}, sun: {}, glow: {}, lip: {}, frost: [], sparks: [], dust: [], rings: [], line: [], birds: null, bent: {}, eve: eveOf(S), leapt: {}, sang: 0 });
  R.stop = o && o.stop ? o.stop.t : null; R.off = o && o.stop ? [o.stop.dx || 0, o.stop.dy || 0] : null;
  if (t !== R.t) { R.dt = clamp(t - R.t, 0, 0.05); R.t = t; R.n++; R.eve += (eveOf(S) - R.eve) * Math.min(1, R.dt * 0.9); }
  if (S.started && !R.asked) { R.asked = 1; snd(() => want(FROST)); }
  R.now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  return R;
}
let PUFF = null;
const puffPics = () => {
  if (!PUFF && typeof document !== 'undefined') PUFF = [0, 1, 2, 3].map(v => {
    const c = Object.assign(document.createElement('canvas'), { width: 96, height: 96 }), g = c.getContext('2d'), ball = (x, y, r, col, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(0.5, `rgba(${col},${a * 0.55})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(0, 0, 96, 96); };
    keep(() => { for (let i = 0; i < 26; i++) { const a = 6.28 * hash(i * 3.1 + v * 17), d = 27 * hash(i * 7.3 + v * 5) ** 0.7, r = 9 + 13 * hash(i * 5.9 + v * 11), x = 48 + Math.cos(a) * d, y = 48 + Math.sin(a) * d; ball(x + r * 0.22, y + r * 0.26, r, '176,192,232', 0.3); ball(x, y, r * 0.86, '250,250,255', 0.42); } }, null, []); return c;
  });
  return PUFF;
};
const PUFFS = new Map(), DUSKS = 16, puffIn = (key, col) => { const P = puffPics(); if (!P) return null; let q = PUFFS.get(key); if (!q) PUFFS.set(key, q = P.map(p => { const c = Object.assign(document.createElement('canvas'), { width: 96, height: 96 }), g = c.getContext('2d'); keep(() => { g.drawImage(p, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, 96, 96); g.globalCompositeOperation = 'destination-in'; g.drawImage(p, 0, 0); }, null, []); return c; })); return q; };
const puffsAt = (e, k = 0.8) => { const n = Math.round(clamp(e, 0, 1) * DUSKS), H = hue(n / DUSKS, k); return puffIn(n + k, `rgb(${[0.96, 0.96, 1].map((v, j) => Math.round(v * H[j])).join()})`); }, puffsDeep = () => puffIn('deep', 'rgb(96,150,236)'), puffsLow = () => puffIn('low', 'rgb(104,136,214)');
const puff = (R, x, y, r, life, vx = 0, vy = 0, a = 1, late = 0, deep = 0) => { R.dust.push([x, y, R.t + late, r, life, vx, vy, a, deep]);
  if (R.dust.length > 520) R.dust.shift(); };
function dust(g, R, sx, sy, u, far = 0) {
  const P = far > 0 ? puffsDeep() : puffsAt(R.eve, far < 0 ? 0.3 : 0.8);
  if (!P) return; g.save();
  for (const [x, y, t0, r, life, vx, vy, a, deep] of R.dust) { const e = (R.t - t0) / life; if (deep !== far || e < 0 || e >= 1) continue; const k = 1 - Math.exp(-3 * e), q = r * (0.9 + 1.3 * k) * u; g.globalAlpha = 0.9 * a * Math.min(1, 0.25 + 5 * e) * (1 - e) ** 1.3 * (1 - 0.3 * R.eve); const a0 = g.globalAlpha; if (far < 0) { const D = puffsLow(); if (D) { g.globalAlpha = 0.42 * a0; g.drawImage(D[Math.floor(4 * hash(x * 3.1 + y))], sx(x + vx * k * 0.6) - 0.7 * q, sy(y + vy * k * 0.6 - 3 * e) - 0.6 * q, 2 * q, 2 * q); g.globalAlpha = a0; } } g.drawImage(P[Math.floor(4 * hash(x * 3.1 + y))], sx(x + vx * k * 0.6) - q, sy(y + vy * k * 0.6 - 3 * e) - q, 2 * q, 2 * q); }
  g.restore();
}
function dents(g, S, sx, sy, u, top, bottom) {
  for (const [t, k, x, y, thump] of S.world.ev) { if (k !== 'h' || y < top - 14 || y > bottom + 6) continue;
    const hit = clamp((thump - 14) / 46, 0.35, 1), late = S.time - t, a = Math.min(1, late / 0.06), R0 = (2.1 + 1.6 * hit) * u, X = sx(x), Y0 = sy(y); g.save(); g.globalAlpha = a; g.translate(X, Y0);
    for (const d of [-0.62, 0.62]) for (const [w, c, ox] of [[0.62, 'rgba(255,255,255,.8)', 0.2], [0.5, 'rgba(62,96,190,.72)', 0]]) { g.fillStyle = c; g.beginPath(); for (let k2 = 0; k2 <= 24; k2++) { const e = k2 < 13 ? k2 / 12 : (24 - k2) / 11, side = k2 < 13 ? -1 : 1, m = w * u * Math.sin(Math.PI * Math.min(1, e * 1.02) ** 0.6) * (0.8 + 0.4 * hash(k2 * 2.3 + y + d)); g.lineTo((d + ox) * u + side * m, (-2 + (5 + 3 * hit) * e + ox) * u); } g.fill(); }
    const n = Math.round(12 + 14 * hit), go = 1 - Math.exp(-7 * late);
    for (let j = 0; j < n; j++) { const h = hash(j * 3.7 + y), h2 = hash(j * 9.1 + y), w = (0.5 + 1.5 * (h - 0.5)) * Math.PI, r = R0 * (0.7 + 1.5 * h2 * hit) * go, m = (0.16 + 0.34 * h * (1 - 0.5 * h2)) * u, lx = r * Math.cos(w), ly = 1.25 * r * Math.sin(w);
      g.fillStyle = 'rgba(66,98,188,.5)'; g.beginPath(); g.ellipse(lx + 0.7 * m, ly + 0.6 * m, 1.2 * m, m, 0.6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(lx, ly, m, 0, 7); g.fill(); }
    g.restore(); }
}
function blowing(g, R, sx, sy, u, top, bottom) {
  const P = puffsAt(R.eve); if (!P) return;
  for (const [i, b] of brows.entries()) {
    if (b.at - 40 > bottom || b.at + b.down + 30 < top) continue; g.save();
    for (let n = 0; n < 72; n++) {
      const h = hash(n * 3.7 + i * 11), life = 1.1 + 0.9 * h, v = R.t / life + hash(n * 7.9 + i), q = v % 1, turn = Math.floor(v), veil = n % 2 === 0, x0 = 2 + 100 * hash(n * 5.3 + turn * 1.7 + i), e = b.edge(x0), gust = ss(0.5 + 0.9 * Math.sin(x0 * 0.07 - R.t * 1.1 + i * 2) * Math.sin(x0 * 0.031 + R.t * 0.53) + 0.25);
      if (gust < 0.05) continue; const z0 = Math.min(30, highAt(x0, e)); if (z0 < 4) continue;
      const out = -4 + (veil ? 13 : 19) * q, x = x0 + 0.42 * out + 0.7 * Math.sin(q * 6 + n), y = e + out, z = out < 0 ? Math.min(30, highAt(x, y)) : z0 * (1 - 0.45 * q * q), [X, Y, k] = seenAt(x, y + z, z), w = (veil ? 1.5 + 2.6 * q : 0.6 + 1.3 * q + 0.7 * hash(n * 2.1)) * k * u, l = w * (veil ? 2.6 : 3.2 + 3 * h);
      g.save(); g.translate(sx(X), sy(Y)); g.rotate(1.17 + 0.3 * (hash(n * 9.1 + turn) - 0.5)); g.globalAlpha = (veil ? 0.22 : 0.17) * gust * gust * Math.min(1, 6 * q) * (1 - q) ** 1.4 * 1.5 * (1 - 0.4 * R.eve); g.drawImage(P[n % 4], -l, -w, 2 * l, 2 * w); g.restore();
    }
    g.restore();
  }
}
const spark = (R, x, y, vx, vy, life, late = 0) => { R.sparks.push([x, y, R.t + late, vx, vy, life]); if (R.sparks.length > 260) R.sparks.shift(); };

export const RISE = { cols: 4, lo: -96, hi: 32, eye: 380, down: 130, deep: 1.5 };
export const FEEL = { lo: -8, hi: 8, x0: -16, y0: -64, d: 4, gain: 1.3, hop: 4, thump: 18, level: S => onHill(S.y) };
const FIN = { dir: '19-glacier/fin', x0: 18, x1: 112, y0: 3194, strip: 384, g: [0] };
const PLATE = [null, [5.2, 6.4], [3.1, 5.4]];
const middle = k => { let x = 0, y = 0; for (const q of k) { x += q[0]; y += q[1]; } return [x / k.length, y / k.length]; };
const torn = (a, b, n) => { const dx = b[0] - a[0], dy = b[1] - a[1], o = [a]; for (const [i, t] of [0.3, 0.68].entries()) { const j = (hash(n * 4.7 + i * 13.1) - 0.5) * 0.34, l = t + (hash(n * 7.9 + i * 5.3) - 0.5) * 0.2; o.push([a[0] + dx * l - dy * j, a[1] + dy * l + dx * j]); } o.push(b); return o; };
function cellsOf(i) {
  const c = Y.cracks[i], [cw, ch] = PLATE[i], x0 = i === 1 ? c.tip - 5 : c.bx - c.half - 2.2, x1 = i === 1 ? 113 : c.bx + c.half + 2.2, n = i === 2 ? 6 : Math.round((x1 - x0) / cw), ys = [], E = [];
  for (let x = x0; x <= x1; x += 2) { const e = lips(c, x); if (e) E.push(e); }
  const a = Math.min(...E.map(e => e[0])) - 4, z = Math.max(...E.map(e => e[1])) + 5, m = Math.round((z - a) / ch), w = (x1 - x0) / n, h = (z - a) / m;
  const across = (p, y) => { const [m, k] = rib(2, y), L = clamp(m - k, x0, x1), Z = clamp(m + k, x0, x1); return [x0, (x0 + L) / 2, L, (L + Z) / 2, Z, (Z + x1) / 2, x1][p]; };
  const P = i === 2 ? (p, q) => { const y = a + h * (q + (q && q < m ? (hash(p * 3.1 + q * 7.7 + 2) - 0.5) * 0.9 : 0)); return [across(p, y) + (p % 6 ? (hash(p * 5.3 + q * 2.9 + 22) - 0.5) * 2.2 : 0), y]; } : (p, q) => [x0 + w * p + (p || i !== 1 ? hash(p * 5.3 + q * 2.9 + i * 11) - 0.5 : 0) * w * 0.8, a + h * q + (q && q < m ? (hash(p * 3.1 + q * 7.7 + i) - 0.5) * h * 0.8 : 0)];
  const H = (p, q) => torn(P(p, q), P(p + 1, q), p * 3.7 + q * 8.3 + i), V = (p, q) => torn(P(p, q), P(p, q + 1), p * 9.1 + q * 2.3 + i * 5);
  for (let q = 0; q < m; q++) for (let p = 0; p < n; p++) {
    const from = p, wide = p + 1 < n && (i === 1 || p === 0 || p === 4) && hash(p * 2.7 + q * 6.9 + i) > 0.62 ? 2 : 1, k = [], back = L => L.slice().reverse(); for (let j = 0; j < wide; j++) k.push(...H(p + j, q).slice(0, -1));
    k.push(...V(p + wide, q).slice(0, -1)); for (let j = wide - 1; j >= 0; j--) k.push(...back(H(p + j, q + 1)).slice(0, -1)); k.push(...back(V(p, q)).slice(0, -1)); p += wide - 1;
    const [x, y] = middle(k), e = lips(c, clamp(x, i === 1 ? c.tip + 4 : -20, 118));
    if (!e || y < e[0] - 8 || y > e[1] + 8) continue;
    let area = 0; k.forEach((c, j) => { const o = k[(j + 1) % k.length]; area += (c[0] * o[1] - c[1] * o[0]) / 2; }); if (Math.abs(area) < 1.5) continue;
    ys.push({ k, x, y, h: hash(p * 13.7 + q * 4.1 + i * 3), off: i === 2 ? (from < 2 || from > 3 ? 1 : -1) : 0, way: i === 1 ? 1 : from < 2 ? -1 : 1, thick: 3 + 2.4 * hash(p * 4.9 + q * 8.3), at: null });
  }
  return ys;
}
const outline = (p, k) => { p.moveTo(...k[0]); for (let j = 1; j < k.length; j++) p.lineTo(...k[j]); p.closePath(); };
const pathOf = (g, k, sx, sy, dx = 0, dy = 0) => { g.moveTo(sx(k[0][0] + dx), sy(k[0][1] + dy)); for (let j = 1; j < k.length; j++) g.lineTo(sx(k[j][0] + dx), sy(k[j][1] + dy)); g.closePath(); };
const edges = (c, x) => { const e = lips(c, x), i = c.long ? x - Y.rim.x0 : -1; return e && i >= 0 && Y.rim.top[i] != null ? [Y.rim.top[i], Y.rim.bot[i]] : e; };
function mouth(g, c, x0, x1, sx, sy, m, more = false, torn = 0) {
  if (!more) g.beginPath(); let first = true, tip = null;
  for (let x = x0; x <= x1; x += 2) { const e = edges(c, x); if (!e) continue; if (first) { g.moveTo(sx(x), sy(e[0] - m)); first = false; if (x > x0) tip = [x - 5, e]; } else g.lineTo(sx(x), sy(e[0] - m)); }
  for (let x = x1; x >= x0; x -= torn ? 0.8 : 2) { const e = edges(c, x); if (e) g.lineTo(sx(x), sy(e[1] + m - torn * (0.5 * hash(x * 3.1) + 0.8 * hash(Math.round(x / 2.4) * 7.7)))); }
  if (tip && m > 2) { g.lineTo(sx(tip[0]), sy(tip[1][1] + m)); g.lineTo(sx(tip[0]), sy(tip[1][0] - m)); }
  g.closePath();
}
function crumble(R, k) { if (R.dt <= 0 || R.t - (R.fellAt || -1) < 0.085) return; R.fellAt = R.t; snd(() => { play('plop2', { gain: 0.32 * k, rate: 0.7 + 0.5 * hash(R.n), lp: 2600 }); if (hash(R.n * 3) > 0.45) play('treehit', { gain: 0.3 * k, rate: 0.3 + 0.2 * hash(R.n * 7), lp: 620 }); }); }
const partsOf = q => q.parts || (q.parts = (() => {
  const cut = (k, n) => { const m = k.length, a = Math.floor(hash(n) * m), b = (a + Math.floor(m / 2)) % m, c = middle(k), z = [c[0] + (hash(n * 3) - 0.5) * 1.6, c[1] + (hash(n * 5) - 0.5) * 1.6], run = (i, j) => { const o = [k[i]]; while (i !== j) { i = (i + 1) % m; o.push(k[i]); } return o; }; return [[...run(a, b), z], [...run(b, a), z]]; };
  const n = q.x * 1.7 + q.y * 2.9; const P = q.k.length > 12 ? cut(q.k, n).flatMap((k, i) => (hash(n + i * 3.7) > 0.5 ? cut(k, n + i + 1) : [k])) : q.h > 0.45 ? cut(q.k, n) : [q.k];
  return P.map((k, i) => { const [x, y] = middle(k), h = hash(n + i * 7.3), a = (h - 0.5) * 2.4, w = q.way ?? (hash(n + 2) > 0.5 ? 1 : -1); let turn = 0; k.forEach((p, j) => { const o = k[(j + 1) % k.length]; turn += p[0] * o[1] - p[1] * o[0]; }); return { k: k.map(p => [p[0] - x, p[1] - y]), turn: Math.sign(turn), x, y, h, d: [w * Math.cos(a), Math.sin(a)], w }; });
})());
function falling(g, q, e, deep, sx, sy, u, eve = 0, s = null, quick = 0.1, under = 0) {
  const light = hue(eve, 0.85), deepBlue = [14, 52, 134], tone = (c, k, far, lit = 1) => `rgb(${c.map((v, j) => Math.round(lerp(v * k * lerp(1, light[j] / 255, lit), deepBlue[j], far))).join()})`;
  for (const f of partsOf(q)) {
    const t = clamp(e * (0.82 + 0.4 * f.h) - 0.07 * (1 - f.h), 0, 1), d = deep * (quick * t + (1 - quick) * t * t), [X, Y0, z] = seenAt(f.x + f.w * (1 + 7 * f.h) * t, f.y + (f.h - 0.5) * 5 * t, -d), size = z * u * (1 - 0.34 * t) * (0.97 - 0.07 * Math.min(1, 9 * t)); if (sy(Y0) < -14 * u) continue;
    const th = (0.45 + 1.25 * f.h) * t ** 0.8, C = Math.cos(th), N = Math.sin(th), tw = (f.h - 0.5) * 1.8 * t, ct = Math.cos(tw), st = Math.sin(tw), [dx, dy] = f.d, T = (q.thick || 2) * (0.7 + 0.5 * f.h);
    const tip = (x, y, lie) => { const rx = x * ct - y * st, ry = x * st + y * ct, a = rx * dx + ry * dy, b = ry * dx - rx * dy, a2 = a * C - lie * N, low = a * N + lie * C; return [a2 * dx - b * dy, a2 * dy + b * dx + low]; }, at = lie => f.k.map(([x, y]) => tip(x, y, lie));
    const shape = P => { g.beginPath(); P.forEach(([x, y], j) => (j ? g.lineTo(x * size, y * size) : g.moveTo(x * size, y * size))); g.closePath(); };
    const up = N * dy + C > 0, sun = clamp(0.62 + 0.38 * C - 0.3 * N * dx, 0.35, 1), far = ss(1.45 * t) * 0.97, A = at(0), B = at(T), m = A.length;
    g.save(); g.globalAlpha = 1 - ss((t - 0.86) / 0.14); g.translate(sx(X), sy(Y0));
    for (const [h0, h1, c, k] of [[0, 1, [84, 150, 246], 0.62], [0.42, 1, [104, 172, 255], 0.86], [0.76, 1, [226, 236, 252], 0.86]]) { g.fillStyle = tone(c, k, far, h0 > 0.7 ? 0.7 : 0.2); g.beginPath(); for (let j = 0; j < m; j++) { const a = A[j], b = A[(j + 1) % m], c = B[(j + 1) % m], d = B[j], w = k > 0.8 && h0 ? 0.1 * (hash(j * 3.1 + f.h * 9) - 0.5) : 0, w2 = k > 0.8 && h0 ? 0.1 * (hash((j + 1) % m * 3.1 + f.h * 9) - 0.5) : 0, p = (P, Q, v) => [lerp(Q[0], P[0], v) * size, lerp(Q[1], P[1], v) * size]; if (((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])) * f.turn < 0) continue; g.moveTo(...p(a, d, h1)); g.lineTo(...p(b, c, h1)); g.lineTo(...p(b, c, h0 + w2)); g.lineTo(...p(a, d, h0 + w)); g.closePath(); } g.fill(); }
    if (up && s) {
      const [a, b] = tip(1, 0, 0), [c, d] = tip(0, 1, 0); let r = 0; for (const [x, y] of f.k) r = Math.max(r, Math.hypot(x, y)); const n = s.im.width / s.w, x0 = Math.max(s.x, f.x - r), y0 = Math.max(s.y, f.y - r), w = Math.min(s.x + s.w, f.x + r) - x0, h = Math.min(s.y + s.h, f.y + r) - y0;
      shape(A); g.fillStyle = tone([238, 240, 250], sun, Math.max(under, far)); g.fill();
      if (far < 0.9) {
        g.clip(); g.globalAlpha *= 1 - far; g.save(); g.transform(a * size, b * size, c * size, d * size, 0, 0); if (w > 0.2 && h > 0.2) g.drawImage(s.im, (x0 - s.x) * n, (y0 - s.y) * n, w * n, h * n, x0 - f.x, y0 - f.y, w, h); g.restore();
        g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${light.map((v, j) => Math.round(v * lerp([0.42, 0.5, 0.72][j], 1, sun))).join()})`; g.fillRect(-r * size * 1.3, -r * size * 1.3, 2.6 * r * size, 2.6 * r * size); g.globalCompositeOperation = 'source-over';
      }
    } else { shape(up ? A : B); g.fillStyle = up ? tone([244, 244, 250], sun, far) : tone([62, 134, 238], 0.8 + 0.2 * f.h, far, 0.2); g.fill(); }
    g.restore();
    g.fillStyle = tone([240, 243, 252], 0.94, far); g.beginPath(); for (let j = 0; j < 5; j++) { const h = hash(f.h * 91 + j * 7.7), h2 = hash(f.h * 53 + j * 3.1), v = clamp(e * (0.7 + 0.5 * h2), 0, 1); if (v > 0.94 || v < 0.02) continue; const [cx, cy, cz] = seenAt(f.x + (h - 0.5) * 7 * (0.6 + v), f.y + (h2 - 0.5) * 6 + 2 * v, -deep * (quick * v + (1 - quick) * v * v)), l = (0.22 + 0.5 * h * h2) * cz * u * (1 - 0.4 * v), an = h * 6 + v * 9; for (let i = 0; i < 4; i++) { const b = an + i * 1.57, k = l * (0.75 + 0.5 * hash(j * 5.3 + i)); g[i ? 'lineTo' : 'moveTo'](sx(cx) + k * Math.cos(b), sy(cy) + k * 0.8 * Math.sin(b)); } g.closePath(); } g.fill();
  }
}
function plates(g, S, R, i, sx, sy, u) {
  const W = S.world, c = Y.cracks[i], b = W.br[i], s = art().s['b' + i], C = R.cells[i] || (R.cells[i] = cellsOf(i)), t = R.t, front = i === 1 && b.bang != null ? roofX(b, t) : 999, past = W.ci > i && !b.on;
  let down = 0;
  for (const q of C) {
    if (q.at != null) continue; let go = false;
    if (i === 1) go = q.x > front - 1 + 6 * (q.h - 0.5) || (b.done && t > b.done + 0.1 + 0.7 * q.h);
    else if (b.bang != null) go = (q.off > 0 && t > b.bang + 0.42 * q.h) || (b.on && (S.y - q.y > 9 + 6 * q.h || (b.done && t > b.done + 0.4 * q.h))) || (past && t > (q.late = q.late ?? t + 0.2 + 1.2 * q.h));
    if (go) { q.at = t; down++; if (R.dt > 0) puff(R, q.x, q.y + 2, 2.4 + 2.6 * q.h, 0.8, (q.h - 0.5) * 9 - (i === 1 ? 6 : 0), 5, 0.8); }
  }
  if (down) crumble(R, 1);
  keep(() => {
    const stay = C.filter(q => q.at == null), from = i === 1 ? c.tip - 1 : c.bx - c.half - 6, to = i === 1 ? 114 : c.bx + c.half + 6, open = m => { g.save(); mouth(g, c, from, to, sx, sy, m); g.clip(); };
    const held = q => (i === 1 ? (b.bang != null ? 1 - (front - q.x) / 22 : (q.x - 60) / 90) : q.off > 0 ? 0.6 : 0), ice = iceOf(i);
    if (ice) {
      const { go } = ice.sets.get(i); C.forEach((q, n) => { const k = q.at == null ? ss(clamp(1.25 * held(q) - 0.25 * q.h, 0, 1)) : 3; for (let l = 0; l < 2; l++) { go[4 * n + 2 * l] = q.at == null ? -1 : t - q.at - 0.05 * l * q.h; go[4 * n + 2 * l + 1] = k; } });
      g.save(); mouth(g, c, from, to, sx, sy, 0.6, false, 1.5); g.clip(); shown(g, R, ice, i, 0, 2 * C.length, sx, sy, u); g.restore();
      if (stay.length) { g.save(); mouth(g, c, from, to, sx, sy, 4.5); mouth(g, c, from, to, sx, sy, 0.2, true, 1.5); g.clip('evenodd'); g.beginPath(); for (const q of stay) pathOf(g, q.k, sx, sy); g.clip(); g.drawImage(s.im, sx(s.x), sy(s.y), s.w * u, s.h * u); g.restore(); }
      return;
    }
    open(1.1); for (const q of C) if (q.at != null) { const e = (t - q.at) / 1.25; if (e >= 0 && e < 1) falling(g, q, e, 46, sx, sy, u, R.eve, s); } g.restore();
    if (stay.length) {
      if (C.n !== stay.length) { C.n = stay.length; C.all = new Path2D(); for (const q of stay) outline(C.all, q.k); }
      const onHill = (dy, f) => { g.save(); g.translate(sx(0), sy(0) + dy * u); g.scale(u, u); f(); g.restore(); };
      open(1.1); for (const [d, col] of [[5, '#103a88'], [3.2, '#2f69bd'], [1.6, '#7db0ea'], [0.6, '#cfe4fb']]) onHill(d, () => { g.fillStyle = col; g.fill(C.all); }); g.restore();
      open(4.5); onHill(0, () => { g.clip(C.all); g.drawImage(s.im, s.x, s.y, s.w, s.h); }); g.restore();
      const weak = stay.filter(q => held(q) > 0.02 && (held(q) > 0.55 || q.h < 0.35 + held(q)));
      if (weak.length) {
        open(0.3); onHill(0, () => { g.clip(C.all); g.lineJoin = 'round';
          for (const [a, z] of [[0, 0.4], [0.4, 0.75], [0.75, 9]]) { const L = weak.filter(q => held(q) > a && held(q) <= z); if (!L.length) continue; const p = new Path2D(), k = Math.min(1, z), n = i === 1 && b.bang == null ? 0.55 : 1; for (const q of L) outline(p, q.k); g.strokeStyle = `rgba(255,255,255,${0.5 * k * n})`; g.lineWidth = 0.1 + 0.16 * k; g.translate(0.16 * k, 0.18 * k); g.stroke(p); g.translate(-0.16 * k, -0.18 * k); g.strokeStyle = `rgba(48,96,184,${(0.25 + 0.5 * k) * n})`; g.lineWidth = 0.08 + 0.24 * k * k; g.stroke(p); } });
        g.restore();
      }
    }
  }, null, []);
}
const FROW = 6.5, AHEAD = 18, HEEL = 6.5, LEAN = 9, QUICK = 0.42;
function splits(r) {
  const T = r.P.flatMap((q, i) => q.k.slice(0, i < 2 ? 3 : 4)), n = r.y * 0.37, turn = hash(n) > 0.5, A = turn ? T.slice().reverse() : T, fine = [];
  for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < 3; j++) { const [a, b] = [A[i], A[i + 1]], q = j / 3; fine.push([a[0] + (b[0] - a[0]) * q + (j ? (hash(n + i * 3.3 + j * 7.1) - 0.5) * 0.7 : 0), a[1] + (b[1] - a[1]) * q + (j ? (hash(n + i * 5.1 + j * 2.3) - 0.5) * 1.1 : 0)]); } fine.push(A.at(-1));
  const o = [[0.12 * hash(n * 3), 0.62, fine]], way = turn ? -1 : 1;
  for (let i = 0; i < 3; i++) { const at = 3 + Math.floor(hash(n * 5 + i * 9.7) * (fine.length - 7)), [x, y] = fine[at], d = hash(n * 7 + i * 3.9) > 0.4 ? 1 : -1, l = 2.6 + 4.4 * hash(n * 11 + i * 1.7), P = [[x, y]]; for (let q = 1; q <= 5; q++) P.push([x + way * l * 0.55 * q / 5 + (hash(n + i * 13 + q * 2.9) - 0.5) * 1.1, y + d * l * q / 5 + (hash(n + i * 17 + q * 4.7) - 0.5) * 0.9]); o.push([0.3 + 0.35 * hash(n * 13 + i), 0.36, P]); }
  return o;
}
function taper(g, P, k, w, dx, dy, sx, sy) {
  const N = P.length - 1, z = k * N, m = Math.floor(z), Q = P.slice(0, m + 1); if (m < N) { const a = P[m], b = P[m + 1], q = z - m; Q.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]); } if (Q.length < 2) return;
  const side = d => Q.map((p, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = d * w * 0.5 * (1 - i / (Q.length - 1)) ** 0.7 * (0.65 + 0.7 * hash(p[0] * 7.3 + p[1] * 3.1)); return [p[0] - (b[1] - a[1]) / l * h + dx, p[1] + (b[0] - a[0]) / l * h + dy]; });
  [...side(1), ...side(-1).reverse()].forEach(([x, y], i) => (i ? g.lineTo(sx(x), sy(y)) : g.moveTo(sx(x), sy(y)))); g.closePath();
}
let VEIL = null;
function softly(g, s, y0, y1, over, sx, sy, u) {
  const h = y1 - y0, p = Math.min(u, s.im.width / s.w), q = s.im.width / s.w; if (h < 1 || typeof document === 'undefined') return;
  const c = VEIL || (VEIL = document.createElement('canvas')), W = Math.ceil(s.w * p), H = Math.ceil(over * p), k = c.getContext('2d'); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  k.globalCompositeOperation = 'copy'; k.drawImage(s.im, 0, (y0 - s.y) * q, s.w * q, over * q, 0, 0, W, H);
  const G = k.createLinearGradient(0, 0, 0, H); for (let i = 0; i <= 8; i++) G.addColorStop(i / 8, `rgba(0,0,0,${ss(i / 8)})`); k.globalCompositeOperation = 'destination-in'; k.fillStyle = G; k.fillRect(0, 0, W, H);
  g.drawImage(c, 0, 0, W, H * h / over, sx(s.x), sy(y0), s.w * u, h * u);
}
const brokenAt = R => R.fin.find(r => r.at == null).P.flatMap(q => q.k.slice(0, 3));
function finRows() {
  const c = Y.cracks[3], y0 = c.y - c.w - 2, y1 = c.y + c.w + 3, L = [], V = (n, p) => { const y = y0 + n * FROW, [m, h] = rib(3, y), in3 = p && p < 3; return in3 ? [m - h + 2 * h * p / 3 + (hash(n * 3.3 + p * 7.1) - 0.5) * 4.6, y + (hash(n * 9.1 + p * 4.7) - 0.5) * FROW * 1.1] : [m + (p ? 1 : -1) * (h + 0.3), y + (hash(n * 9.1 + p * 4.7) - 0.5) * FROW * 0.7]; }, side = (A, E, d) => [0, 1, 2, 3].map(i => { const y = A[1] + (E[1] - A[1]) * i / 3, [m, h] = rib(3, y); return [m + d * (h + 0.3), y]; });
    for (let n = 0; y0 + n * FROW < y1; n++) { const P = []; for (let p = 0; p < 3; p++) { const A = V(n, p), B = V(n, p + 1), D = V(n + 1, p + 1), E = V(n + 1, p), k = [...torn(A, B, n * 3.1 + p).slice(0, -1), ...(p === 2 ? side(B, D, 1) : torn(B, D, n * 5.7 + p * 2 + 2)).slice(0, -1), ...torn(E, D, n * 3.1 + 3.1 + p).reverse().slice(0, -1), ...(p ? torn(A, E, n * 5.7 + p * 2) : side(A, E, -1)).reverse().slice(0, -1)], [x, y] = middle(k); P.push({ k, x, y, h: hash(n * 5.1 + p * 9.7), thick: 7 + 7 * hash(n * 2.3 + p * 6.1), pale: 0.8 }); } L.push({ y: y0 + n * FROW, P, at: null }); }
  return L;
}
const DEPTHS = [0, -9, -30, -68], EACH = 5, SLAB = [0, -4.5, -10], FLOOR = 62;
let ICE = null;
function finBlocks(high) {
  const reach = (d, x, y, z) => { if (high(x + 2 * d, y - z) > -2) return null; let q = 0; while (q < 24 && high(x + d * q, y - z) > z + 1) q += 0.5; return q < 24 ? q : null; }, plain = z => 12 * (z / 68) ** 2;
  const out = (d, _, y0, z) => { if (z > -0.5) { const [m, h] = rib(3, y0); return [m + d * (h + 0.3), y0, 1]; } const y = y0 + (hash(y0 * 1.7 + z * 3.1 + d) - 0.5) * 3.6 * Math.min(1, -z / 5), [m, h] = rib(3, y), x = m + d * (h + 0.3), t = reach(d, x, y, -24), q = t == null ? null : z > -12 ? t * (z / -24) ** 1.2 * 0.7 : reach(d, x, y, z); return q == null ? [x + d * plain(z), y, 0] : [x + d * q, y, 1]; };
  const lean = (x, y, z) => { const [m, h] = rib(3, y), k = clamp((x - m) / h, -1, 1); return k * Math.abs(k) * plain(z); }, L = [];
  for (const r of finRows()) for (const [p, q] of r.P.entries()) { const ring = q.k.map(([x, y], i) => [x, y, p === 0 && (i >= 9 || i === 0) ? -1 : p === 2 && i >= 3 && i <= 6 ? 1 : 0]); L.push({ ring, z: [DEPTHS[0], DEPTHS[1]], lean }); if (p < 2) continue;
    const [A, B, D] = r.P.map(q => q.k), all = [...A.slice(0, 3), ...B.slice(0, 3), ...D.slice(0, 9), ...B.slice(6, 9), ...A.slice(6, 12)].map(([x, y], i, o) => [x, y, i === 0 || i >= o.length - 3 ? -1 : i >= 9 && i <= 12 ? 1 : 0]);
    for (const l of [1, 2]) L.push({ ring: all, z: [DEPTHS[l], DEPTHS[l + 1]], lean }); }
  return [L, out];
}
function iceOf(i) {
  if (!boxNow()) return null; if (ICE && ICE.off) return null; const A = art().s, s = A['b' + i], high = i === 3 && s && A.finhigh ? (reliefOf(FIN, A.finhigh, RISE) || {}).high : null; if (!s || (i === 3 && !high)) return null;
  try {
    if (!ICE || ICE.gone || ICE.gl.isContextLost()) { ICE = openBlocks(); if (!ICE) { ICE = { off: true }; return null; } }
    if (!ICE.sets.has(i)) { if (i === 3) { const [L, out] = finBlocks(high); ICE.add(3, s, L, out, FLOOR, 1); } else ICE.add(i, s, cellsOf(i).flatMap(q => [0, 1].map(l => ({ ring: q.k.map(([x, y]) => [x, y, 0]), z: [SLAB[l], SLAB[l + 1]] }))), null, FLOOR, 0.45); }
  } catch (e) { console.error(e); ICE = { off: true }; return null; }
  return ICE;
}
const warm = () => { if (!boxNow() || (ICE && ICE.off)) return; for (const i of [1, 2, 3]) if (!ICE || ICE.gone || !ICE.sets.has(i)) { iceOf(i); return; } };
function shown(g, R, it, i, a, b, sx, sy, u, only = false) { const [box, dots] = boxNow(), im = it.draw(i, box, dots, eyeNow(), hue(R.eve, 0.85).map(v => v / 255), a, b, only); g.drawImage(im, sx(box[0]), sy(box[1]), box[2] * u, box[3] * u); }
function cutUp(g, R, it, front, sx, sy, u, only) {
  const [box] = boxNow(), t = R.t, N = EACH, { go } = it.sets.get(3), at = y => clamp((y - R.fin[0].y) / FROW, 0, R.fin.length), a = Math.floor(at(box[1] - 84)), z = Math.ceil(at(box[1] + box[3] + 8));
  for (let i = a; i < z; i++) { const r = R.fin[i], k = front == null ? 0 : clamp(1 - (r.y - front - 2) / AHEAD, 0, 1); for (let j = 0; j < N; j++) { const h = hash(i * 5.3 + j * 3.7), age = r.at == null ? -1 : t - r.at - (j < 3 ? 0.02 + 0.1 * h * h : 0), o = 2 * (N * i + j); go[o] = age; go[o + 1] = (r.at == null ? 0 : 2) + ss(clamp(1.3 * k - 0.3 * hash(i * 2.9 + (j < 3 ? j : 1) * 8.1), 0, 1)); } }
  shown(g, R, it, 3, N * a, N * z, sx, sy, u, only);
}
function fin(g, S, R, sx, sy, u, top, bottom) {
  const G0 = g;
  const c = Y.cracks[3], b = S.world.br[3], whole = art().s.b3, y0 = c.y - c.w - 2, y1 = c.y + c.w + 3, t = R.t; R.drop = null; if (!whole || y1 + 6 < top || y0 - 6 > bottom) return;
  R.fin ||= finRows(); const ice = b.front != null ? iceOf(3) : null, front = b.front == null ? null : ice && !(S.down > 0) && !b.done ? Math.max(b.front, S.y - HEEL) : b.front;
  let down = 0; for (const r of R.fin) if (r.at == null && front != null && front > r.y + 2) { r.at = t; down++; const on = clamp((r.y - y0) / (y1 - y0), 0, 1);
    if (R.dt > 0) for (const q of r.P) { puff(R, q.x + (q.h - 0.5) * 3, q.y + 2, (1.7 + 2.4 * q.h) * (1 + 0.7 * on), 0.7, (q.h - 0.5) * 18, 5, 0.55 + 0.2 * on); if (q.h > 0.4) puff(R, q.x + (q.h - 0.5) * 9, q.y + DEEP, 3 + 3 * q.h, 1.2, (q.h - 0.5) * 14, -3, 0.6, 0.8, 1); } }
  if (down) crumble(R, 1.25);
  const F = (R.fin.find(r => r.at == null) || { y: 1e9 }).y, end = Math.min(whole.y + whole.h - 0.5, c.y + c.w + 12), s = F < bottom ? layerUp(FIN, whole, art().s.finhigh, RISE) : whole;
  const E = (y, d, w = 0.4) => { const [m, h] = rib(3, y); return m + d * (h + w); }, low = () => river(g, S, R, sx, sy, u, top, bottom);
  const drop = R.drop = ice ? (near = false, g = G0) => { g.save(); mouth(g, c, 14, 112, sx, sy, 0.2); g.clip(); g.beginPath(); pit(g, c, sx, sy, 0.1); g.clip(); cutUp(g, R, ice, front, sx, sy, u, near); if (!near) dust(g, R, sx, sy, u, 1); g.restore(); } : (near = false, g = G0) => {
    g.save(); mouth(g, c, 14, 112, sx, sy, 0.2); g.clip(); g.beginPath(); pit(g, c, sx, sy, 0.1); g.clip();
    if (!near) for (const r of R.fin) if (r.at != null && t - r.at < 0.8 && r.y + FROW + DEEP * 1.6 > top) for (const d of [-1, 1]) {
      const a = r.y, z = r.y + FROW, xa = E(a, d), xz = E(z, d); if ((xz - xa) * -d < 0.35) continue;
      const e = clamp((t - r.at - 0.05 * hash(a + d)) / 0.8, 0, 1), P = [[xa, a]], at = (x, y, q) => seenAt(x + d * LEAN * q * q, y, -DEEP * q).slice(0, 2); for (let q = 1; q <= 5; q++) P.push(at(xa, a + 5 * hash(a * 1.3 + q * 3.1) * (q % 2), q / 5)); for (let q = 5; q >= 1; q--) P.push(at(xz, z + 5 * hash(a * 1.3 + FROW * 1.3 + q * 3.1) * (q % 2), q / 5)); P.push([xz, z]);
      g.save(); g.globalAlpha = 1 - ss((e - 0.55) / 0.45); g.translate(0, DEEP * (QUICK * e + (1 - QUICK) * e * e) * u); g.beginPath(); P.forEach(([x, y], n) => (n ? g.lineTo(sx(x), sy(y)) : g.moveTo(sx(x), sy(y)))); g.closePath(); const blue = 0.9 * ss(1.3 * e); if (blue > 0.8) { g.fillStyle = '#0c3080'; g.fill(); g.restore(); continue; } g.clip();
      const x0 = clamp(Math.min(...P.map(p => p[0])), s.x, s.x + s.w), x1 = clamp(Math.max(...P.map(p => p[0])), s.x, s.x + s.w), h0 = clamp(a - 1, s.y, s.y + s.h), h1 = clamp(z + DEEP * 1.3, s.y, s.y + s.h), n = s.im.width / s.w, m = s.im.height / s.h; if (x1 - x0 > 0.2 && h1 - h0 > 0.2) g.drawImage(s.im, (x0 - s.x) * n, (h0 - s.y) * m, (x1 - x0) * n, (h1 - h0) * m, sx(x0), sy(h0), (x1 - x0) * u, (h1 - h0) * u);
      g.fillStyle = `rgba(12,48,128,${blue.toFixed(3)})`; g.fillRect(sx(x0) - 1, sy(h0) - 1, (x1 - x0) * u + 2, (h1 - h0) * u + 2); g.restore();
    }
    for (const r of R.fin) if (r.at != null && t - r.at < 1.4) for (const q of r.P) { const e = (t - r.at - 0.1 * hash(q.x * 3.7 + q.y)) / (0.9 + 0.35 * q.h); if (e < 1) falling(g, q, Math.max(0, e), DEEP + 4, sx, sy, u, R.eve, whole, QUICK, 1); }
    if (!near) dust(g, R, sx, sy, u, 1);
    g.restore();
  };
  keep(() => {
    if (F < bottom) {
      const h = end - s.y, all = () => g.drawImage(s.im, 0, 0, s.im.width, h * s.im.height / s.h, sx(s.x), sy(s.y), s.w * u, h * u); g.save();
      g.beginPath();
      if (F <= y0 + 1) { g.rect(sx(whole.x), sy(whole.y), whole.w * u, (end - whole.y) * u); g.clip(); all(); low(); if (ice) drop(); }
      else {
        const lim = Math.min(bottom + 4, end), z = Math.min(lim, c.y + c.w + 3), E1 = (y, d) => E(y, d, 0.4 + 1.1 * ss((y - F) / 12));
        const f = F + Math.min(14, F - y0), soft = clamp(1.5 * (F - y0), 12, 90); g.save(); g.beginPath(); g.rect(sx(whole.x), sy(top - 4), whole.w * u, (lim - top + 4) * u); g.clip(); softly(g, s, f, Math.min(lim, f + soft), soft, sx, sy, u);
        if (lim > f + soft) { g.beginPath(); g.rect(sx(whole.x), sy(f + soft), whole.w * u, (lim - f - soft) * u); g.clip(); all(); } g.restore(); low(); drop();
        if (!ice) {
        const quad = (...P) => { let A = 0; for (let i = 0; i < 4; i++) { const [x, y] = P[i], [X, Y] = P[(i + 1) % 4]; A += x * Y - X * y; } if (A < 0) P.reverse(); P.forEach(([x, y], i) => i ? g.lineTo(sx(x), sy(y)) : g.moveTo(sx(x), sy(y))); g.closePath(); };
        g.beginPath(); brokenAt(R).forEach(([x, y], n) => (n ? g.lineTo(sx(x), sy(y)) : g.moveTo(sx(x), sy(y)))); g.lineTo(sx(E1(F, 1)), sy(F)); g.lineTo(sx(E1(F + 5, 1)), sy(F + 5)); g.lineTo(sx(E1(F + 5, -1)), sy(F + 5)); g.closePath();
        const D = (x, y, t = 1) => seenAt(x, y, -DEEP * t).slice(0, 2), w0 = Math.min(z, F + 9);
        for (let y = F + 4.8; y < z; y += 4) { const q = Math.min(z, y + 4), l = E1(y, -1), l2 = E1(q, -1), r = E1(y, 1), r2 = E1(q, 1); quad([l, y], [r, y], [r2, q], [l2, q]); }
        for (let y = w0; y < z; y += 4) { const q = Math.min(z, y + 4), l = E1(y, -1), l2 = E1(q, -1), r = E1(y, 1), r2 = E1(q, 1); quad([l, y], [l2, q], D(l2 - LEAN, q), D(l - LEAN, y)); quad([r, y], [r2, q], D(r2 + LEAN, q), D(r + LEAN, y)); }
        for (const d of [-1, 1]) {
          const n = 9, P = [[E1(F + 1, d), F + 1]]; for (let i = 1; i <= n; i++) { const t = i / n, y = Math.min(z, F + 1 + 8 * hash(F * 1.7 + i * 5.3 + d) * (i % 2 ? 1 : 0.35)); P.push(D(E1(y, d) + d * LEAN * t * t, y, t)); }
          P.push(D(E1(w0 + 0.5, d) + d * LEAN, w0 + 0.5), [E1(w0 + 0.5, d), w0 + 0.5]); let A = 0; P.forEach(([x, y], i) => { const [X, Y] = P[(i + 1) % P.length]; A += x * Y - X * y; }); if (A < 0) P.reverse(); P.forEach(([x, y], i) => i ? g.lineTo(sx(x), sy(y)) : g.moveTo(sx(x), sy(y))); g.closePath();
        }
        g.clip(); all(); }
      }
      const L = Math.min(bottom + 4, c.y + c.w + 9); if (!ice) asPainted(g, whole, null, () => { const a = Math.max(F <= y0 + 1 ? y0 - 6 : F + 5, top - 4); let n = 0; for (let y = a; y <= L; y += 2) { const [m, h] = rib(3, y); n++ ? g.lineTo(sx(m + h + 0.9), sy(y)) : g.moveTo(sx(m + h + 0.9), sy(y)); } for (let y = a + 2 * (n - 1); y >= a; y -= 2) { const [m, h] = rib(3, y); g.lineTo(sx(m - h - 0.9), sy(y)); } g.closePath(); }, sx, sy, u);
      if (b.front != null && !ice) {
        const edge = d => { for (let y = F - 6; y <= b.front + 46; y += 3) { const q = d > 0 ? y : b.front + 40 + F - y, [m, h] = rib(3, q); g.lineTo(sx(m + d * (h - 0.5)), sy(q)); } };
        g.save(); g.beginPath(); edge(1); edge(-1); g.closePath(); g.clip(); g.lineCap = g.lineJoin = 'round';
        const L = []; for (const r of R.fin) if (r.at == null && r.y < b.front + AHEAD) { if (!r.split) r.split = splits(r); const k = clamp(1 - (r.y - b.front - 2) / AHEAD, 0, 1); for (const [from, w, P] of r.split) if (k > from) L.push([P, Math.min(1, (k - from) * 3.4), w * (0.3 + 0.7 * k * k)]); }
        for (const [dx, dy, col, w] of [[0.24, 0.42, 'rgba(255,255,255,.75)', 0.8], [0, 0, 'rgba(70,112,200,.9)', 1], [-0.03, -0.08, 'rgba(18,58,150,.95)', 0.5]]) {
          g.fillStyle = col; g.beginPath(); for (const [P, k, w0] of L) taper(g, P, k, w0 * w, dx, dy, sx, sy); g.fill();
        }
        g.restore();
      }
      g.restore();
    }
    if (F >= bottom) { low(); drop(); }
  }, null, []);
}
function river(g, S, R, sx, sy, u, top, bottom) {
  const c = Y.cracks[3], T = Y.stream, b = S.world.br[3], a = Math.max(top - 12, T[0][0] + 26), z = Math.min(bottom, c.y + c.w - 3), t = R.now; if (a > z) return;
  const F = b.front ?? 0, open = (x, y) => { if (y < F) return true; for (let d = 0; d < DEEP; d += 7) { if (y - d < F) return true; const [m, h] = rib(3, y - d); if (Math.abs(x - m) < h + 1.5 + LEAN * 0.8 * (d / DEEP) ** 2) return false; } return true; };
  g.save(); allAt(g, -DEEP, sx, sy); g.lineCap = g.lineJoin = 'round';
  for (let n = 0; n < 64; n++) {
    const h = hash(n * 3.7), h2 = hash(n * 9.1), y = T[0][0] + 26 + (((h * 331 + t * (24 + 14 * hash(n * 1.3))) % 276) + 276) % 276, side = (h2 - 0.5) * 7.4, l = 2.5 + 5.5 * hash(n * 5.3); if (y + l < a || y > z) continue;
    const way = v => streamX(v) + side * (0.9 + 0.1 * Math.sin(v * 0.11 + n)) + 0.42 * Math.sin(v * 0.7 + n * 2.1 + t * 1.7); if (!open(way(y), y) || !open(way(y + l), y + l)) continue;
    const k = Math.sin(Math.PI * ((t * 0.7 + h * 7) % 1)), fine = n % 4 === 0; g.globalAlpha = (fine ? 0.7 : 0.26) * k * ss((y - T[0][0] - 26) / 24); g.strokeStyle = fine ? '#dff6ff' : '#6fc4ff'; g.lineWidth = (fine ? 0.16 : 0.34 + 0.3 * h) * u;
    g.beginPath(); for (let i = 0; i <= 5; i++) { const v = y + l * i / 5; g[i ? 'lineTo' : 'moveTo'](sx(way(v)), sy(v)); } g.stroke();
  }
  g.restore();
}
function gulf(g, S, R, sx, sy, u, top, bottom) {
  const c = Y.cracks[3], t = R.now, P = puffsDeep(); if (!P || top > c.y + c.w || bottom < c.y - c.w) return;
  keep(() => {
    g.save(); g.beginPath(); pit(g, c, sx, sy, 0.1); g.clip(); g.beginPath(); g.rect(sx(-60), sy(top - 40), 220 * u, (bottom - top + 80) * u); standing(g, R, 3, sx, sy, top, bottom); g.clip('evenodd');
    allAt(g, -0.4 * DEEP, sx, sy); for (let n = 0; n < 7; n++) { const h = hash(n * 4.9), y = c.y - c.w + 50 + n * 42 + (S.y - c.y) * 0.14, x = 24 + ((h * 90 + t * (1.4 + h)) % 100), r = 15 + 12 * h; if (y < top - r || y > bottom + r) continue; g.globalAlpha = 0.2; g.drawImage(P[n % 4], sx(x - r * 1.7), sy(y - r * 0.6), 3.4 * r * u, 1.2 * r * u); }
    g.restore();
  }, null, []);
}

const SHOTS = [[250, 1, 50, 16], [474, -1, 46, -8], [610, 1, 46, 20], [934, -1, 40, 10], [1062, 1, 48, 12], [1108, -1, 45, 12], [1562, 1, 34, 12], [1864, -1, 48, 18], [2858, 1, 26, 14], [2996, 1, 30, 8], [3052, 1, 44, 8]];
let CRAZE = null;
export const crazed = () => CRAZE || (CRAZE = SHOTS.map(([y, d, w, k], n) => {
  const x0 = d > 0 ? Math.max(-2, footAt(-1, y) + 0.5) : Math.min(102, footAt(1, y) - 0.5), long = w - Math.abs(x0 - (d > 0 ? -2 : 102)), main = [], N = 26, side = []; let j = 0;
  for (let i = 0; i <= N; i++) { j = j * 0.6 + (hash(n * 31 + i * 3.7) - 0.5) * 5.2; main.push([x0 + d * long * i / N, y + k * (i / N) ** 1.25 + j]); }
  for (let i = 4; i < N - 1; i += 2 + Math.floor(3 * hash(n * 7 + i))) { const [x, yy] = main[i], u = hash(n * 5.3 + i) > 0.5 ? 1 : -1, l = 5 + 11 * hash(n * 2.9 + i * 1.7), P = [[x, yy]]; for (let q = 1; q <= 4; q++) P.push([x + d * l * 0.7 * q / 4 + (hash(i + q * 9.1 + n) - 0.5) * 1.6, yy + u * l * q / 4 + (hash(i * 3 + q * 4.3 + n) - 0.5) * 1.6]); side.push([i / N, P]); }
  return { y, main, side };
}));
function shots(g, S, R, sx, sy, u, top, bottom) {
  keep(() => {
    g.save(); g.lineCap = g.lineJoin = 'round';
    for (const [n, c] of crazed().entries()) {
      if (c.y > bottom + 40 || c.y < top - 60) continue;
      if (R.shot[n] == null) { if (!S.started || R.y < c.y - 104) continue; R.shot[n] = R.y > c.y - 60 ? R.t - 9 : R.t; if (R.shot[n] === R.t && R.dt > 0) { const k = 0.5 + 0.5 * n / SHOTS.length; snd(() => { play('snap', { gain: 0.55 * k, rate: 0.7 + 0.3 * hash(n) }); play('treehit', { gain: 0.45 * k, rate: 0.5, lp: 800, delay: 0.03 }); play('shake', { gain: 0.35 * k, rate: 0.8, lp: 1400, delay: 0.05 }); }); } }
      const q = clamp((R.t - R.shot[n]) / 0.42, 0, 1), upTo = 1 - (1 - q) ** 2, N = c.main.length - 1;
      for (const [dx, dy, col, w] of [[0.22, 0.4, 'rgba(255,255,255,.55)', 0.85], [0, 0, 'rgba(62,112,200,.92)', 1], [-0.03, -0.09, 'rgba(18,62,150,.9)', 0.5]]) {
        g.fillStyle = col; g.beginPath(); taper(g, c.main, upTo, 1.15 * w, dx, dy, sx, sy); for (const [at, P] of c.side) if (upTo > at) taper(g, P, clamp((upTo - at) * 5, 0, 1), 0.62 * w * (1 - 0.5 * at), dx, dy, sx, sy); g.fill();
      }
      if (q < 1 && R.dt > 0) { const [x, y] = c.main[Math.floor(upTo * N)]; puff(R, x, y, 1.2 + hash(R.n) * 1.4, 0.4, 0, -4, 0.8); }
    }
    g.restore();
  }, null, []);
}

export const pts = (P, y) => { let i = 1; while (i < P.length - 1 && P[i][1] < y) i++; const a = P[i - 1], b = P[i], q = clamp((y - a[1]) / Math.max(1, b[1] - a[1]), 0, 1); return a[0] + (b[0] - a[0]) * (q * q * (3 - 2 * q)); };
export function overRoof(S, y) {
  const c = Y.cracks[1], b = S.world.br[1], w = pts(WAY.brave, y); if (b.bang == null || S.world.ci !== 1) return w;
  const v = Math.max(55, S.speed), ahead = q => roofX(b, S.time + Math.max(0, q - S.y) / v) - 7, a = c.y - c.w - 24; let x = 36; for (let k = 0; k < 3; k++) x = Math.min(pts(WAY.brave, lips(c, Math.max(c.tip + 2, x))[1]), ahead(lips(c, Math.max(c.tip + 2, x))[1]));
  if (x < c.tip + 2) return null; const z = lips(c, x)[1] + 3;
  return y < a ? lerp(w, Math.min(w, x), ss((y - a + 60) / 60)) : y < z ? Math.min(w, x) : lerp(Math.min(pts(WAY.brave, z), x), w, ss((y - z) / 50));
}
const threadOn = () => !lastLine();
function thread(g, S, o, R, sx, sy, u, top, bottom) {
  const W = S.world, i = W.ci, c = Y.cracks[i]; if (!threadOn() || o.line || !c || !S.started || S.ended || S.down > 0 || S.air > 0) return;
  const before = [...S.gates].reverse().find(q => q.y < c.y - c.w), after = S.gates.find(q => q.y > c.y + c.w), from = (before ? before.y : c.y - 200) - 60, e = lips(c, i === 1 ? 36 : c.bx); if (S.y < from || S.y > e[1]) return;
  const b = W.br[i], late = i === 1 && !b.on && overRoof(S, e[1]) == null;
  const gone = !b.on && (late || (S.y > e[0] - 60 && Math.abs(S.x - pts(WAY.safe, S.y)) < Math.abs(S.x - pts(WAY.brave, S.y)) - 1));
  R.sw[i] += ((gone ? 0 : 1) - R.sw[i]) * Math.min(1, R.dt * 6);
  const lip = Y.exits[i][1] - LEAP.lip - 5, sw = ss(R.sw[i]), end = Math.min(bottom, after.y - 4), show = ss((S.y - from) / 26) * ss((e[1] - S.y) / 22), near = y => ss((y - S.y) / 40), over = y => (i === 1 ? overRoof(S, y) ?? pts(WAY.safe, y) : pts(WAY.brave, y)), at = (y, b) => lerp(S.x, b ? over(y) : pts(WAY.safe, y), near(y)), L = 5.2, on = 3.3;
  keep(() => {
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    for (const lit of [0, 1]) {
      g.strokeStyle = lit ? '#dc3f28' : 'rgba(60,88,170,.42)'; g.lineWidth = (lit ? 0.72 : 0.8) * u;
      for (const b of [0, 1]) for (let y = Math.ceil((S.y + 7) / L) * L; y < end; y += L) { const same = Math.abs(over(y) - pts(WAY.safe, y)) < 1, px = y => at(y, b); if (same && b) continue; const o = lit ? 0 : 0.55, k = (same ? 1 : b ? sw : 1 - sw) * (b && y > lip ? 0 : 1) * show * ss((y - S.y - 5) / 12) * (1 - 0.75 * ss((y - S.y - 95) / 70)); if (k < 0.03) continue; g.globalAlpha = k; g.beginPath(); g.moveTo(sx(px(y) + o), sy(y + o)); g.quadraticCurveTo(sx(px(y + on / 2) + o), sy(y + on / 2 + o), sx(px(y + on) + o), sy(y + on + o)); g.stroke(); }
    }
    g.restore();
  }, null, []);
}

function lamp(g, S, R, sx, sy, u) {
  const f = S.fall; if (!(S.down > 0) || !f || f.what !== 'crack') return; const p = depths(f, S.time - f.at), t = R.t, x = sx(p.x), y = sy(p.y);
  keep(() => {
    g.save();
    if (p.in === 3) {
      const q = depths(f, S.time - f.at + 0.05), a = Math.atan2(q.y - p.y, q.x - p.x), w = 1 + 0.05 * Math.sin(t * 13), edge = f.ey - 11, seen = 1 - ss((p.y - edge + 3) / 4), far = clamp((edge - p.y) / 17, 0.12, 1), glow = (dx, r, stops) => { const G = g.createRadialGradient(dx * u, 0, 0, dx * u, 0, r * u); for (const [k, col] of stops) G.addColorStop(k, col); g.fillStyle = G; g.beginPath(); g.arc(dx * u, 0, r * u, 0, 7); g.fill(); };
      g.save(); g.translate(x, y); g.rotate(a); g.scale(1, 0.78);
      g.save(); g.scale(1.5, 1); glow(-1, 12 * w, [[0, 'rgba(40,176,240,.9)'], [0.4, 'rgba(48,176,240,.62)'], [0.75, 'rgba(90,190,244,.2)'], [1, 'rgba(120,200,246,0)']]); g.restore();
      g.globalAlpha = seen; g.save(); g.scale(far, 1); const B = g.createLinearGradient(2 * u, 0, 19 * u, 0); B.addColorStop(0, 'rgba(255,240,170,.95)'); B.addColorStop(0.5, 'rgba(210,250,255,.55)'); B.addColorStop(1, 'rgba(190,244,255,0)'); g.fillStyle = B; g.beginPath(); g.moveTo(1.5 * u, -0.5 * u); g.quadraticCurveTo(12 * u, -3 * u, 19 * u, -6 * u); g.quadraticCurveTo(21 * u, 0, 19 * u, 6 * u); g.quadraticCurveTo(12 * u, 3 * u, 1.5 * u, 0.5 * u); g.fill(); g.restore();
      glow(2.4, 4.2, [[0, 'rgba(255,250,214,1)'], [0.35, 'rgba(255,238,160,.8)'], [1, 'rgba(255,240,180,0)']]);
      g.fillStyle = 'rgba(12,44,112,.62)'; g.beginPath(); g.ellipse(-1.2 * u, 0, 2.1 * u, 1.35 * u, 0, 0, 7); g.fill(); g.beginPath(); g.arc(1.4 * u, 0, 0.95 * u, 0, 7); g.fill(); g.strokeStyle = 'rgba(12,44,112,.55)'; g.lineCap = 'round'; g.lineWidth = 0.6 * u; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(-6 * u, sd * 1.1 * u); g.lineTo(-0.6 * u, sd * 0.9 * u); g.stroke(); g.beginPath(); g.moveTo(-0.6 * u, sd * 1.1 * u); g.lineTo((0.8 + 0.5 * Math.sin(t * 9 + sd)) * u, sd * 2.7 * u); g.stroke(); }
      g.restore(); (R.wake = R.wake || []).push([p.x, p.y, t]);
    } else if (p.in === 1) { const q = (S.time - f.at) / DROP, r = (6 + 5 * q) * u, G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, `rgba(170,236,255,${0.7 * q})`); G.addColorStop(1, 'rgba(60,160,240,0)'); g.fillStyle = G; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    else if (p.in === 2) {
      const wet = ss((7.5 - Math.abs(p.x - streamX(p.y))) / 3), r = 9 * u, G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, 'rgba(255,248,206,.85)'); G.addColorStop(0.3, `rgba(${lerp(190, 150, wet)},${lerp(214, 244, wet)},255,${lerp(0.3, 0.5, wet)})`); G.addColorStop(1, 'rgba(60,190,250,0)'); g.fillStyle = G; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#f2feff';
      for (let k = 0; k < 26; k++) { const h = hash(k * 3.1 + R.n * 0.61), q = hash(k * 7.7 + R.n * 0.43), sd = k % 2 ? 1 : -1; if (h > 0.35 + 0.65 * wet) continue; g.globalAlpha = (0.45 + 0.45 * wet) * (1 - q); g.beginPath(); g.arc(x + sd * (0.8 + 4.5 * q) * (0.5 + h) * u, y + (1.5 - (3 + 4 * wet) * q - 3 * wet * Math.sin(Math.PI * q) * h) * u, (0.34 - 0.18 * q) * u, 0, 7); g.fill(); }
    }
    if (R.wake) for (const [wx, wy, wt] of R.wake) { const e = (t - wt) / 0.7; if (e <= 0 || e >= 1) continue; g.globalAlpha = 0.09 * (1 - e); g.fillStyle = '#1c9ae6'; g.beginPath(); g.ellipse(sx(wx), sy(wy), 5 * (1 - 0.4 * e) * u, 4 * (1 - 0.4 * e) * u, 0, 0, 7); g.fill(); }
    g.restore();
  }, null, []);
}

let WANDS = null;
export function wandsOf() {
  if (WANDS) return WANDS; WANDS = [];
  Y.cracks.forEach((c, i) => {
    const y = lips(c, i === 1 ? 40 : c.bx)[0] - [74, 60, 40, 46][i], x = pts(WAY.brave, y), r = pts(WAY.safe, y), H = i === 1 ? 10 : Math.min(c.half, 10) + 3.6;
    for (const s of [-1, 1]) WANDS.push({ x: s * (r - x) > 0 && Math.abs(r - x) < 20 ? r + s * 10 : x + s * H, y, cross: true });
    if (c.long) { for (let q = 0; q < 6; q++) WANDS.push({ x: 2.5 + 1.2 * hash(q), y: c.y - c.w - 8 + q * 66, h: 5.6 }); return; }
    for (let q = 0; q < 7; q++) {
      const wy = lerp(c.y - c.w - 42, c.y + 64, q / 6), wx = clamp(pts(WAY.safe, wy) + c.sd * 8.5, 1.5, 98.5);
      if (!Y.towers.some(([a, b, k]) => Math.abs(a - wx) < 6 * k + 2 && wy > b - 20 * k && wy < b + 5)) WANDS.push({ x: wx, y: wy, h: 5.6 });
    }
  });
  return WANDS;
}
function stick(g, u, x0, y0, x1, y1, w, col) { g.strokeStyle = col; g.lineWidth = w * u; g.beginPath(); g.moveTo(x0 * u, y0 * u); g.lineTo(x1 * u, y1 * u); g.stroke(); }
function wand(g, u, w, t, bend) {
  g.lineCap = 'round'; const flag = (x, y, d, k) => { const f = 0.5 * Math.sin(t * 6 + w.x + w.y); g.fillStyle = '#f07a1e'; g.beginPath(); g.moveTo(x * u, y * u); g.quadraticCurveTo((x + d * 1.5 * k) * u, (y + 0.1 + 0.3 * f) * u, (x + d * 3.1 * k) * u, (y + 0.9 + 0.5 * f) * u); g.lineTo((x + 0.1) * u, (y + 1.9 * k) * u); g.closePath(); g.fill(); g.fillStyle = 'rgba(120,44,10,.28)'; g.beginPath(); g.moveTo(x * u, (y + 1.0 * k) * u); g.lineTo((x + d * 3.1 * k) * u, (y + 0.9 + 0.5 * f) * u); g.lineTo((x + 0.1) * u, (y + 1.9 * k) * u); g.closePath(); g.fill(); };
  const lie = 1 - 0.8 * bend;
  if (w.cross) for (const s of [-1, 1]) { const a = -s * 2.5, bx = s * 2.5 + bend * 4, by = -8.4 * lie; stick(g, u, a, 0, bx, by, 0.62, '#7a5526'); stick(g, u, a - 0.1, 0, bx - 0.1, by, 0.3, '#d9b065'); flag(bx, by, s, 1); }
  else { const bx = 0.5 + bend * 4, by = -w.h * lie; stick(g, u, 0, 0, bx, by, 0.5, '#7a5526'); stick(g, u, -0.08, 0, bx - 0.08, by, 0.24, '#d9b065'); flag(bx, by, 1, 0.8); }
}
function wandShade(g, u, w) { g.lineCap = 'round'; const h = w.cross ? 8.4 : w.h, line = (a, b) => stick(g, u, a, 0, b + SUN[0] * h, SUN[1] * h, 0.55, 'rgba(66,98,184,.42)'); if (w.cross) { line(2.5, -2.5); line(-2.5, 2.5); } else line(0, 0.5); }

export function birdsStep(S, R, gone) {
  const far = Y.cracks[3], fin = Y.fin, dt = S.started ? gone : clamp(R.now - (R.sat ?? R.now), 0, 0.05), clock = S.started ? R.t : R.now; R.sat = R.now;
  if (!R.birds) R.birds = flockOf(S.y > 60 ? S.y - 90 : 52, draws(S, 'choughs'));
  const f = S.fall, inIt = S.down > 0 && f && f.what === 'crack', e = inIt ? S.time - f.at : 0, over = R.y > far.y - far.w - 90 && R.y < far.y + far.w - 40;
  for (const b of R.birds) {
    let to = null, perch = null, v = 74 + 16 * b.h, eye = null;
    if (inIt && b.i < 3 && e < 1.7) {
      const x = clamp(f.x0 + [-9, 6, 11][b.i], 6, 94), l = lips(Y.cracks[f.i], x), low = l && l[1] - f.y0 < 90;
      perch = l ? [x, low ? l[1] + 1.6 + b.i % 2 : l[0] - 1.6] : null; eye = l ? [x, low ? l[0] - 9 : l[1]] : null;
      if (b.far && l) { b.far = false; const from = x > 50 ? 1 : -1; b.x = 50 + from * (62 + 7 * b.i); b.y = perch[1] + 8 - 9 * b.i; b.z = 11; b.vx = -90 * from; b.vy = 0; b.a = -1.57 * from; b.sit = false; b.up = 1; }
    }
    else if (!S.started || (b.bold ? R.y < b.y + 12 && Math.hypot(b.x - R.x, b.y - R.y) > 27 && b.sit : R.y < 26 + 40 * (b.stays ?? b.h) && Math.hypot(b.x - R.x, b.y - R.y) > 36)) { if (b.sit) { pottering(b, dt, clock, S.started ? [R.x, R.y] : null); continue; } }
    else if (R.y < 640) { const a = R.t * (1.25 + 0.3 * b.h) + b.ph * 6.28; to = [(R.x > 50 ? 20 : 80) + Math.cos(a) * (9 + 8 * b.h), R.y + 40 + Math.sin(a) * (22 + 14 * b.h), 13 + 5 * b.h]; }
    else if (over) { const a = R.t * (1.9 + 0.4 * b.h) + b.ph * 6.28; to = [84 + Math.cos(a) * (8 + 5 * b.h), R.y + 62 + Math.sin(a) * (16 + 10 * b.h), 8 + 12 * b.h]; if (b.far) { b.far = false; b.x = 112; b.y = to[1]; b.z = to[2]; b.sit = false; b.up = 1; } }
    else if (R.y > fin - 210) { perch = [[60, 66, 72, 63, 70, 57, 75][b.i], fin - [31, 24, 29, 15, 12, 20, 18][b.i]]; eye = [R.x, R.y]; if (b.far) { b.far = false; alight(b, ...perch); b.landed = 0; } }
    else { if (b.far || b.x < -30 || b.x > 130 || b.y < R.y - 110) { b.far = true; continue; } to = [b.x + (b.h > 0.5 ? 120 : -120), b.y - 60, 30]; }
    let land = null;
    if (perch) {
      land = Math.hypot(perch[0] - b.x, perch[1] - b.y);
      if (b.sit ? land < 4 : land < 1.6) { if (!b.sit) alight(b, ...perch); pottering(b, dt, clock, eye, inIt); if (eye && b.does === 'walk') b.does = 'stand'; continue; }
      to = [...perch, Math.min(12, land * 0.5)]; v = clamp(land * 4.5, 42, 125);
    }
    if (!to || gone <= 0) continue;
    if (b.sit) { takeOff(b); if (R.t - (R.flew || -9) > 0.5) { R.flew = R.t; snd(() => { play('wing2', { gain: 0.6, rate: 1.7 }); play('wing1', { delay: 0.09, gain: 0.5, rate: 2 }); }); } }
    flying(b, gone, R.birds, { to, v, her: perch ? null : [R.x, R.y - (R.up || 0)], quick: perch ? 9 : 3.4, land, along: perch || S.down > 0 || !(R.y < 640 || over) ? 0 : S.speed * 0.9 });
  }
}

function hear(S, R) {
  const E = S.world.ev; if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) {
    const [, k, a, q] = E[R.seen];
    if (k === 'h') { const hit = clamp((E[R.seen][4] - 14) / 46, 0.25, 1), n = Math.round(18 + 26 * hit);
      for (let j = 0; j < n; j++) { const h = hash(j * 3.7 + R.n), h2 = hash(j * 9.1 + R.n); puff(R, a + (j % 2 ? 1 : -1) * (0.6 + 2.2 * h), q - 1.5 + 3 * h2, 0.9 + 2 * h * hit, 0.4 + 0.45 * h2, (j % 2 ? 1 : -1) * (4 + 20 * h) * (0.5 + 0.5 * hit), S.speed * 0.3 * h2, 0.95, 0, -1); }
      snd(() => { play('snowfall', { gain: 0.26 + 0.4 * hit, rate: 0.78 }); play('land', { gain: 0.2 + 0.4 * hit, rate: 0.82 }); }); }
    else if (k === 'c') snd(() => { play('poletick', { gain: 0.5, rate: 0.55, lp: 2200 }); play('shake', { gain: 0.3, rate: 0.7, lp: 900 }); });
    else if (k === 'b') snd(() => play('mist', { gain: 0.8, rate: a === 3 ? 0.6 : 0.8 }));
    else if (k === 'B') { R.jolt = R.t; snd(() => { play('treehit', { gain: 1, rate: 0.42, lp: 900 }); play('snap', { gain: 0.9, rate: 0.5 }); play('treehit', { gain: 0.9, rate: 0.26, lp: 360, delay: 0.09 }); play('plunge2', { gain: 0.7, rate: 0.55, delay: 0.05 }); }); }
    else if (k === 'o') { const c = Y.cracks[a]; if (a) { const big = a === 3 ? 1 : 0.6; if (a === 3) for (let j = 0; j < 56; j++) {
        const h = hash(j * 3.3), h2 = hash(j * 5.9), h3 = hash(j * 8.7), [m] = rib(3, c.y + c.w - 4), d = (h - 0.5) * 2, x = clamp(m + Math.sign(d) * (2 + 30 * Math.abs(d) ** 1.7), 22, 98), e = lips(c, x), far = Math.abs(x - m) / 32; if (e) puff(R, x, e[1] - 1.5 + 2 * h2, 1.4 + 3.6 * h2 * (1 - 0.5 * far), 0.6 + 0.7 * h3, d * 20, 7 + 24 * h3, 0.75 - 0.45 * far, 0.3 * far + 0.12 * h3); }
      if (q > 0.25) for (let j = 0; j < 22; j++) { const h = hash(j * 4.7), h2 = hash(j * 8.3); spark(R, R.x + (h - 0.5) * 8, R.y - 2, (h - 0.5) * 46, 26 + 34 * h2, 0.5 + 0.4 * h); }
      snd(() => { play('treehit', { gain: 0.9 * big, rate: 0.34, lp: 420, delay: 0.1 }); play('treehit', { gain: 0.7 * big, rate: 0.27, lp: 320, delay: 0.5 }); play('mist', { gain: 0.8 * big, rate: 0.5, delay: 0.3 }); if (q > 0.25) play('swish', { gain: 0.8, rate: 1.4 }); if (a === 3) for (const [n, r] of [0.75, 0.945, 1.125, 1.5].entries()) play('medal', { delay: 0.3 + n * 0.13, gain: 0.42, rate: r, lp: 5600 }); }); } }
    else if (k === 'g') snd(() => { play('swish', { gain: 0.6 + 0.4 * a, rate: 0.8 }); play('mist', { gain: a, rate: 1.1 }); });
    else if (k === 'f') { const x = E[R.seen][3], y = E[R.seen][4]; for (let j = 0; j < 20; j++) { const h = hash(j * 3.7), h2 = hash(j * 9.1); puff(R, x + (h - 0.5) * 9, y + 1 + 3 * h2, 1.8 + 3 * h2, 0.6 + 0.5 * h, (h - 0.5) * 26, 4 + 10 * h2, 0.95); } snd(() => { play('silk', { gain: 1, rate: 0.62, lp: 1300 }); play('plunge2', { gain: 0.6, rate: 0.8 }); }); }
    else if (k === 'u') {
      const f = S.fall || {};
      if (q === 2) { for (let j = 0; j < 14; j++) { const h = hash(j * 3.7), h2 = hash(j * 9.1); puff(R, R.x + (h - 0.5) * 6, R.y, 1.4 + 2.2 * h2, 0.7, (h - 0.5) * 22, -8 * h2, 0.9); } snd(() => { play('splash1', { gain: 0.9, rate: 0.8 }); play('carvewater', { gain: 0.9, rate: 0.8, delay: 0.12 }); play('carvewater', { gain: 0.8, rate: 0.95, delay: 1.1 }); }); }
      if (q === 3 && a !== 3) snd(() => { play('plop1', { gain: 1.1, rate: 0.6, lp: 900 }); play('carvewater', { gain: 0.5, rate: 0.6, lp: 700, delay: 0.1 }); });
      if (q === 4) { for (let j = 0; j < 30; j++) { const h = hash(j * 3.7), h2 = hash(j * 9.1); puff(R, f.ex + (h - 0.5) * 7, f.ey, 1.8 + 3.4 * h2, 0.6 + 0.6 * h, (h - 0.5) * 44, 20 + 34 * h2, 0.95); } snd(() => { play('plunge2', { gain: 0.9, rate: 1.1 }); play('swish', { gain: 0.9, rate: 0.9 }); }); }
    }
    else if (k === 't') {
      const [x] = Y.towers[a], peal = E[R.seen][4]; R.lit[a] = R.t; if (lights(S.world) === BELLS.all && !R.last) R.last = R.t;
      chime(peal, 0.6 + 0.4 * q, x / 50 - 1);
    }
    else if (k === 'j') { for (let j = 0; j < 22; j++) { const h = hash(j * 3.7), h2 = hash(j * 9.1); puff(R, q + (h - 0.5) * 9, Y.exits[a][1] - LEAP.lip + 1, 1.4 + 2.6 * h2, 0.5 + 0.5 * h, (h - 0.5) * 30, 26 + 34 * h2, 0.95); } R.leapt[a] = R.t; if (lights(S.world) === BELLS.all && !R.last) R.last = R.t; snd(() => { play('swish', { gain: 0.8, rate: 1.05 }); bell(STEP(-1), { vel: 0.55 }); }); }
    else if (k === 'r' && q > 0.3) { const c = Y.cracks[a]; for (let j = 0; j < 18; j++) { const h = hash(j * 4.3 + a), h2 = hash(j * 6.1 + a); puff(R, c.tip - c.sd * (1 + 5 * h), c.y + (h2 - 0.5) * 12, 1.4 + 2.4 * h2, 0.6 + 0.5 * h, -c.sd * 10 * h, 10 + 12 * h2, 0.9); } snd(() => { play('swish', { gain: 0.8, rate: 1.2 }); play('shake', { gain: 0.35, rate: 1.1, lp: 2400 }); }); }
    else if (k === 'w') { const skim = q; for (let j = 0; j < 4; j++) R.rings.push([R.x + (hash(j + R.n) - 0.5) * 3, R.y + j * 9, R.t + j * 0.09, a]); snd(() => { play('splash1', { gain: skim ? 0.55 : 0.9, rate: skim ? 1.35 : 0.9 }); play('carvewater', { gain: 0.7, rate: skim ? 1.25 : 0.8, delay: 0.04 }); }); }
  }
  sing(S, R);
  if (R.dt > 0) { R.ax = lerp(R.ax || 0, clamp((S.vx - (R.vx ?? S.vx)) / R.dt, -160, 160), Math.min(1, R.dt * 14)); R.vx = S.vx; }
  if (R.dt > 0) for (const [n, [x, y, k]] of Y.towers.entries()) {
    const had = R.sun[n] || 0; if (y < R.y - 60 || y > R.y + 90) continue; const on = S.world.lit.includes(n), ahead = y - R.y, v = Math.max(20, S.speed), t = Math.max(0, ahead) / v, d = Math.abs(R.x + S.vx * t + 0.35 * R.ax * t * t - x) - 5.7 * k;
    const can = ahead > 0 && !(S.down > 0) && !(S.air > 0), sure = can && d > 0 ? ss((0.42 - t) / 0.14) * ss((RING - 0.3 - d) / 1) : 0, to = on ? 1 : can ? Math.max(0.26 * ss((78 - ahead) / 60) * (1 - ss((d - RING) / 9)), 0.92 * sure) : 0;
    const now = R.sun[n] = to > had ? Math.min(to, had + R.dt * (on || sure > 0.3 ? 3.4 : 0.7)) : Math.max(to, had - R.dt * 0.8);
    if (had < 0.5 && now >= 0.5) { R.glow[n] = R.t; frost(R, x, y, k); }
  }
  if (R.dt > 0) for (const [i, [x, y]] of Y.exits.entries()) { const had = R.lip[i] || 0, ahead = y - LEAP.lip - R.y, to = R.leapt[i] != null ? 1 : ahead > 0 && ahead < 60 && Math.abs(R.x - x) < LEAP.half + 4 ? 0.6 * ss((60 - ahead) / 45) : 0; R.lip[i] = had + clamp(to - had, -0.9 * R.dt, 3 * R.dt); }
  if (S.started && !(S.down > 0) && R.y > 0) R.line[Math.floor(R.y / 16)] = r1(R.x);
  if ((S.ended || R.y > Y.fin) && !R.kept) { R.kept = true; if (R.line.filter(v => v != null).length > Y.fin / 16 * 0.8) { LAST = [...R.line].map(v => v ?? null); try { localStorage.setItem(LINE_KEY, JSON.stringify(LAST)); } catch {  } } }
}

export const ownWind = true;
export function scuffs(g, S, sx, sy, u, top, bottom) {
  const L = []; let run = null; for (const q of S.scrapes) { const p = run && run[run.length - 1]; if (q.y < top - 6 || q.y > bottom + 6) { run = null; continue; } if (!p || Math.hypot(q.x - p.x, q.y - p.y) > 2.2) L.push(run = []); run.push(q); }
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.beginPath(); for (const P of L) P.forEach((q, i) => (i ? g.lineTo(sx(q.x), sy(q.y)) : g.moveTo(sx(q.x), sy(q.y)))); for (const w of [2.9, 2.1, 1.3]) { g.globalAlpha = 0.055; g.lineWidth = w * u; g.stroke(); }
  for (let n = 0; n < 11; n++) {
    const d = (n / 5 - 1) * 1.25 + 0.16 * (hash(n * 3.1) - 0.5), deep = hash(n * 7.7); g.globalAlpha = 0.2 + 0.4 * deep; g.lineWidth = (0.07 + 0.13 * deep * deep) * u; g.beginPath();
    for (const P of L) { let up = true; for (const q of P) { const on = Math.sin(q.y * (0.23 + 0.31 * hash(n * 1.9)) + n * 2.3) * 0.5 + 0.5 < 0.25 + 0.9 * q.k; if (!on) { up = true; continue; } const x = sx(q.x + d + 0.09 * Math.sin(q.y * 0.7 + n * 1.7)); if (up) g.moveTo(x, sy(q.y)); else g.lineTo(x, sy(q.y)); up = false; } } g.stroke();
  }
  g.restore(); return true;
}
export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), A = art(); R.x = o.x; R.y = o.y; const on = R.heard !== R.n; if (on) { R.heard = R.n; hear(S, R); } else R.dt = 0;
  if (on) warm(); if ((on || !S.started)) birdsStep(S, R, on ? R.dt : 0);
  const T = lastLine();
  if (T) keep(() => { g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = 'rgba(74,108,196,.2)'; g.lineWidth = 0.42 * u; for (const d of [-0.62, 0.62]) { g.beginPath(); let up = true; for (let i = Math.max(1, Math.floor(top / 16)); i <= Math.min(T.length - 1, Math.ceil(bottom / 16)); i++) { if (T[i] == null) { up = true; continue; } if (up) g.moveTo(sx(T[i] + d), sy(i * 16)); else g.lineTo(sx(T[i] + d), sy(i * 16)); up = false; } g.stroke(); } g.restore(); }, null, []);
  for (const c of Y.cracks) if (c.y + c.w + 30 > top && c.y - c.w - 30 < bottom) asPainted(g, PICS, A, () => { pit(g, c, sx, sy, 2.4); pit(g, c, sx, sy); }, sx, sy, u, 'evenodd');
  shots(g, S, R, sx, sy, u, top, bottom);
  for (const i of [1, 2]) { const c = Y.cracks[i]; if (c.y + c.w + 40 > top && c.y - c.w - 40 < bottom && A.s['b' + i]) plates(g, S, R, i, sx, sy, u); }
  fin(g, S, R, sx, sy, u, top, bottom); gulf(g, S, R, sx, sy, u, top, bottom); lamp(g, S, R, sx, sy, u);
  keep(() => { for (const w of wandsOf()) if (w.y > top - 4 && w.y < bottom + 4) { g.save(); g.translate(sx(w.x), sy(w.y)); wandShade(g, u, w); g.restore(); } if (R.birds) for (const b of R.birds) if (!b.far && b.y > top - 30 && b.y < bottom + 10 && !inside(Y.cracks[3], b.x + SUN[0] * b.z, b.y + SUN[1] * b.z)) {
        g.save(); g.translate(sx(b.x + SUN[0] * b.z), sy(b.y + SUN[1] * b.z)); drawChough(g, A.s, u, b, true); g.restore(); } }, null, []);
  { const up = S.down > 0 ? 0 : carried(S); if (on && R.dt > 0 && up > 0.3 && !(R.lofted > 0.3)) for (let j = 0; j < 24; j++) { const h = hash(j * 3.1 + R.n), h2 = hash(j * 7.7 + R.n); puff(R, R.x + (h - 0.5) * 5, R.y - 2.5 + 2 * h2, 0.6 + 1.3 * h2, 0.35 + 0.4 * h, (h - 0.5) * 24, S.speed * (0.15 + 0.4 * h2), 0.85 - 0.5 * eveOf(S), 0, -1); } if (on) R.lofted = up; }
  dents(g, S, sx, sy, u, top, bottom); if (R.dust.length) dust(g, R, sx, sy, u, -1);
  pools(g, S, R, sx, sy, u, top, bottom); glitter(g, R, sx, sy, u, top, bottom);
  evening(g, S, R, sx, sy, u, top, bottom); thread(g, S, o, R, sx, sy, u, top, bottom);
}

const SKY = [[0, 255, 255, 255], [0.3, 255, 226, 190], [0.6, 226, 172, 206], [1, 98, 120, 200]];
const hue = (e, k = 1) => { let i = 1; while (i < SKY.length - 1 && SKY[i][0] < e) i++; const a = SKY[i - 1], b = SKY[i], q = clamp((e - a[0]) / (b[0] - a[0]), 0, 1); return [1, 2, 3].map(j => Math.round(255 - k * (255 - lerp(a[j], b[j], q)))); }, sky = (e, k) => `rgb(${hue(e, k).join()})`;
export const flagLight = S => { const e = Math.round(eveOf(S) * 5) / 5; return e ? sky(e, 0.28) : null; };
export const light = S => { const e = Math.round(eveOf(S) * 5) / 5; return e ? sky(e, 0.7) : null; };
function standing(g, R, i, sx, sy, top, bottom) {
  const c = Y.cracks[i]; if (i === 1 || i === 2) { for (const q of R.cells[i] || []) if (q.at == null) pathOf(g, q.k, sx, sy); return; }
  const a = Math.max(top - 4, c.y - c.w - 14), z = Math.min(bottom + 4, c.y + c.w + 14), F = i === 3 && R.fin ? (R.fin.find(r => r.at == null) || { y: 1e9 }).y : -1e9, L = [];
  for (let y = i === 3 && F > c.y - c.w ? Math.max(a, F) : a; y <= z; y += 3) L.push([y, ...(i === 3 ? rib(3, y) : [bridgeX(c, y), c.half])]);
  if (L.length < 2) return; L.forEach(([y, m, h], n) => (n ? g.lineTo(sx(m + h), sy(y)) : g.moveTo(sx(m + h), sy(y)))); for (const [y, m, h] of L.reverse()) g.lineTo(sx(m - h - (i === 3 ? 1.7 * ss((y - c.y - c.w + 40) / 30) : 0)), sy(y));
  if (i === 3 && F > a && F < 1e9) for (const [x, y] of brokenAt(R)) g.lineTo(sx(x), sy(y)); g.closePath();
}
function pit(g, c, sx, sy, m = 0) {
  if (!c.long) { const E = []; for (let x = -14; x <= 114; x += 2) { const e = lips(c, x); if (e) E.push([x, e]); } E.forEach(([x, e], i) => (i ? g.lineTo(sx(x), sy(e[0] - m)) : g.moveTo(sx(x), sy(e[0] - m)))); for (const [x, e] of E.reverse()) g.lineTo(sx(x), sy(e[1] + m)); g.closePath(); return; }
  const T = [...Y.left.corner].reverse().concat(Y.left.x.map((x, i) => [x, Y.left.y0 + 2 * i])), E = []; for (let x = Y.rim.x0; x <= 114; x++) { const e = edges(c, x); if (e) E.push([x, e]); } E.forEach(([x, e], i) => (i ? g.lineTo(sx(x), sy(e[0] - m)) : g.moveTo(sx(x), sy(e[0] - m)))); for (const [x, e] of E.reverse()) g.lineTo(sx(x), sy(e[1] + m)); for (const [x, y] of T.reverse()) g.lineTo(sx(x - m), sy(y)); g.closePath();
}
const pool = (g, x, y, rx, ry, a, stops) => { if (a < 0.01) return; g.save(); g.translate(x, y); g.scale(rx, ry); const G = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (const [k, col] of stops) G.addColorStop(k, col); g.globalAlpha = a; g.fillStyle = G; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
const SOFT = [[0, 'rgba(255,214,132,1)'], [0.5, 'rgba(255,230,180,.6)'], [1, 'rgba(255,255,255,0)']], WARM = [[0, 'rgba(255,158,52,.95)'], [0.4, 'rgba(250,136,40,.6)'], [1, 'rgba(230,104,24,0)']], LAMP = [[0, 'rgba(250,206,146,.95)'], [0.35, 'rgba(226,176,122,.6)'], [1, 'rgba(180,130,96,0)']];
function evening(g, S, R, sx, sy, u, top, bottom) {
  const e = R.eve, W = S.world; if (e < 0.004 && ![...Object.values(R.sun), ...Object.values(R.lip)].some(v => v > 0.02)) return;
  const C = Y.cracks.filter(c => c.y + c.w + 30 > top && c.y - c.w - 30 < bottom), all = () => { g.beginPath(); g.rect(sx(-60), sy(top) - 9, 220 * u, (bottom - top) * u + 18); };
  keep(() => {
    g.save(); g.globalCompositeOperation = 'multiply'; all(); for (const c of C) pit(g, c, sx, sy); g.fillStyle = sky(e); g.fill('evenodd');
    if (C.length) { g.beginPath(); for (const c of C) pit(g, c, sx, sy); g.fillStyle = sky(e, 0.3); g.fill(); }
    if (C.length) { const a = hue(e), b = hue(e, 0.3); g.fillStyle = `rgb(${a.map((v, j) => Math.round(255 * v / b[j])).join()})`; for (const c of C) { g.save(); g.beginPath(); pit(g, c, sx, sy); g.clip(); g.beginPath(); standing(g, R, Y.cracks.indexOf(c), sx, sy, top, bottom); g.fill(); g.restore(); } }
    g.globalCompositeOperation = 'lighter'; const q = e * e * (3 - 2 * e);
    const warm = (x, y, rx, ry, a) => { g.globalCompositeOperation = 'multiply'; pool(g, x, y, rx, ry, a, SOFT); g.globalCompositeOperation = 'lighter'; pool(g, x, y, rx, ry, 0.62 * a, WARM); };
    for (const [i, [x, y]] of Y.exits.entries()) if (R.lip[i] > 0.02 && y > top - 30 && y < bottom + 30) pool(g, sx(x - 3), sy(y - LEAP.lip - 2.5), 13 * u, 6 * u, R.lip[i] * (0.4 + 0.12 * q), WARM);
    g.globalCompositeOperation = 'source-over';
    for (const [n, W] of Y.water.entries()) {
      const xs = W.map(p => p[0]), ys = W.map(p => p[1]), a = Math.min(...ys), b = Math.max(...ys), l = Math.min(...xs), r = Math.max(...xs); if (a > bottom || b < top) continue; const h = b - a, w = r - l;
      g.save(); g.beginPath(); W.forEach(([x, y], i) => { const [p, o] = W[(i + 1) % W.length], X = sx((x + p) / 2), Q = sy((y + o) / 2); if (i) g.quadraticCurveTo(sx(x), sy(y), X, Q); else g.moveTo(X, Q); }); { const [x, y] = W[0], [p, o] = W[1]; g.quadraticCurveTo(sx(x), sy(y), sx((x + p) / 2), sy((y + o) / 2)); } g.closePath(); g.lineWidth = 1.7 * u; g.lineJoin = 'round'; g.globalAlpha = 0.8 * q; g.strokeStyle = 'rgb(66,64,142)'; g.stroke(); g.clip(); g.globalAlpha = 0.9 * q; const G = g.createLinearGradient(sx(l), sy(a), sx(l + 0.35 * w), sy(b)); for (const [k, c] of [[0, 'rgb(222,140,146)'], [0.16, 'rgb(186,118,158)'], [0.42, 'rgb(104,84,158)'], [0.75, 'rgb(56,62,144)'], [1, 'rgb(44,56,138)']]) G.addColorStop(k, c); g.fillStyle = G; g.fillRect(sx(l) - 1, sy(a) - 1, w * u + 2, h * u + 2);
      for (let i = 0; i < 5; i++) { const h1 = hash(n * 7.3 + i * 2.9), h2 = hash(n * 3.1 + i * 5.7), y = a + h * (0.12 + 0.6 * (i + h1) / 5), x = l + w * (0.2 + 0.6 * h2); pool(g, sx(x + 0.6 * Math.sin(R.now * 0.5 + i * 2 + n)), sy(y), w * (0.24 + 0.3 * h1) * u, (0.7 + 1.1 * h2) * u, 0.34 * q * (1 - i / 8), i % 3 === 2 ? [[0, 'rgba(40,46,124,.9)'], [1, 'rgba(40,46,124,0)']] : [[0, 'rgba(244,170,158,.9)'], [0.6, 'rgba(216,140,164,.45)'], [1, 'rgba(180,120,170,0)']]); }
      g.restore();
    }
    const through = ([x, y, k], on) => { if (y < top - 40 || y > bottom + 10) return; g.save(); g.translate(sx(x), sy(y)); g.rotate(Math.atan2(SUN[1], SUN[0])); on *= lerp(0.5, 0.28, ss((e - 0.45) / 0.45)); for (let i = 0; i < 6; i++) { const h = hash(x * 1.7 + i * 3.1), h2 = hash(y * 0.7 + i * 5.3); warm((5 + 3.1 * i + 1.6 * h) * k * u, (h2 - 0.5) * 3.4 * k * u, (3.4 + 3 * h) * k * u, (1.1 + 1.1 * h2) * k * u, on * (1 - 0.12 * i)); } g.restore(); };
    for (const [n, T] of Y.towers.entries()) { const on = W.lit.includes(n) && R.sun[n] == null ? 1 : ss(((R.sun[n] || 0) - 0.4) / 0.6); if (on > 0.02) through(T, on); } for (const [n, T] of Y.choir.entries()) { const a = choirAt(S, R, n); if (a > 0) through(T, ss(a / 0.5)); }
    if (R.last != null && R.t - R.last < 2.4) { const k = (R.t - R.last) / 2.4, a = Math.sin(Math.PI * k ** 0.6) ** 2; g.save(); all(); for (const c of C) pit(g, c, sx, sy); g.clip('evenodd'); g.globalCompositeOperation = 'lighter'; const G = g.createLinearGradient(sx(0), sy(top), sx(60), sy(bottom)); G.addColorStop(0, `rgba(255,150,74,${0.34 * a})`); G.addColorStop(0.6, `rgba(255,128,84,${0.24 * a})`); G.addColorStop(1, `rgba(240,110,100,${0.14 * a})`); g.fillStyle = G; g.fillRect(sx(-60), sy(top) - 9, 220 * u, (bottom - top) * u + 18); g.restore(); }
    const c3 = Y.cracks[3], l = ss((e - 0.4) / 0.5); if (l > 0 && !(S.down > 0)) { const v = Math.atan2(S.vx || 0, Math.max(30, S.speed || 30)), d = R.off ? 3 : 15, x = R.x + d * Math.sin(v) + (R.off ? R.off[0] : 0), y = R.y + d * Math.cos(v) + (R.off ? R.off[1] : 0); const shine = () => { g.globalCompositeOperation = 'multiply'; pool(g, sx(x), sy(y), 17 * u, 23 * u, l, [[0, 'rgba(255,240,206,1)'], [0.5, 'rgba(255,246,226,.7)'], [1, 'rgba(255,255,255,0)']]); g.globalCompositeOperation = 'lighter'; pool(g, sx(x), sy(y), 17 * u, 23 * u, 0.62 * l, LAMP); }; if (y < c3.y - c3.w - 30 || y > c3.y + c3.w + 30) shine(); else { g.save(); all(); pit(g, c3, sx, sy); g.clip('evenodd'); shine(); g.restore(); g.save(); g.beginPath(); pit(g, c3, sx, sy); g.clip(); g.beginPath(); standing(g, R, 3, sx, sy, top, bottom); g.clip(); shine(); g.restore(); } }
    g.restore();
  }, null, []);
}
function frost(R, x, y, k) { for (let j = 0; j < 26; j++) { const h = hash(j * 3.9 + x), h2 = hash(j * 7.3 + x), h3 = hash(j * 1.7 + y); R.frost.push([x + (h - 0.62) * 5.5 * k, y - (19.5 - 6 * h2) * k, R.t + 0.5 * h3 * h3, (h - 0.35) * 5, 0.8 + 0.7 * h2, 0.13 + 0.2 * h3 * h, (13 + 7 * h) * k ** 0.5]); } if (R.frost.length > 420) R.frost.splice(0, R.frost.length - 420); }
let TINK = 0;
const chime = (p, k, pan) => snd(() => { play(FROST[TINK++ % 3], { gain: 1.8 * k, rate: 0.76 + 0.025 * Math.min(7, Math.max(0, p)), pan: clamp(pan, -1, 1) * 0.6 }); bell(STEP(p), { vel: 0.34 * k, pan }); bell(STEP(p) + 2, { vel: 0.17 * k, after: 0.09, pan }); bell(STEP(p) + 4, { vel: 0.12 * k, after: 0.19, pan }); });
const FROM = Y.choir.map((_, i) => i).sort((p, q) => Y.choir[p][0] - Y.choir[q][0]), SING = [0.55, 0.17], nth = (n, i) => FROM[Math.floor((FROM.length - n) / 2) + i];
function choirAt(S, R, n) { const m = lights(S.world); if (R.stop == null) return -1; for (let i = 0; i < m; i++) if (nth(m, i) === n) return R.stop - SING[0] - SING[1] * i; return -1; }
function sing(S, R) {
  const W = S.world, n = lights(W); if (R.stop == null) return;
  for (; R.sang < n && R.stop > SING[0] + SING[1] * R.sang; R.sang++) { const [x, y, k] = Y.choir[nth(n, R.sang)]; frost(R, x, y, k); chime(W.notes[W.notes.length - n + R.sang], 0.8, x / 50 - 1); }
  if (n === BELLS.all && R.sang === n && !R.full && R.stop > SING[0] + SING[1] * n + 0.25) { R.full = R.t; snd(() => { if (bell(0, { vel: 0.5 })) [3, 5, 7, 8, 10].forEach((n, i) => bell(n, { vel: 0.4, after: 0.05 * (i + 1) })); FROST.forEach((n, i) => play(n, { gain: 1.5, rate: 0.72 + 0.09 * i, delay: 0.12 * (i + 1) })); }); }
}
const STEP = p => (p < 0 ? 0 : 5 + Math.min(p, 7));
function pools(g, S, R, sx, sy, u, top, bottom) {
  if (bottom < 3500) return; const t = R.now;
  keep(() => {
    g.save(); g.lineCap = 'round';
    for (const [n, [x, y, a, h]] of Y.pools.entries()) { if (y + h < top || y - h > bottom) continue; g.fillStyle = '#fff'; for (let i = 0; i < 16; i++) { const an = hash(i * 3.1 + n) * 6.28, r = Math.sqrt(hash(i * 7.7 + n)) * 0.72, tw = Math.sin(t * (1.8 + 2.4 * hash(i * 1.9)) + i * 2.4); if (tw < 0.55) continue; const q = (0.12 + 0.24 * (tw - 0.55) / 0.45) * u, X = sx(x + Math.cos(an) * a * r), Yy = sy(y + Math.sin(an) * h * r); g.fillRect(X - q * 2, Yy - q * 0.3, q * 4, q * 0.6); g.fillRect(X - q * 0.3, Yy - q, q * 0.6, q * 2); } }
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = Math.max(1, 0.22 * u);
    for (const [x, y, t0] of R.rings) { const e = (R.t - t0) / 1.3; if (e <= 0 || e >= 1) continue; g.globalAlpha = 0.7 * (1 - e); g.beginPath(); g.ellipse(sx(x), sy(y), (1.5 + 9 * e) * u, (1 + 6 * e) * u, 0, 0, 6.283); g.stroke(); }
    if (S.world.pool >= 0 && !(S.air > 0)) { g.fillStyle = '#fff'; const big = S.speed > SKIM ? 1 : 0.55; for (let i = 0; i < 46; i++) { const h = hash(i * 3.3 + R.n * 0.37), q = hash(i * 7.9 + R.n * 0.53), sd = i % 2 ? 1 : -1; g.globalAlpha = 0.95 * (1 - q); g.beginPath(); g.arc(sx(R.x + sd * (1 + 11 * q * big) * (0.5 + h)), sy(R.y + 1.5 - 9 * big * Math.sin(Math.PI * q) * (0.4 + h) - 4 * q), (0.5 - 0.26 * q) * u, 0, 6.283); g.fill(); } }
    g.globalAlpha = 1; g.restore();
  }, null, []);
}
const LIT = new Map();
resting(() => { LIT.clear(); PUFFS.clear(); PUFF = null; OVER = null; VEIL = null; HALF = null; });
function sunOf(i) {
  let m = LIT.get(i); if (m !== undefined) return m; m = null; const A = art();
  try { const c = Object.assign(document.createElement('canvas'), { width: 50, height: 48 }), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(A.g[i], 0, 0, 50, 48); const d = x.getImageData(0, 0, 50, 48).data; m = new Uint8Array(2400); for (let k = 0; k < 2400; k++) m[k] = d[k * 4 + 1] > 190 ? 1 : 0; } catch { m = null; }
  LIT.set(i, m); return m;
}
function glitter(g, R, sx, sy, u, top, bottom) {
  const A = art(), M = A.M, t = R.now, cw = (M.x1 - M.x0) / 50;
  keep(() => {
    g.save(); g.fillStyle = '#fff'; g.globalAlpha = 0.95;
    for (let i = Math.max(0, Math.floor((top - M.y0) / M.strip)); i < M.n; i++) {
      const y0 = M.y0 + i * M.strip; if (y0 > bottom) break; const m = A.g[i] && sunOf(i); if (!m) continue;
      for (let k = 0; k < 90; k++) { const tw = Math.sin(t * (1.6 + 2.6 * hash(k * 1.9 + i)) + k * 2.4 + i); if (tw < 0.82) continue; const cx = Math.floor(hash(k * 7.3 + i * 13.1) * 50), cy = Math.floor(hash(k * 4.1 + i * 5.7) * 48); if (!m[cy * 50 + cx]) continue; const x = sx(M.x0 + (cx + 0.5) * cw), y = sy(y0 + (cy + 0.5) * 2), r = (0.09 + 0.2 * (tw - 0.82) / 0.18) * u; g.beginPath(); g.arc(x, y, r * 0.75, 0, 7); g.fill(); }
    }
    g.restore();
  }, null, []);
}
export function things(S, o, u, sx, sy, top, bottom) {
  const R = runOf(S, o), A = art(), out = [];
  const lit = new Set(S.world.lit), tower = ([x, y, k, v], at, on, full) => {
    const s = A.s['t' + v]; if (!s || y + (s.y + s.h + 1) * k < top || y > bottom + 44) return;
    out.push({ y, real: g => { g.translate(sx(x), sy(y)); upright(g, x, y, sx, sy); if (v === 2) banked(g, u, s, k, R.eve); shaded(g, u, s, k, R.eve); if (on > 0) sunned(g, u, s, A.s['u' + v], k, on, R.eve); foot(g, u, x, s, k, R.eve, on, y > 3900 && x < 24 ? 0.12 : 1); glint(g, u, s, k, at, 1, x); if (full != null) glint(g, u, s, k, full, 0.7 + 0.5 * hash(x * 2.3), x + 3); } });
  };
  for (const [n, T] of Y.towers.entries()) tower(T, R.glow[n] == null ? 9 : R.t - R.glow[n], lit.has(n) && R.sun[n] == null ? 1 : R.sun[n] || 0);
  for (const [n, T] of Y.choir.entries()) { const e = choirAt(S, R, n), f = R.full ? R.t - R.full - 0.075 * FROM.indexOf(n) : null; tower(T, e, e > 0 ? Math.min(1, e / 0.45) - (f > 0.5 ? 0.3 * ss((f - 0.5) / 2.2) : 0) : 0, f); }
  for (const w of wandsOf()) if (w.y > top - 2 && w.y < bottom + 12) {
    if (R.bent[w.x] == null && !(S.air > 0) && Math.abs(R.y - w.y) < 3 && Math.abs(R.x - w.x) < 2.6 && S.speed > 5) { R.bent[w.x] = R.t; snd(() => play('poletick', { gain: 0.7, rate: 1.3 })); }
    const e = R.bent[w.x] == null ? 9 : R.t - R.bent[w.x], bend = e < 2 ? Math.exp(-e * 2.2) * Math.abs(Math.cos(e * 9)) : 0;
    out.push({ y: w.y, real: g => keep(() => { g.translate(sx(w.x), sy(w.y)); upright(g, w.x, w.y, sx, sy); wand(g, u, w, R.now, bend); }, null, []) });
  }
  if (R.birds) for (const b of R.birds) if (b.sit && !b.far && b.y > top - 4 && b.y < bottom + 6) out.push({ y: b.y, real: g => keep(() => { g.translate(sx(b.x), sy(b.y)); drawChough(g, A.s, u, b, false, light(S)); }, null, []) });
  return out;
}
const TINT = new WeakMap(), FIFTHS = 5;
function tinted(s, n) {
  let q = TINT.get(s); if (!q) TINT.set(s, q = []); if (q[n]) return q[n];
  const c = q[n] = Object.assign(document.createElement('canvas'), { width: s.im.width, height: s.im.height }), g = c.getContext('2d');
  keep(() => { for (let i = 0; i < 4; i++) g.drawImage(s.im, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = sky(n / FIFTHS, 0.85); g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(s.im, 0, 0); }, null, []); return c;
}
function shaded(g, u, s, k, eve) {
  const put = im => g.drawImage(im, s.x * k * u, s.y * k * u, s.w * k * u, s.h * k * u); if (eve < 0.004) return put(s.im);
  const e = Math.min(1, eve) * FIFTHS, n = Math.min(FIFTHS - 1, Math.floor(e));
  keep(() => { g.save(); const a = g.globalAlpha; put(n ? tinted(s, n) : s.im); g.globalAlpha = a * (e - n); put(tinted(s, n + 1)); g.restore(); }, null, []);
}
const LATE = new WeakMap();
function sunAt(q, n) {
  let L = LATE.get(q); if (!L) LATE.set(q, L = []); if (L[n]) return L[n];
  const e = n / FIFTHS, c = L[n] = Object.assign(document.createElement('canvas'), { width: q.im.width, height: q.im.height }), g = c.getContext('2d');
  keep(() => {
    g.drawImage(q.im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.45 * ss((e - 0.3) / 0.7); g.fillStyle = '#ff9458'; g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1;
    const l = ss((e - 0.45) / 0.55); if (l > 0) { g.globalCompositeOperation = 'destination-in'; const G = g.createLinearGradient(0, 0, 0, c.height); G.addColorStop(0, '#000'); G.addColorStop(1 - 0.5 * l, '#000'); G.addColorStop(1 - 0.12 * l, `rgba(0,0,0,${1 - 0.6 * l})`); G.addColorStop(1, `rgba(0,0,0,${1 - 0.75 * l})`); g.fillStyle = G; g.fillRect(0, 0, c.width, c.height); }
  }, null, []); return c;
}
let HALF = null;
function sunned(g, u, s, q, k, to, eve) {
  if (!q) return; const x = q.x * k * u, y = q.y * k * u, w = q.w * k * u, h = q.h * k * u, e = clamp(eve, 0, 1) * FIFTHS, n = Math.min(FIFTHS - 1, Math.floor(e));
  const put = (g, x, y, w, h) => { const a = g.globalAlpha; g.globalAlpha = a * (1 - (e - n)); g.drawImage(sunAt(q, n), x, y, w, h); g.globalAlpha = a * (e - n); g.drawImage(sunAt(q, n + 1), x, y, w, h); g.globalAlpha = a; };
  keep(() => {
    if (to >= 1) return put(g, x, y, w, h);
    const W = q.im.width, H = q.im.height, c = HALF || (HALF = document.createElement('canvas')), m = c.getContext('2d'); if (c.width < W || c.height < H) { c.width = Math.max(c.width, W); c.height = Math.max(c.height, H); }
    m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, c.width, c.height); put(m, 0, 0, W, H);
    const at = lerp(-0.34, 1.02, to), G = m.createLinearGradient(0.1 * H, at * H, 0, (at + 0.36) * H); G.addColorStop(0, '#000'); G.addColorStop(0.35, 'rgba(0,0,0,.78)'); G.addColorStop(0.7, 'rgba(0,0,0,.24)'); G.addColorStop(1, 'rgba(0,0,0,0)');
    m.globalCompositeOperation = 'destination-in'; m.fillStyle = G; m.fillRect(0, 0, c.width, c.height); g.drawImage(c, 0, 0, W, H, x, y, w, h);
  }, null, []);
}
function glint(g, u, s, k, e, a, x) {
  if (e < 0 || e > 0.8) return; const q = Math.sin(Math.PI * (e / 0.8) ** 0.8) ** 2, X = (s.x + s.w * (0.34 + 0.06 * hash(x))) * k * u, Q = (s.y + s.h * (0.13 + 0.05 * hash(x * 1.7))) * k * u, r = (2.2 + 1.9 * k) * (0.6 + 0.4 * q) * a * u; if (q < 0.03) return;
  keep(() => {
    g.save(); g.translate(X, Q); g.globalAlpha = 0.92 * q; const G = g.createRadialGradient(0, 0, 0, 0, 0, r); G.addColorStop(0, 'rgba(255,246,218,1)'); G.addColorStop(0.14, 'rgba(255,224,160,.8)'); G.addColorStop(0.42, 'rgba(255,192,112,.26)'); G.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
    g.globalAlpha = 0.4 * q; g.fillStyle = '#ffe6bd'; g.beginPath(); for (let i = 0; i < 8; i++) { const v = i * Math.PI / 4, d = i % 2 ? 0.035 * r : (i % 4 ? 0.36 : 0.6) * r; g[i ? 'lineTo' : 'moveTo'](d * Math.sin(v), -d * Math.cos(v)); } g.closePath(); g.fill(); g.restore();
  }, null, []);
}
const FEET = new WeakMap(), STEPS = 22;
function footOf(s) {
  let F = FEET.get(s); if (F) return F; F = [];
  try { const c = Object.assign(document.createElement('canvas'), { width: STEPS * 2, height: 120 }), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(s.im, 0, 0, c.width, c.height); const D = g.getImageData(0, 0, c.width, c.height).data; for (let i = 0; i < c.width; i++) { let y = c.height - 1; while (y > 0 && D[(y * c.width + i) * 4 + 3] < 120) y--; if (y > 40) F.push([s.x + s.w * (i + 0.5) / c.width, s.y + s.h * (y + 1) / c.height]); } } catch {  }
  F = F.map((p, i) => { let a = 0, m = 0; for (let j = -4; j <= 4; j++) if (F[i + j]) { a += F[i + j][1]; m++; } return [p[0], a / m]; }); FEET.set(s, F); return F;
}
function banked(g, u, s, k, eve) {
  const F = footOf(s); if (!F.length) return; const H = hue(eve), c = [246, 247, 253].map((v, j) => Math.round(v * H[j] / 255)).join(); keep(() => pool(g, (F[0][0] - 0.3) * k * u, (F[0][1] - 2.9) * k * u, 3 * k * u, 2.7 * k * u, 1, [[0, `rgb(${c})`], [0.62, `rgba(${c},.97)`], [1, `rgba(${c},0)`]]), null, []);
}
function foot(g, u, x, s, k, eve = 0, on = 0, lit = 1) {
  const F = footOf(s); if (F.length < 4) return; const H = hue(eve).map(v => v / 255), n = F.length, z = k ** 0.6, wee = clamp((0.8 - k) / 0.2, 0, 1), col = (l, a = 1) => `rgba(${[lerp(132, 250, l), lerp(156, 250, l), lerp(222, 255, l)].map((v, j) => Math.round(v * lerp(H[j], [1, 0.87, 0.7][j], 0.14 * on * l * (1 - 0.8 * eve)))).join()},${a})`;
  const P = F.map(([a, b], i) => { const q = i / (n - 1); return [a * k, (b - (0.9 + 2.3 * (1 - q) ** 1.6 + 0.35 * Math.sin(q * 4.1 + x)) * z / k) * k]; }), l = P[0][0], w = P[n - 1][0] - l, b0 = P[0][1], b1 = P[n - 1][1], lo = i => F[Math.round(i * (n - 1))][1] * k;
  keep(() => {
    g.save(); g.lineJoin = g.lineCap = 'round'; const a = g.globalAlpha, shade = [42, 74, 150].map((v, j) => Math.round(v * lerp(1, H[j], 0.6))).join();
    for (const [v, q] of [[2.6, 0.06], [1.5, 0.09], [0.6, 0.16]]) { g.strokeStyle = `rgba(${shade},${q})`; g.lineWidth = v * z * u; g.beginPath(); P.forEach(([a, b], i) => i && i < n - 1 && g[i > 1 ? 'lineTo' : 'moveTo'](a * u, (b - 0.1 * v) * u)); g.stroke(); }
    if (wee) { g.save(); g.translate((l + w + 0.4 * z) * u, (lo(1) + 0.5 * z) * u); g.rotate(0.5); pool(g, 0, 0, 2.8 * z * u, 1.2 * z * u, 0.8 * wee * a, [[0, col(0.12)], [0.5, col(0.12, 0.85)], [1, col(0.12, 0)]]); g.restore(); }
    g.beginPath(); g.moveTo((l - 9 * z) * u, (lo(0) + 0.8 * z) * u); g.quadraticCurveTo((l - 2 * z) * u, (b0 + 1.3 * z) * u, l * u, b0 * u); for (const [a, b] of P) g.lineTo(a * u, b * u); g.quadraticCurveTo((l + w + 1.6 * z) * u, (b1 + 0.8 * z) * u, (l + w + 8 * z) * u, (lo(1) + 0.6 * z) * u); g.lineTo((l + w + 8 * z) * u, (lo(0.5) + 12 * z) * u); g.lineTo((l - 9 * z) * u, (lo(0.5) + 12 * z) * u); g.closePath(); g.clip();
    for (let i = 5; i >= 0; i--) { const q = i / 5, v = lit * lerp(0.98 - 0.12 * wee, 0.3, q ** 1.2); pool(g, (l + q * w - 0.8 * z * (1 - q)) * u, (lo(q) + (0.3 * wee - 0.5) * z) * u, (0.2 * w + 2.2 * z) * u, (2.7 - 0.9 * wee + 0.5 * Math.sin(i * 2.3 + x) - 0.6 * q) * z * u, a, [[0, col(v)], [0.5, col(v, 0.96)], [0.75, col(v, 0.5)], [1, col(v, 0)]]); }
    g.restore();
  }, null, []);
}
let OVER = null;
function overhead(g, R, X, Q, r) {
  const m = g.getTransform(), k = m.a || 1, n = Math.ceil(2 * r * k); if (!OVER) OVER = [0, 1].map(() => document.createElement('canvas')); const [A, B] = OVER; for (const c of OVER) { c.width = n; c.height = n; } const a = A.getContext('2d'), b = B.getContext('2d');
  keep(() => {
    a.setTransform(k, 0, 0, k, (r - X) * k, (r - Q) * k); R.drop(true, a); for (let i = 0; i < 3; i++) b.drawImage(A, 0, 0);
    if (R.eve > 0.004) { b.globalCompositeOperation = 'multiply'; b.fillStyle = sky(R.eve, 0.3); b.fillRect(0, 0, n, n); b.fillRect(0, 0, n, n); }
    b.globalCompositeOperation = 'destination-in'; b.drawImage(A, 0, 0); const G = b.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); G.addColorStop(0, '#000'); G.addColorStop(0.5, '#000'); G.addColorStop(1, 'rgba(0,0,0,0)'); b.fillStyle = G; b.fillRect(0, 0, n, n);
    g.drawImage(B, X - r, Q - r, 2 * r, 2 * r);
  }, null, []);
}
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  const R = runOf(S, o); if (under) return;
  keep(() => {
    if (R.eve > 0.01) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = sky(R.eve, 0.3); g.fillRect(sx(-60), sy(top) - 9, 220 * u, (bottom - top) * u + 18); g.restore(); }
    { const f = S.fall; if (R.drop && S.down > 0 && f && f.what === 'crack' && f.i === 3) { const p = depths(f, S.time - f.at); if (p.in < 3) overhead(g, R, sx(p.x), sy(p.y - 3), 13 * u); } }
    blowing(g, R, sx, sy, u, top, bottom);
    if (R.dust.length) { dust(g, R, sx, sy, u); if (R.n % 60 === 0) R.dust = R.dust.filter(d => R.t - d[2] < d[4]); }
    const wind = S.world.wind && !(S.down > 0) ? windOf(S.world, S.time) * S.world.wind[1] : 0;
    if (wind > 0.02) {
      g.save(); g.lineCap = 'round'; const a = Math.atan2(S.vx, Math.max(30, S.speed)); g.translate(sx(R.x), sy(R.y)); g.rotate(-a);
      const white = `rgb(${hue(R.eve, 0.4).join()})`, clear = `rgba(${hue(R.eve, 0.4).join()},0)`;
      for (let n = 0; n < 22; n++) {
        const h = hash(n * 3.3), q = (hash(n * 7.1) + R.t * (1.9 + 0.9 * h)) % 1, sd = n % 2 ? 1 : -1, x = sd * (4 + 13 * hash(n * 5.7)) * (0.8 + 0.7 * q), y = -26 + 78 * q, l = 13 + 15 * h, k = Math.min(1, 1.7 * Math.sin(Math.PI * q) * wind), way = v => (x * (0.94 + 0.06 * (1 - (y - v) / l)) + 0.42 * Math.sin(v * 0.2 + n * 1.9)) * u;
        const G = g.createLinearGradient(0, (y - l) * u, 0, y * u); G.addColorStop(0, clear); G.addColorStop(0.7, white); G.addColorStop(1, clear); g.strokeStyle = G;
        g.beginPath(); for (let i = 0; i <= 9; i++) { const v = y - l + l * i / 9; i ? g.lineTo(way(v), v * u) : g.moveTo(way(v), v * u); } for (const [w, al] of [[2.3, 0.07], [1.5, 0.09], [0.8, 0.12], [0.3, 0.2]]) { g.globalAlpha = al * k; g.lineWidth = w * u; g.stroke(); }
        g.fillStyle = white; g.globalAlpha = 0.7 * k; for (let i = 0; i < 4; i++) { const v = y + 1.5 - l * hash(n * 2.3 + i * 4.1) * 0.9; g.beginPath(); g.arc(way(v) + (hash(n + i * 7.7) - 0.5) * 2.6 * u, v * u, (0.09 + 0.1 * hash(n * 1.7 + i)) * u, 0, 7); g.fill(); }
      }
      g.restore();
    }
    if (R.frost.length) {
      g.save(); const c = hue(R.eve, 0.45).map((v, j) => Math.round(v * [1, 0.95, 0.83][j])).join();
      for (const [x, y, t0, vx, life, r, h] of R.frost) { const e = (R.t - t0) / life; if (e < 0 || e >= 1) continue; const X = sx(x + vx * e + 0.5 * Math.sin(e * 5 + x)), Q = sy(y + h * (0.25 * e + 0.75 * e * e)), a = Math.min(1, e * 8) * (1 - e) ** 0.7; g.fillStyle = `rgb(${c})`; g.globalAlpha = 0.22 * a; g.beginPath(); g.arc(X, Q, 2.4 * r * u, 0, 7); g.fill(); g.globalAlpha = 0.95 * a; g.beginPath(); g.arc(X, Q, r * u, 0, 7); g.fill(); }
      g.restore(); if (R.n % 60 === 0) R.frost = R.frost.filter(d => R.t - d[2] < d[4]);
    }
    if (R.sparks.length) { g.save(); for (const [x, y, t0, vx, vy, life] of R.sparks) { const e = (R.t - t0) / life; if (e < 0 || e >= 1) continue; const k = 1 - Math.exp(-2.4 * e), r = 0.9 * (1 - e) * (0.6 + 0.4 * Math.sin(e * 30 + x)) * u, X = sx(x + vx * k * 0.5), Q = sy(y + vy * k * 0.5); g.globalAlpha = 1 - e ** 3; g.fillStyle = '#fffaf0'; g.beginPath(); for (let i = 0; i < 6; i++) { const v = x * 9 + e * 5 + i * 1.047, d = r * (0.3 + 0.32 * hash(x * 3.7 + i)); g[i ? 'lineTo' : 'moveTo'](X + d * Math.cos(v), Q + d * Math.sin(v)); } g.fill(); } g.restore(); if (R.n % 60 === 0) R.sparks = R.sparks.filter(d => R.t - d[2] < d[5]); }
    if (R.birds) for (const b of R.birds) if (!b.sit && !b.far && b.y - b.z > top - 8 && b.y - b.z < bottom + 8) { const [X, Q, k] = seenAt(b.x, b.y, b.z); g.save(); g.translate(sx(X), sy(Q)); drawChough(g, art().s, u * k, b, false, light(S)); g.restore(); }
  }, null, []);
}
