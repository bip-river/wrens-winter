import { SKIER, WIDE } from './slalomhill.js';
import { hitAnimal } from './slalomimpact.js';
import { standing } from './slalomground.js';
import { goes, wayRound } from './slalomsolid.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export const HERD = { gain: 1.3, room: 14, rise: 0.9, fall: 0.8, carry: 1.8, ahead: 128, behind: 46, lead: 26, lean: 4, flow: 0.5, knock: 8, safe: 1.6 };
export const setHerd = o => Object.assign(HERD, o);

export const herdAt = (S, y = S.y) => (S.herds && S.herds.find(h => y >= h.y0 && y < h.y1)) || null;

function along(W, y, j) {
  const f = clamp((y - W[0][1]) / (W[1][1] - W[0][1]), 0, W.length - 1.001), i = Math.floor(f);
  return W[i][j] + (W[i + 1][j] - W[i][j]) * (f - i);
}
export function herdWay(h, y) {
  if (h.way) return along(h.way, y, 0);
  const K = h.turns;
  let i = K.findIndex(k => k.y > y);
  if (i < 0) return K[K.length - 1].x;
  if (!i) return K[0].x;
  const a = K[i - 1], b = K[i], u = (y - a.y) / (b.y - a.y);
  return clamp(a.x + (b.x - a.x) * (0.5 - 0.5 * Math.cos(Math.PI * u)), 4, WIDE - 4);
}

export function herdStep(S, dt, ev) {
  const h = herdAt(S);
  if (!h) {
    if (!S.run) return 1;
    S.run = Math.max(0, S.run - dt / HERD.carry);
    return 1 + (HERD.gain - 1) * S.run;
  }
  if (!h.met) { h.met = true; ev.push({ herd: h }); }
  if (h.band) return 1;
  const room = h.room || HERD.room, off = Math.abs(S.x - herdWay(h, S.y)) / room;
  const to = S.down > 0 ? 0 : clamp((1.15 - off) / 0.45, 0, 1);
  S.run = (S.run || 0) + (to - (S.run || 0)) * Math.min(1, dt / (to > (S.run || 0) ? HERD.rise : HERD.fall));
  if (S.run > 0.8 && !h.with) { h.with = true; ev.push({ herdWith: h }); }
  if (S.run < 0.3 && h.with) { h.with = false; h.lost = (h.lost || 0) + 1; ev.push({ herdLost: h }); }
  h.t = (h.t || 0) + dt; if (S.run > 0.5) h.tWith = (h.tWith || 0) + dt;
  return 1 + ((h.gain || HERD.gain) - 1) * S.run;
}

export function herdPath(S, y) { const h = herdAt(S, y); return h && !h.band ? herdWay(h, y) : null; }

const LEAP = 38;
export function leapAt(S, y, lead) {
  for (const c of S.creeks || []) {
    if (!c.leap) continue;
    const r = lead ? S.ramps.find(q => q.leap && c.y > q.y && c.y < q.y + 90) : null, from = r ? r.y - 1 : c.y - LEAP * 0.52, len = r ? (c.y - r.y) * 2.2 : LEAP, u = (y - from) / len;
    if (u > 0 && u < 1) return { z: 4 * u * (1 - u) * (r ? 1.3 : 1), u };
  }
  return null;
}

const hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const ease = q => (q <= 0 ? 0 : q >= 1 ? 1 : q * q * (3 - 2 * q));
export const ELK_SIZE = [1.08, 0.95, 0.92, 0.7];
function muster(h) {
  const n = h.n || 24, back = h.behind ?? HERD.behind, span = (h.ahead ?? HERD.ahead) + back, L = [], per = Math.ceil(n / 2);
  for (let i = 0; i < n; i++) {
    const sd = i % 2 ? 1 : -1, r = hash(i * 3.1 + h.seed), j = i >> 1;
    L.push({ i, sd, col: n < 14 ? 0 : j % 3 === 2 ? 1 : j % 5 === 4 ? 2 : 0, off: ((j + 0.25 + 0.5 * r) / per + (sd > 0 ? 0.5 / per : 0)) % 1 * span - back, coat: hash(i * 5.3 + 2) < 0.2 ? 0 : hash(i * 7.7) < 0.16 ? 3 : hash(i * 2.9) < 0.5 ? 1 : 2, jit: hash(i * 9.1) - 0.5, late: hash(i * 4.7), x: null, y: 0, vx: 0, sp: 0, in: 0 });
  }
  if (h.band) return L;
  L.push({ i: n, lead: true, sd: 0, col: 0, off: HERD.lead, coat: 0, jit: 0, late: 0, x: null, y: 0, vx: 0, sp: 0, in: 0 });
  return L;
}
function fileX(h, e, y) {
  if (e.lead) {
    let x = herdWay(h, y);
    for (const q of h.turns || []) if (q.out && Math.abs(q.y - y) < 60) x -= q.out * 2.8 * Math.exp(-(((q.y - y) / 24) ** 2));
    return x;
  }
  const x = herdWay(h, y) + e.sd * (h.way ? along(h.way, y, e.sd < 0 ? 2 : 3) + e.jit * 2 : (h.room || HERD.room) + 4 + e.col * 9 + e.jit * 3);
  return x > 88 ? 88 + 9 * (1 - Math.exp((88 - x) / 16)) : x < 12 ? 12 - 9 * (1 - Math.exp((x - 12) / 16)) : x;
}
function bodyOf(e, S) {
  const k = ELK_SIZE[e.coat], v = Math.max(20, e.sp || 0), ux = clamp((e.vx || 0) / v, -0.7, 0.7), uy = Math.sqrt(1 - ux * ux);
  const t = clamp((S.x - e.x) * ux + (S.y - (e.y - 1)) * uy, -4.4 * k, 4 * k), x = e.x + ux * t, y = e.y - 1 + uy * t;
  return { x, y, d: Math.hypot(S.x - x, S.y - y), r: 1.3 * k + SKIER * 0.65 };
}
const BACK = [[-4.2, 1.1], [-1.5, 1.2], [1.6, 1.2], [4.4, 0.8], [6.4, 0.6]];
const spine = e => { const k = ELK_SIZE[e.coat], ux = clamp((e.vx || 0) / Math.max(20, e.sp || 0), -0.7, 0.7), uy = Math.sqrt(1 - ux * ux); return BACK.map(([d, r]) => [e.x + ux * d * k, e.y + uy * d * k, r * k]); };
export function between(a, b) {
  let g = 99, nx = 1, ny = 0; const B = spine(b);
  for (const [x, y, r] of spine(a)) for (const [u, v, q] of B) { const d = Math.hypot(u - x, v - y), m = d - r - q; if (m < g) { g = m; if (d > 0.01) { nx = (u - x) / d; ny = (v - y) / d; } } }
  return [g, nx, ny];
}
const about = (S, e, v) => standing(S, e.y - 12, e.y + v * 0.8 + 12, { poles: !!e.go, wet: false });
function weave(S, e, dx, dy, dt) {
  if (!(dt > 0) || !S.obs.length) return [dx, dy];
  const v = Math.hypot(dx, dy) / dt, L = v > 1 && v < 400 ? about(S, e, v) : []; if (!L.length) { e.rnd = 0; return [dx, dy]; }
  const k = ELK_SIZE[e.coat], h = Math.atan2(dx, dy), by = Q => wayRound(Q, e.x, e.y, h, v * 0.7, 2.6 * k, e.rnd || 0);
  let to = by(L); if (to !== h && !(S.air > 0)) to = by([...L, [S.x, S.y, S.x + (S.vx || 0) * 0.5, S.y + S.speed * 0.5, SKIER]]); const off = to - h;
  e.rnd = Math.abs(off) > 0.05 ? Math.sign(off) : 0;
  if (e.rnd) { const t = clamp(to, -1.05, 1.05); dx = Math.max(dy, v * dt * 0.6) * Math.tan(t); }
  const ux = clamp((e.vx || 0) / Math.max(20, v), -0.7, 0.7), uy = Math.sqrt(1 - ux * ux), P = [-4.6, -1.5, 1.6, 4.8, 7.2].map((d, i) => [e.x + ux * d * k, e.y + uy * d * k, (i > 3 ? 0.8 : 1.5) * k, i > 3]);
  return goes(P, dx, dy, L, dt, 70, 12);
}
export function herdMove(S, dt, ev) {
  let hit = null;
  for (const h of S.herds) {
    if (!h.called && S.y > h.come - 75 && S.y < h.y1) { h.called = true; ev.push({ herdCall: h }); }
    if (S.y < h.come || S.y > h.y1 + 420) continue;
    const L = h.elk || (h.elk = muster(h)), v0 = Math.max(46, S.speed || 0), span = HERD.ahead + HERD.behind, down = S.down > 0;
    if (down) h.safe = S.time + HERD.safe;
    const safe = down || h.safe > S.time;
    const run = h.band ? 1 : S.run || 0, lost = down ? 34 : S.y > h.y0 && run < 0.3 ? 9 : 0;
    h.drift = (h.drift || 0) + (lost - (h.drift || 0)) * Math.min(1, dt * 1.5);
    h.flow = (h.flow || 0) + ((down || S.y < h.y0 ? 0 : clamp(S.x - herdWay(h, S.y), -12, 12) * HERD.flow * clamp((run - 0.35) / 0.35, 0, 1)) - (h.flow || 0)) * Math.min(1, dt * 4);
    for (const e of L) {
      if (e.gone) continue;
      if (e.lead) e.off += (lost ? h.drift : (HERD.lead - e.off) * 0.7) * dt; else e.off += h.drift * dt;
      if (e.x == null) {
        if (S.y < h.come + 6 + e.late * 52 - (e.lead ? 4 : 0)) continue;
        const here = S.y > h.come + 60;
        e.in = here ? 1 : 0; e.y = S.y + e.off - (here ? 0 : 34); e.x = here ? fileX(h, e, e.y) : (e.sd || 1) < 0 ? -9 : 109;
      }
      e.in = Math.min(1, e.in + dt / 1.7);
      const at = S.y + e.off + 5 * Math.sin(S.time * 0.55 + e.i * 1.9) - 34 * (1 - ease(e.in));
      if (at > h.y1 - 6 + e.late * (h.band ? 12 : 34) && !e.go) { e.go = true; e.vy = v0; if (e.lead) e.side = S.x < 50 ? 1 : -1; }
      if (e.go) {
        if (e.stay) continue;
        if (e.lead) {
          const tx = e.side < 0 ? 9 : 91, ty = h.y1 + 118, d = Math.hypot(tx - e.x, ty - e.y), sp = Math.min(v0 * 1.05, 6 + d * 1.5);
          if (d > 1.2 && !(e.held > 0.6)) { const [ax, ay] = weave(S, e, (tx - e.x) / d * sp * dt, (ty - e.y) / d * sp * dt, dt); e.vx = dt ? ax / dt : 0; e.x += ax; e.y += ay; e.sp = sp; e.held = d < 14 && Math.hypot(ax, ay) < sp * dt * 0.4 ? (e.held || 0) + dt : 0; } else { e.stay = true; e.vx = 0; e.sp = 0; ev.push({ herdCall: h, bye: true }); }
        } else {
          e.vx += (e.sd * 62 - e.vx) * Math.min(1, dt * 1.6); e.vy = Math.max(26, e.vy - 16 * dt); const [ax, ay] = weave(S, e, e.vx * dt, e.vy * dt, dt); e.x += ax; e.y += ay; e.sp = Math.hypot(e.vx, e.vy);
          if (e.x < -16 || e.x > 116) e.gone = true;
        }
        continue;
      }
      const wasY = e.y; e.y = at;
      const dy = e.y - S.y;
      if (safe || e.in < 1 || dy < -7) e.round = true; else if (dy > 12 || Math.abs(e.x - S.x) > 12) e.round = false;
      let to = fileX(h, e, at) + (e.lead ? 0 : h.flow * Math.exp(-dy * dy / 2000));
      const near = e.round ? Math.hypot((to - S.x) / 10, dy / 17) : Math.hypot((to - S.x) / 9, dy / 13);
      if (near < 1 && !(S.air > 0)) to += (e.sd || (to < S.x ? -1 : 1)) * (1 - near) * (e.round ? 15 : HERD.lean);
      if (e.shy > S.time) to += e.shySide * 6;
      const was = e.x;
      if (h.band) { const w = herdWay(h, at); if (e.way != null && e.in >= 1) e.x += w - e.way; e.way = w; }
      e.x += (to - e.x) * (1 - Math.exp(-dt * (e.in < 1 ? 1.2 + 2.2 * e.in : 4)));
      if (h.way) { const w = herdWay(h, at), out = along(h.way, at, e.sd < 0 ? 2 : 3) - 1.2; if ((e.x - w) * e.sd < out) e.x = w + e.sd * out; }
      if (Math.abs(at - wasY) < 40) { const x = e.x; e.x = was; e.y = wasY; const [ax, ay] = weave(S, e, x - was, Math.min(at - wasY, v0 * dt * 1.6), dt); e.x += ax; e.y += ay; }
      e.vx += ((dt ? (e.x - was) / dt : 0) - e.vx) * Math.min(1, dt * 9); e.sp = Math.hypot(e.vx, v0);
      if (!h.band && e.off > HERD.ahead + 6 && !e.lead && S.y < h.y1 - 170) { e.off -= span; e.y = S.y + e.off; e.x = fileX(h, e, e.y); e.wrap = (e.wrap || 0) + 1; }
      if (!hit && !e.round && !(S.air > 0) && !S.rail && !(e.met > S.time - 0.7) && Math.abs(dy) < 14 && Math.abs(e.x - S.x) < 12) {
        const b = bodyOf(e, S);
        if (b.d < b.r) {
          e.met = S.time; e.shy = S.time + 0.8; e.shySide = e.x < S.x ? -1 : 1;
          const r = hitAnimal(S, 'elk', { x: b.x, y: b.y }, ev, { vx: e.vx, vy: v0, floor: HERD.knock });
          h.hits = (h.hits || 0) + 1;
          if (r && !r.stay) hit = { fall: r, from: { kind: 'elk', x: b.x, y: b.y } };
        }
      }
    }
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j]; if (a.x == null || b.x == null || a.go || b.go) continue;
      const dx = b.x - a.x, dy = b.y - a.y; if (Math.abs(dx) > 7 || Math.abs(dy) > 15) continue;
      const q = Math.hypot(dx / 7, dy / 15), side = dx < 0 || (dx === 0 && i % 2) ? -1 : 1, s = dy < 0 || (dy === 0 && i % 2) ? -1 : 1;
      if (q < 1) { const push = (1 - q) * dt * 22, w = (1 - q) * dt * 9 * side; if (!a.lead) a.off -= s * push; if (!b.lead) b.off += s * push; a.x -= w; b.x += w; }
      const [g, nx, ny] = between(a, b), in_ = Math.min(0.5 - g, dt * 24); if (in_ > 0) { a.x -= nx * in_ / 2; b.x += nx * in_ / 2; if (!a.lead) a.off -= ny * in_ / 2; if (!b.lead) b.off += ny * in_ / 2; }
    }
  }
  return hit;
}
