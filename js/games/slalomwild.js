
import { clamp } from '../core/util.js';
import { standing } from './slalomground.js';
import { goes, wayRound } from './slalomsolid.js';

const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

export const WILD = {
  on: true, from: 90, gap: 200, chance: 0.6, near: 3.6, wake: 1.3, pace: 1.7, min: 38, max: 130, grip: 60,
  spring: 15, gather: 0.56, fly: 0.24, room: 0.3, reach: 2.6, miss: 2.2, lane: 8, clear: 14, tries: 1, chase: 6, track: 4,
  force: false, look: 1, view: 0.2,
};
export const setWild = o => Object.assign(WILD, o);

export const SKY = { on: true, sky: 0.25, force: '', kinds: { arc: 0.4, band: 0.3, curtains: 0.2, storm: 0.1 } };
export const setSky = o => Object.assign(SKY, o);
const DAY = 250, DARK0 = 132, DARK1 = 232;
export function auroraOf(S, n) {
  if (!SKY.on) return null;
  const night = Math.floor(n / DAY), p = n - night * DAY, r = i => hash(S.seed * 0.31 + night * 7.1 + i * 1.37);
  if (SKY.force) return { kind: SKY.force, k: 1, act: SKY.force === 'storm' ? 0.8 : SKY.force === 'arc' ? 0 : 0.3 + 0.3 * Math.sin(n * 0.2), night, seed: Math.floor(r(4) * 97) };
  if (hash(S.seed * 0.17 + night * 3.3) >= SKY.sky) return null;
  let pick = r(0) * Object.values(SKY.kinds).reduce((a, b) => a + b, 0), kind = 'arc';
  for (const [k, w] of Object.entries(SKY.kinds)) { pick -= w; if (pick <= 0) { kind = k; break; } }
  const len = kind === 'storm' ? 22 + r(2) * 20 : 34 + r(2) * 40, start = DARK0 + r(1) * (DARK1 - DARK0 - len);
  const q = (p - start) / len;
  if (q <= 0 || q >= 1) return null;
  const env = Math.min(1, q / 0.22) * Math.min(1, (1 - q) / 0.3);
  const sq = kind === 'arc' ? -1 : 0.3 + 0.35 * r(3), act = kind === 'storm' ? 0.6 + 0.4 * Math.max(0, 1 - Math.abs(q - sq) / 0.2) : Math.max(0, 1 - Math.abs(q - sq) / 0.12);
  return { kind, k: env * (1 + 0.35 * act), act, night, seed: Math.floor(r(4) * 97) };
}


const gateNo = S => (S.gates[S.next] ? S.gates[S.next].n : 0);
const AREAS = ['ponds', 'chutes', 'walls', 'flats', 'slush', 'ridges', 'lakes', 'gusts'];
const LINES = ['ramps', 'crests', 'cornices', 'creeks'];
function open(S, y0, y1) {
  for (const k of AREAS) for (const p of S[k] || []) if (p.y0 != null && p.y1 > y0 - 12 && p.y0 < y1 + 12) return false;
  for (const k of LINES) for (const p of S[k] || []) if (p.y > y0 - 30 && p.y < y1 + 12) return false;
  for (const p of S.patches || []) if (p.y + (p.ry || 0) > y0 - 6 && p.y - (p.ry || 0) < y1 + 6) return false;
  for (const l of S.lifts || []) if (l.y1 > y0 - 25 && l.y0 < y1 + 25) return false;
  for (const v of (S.visits && S.visits.items) || []) if (v.y1 > y0 - 20 && v.y0 < y1 + 20 && v.kind !== 'birds' && v.kind !== 'fox') return false;
  return true;
}
const plain = g => g && !g.kind && !g.alt && !g.setup && !g.single;
const JOB = { per: 90, most: 60 * 20 };
const jobs = new WeakMap();
function denJob(S, n0) {
  const { look, ...rest } = S;
  const C = structuredClone(rest);
  C.planner = true; C.look = null; C.gen = { ...C.gen, y: 1e9 }; C.bear = null; C.dens = []; C.wild = null;
  return { C, n0, path: [], i: 0 };
}
function denOn(S, J, sim) {
  const C = J.C, end = J.n0 + 2 + WILD.lane;
  for (let k = 0; k < JOB.per; k++, J.i++) {
    if (C.ended || J.i >= JOB.most || gateNo(C) > end || !C.gates[C.next]) return denAt(S, J);
    sim.steer(C, sim.follow(C));
    const ev = sim.step(C, 1 / 60);
    if (ev.some(e => e.fall || (e.gate && !e.made))) return null;
    if (!(C.air > 0)) J.path.push([C.x, C.y]);
  }
  return undefined;
}
function askLane(S) {
  const G = S.look ? S.look.P.gen : S.gen;
  G.den = WILD.lane + 3;
}
function laneOf(S, at) {
  let run = 0, first = null;
  for (const g of S.gates) {
    if (g.n < at + 3) continue;
    if (g.den && plain(g)) { if (!run) first = g; run++; if (run >= WILD.lane + 2) return first; } else run = 0;
  }
  return null;
}
const pathX = (path, y) => { const i = path.findIndex(q => q[1] >= y); return i < 0 ? null : path[i][0]; };
function denAt(S, J) {
  const k = J.n0;
  const a = S.gates.find(g => g.n === k), b = S.gates.find(g => g.n === k + 1), z = S.gates.find(g => g.n === k + 1 + WILD.lane);
  if (!a || !b || !z || !open(S, a.y - 8, z.y + 4)) return null;
  const y = a.y + (b.y - a.y) * (0.45 + 0.15 * hash(S.seed * 0.7 + k));
  const x = pathX(J.path, y), xz = pathX(J.path, z.y);
  if (x == null || xz == null || x < 10 || x > 90) return null;
  const clear = { y0: Math.round(y - 6), y1: Math.round(z.y + 4), pts: J.path.filter((q, i) => q[1] >= y - 8 && q[1] <= z.y + 6 && i % 6 === 0).map(q => [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10]) };
  (S.clears || (S.clears = [])).push(clear);
  clearOut(S);
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, n: k, state: 'sleep', lane: z.n };
}
function clearOut(S) {
  if (!S.clears || !S.clears.length) return;
  S.clears = S.clears.filter(c => c.y1 > S.y - 20);
  for (const c of S.clears) {
    S.obs = S.obs.filter(o => {
      if (o.kind === 'block' || o.kind === 'tower' || o.y < c.y0 || o.y > c.y1) return true;
      if (c.box) return o.x < c.box[0] - (o.r || 2) || o.x > c.box[1] + (o.r || 2);
      let near = Infinity;
      for (const q of c.pts) if (Math.abs(q[1] - o.y) < 8) near = Math.min(near, Math.abs(q[0] - o.x));
      return near > WILD.clear + (o.r || 2);
    });
  }
}


export function wildStep(S, dt, ev, sim) {
  if (S.mode !== 'open' || S.planner) return null;
  const W = S.wild || (S.wild = { next: WILD.from + Math.floor(hash(S.seed * 0.31) * WILD.gap) });
  clearOut(S);
  if (!WILD.on) return null;
  S.dens = S.dens || [];
  const at = gateNo(S);
  if (WILD.force && !W.forced && S.started && !S.bear && !W.ask && !S.dens.some(d => d.state === 'sleep')) { W.next = at; W.forced = true; }
  if (at >= W.next && !S.bear && !W.ask) {
    if (WILD.force || hash(S.seed * 1.37 + W.next * 0.71) < WILD.chance) { askLane(S); W.ask = at; }
    else W.next = at + Math.round(WILD.gap * (1 + hash(S.seed + at * 0.37)));
  }
  if (W.ask != null && !S.bear) {
    let J = jobs.get(S);
    if (!J) { const L = laneOf(S, at); if (L) jobs.set(S, J = denJob(S, L.n)); }
    if (J) {
      const den = denOn(S, J, sim);
      if (den === undefined) return bearOn(S, dt, ev);
      jobs.delete(S);
      if (den) S.dens.push(den);
      W.ask = null;
      W.next = at + (den ? Math.round(WILD.gap * (1 + hash(S.seed + at * 0.37))) : 4);
      if (WILD.force) W.forced = false;
    } else if (at > W.ask + 30) { W.ask = null; W.next = at; }
  }
  return bearOn(S, dt, ev);
}
function bearOn(S, dt, ev) {
  for (const d of S.dens) {
    if (d.state !== 'sleep' || S.down > 0 || S.air > 0 || S.bear) continue;
    if (Math.abs(S.y - d.y) < 2.2 && Math.abs(S.x - d.x) < WILD.near) {
      d.state = 'broke'; d.at = S.time;
      S.bear = { x: d.x, y: d.y, vx: 0, vy: 0, phase: 'wake', at: S.time, ran: 0, tries: 0, face: 0, gait: 0, seed: d.n, lane: d.lane };
      ev.push({ den: d });
    }
  }
  S.dens = S.dens.filter(d => d.y > S.y - 140);
  const B = S.bear;
  if (!B) return null;
  return bearStep(S, B, dt, ev);
}

export function headed(S, t) {
  const g = S.gates[S.next], py = S.y + S.speed * t;
  if (!g || g.y <= S.y + 1) return { x: S.x + S.vx * t, y: py };
  const win = Math.max(0, (g.w || 0) / 2 - 2.6);
  const gx = clamp(S.x + S.vx * (g.y - S.y) / Math.max(10, S.speed), g.x - win, g.x + win);
  const h = S.gates[S.next + 1];
  if (py > g.y && h && h.y > g.y + 1) {
    const w2 = Math.max(0, (h.w || 0) / 2 - 2.6), hx = clamp(gx, h.x - w2, h.x + w2), k2 = clamp((py - g.y) / (h.y - g.y), 0, 1);
    return { x: gx + (hx - gx) * k2, y: py };
  }
  const k = clamp((py - S.y) / (g.y - S.y), 0, 1.2);
  return { x: S.x + (gx - S.x) * k, y: py };
}
export const AIM = { past: 0.98 };
function aimAt(S, t) {
  const g = S.gates[S.next], p = headed(S, t);
  if (!g || S.y + S.speed * t <= g.y) return p;
  const x = S.x + S.vx * t;
  return { x: x + (p.x - x) * AIM.past, y: p.y };
}
function fair(S) {
  const g = S.gates[S.next], p = S.gates[S.next - 1];
  if (!g || !plain(g) || S.speed < 5) return false;
  const left = (g.y - S.y) / S.speed;
  if (p && S.y - p.y < 14 && left >= WILD.gather + WILD.fly + WILD.room) return true;
  const h = S.gates[S.next + 1], late = WILD.gather - left;
  return !!h && plain(h) && late >= 0.2 && late <= 0.35 && (h.y - g.y) / S.speed >= late + WILD.fly + WILD.room;
}
const leave = (S, B, ev, got) => { B.phase = 'leave'; B.at = S.time; B.side = B.x < 50 ? -1 : 1; if (got) B.got = true; ev.push({ bear: got ? 'knock' : 'leave' }); };

function bearStep(S, B, dt, ev) {
  const e = S.time - B.at, L = standing(S, B.y - 14, B.y + 30, { wet: false });
  const toward = (tx, ty, sp, grip) => {
    const dx = tx - B.x, dy = ty - B.y, d = Math.hypot(dx, dy) || 1;
    const wx = (dx / d) * sp, wy = (dy / d) * sp;
    const ax = clamp(wx - B.vx, -grip * dt, grip * dt), ay = clamp(wy - B.vy, -grip * 1.6 * dt, grip * 1.6 * dt);
    B.vx += ax; B.vy += ay;
  };
  const sp = Math.hypot(B.vx, B.vy);
  B.gait += dt * (2 + sp * 0.09);
  if (sp > 3 && B.phase !== 'miss') B.face = Math.atan2(B.vx, B.vy);
  if (B.phase === 'wake') {
    if (e >= WILD.wake) { B.phase = 'run'; B.at = S.time; B.vy = 12; ev.push({ bear: 'run' }); }
    else if (e >= WILD.wake * 0.72 && !B.roared) { B.roared = true; ev.push({ bear: 'roar' }); }
    return null;
  }
  const d = Math.hypot(S.x - B.x, S.y - B.y), busy = S.down > 0 || S.air > 0;
  const tr = B.trail || (B.trail = []);
  if (!busy && (!tr.length || S.y - tr[tr.length - 1][1] > 4)) tr.push([Math.round(S.x * 10) / 10, Math.round(S.y * 10) / 10]);
  while (tr.length > 2 && tr[1][1] < B.y - 4) tr.shift();
  const onTrack = y => { for (let i = 1; i < tr.length; i++) if (tr[i][1] >= y) { const a = tr[i - 1], b = tr[i], k = clamp((y - a[1]) / (b[1] - a[1] || 1), 0, 1); return a[0] + (b[0] - a[0]) * k; } return S.x; };
  const tired = B.ran > WILD.chase || B.tries >= WILD.tries || (B.lane != null && gateNo(S) > B.lane - 1);
  if (B.phase === 'run') {
    B.ran += dt;
    if (S.down > 0 || (tired && B.phase === 'run')) { leave(S, B, ev); }
    else if (d < WILD.spring && B.y < S.y) {
      const ty = S.y - WILD.spring * 0.75;
      toward(onTrack(ty), ty, S.speed * (S.y - B.y > WILD.spring * 0.75 ? 1.06 : 0.97), WILD.grip * WILD.track);
      if (!busy && fair(S)) {
        const ct = WILD.gather + WILD.fly, p = aimAt(S, ct), off = (hash(B.seed * 3.1 + B.tries * 7.7 + S.seed * 0.01) - 0.5) * 2 * WILD.miss;
        B.tx = p.x + off; B.ty = p.y; B.phase = 'gather'; B.at = S.time; B.tries++;
        ev.push({ bear: 'gather' });
      }
    } else {
      const want = clamp(Math.max(WILD.min, S.speed * WILD.pace), 0, WILD.max), ty = Math.min(S.y - WILD.spring * 0.6, B.y + 12);
      toward(onTrack(ty), ty, want, WILD.grip * WILD.track);
    }
  } else if (B.phase === 'gather') {
    B.ran += dt;
    const ty = S.y - WILD.spring * 0.8;
    toward(onTrack(ty), ty, S.speed * 0.97, WILD.grip * WILD.track);
    if (e >= WILD.gather) {
      const ty = B.ty, tx = B.tx;
      B.vx = (tx - B.x) / WILD.fly; B.vy = (ty - B.y) / WILD.fly;
      B.face = Math.atan2(B.vx, B.vy);
      B.phase = 'lunge'; B.at = S.time; ev.push({ bear: 'lunge' });
    }
  } else if (B.phase === 'lunge') {
    if (!busy && d < WILD.reach && e > WILD.fly * 0.7) {
      B.x += B.vx * dt; B.y += B.vy * dt;
      B.vx *= 0.15; B.vy = 0; B.phase = 'got'; B.at = S.time; B.got = true; ev.push({ bear: 'knock' });
      return { knock: B };
    }
    if (e > WILD.fly + 0.06) {
      B.phase = 'miss'; B.at = S.time; B.vx *= 0.55; B.vy = Math.min(B.vy * 0.55, S.speed * 0.8); ev.push({ bear: 'miss' });
    }
  } else if (B.phase === 'miss') {
    B.vx *= Math.max(0, 1 - 3.2 * dt); B.vy *= Math.max(0, 1 - 2.2 * dt);
    if (e > 0.8) { if (tired || S.down > 0) leave(S, B, ev); else { B.phase = 'run'; B.at = S.time; } }
  } else if (B.phase === 'got') {
    B.vx *= Math.max(0, 1 - 6 * dt); B.vy *= Math.max(0, 1 - 6 * dt);
    if (e > 1.4) leave(S, B, ev);
  } else if (B.phase === 'leave') {
    const h = wayRound(L, B.x, B.y, Math.atan2((B.side < 0 ? -30 : 130) - B.x, 18), 16, 3.4, B.round || 0);
    B.round = Math.sign(h - Math.atan2((B.side < 0 ? -30 : 130) - B.x, 18)); toward(B.x + Math.sin(h) * 40, B.y + Math.cos(h) * 40, B.got ? 14 : 20, WILD.grip);
    if (B.x < -12 || B.x > 112 || S.y - B.y > 160 || B.y - S.y > 200) { S.bear = null; return null; }
  }
  const c = Math.cos(B.face), s = Math.sin(B.face), [dx, dy] = goes([[B.x + 1.2 * s, B.y + 1.2 * c, 1.9], [B.x - 1.8 * s, B.y - 1.8 * c, 1.9], [B.x + 3.6 * s, B.y + 3.6 * c, 1, true]], B.vx * dt, B.vy * dt, L, dt);
  if (dt > 0 && Math.hypot(dx - B.vx * dt, dy - B.vy * dt) > 0.02 * dt) { const k = Math.min(1, dt * 12); B.vx += (dx / dt - B.vx) * k; B.vy += (dy / dt - B.vy) * k; }
  B.x += dx; B.y += dy;
  return null;
}

export const wakeOf = (S, B) => (B.phase === 'wake' ? clamp((S.time - B.at) / WILD.wake, 0, 1) : 1);
export const crouchOf = (S, B) => (B.phase === 'gather' ? clamp((S.time - B.at) / WILD.gather, 0, 1) : 0);
export const leapOf = (S, B) => (B.phase === 'lunge' ? clamp((S.time - B.at) / WILD.fly, 0, 1) : 0);
