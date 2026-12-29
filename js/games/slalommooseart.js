import { play, want } from '../core/sfx.js';
import { keep } from './slalompalette.js';
import { LAY } from './slalomorchardlay.js';
import { FLAT, HorseBody } from './slalomhorsebody.js';
import { drawPlain } from './slalomhorseplain.js';
import { offEachOther, offHer, offStanding } from './slalomloose.js';
import { ACT, FROM, METER as K, overAt, partsAt, placeAt, planFor } from './slalommoose.js';
import { HICS, ROUND, carry, hop, jolt } from './slalommooseway.js';
import { BASKET, Bough, LOAD, MOOSE, TALL, WAYS } from './slalommoosebody.js';
import { SHOW, SUN, pace, theMoose } from './slalommooseshow.js';

const { sin, cos, abs, min, max, hypot, atan2, exp, PI } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const spin = a => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI, snd = f => { try { f(); } catch {  } }, NOISES = ['snort1', 'snort2', 'hoof1', 'hoof2', 'hoof3'];
const PLAIN = { coat: [0.17, 0.1, 0.06], low: [0.3, 0.22, 0.15], hair: [[0, 0, 0], [0.05, 0.03, 0.02]] }, SHADE = 'rgb(144,159,218)', FAR = 40;
const OLD = [[1.4, -1.6, 1.2, 1, [[0.8, -0.5, 6]]], [2.4, 3.4, 1.1, 3, [[-0.7, 0.6, 4]]], [4.6, -3.2, 1.25, 5, [[0.6, 0.7, 6], [-0.8, -0.2, 3]]], [6.2, 2.0, 1.15, 2, []], [7.4, -1.4, 1.05, 4, [[0.1, -1, 5]]]];
const HICCUPS = [0.95, 2.6, 4.4, 6.9, 9.4], RISE = [0.3, 0.72, 1.3], SNOW = { first: 0.1, most: 0.75, comes: 1.4, goes: 0.5 };

const fresh = P => { const s = sin(FROM.a), c = cos(FROM.a), nx = FROM.x + 0.9 * TALL * K * s, ny = FROM.y + 0.9 * TALL * K * c * FLAT; return { P, body: new HorseBody(3, { ...WAYS }, MOOSE), bough: new Bough(), q: null, v: 0, clock: 0, pic: null, prints: [], skids: [], hit: null, seen: 0, hits: 0, shove: 0, shoved: 0, look: [0, 0], snow: SNOW.first, lain: null, hic: null, licked: false, lick: 0, crumb: 0.4, due: [],
  old: OLD.map(([f, r, size, turn, bites], i) => ({ i, x: nx + s * f - c * r, y: ny + (c * f + s * r) * FLAT, z: 0, r: size, vx: 0, vy: 0, vz: 0, turn, roll: i % 5, way: 0, h2: hash(i * 3.1), bites: bites.map(([a, b, n], k) => ({ x: a, y: b, n, k: (i * 5 + k * 3) % 12 })) })),
  props: P.hits.map((h, i) => ({ i, k: h.k, x: h.x, y: h.y, z: 0, h, at: null, tilt: 0, turn: 6 * h.u, load: 1 })).filter(p => p.k === 'basket' || p.k === 'drift') }; };
const HELMET = 0.8;
const pan = (x, R) => clamp((x - R.x) / 60, -0.7, 0.7), nose = M => { const [x, y, z] = M.body.nose(); return [M.x + x * K, M.y + y * K * FLAT, z * K]; };

export function mooseSee(S, R, o, how) {
  const W = S.world, P = planFor(S); let M = R.moose; if (!M || M.P !== P) M = R.moose = fresh(P); if (S.y > ACT.gone) return M;
  if (o.live && !M.asked) { M.asked = 1; snd(() => want(NOISES)); }
  const t = S.started ? R.d : R.now, dt = M.t == null || t < M.t || t - M.t > 0.5 ? 0 : min(0.05, t - M.t); if (M.t != null && dt === 0 && t === M.t) return M; M.t = t; M.clock += dt; M.dt = dt || 1 / 60;
  const mine = S.started ? max(0, (W.mq || 0) - (R.back || 0) * (S.speed || 0)) : S.y > 2 ? S.y : 0, q = min(ACT.end, o.live ? mine : min(mine, max(0, S.y))), jumps = M.q == null || q < M.q - 1 || q - M.q > 12, was = jumps ? q : M.q, calm = !!o.calm; M.q = q;
  const p = placeAt(P, q), c = M.clock, B = M.body, over = overAt(P, q), live = o.live && dt > 0 && abs(R.y - p.y) < 130; if (jumps) { B.new = true; M.v = 0; M.seen = P.hits.filter(h => h.q <= q).length; M.hit = M.hic = null; M.bough.has = false; M.props = M.props.filter(d => d.h.q > q); if (P.down && q > P.lies) M.lain = 9; } else if (dt > 0) M.v += (min(16, hypot(p.x - M.x, (p.y - M.y) / FLAT) / K / dt) - M.v) * min(1, dt * 18);
  M.x = p.x; M.y = p.y; M.a = p.a;
  while (M.seen < P.hits.length && P.hits[M.seen].q <= q) meets(R, M, P.hits[M.seen++], how, o, live);
  if (M.hits !== (W.mhits || 0)) { M.hits = W.mhits || 0; if (M.hits && !jumps) { M.jolts = c; const i = [4, 2, 0].find(i => M.bough.on && !M.bough.gone[i]); if (i != null) M.due.push([c + 0.08, i]); bursts(R, how, R.x, R.y, 20, 1); if (live) snd(() => { play('grunt', { gain: 1, rate: 0.6, pan: pan(p.x, R) }); play('thud2', { gain: 0.8, rate: 0.8, lp: 900, pan: pan(p.x, R) }); }); } }
  M.shoved += (-150 * M.shove - 7 * M.shoved) * dt; M.shove = clamp(M.shove + M.shoved * dt, -0.45, 0.45);
  M.due = M.due.filter(([at, i, f]) => { if (c < at) return true; if (dt > 0) { if (f) f(); else falls(M, i); } return false; });
  const eats = q < 1.5, hx = (R.x - p.x) / K, hy = (R.y - p.y) / (K * FLAT), yaw = spin(atan2(hx, hy) - p.a), sees = !eats && q < 14 && abs(yaw) < 2.8 ? 1 : 0; M.look[0] += ((sees ? clamp(yaw, -1, 1) : 0) - M.look[0]) * min(1, dt * 7); M.look[1] += ((eats ? 0 : 0.06) - M.look[1]) * min(1, dt * 6);
  if (over > 0.45 && M.bough.has) spills(M);
  let lifts = 0, thump = 0, lick = 0; if (P.down && over >= 0.97) { if (M.lain == null) { M.lain = 0; lands(R, M, how, o, live); } else M.lain += dt; } else if (M.lain != null && over < 0.5) M.lain = null;
  if (M.lain != null) { const e = M.lain; lifts = ss((e - RISE[0]) / (RISE[1] - RISE[0])) * (1 - ss((e - RISE[1] - 0.25) / (RISE[2] - RISE[1] - 0.25)) ** 2); thump = e > RISE[2] ? exp(-7 * (e - RISE[2])) * cos(16 * (e - RISE[2])) : 0; if (e > RISE[2] && e - dt <= RISE[2]) { const [x, y] = nose(M); bursts(R, how, x, y, 9, 0.5); if (live) snd(() => play('thud1', { gain: 0.6, rate: 0.7, pan: pan(p.x, R), lp: 900 })); } if (HICCUPS.some(h => e >= h && e - dt < h)) hiccup(M, R, live); }
  else if (eats) { const at = HICS, e = c + (P.first || 0) - at; if (dt > 0 && Math.floor(e / ROUND) > Math.floor((e - dt) / ROUND)) hiccup(M, R, o.live && S.started); }
  else if (P.hics && [...P.hics, P.reel + 0.7 * ACT.reel].some(h => q >= h && was < h)) hiccup(M, R, live);
  const hic = (calm ? 0.5 : 1) * (M.hic == null ? 0 : jolt(c - M.hic));
  if (M.lain != null) { const [x, y] = nose(M), ahead = 0.1 * (S.speed || 0), d = hypot(R.x - x, (R.y + ahead - y) / FLAT), near = 1 - ss((d - 12) / 3); if (near > 0.5 && !M.hits && !M.licked && (R.x - x) * Math.sign(sin(M.a)) > 3) { M.licked = c; M.due.push([c + 0.16, 0, () => how.puffs(R, R.t, 9, (h, h2) => ({ dot: 1, c: h < 0.5 ? '#bcd2ff' : '#eef4ff', x: (x + R.x) / 2 + 2 * (h - 0.5), y: (y + R.y) / 2 + 2 * h2, z: 4 + 2 * h, vx: Math.sign(R.x - x) * (14 + 20 * h2), vy: 30 + 18 * h, vz: 8 * h2, r: 0.16 + 0.18 * h, life: 0.35 + 0.2 * h2, g: 40, drag: 0.8 }))]); if (live) snd(() => { play('plop2', { gain: 0.4, rate: 1.7, pan: pan(p.x, R) }); play('snort2', { gain: 0.4, rate: 1.2, delay: 0.1, pan: pan(p.x, R) }); }); } lick = M.licked ? ss((c - M.licked) / 0.1) * (1 - ss((c - M.licked - 0.45) / 0.3)) : 0; }
  const heaves = M.jolts == null ? 0 : ss((c - M.jolts) / 0.18) * (1 - ss((c - M.jolts - 0.5) / 0.6)), jolted = M.jolts == null ? 0 : exp(-4.5 * (c - M.jolts)) * cos(13 * (c - M.jolts)), to = carry(M, P, q, M.v, calm);
  to.z -= 0.16 * jolted; to.hook = [max(to.hook[0], 0.5 * max(0, jolted)), to.hook[1]];
  to.look[1] += 0.9 * lifts - 0.5 * thump + 0.85 * lick + 0.7 * heaves; if (M.lain != null) to.look[0] += (clamp(yaw, -0.8, 0.8) - to.look[0]) * max(lifts, lick); if (P.down) to.sway += P.down.side * (0.34 * lifts + 0.2 * lick + 0.16 * max(0, jolted) + 0.12 * heaves); to.jaw += 0.8 * lick + 0.7 * heaves; if (to.feet && jolted) to.feet.forEach((f, i) => { f.z += max(0, jolted) * (0.35 + 0.15 * (i % 2)); });
  B.s.lean.w = over > 0 || P.down && q > P.down.q ? 13 : 5.5; B.step(dt, to); M.bough.tongue = lick; M.bough.her = lick > 0 ? [(R.x - M.x) / K, (R.y - M.y) / (K * FLAT), HELMET] : null; M.bough.step(dt, B);
  if (dt > 0) { feet(R, M, how, o, live); slides(R, M, P, q, was, how, o); sheds(R, M, dt, how, calm); for (const d of M.props) if (d.at != null && d.k === 'basket') tumbles(R, M, d, dt, how, live); }
  else B.steps.length = 0;
  if (eats && (M.crumb -= dt) < 0 && dt > 0) { M.crumb = 0.25 + 0.5 * Math.random(); const [x, y, z] = nose(M); how.puffs(R, R.t, 3, (a, b) => ({ dot: 1, c: a < 0.4 ? '#c2452f' : '#f3e0ae', x: x + 1.4 * (a - 0.5), y: y + 0.6 * b, z: max(0.4, z), vx: 9 * (a - 0.5), vy: 5 * b, vz: 3 + 5 * a, r: 0.22 + 0.2 * b, life: 0.4 + 0.2 * a, g: 46, drag: 0.6 })); }
  if (dt > 0) loose(S, R, M, dt, how, o); return M;
}
function hiccup(M, R, live) { M.hic = M.clock; if (live) snd(() => { play('snort2', { gain: 0.55, rate: 1.75, pan: pan(M.x, R) }); play('grunt', { gain: 0.42, rate: 1.5, pan: pan(M.x, R) }); }); }

const bursts = (R, { puffs }, x, y, n, k, z = 0.4) => { puffs(R, R.t, n, (h, h2) => ({ x: x + 4 * k * (h - 0.5), y: y + 1.5 * (h2 - 0.5), z, vx: 60 * k * (h - 0.5), vy: 26 * k * (h2 - 0.35), vz: (4 + 10 * h2) * k, r: (0.8 + 1.2 * h2) * k, life: 0.32 + 0.3 * h, drag: 2.2, g: 32 }), 0.02); puffs(R, R.t, 2 * n, (h, h2) => ({ dot: 1, c: h2 < 0.35 ? '#d5def5' : '#ffffff', x, y, z, vx: 80 * k * (h - 0.5), vy: 40 * k * (h2 - 0.4), vz: (8 + 22 * Math.random()) * k, r: 0.14 + 0.6 * h2 ** 3, life: 0.45 + 0.35 * h, drag: 0.7, g: 74 }), 0.02); };
function meets(R, M, h, how, o, live) {
  const s = sin(M.a), c = cos(M.a), at = M.clock, p = pan(h.x, R), { puffs } = how; M.hit = { k: h.k, at, side: h.side }; M.shoved = { tree: 6, flag: 1.4, basket: 2, drift: 1.4, feet: 2.4 }[h.k] * (o.calm ? 0.5 : 1);
  if (h.k === 'tree') {
    how.tree(h.x, h.y); M.dumps = { at, x: h.x, y: h.y }; bursts(R, how, h.x + 2.4 * h.side, h.y + 1, 9, 0.6);
    for (let i = 0; i < 4; i++) M.due.push([at + 0.12 + 0.13 * i, 0, () => { const a = hash(h.u * 97 + i * 3.3), b = hash(h.u * 71 + i * 5.9); drops(M, h.x + h.side * (3 + 7 * a), h.y - 2 + 5 * b, 15 + 5 * b, { vx: h.side * (6 + 12 * a), vy: 9 + 16 * b }); }]);
    if (h.u < 0.62) M.due.push([at + 0.1, 0, () => { M.bough.on = true; leaves(R, M, how); if (live) snd(() => play('twigs', { gain: 0.8, rate: 0.8, pan: p })); }]);
    if (live) snd(() => { play('thud2', { gain: 1, rate: 0.62, pan: p }); play('grunt', { gain: 0.8, rate: 0.62, delay: 0.04, pan: p }); });
  } else if (h.k === 'flag') { how.post(h.gate, h.post, s, c); if (live) snd(() => { play('twigs', { gain: 0.7, rate: 0.6, pan: p }); play('snort1', { gain: 0.5, rate: 0.9, delay: 0.1, pan: p }); }); }
  else if (h.k === 'basket') {
    const d = M.props.find(d => d.h === h); if (d) { d.at = at; d.load = 0; d.wears = h.u < 0.7; d.air = true; Object.assign(d, { vx: 34 * s + 8 * h.side, vy: (30 * c + 14) * FLAT, vz: 26, spins: 7 + 4 * h.u }); }
    for (let i = 0; i < 9; i++) { const a = hash(h.u * 53 + i * 2.3), b = hash(h.u * 31 + i * 4.1); drops(M, h.x + 4 * (a - 0.5), h.y + 3 * (b - 0.5), 3 + 2 * b, { vx: 30 * s + 44 * (a - 0.5), vy: 18 + 26 * b, vz: 14 + 14 * a }); }
    if (live) snd(() => { play('twigs', { gain: 1, rate: 0.7, pan: p }); play('thud1', { gain: 0.8, rate: 1.1, pan: p }); play('plop1', { gain: 0.5, rate: 0.9, delay: 0.12, pan: p }); play('snort2', { gain: 0.6, rate: 0.8, delay: 0.1, pan: p }); });
  } else if (h.k === 'drift') { const d = M.props.find(d => d.h === h); if (d) d.at = at; bursts(R, how, h.x, h.y, o.calm ? 16 : 34, 1.25); M.due.push([at + 0.07, 0, () => bursts(R, how, h.x + 4 * s, h.y + 4 * c, o.calm ? 8 : 18, 1)]); M.dumps = { at: at + 0.02, x: h.x, y: h.y }; if (live) snd(() => { play('plop2', { gain: 1, rate: 0.6, pan: p }); play('snowfall', { gain: 0.9, rate: 0.95, pan: p }); play('snort1', { gain: 0.6, rate: 0.8, delay: 0.3, pan: p }); }); }
  else if (live) snd(() => { play('thud1', { gain: 0.9, rate: 0.7, delay: 0.1, pan: p }); play('snort2', { gain: 0.7, rate: 0.75, delay: 0.12, pan: p }); });
}
const LEAF = ['#b8682c', '#6d7a2a', '#c98f34', '#8a4a22'];
function leaves(R, M, { puffs }) { const [x, y, z] = M.body.nose(); puffs(R, R.t, 12, (h, h2) => ({ dot: 1, c: LEAF[Math.floor(h * 97) % 4], x: M.x + x * K + 9 * (h - 0.5), y: M.y + y * K * FLAT + 3 * h2, z: z * K + 5 + 4 * h2, vx: 22 * (h2 - 0.5), vy: 22 + 14 * h, vz: 6 * h2, r: 0.24 + 0.18 * h, life: 0.7 + 0.5 * h2, drag: 1.4, g: 20 })); }
const drops = (M, x, y, z, { vx = 0, vy = 0, vz = 0 }) => { const i = 40 + (M.n = (M.n || 0) + 1); M.old.push({ i, x, y, z, r: 1.02 + 0.2 * hash(i * 3.7), vx, vy, vz, g: 74, air: true, turn: 6 * hash(i), roll: i % 5, way: 0, h2: hash(i * 7.1), bites: [], lost: hash(i * 2.9) < 0.5 }); };
function falls(M, i) { if (M.bough.gone[i] || !M.bough.on) return; const [x, y, z] = M.bough.apple(i); M.bough.gone[i] = true; drops(M, M.x + x * K, M.y + y * K * FLAT, z * K, { vx: 6 * (hash(i * 7.7) - 0.5), vy: 5 }); }
function tumbles(R, M, d, dt, { puffs, her }, live) {
  const e = M.clock - d.at; if (d.worn) return; if (d.wears && e > 0.2) { const w = M.bough.S.at(-1); M.bough.has = d.worn = true; const at = M.bough.hook(M.body); M.bough.off = [(d.x - M.x) / K - at[0], (d.y - M.y) / (K * FLAT) - at[1], d.z / K + 0.5 - at[2]]; M.bough.far = 1; w.px = null; w.vx = 5 * d.h.side; w.vy = -6; return; }
  if (her && !d.wears && d.z < 5) { const dx = d.x - her.x, dy = d.y - her.y, l = hypot(dx, dy / FLAT); if (l < 5 && !her.flying && !(M.clock - d.struck < 1.2)) { d.struck = M.clock; d.still = false; d.air = true; Object.assign(d, { vx: her.vx * 0.3 + (dx < 0 ? -38 : 38), vy: her.vy * 0.45, vz: 14, spins: 8 }); if (live) snd(() => play('twigs', { gain: 0.7, rate: 0.8, pan: pan(d.x, R) })); } }
  if (d.still) return; d.vz -= 70 * dt; d.z += d.vz * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.tilt += d.spins * dt; if (d.z <= 0) { d.z = 0; if (d.vz < -12) { d.vz *= -0.36; d.vx *= 0.6; d.vy *= 0.6; d.spins *= 0.6; puffs(R, R.t, 7, (h, h2) => ({ dot: 1, x: d.x, y: d.y, z: 0.3, vx: 40 * (h - 0.5), vy: 20 * (h2 - 0.4), vz: 6 + 10 * h2, r: 0.14 + 0.3 * h, life: 0.35 + 0.2 * h2, drag: 0.7, g: 66 })); if (live) snd(() => play('plop1', { gain: 0.5, rate: 0.7, pan: pan(d.x, R) })); } else { d.air = false; d.vz = 0; const f = exp(-3.4 * dt); d.vx *= f; d.vy *= f; const side = PI / 2 + PI * Math.round((d.tilt - PI / 2) / PI); d.spins = 0; d.tilt += (side - d.tilt) * min(1, dt * 9); if (hypot(d.vx, d.vy) < 0.6 && abs(side - d.tilt) < 0.02) d.still = true; } }
}
function spills(M) { const d = M.props.find(d => d.worn), b = M.bough; b.has = false; if (!d) return; const [x, y, z] = b.hook(M.body), s = sin(M.a); d.worn = d.wears = d.still = false; d.air = true; d.at = M.clock; d.turn = 0.5 * s; Object.assign(d, { x: M.x + x * K, y: M.y + y * K * FLAT, z: max(1, (z - 0.4) * K), tilt: 0.3, vx: s < 0 ? 34 * s : 5, vy: s < 0 ? 13 : 24, vz: s < 0 ? 9 : 5, spins: s < 0 ? 6 : 4 }); }
function sheds(R, M, dt, { puffs }, calm) {
  const e = M.dumps ? M.clock - M.dumps.at : 9; if (e > 0.08 && e < 0.6) M.snow = min(SNOW.most, M.snow + SNOW.comes * dt); else if (M.snow > 0.2 && M.v > 2) M.snow -= SNOW.goes * (e < 1.3 ? 1.5 : 1) * dt;
  if (M.snow > 0.24 && M.v > 3 && (M.wind = (M.wind || 0) + dt * (calm ? 30 : 74) * M.snow) >= 1) { const n = Math.floor(M.wind); M.wind -= n; const s = sin(M.a), c = cos(M.a); puffs(R, R.t, n, (h, h2) => { const f = 1.5 * (h - 0.6) * K; return { dot: h2 < 0.6, x: M.x + s * f + 4 * (h2 - 0.5), y: M.y + c * f * FLAT, z: 11 + 2 * h2, vx: M.v * K * s * 0.35 + 8 * (h2 - 0.5), vy: M.v * K * FLAT * c * 0.35, vz: 5 * h2, r: h2 < 0.6 ? 0.2 + 0.5 * h * h : 0.8 + 0.9 * h, life: 0.35 + 0.3 * h, drag: 1.5, g: 26 }; }, 0.02); }
}

function feet(R, M, { puffs }, o, live) {
  const L = M.body.steps; for (const [i, x0, y0] of L) { const x = x0 * K, y = y0 * K * FLAT, k = clamp(M.v / 8, 0.25, 1.1) * (i > 1 ? 1 : 0.8) * (o.calm ? 0.5 : 1); M.prints.push([x, y, M.a, i > 1]); kicked(M, x, y);
    puffs(R, R.t, 4, (h, h2) => ({ x: x + 2 * (h - 0.5), y: y + 0.6 + h2, z: 0.1, vx: 24 * (h - 0.5) * k, vy: 5 + 12 * h2 * k, vz: (2 + 7 * h2) * k, r: 0.4 + 0.7 * h2, life: 0.25 + 0.22 * h, drag: 1.9, g: 40 })); puffs(R, R.t, 5, (h, h2) => ({ dot: 1, x, y, z: 0.3, vx: 34 * (h2 - 0.5) * k, vy: 24 * (h - 0.6) * k, vz: (8 + 15 * h2) * k, r: 0.12 + 0.36 * h * h, life: 0.35 + 0.2 * h2, drag: 0.7, g: 66 }));
    if (live) snd(() => { play('hoof' + (1 + M.prints.length % 3), { gain: 0.5 * k, rate: 0.6 + 0.07 * Math.random(), pan: pan(x, R), lp: 2200 }); if (i % 2) play('thud1', { gain: 0.24 * k, rate: 0.62, pan: pan(x, R), lp: 600 }); }); } L.length = 0; if (M.prints.length > 90) M.prints.splice(0, M.prints.length - 90);
}
function slides(R, M, P, q, was, { puffs }, o) {
  const e = M.hit ? M.clock - M.hit.at : 9, trips = (M.hit && M.hit.k === 'feet' && e > 0.07 && e < 0.46), falls = P.down && q > P.down.q + 7 && P.down.how !== 'timber' && M.v > 0.4; if (!trips && !falls) { M.on = null; return; }
  const s = sin(M.a), c = cos(M.a), over = overAt(P, q), f = trips ? 0.75 : 0.5 * (1 - over), r = (falls ? P.down.side : 0) * 1.2 * over, x = M.x + (s * f - c * r) * K, y = M.y + (c * f + s * r) * K * FLAT; if (!M.on) M.skids.push(M.on = { w: trips ? 2.4 : 4.6, L: [] }); const L = M.on.L, l = L.at(-1); if (!l || hypot(x - l[0], y - l[1]) > 0.8) L.push([x, y]);
  const k = min(1, M.v / 6) * (o.calm ? 0.5 : 1); if ((M.plow = (M.plow || 0) + 1) % 2 === 0) puffs(R, R.t, Math.round(7 * k), (h, h2) => ({ x: x + 5 * (h - 0.5), y: y + 1.5, z: 0.3, vx: 60 * (h - 0.5) * k + 20 * s, vy: (22 + 22 * h2) * k, vz: (6 + 12 * h2) * k, r: 0.8 + 1.1 * h2, life: 0.3 + 0.3 * h, drag: 2, g: 34 }), 0.02);
}
function lands(R, M, how, o, live) {
  const [x] = trunk(M); for (const [f, r, n, k, z] of [[-1.3, 1.9, 7, 0.9, 6], [-0.5, 2.2, 9, 1.15, 6.5], [0.5, 2.3, 9, 1.15, 6.5], [1.5, 2.3, 7, 0.9, 5], [-0.7, 0.1, 4, 0.5, 0.3], [0.7, 0.1, 4, 0.5, 0.3]]) { const [X, Y] = trunk(M, f, r); bursts(R, how, X, Y, o.calm ? n >> 1 : n, k, z); } M.snow = min(M.snow, 0.4); if (M.bough.on) [1, 5, 3].forEach((i, n) => M.due.push([M.clock + 0.05 * n, i])); if (live) snd(() => { play('thud2', { gain: 1, rate: 0.55, pan: pan(x, R) }); play('plop2', { gain: 0.8, rate: 0.65, pan: pan(x, R) }); play('grunt', { gain: 0.9, rate: 0.52, delay: 0.06, pan: pan(x, R) }); play('snowfall', { gain: 0.6, rate: 1, delay: 0.12, pan: pan(x, R) }); });
}
const trunk = (M, f = -0.1, r = 1.4) => { const s = sin(M.a), c = cos(M.a), w = M.P.down ? M.P.down.side : 1; return [M.x + (s * f - c * r * w) * K, M.y + (c * f + s * r * w) * K * FLAT]; };
const kicked = (M, x, y) => { for (const a of M.old) { const dx = a.x - x, dy = (a.y - y) / FLAT, d = hypot(dx, dy) || 0.1; if (a.air || d > 2.5) continue; const v = 22 - 5 * d; a.vx += dx / d * v; a.vy += (dy / d * v + 7) * FLAT; a.vz = 9; a.air = true; a.z = max(a.z, 0.1); } };

const GRAV = 52, SLOW = { roll: 1.1, hill: 7 };
function loose(S, R, M, dt, { spin: turns, her }, o) {
  const L = M.old; if (!L.length) return; const near = R.y > 70 && R.y < 340, over = overAt(M.P, M.q), F = [...M.body.foot.map(f => [f.x * K, f.y * K * FLAT, 0.75, f.z * K]), ...(over > 0.5 ? [...partsAt(M.P, M.q).map(([x, y, r]) => [x, y, r, 0]), [...nose(M).slice(0, 2), 1.6, 0]] : [])], n = Math.ceil(dt / 0.02), h = dt / n, from = L.map(a => [a.x, a.y]);
  const tick = (a, hard) => { if (o.live && hard > 8 && R.t - (M.thud || -9) > 0.08) { M.thud = R.t; snd(() => play('plop1', { gain: min(0.3, 0.1 + hard / 160), rate: 1.1, lp: 2600, pan: pan(a.x, R) })); } };
  for (let k = 0; k < n; k++) {
    for (const a of L) { if (a.air) { a.vz -= (a.g || GRAV) * h; a.z += a.vz * h; if (a.z <= 0) { a.z = 0; if (a.vz < -9) { a.vz *= -0.34; tick(a, 12); } else { a.air = false; a.vz = 0; } } } else { const v = hypot(a.vx, a.vy); if (v > 0.3) { const f = exp(-SLOW.roll * h); a.vx *= f; a.vy = a.vy * f + (a.lost ? SLOW.hill * h : 0); const w = max(0, v - 5 * h) / v; a.vx *= w; a.vy *= w; } else a.vx = a.vy = 0; } a.x += a.vx * h; a.y += a.vy * h; }
    offStanding(L, F.filter(f => f[3] < 2.6), tick); offEachOther(L, tick); if (near && her && !S.ended) { offHer(L, her, h, tick); for (const a of L) a.vz = min(a.vz, 24); }
  }
  L.forEach((a, i) => { const dx = a.x - from[i][0], dy = a.y - from[i][1], d = hypot(dx, dy); turns(a, d, dt); if (d > 0.02) a.way = atan2(dx, dy); });
}

const cell = (g, im, [x, y, w, h], [bx, by, bw, bh], X, Y, k) => { if (w > 0 && h > 0) g.drawImage(im, x, y, w, h, X + bx * k, Y + by * k, bw * k, bh * k); };
let DARK = null; const here = (M, top, bottom) => M && M.body.now[2] && M.y > top - 60 && M.y < bottom + FAR;
const live = M => M.pic && theMoose();
const dark = (from, c) => { const q = c.getContext('2d'); if (c.width !== from.width || c.height !== from.height) { c.width = from.width; c.height = from.height; } q.globalCompositeOperation = 'copy'; q.fillStyle = SHADE; q.drawImage(from, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillRect(0, 0, c.width, c.height); return c; };
function basketShot(H, d, px) {
  const key = d.still || d.at == null ? `${px.toFixed(2)}/${d.load}/${d.tilt.toFixed(2)}` : null; if (d.pic && key && d.pic.key === key) return; const M = new Float32Array(44 * 12), c = cos(d.tilt), s = sin(d.tilt), sa = sin(d.turn), ca = cos(d.turn), up = 0.23;
  for (const b of d.load ? [BASKET, LOAD] : [BASKET]) M.set([sa * c, sa * s, -ca, -sa * s * up, ca * c, ca * s, sa, -ca * s * up, -s, c, 0, up - c * up + abs(s) * 0.36 - (abs(s) > 0.02 ? up * abs(s) : 0)], b * 12);
  const p = H.draw({ M, lag: new Float32Array(96), snow: 0.05, z: d.z / K }, px), im = d.pic ? d.pic.im : document.createElement('canvas'), w = p.dark[1] + p.dark[3] + 2, tall = min(H.canvas.height, w); if (im.width !== H.canvas.width || im.height !== tall) { im.width = H.canvas.width; im.height = tall; } const q = im.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(H.canvas, 0, 0); d.pic = { key, im, dark: dark(im, d.pic ? d.pic.dark : document.createElement('canvas')), p };
}
function drawn(R, M, A, px) {
  const s = A.s.moose, H = s && s.im && theMoose(s.im), now = typeof performance === 'undefined' ? 0 : performance.now(); M.pic = null; if (!H) return;
  for (const d of M.props) if (d.k === 'basket' && !d.worn) basketShot(H, d, px * K);
  M.pic = H.draw({ M: M.bough.M, lag: M.body.lag, snow: M.snow }, px * K); DARK = dark(H.canvas, DARK || document.createElement('canvas')); pace(now);
}
const HALF = [[-0.6, 0.06], [-0.46, 0.27], [-0.05, 0.33], [0.34, 0.24], [0.72, -0.08], [0.3, -0.2], [-0.1, -0.2], [-0.5, -0.16]];
function tracks(g, M, sx, sy, u) {
  for (const [c, d, k, a] of [['#ffffff', 0.45, 1.12, 0.5], ['#a9b6e2', 0, 1, 0.55], ['#8d9cd2', -0.2, 0.55, 0.4]]) { g.fillStyle = c; g.globalAlpha = a; for (const { w, L } of M.skids) { const n = L.length - 1; if (n < 2) continue; g.beginPath(); for (let i = 0; i <= 2 * n + 1; i++) { const j = i <= n ? i : 2 * n + 1 - i, m = i <= n ? 1 : -1, [x, y] = L[j], [x0, y0] = L[max(0, j - 1)], [x1, y1] = L[min(n, j + 1)], l = hypot(x1 - x0, y1 - y0) || 1, e = 0.5 * w * k * min(1, 0.35 + 0.4 * j, 0.5 + 0.5 * (n - j)) * (0.72 + 0.5 * hash(j * 3.1 + m + k)), X = sx(x + d - m * e * (y1 - y0) / l), Y = sy(y + d + m * e * (x1 - x0) / l * FLAT); if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } g.closePath(); g.fill(); } }
  for (const [c, d, a] of [['#ffffff', 0.13, 0.55], ['#8d9cd2', 0, 0.8]]) {
    g.fillStyle = c; g.globalAlpha = a; g.beginPath();
    for (const [x, y, an, hind] of M.prints) for (const m of [-1, 1]) { const e = hind ? 1.05 : 1.2, t = an + m * 0.05, s = sin(t), k = cos(t); HALF.forEach(([f, r], n) => { const F = f * e * (1 + 0.16 * (hash(x * 3 + n) - 0.5)), Q = m * 0.26 + r * (1 + 0.3 * (hash(y * 5 + n) - 0.5)) * m, X = sx(x + d + F * s - Q * k), Y = sy(y + d * 0.8 + (F * k + Q * s) * FLAT); if (n) g.lineTo(X, Y); else g.moveTo(X, Y); }); g.closePath(); } g.fill();
  }
  if (M.lain == null) return; const [x, y] = trunk(M), X = sx(x), Y = sy(y + 0.5), r = 9.5 * u; g.save(); g.translate(X, Y); g.scale(1, 0.62); g.rotate(-M.a + PI / 2); g.scale(1, 0.55); const G = g.createRadialGradient(0, 0, 0, 0, 0, r); G.addColorStop(0, 'rgba(98,116,186,.9)'); G.addColorStop(0.65, 'rgba(112,130,200,.7)'); G.addColorStop(0.85, 'rgba(150,164,218,.3)'); G.addColorStop(1, 'rgba(160,174,224,0)'); g.globalAlpha = 1; g.fillStyle = G; g.beginPath(); g.arc(0, 0, r, 0, 2 * PI); g.fill(); g.restore();
}
function mound(g, X, Y, w, h, a = 1) {
  g.save(); g.translate(X, Y); g.scale(w, h); g.globalAlpha = a; const spot = (x, y, r, L) => { const G = g.createRadialGradient(x, y, 0, x, y, r); L.forEach(([t, c]) => G.addColorStop(t, c)); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 1, 0, 2 * PI); g.fill(); };
  spot(0, 0, 1, [[0, 'rgba(250,243,240,1)'], [0.55, 'rgba(247,240,240,.97)'], [0.78, 'rgba(232,230,242,.7)'], [1, 'rgba(214,218,240,0)']]); spot(0.34, 0.4, 0.72, [[0, 'rgba(138,155,220,.62)'], [0.5, 'rgba(150,166,224,.36)'], [1, 'rgba(160,174,226,0)']]); spot(-0.26, -0.34, 0.6, [[0, 'rgba(255,253,248,1)'], [0.5, 'rgba(255,251,246,.6)'], [1, 'rgba(255,250,245,0)']]); g.restore();
}
function driftOf(g, M, d, sx, sy, u) { const e = d.at == null ? 0 : ss((M.clock - d.at) / 0.14); for (const [n, a] of [['drift', 1 - ss((e - 0.4) / 0.6)], ['broken', e]]) { const q = M.art && M.art[n]; if (!q || a < 0.02) continue; g.globalAlpha = a; g.drawImage(q.im, sx(d.x + q.x), sy(d.y + q.y), q.w * u, q.h * u); } g.globalAlpha = 1; }
const HEAP = [[-1.2, 1.9, 2.6, 1.3], [-0.5, 2.08, 3.2, 1.6], [0.1, 2.15, 2.6, 1.2]];
function heap(g, M, sx, sy, u) { if (M.lain == null) return; const up = 0.4 + 0.6 * ss(M.lain / 0.1); for (const [f, r, w, h] of HEAP) { const [x, y] = trunk(M, f, r); mound(g, sx(x), sy(y), w * u * up, h * u * up, up); } }
let SMALL = null; function appleDark(g, shade, X, Y, r, h) { if (!SMALL) { const c = document.createElement('canvas'); c.width = c.height = 128; shade(c.getContext('2d'), 64, 64, 30, 0); SMALL = dark(c, document.createElement('canvas')); } const w = 128 * r / 30 * (1 + 0.12 * min(4, h)); g.drawImage(SMALL, X - w / 2, Y - w / 2, w, w); }
export function mooseGround(g, S, R, A, sx, sy, u, top, bottom, shade) {
  const M = R.moose; if (!here(M, top, bottom) || typeof document === 'undefined') { if (M) M.pic = null; if (typeof performance !== 'undefined') pace(performance.now(), false); return; }
  keep(() => {
    M.art = A.s; g.save(); tracks(g, M, sx, sy, u);
    if (M.t !== M.drew || M.px !== u || !live(M)) { M.drew = M.t; M.px = u; drawn(R, M, A, u * g.getTransform().a); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'darken'; g.fillStyle = SHADE; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; for (const a of M.old) appleDark(g, shade, sx(a.x + (0.85 * a.r + a.z) * SUN[0]), sy(a.y + (0.85 * a.r + a.z) * SUN[1]), a.r * u, a.z);
    for (const d of M.props) if (d.k === 'basket' && !d.worn) { if (live(M) && d.pic) cell(g, d.pic.dark, d.pic.p.dark, d.pic.p.floor, sx(d.x), sy(d.y), K * u); else { g.beginPath(); g.ellipse(sx(d.x + 3), sy(d.y + 1), 4 * u, 1.8 * u, 0.2, 0, 2 * PI); g.fill(); } }
    if (live(M)) cell(g, DARK, M.pic.dark, M.pic.floor, sx(M.x), sy(M.y), K * u); else drawPlain(g, M.body, PLAIN, sx(M.x), sy(M.y), K * u, SUN, SHADE); g.restore();
  }, null, []);
}
const under = (x, y) => { const t = (LAY.trees || []).find(t => abs(t[0] - x) < 16 && y > t[1] - 3 && y < t[1] + 5); return t ? t[1] - 0.4 : null; };
export function mooseThings(S, R, sx, sy, u, top, bottom, apple) {
  const M = R.moose; if (!here(M, top, bottom)) return []; const down = M.lain != null || overAt(M.P, M.q) > 0.5;
  return [...M.old.map(a => ({ y: a.y, real: g => keep(() => { g.imageSmoothingEnabled = true; apple(g, sx(a.x), sy(a.y - a.z) - a.r * u * 0.8, a); }, null, []) })),
    ...M.props.filter(d => !d.worn).map(d => ({ y: d.y + (d.at != null && d.k === 'drift' ? -4 : 0.5), real: g => keep(() => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; if (d.k === 'drift') driftOf(g, M, d, sx, sy, u); else if (live(M) && d.pic) cell(g, d.pic.im, d.pic.p.it, d.pic.p.box, sx(d.x), sy(d.y - d.z), K * u); else plainBasket(g, sx(d.x), sy(d.y - d.z), u, d); }, null, []) })),
    { y: S.world.boing && S.air > 0 ? min(M.y, R.y) - 3 : under(M.x, M.y) ?? M.y + (down ? -1 : 2), real: g => keep(() => { heap(g, M, sx, sy, u); g.imageSmoothingQuality = 'high'; if (live(M)) cell(g, theMoose().canvas, M.pic.it, M.pic.box, sx(M.x), sy(M.y), K * u); else plain(g, M, sx(M.x), sy(M.y), K * u); }, null, []) }];
}
function plain(g, M, X, Y, k) {
  drawPlain(g, M.body, PLAIN, X, Y, k); const H = M.body.M.subarray(60, 72), at = (f, u, r) => { const v = [f * TALL, u * TALL, r * TALL], [x, y, z] = [0, 4, 8].map(e => H[e] * v[0] + H[e + 1] * v[1] + H[e + 2] * v[2] + H[e + 3]); return [X + x * k, Y + (y * FLAT - z) * k]; };
  for (const m of [-1, 1]) { g.fillStyle = m < 0 ? '#8a6238' : '#a87c4a'; g.beginPath(); [[0.57, 0.95, 0.05], [0.55, 0.98, 0.2], [0.72, 1.02, 0.28], [0.58, 1.02, 0.33], [0.6, 1.08, 0.5], [0.5, 1.1, 0.52], [0.46, 1.14, 0.58], [0.4, 1.12, 0.52], [0.28, 1.13, 0.5], [0.3, 1.08, 0.38], [0.42, 1.02, 0.2]].forEach(([f, v, r], i) => { const [x, y] = at(f, v, r * m); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); g.fill(); }
}
function plainBasket(g, X, Y, u, d) { g.save(); g.translate(X, Y - 1.6 * u); g.rotate(d.tilt); g.fillStyle = '#9a6536'; g.beginPath(); g.moveTo(-2.6 * u, -1.6 * u); g.lineTo(2.6 * u, -1.6 * u); g.lineTo(1.9 * u, 1.6 * u); g.lineTo(-1.9 * u, 1.6 * u); g.closePath(); g.fill(); g.fillStyle = d.load ? '#c2352a' : '#4b2f1a'; g.beginPath(); g.ellipse(0, -1.6 * u, 2.6 * u, 1.1 * u, 0, 0, 2 * PI); g.fill(); g.restore(); }
