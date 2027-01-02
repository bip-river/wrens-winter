
import * as P from './slalompaper.js';
import { LIFE, stopAt } from './slalomlife.js';
import { bodyOn, shape, paint, lastRig, loose, mix, ease as smooth } from './slalombody.js';
import { skiing, falling, lost, stray, RISE } from './slalomposes.js';
import { sprayStep, drawSpray, burst, thump, drawBank } from './slalomspray.js';
import { PUSH, headFloor } from './slalomsetoff.js';

const INK = '#1c1917', NAVY = '#213a5c', POLE = '#675d4f', SHADE = 'rgba(126,150,172,.42)';
export const SKIER = { jacket: '#5e3557', helmet: '#c9a55b', size: 1, heading: 1, counter: 0.5, lean: 0.35, shoulders: 1.95, hips: 1.5 };
const ease = q => q * q * (3 - 2 * q);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const GRACE = { swift: 0.12, rise: 0.5, len: 1 };
const BRAID = { n: 4, len: 2.3, w0: 0.78, w1: 0.32 };
const HAIR = '#5a3b24';

const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16), f = c => Math.max(0, Math.min(255, Math.round(c * k)));
  return '#' + ((f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).padStart(6, '0');
};

const BLEND = 0.22;
const fresh = () => ({ t: -1, vx: 0, pull: 0, side: 0, plant: null, calm: 0, tuck: false, mix: 0,
  pf: 0, ln: 0, flex: 0, tips: null, next: 0, px: null, py: null, wx: 0, wy: 0, rope: null, whip: null, land: null, grab: null,
  look: null, glance: null, skid: 0, skidSide: 0, snow: null, skate: null, wasDown: false, fallV: 0, effort: 0, seen: null, near: null });
const mine = fresh();
export const skierState = fresh;
export function skierStep(S, st = mine) {
  if (st.rope == null && LIFE.act.wait && typeof S.x === 'number') flowStep(S, st, 1 / 60);
  if (S.time === st.t) return st;
  const dt = S.time - st.t;
  if (dt <= 0 || dt > 0.25) { Object.assign(st, fresh(), { t: S.time, vx: S.vx }); return st; }
  flowStep(S, st, dt);
  lifeStep(S, st, dt);
  if (S.down > 0) { Object.assign(st, { t: S.time, vx: S.vx, pull: 0, side: 0, plant: null, calm: 0, tuck: false, mix: 0, pf: 0, ln: 0, flex: 0, tips: null }); return st; }
  const a = (S.vx - st.vx) / dt;
  st.pull += (a - st.pull) * Math.min(1, dt * 10);
  st.pf += (a - st.pf) * Math.min(1, dt * 22);
  const pull = st.pf, edge = 15;
  const side = Math.abs(pull) > edge ? Math.sign(pull) : st.side;
  if (side && side !== st.side && S.speed > 10 && !(S.air > 0)) st.plant = { side, at: S.time };
  const flies = S.air > 0 && (S.gran || !!(S.world && S.world.hill && S.world.hill.on)), straight = Math.abs(S.vx) < 9 && Math.abs(st.pull) < 30 && S.speed > 24 && !flies;
  st.calm = straight ? (st.calm || 0) + dt : 0;
  st.tuck = !flies && (st.tuck ? st.calm > 0 || Math.abs(S.vx) < 14 : st.calm > 0.45);
  st.mix = Math.max(0, Math.min(1, st.mix + (st.tuck ? dt : -dt) / BLEND));
  const k = Math.min(1, dt / Math.max(0.02, GRACE.swift));
  st.ln += (clamp(st.pf / 70, -1, 1) - st.ln) * k;
  st.flex += (clamp(Math.abs(st.pf) / 90, 0, 1) - st.flex) * k;
  poleStep(S, st, dt);
  st.side = side; st.vx = S.vx; st.t = S.time;
  return st;
}
function lifeStep(S, st, dt) {
  const L = LIFE;
  if (!(L.look.head || L.act.glance || L.move.skid || L.move.skate || L.act.snowy || L.breath.show)) return;
  const down = S.down > 0;
  const g = S.gates && S.gates[S.next];
  if (g && typeof S.x === 'number') {
    const gx = g.kind === 'single' ? g.pole + g.pass * 1.5 : g.x, dy = Math.max(6, g.y - S.y);
    const want = Math.atan2(-(gx - S.x), dy);
    st.look = st.look == null ? want : st.look + (want - st.look) * Math.min(1, dt / 0.18);
  }
  if (L.act.glance && !down && typeof S.x === 'number') {
    const last = S.gates && S.gates[S.next - 1];
    if (last && last.state === 2 && last.at != null && last !== st.seen && S.time - last.at < 0.2) {
      st.seen = last;
      const gx = last.kind === 'single' ? last.pole : last.x;
      st.glance = { at: S.time, side: Math.sign(gx - S.x) || 1, k: 1 };
    }
    if (S.back && S.back !== st.behind) { st.behind = S.back; if (S.time - S.back.at < 0.5) st.glance = { at: S.back.at, side: S.back.side, k: 1 }; }
    if (!st.glance || S.time - st.glance.at > 1.2) {
      for (const o of S.obs || []) {
        if (o.hit || o.bend || Math.abs(o.y - S.y) > 0.9 || (o.kind !== 'tree' && o.kind !== 'rock' && o.kind !== 'birch')) continue;
        const gap = Math.abs(o.x - S.x) - (o.r || 1.5) - 1.6;
        if (gap > 0 && gap < 1.6 && o !== st.near && S.speed > 20) { st.near = o; st.glance = { at: S.time + 0.1, side: Math.sign(o.x - S.x) || 1, k: 0.75 }; break; }
      }
    }
  }
  if (L.move.skid && !down && !(S.air > 0)) {
    const sat = Math.max(0, Math.min(1, (Math.abs(st.pf) - 262) / 30)), ask = typeof S.tx === 'number' ? Math.max(0, Math.min(1, (Math.abs(S.tx - S.x) - 9) / 10)) : 0;
    const across = (S.world && S.world.across) || 0;
    const want = Math.max(sat * ask * Math.min(1, (S.speed || 0) / 12), Math.min(1, (S.pivot || 0) * 1.4), Math.abs(across));
    st.skid += (want - st.skid) * Math.min(1, dt / (want > st.skid ? 0.06 : 0.22));
    if (want > 0.05) st.skidSide = Math.sign(across || st.pf);
  } else st.skid = Math.max(0, st.skid - dt * 4);
  if (L.move.skate && S.skates && S.skates.length) {
    const k = S.skates[S.skates.length - 1];
    if (k.t !== (st.skate && st.skate.t) && S.time - k.t < 0.1) st.skate = { t: k.t, at: S.time, dir: k.dir };
  }
  if (L.move.skate && S.started && S.mode !== 'open' && !down) {
    const i = PUSH.steps.findIndex(a => S.time >= a && S.time < a + 0.12);
    if (i === 0 && !(st.skate && st.skate.t === -1)) st.first = Math.abs(S.vx) > 5 ? Math.sign(S.vx) : -1;
    if (i >= 0 && !(st.skate && st.skate.t === -1 - i)) st.skate = { t: -1 - i, at: S.time, dir: (i % 2 ? -1 : 1) * (st.first || -1) };
    if (i >= 0 && st.skate.at === S.time && typeof S.x === 'number') (st.marks || (st.marks = [])).push({ x: S.x, y: S.y, dir: st.skate.dir });
  }
  if (st.wasDown && !down && L.act.snowy) st.snow = { at: S.time, k: Math.max(0.35, Math.min(1, (st.fallV || 30) / 55)), seed: Math.floor(S.time * 7) };
  { const p = S.world && S.world.pelted; if (p != null && st.pelt !== p && S.time - p < 0.2) { st.pelt = p; if (L.act.snowy) st.snow = { at: S.time, k: 0.9, seed: 3, pelt: S.world.peltSide || 1 }; } }
  if (down && S.fall) st.fallV = S.fall.v || st.fallV;
  st.wasDown = down;
  const sk = st.skate && S.time - st.skate.at < 0.6 ? 0.5 : 0;
  const work = down ? 0.7 : Math.min(1, 0.22 * Math.min(1, (S.speed || 0) / 60) + 0.55 * Math.min(1, Math.abs(st.pf) / 110) + sk + 0.3 * st.skid);
  st.effort += (work - st.effort) * Math.min(1, dt / 1.5);
}
const TRAIL = [3.1, -2.6], REACH = [2.6, 3.0], TOUCH = [2.5, 3.9];
function poleStep(S, st, dt) {
  if (!st.tips) st.tips = [[-TRAIL[0], TRAIL[1]], [TRAIL[0], TRAIL[1]]];
  if (Math.abs(st.ln) > 0.06) st.next = -Math.sign(st.ln);
  const next = st.calm > 0.2 ? 0 : st.next || 0, out = clamp(1 - Math.abs(st.pf) / 70 * 1.6, 0, 1);
  st.tips.forEach((tip, i) => {
    const sd = i ? 1 : -1, pl = st.plant && st.plant.side === sd && S.time - st.plant.at < PLANT ? S.time - st.plant.at : -1;
    let to, tau;
    if (pl >= 0) { to = [sd * TOUCH[0], TOUCH[1] - 2.6 * (pl / PLANT)]; tau = pl < 0.06 ? 0.045 : 0.012; }
    else {
      const r = sd === next ? ease(out) * 0.75 : 0;
      to = [sd * (TRAIL[0] + (REACH[0] - TRAIL[0]) * r), TRAIL[1] + (REACH[1] - TRAIL[1]) * r]; tau = 0.11;
    }
    const q = Math.min(1, dt / tau);
    tip[0] += (to[0] - tip[0]) * q; tip[1] += (to[1] - tip[1]) * q;
  });
}
function flowStep(S, st, dt) {
  const F = BRAID;
  const hx = typeof S.x === 'number' ? S.x : (st.px ?? 0) + S.vx * dt, hy = typeof S.y === 'number' ? S.y : (st.py ?? 0) + S.speed * dt;
  const jump = st.px == null || Math.hypot(hx - st.px, hy - st.py) > 25;
  const vx = jump ? 0 : (hx - st.px) / dt, vy = jump ? 0 : (hy - st.py) / dt;
  st.wx += (vx - st.wx) * Math.min(1, dt * 8); st.wy += (vy - st.wy) * Math.min(1, dt * 8);
  st.px = hx; st.py = hy;
  if (S.landAt != null && S.landAt !== st.land) { st.land = S.landAt; if (S.time - S.landAt < 0.1) st.whip = { at: S.time, k: 1 }; }
  if (S.grabAt != null && S.grabAt !== st.grab) { st.grab = S.grabAt; if (S.time - S.grabAt < 0.1) st.whip = { at: S.time, k: 0.7 }; }
  const sz = 1.4 * SKIER.size * (LIFE.look.size || 1), seg = F.len * GRACE.len / F.n * sz;
  const v = Math.hypot(st.wx, st.wy), ux = v > 0.5 ? -st.wx / v : 0, uy = v > 0.5 ? -st.wy / v : -1;
  const head = -Math.atan2(S.vx, Math.max(headFloor(S), S.speed)) * SKIER.heading * (1 - SKIER.counter);
  const back = S.down > 0 ? 0 : -0.2 + (st.mix || 0) * 1.4;
  const side = LIFE.move.lean ? (st.ln || 0) * LEAN_BODY * LIFE.move.lean * (1 - 0.7 * (st.mix || 0)) : -(st.ln || 0) * SKIER.lean;
  const ax = hx + (Math.sin(-head) * back + side) * sz, ay = hy + Math.cos(head) * back * sz;
  if (jump || !st.rope || st.rope.length !== F.n + 1) st.rope = Array.from({ length: F.n + 1 }, (_, i) => [ax + ux * seg * i, ay + uy * seg * i]);
  const p = st.rope, still = S.down > 0 ? 0 : clamp(v / 38, 0, 1), L = seg * (0.35 + 0.65 * still);
  const stiff = Math.min(1, dt * (2 + 9 * still));
  p[0][0] = ax; p[0][1] = ay;
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1], b = p[i];
    b[0] += (a[0] + ux * L - b[0]) * stiff; b[1] += (a[1] + uy * L - b[1]) * stiff;
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    b[0] = a[0] + dx / d * L; b[1] = a[1] + dy / d * L;
  }
}
export function skierMoved(st, d) {
  if (st.py != null) st.py += d; for (const p of st.rope || []) p[1] += d; for (const m of st.marks || []) m.y += d;
  const hill = 1.4 * SKIER.size * (LIFE.look.size || 1); for (const L of [st.snowfly, st.tress]) for (const p of L || []) if (typeof p.y === 'number') p.y += d / hill;
}
const PLANT = 0.32;
const LEAN_BODY = 1.1, LEAN_SKIS = 0.85;
const PANTS = '#4a5470', BOOT = '#2f3238';

export function drawSkier(g, u, info) {
  const k = SKIER, lift = info.lift || 0, rise = info.rise || 1;
  const cast = info.cast || 1;
  u *= k.size * (LIFE.look.size || 1);
  const life = LIFE.look.arms || LIFE.look.skis || LIFE.look.legs || LIFE.look.head || LIFE.look.build || LIFE.move.lean || LIFE.move.stance || LIFE.move.skid || LIFE.move.skate || LIFE.move.air || LIFE.act.wait || LIFE.act.glance || LIFE.act.snowy || LIFE.act.stop;
  const stp = LIFE.act.stop && info.stop && !info.down ? info.stop : null;
  const TK = info.trick || null;
  const head = -Math.atan2(info.vx, Math.max(info.floor || 20, info.speed)) * k.heading * (stp ? 1 - stp.k : 1) + (TK && TK.spin ? TK.spin : 0) + (TK && TK.skiA ? TK.skiA : 0);
  if (stp && !info.green && !info.ownSnow) stopMarks(g, u, stp, head);
  if (bodyOn()) return drawReal(g, u, info, { head, stp, TK, lift, rise, cast });
  const sh = info.shade === undefined ? null : info.shade;
  if ((!sh || sh.alpha > 0.02) && !info.noCast) {
    const ox = sh ? Math.sin(sh.a) * 1.5 * sh.k : 1.1, oy = sh ? Math.cos(sh.a) * 1.5 * sh.k : 1.0;
    g.save(); if (sh) g.globalAlpha *= Math.min(1, sh.alpha);
    g.fillStyle = SHADE;
    if (LIFE.look.shadow && !info.down) {
      const st0 = info.st || mine, ins = st0.ln || 0, sp = st0.mix > 0.5 ? 0.75 : 1.05;
      const bx = LIFE.move.lean ? ins * LEAN_BODY * LIFE.move.lean : 0, kx = LIFE.move.lean ? -ins * LEAN_SKIS * LIFE.move.lean : 0;
      g.translate((ox * 0.6 + lift * 2.4 * rise * cast) * u, (oy * 0.6 + lift * 4.2 * rise * cast) * u);
      g.rotate(head - (stp ? stp.side * 1.45 * stp.k : 0));
      g.globalAlpha *= 0.55;
      for (const sd of [-1, 1]) { g.beginPath(); g.ellipse((kx + sd * sp) * u, 0.3 * u, 0.36 * u, 3.9 * u, 0, 0, 7); g.fill(); }
      g.globalAlpha /= 0.55;
      const bw = 2.1 - 0.5 * (LIFE.look.build || 0);
      g.beginPath(); g.ellipse(bx * u, 0.4 * u, bw * u, 1.4 * u, 0, 0, 7); g.fill();
    } else {
      g.beginPath(); g.ellipse((ox + lift * 2.4 * rise * cast) * u, (oy + lift * 4.2 * rise * cast) * u, 2.6 * u, 1.5 * u, sh ? -sh.a + 0.83 : 0, 0, 7); g.fill();
    }
    g.restore();
  }
  if (lift) { g.translate(0, -lift * 1.6 * rise * u); g.scale(1 + lift * 0.28 * Math.sqrt(rise), 1 + lift * 0.28 * Math.sqrt(rise)); }
  g.save();
  let strip = (x0, y0, x1, y1, w, color) => P.layer(g, u, () => {
    const a = Math.atan2(y1 - y0, x1 - x0), dx = Math.sin(a) * w / 2, dy = -Math.cos(a) * w / 2;
    g.moveTo((x0 + dx) * u, (y0 + dy) * u); g.lineTo((x1 + dx) * u, (y1 + dy) * u); g.lineTo((x1 - dx) * u, (y1 - dy) * u); g.lineTo((x0 - dx) * u, (y0 - dy) * u); g.closePath();
  }, 'base', color, 0.5);
  let blob = (x, y, rx, ry, color, kind = 'accent', lf = 0.3) => P.layer(g, u, () => g.ellipse(x * u, y * u, rx * u, ry * u, 0, 0, 7), kind, color, lf);
  const flat = blob, flatStrip = strip;
  blob = (x, y, rx, ry, color, kind = 'accent', lf = 0.3) => {
    if (color === INK) {
      flat(x, y, rx, ry, '#2a2c33', kind, lf);
      g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse((x - rx * 0.25) * u, (y - ry * 0.1) * u, rx * 0.45 * u, ry * 0.55 * u, 0, 0, 7); g.fill();
      return;
    }
    if (color === '#ffffff' || color === POLE) return flat(x, y, rx, ry, color, kind, lf);
    const r = Math.max(rx, ry) * u, gr = g.createRadialGradient((x - rx * 0.4) * u, (y - ry * 0.45) * u, 0, x * u, y * u, r * 1.15);
    if (!gr) return flat(x, y, rx, ry, color, kind, lf);
    gr.addColorStop(0, shade(color, 1.45)); gr.addColorStop(0.5, color); gr.addColorStop(1, shade(color, 0.7));
    flat(x, y, rx, ry, gr, kind, lf);
  };
  strip = (x0, y0, x1, y1, w, color) => {
    const a = Math.atan2(y1 - y0, x1 - x0), nx = Math.sin(a), ny = -Math.cos(a);
    if (color === INK && w >= 0.6) {
      flatStrip(x0, y0, x1, y1, w, '#2a2c33');
      g.lineCap = 'butt';
      g.strokeStyle = shade(k.helmet, 0.95); g.lineWidth = 0.14 * u;
      g.beginPath(); g.moveTo((x0 + (x1 - x0) * 0.08) * u, (y0 + (y1 - y0) * 0.08) * u); g.lineTo((x0 + (x1 - x0) * 0.92) * u, (y0 + (y1 - y0) * 0.92) * u); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 0.09 * u;
      const e = Math.sign(nx || 1) * w * 0.38, ex = nx * e, ey = ny * e;
      g.beginPath(); g.moveTo((x0 + ex) * u, (y0 + ey) * u); g.lineTo((x1 + ex) * u, (y1 + ey) * u); g.stroke();
      return;
    }
    if (color === POLE) {
      g.lineCap = 'round';
      g.strokeStyle = 'rgba(30,50,80,.22)'; g.lineWidth = 0.22 * u; g.beginPath(); g.moveTo((x0 + 0.25) * u, (y0 + 0.3) * u); g.lineTo((x1 + 0.25) * u, (y1 + 0.3) * u); g.stroke();
      g.strokeStyle = '#8f969f'; g.lineWidth = 0.2 * u; g.beginPath(); g.moveTo(x0 * u, y0 * u); g.lineTo(x1 * u, y1 * u); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 0.07 * u; g.beginPath(); g.moveTo((x0 - 0.05) * u, y0 * u); g.lineTo((x1 - 0.05) * u, y1 * u); g.stroke();
      g.strokeStyle = '#1f2125'; g.lineWidth = 0.34 * u; g.beginPath(); g.moveTo(x0 * u, y0 * u); g.lineTo((x0 + (x1 - x0) * 0.16) * u, (y0 + (y1 - y0) * 0.16) * u); g.stroke();
      const bx = x0 + (x1 - x0) * 0.9, by = y0 + (y1 - y0) * 0.9;
      g.strokeStyle = 'rgba(31,33,37,.8)'; g.lineWidth = 0.09 * u; g.beginPath(); g.arc(bx * u, by * u, 0.26 * u, 0, 7); g.stroke();
      return;
    }
    flatStrip(x0, y0, x1, y1, w, color);
  };
  const helmetTop = (hy, color) => {
    blob(0, hy, 0.95, 0.95, color, 'accent', 0.4);
    if (color === '#c9a55b') for (const [x, w, c] of [[-0.19, 0.07, '#b9402f'], [0.19, 0.07, '#b9402f'], [0, 0.26, '#f4ead6']]) { g.fillStyle = c; g.fillRect((x - w / 2) * u, (hy - 0.9) * u, w * u, 1.5 * u); }
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-0.35 * u, (hy - 0.35) * u, 0.22 * u, 0.14 * u, -0.6, 0, 7); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 0.08 * u; g.lineCap = 'round';
    g.beginPath(); for (const x of [-0.4, 0.4]) { g.moveTo(x * u, (hy - 0.55) * u); g.lineTo(x * u, (hy + 0.05) * u); } g.stroke();
    g.strokeStyle = NAVY; g.lineWidth = 0.22 * u; g.beginPath(); g.ellipse(0, hy * u, 0.92 * u, 0.92 * u, 0, 0.15, Math.PI - 0.15); g.stroke();
    const lg = g.createLinearGradient(-0.7 * u, 0, 0.7 * u, 0);
    if (!lg) return;
    lg.addColorStop(0, '#f2a33a'); lg.addColorStop(0.55, '#c8504a'); lg.addColorStop(1, '#5b3a8a');
    g.fillStyle = lg; g.beginPath(); g.ellipse(0, (hy + 0.72) * u, 0.72 * u, 0.26 * u, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-0.3 * u, (hy + 0.66) * u, 0.18 * u, 0.06 * u, 0, 0, 7); g.fill();
  };
  const glove = (x, y, color) => { blob(x, y, 0.45, 0.45, shade(color, 0.6)); blob(x, y + 0.08, 0.34, 0.34, '#2b2d33', 'accent', 0.1); };
  const f = info.fall, look = f && f.how ? f.how : f && f.hard ? 'yard' : 'sit';
  const standing = info.down && info.p > 0.55;
  const s = info.st || mine;
  if (info.down && f && f.gear && f.gear.length) strewn();
  if (info.down && !standing) {
    const p = info.p || 0, kq = f && f.how ? clamp((p - 0.3) / 0.1, 0, 1) : 0;
    if (kq < 1) { g.save(); g.globalAlpha *= 1 - kq; alive(); fallen(look); g.restore(); }
    if (kq > 0) { g.save(); g.globalAlpha *= kq; kneel(clamp((p - 0.3) / 0.25, 0, 1)); g.restore(); }
    g.restore(); return;
  }
  if (standing) {
    const q = (info.p - 0.55) / 0.45, step = Math.sin(q * Math.PI * 6) * 0.35;
    if (f && f.how) g.rotate((Math.sign(f.dx || f.vx) || 1) * Math.PI / 2 * (1 - ease(Math.min(1, q * 1.7))));
    for (const [x, d] of [[-1.1, step], [1.1, -step]]) { strip(x, -3.3 + d, x, 3.9 + d, 0.7, INK); blob(x, 4.1 + d, 0.36, 0.42, INK, 'base', 0.5); }
    for (const sd of [-1, 1]) strip(sd * 1.9, 1.3, sd * 2.8, 3.0, 0.28, POLE);
    blob(0, -0.2, 1.4, 1.1, shade(k.jacket, 0.7), 'base', 0.4);
    blob(0, 0.4, 2.15, 1.25, k.jacket, 'base', 0.6);
    blob(-1.9, 1.3, 0.45, 0.45, shade(k.jacket, 0.55)); blob(1.9, 1.3, 0.45, 0.45, shade(k.jacket, 0.55));
    blob(0, 0.7, 0.95, 0.95, k.helmet, 'accent', 0.4);
    flow();
    g.restore();
    return;
  }
  const wb = info.wob, we = wb ? info.time - wb.at : -1;
  const wk = wb && we >= 0 && we < wb.dur ? { style: wb.style, side: wb.side || 1, a: wb.amp * (1 - we / wb.dur) * (1 - we / wb.dur) * (wb.in ? smooth(Math.min(1, we / wb.in)) : 1), e: we, q: we / wb.dur } : null;
  if (wk) {
    const { style, side, a, e } = wk, amp = wb.amp, swing = Math.sin(e * Math.PI * 2 * 2.8);
    const jolt = e < 0.12 ? Math.sin((e / 0.12) * Math.PI) * Math.min(1, amp * 1.6) : 0;
    if (jolt) g.scale(1 + 0.07 * jolt, 1 - 0.12 * jolt);
    const spring = (t0, k = 6, w = 8) => (e < t0 ? e / t0 : Math.exp(-(e - t0) * k) * Math.cos((e - t0) * w));
    if (style === 'quiver') g.rotate(Math.sin(e * 46) * 0.09 * Math.max(0.35, a / 0.3) + Math.sin(e * 17) * 0.03 * a);
    else if (style === 'rock') g.rotate(side * Math.sin(e * Math.PI * 2 * (3.2 - 1.2 * wk.q)) * 0.34 * a);
    else if (style === 'twist') g.rotate(side * 0.85 * amp * spring(0.12, 4.5, 9));
    else if (style === 'ski') g.rotate(-side * 0.16 * amp * spring(0.08, 5, 10) + swing * 0.08 * a);
    else if (style === 'hand') { const h = spring(0.1, 3.5, 6); g.translate(side * 0.9 * amp * Math.max(0, h) * u, 0.2 * a * u); g.rotate(side * 0.28 * amp * h); }
    else if (style === 'back') { const h = spring(0.1, 4, 8); g.translate(0, -0.5 * amp * h * u); g.rotate(swing * 0.1 * a); }
  } else if (info.stumble) {
    const a = info.time - info.stumble.at;
    if (a >= 0 && a < 0.45) g.rotate(Math.sin(a * 28) * 0.22 * (1 - a / 0.45) * info.stumble.side);
  }
  const plant = s.plant && info.time - s.plant.at < PLANT ? s.plant : null;
  const round = TK ? (TK.spin || 0) + (TK.skiA || 0) : 0, body = -(head - round) * k.counter;
  const frame = g.getTransform ? g.getTransform() : null;
  let flowed = false;
  if (life) gposeLife(ease(s.mix)); else gpose(ease(s.mix), 1);
  if (!flowed) flow();
  g.restore();
  function flow() {
    const F = BRAID, p = s.rope;
    if (info.down) return;
    if (!p || s.px == null) return;
    const sz = 1.4 * k.size, v = Math.hypot(s.wx, s.wy), fast = clamp(v / 60, 0, 1);
    const air = lift > 0 ? 1 : 0;
    const wh = s.whip && info.time - s.whip.at < 0.5 ? s.whip.k * (1 - (info.time - s.whip.at) / 0.5) : 0;
    const amp = (0.06 + 0.2 * fast) * (1 + 0.8 * air) + 0.9 * wh, w = 9 + 16 * fast - 4 * air;
    const pts = p.map(([x, y], i) => [(x - s.px) / sz, (y - s.py) / sz, i / (p.length - 1)]);
    const out = pts.map(([x, y, q], i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      const f = amp * q * q * Math.sin(info.time * w - i * 1.25) * 0.35;
      return [x - dy / d * f, y + dx / d * f, q];
    });
    const width = q => (F.w0 + (F.w1 - F.w0) * q) / 2;
    const ribbon = () => {
      const L = [], R = [];
      out.forEach(([x, y, q], i) => {
        const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, h = width(q);
        L.push([x - dy / d * h, y + dx / d * h]); R.push([x + dy / d * h, y - dx / d * h]);
      });
      const all = L.concat(R.reverse());
      g.moveTo(all[0][0] * u, all[0][1] * u);
      for (let i = 1; i < all.length; i++) g.lineTo(all[i][0] * u, all[i][1] * u);
      g.closePath();
    };
    P.layer(g, u, ribbon, 'accent', HAIR, 0.35 + 0.4 * lift);
    g.strokeStyle = 'rgba(255,230,200,.35)'; g.lineWidth = 0.09 * u; g.lineCap = 'round';
    g.beginPath();
    for (let i = 1; i < out.length; i++) {
      const [x0, y0] = out[i - 1], [x1, y1] = out[i], dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1, h = width(out[i][2]) * 0.8;
      for (const f of [0.3, 0.75]) { const x = x0 + dx * f, y = y0 + dy * f; g.moveTo((x - dy / d * h) * u, (y + dx / d * h) * u); g.lineTo((x + dy / d * h + dx / d * 0.15) * u, (y - dx / d * h + dy / d * 0.15) * u); }
    }
    g.stroke();
    const e = out[out.length - 1];
    blob(e[0], e[1], 0.22, 0.22, k.jacket, 'accent', 0.1);
  }
  function strewn() {
    const back = info.back || { x: 0, y: 0 }, slid = info.slid ?? 1, p = info.p || 0;
    const keep = 1 - ease(clamp((p - 0.1) / 0.45, 0, 1));
    for (const q of f.gear) {
      if (slid < q.at) continue;
      const along = 1 - q.at, x = (back.x * along + q.off * 0.5) * keep + (q.off > 0 ? 1.4 : -1.4) * (1 - keep), y = back.y * along * keep;
      const L = q.what === 'ski' ? 7.2 : 5.2, c = Math.cos(q.a) / 2, sn = Math.sin(q.a) / 2;
      if (keep > 0.95) { g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(x * u, (y + 0.4) * u, 1.3 * u, 0.7 * u, q.a, 0, 7); g.fill(); }
      strip(x - c * L, y - sn * L, x + c * L, y + sn * L, q.what === 'ski' ? 0.7 : 0.28, q.what === 'ski' ? INK : POLE);
    }
  }
  function alive() {
    if (!f || !f.how) return;
    const slid = info.slid ?? 1, e = info.time - f.at, stop = e - (f.t || 0);
    if (slid < 1) {
      const go = 1 - slid;
      g.fillStyle = 'rgba(255,255,255,.85)';
      for (let i = 0; i < 6; i++) {
        const a = -0.9 + i * 0.36, r = (0.45 + 0.35 * go) * (0.8 + 0.4 * Math.sin(i * 2.1 + e * 9));
        g.beginPath(); g.arc(Math.sin(a) * 2.6 * u, (3.2 + Math.cos(a) * 0.8 - go * 0.3) * u, r * u, 0, 7); g.fill();
      }
      g.rotate(Math.sin(e * 11) * 0.06 * go);
    } else if (stop < 0.3) {
      const q = stop / 0.3;
      g.scale(1 + 0.05 * Math.sin(q * Math.PI) * (1 - q), 1 - 0.07 * Math.sin(q * Math.PI) * (1 - q));
    } else {
      const b = Math.sin(info.time * 2.6) * 0.018;
      g.scale(1 + b, 1 + b * 0.6);
    }
  }
  function kneel(q) {
    const side = Math.sign(f.dx || f.vx) || 1, skisOn = f.gear ? 2 - f.gear.filter(x => x.what === 'ski').length : 2;
    const r = 0.84 + 0.16 * ease(q), sway = Math.sin(info.time * 5) * 0.04 * (1 - q);
    g.rotate(sway);
    for (let i = 0; i < Math.max(1, skisOn); i++) { const y = 1.3 + i * 0.9; strip(-3.4 * side, y, 3.4 * side, y + 0.15, 0.7, INK); blob(3.6 * side, y + 0.15, 0.42, 0.36, INK, 'base', 0.4); }
    strip(-1.5 * side, -0.4 * r, -2.6 * side, -2.4, 0.28, POLE);
    g.save(); g.scale(r, r);
    blob(0, 0.2, 1.7, 1.15, shade(k.jacket, 0.72), 'base', 0.4);
    blob(0, 0.5, 1.95, 1.2, k.jacket, 'base', 0.55);
    glove(-1.6 * side, -0.4, k.jacket); glove(1.3 * side, 1.1, k.jacket);
    helmetTop(0.4 + 0.3 * q, k.helmet);
    g.restore();
  }
  function fallen(look) {
    const side = Math.sign(f.dx || f.vx) || 1, p = info.p || 0, back = info.back || { x: 0, y: 0 };
    const slid = info.slid ?? 1, skisOn = f.gear ? 2 - f.gear.filter(q => q.what === 'ski').length : 2;
    if (f.how) {
      const sp = f.spin || 0;
      g.rotate(sp * (1 - (1 - slid) * (1 - slid)));
      if (look === 'tumble' && slid < 1) {
        const roll = slid * Math.abs(sp) * 2.2, c = Math.cos(roll);
        g.scale(0.5 + 0.5 * Math.abs(c), 1);
        blob(0, 0, 1.9, 1.7, c > 0 ? k.jacket : shade(k.jacket, 0.7), 'base', 0.5);
        if (c > 0) blob(0, 1.2, 0.95, 0.95, k.helmet, 'accent', 0.3);
        for (const sd of [-1, 1]) blob(sd * 1.5, -0.4 + Math.sin(roll + sd) * 0.6, 0.5, 0.5, shade(k.jacket, 0.55));
        if (skisOn) strip(-2.6, -2.2 * Math.sin(roll), 2.6, 2.2 * Math.sin(roll), 0.7, INK);
        g.fillStyle = 'rgba(255,255,255,.85)';
        for (let i = 0; i < 7; i++) { const a = roll * 1.3 + i * 0.9; g.beginPath(); g.arc(Math.cos(a) * 2.6 * u, Math.sin(a) * 2.4 * u, (0.35 + 0.25 * Math.sin(i * 3 + roll)) * u, 0, 7); g.fill(); }
        return;
      }
      if (look === 'side' || look === 'spin') {
        const sd = side;
        for (let i = 0; i < skisOn; i++) { const y = 1.4 + i * 0.85; strip(-3.8 * sd, y, 3.4 * sd, y - 0.5, 0.7, INK); blob(3.6 * sd, y - 0.5, 0.42, 0.36, INK, 'base', 0.4); }
        strip(-1.6 * sd, -0.2, -3.4 * sd, -1.8, 0.6, k.jacket); glove(-3.5 * sd, -1.9, k.jacket);
        strip(-0.2 * sd, -0.6, -3.6 * sd, -2.5, 0.28, POLE);
        blob(0.9 * sd, 0.4, 1.7, 1.25, shade(k.jacket, 0.75), 'base', 0.4);
        blob(-0.8 * sd, -0.1, 1.9, 1.3, k.jacket, 'base', 0.5);
        blob(-2.6 * sd, -0.3, 0.95, 0.95, k.helmet, 'accent', 0.3);
        return;
      }
      if (look === 'bounce') {
        for (const sd of [-1, 1]) if (skisOn > (sd < 0 ? 0 : 1)) { strip(sd * 0.8, 0.6, sd * 2.4, 6.8, 0.7, INK); blob(sd * 2.45, 7, 0.36, 0.42, INK, 'base', 0.5); }
        for (const sd of [-1, 1]) { strip(sd * 1.7, -0.4, sd * 3.9, -1.6, 0.28, POLE); glove(sd * 1.8, -0.3, k.jacket); }
        blob(0, -0.9, 1.6, 1.2, shade(k.jacket, 0.7), 'base', 0.4);
        blob(0, -0.3, 2.0, 1.2, k.jacket, 'base', 0.5);
        blob(0, 0.6, 0.95, 0.95, k.helmet, 'accent', 0.3);
        return;
      }
      if (look === 'tumble') {
        for (const sd of [-1, 1]) { strip(sd * 0.7, -1.2, sd * 1.6, -3.8, 0.75, shade(k.jacket, 0.45)); strip(sd * 1.2, 0.7, sd * 3.1, 2.1, 0.6, k.jacket); glove(sd * 3.2, 2.2, k.jacket); }
        if (skisOn) { strip(1.2, -3.0, 2.6, -8.6, 0.7, INK); }
        blob(0, 0, 1.7, 2.0, k.jacket, 'base', 0.4);
        blob(0, 2.2, 0.95, 0.95, k.helmet, 'accent', 0.3);
        return;
      }
      if (look === 'face') {
        g.rotate(-side * 0.25);
        if (skisOn) for (const sd of [-1, 1].slice(0, skisOn)) { strip(sd * 0.9, -2.6, sd * 1.4, -9.4, 0.7, INK); blob(sd * 1.45, -9.6, 0.36, 0.42, INK, 'base', 0.5); }
        strip(-0.6, -1.0, -1.1, -3.0, 0.75, shade(k.jacket, 0.45)); strip(0.6, -1.0, 1.2, -2.8, 0.75, shade(k.jacket, 0.45));
        strip(-1.2, 0.5, -3.0, 1.4, 0.6, k.jacket); strip(1.2, 0.5, 2.9, 0.9, 0.6, k.jacket);
        blob(0, 0, 1.6, 1.9, k.jacket, 'base', 0.4);
        blob(0, 2.0, 0.95, 0.95, k.helmet, 'accent', 0.3);
        return;
      }
    }
    if (look === 'yard') {
      const keep = 1 - ease(Math.min(1, p / 0.55));
      [[0.15, 'ski', 0.9], [0.4, 'pole', -0.5], [0.65, 'ski', 2.2], [0.9, 'pole', 1.4]].forEach(([at, what, a], i) => {
        const x = back.x * at * keep + (i % 2 ? -1.4 : 1.4) * (1 - keep), y = back.y * at * keep, c = Math.cos(a) / 2, sn = Math.sin(a) / 2;
        const L = what === 'ski' ? 7.2 : 5.2;
        strip(x - c * L, y - sn * L, x + c * L, y + sn * L, what === 'ski' ? 0.7 : 0.28, what === 'ski' ? INK : POLE);
      });
      g.rotate(-side * 0.35);
      strip(-0.6, -1.0, -1.1, -3.0, 0.75, shade(k.jacket, 0.45)); strip(0.6, -1.0, 1.2, -2.8, 0.75, shade(k.jacket, 0.45));
      strip(-1.2, 0.5, -3.0, 1.4, 0.6, k.jacket); strip(1.2, 0.5, 2.9, 0.9, 0.6, k.jacket);
      blob(0, 0, 1.6, 1.9, k.jacket, 'base', 0.4);
      blob(0, 2.0, 0.95, 0.95, k.helmet, 'accent', 0.3);
      return;
    }
    for (const y of [1.0, 1.9]) { strip(-3.4 * side, y, 3.4 * side, y + 0.2, 0.7, INK); blob(3.6 * side, y + 0.2, 0.42, 0.36, INK, 'base', 0.4); }
    strip(-2.4 * side, -0.4, -3.6 * side, 1.8, 0.28, POLE);
    blob(2.6 * side, -0.8, 0.3, 0.3, POLE, 'base', 0.8);
    blob(0, -0.2, 1.8, 1.3, k.jacket, 'base', 0.4);
    blob(-1.7 * side, 0.2, 0.45, 0.45, shade(k.jacket, 0.55));
    blob(0, -1.5, 0.95, 0.95, k.helmet, 'accent', 0.3);
  }
  function gpose(m, alpha) {
    const lerp = (a, b) => a + (b - a) * m;
    g.save(); g.globalAlpha *= alpha;
    g.rotate(head);
    const ins = s.ln || 0;
    const lead = (1 - m) * 0.5, sx = lerp(1.1, 0.7), t0 = lerp(-3.3, -3.8), t1 = lerp(3.9, 4.4);
    for (const sd of [-1, 1]) {
      const d = lead * Math.max(0, ins * sd);
      const kick = wk && wk.style === 'ski' && sd === -wk.side ? Math.min(1, wk.e / 0.1) * wk.a : 0;
      const tip = wk && wk.style === 'back' ? 0.5 * wk.a : 0;
      if (kick) {
        g.save(); g.translate(sd * (sx + 0.9 * kick) * u, 0.3 * u); g.rotate(sd * 0.7 * kick);
        g.fillStyle = SHADE; g.beginPath(); g.ellipse(0.9 * kick * u, 1.4 * kick * u, 0.5 * u, 3.6 * u, 0, 0, 7); g.fill();
        strip(0, t0 + d - 0.3, 0, t1 + d - 0.3, 0.7, INK); blob(0, t1 - 0.1 + d, 0.36, 0.42, INK, 'base', 0.5);
        g.restore();
        continue;
      }
      strip(sd * sx, t0 + d, sd * sx, t1 + d, 0.7, INK);
      blob(sd * sx, t1 + 0.2 + d, 0.36 + tip * 0.3, 0.42 + tip * 0.3, INK, 'base', 0.5 + tip);
    }
    g.rotate(body);
    g.translate(-ins * k.lean * u, 0);
    const tips = s.tips || null;
    for (const sd of [-1, 1]) {
      const hx = sd * lerp((k.shoulders || 2.15) - 0.25, 1.0), hy = lerp(1.3, 1.9);
      let tx, ty, touch = false;
      if (tips) { tx = tips[sd > 0 ? 1 : 0][0]; ty = tips[sd > 0 ? 1 : 0][1]; touch = plant && plant.side === sd; }
      else if (plant && plant.side === sd) { tx = sd * 2.5; ty = 3.9; touch = true; }
      else { tx = sd * 3.1; ty = -2.6; }
      tx = lerp(tx, sd * 1.7); ty = lerp(ty, -3.6);
      if (wk && wk.style !== 'quiver') {
        const out = Math.min(1, wk.a * 1.6) * (wk.style === 'hand' && sd === wk.side ? 0 : 1);
        const [ax, ay] = wk.style === 'back' ? [sd * 2.6, 4.8] : [sd * (4.4 + 0.8 * Math.sin(wk.e * 17 + sd)), 0.6 + 1.2 * Math.sin(wk.e * 11 + sd * 2)];
        tx += (ax - tx) * out; ty += (ay - ty) * out;
      }
      strip(hx, hy, tx, ty, 0.28, POLE);
      if (touch && m < 0.5) blob(tx, ty + 0.1, 0.45, 0.3, '#ffffff', 'accent', 0);
    }
    const fl = s.flex || 0, up = 1 + GRACE.rise * 0.16 * (0.5 - fl) * (1 - m), fwd = GRACE.rise * 0.9 * fl * (1 - m);
    g.scale(up, up);
    blob(0, lerp(-0.2, 0.1), lerp(k.hips || 1.4, 1.5), lerp(1.1, 2.1), shade(k.jacket, lerp(0.7, 1)), 'base', 0.4);
    blob(0, lerp(0.4, 0.1) + fwd * 0.5, lerp(k.shoulders || 2.15, 1.5), lerp(1.25, 2.1), k.jacket, 'base', 0.6);
    if (m > 0.02) { g.save(); g.globalAlpha *= m; for (const x of [-0.75, 0.55]) P.layer(g, u, () => g.rect(x * u, -1.5 * u, 0.2 * u, 2.9 * u), 'accent', '#f3f1ea', 0.1); g.restore(); }
    if (m < 0.98) {
      g.save(); g.globalAlpha *= 1 - m; g.strokeStyle = 'rgba(243,241,234,.85)'; g.lineWidth = 0.24 * u; g.lineCap = 'round';
      g.beginPath(); g.ellipse(0, (0.4 + fwd * 0.5) * u, ((k.shoulders || 2.15) - 0.4) * u, 0.95 * u, 0, Math.PI + 0.45, 2 * Math.PI - 0.45); g.stroke(); g.restore();
    }
    const arm = (k.shoulders || 2.15) - 0.25;
    for (const sd of [-1, 1]) {
      glove(sd * lerp(arm, 1.0), lerp(1.3, 2.0) + fwd * 0.6, k.jacket);
    }
    if (wk && wk.style === 'hand' && wk.a > 0.05) {
      const sd = wk.side, gx = sd * (arm + 1.4), gy = 1.6;
      g.save(); g.fillStyle = 'rgba(255,255,255,.9)';
      const ga = g.globalAlpha;
      for (let i = 0; i < 6; i++) { const b = (wk.e * 3 + i / 6) % 1; g.globalAlpha = ga * (1 - b) * Math.min(1, wk.a * 2); g.beginPath(); g.arc((gx + sd * 0.4 * Math.sin(i * 2.1)) * u, (gy - 1 - b * 3.5) * u, (0.25 + 0.3 * b) * u, 0, 7); g.fill(); }
      g.restore();
      strip(sd * (arm - 0.3), 1.2, gx, gy, 0.55, k.jacket);
      glove(gx, gy, k.jacket);
    }
    const hy = lerp(0.7, 2.2) + fwd;
    if (frame && !flowed) { g.save(); g.setTransform(frame); flow(); g.restore(); flowed = true; }
    helmetTop(hy, k.helmet);
    g.restore();
  }

  function waitSnow(W) {
    const ga = g.globalAlpha; g.fillStyle = '#ffffff';
    for (const q of W.tap || []) if (q > 0 && q < 1) for (let i = 0; i < 6; i++) {
      const a = i * 1.047 + 0.4; g.globalAlpha = ga * (1 - q) * 0.95;
      g.beginPath(); g.arc((W.tapSide * 3 + Math.cos(a) * (0.2 + 1.1 * q)) * u, (3.4 + Math.sin(a) * (0.15 + 0.6 * q)) * u, (0.16 + 0.24 * q) * u, 0, 7); g.fill();
    }
    if (W.dust > 0 && W.dust < 1) for (let i = 0; i < 12; i++) {
      const q = (W.dust - i * 0.055) / 0.42; if (q <= 0 || q >= 1) continue;
      const r = (i * 37 % 17) / 17, r2 = (i * 53 % 23) / 23;
      g.globalAlpha = ga * Math.min(1, q * 6) * (1 - q);
      g.beginPath(); g.arc((W.dustSide * (1.15 + 0.5 * r + 1.9 * q)) * u, (0.2 + 0.9 * r2 + 1.3 * q * q) * u, (0.2 + 0.16 * r2 + 0.2 * q) * u, 0, 7); g.fill();
    }
    g.globalAlpha = ga;
  }
  function gposeLife(m) {
    const L = LIFE, lerp = (a, b, q = m) => a + (b - a) * q, t = info.time || 0;
    const B = L.look.build || 0, SH = (k.shoulders || 2.15) + (1.5 - (k.shoulders || 2.15)) * B, HD = 1 - 0.2 * B;
    const idle = L.act.wait && info.idle != null ? info.idle : null;
    const WT = idle != null && info.wait ? info.wait : null;
    const air = L.move.air && lift > 0.04 ? Math.min(1, lift * 2.2) : 0;
    const skid = L.move.skid && !stp ? s.skid || 0 : 0;
    const sK = stp ? stp.k : 0, sV = stp ? stp.v : 0, sStand = stp && stp.t > stp.T ? Math.max(0, 1 - (stp.t - stp.T) / 0.5) : 1;
    const skidA = stp ? stp.side * 1.45 * sK : skid * 0.55 * (s.skidSide || 0);
    const push = L.move.skate && info.push != null && info.push < 0.95 ? info.push / 0.95 : -1;
    const sk = L.move.skate && s.skate && t - s.skate.at < 0.42 && t >= s.skate.at ? { q: (t - s.skate.at) / 0.42, dir: s.skate.dir || 1 } : null;
    const ins = idle != null ? 0 : stp ? stp.side * sK * (0.3 + 0.7 * sV) * sStand : s.ln || 0;
    const ln = L.move.lean * (1 - 0.7 * m) * (1 - air);
    const bodyX = (L.move.lean ? ins * LEAN_BODY * ln : -ins * k.lean) + (WT && WT.x || 0), skisX = L.move.lean ? -ins * LEAN_SKIS * ln : 0;
    const fl = s.flex || 0, up0 = 1 + GRACE.rise * 0.16 * (0.5 - fl) * (1 - m), fwd0 = GRACE.rise * 0.9 * fl * (1 - m);
    const pushK = push >= 0 ? Math.sin(Math.min(1, push / 0.7) * Math.PI) : 0;
    const tuck = TK && TK.tuck || 0, ext = TK && TK.ext || 0, absorb = TK && TK.absorb || 0;
    const fwd = fwd0 + 0.8 * pushK + 0.45 * tuck + 0.75 * absorb + (WT && WT.bob ? 0.6 * WT.bob : 0), up = up0 * (1 - 0.05 * pushK) * (idle != null ? 1 + 0.022 * Math.sin(idle * Math.PI * 2 * 1.1) : 1) * (1 - 0.05 * air) * (1 - 0.07 * tuck - 0.06 * absorb + 0.035 * ext);
    g.save();
    if (stp) stopSpray(g, u, stp);
    g.rotate(head - skidA);
    const speed = info.speed || 0;
    const sx0 = L.move.stance ? lerp(1.35 - 0.5 * Math.min(1, speed / 55), 0.72) : lerp(1.1, 0.7);
    let sx = sx0 + (0.72 - sx0) * air;
    sx += (0.5 - sx) * tuck + 0.18 * ext + 0.12 * absorb;
    const t0 = lerp(-3.3, -3.8), t1 = lerp(3.9, 4.4), lead = (1 - m) * (L.move.stance ? 0.9 : 0.5);
    const tilt = L.look.skis ? Math.min(1, Math.abs(ins) * 1.15 + skid * 0.5 + sK * (0.25 + 0.6 * sV)) : 0;
    if (skid > 0.08) {
      const sd = -(s.skidSide || 1), ga = g.globalAlpha;
      g.fillStyle = '#ffffff';
      for (let i = 0; i < 9; i++) {
        const b = ((t * 2.6 + i / 9) % 1), y = -2.6 + i * 0.75;
        g.globalAlpha = ga * skid * (1 - b) * 0.9;
        g.beginPath(); g.arc((skisX + sd * (sx + 0.8 + b * 3.2)) * u, (y - b * 1.6) * u, (0.3 + 0.45 * b) * u, 0, 7); g.fill();
      }
      g.globalAlpha = ga;
    }
    if (TK && TK.skid > 0.05) {
      const ga = g.globalAlpha, w = Math.sign(TK.skiA || 1);
      g.fillStyle = '#ffffff';
      for (let i = 0; i < 14; i++) {
        const b = ((t * 3.1 + i / 14) % 1), end = i % 2 ? 1 : -1, y = end * (2.2 + (i % 7) * 0.35);
        g.globalAlpha = ga * TK.skid * (1 - b) * 0.95;
        g.beginPath(); g.arc((-w * end * (sx + 0.6 + b * 3.6)) * u, (y + end * b * 1.2) * u, (0.3 + 0.55 * b) * u, 0, 7); g.fill();
      }
      g.globalAlpha = ga;
    }
    const skiAt = sd => {
      let d = lead * Math.max(0, ins * sd);
      if (idle != null && idle < 2.2) d += 0.6 * Math.sin(idle * Math.PI * 2 * 1.35 + (sd > 0 ? Math.PI : 0)) * Math.max(0, 1 - idle / 2.2);
      if (WT && WT.skis) d += WT.skis[sd > 0 ? 1 : 0];
      let x = skisX + sd * sx, a = 0, lift2 = 0;
      if (TK && TK.spread) { a = -sd * 0.55 * TK.spread; x += sd * 0.6 * TK.spread; }
      if (TK && TK.star) { a = -sd * 0.95 * TK.star; x += sd * 2 * TK.star; }
      if (sk && sd === -sk.dir) { const e = Math.sin(sk.q * Math.PI); a = sd * 0.6 * e; x += sd * 0.9 * e; lift2 = e; d -= 0.8 * e; }
      return { x, d, a, lift: lift2 };
    };
    const shaped = (x, y0, y1, w, a) => {
      const n = 7, L2 = [], R = [];
      for (let i = 0; i <= n; i++) {
        const q = i / n, y = y0 + (y1 - y0) * q, ww = w * (0.86 + 0.16 * Math.pow(Math.abs(q - 0.48) * 2, 2)) * (q > 0.94 ? 0.75 : 1);
        L2.push([x - ww / 2, y]); R.push([x + ww / 2, y]);
      }
      g.save(); g.translate(x * u, ((y0 + y1) / 2) * u); g.rotate(a); g.translate(-x * u, -((y0 + y1) / 2) * u);
      P.layer(g, u, () => {
        g.moveTo(L2[0][0] * u, L2[0][1] * u);
        for (const p of L2) g.lineTo(p[0] * u, p[1] * u);
        g.quadraticCurveTo(x * u, (y1 + 0.55) * u, R[n][0] * u, R[n][1] * u);
        for (let i = n; i >= 0; i--) g.lineTo(R[i][0] * u, R[i][1] * u);
        g.closePath();
      }, 'base', '#2a2c33', 0.5);
      g.lineCap = 'butt';
      g.strokeStyle = shade(k.helmet, 0.95); g.lineWidth = 0.13 * u;
      g.beginPath(); g.moveTo(x * u, (y0 + 0.5) * u); g.lineTo(x * u, (y1 - 0.4) * u); g.stroke();
      g.strokeStyle = tilt > 0.15 ? `rgba(220,228,236,${0.25 + 0.5 * tilt})` : 'rgba(255,255,255,.3)'; g.lineWidth = (0.08 + 0.12 * tilt) * u;
      const e = (ins >= 0 ? -1 : 1) * w * 0.4;
      g.beginPath(); g.moveTo((x + e) * u, y0 * u); g.lineTo((x + e) * u, y1 * u); g.stroke();
      g.restore();
    };
    const skis = [-1, 1].map(sd => ({ sd, ...skiAt(sd) }));
    for (const q of skis) {
      const len = (1 - 0.12 * air) * (1 - 0.16 * tuck), y0 = t0 * len + q.d, y1 = t1 * len + q.d;
      if (q.lift) { g.fillStyle = SHADE; g.beginPath(); g.ellipse((q.x + 0.5 * q.lift) * u, (q.d + 1.0 * q.lift) * u, 0.5 * u, 3.4 * u, q.a, 0, 7); g.fill(); }
      if (wk && wk.style === 'ski' && q.sd === -wk.side) {
        const kick = Math.min(1, wk.e / 0.1) * wk.a;
        g.save(); g.translate((q.x + q.sd * 0.9 * kick) * u, 0.3 * u); g.rotate(q.sd * 0.7 * kick);
        g.fillStyle = SHADE; g.beginPath(); g.ellipse(0.9 * kick * u, 1.4 * kick * u, 0.5 * u, 3.6 * u, 0, 0, 7); g.fill();
        if (L.look.skis) shaped(0, y0 - 0.3, y1 - 0.3, 0.72, 0); else { strip(0, y0 - 0.3, 0, y1 - 0.3, 0.7, INK); blob(0, y1 - 0.1, 0.36, 0.42, INK, 'base', 0.5); }
        g.restore(); continue;
      }
      if (L.look.skis) shaped(q.x, y0, y1, 0.74 * (1 - 0.3 * tilt), q.a);
      else { g.save(); g.translate(q.x * u, 0); g.rotate(q.a); strip(0, y0, 0, y1, 0.7, INK); blob(0, y1 + 0.2, 0.36, 0.42, INK, 'base', 0.5); g.restore(); }
    }
    const bootAt = q => ({ x: q.x + Math.sin(-q.a) * 0.2, y: 0.25 + q.d * 0.4 });
    if (L.look.skis) for (const q of skis) {
      const b = bootAt(q);
      g.save(); g.translate(b.x * u, b.y * u); g.rotate(q.a);
      P.layer(g, u, () => g.roundRect(-0.42 * u, -0.85 * u, 0.84 * u, 1.85 * u, 0.36 * u), 'base', BOOT, 0.4);
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.08 * u;
      g.beginPath(); for (const y of [-0.35, 0.15]) { g.moveTo(-0.38 * u, y * u); g.lineTo(0.38 * u, y * u); } g.stroke();
      g.restore();
    }
    g.rotate(body);
    if (L.look.legs) {
      for (const q of skis) {
        const b = bootAt(q), hipX = bodyX + q.sd * 0.6, hipY = -0.25;
        const inside = ins * q.sd > 0.05, bend = (inside ? 0.55 + 0.6 * Math.abs(ins) : 0.25 + 0.2 * fl) * (1 - 0.6 * ext) + 1.0 * tuck + 0.8 * absorb;
        const kx = (hipX + b.x) / 2 + q.sd * (0.15 + 0.35 * tuck + 0.2 * absorb) + (inside ? 0.15 * Math.sign(ins) : 0), ky = (hipY + b.y) / 2 + 0.45 + bend * 0.7 + 0.4 * m;
        strip(hipX, hipY, kx, ky, 0.82, PANTS);
        strip(kx, ky, b.x, b.y - 0.35, 0.68, shade(PANTS, 1.15));
        blob(kx, ky, 0.42, 0.42, shade(PANTS, 1.25), 'base', 0.3);
      }
    }
    if (TK && TK.lead) g.rotate(TK.lead);
    if (WT && WT.turn) g.rotate(WT.turn);
    g.translate(bodyX * u, 0);
    if (stp) g.rotate(stp.side * 1.45 * sK * 0.72);
    if (sk) g.translate(sk.dir * 0.45 * Math.sin(sk.q * Math.PI) * u, 0);
    let look = 0, gl = 0;
    if (L.look.head && s.look != null && idle == null) look = Math.max(-1.1, Math.min(1.1, s.look - (head - skidA) - body)) * L.look.head;
    if (idle != null) look = (s.look != null ? Math.max(-0.8, Math.min(0.8, s.look - head)) : 0) * (idle < 1.1 ? 1 : 0.4) + (idle > 1.1 && idle < 2.3 ? -0.55 * Math.sin((idle - 1.1) / 1.2 * Math.PI) : 0);
    if (WT) look = WT.look || 0;
    if (L.act.glance && s.glance) {
      const e = t - s.glance.at;
      if (e >= 0 && e < 0.8) { gl = Math.sin(e / 0.8 * Math.PI); look = look * (1 - gl) - s.glance.side * 2.0 * s.glance.k * gl; }
    }
    if (gl) g.rotate(-s.glance.side * 0.3 * gl * s.glance.k);
    if (TK && TK.look) look += TK.look;
    const tips = s.tips || null, arm = SH - 0.25;
    const hands = [-1, 1].map(sd => {
      let hx = sd * lerp(L.look.arms ? arm + 0.45 : arm, 1.0), hy = lerp(L.look.arms ? 1.95 : 1.3, 1.9) + fwd * 0.6;
      let tx, ty, touch = false;
      if (tips) { tx = tips[sd > 0 ? 1 : 0][0]; ty = tips[sd > 0 ? 1 : 0][1]; touch = plant && plant.side === sd; }
      else if (plant && plant.side === sd) { tx = sd * 2.5; ty = 3.9; touch = true; }
      else { tx = sd * 3.1; ty = -2.6; }
      tx = lerp(tx, sd * 1.7); ty = lerp(ty, -3.6);
      if (L.look.arms) hy += (1 - m) * 0.3 * Math.max(-0.6, Math.min(1.3, ty / 3));
      if (idle != null) { hx = sd * 1.95; hy = 1.5; tx = sd * 2.7; ty = 3.1; touch = false; }
      if (WT) {
        if (WT.x) tx -= WT.x;
        if (WT.hand && WT.hand.side === sd) { const q = WT.hand; hx += (sd * q.x - hx) * q.k; hy += (q.y - hy) * q.k; tx += (sd * q.px - tx) * q.k; ty += (q.py - ty) * q.k; }
      }
      if (pushK > 0 || (push >= 0 && push < 0.25)) {
        const q = Math.max(0, push);
        const ty2 = q < 0.2 ? 3.2 : 3.2 - 7.2 * Math.min(1, (q - 0.2) / 0.5);
        hx = sd * 1.6; hy = 1.6 + 0.9 * (1 - Math.min(1, q / 0.6)); tx = sd * 2.0; ty = ty2; touch = q > 0.15 && q < 0.6;
      }
      if (air) { hx += (sd * 3.0 - hx) * air; hy += (0.9 - hy) * air; tx += (sd * 4.2 - tx) * air; ty += (-1.8 - ty) * air; }
      if (TK && TK.arms) { const q = TK.arms; hx += (sd * 1.15 - hx) * q; hy += (1.1 - hy) * q; tx += (sd * 1.5 - tx) * q; ty += (-3.9 - ty) * q; }
      if (TK && TK.spread) { const q = TK.spread; hx += (sd * 3.6 - hx) * q; hy += (0.2 - hy) * q; tx += (sd * 5.6 - tx) * q; ty += (-0.6 - ty) * q; }
      if (TK && TK.star) { const q = TK.star; hx += (sd * 3.6 - hx) * q; hy += (1.6 - hy) * q; tx += (sd * 7 - tx) * q; ty += (3.4 - ty) * q; }
      if (sk) { const e = Math.sin(sk.q * Math.PI); if (sd === sk.dir) { hy += 0.8 * e; } else { hx += sd * 0.6 * e; hy -= 0.6 * e; } }
      if (TK && TK.reach) { const q = TK.reach; hx += (sd * 2.5 - hx) * q; hy += (2.3 - hy) * q; tx += (sd * 3.3 - tx) * q; ty += (-2.4 - ty) * q; }
      if (absorb) { const q = absorb; hx += (sd * 2.3 - hx) * q; hy += (2.7 - hy) * q; tx += (sd * 2.9 - tx) * q; ty += (-3.0 - ty) * q; }
      if (wk && wk.style !== 'quiver' && !(TK && TK.mill)) {
        const out = Math.min(1, wk.a * 1.6) * (wk.style === 'hand' && sd === wk.side ? 0 : 1);
        const [ax, ay] = wk.style === 'back' ? [sd * 2.6, 4.8] : [sd * (4.4 + 0.8 * Math.sin(wk.e * 17 + sd)), 0.6 + 1.2 * Math.sin(wk.e * 11 + sd * 2)];
        tx += (ax - tx) * out; ty += (ay - ty) * out;
        if (L.look.arms) { hx += (sd * 2.9 - hx) * out * 0.6; hy += (0.9 - hy) * out * 0.5; }
      }
      if (TK && TK.mill) {
        const M = TK.mill, ph = M.e * (13 - 5 * M.e) * M.dir + (sd > 0 ? 0 : Math.PI * 0.85);
        const mx = sd * (2.7 + 0.9 * Math.cos(ph)), my = 1.0 + 1.5 * Math.sin(ph);
        const ox = mx - sd * 1.0, oy = my - 0.4, ol = Math.hypot(ox, oy) || 1;
        hx += (mx - hx) * M.a; hy += (my - hy) * M.a;
        tx += (mx + ox / ol * 3.4 - tx) * M.a; ty += (my + oy / ol * 3.4 - ty) * M.a;
      }
      return { sd, hx, hy, tx, ty, touch };
    });
    for (const h of hands) {
      strip(h.hx, h.hy, h.tx, h.ty, 0.28, POLE);
      if (h.touch && m < 0.5) blob(h.tx, h.ty + 0.1, 0.45, 0.3, '#ffffff', 'accent', 0);
    }
    g.scale(up, up);
    blob(0, lerp(-0.2, 0.1), lerp(k.hips || 1.4, 1.5), lerp(1.1, 2.1), shade(k.jacket, lerp(0.7, 1)), 'base', 0.4);
    blob(0, lerp(0.4, 0.1) + fwd * 0.5, lerp(k.shoulders || 2.15, 1.5), lerp(1.25, 2.1), k.jacket, 'base', 0.6);
    if (m > 0.02) { g.save(); g.globalAlpha *= m; for (const x of [-0.75, 0.55]) P.layer(g, u, () => g.rect(x * u, -1.5 * u, 0.2 * u, 2.9 * u), 'accent', '#f3f1ea', 0.1); g.restore(); }
    if (m < 0.98) {
      g.save(); g.globalAlpha *= 1 - m; g.strokeStyle = 'rgba(243,241,234,.85)'; g.lineWidth = 0.24 * u; g.lineCap = 'round';
      g.beginPath(); g.ellipse(0, (0.4 + fwd * 0.5) * u, (SH - 0.4) * u, 0.95 * u, 0, Math.PI + 0.45, 2 * Math.PI - 0.45); g.stroke(); g.restore();
    }
    for (const h of hands) {
      const hx = h.hx / up, hy = h.hy / up;
      if (L.look.arms) {
        const shx = h.sd * lerp(SH - 0.45, 1.0), shy = lerp(0.35, 0.6) + fwd * 0.5;
        const ex = (shx + hx) / 2 + h.sd * lerp(0.75, 0.35), ey = (shy + hy) / 2 - 0.25;
        strip(shx, shy, ex, ey, 0.72, shade(k.jacket, 0.88));
        strip(ex, ey, hx, hy, 0.6, shade(k.jacket, 0.95));
      }
      glove(hx, hy, k.jacket);
    }
    if (wk && wk.style === 'hand' && wk.a > 0.05) {
      const sd = wk.side, gx = sd * (arm + 1.4), gy = 1.6;
      g.save(); g.fillStyle = 'rgba(255,255,255,.9)';
      const ga = g.globalAlpha;
      for (let i = 0; i < 6; i++) { const b = (wk.e * 3 + i / 6) % 1; g.globalAlpha = ga * (1 - b) * Math.min(1, wk.a * 2); g.beginPath(); g.arc((gx + sd * 0.4 * Math.sin(i * 2.1)) * u, (gy - 1 - b * 3.5) * u, (0.25 + 0.3 * b) * u, 0, 7); g.fill(); }
      g.restore();
      strip(sd * (arm - 0.3), 1.2, gx, gy, 0.55, k.jacket);
      glove(gx, gy, k.jacket);
    }
    const hy = lerp(0.7, 2.2) + fwd;
    if (frame && !flowed) { g.save(); g.setTransform(frame); flow(); g.restore(); flowed = true; }
    const sn = L.act.snowy && s.snow ? s.snow : null, se = sn ? t - sn.at : 99;
    if (sn && se < 6.5) {
      const n = Math.round(3 + 6 * sn.k);
      for (let i = 0; i < n; i++) {
        const r1 = ((sn.seed * 31 + i * 17) % 97) / 97, r2 = ((sn.seed * 13 + i * 29) % 89) / 89;
        const gone = 0.5 + i * 0.6 + r1 * 1.4, fall = Math.max(0, se - gone);
        if (fall > 0.5) continue;
        const onHelmet = i % 4 === 3;
        const x = onHelmet ? (r1 - 0.5) * 1.1 : (r1 - 0.5) * 2 * (SH - 0.4), y = onHelmet ? hy - 0.3 + r2 * 0.6 : -0.9 + r2 * 1.8 + fwd * 0.3;
        g.save(); g.globalAlpha *= 1 - fall / 0.5;
        const dx = fall * 2.4 * (r2 - 0.5), dy = -fall * 3.5;
        blob(x + dx, y + dy, 0.4 + 0.2 * r2, 0.33 + 0.15 * r1, '#ffffff', 'accent', 0.2);
        g.fillStyle = 'rgba(150,170,190,.35)'; g.beginPath(); g.arc((x + dx + 0.1) * u, (y + dy + 0.12) * u, 0.22 * u, 0, 7); g.fill();
        g.restore();
      }
    }
    if (WT) waitSnow(WT);
    g.save(); g.translate(0, hy * u); g.rotate(look); if (HD !== 1) g.scale(HD, HD); helmetTop(0, k.helmet); g.restore();
    const ca = Math.cos(head - skidA + body), sa = Math.sin(head - skidA + body), la = head - skidA + body + look;
    const mx = (bodyX + (sk ? sk.dir * 0.45 * Math.sin(sk.q * Math.PI) : 0) - Math.sin(look) * 1.2) * up, my = (hy + Math.cos(look) * 1.2) * up;
    s.face = { x: mx * ca - my * sa, y: mx * sa + my * ca, ux: -Math.sin(la), uy: Math.cos(la) };
    g.restore();
  }
}

function carry(h) {
  const R = lastRig(), d = [-0.2, 0.06, 0.978], at = k => [0, 1, 2].map(i => h[i] + d[i] * k);
  R.limb(at(-1.1), at(1.35), 0.11, 0.15, () => 0x5a4030, { gloss: 0.1 }); R.limb(at(1.2), at(2.0), 0.24, 0.3, k => (k > 0.72 ? 0xffb45a : k > 0.4 && k < 0.5 ? 0x3a2c26 : 0x6d5446), { gloss: 0 });
  return at(2.1);
}
function drawReal(g, u, info, { head, stp, TK, lift, rise, cast }) {
  const s = info.st || mine, k = SKIER, t = info.time || 0, wb = info.wob, we = wb ? t - wb.at : -1;
  let wk = null, sway = 0;
  if (wb && we >= 0 && we < wb.dur) {
    const q = we / wb.dur, spring = (t0, a, w) => (we < t0 ? we / t0 : Math.exp(-(we - t0) * a) * Math.cos((we - t0) * w));
    wk = { style: wb.style, side: wb.side || 1, a: wb.amp * (1 - q) * (1 - q) * (wb.in ? smooth(Math.min(1, we / wb.in)) : 1), e: we, q, h: 0 };
    if (wb.style === 'quiver') sway = Math.sin(we * 46) * 0.09 * Math.max(0.35, wk.a / 0.3);
    else if (wb.style === 'rock') sway = wk.side * Math.sin(we * Math.PI * 2 * (3.2 - 1.2 * q)) * 0.3 * wk.a;
    else if (wb.style === 'twist') sway = wk.side * 0.85 * wb.amp * spring(0.12, 4.5, 9);
    else if (wb.style === 'ski') sway = -wk.side * 0.16 * wb.amp * spring(0.08, 5, 10);
    else if (wb.style === 'hand') { wk.h = wb.amp * spring(0.1, 3.5, 6); sway = wk.side * 0.2 * wk.h; }
    else if (wb.style === 'back') wk.h = wb.amp * spring(0.1, 4, 8);
  } else if (!info.down && info.stumble) {
    const a = t - info.stumble.at;
    if (a >= 0 && a < 0.45) sway = Math.sin(a * 28) * 0.22 * (1 - a / 0.45) * info.stumble.side;
  }
  const plant = s.plant && t - s.plant.at < PLANT ? s.plant : null;
  const down = !!(info.down && info.fall), f = down ? info.fall : null;
  s.deep = clamp((s.deep || 0) + ((info.on === 'deep' || info.on === 'powder') && !down ? 1 : -1) * Math.max(0, Math.min(0.1, t - (s.deepT ?? t))) / 0.33, 0, 1); s.deepT = t;
  const round = TK ? (TK.spin || 0) + (TK.skiA || 0) : 0;
  let P = down ? falling(info, s) : skiing(info, s, { head: head + sway, body: -(head - round) * k.counter, stop: stp, m: smooth(s.mix || 0) * (1 - 0.5 * s.deep) * (stp ? 1 - stp.k : 1), wk, plant, deep: smooth(s.deep) * (info.float ?? 1) });
  if (down) s.rising = { P, at: t }; else if (s.rising && t >= s.rising.at && t - s.rising.at < 0.3) P = mix(s.rising.P, P, smooth((t - s.rising.at) / 0.3));
  if (!stp) s.across = P; else if (s.across && stp.t < 0.24) P = mix(s.across, P, smooth(stp.t / 0.24));
  if (!down) s.last = P;
  const waits = info.idle != null;
  if (waits) s.stood = P;
  else if (s.stood) { if (!down && info.push != null && info.push < 0.13) P = mix(s.stood, P, smooth(info.push / 0.13)); else s.stood = null; }
  const hill = 1.4 * k.size * (LIFE.look.size || 1), slide = stp ? stopAt(stp, stp.t) : { x: 0, y: 0 }, here = s.px == null ? null : [(s.px + slide.x) / hill, (s.py + slide.y) / hill];
  const o = { jacket: k.jacket, helmet: k.helmet, braid: here ? at => tress(s, info.idle != null ? info.idle - 1000 : t + (stp ? stp.t : 0), here, { ...at, over: info.idle != null }, Math.hypot(s.wx || 0, s.wy || 0) / hill) : null };
  if (f && s.fellOn !== f.at) { s.fellOn = f.at; s.grassy = !!info.green; }
  if (LIFE.act.snowy && !s.grassy) {
    const e = f ? -1 : s.snow ? t - s.snow.at : 99, hit = f ? clamp((t - f.at - (f.toss ? f.toss.air : 0.2)) / 0.3, 0, 1) * Math.min(1, 0.4 + f.v / 55) : s.snow ? s.snow.k : 0, seed = f ? f.at : s.snow ? s.snowOf || s.snow.at : 0;
    if (f) s.snowOf = f.at;
    if (hit > 0 && e < 5) o.snow = Array.from({ length: Math.round(3 + 8 * hit) }, (_, i) => {
      const h = n => { const q = Math.sin(seed * 12.9 + i * 78.2 + n * 37.7) * 43758.5; return q - Math.floor(q); };
      return i % 4 === 3 ? [0, 2 + 2.3 * h(2), 0.1 + 0.08 * h(3), clamp((e - 0.3 - i * 0.28 - 0.8 * h(4)) / 0.4, 0, 1)] : [0.15 + 0.8 * h(1), 6.28 * h(2), 0.13 + 0.15 * h(3), clamp((e - 0.3 - i * 0.28 - 0.8 * h(4)) / 0.4, 0, 1)];
    }).filter(q => q[3] < 1);
    if (!f && e < 5 && s.snow && s.snow.pelt) { const w = s.snow.pelt; o.snow = [[0, -w * 1.5, 0.34, 1.6], [0.98, -w * 1.45, 0.42, 2.7, 1.55], [0.9, -w * 1.7, 0.34, 2.1, 1.75], [1.0, -w * 1.1, 0.3, 1.2, 1.3], [0.98, w * 1.5, 0.26, 1.9, 1.5], [0.95, -w * 2.4, 0.34, 3.0, 1.2]].map(([a, b, c, d, far]) => [a, b, c, clamp((e - d) / 0.45, 0, 1), far]).filter(q => q[3] < 1).concat(o.snow || []); }
  }
  if (info.torch && !down) P = { ...P, hand: [[P.p[0] - 2.3 + 0.12 * Math.sin(t * 3.1), P.p[1] + 1.0, P.p[2] + 2.7 + 0.1 * Math.sin(t * 4.3)], P.hand[1]], held: [0, P.held[1]] };
  if (info.bar && !down) P = { ...P, bar: info.bar, held: info.bar.k < 0.3 ? P.held : [0, 0] };
  if (info.hold && !down) P = { ...P, hold: info.hold };
  const out = shape(P, o), brand = info.torch && !down ? carry(out.hands[0].hd) : null; o.braid = here ? () => s.tress.map(q => [q.x - here[0], q.y - here[1], q.z]) : null;
  const R = lastRig();
  if (brand) { const F = R.see(brand), q = 1 + lift * 0.28 * Math.sqrt(rise); s.flame = { x: F[0] * hill * q, y: (F[1] * q - lift * 1.6 * rise) * hill }; }
  if (info.bar) { const q = 1 + lift * 0.28 * Math.sqrt(rise); info.bar.at = down ? null : out.hands.map(h => { const F = R.see(h.hd); return [F[0] * hill * q, (F[1] * q - lift * 1.6 * rise) * hill]; }); }
  if (TK && TK.tell && !down) { const h = out.hands[TK.to > 0 ? 1 : 0], F = R.see([0, 1, 2].map(i => h.hd[i] + 0.8 * h.fore[i])); TK.tell(F[0] * hill / 1.4, F[1] * hill / 1.4, g, u); }
  const M = R.see(out.mouth), W = R.see(out.way), wl = Math.hypot(W[0], W[1]) || 1;
  s.face = { x: M[0], y: M[1], ux: W[0] / wl, uy: W[1] / wl };
  { const big = TK && TK.big && !down ? TK.big : null, B = R.see([0, 1, 2].map(i => out.chest.c[i] - out.chest.cf[i] * 0.75)); s.tie = { x: B[0] * hill, y: B[1] * hill, over: big ? clamp((-R.see(out.chest.cf)[2] - 0.3) / 0.45, 0, 1) * big.q : 0, big }; const q = 1 + lift * 0.28 * Math.sqrt(rise); s.aloft = { x: B[0] * hill * q, y: (B[1] * q - lift * 1.6 * rise) * hill }; }
  const thrown = f && f.toss && t - f.at < f.toss.air ? 1 : 0;
  const vel = f && f.toss ? [0, 0] : f ? [f.vx * (1 - (info.slid ?? 1)) / hill, f.v * (1 - (info.slid ?? 1)) / hill] : stp ? [stp.vx0 * 0.45 * stp.v / hill, stp.v0 * stp.v / hill] : [(s.wx || 0) / hill, (s.wy || 0) / hill];
  const clock = waits ? info.idle - 1000 : t + (stp ? stp.t : 0);
  if (s.sprayT != null && waits !== (s.sprayT < -500)) s.sprayT = clock;
  if (here) {
    sprayStep(s, clock, here, vel, out, { hard: stp ? 0 : s.ln || 0, skid: stp ? stp.k * stp.v : s.skid || 0, much: stp ? 3.4 : 0, carry: stp ? 0.95 : 0, side: stp ? stp.side : s.skidSide, speed: info.speed || 0, on: info.on === 'powder' ? 'deep' : info.on, down, left: f && !thrown ? 1 - (info.slid ?? 1) : 0, up: !!thrown || lift > 0.04 || info.noCast || info.idle != null || !!info.wet || !!info.leafy || !!info.green || !!info.ownSnow, wall: info.wall && !down ? info.wall : null });
    if (f && s.thud !== f.at) { s.thud = f.at; if (!s.grassy && !f.toss) burst(s, here, 10 + 20 * Math.min(1, f.v / 45), 0.5 + 0.7 * Math.min(1, f.v / 45), [f.vx / hill, f.v / hill]); }
    if (f && s.thud2 !== f.at && t - f.at > (f.toss ? f.toss.air : 0.26)) { s.thud2 = f.at; if (!s.grassy) burst(s, [here[0] + out.chest.c[0], here[1] + out.chest.c[1]], 22, 0.8, vel); }
    if (s.land != null && s.thump !== s.land) { s.thump = s.land; if (!down && !info.leafy && !info.green && t - s.land < 0.1) thump(s, here, clamp(((info.flew || 0.5) - 0.2) / 0.75, 0.15, 1), vel); }
    setoffSnow(s, info, here, out, vel);
    if (plant && s.dab !== plant.at) { s.dab = plant.at; const h = out.hands[plant.side > 0 ? 1 : 0].tip; if (h && !info.green && !info.ownSnow) burst(s, [here[0] + h[0], here[1] + h[1]], 5, 0.25, vel); }
  }
  if (here && !info.faint) drawSpray(g, u, s, here, false);
  if (f && f.gear && f.gear.length && (info.p || 0) < RISE.clip) {
    const back = info.back || { x: 0, y: 0 }, slid = info.slid ?? 1, came = smooth(((info.p || 0) - 0.12) / (RISE.clip - 0.12)), side = (Math.abs(info.go || 0) > 1.2 ? Math.sign(info.go) : Math.sign(f.dx || f.vx) || 1);
    if (f.toss) { g.save(); g.translate(0, (info.below || 0) * u); g.scale(1 / (info.grown || 1), 1 / (info.grown || 1)); }
    lost(f).forEach((q, i) => {
      if (!q || slid < q.at) return;
      if (q.to) { flies(g, u, q, i, t - f.at, back, came, hill, side, info, k); return; }
      const { at, yaw, roll } = stray(f, q, i, { slid, p: info.p || 0, back, hill, side });
      loose(g, u, i < 2 ? 'ski' : 'pole', at, yaw, roll, info.shade, { jacket: k.jacket, helmet: k.helmet });
    });
    if (f.toss) g.restore();
    shape(P, o);
  }
  const sun = info.falls;
  g.save();
  const L = info.shade || { a: 0.83, k: 1 }, way = sun || [Math.sin(L.a) * Math.min(1.3, L.k), Math.cos(L.a) * Math.min(1.3, L.k)], up = lift * rise * cast * (sun ? 1.6 : 4.4), down1 = (info.below || 0) * Math.min(0.4, 0.8 / Math.max(0.1, Math.hypot(...way)));
  paint(g, u, info.shade, { sx: up * way[0] + (sun && sun[2] != null ? (info.below || 0) * sun[2] : down1 * way[0]), sy: up * way[1] + (sun && sun[3] != null ? (info.below || 0) * sun[3] : (info.below || 0) + down1 * way[1]), shade: info.noCast ? 0 : 1 - 0.35 * Math.min(1, lift), shadow: info.shadow, cut: info.cut, water: info.water, glow: info.glow,
   
    lifted: lift ? () => { g.translate(0, -lift * 1.6 * rise * u); g.scale(1 + lift * 0.28 * Math.sqrt(rise), 1 + lift * 0.28 * Math.sqrt(rise)); if (P.free && TK && TK.big) inSight(g, u, out, s, TK.big.q, hill, 1 + lift * 0.28 * Math.sqrt(rise)); } : null });
  g.restore();
  if (here && !info.faint) drawSpray(g, u, s, here, true);
}

const EDGE = { top: 0.05, side: 0.015 };
function inSight(g, u, out, s, q, hill, grown) {
  const m = g.getTransform && g.getTransform(), c = g.canvas; if (!m || !c || !c.height || !(m.a > 0 && m.d > 0)) return;
  const R = lastRig(), far = [out.H, ...out.hands.map(h => h.hd), ...out.boots.flatMap(b => [4.3, -3.45].map(k => [0, 1, 2].map(i => b.c[i] + b.sf[i] * k)))].map(R.see, R), X = far.map(p => m.e + p[0] * u * m.a), Y = far.map(p => m.f + p[1] * u * m.d);
  const wide = EDGE.side * c.width, dx = Math.max(0, wide - Math.min(...X)) - Math.max(0, Math.max(...X) - c.width + wide), dy = Math.max(0, EDGE.top * c.height - Math.min(...Y));
  if (!dx && !dy) return;
  const w = Math.min(1, q * 1.5), x = w * dx / m.a, y = w * dy / m.d; g.translate(x, y);
  if (s.aloft) { s.aloft.x += x / u * hill * grown; s.aloft.y += y / u * hill * grown; }
}

function flies(g, u, q, i, e, back, came, hill, side, info, k) {
  const w = clamp(e / q.air, 0, 1), b = clamp((e - q.air) / 0.22, 0, 1), sd = i % 2 ? 1 : -1, z = 4 * q.high * w * (1 - w) + 1.3 * Math.sin(Math.PI * b), lie = q.a * 5 - 2.5, x0 = back.x + q.to[0] / hill * (w + 0.06 * b), y0 = back.y + q.to[1] / hill * (w + 0.06 * b);
  const x1 = i < 2 ? 0.2 * side : 2.2 * sd, y1 = i < 2 ? 0.75 - side * sd * 0.5 : 0.4;
  loose(g, u, i < 2 ? 'ski' : 'pole', [x0 + (x1 - x0) * came, y0 + (y1 - y0) * came, z / hill], lie + (1 - w) * 7 * sd + (-side * 1.5 - lie) * came, (1 - w) * 11 * sd, info.shade, { jacket: k.jacket, helmet: k.helmet });
}

function setoffSnow(s, info, here, out, vel) {
  const W = info.idle != null ? info.wait : null, w = s.kicked || (s.kicked = {}), at = (p, n, hard, on = [0, 0]) => { if (p) burst(s, [here[0] + p[0], here[1] + p[1]], n, hard, on, true); };
  const once = (key, on, f) => { if (on && !w[key]) f(); w[key] = on; };
  if (info.idle != null) {
    [0, 1].forEach(i => {
      once('tap' + i, !!(W && W.tap && (W.tapSide > 0 ? 1 : 0) === i && W.tap.some(q => q > 0 && q < 0.5)), () => at(out.hands[i].tip, 7, 0.22));
      const up = W && W.lift ? W.lift[i] : 0; if (up > 0.5) w['up' + i] = true;
      once('down' + i, !!w['up' + i] && up < 0.06, () => { w['up' + i] = false; at(out.boots[i].c, 12, 0.3); });
    });
    [0.15, 0.4, 0.65].forEach(q => once('dust' + q, !!(W && W.dust > q && W.dust < 1), () => at([out.chest.c[0] + (W.dustSide || 1) * 1.3, out.chest.c[1] + 0.3], 5, 0.2)));
    w.push = 0;
  } else if (info.push != null) {
    const p = info.push, go = (k, t0, f) => { if ((w.push || 0) < k && p >= t0) { w.push = k; if (p < t0 + 0.2) f(); } };
    go(1, 0.1, () => out.hands.forEach(h => at(h.tip, 8, 0.3)));
    go(2, PUSH.long * 0.62, () => out.hands.forEach(h => at(h.tip, 9, 0.4, [vel[0] * 0.3, vel[1] * 0.4])));
  }
  if (s.skate && s.skate.t < 0 && s.kick !== s.skate.t && info.time - s.skate.at < 0.2) { s.kick = s.skate.t; const b = out.boots[s.skate.dir > 0 ? 0 : 1]; at([b.c[0] - b.sf[0] * 1.5, b.c[1] - b.sf[1] * 1.5], 16, 0.5, [vel[0] * 0.3 - s.skate.dir * 5, vel[1] * 0.5]); }
}

const TRESS = { n: 6, seg: 0.47, air: 5, fall: 22 };
function over(at, i, here) {
  const { cs, cf, cu } = at.chest, B = at.B, [a, f, u] = [[0, 0, 0], [-0.66, -0.3, 0.14], [-0.92, 0.16, 0.12], [-0.95, 0.6, -0.12], [-0.92, 0.92, -0.45], [-0.88, 1.05, -0.86], [-0.86, 1.08, -1.28]][i];
  return [0, 1, 2].map(k => at.neck[k] + (cs[k] * a + cf[k] * f + cu[k] * u) * B + (k < 2 ? here[k] : 0));
}
function tress(s, now, here, at, speed) {
  const root = [here[0] + at.nape[0], here[1] + at.nape[1], at.nape[2]], T = s.tress, dt = s.tressT == null ? 1 : now - s.tressT; s.tressT = now;
  const far = T && Math.hypot(T[0].x - root[0], T[0].y - root[1]) > 6;
  if (!T || dt < 0 || dt > 0.3 || far) s.tress = Array.from({ length: TRESS.n + 1 }, (_, i) => { const [x, y, z] = at.over && i ? over(at, i, here) : [root[0], root[1] - 0.25 * i, Math.max(0.3, root[2] - 0.33 * i)]; return { x, y, z, vx: 0, vy: 0, vz: 0 }; });
  else if (dt > 0) {
    const L = T, from = [L[0].x, L[0].y, L[0].z], steps = Math.max(1, Math.ceil(dt / 0.009)), h = dt / steps, a = [here[0] + at.p[0], here[1] + at.p[1], at.p[2]], b = [here[0] + at.neck[0], here[1] + at.neck[1], at.neck[2]], H = [here[0] + at.H[0], here[1] + at.H[1], at.H[2]];
    const keep = Math.exp(-TRESS.air * h), off = (q, c, r) => { const dx = q.x - c[0], dy = q.y - c[1], dz = q.z - c[2], d = Math.hypot(dx, dy, dz) || 1e-6; if (d < r) { const m = r / d; q.x = c[0] + dx * m; q.y = c[1] + dy * m; q.z = c[2] + dz * m; } };
    for (let j = 1; j <= steps; j++) {
      const w = j / steps, was = L.map(q => [q.x, q.y, q.z]);
      L[0].x = from[0] + (root[0] - from[0]) * w; L[0].y = from[1] + (root[1] - from[1]) * w; L[0].z = from[2] + (root[2] - from[2]) * w;
      for (let i = 1; i < L.length; i++) {
        const q = L[i], tt = now - dt + dt * w;
        q.vx *= keep; q.vy *= keep; q.vz = q.vz * keep - TRESS.fall * h;
        q.vx += Math.sin(tt * (9 + speed * 0.35) - i * 1.25) * speed * 0.7 * h; q.vz += Math.sin(tt * (7 + speed * 0.3) - i * 1.1 + 2) * speed * 0.4 * h;
        q.x += q.vx * h; q.y += q.vy * h; q.z += q.vz * h;
        const p = L[i - 1], dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, d = Math.hypot(dx, dy, dz) || 1e-6, m = TRESS.seg / d;
        if (i > 1) { const c = 0.9 / h * (1 - m); p.vx += dx * c; p.vy += dy * c; p.vz += dz * c; }
        q.x = p.x + dx * m; q.y = p.y + dy * m; q.z = p.z + dz * m;
        off(q, H, at.hr * 1.08 + 0.12);
        const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], f = clamp(((q.x - a[0]) * bx + (q.y - a[1]) * by + (q.z - a[2]) * bz) / (bx * bx + by * by + bz * bz || 1), 0, 1);
        off(q, [a[0] + bx * f, a[1] + by * f, a[2] + bz * f], at.back);
        const bed = Math.min(0.2, at.nape[2] + 0.4); if (q.z < bed) q.z = bed;
        if (at.over) { const g = over(at, i, here), f = 1 - Math.exp(-9 * h); q.x += (g[0] - q.x) * f; q.y += (g[1] - q.y) * f; q.z += (g[2] - q.z) * f; }
        q.vx = (q.x - was[i][0]) / h; q.vy = (q.y - was[i][1]) / h; q.vz = (q.z - was[i][2]) / h;
      }
    }
  }
  return s.tress.map(q => [q.x - here[0], q.y - here[1], q.z]);
}

function stopMarks(g, u, st, head) {
  const hu = st.kk || 1.5, P0 = stopAt(st, st.t);
  const grow = 1 - P0.v, ga = g.globalAlpha;
  g.save();
  const P1 = stopAt(st, Math.min(st.t, 0.12)), ax = (P1.x - P0.x) / hu, ay = (P1.y - P0.y) / hu;
  if (ay < -0.5) {
    const gr = g.createLinearGradient ? g.createLinearGradient(0, ay * u, 0, 0.8 * u) : null;
    if (gr) { gr.addColorStop(0, 'rgba(176,192,212,0)'); gr.addColorStop(0.7, 'rgba(176,192,212,.13)'); gr.addColorStop(1, 'rgba(176,192,212,.2)'); }
    g.fillStyle = gr || 'rgba(176,192,212,.12)';
    g.beginPath();
    g.moveTo((ax - 2.6) * u, ay * u); g.lineTo((ax + 2.6) * u, ay * u);
    g.lineTo(4.2 * u, 0.8 * u); g.lineTo(-4.2 * u, 0.8 * u); g.closePath(); g.fill();
  }
  if (grow > 0.05 && bodyOn()) drawBank(g, u, grow, st.side);
  else if (grow > 0.05) {
    g.globalAlpha = ga * Math.min(1, grow * 1.4);
    const by = 2.35 + 0.3 * grow, bh = 0.18 + 0.42 * grow;
    g.fillStyle = 'rgba(150,168,190,.42)';
    g.beginPath(); g.ellipse(st.side * 0.4 * u, (by + 0.25) * u, 4.3 * u, (bh + 0.12) * u, 0, 0, 7); g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.ellipse(st.side * 0.4 * u, by * u, 4.1 * u, bh * u, 0, 0, 7); g.fill();
  }
  g.globalAlpha = ga;
  g.restore();
}
let PUFF = null;
function puff() {
  if (PUFF !== null) return PUFF || null;
  const px = 48, c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(px, px) : (typeof document !== 'undefined' ? Object.assign(document.createElement('canvas'), { width: px, height: px }) : null);
  const g = c && c.getContext('2d');
  if (!g || !g.createRadialGradient) { PUFF = false; return null; }
  const r = px / 2, gr = g.createRadialGradient(r * 0.85, r * 0.8, 0, r, r, r);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.92)');
  gr.addColorStop(0.72, 'rgba(146,164,188,.45)'); gr.addColorStop(1, 'rgba(146,164,188,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(r, r, r, 0, 7); g.fill();
  return (PUFF = c);
}
function stopSpray(g, u, st) {
  const hu = st.kk || 1.5, now = stopAt(st, st.t), ga = g.globalAlpha, N = 46;
  const H = n => { const s = Math.sin(n * 91.7 + 13.1) * 43758.5453; return s - Math.floor(s); };
  const img = puff();
  const dot = (x, y, r, a) => {
    if (img) { g.globalAlpha = ga * Math.min(1, a); g.drawImage(img, (x - r * 1.5) * u, (y - r * 1.5) * u, r * 3 * u, r * 3 * u); return; }
    g.globalAlpha = ga * a; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x * u, y * u, r * u, 0, 7); g.fill();
  };
  for (let i = 0; i < N; i++) {
    const te = (i / N) * st.T * 0.95, a = st.t - te, life = 0.55 + 0.4 * H(i);
    if (a < 0 || a > life) continue;
    const then = stopAt(st, te), str = 1 - te / st.T;
    if (str < 0.08) continue;
    const fine = i % 3 === 2, along = (H(i * 3 + 1) - 0.45) * 8.5 * st.side, ox = (then.x - now.x) / hu + along, oy = (then.y - now.y) / hu + 1.1;
    const vnow = (st.v0 * (1 - te / st.T)) / hu, out = (Math.abs(along) / 4.2) * Math.sign(along);
    const vy = vnow * 1.05 + (8 + 12 * H(i * 5 + 2)) * str * (fine ? 1.6 : 1), vx = (out * 7 + st.side * (1 + 3 * H(i * 7 + 3))) * str * (fine ? 1.5 : 1) + (st.vx0 / hu) * 0.3 * str;
    const c = fine ? 2 : 2.6, d = (1 - Math.exp(-c * a)) / c;
    const q = a / life;
    dot(ox + vx * d, oy + vy * d, (fine ? 0.16 + 0.2 * q : 0.28 + 0.85 * q + 0.3 * H(i * 11)) * (0.6 + 0.6 * str), Math.pow(1 - q, 1.4) * Math.min(1, str * 1.6) * (fine ? 1 : 0.95));
  }
  if (st.t > st.T * 0.5) {
    const e = st.t - st.T * 0.5, life = 1.3;
    if (e < life) for (let j = 0; j < 5; j++) {
      const q = e / life, x = (H(j * 13 + 5) - 0.5) * 7 * st.side + st.side * 1.5, y = 2.8 + H(j * 17 + 9) * 2 + q * 1.5;
      dot(x, y, 1.1 + 1.6 * q + H(j) * 0.8, 0.45 * Math.pow(1 - q, 1.6) * Math.min(1, st.v0 / 40));
    }
  }
  g.globalAlpha = ga;
}
