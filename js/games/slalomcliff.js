import { askTap, tapSettled } from './slalomtap.js';
import { PICS, GATES, LAY as G } from './slalomclifflay.js';
import { makeLand, sheet } from './slalomweight.js';
import { draws } from './slalomluck.js';
export { G as LAYOUT, PICS, GATES };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const WALL = {
  fins: { grip: [1.8, 0.45], near: [2.6, 6.6], top: [0.86, 1.05], whip: 2.8, sunk: 5, gain: 0.2, lose: 0.3, swing: 22, away: 10, push: 4 },
  crack: { steep: [1, 1.14], skin: 2.2, brush: [0.15, 0.45], hard: 36, spare: 130, clean: 14, gain: 0.16 },
  leap: { tap: { early: 0.6, late: 0.16 }, pull: 46, up: [5, 12], range: [226, 244], lean: [5, 42, 150], land: [84, 116], hand: [4.5, 55, 200] },
  flow: 0.34, fade: 0.09, miss: 0.25, brush: 0.08,
  ground: { folds: 4, sharp: 0.62, slope: 0.62, hop: [3.5, 8], thump: 55 },
};
const [LIPX, LIP] = G.lip, FAR = LIP + G.far; export { LIPX, LIP, FAR };
const along = (A, y0, y) => { const q = clamp((y - y0) / G.DR, 0, A.length - 1), a = Math.floor(q); return lerp(A[a], A[Math.min(a + 1, A.length - 1)], q - a); };
export const CRESTS = G.crests, FINS = [G.y0, G.y1], CRACK = [G.c0, LIP];
export const crestX = (k, y) => along(CRESTS[k], G.y0, y), mid = y => along(G.mid, G.c0, y), half = y => along(G.half, G.c0, y);
export function crestNear(x, y) { let b = { k: -1, d: 99 }; for (let k = 0; k < CRESTS.length; k++) { const d = x - crestX(k, y); if (Math.abs(d) < Math.abs(b.d)) b = { k, d }; } return b; }
export const TIGHT = G.half.map((h, i) => [h, G.c0 + i * G.DR]).filter(([h], i, A) => i && i < A.length - 1 && h < 12 && h <= A[i - 1][0] && h < A[i + 1][0]).map(q => q[1]);
const lean = y => (mid(y + 5) - mid(y - 5)) / 10;

const FOLDS = (x, y) => {
  if (y <= FINS[0] || y >= FINS[1]) return 0; let a = -40, b = 140; for (let k = 0; k < CRESTS.length; k++) { const c = crestX(k, y); if (c <= x) a = Math.max(a, c); else b = Math.min(b, c); }
  const w = Math.max(4, b - a), s = Math.sin(Math.PI * (x - a) / w); return -WALL.ground.folds * (s * s + 1e-9) ** WALL.ground.sharp * Math.min(1, w / 16) * ss((y - FINS[0]) / 60) * ss((FINS[1] - y) / 80);
};
const DRIFTS = (q => { const lies = sheet({ ...q, P: Float32Array.from(atob(q.high), c => WALL.ground.slope * (q.lo + q.step * c.charCodeAt(0))) }); return lies; })(G.slope);
export const high = (x, y) => (y < LIP ? FOLDS(x, y) : y > FAR - 8 ? DRIFTS(x, y) : 0);
const FOLDED = makeLand({ high, hop: WALL.ground.hop[0], thump: 0 }), SLOPE = makeLand({ high, hop: WALL.ground.hop[1], level: 0, back: 0.35, run: 0.6 });
export const off = FOLDED.off, knees = FOLDED.knees;
function weigh(S, W, dt, ev) {
  const was = W.up > 0, low = S.y > LIP, felt = []; (low ? SLOPE : FOLDED).weigh(S, W, dt, felt);
  if (!was && W.up > 0) { W.offAt = S.time; W.peakUp = 0; } W.peakUp = Math.max(W.peakUp || 0, W.up);
  if (was && !(W.up > 0) && W.peakUp > 0.9) say(W, S, 'foot', r1(S.x), r1(S.y), r1(S.time - W.offAt), r1(W.peakUp), low ? 1 : 0);
  for (const e of felt) if (low) ev.push(e); else if (e.thump > WALL.ground.thump) ev.push({ thump: r1(e.thump / 2) });
}

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0);
  S.world = { kind: 'cliff', lip: LIP, lipX: LIPX, ev: [], snow: 'firm', grip: 1, top: 1, drive: 0, at: 'rim', leap: null, vx: null, flow: 0, up: 0, tap: null, n: 0, far: 0, whipAt: -9, sunkAt: -9, landAt: -9, hitAt: -9, fell: -999, side: 0, peak: 0, deep: 0, eye: 0, hand: 0, tight: 0, lies: 1 }; FOLDED.fresh(S.world);
  const put = ([x, w, y]) => L.gate(x, y - L.y, w);
  L.part('rim', 'The rim'); G.start.forEach(put);
  L.part('fins', 'The fins', FINS[0]); G.gates.fins.forEach(put);
  L.part('crack', 'The crack', FINS[1] + 40); G.gates.crack.forEach(put);
  L.part('leap', 'The great leap', LIP - 90); L.part('out', 'Into the sun', FAR); G.gates.out.forEach(put);
}
const say = (W, S, ...e) => W.ev.push([S.time, ...e]);
const steerTo = (S, to, dt, [k, v, a]) => { S.vx += clamp(clamp((to - S.x) * k, -v, v) - S.vx, -a * dt, a * dt); };
const more = (W, q) => { W.flow = clamp(W.flow + q, 0, 1); };

export function step(S, dt, ev = [], down) {
  const W = S.world; if (!S.started || S.ended) return;
  if (W.vx != null) { S.tx = clamp(S.tx - W.vx * dt, 3, 97); W.vx = null; }
  for (const e of ev) { if (e.gate && !e.made) more(W, -WALL.miss); if (e.pole && !e.fall) more(W, -WALL.brush); }
  if (!(W.at === 'fins' && W.deep < 0.3)) more(W, -WALL.fade * dt);
  if (S.down > 0) { W.leap = null; FOLDED.fresh(W); W.lies = 1; W.flow = 0; W.drive = 0; W.tap = null; W.grip = 1; W.top = 1; W.side = W.peak = 0; if (S.y > LIP && S.y < FAR) S.y = FAR + 4; S.x = within(S, S.x, S.y); return; }
  if (W.leap) { leaping(S, W, dt, ev, down); if (S.air > 0) W.vx = S.vx; return; }
  weigh(S, W, dt, ev); const hold = W.grip;
  W.grip = 1; W.top = 1 + WALL.flow * W.flow;
  if (S.y > LIP && W.at !== 'crack') {
    W.at = 'out'; W.grip = hold; if (W.hand > S.time) steerTo(S, S.tx, dt, WALL.leap.hand);
    const top = W.top; W.top = W.lies; SLOPE.run(S, W, dt); W.lies = W.top; W.top *= top; return;
  }
  if (S.y > FINS[0]) W.at = 'fins'; if (S.y > FINS[1] + 60) W.at = 'crack';
  if (S.y > FINS[0] && S.y < FINS[1]) folded(S, W, dt, ev);
  if (S.y > CRACK[0] && S.y < LIP) walled(S, W, dt, ev, down);
  if (!(S.down > 0)) before(S, W, ev);
}

function folded(S, W, dt, ev) {
  const F = WALL.fins, { d, k } = crestNear(S.x, S.y), a = Math.abs(d), in_ = ss((S.y - FINS[0]) / 40) * ss((FINS[1] - S.y) / 60), on = 1 - ss((a - F.near[0]) / (F.near[1] - F.near[0]));
  W.deep = (1 - on) * in_; W.grip = lerp(1, lerp(F.grip[1], F.grip[0], on), in_); W.top *= lerp(1, lerp(F.top[0], F.top[1], on), in_);
  const v = S.vx - (crestX(k, S.y + 4) - crestX(k, S.y - 4)) / 8 * S.speed, s = Math.abs(v) > F.away ? Math.sign(v) : 0;
  if (s && s === W.side) W.peak = Math.max(W.peak, Math.abs(v));
  if (s && s !== W.side) {
    if (W.side && W.peak > F.swing && in_ > 0.5) {
      if (a < F.whip) { W.n++; more(W, F.gain * (1 - a / F.whip)); S.speed += F.push; W.whipAt = S.time; say(W, S, 'whip', r1(S.x), r1(S.y), r1(d), s, W.n); }
      else if (a > F.sunk) { W.n = 0; more(W, -F.lose); W.sunkAt = S.time; say(W, S, 'sunk', r1(S.x), r1(S.y), r1(d)); }
      else { W.n = 0; say(W, S, 'turn', r1(S.x), r1(S.y), r1(d)); }
    }
    W.side = s; W.peak = 0;
  }
}

export function within(S, x, y) { if (y < CRACK[0] || y > LIP) return x; const r = half(y) - WALL.crack.skin; return clamp(x, mid(y) - r, mid(y) + r); }
function walled(S, W, dt, ev, down) {
  const C = WALL.crack, c = mid(S.y), h = half(S.y), t = 1 - ss((h - 7) / 16); W.top *= lerp(C.steep[0], C.steep[1], t);
  const m = lean(S.y) * S.speed, room = h - C.skin, d = S.x - c;
  const n = TIGHT.findIndex(y => S.y >= y && S.y - S.speed * dt < y);
  if (n >= 0 && W.tight <= n) { W.tight = n + 1; const off = Math.abs(S.vx - m), ok = off < C.clean && S.time - W.hitAt > 1; if (ok) more(W, C.gain); say(W, S, 'gap', n, r1(S.x - c), r1(off), ok ? 1 : 0); }
  if (Math.abs(d) <= room) return;
  const s = Math.sign(d), edge = (half(S.y + 4) - half(S.y - 4)) / 8 * S.speed, into = (S.vx - m) * s - edge;
  S.x = c + s * room;
  if (into > C.hard && down && S.y > W.fell + C.spare) { W.fell = S.y; say(W, S, 'hit', r1(S.x), r1(S.y), r1(into)); W.hitAt = S.time; S.x = c + s * (room - 3); down(S, 'rock', { x: S.x + s * 6, y: S.y + 4 }, null, null); ev.push({ fall: { kind: 'rock', x: S.x, y: S.y } }); return; }
  S.vx = m + s * edge - s * 6;
  if (S.time - W.hitAt > 0.35) { const k = clamp(into / C.hard, 0, 1); S.speed *= 1 - lerp(...C.brush, k); more(W, -0.3); S.stumble = { at: S.time, side: -s }; ev.push({ wobble: true, scrape: true }); say(W, S, 'brush', r1(S.x), r1(S.y), r1(into)); }
  W.hitAt = S.time;
}

function runin(S, W) { if (!W.tap && S.y > LIP - 110) W.tap = askTap('wall', LIP, { ...WALL.leap.tap, own: 0.03, ring: [comes(S) ? -10 : 10, 5] }); }
export function toCome(S) { const q = S.world.tap, e = q && q.t != null ? clamp(1 - Math.max(0, Math.abs(q.t) - 0.12) / 0.5, 0.3, 1) : 0; return { e, v: Math.max(70, S.speed), R: lerp(...WALL.leap.range, e) }; }
export function offLip(S, W, ev) {
  const q = W.tap, K = WALL.leap, { e, v, R } = toCome(S);
  W.leap = { x0: S.x, y0: S.y, at: S.time, v, R, e, up: lerp(...K.up, e), beside: comes(S) ? 1 : 0 }; W.at = 'air'; if (q) tapSettled(S); W.tap = null; W.up = 0;
  S.air = 9; S.flight = { air: 9, zone: null, jump: true }; S.jumps = (S.jumps || 0) + 1; ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 14, big: true } }); say(W, S, 'leap', r1(S.x), r1(S.y), Math.round(e * 100) / 100, r1(R), r1(S.speed), r1(W.flow));
}
function leaping(S, W, dt, ev) {
  const l = W.leap, K = WALL.leap, t = S.time - l.at; S.speed = Math.min(150, l.v + K.pull * t); steerTo(S, S.tx, dt, K.lean);
  const T = (Math.sqrt(l.v * l.v + 2 * K.pull * l.R) - l.v) / K.pull, p = clamp(t / T, 0, 1); W.up = l.up * 4 * p * (1 - p); l.p = p;
  if (t < T) { S.air = Math.max(0.05, T - t); return; }
  W.leap = null; S.air = 0; S.flight = null; SLOPE.fresh(W); W.lies = 1; W.at = 'out'; W.landAt = S.time; W.far = 1 + (l.e > 0 ? 1 : 0); W.hand = S.time + 0.4; more(W, 0.6 * l.e); S.speed = lerp(...K.land, l.e); ev.push({ land: true, zone: l.e > 0, hard: 0 }); say(W, S, 'down', r1(S.x), r1(S.y), r1(S.speed));
}
export function before(S, W, ev) { runin(S, W); const q = W.tap; if (S.y >= LIP || (q && q.t != null && S.y > LIP - 3)) offLip(S, W, ev); }

export const CREST_ROW = 10;
export const inARow = S => S.world.ev.reduce((a, e) => (e[1] === 'whip' ? Math.max(a, e[6]) : a), 0);
export const offCrest = S => S.world.ev.filter(e => e[1] === 'turn' || e[1] === 'sunk').map(e => ({ k: 'fold', x: e[2], y: e[3] }));

export const flown = (S, y) => y > LIP && y < FAR + 4;
export const gaps = (S, y0, y1) => y1 > LIP && y0 < FAR + 4;
export const keepsThumb = () => true;
export const WAIT = 3400;

const DOORS = TIGHT.map(y => { let a = y; while (half(a) < 10) a -= 2; return [mid(a), -1, a]; });
export const NUDGE = [1.3, 0, -0.5, -0.4, -2.5, 2.4, -0.2, 0.4, 0, 0, -0.1, -0.3, -2.8, -0.3, 0, 0, 0, -1.8, 2.8, -2.3, 2, 0, 0.6];
const WAY = [...[...G.start, ...G.gates.fins, ...G.gates.crack, ...G.gates.out].map((q, i) => [q[0], i, q[2]]), ...DOORS, ...G.rides.flatMap(([k, a, b]) => { const o = []; for (let y = a + 12; y < b - 6; y += 12) o.push([crestX(k, y), -1, y]); return o; }), [LIPX, -1, LIP - 20]].map(([x, i, y]) => [x, y, i]).sort((a, b) => a[1] - b[1]);
export function path(S) {
  if (S.world.leap || (S.y > LIP - 34 && S.y < LIP + 6)) return LIPX;
  const at = q => S.y + S.speed * q, near = at(0.17), i = WAY.findIndex(q => q[1] > at(S.y < FINS[1] ? 0.05 : 0.06)), to = i < 0 ? 50 : WAY[i][0] + (NUDGE[WAY[i][2]] || 0);
  if (near < CRACK[0] || near > LIP) return to;
  const tight = 1 - ss((Math.min(half(near), half(at(0.3))) - 9) / 8); return lerp(to, mid(near), tight);
}
export function words(S, g) {
  if (S.y < LIP && S.y > LIP - 160 && (!g || g.y > LIP)) return ['The great leap: tap at the lip.', { x: LIPX, y: LIP }];
  if (g && g.y > FINS[0] && g.y < FINS[1]) return ['Turn on the crests, where your skis are light. Down in the folds the snow is deep, and you come round slowly.', { x: g.x, y: g.y }];
  if (g && g.y > FINS[1] && g.y < LIP) return ['Swing wide where the rock opens, and be straight again before it closes.', { x: g.x, y: g.y }];
  return null;
}
export const spot = () => LIP - 120;
export const from = (S, k) => { const q = S.gates[k - 1]; return q && q.y > LIP - 60 && q.y < FAR + 150 ? S.gates.findIndex(g => g.y > LIP - 140) + 1 || k : k; };
export function afresh(S) { FOLDED.fresh(S.world); Object.assign(S.world, { leap: null, vx: null, lies: 1, tap: null, n: 0, hand: 0, whipAt: -9, sunkAt: -9, landAt: -9, hitAt: -9, fell: -999, side: 0, peak: 0, flow: Math.min(S.world.flow, 0.5), tight: TIGHT.filter(y => y < S.y).length }); }
export const LEOPARD = { chance: [0, 0.35, 0.5, 1], on: null };
export const comes = S => { const { chance: c, on } = LEOPARD; if (on != null) return on; const r = draws(S, 'leopard'); return !!r && r() < c[Math.min(S.world.unseen || 0, c.length - 1)]; };
export const meets = (S, s) => { S.world.unseen = s.unseen || 0; };
export const keeps = (S, s) => { s.unseen = comes(S) ? 0 : (s.unseen || 0) + 1; };
