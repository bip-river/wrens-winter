
import { LIFE } from './slalomlife.js';
import { PUSH } from './slalomsetoff.js';
import { BODY, pose, mix, face, facing, qm, qaxis, qrot, turn, add, ease, somersault } from './slalombody.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, q) => a + (b - a) * q;
const hump = q => (q <= 0 || q >= 1 ? 0 : Math.sin(q * Math.PI));

export function skiing(info, s, i) {
  let TK = info.trick || null;
  if (!TK && info.pipe) { const h = Math.sqrt(hump(clamp(info.pipe.q, 0.02, 0.98))); TK = { tuck: 0.6 * h, lead: info.pipe.side * 0.5 * h, look: info.pipe.side * 0.45 * h }; }
  const t = info.time || 0, D = i.deep || 0, stp = i.stop, wk = i.wk, L = LIFE;
  const idle = L.act.wait && info.idle != null ? info.idle : null, WT = idle != null && info.wait ? info.wait : null;
  const lift = info.lift || 0, air = lift > 0.04 ? Math.min(1, lift * 2.2) : 0;
  const speed = info.speed || 0, fast = clamp(speed / 65, 0, 1);
  const pushT = PUSH.long, push = info.push != null && info.push < pushT ? info.push / pushT : -1;
  const sk = L.move.skate && s.skate && t - s.skate.at < 0.46 && t >= s.skate.at ? { q: (t - s.skate.at) / 0.46, dir: s.skate.dir || 1 } : null;
  const wl = info.wall && !stp && !wk ? info.wall : null, wq = wl ? clamp(wl.q, 0, 1) : 0;
  const se = sk ? hump(sk.q) * (1 - 0.6 * Math.min(1, Math.abs(s.ln || 0))) : 0, m = i.m * (1 - 0.75 * se) * (1 - wq);
  const skid = !stp ? s.skid || 0 : 0;
  const sK = stp ? stp.k : 0, sV = stp ? stp.v : 0, sUp = stp && stp.t > stp.T * 0.55 ? 1 - ease((stp.t - stp.T * 0.55) / 0.6) : 1;
  const skidA = stp ? stp.side * 1.45 * sK : skid * 0.55 * (s.skidSide || 0);
  let ins = idle != null ? 0 : stp ? stp.side * sK * (0.35 + 0.75 * sV) * sUp : (s.ln || 0) * BODY.lean * (1 - 0.85 * air) * (1 - 0.3 * D);
  if (wl) ins += (wl.dir * 1.45 - ins) * wq;
  const hard = Math.abs(ins);
  const fl = stp ? 0.8 * sK * sUp : (s.flex || 0) * (1 - air);
  const pushK = push >= 0 ? hump(Math.min(1, push / 0.7)) : 0;
  const tuck = TK && TK.tuck || 0, ext = TK && TK.ext || 0, absorb = TK && TK.absorb || 0;
  const spring = push >= 0 ? hump(push / 0.42) : 0, set = WT && WT.set || 0, heel = WT && WT.back || 0;
  const bob = WT && WT.bob ? WT.bob : 0, breath = idle != null ? 0.05 * Math.sin(idle * Math.PI * 2 * 0.55) : 0;

  const skis = i.head - skidA, bodyA = skis + i.body + (stp ? stp.side * 1.45 * sK * 0.72 : 0);
  const P = pose({});
  let half = lerp(lerp(1.15, 0.8, fast), 0.62, m); half += (0.62 - half) * air; half += (0.5 - half) * tuck + 0.18 * ext + 0.12 * absorb; half += (0.55 - half) * D;
  const out = -ins * 0.95 * (1 - 0.7 * m), lead = (1 - m) * 0.75;
  const roll = clamp(ins * (0.62 + 0.25 * hard) + (stp ? 0 : skid * 0.35 * (s.skidSide || 0)), -0.95, 0.95);
  const feet = [-1, 1].map(sd => {
    let x = out + sd * (half + 0.12 * hard), y = lead * Math.max(0, ins * sd) - 0.1, z = 0, yaw = 0, pitch = 0, r = roll * (sd * ins > 0 ? 1.05 : 0.95);
    if (idle != null && idle < 2.2 && !(WT && WT.set != null)) y += 0.6 * Math.sin(idle * Math.PI * 2 * 1.35 + (sd > 0 ? Math.PI : 0)) * Math.max(0, 1 - idle / 2.2);
    if (WT && WT.skis) y += WT.skis[sd > 0 ? 1 : 0];
    if (WT && WT.lift) { const q = WT.lift[sd > 0 ? 1 : 0]; z += 1.15 * q; y += 0.3 * q; pitch -= 0.13 * q; }
    if (set) y += (sd > 0 ? 0.3 : -0.3) * set;
    if (sk && sd === -sk.dir) { yaw = -sd * 0.42 * se; x += sd * 0.75 * se; z = 0.75 * se; y -= 0.55 * se; pitch = -0.1 * se; }
    if (sk && sd === sk.dir) r += sk.dir * 0.12 * se;
    if (TK) {
      if (TK.spread) { yaw += -sd * 0.5 * TK.spread; x += sd * 1.15 * TK.spread; z += 0.3 * TK.spread; r += -sd * 0.25 * TK.spread; }
      if (TK.star) { yaw += -sd * 0.95 * TK.star; x += sd * 2.1 * TK.star; y += 0.2 * TK.star; z += 0.7 * TK.star; r += -sd * 0.35 * TK.star; }
      z += 1.25 * tuck; pitch += 0.1 * tuck + (TK.tips || 0);
    }
    if (air && !TK) { z += 0.35 * air; pitch += 0.06 * air; }
    if (wk && wk.style === 'ski' && sd === -wk.side) { const k = Math.min(1, wk.e / 0.1) * wk.a; x += sd * 1.4 * k; y += 0.3 * k; z += 0.9 * k; yaw += -sd * 0.62 * k; r += -sd * 0.35 * k; }
    if (wk && wk.style === 'back') { pitch += 0.22 * wk.a; }
    if (D) { const w = Math.sin(t * 5.2); pitch += D * (0.13 + 0.05 * w); z += D * 0.12 * w; r *= 1 - 0.35 * D; }
    return { x, y, z, yaw, pitch, r };
  });
  P.foot = feet.map(f => turn([f.x, f.y, f.z], skis));
  P.ski = feet.map(f => qm(face(skis + f.yaw, f.r), qaxis(1, 0, 0, f.pitch)));
  P.arc = feet.map(f => ins * 0.42 * (1 - m) * (1 - air) * (1 - skid) * (stp ? 0 : 1));

  const rise = 0.35 * clamp(1 - fl * 2.2, 0, 1) * clamp(speed / 25, 0, 1);
  let z = idle != null ? 3.85 + breath - 0.75 * bob : 3.42 + rise - 0.62 * fl;
  z = lerp(z, 2.55, m); z += 0.45 * spring; z -= 0.75 * pushK; z += 0.45 * air * (1 - tuck) + 0.35 * ext - 0.9 * absorb - 0.35 * tuck;
  let px = ins * 1.35 * (1 - 0.6 * m) + (WT && WT.x || 0) + (sk ? sk.dir * 0.6 * se : 0), py = lerp(-0.35 - 0.3 * fl, -1.05, m) - 0.45 * pushK - 0.55 * absorb - (idle != null ? -0.15 : 0) - 0.7 * heel + 0.55 * spring;
  if (D) { py -= 0.3 * D; z += D * (0.12 + 0.18 * Math.sin(t * 5.2 - 0.9)); }
  if (stp) py -= 0.2 * sK;
  if (wk && wk.style === 'back') { py -= 1.1 * wk.h; z -= 0.75 * Math.max(0, wk.h); }
  if (wk && wk.style === 'hand') { px += wk.side * 1.0 * Math.max(0, wk.h); z -= 0.9 * Math.max(0, wk.h); }
  if (wk && wk.style === 'ski') px -= wk.side * -0.5 * wk.a;
  if (stp) { z -= 0.55 * sK * sUp; z += (3.9 - z) * (1 - sUp); py += 0.35 * (1 - sUp); }
  if (wl) { px += wl.dir * 0.55 * wq; z -= 0.95 * wq; }
  P.p = turn([px, py, z], bodyA); P.p[2] = z;
  const nod = (1 - 0.6 * (1 - sUp)) * lerp(idle != null ? 0.36 + 0.25 * bob : 0.62 + 0.12 * fast + 0.2 * fl, 1.3, m) + 0.55 * pushK + 0.5 * absorb + 0.3 * tuck - 0.12 * ext - 0.12 * air * (1 - tuck) + 0.42 * set - 0.2 * spring;
  const tall = 0.22 * D;
  let tip = ins * 0.3 * (1 - m), back = -ins * 0.42 * (1 - m), twist = 0;
  if (sk) { tip += sk.dir * 0.12 * se; }
  if (TK && TK.lead) twist += TK.lead; if (WT && WT.turn) twist += WT.turn;
  let nodP = (nod - tall) * 0.55, nodC = (nod - tall) * 0.5;
  if (wk && wk.style === 'back') { nodP -= 0.55 * wk.h; nodC += 0.25 * wk.h; }
  if (wk && wk.style === 'hand') { tip += wk.side * 0.45 * Math.max(0, wk.h); }
  if (wl) { tip += wl.dir * 0.42 * wq; back += wl.dir * 0.2 * wq; twist += wl.dir * -0.22 * wq; }
  if (wk && wk.style === 'rock') { back += wk.side * 0.3 * Math.sin(wk.e * Math.PI * 2 * (3.2 - 1.2 * wk.q)) * wk.a; }
  P.q = face(lerp(skis, bodyA, 0.45), tip, nodP);
  P.chest = [(bodyA - skis) * 0.55 + twist, back, nodC];
  let look = 0, gl = 0;
  if (L.look.head && s.look != null && idle == null) look = clamp(s.look - bodyA, -1.1, 1.1) * L.look.head;
  if (idle != null) look = (s.look != null ? clamp(s.look - i.head, -0.8, 0.8) : 0) * (idle < 1.1 ? 1 : 0.4) + (idle > 1.1 && idle < 2.3 ? -0.55 * Math.sin((idle - 1.1) / 1.2 * Math.PI) : 0);
  if (WT) look = WT.look || 0;
  if (L.act.glance && s.glance) { const e = t - s.glance.at; if (e >= 0 && e < 0.8) { gl = Math.sin(e / 0.8 * Math.PI) * s.glance.k; look = look * (1 - gl) - s.glance.side * 2.0 * gl; } }
  if (gl) P.chest[0] -= s.glance.side * 0.35 * gl;
  if (TK && TK.look) look += TK.look;
  if (wk && wk.style === 'quiver') look += Math.sin(wk.e * 30) * 0.12 * wk.a;
  P.head = [look, -(tip + back) * 0.8, -nod - lerp(0.22, 0.1, m) + 0.12 * absorb + (WT && WT.bob ? 0.1 * WT.bob : 0) - (idle != null ? 0.32 : 0)];

  const tips = s.tips || null, plant = i.plant, hz = z + lerp(0.15, 0.05, m);
  const ox = px, oy = py;
  [-1, 1].forEach((sd, n) => {
    let hx = sd * lerp(1.95, 0.42, m), hy = lerp(2.15 + 0.2 * fast, 3.35, m), h = hz, tx, ty, tz = 0.1;
    if (tips) { tx = tips[n][0]; ty = tips[n][1]; } else { tx = sd * 3.1; ty = -2.6; }
    const set = plant && plant.side === sd;
    tz = set ? 0 : lerp(0.35, 0.05, clamp(ty / 3, 0, 1));
    hy += (1 - m) * 0.42 * clamp(ty / 3, -0.6, 1.3); h += (1 - m) * 0.2 * clamp(ty / 3, -0.4, 1);
    hy += (1 - m) * 0.35 * ins * sd; h += (1 - m) * 0.3 * ins * sd;
    tx = lerp(tx, sd * 1.5, m); ty = lerp(ty, -2.3, m); tz = lerp(tz, 2.6, m);
    if (D) { hx += sd * 0.35 * D; h += 0.5 * D; }
    if (idle != null) { hx = sd * 1.95; hy = 1.65; h = z - 0.1; tx = sd * 2.7; ty = 3.1; tz = 0; }
    if (WT) {
      if (WT.x) tx -= WT.x;
      if (WT.both) { const q = WT.both; hx += (sd * q.x - hx) * q.k; hy += (q.y - hy) * q.k; h += (z + 0.5 - h) * q.k; tx += (sd * q.px - tx) * q.k; ty += (q.py - ty) * q.k; tz += (q.pz - tz) * q.k; }
      if (set) { hx += (sd * 1.5 - hx) * set; hy += (2.75 - hy) * set; h += (z + 0.55 - h) * set; tx += (sd * 1.95 - tx) * set; ty += (4.1 - ty) * set; tz *= 1 - set; hy += 0.35 * heel; }
      if (WT.hand && WT.hand.side === sd) {
        const q = WT.hand, high = clamp((1.7 - Math.abs(q.x)) / 0.8, 0, 1);
        hx += (sd * q.x - hx) * q.k; hy += (q.y + 0.6 - hy) * q.k; h += (lerp(h + 0.6, z + 2.1, high) - h) * q.k; tx += (sd * q.px - tx) * q.k; ty += (q.py - ty) * q.k; if (high > 0.5) tz = lerp(tz, 1.5, q.k);
      }
    }
    if (pushK > 0 || (push >= 0 && push < 0.25)) {
      const q = Math.max(0, push), g = clamp((q - 0.2) / 0.5, 0, 1);
      hx = sd * 1.35; hy = lerp(3.0, -0.6, ease(g)); h = lerp(z + 1.1, z - 0.6, ease(Math.min(1, q / 0.55))); tx = sd * 1.8; ty = q < 0.2 ? 3.6 : 3.6 - 7.4 * g; tz = 0;
    }
    if (air) { hx += (sd * 2.7 - hx) * air; hy += (1.35 - hy) * air; h += (z + 1.1 - h) * air; tx += (sd * 4.3 - tx) * air; ty += (-1.8 - ty) * air; tz += (z - 1.2 - tz) * air; }
    if (sk) { if (sd === sk.dir) { hy += 0.9 * se; h += 0.3 * se; } else { hx += sd * 0.5 * se; hy -= 1.5 * se; h -= 0.2 * se; } }
    if (TK) {
      const go = (q, a, b) => { hx += (a[0] - hx) * q; hy += (a[1] - hy) * q; h += (a[2] - h) * q; tx += (b[0] - tx) * q; ty += (b[1] - ty) * q; tz += (b[2] - tz) * q; };
      if (TK.arms) go(TK.arms, [sd * 0.75, 1.5, z + 1.2], [sd * 1.5, -3.2, z + 0.4]);
      if (TK.spread) go(TK.spread, [sd * 3.0, 0.7, z + 1.9], [sd * 6.4, -0.8, z + 1.6]);
      if (TK.star) go(TK.star, [sd * 3.3, 1.5, z + 2.0], [sd * 7.2, 3.4, z + 1.9]);
      if (TK.wing) go(TK.wing, [sd * 2.85, 0.5, z + 1.9], [sd * 3.8, -4.4, z + 1.7]);
      if (TK.reach) go(TK.reach, [sd * 2.2, 2.4, z + 0.4], [sd * 3.3, -2.4, z - 2]);
      if (TK.pick) { if (sd === TK.to) go(TK.pick, [sd * 2.5, 0.7, z + 3.2], [sd * 3.6, -2.4, z + 1.4]); else go(TK.pick, [sd * 2.7, 1.5, z + 0.9], [sd * 4.8, -0.6, z + 1.8]); }
      if (TK.wave && (sd === TK.to || TK.to === 0)) { const w = Math.sin((TK.ph || 0) - (TK.to === 0 && sd > 0 ? 1.1 : 0)); go(TK.wave, [sd * (3.75 - 0.4 * w * w), 0.7 + 2.3 * w, z + 2.7], [sd * 2.7, 0.3 + 0.8 * w, z + 0.3]); }
      if (TK.cheer) go(TK.cheer, [sd * 2.75, 1.7, z + 3.3], [sd * 3.6, -2.2, z + 3.0]);
      if (TK.hurl) { const w = TK.w, a = Math.min(1, w), b = Math.max(0, w - 1), mid = (p, q, r) => p.map((v, k) => lerp(lerp(v, q[k], a), r[k], b)); if (sd === TK.to) go(TK.hurl, mid([sd * 3.5, -1.5, z + 2.3], [sd * 2.6, 2.3, z + 3.1], [sd * 0.5, 3.1, z + 0.7]), [sd * 2.6, -3, z]); else go(TK.hurl, mid([sd * 1.5, 2.9, z + 1.5], [sd * 2.3, 0.4, z + 0.7], [sd * 2.5, -0.6, z + 0.4]), [sd * 3.2, -3, z - 1]); }
      if (TK.stow && sd === TK.to) go(TK.stow, [sd * 0.55, 1.15, z + 1.3], [sd * 2.6, -2.2, z - 0.6]);
      if (TK.hang && sd === TK.to) { tx += (hx + sd * 0.5 - tx) * TK.hang; ty += (hy - 0.9 - ty) * TK.hang; tz += (h - 4 - tz) * TK.hang; }
      if (TK.free === sd) P.held[n] = 0;
      if (absorb) go(Math.min(1, absorb), [sd * 2.1, 2.7, z + 0.4], [sd * 3.0, -2.6, 0.9]);
      if (TK.load) go(TK.load, [sd * 1.75, -1.0, z + 0.1], [sd * 3.0, -5.4, z + 0.9]);
      if (TK.mill) {
        const M = TK.mill, ph = M.e * (13 - 5 * M.e) * M.dir + (sd > 0 ? 0 : Math.PI * 0.85), a = [sd * (2.3 + 0.5 * Math.cos(ph)), 1.0 + 1.6 * Math.sin(ph), z + 1.4 + 1.1 * Math.cos(ph)];
        go(M.a, a, [a[0] + sd * 3, a[1] + 2.2 * Math.sin(ph), a[2] + 1.5 * Math.cos(ph)]);
      }
    }
    if (wk && wk.style !== 'quiver' && !(TK && TK.mill)) {
      const o2 = Math.min(1, wk.a * 1.6) * (wk.style === 'hand' && sd === wk.side ? 0 : 1);
      const [ax, ay] = wk.style === 'back' ? [sd * 2.1, 3.1] : [sd * (2.7 + 0.3 * Math.sin(wk.e * 17 + sd)), 1.1 + 0.8 * Math.sin(wk.e * 11 + sd * 2)];
      hx += (ax - hx) * o2; hy += (ay - hy) * o2; h += (z + 1.2 + 0.7 * Math.sin(wk.e * 13 + sd * 1.4) - h) * o2;
      tx += (sd * 5.4 - tx) * o2; ty += (ay - 0.6 - ty) * o2; tz += (z + 0.6 - tz) * o2;
      if (wk.style === 'hand' && sd === wk.side) { const q = clamp(wk.h * 1.4, 0, 1); hx += (sd * 2.9 - hx) * q; hy += (1.2 - hy) * q; h += (0.35 - h) * q; tx += (sd * 4.5 - tx) * q; ty += (-3 - ty) * q; tz += (0.5 - tz) * q; }
    }
    if (wl && !TK) {
      const inside = sd === wl.dir, [ax, ay, az, bx, by, bz] = inside ? [sd * 2.55, 0.1, 0.3, sd * 2.9, -4.4, 0.35] : [sd * 2.5, 1.5, z + 1.15, sd * 4.6, -1.6, z + 0.9];
      hx += (ax - hx) * wq; hy += (ay - hy) * wq; h += (az - h) * wq; tx += (bx - tx) * wq; ty += (by - ty) * wq; tz += (bz - tz) * wq;
    }
    P.hand[n] = turn([hx + ox, hy + oy, h], bodyA); P.tip[n] = turn([tx + ox, ty + oy * 0.5, tz], bodyA);
    P.hand[n][2] = h; P.tip[n][2] = tz;
  });
  P.elbow = [1, lerp(-0.5, 0.1, m), lerp(-0.55, -0.9, m)];
  if (TK && TK.big) return aloft(P, TK.big, skis);
  return TK && TK.trip ? mix(P, tripped(TK.reel || 0, TK.side || 0), TK.trip) : P;
}

const wide = f => [f(-1), f(1)];
const SHAPES = {
  flip: B => {
    const up = ease(1 - B.p / 0.25), look = ease((B.p - 0.5) / 0.25), on = hump(B.p);
    return pose({ p: [0, 0, 4.72], q: face(0, 0, -0.1), chest: [0, 0, -0.34 - 0.16 * on], head: [0, 0, -0.5 - 0.25 * look], foot: wide(s => [s * (0.5 + 0.3 * on), -0.5 * on, 0.05 * on]), ski: wide(s => face(s * -0.07 * on)),
      hand: wide(s => [s * lerp(3.5, 2.3, up), lerp(-0.4, 0.9, up), lerp(8.7, 9.9, up)]), tip: wide(s => [s * lerp(7.6, 5.2, up), lerp(-2.4, -1.6, up), lerp(10.9, 13, up)]), elbow: [0.2, -0.3, -0.6] });
  },
  loop: B => pose({ p: [0, 0, 4.5], q: face(0, 0, -0.04), chest: [0.16 * B.dir, 0.1 * B.dir, -0.14], head: [0.1 * B.dir, 0.18 * B.dir, -0.3], foot: wide(s => [s * 1.5, 0, 0.05]), ski: wide(s => face(0, -s * 0.16)),
    hand: wide(s => [s * 3.1, 0.3, 9.3]), tip: wide(s => [s * 6.4, -1.4, 12.6]), elbow: [0.5, -0.4, -0.3] }),
  swan: B => {
    const k = 1.3, z = 4.72, l = [2.28, 2.3], u = clamp((B.p - 0.06) / 0.72, 0, 1), open = 1 - (1 - u) ** 2.6, w = lerp(1.3, -0.36, open) + 0.04 * Math.sin(B.t * 6), R = 3.05, rise = ease((B.p - 0.55) / 0.2);
    return pose({ p: [0, 0, z], q: face(0, 0, 0), chest: [0, 0, -0.46 - 0.3 * rise], head: [0, 0, -0.8 - 0.15 * rise], foot: wide(s => [s * 0.55, -l[1] * Math.sin(k), z - l[0] - l[1] * Math.cos(k)]), ski: wide(s => qm(qaxis(0, 0, 1, -s * 0.13 * open), qaxis(1, 0, 0, -k))),
      hand: wide(s => [s * (0.9 + R * Math.cos(w)), -0.7, 7.6 + R * Math.sin(w)]), tip: wide(s => [s * (0.9 + (R + 5) * Math.cos(w - 0.3 * open)), -1.8, 7.6 + (R + 5) * Math.sin(w - 0.3 * open)]), elbow: [0.2, -0.5, 0.2] });
  },
};
const OVER = {
  flip: B => qm(qaxis(0, 0, 1, 0.24 * B.dir * hump(B.p)), qaxis(1, 0, 0, B.a)),
  loop: B => qm(qaxis(1, 0, 0, 0.3 * B.q), qaxis(0, 1, 0, B.dir * B.a)),
  swan: B => qm(qaxis(0, 1, 0, B.dir * 0.16 * Math.sin(B.p * 6.3) * B.q), qaxis(1, 0, 0, -B.a)),
};
function aloft(P, B, yaw) {
  const z = qaxis(0, 0, 1, yaw), back = qaxis(0, 0, 1, -yaw);
  return somersault(mix(P, spun(SHAPES[B.kind](B), yaw), B.q), qm(qm(z, OVER[B.kind](B)), back));
}
function tripped(e, dir) {
  const ph = e * 15, arm = sd => { const a = ph + (sd > 0 ? 0 : 2.4); return [sd * (2.5 + 0.5 * Math.cos(a)), 4.3 + 0.9 * Math.sin(a), 3.5 + 1.5 * Math.cos(a)]; }, L = arm(-1), R = arm(1), kick = Math.min(1, e / 0.16);
  return pose({ p: [0.25 * dir, 1.0, 3.3], q: facing([0.16 * dir, 0.42, -0.9], [0.1 * dir, 0.9, 0.42]), chest: [0.2 * dir, 0.12 * dir, -0.1], head: [0.1 * dir, 0, -0.8], foot: [[-0.95, -1.9, 0.5 + 1.1 * kick], [0.95, -1.4, 0.3 + 0.7 * kick]], ski: [face(0.2, 0, 0), face(-0.26, 0, 0)].map((q, n) => qm(q, qaxis(1, 0, 0, (n ? -0.42 : -0.62) * kick))), hand: [L, R], tip: [[L[0] - 3.4, L[1] - 0.6, L[2] + 1.6], [R[0] + 3.4, R[1] - 0.2, R[2] + 1.4]] });
}

const board = (yaw, roll = 0, pitch = 0) => qm(face(yaw, roll), qaxis(1, 0, 0, pitch));
const both = f => [f(-1), f(1)];
function flip(P) {
  const v = a => [-a[0], a[1], a[2]], q = a => [a[0], a[1], -a[2], -a[3]], sw = (a, f) => [f(a[1]), f(a[0])], id = a => a;
  return { p: v(P.p), q: q(P.q), chest: [-P.chest[0], -P.chest[1], P.chest[2]], head: [-P.head[0], -P.head[1], P.head[2]], hand: sw(P.hand, v), foot: sw(P.foot, v), ski: sw(P.ski, q), on: sw(P.on, id), held: sw(P.held, id), tip: sw(P.tip, v), arc: [-P.arc[1], -P.arc[0]], elbow: P.elbow };
}
export function spun(P, a) {
  const r = v => turn(v, a), z = qaxis(0, 0, 1, a), two = (x, f) => [f(x[0]), f(x[1])];
  return { ...P, p: r(P.p), q: qm(z, P.q), hand: two(P.hand, r), foot: two(P.foot, r), ski: two(P.ski, q => qm(z, q)), tip: two(P.tip, r) };
}

const THROWN = {
  bounce: () => pose({ p: [0, -1.0, 2.7], q: facing([0, 1, 0.2], [0, -0.3, 0.95]), chest: [0, 0, 0.55], head: [0, 0, 0.1], foot: [[-0.8, 1.3, 0.35], [0.8, 1.3, 0.35]], ski: [board(0.12, 0, 0.3), board(-0.12, 0, 0.3)], hand: [[-2.3, 1.5, 4.9], [2.3, 1.5, 4.9]], tip: [[-5, 3.5, 6.5], [5, 3.5, 6.5]] }),
  sit: () => pose({ p: [-0.4, -0.8, 2.3], q: facing([0.4, 0.9, 0.1], [-0.25, -0.2, 0.95]), chest: [0, 0.2, 0.4], head: [-0.2, 0, -0.2], foot: [[0.1, 1.1, 0], [0.7, 0.3, 0]], ski: [board(-0.8, -0.3), board(-0.8, -0.3)], hand: [[-2.6, 0.1, 3.6], [2.4, 1.6, 4.6]], tip: [[-6, -2, 3], [5.6, 3.4, 6]] }),
  side: () => pose({ p: [-0.5, -0.3, 2.0], q: facing([0.3, 0.9, 0.2], [-0.72, -0.25, 0.65]), chest: [0.2, 0.25, 0.3], head: [-0.3, 0.3, -0.3], foot: [[1.3, 1.5, 0], [1.9, 0.6, 0.35]], ski: [board(-0.95, 0.7), board(-0.85, 0.75)], hand: [[-3.2, -0.6, 1.2], [0.5, 1.2, 5.2]], tip: [[-7, -3, 1.5], [3.5, 3.4, 8]] }),
  face: () => pose({ p: [0, 0.2, 3.1], q: facing([0, 0.35, -0.95], [0.08, 0.92, 0.4]), chest: [0, 0, -0.2], head: [0.1, 0, -0.75], foot: [[-0.7, -2.6, 2.2], [0.75, -2.2, 1.9]], ski: [board(0.18, 0, -0.95), board(-0.22, 0, -0.8)], hand: [[-1.5, 4.3, 2.6], [1.6, 4.5, 2.4]], tip: [[-5, 6, 4], [5.4, 6.4, 3.6]] }),
};
THROWN.spin = THROWN.side;
const DOWN = {
  bounce: () => pose({ p: [0, -1.2, 0.85], q: facing([0, 1, 0.3], [0.06, -0.42, 0.9]), chest: [0.05, 0, 0.42], head: [0.12, 0, 0.1], foot: [[-1.0, 1.15, 0], [1.05, 1.0, 0]], ski: [board(0.34, -0.12, 0.12), board(-0.3, 0.14, 0.12)], hand: [[-1.8, -2.3, 0.4], [1.8, -2.4, 0.4]], tip: [[-6.2, -4.3, 0.15], [6.3, -4.0, 0.15]], elbow: [0.8, -0.8, 0.2] }),
  sit: () => pose({ p: [-0.5, -1.0, 0.85], q: facing([0.55, 0.85, 0.1], [-0.18, -0.3, 0.93]), chest: [0.05, 0.05, 0.4], head: [0.15, 0, -0.15], foot: [[0.55, 1.75, 0], [0.65, 0.8, 0]], ski: [board(-1.42, 0.22), board(-1.36, 0.22)], hand: [[-2.4, -2.0, 0.4], [1.5, 0.6, 2.3]], tip: [[-6.6, -3.6, 0.15], [4.9, 3.5, 0.6]], elbow: [0.9, -0.6, 0] }),
  side: () => pose({ p: [0, -0.3, 0.78], q: facing([0.25, 0.8, 0.55], [-0.82, -0.5, 0.2]), chest: [0.1, 0.25, 0.25], head: [0, 0.25, -0.25], foot: [[2.2, 2.1, 0.05], [2.6, 1.2, 0.35]], ski: [board(-1.28, 0.75), board(-1.18, 0.7)], hand: [[-3.7, -2.9, 0.35], [-0.7, 1.7, 1.9]], tip: [[-7.6, -5.8, 0.15], [3.6, 3.9, 2.4]], elbow: [0.7, -0.3, 0.6] }),
  face: () => pose({ p: [0, -0.7, 0.72], q: facing([0, 0.1, -1], [0.1, 0.99, 0.06]), chest: [0, 0.06, -0.2], head: [0.3, 0, -0.62], foot: [[-1.1, -4.0, 0.25], [1.05, -4.2, 0.25]], ski: [facing([-0.92, -0.4, -0.05], [-0.25, 0.75, 0.6]), facing([0.92, -0.45, -0.05], [0.25, 0.75, 0.6])], hand: [[-1.9, 3.7, 0.35], [1.6, 4.3, 0.35]], tip: [[-6.2, 5.6, 0.15], [5.6, 6.6, 0.15]], elbow: [1, 0, 0.1] }),
  tumble: () => pose({ p: [0, 0.2, 0.74], q: facing([0.05, 0.12, 1], [0.3, -0.95, 0.04]), chest: [0, 0.08, 0.08], head: [0.3, 0, 0.12], foot: [[-1.35, 3.9, 0.3], [1.1, 3.7, 0.3]], ski: [facing([-0.5, 0.25, 0.8], [0.1, -1, 0.15]), facing([0.6, 0.25, 0.75], [-0.1, -1, 0.15])], hand: [[-2.1, -3.4, 0.35], [3.2, -2.4, 0.35]], tip: [[-6.4, -5.6, 0.15], [7.8, -4.4, 0.15]], elbow: [0.8, 0.2, 0.3] }),
};
DOWN.spin = DOWN.side;

const ACROSS = -1.5;
const UP = {
  knees: () => pose({ p: [-0.35, -0.5, 1.45], q: facing([0.85, 0.5, -0.15], [0.3, 0.15, 0.93]), chest: [0.1, 0.1, 0.55], head: [0.1, 0, -0.35], foot: both(sd => add([0.2, 0.75, 0], turn([sd * 0.5, 0, 0], ACROSS))), ski: [board(ACROSS, 0.28), board(ACROSS, 0.28)], hand: [[1.5, 1.6, 1.9], [-0.9, -2.3, 0.4]], tip: [[2.0, 3.0, 0], [-5.4, -3.8, 0.15]], elbow: [0.6, -0.4, -0.7] }),
  push: () => pose({ p: [-0.1, -0.15, 2.35], q: facing([0.85, 0.35, -0.35], [0.45, 0.08, 0.88]), chest: [0.05, 0, 0.6], head: [0, 0, -0.5], foot: both(sd => add([0.1, 0.4, 0], turn([sd * 0.55, 0, 0], ACROSS))), ski: [board(ACROSS, 0.2), board(ACROSS, 0.2)], hand: both(sd => { const v = turn([sd * 1.05, 2.0, 0], ACROSS); return [v[0], v[1] + 0.15, 3.3]; }), tip: both(sd => turn([sd * 1.7, 1.5, 0], ACROSS)), elbow: [0.3, -0.5, -1] }),
};
const upright = (yaw, l, r, zl, zr) => pose({ p: [0, -0.15, 3.5], q: face(yaw * 0.9, 0, 0.34), chest: [-yaw * 0.12, 0, 0.3], head: [-yaw * 0.35, 0, -0.55], foot: both(sd => { const v = turn([sd * 0.78, -0.05, 0], yaw); return [v[0], v[1], sd < 0 ? zl : zr]; }), ski: [board(l, Math.sin(l) * -0.16), board(r, Math.sin(r) * -0.16)],
  hand: both(sd => { const v = turn([sd * 1.95, 1.75, 0], yaw); return [v[0], v[1], 3.6]; }), tip: both(sd => { const v = turn([sd * 2.9, -1.9, 0], yaw); return [v[0], v[1], 0.35]; }) });

function roll(th, e, q, sd) {
  const spin = qm(qaxis(0, 0, 1, sd * 0.5 * Math.sin(th * 0.5) * (1 - q)), qaxis(1, 0, 0, -th)), fly = (1 - q) * 0.9;
  const c = [0.3 * sd * Math.sin(th * 0.5), 0, 1.55 + fly * Math.abs(Math.sin(th * 0.5 + 0.4))], up = qrot(spin, [0, 0, 1]);
  const at = v => { const w = add(add(c, up, -0.9), qrot(spin, v)); return [w[0], w[1], Math.max(0.3, w[2])]; }, W = Math.sin;
  const foot = both(s => at([s * (0.75 + 0.35 * W(e * 15 + s)), 1.5 + 0.5 * W(e * 12 + s * 2), -1.7 + 0.4 * W(e * 17 - s)]));
  return pose({ p: at([0, 0, 0]), q: spin, chest: [0.15 * W(e * 9), 0, 0.65], head: [0.2 * W(e * 11), 0, 0.35], foot, ski: both(s => qm(spin, board(-s * 0.35 + 0.2 * W(e * 13 + s), 0, 0.45 + 0.3 * W(e * 14 + s * 2)))),
    hand: both(s => at([s * (1.8 + 0.5 * W(e * 13 + s * 2)), 1.6 + 0.9 * W(e * 10 + s), 2.6 + 0.9 * W(e * 16 - s)])), tip: both(s => at([s * 6, 3 + 2 * W(e * 9 + s), 4 * W(e * 8 + s)])) });
}

export function lost(f) {
  const out = [null, null, null, null];
  for (const q of f.gear || []) { const o = q.what === 'ski' ? 0 : 2; let i = q.off > 0 ? 1 : 0; if (out[o + i]) i = 1 - i; out[o + i] = q; }
  return out;
}
export function stray(f, q, i, { slid, p, back, hill, side }) {
  const up = f.up || 1, D = [f.dx * f.dist / hill, f.dist / hill], S = (f.slant || 0) / hill, m = q.at * (2 - q.at), age = f.t * (slid - q.at) + p * up, hop = Math.max(0, 1 - age / 0.4), sd = i % 2 ? 1 : -1;
  const w = clamp(age / (f.t * (1 - q.at) + (RISE.clip - 0.03) * up), 0, 1), go = w * (2 - w), rest = slid < 1 ? [back.x + D[0] + S, back.y + D[1]] : [0, 0];
  const by = i < 2 ? [0.2 * side, 0.75 - side * sd * 0.5] : [2.2 * sd, 0.4], lies = lerp((q.a - 1.55) * 0.35, -side * 1.5, ease((w - 0.6) / 0.4));
  return { at: [lerp(back.x + D[0] * m + S * q.at * q.at, rest[0] + by[0], go) + q.off * 0.8 * Math.sin(Math.PI * go), lerp(back.y + D[1] * m, rest[1] + by[1], go), 6.4 * hop * (1 - hop)], yaw: lerp(lies, q.a * 2 - 3, hop) + hop * 5 * sd, roll: hop * 7 * sd };
}
const poled = (yaw, w, l = yaw, r = yaw, zl = 0, zr = 0) => {
  const g = clamp((w - 0.16) / 0.4, 0, 1), k = ease(w / 0.16) * (1 - ease((w - 0.6) / 0.4)), fold = hump(clamp((w - 0.06) / 0.8, 0, 1)), P = upright(yaw, l, r, zl, zr), at = (x, y, z, v) => { const q = turn([lerp(x, v[0], k), lerp(y, v[1], k), 0], yaw); return [q[0], q[1], lerp(z, v[2], k)]; };
  const hip = turn([0, -0.55 * fold, 0], yaw); P.p = [P.p[0] + hip[0], P.p[1] + hip[1], P.p[2] - 0.7 * fold]; P.q = face(yaw * 0.9, 0, 0.34 + 0.5 * fold); P.chest = [P.chest[0], 0, 0.3 + 0.2 * fold]; P.head = [P.head[0], 0, -0.55 - 0.3 * fold];
  P.hand = both(sd => at(sd * 1.95, 1.75, 3.6, [sd * 1.35, lerp(3.1, -1.3, ease(g)), lerp(4.3, 2.7, ease(g))])); P.tip = both(sd => at(sd * 2.9, -1.9, 0.35, [sd * 1.8, 3.5 - 7.6 * g, 0]));
  return P;
};
const LAND = [0.13, 0.36];
export const RISE = { rest: 0.16, knees: 0.4, push: 0.56, stand: 0.7, clip: 0.44 };

export function falling(info, s) {
  if (info.fall.dive) return dived(info, s);
  const flown = info.fall.toss; if (flown && info.time - info.fall.at < flown.air) return tossed(info, s);
  const f = info.fall, how = DOWN[f.how] ? f.how : f.hard ? 'face' : 'sit', sd = Math.sign(f.dx || f.vx) || 1, e = info.time - f.at, slid = info.slid ?? 1, p = info.p || 0, left = flown ? Math.max(0, 1 - (e - flown.air) / Math.max(0.01, f.t - flown.air)) : 1 - slid;
  const own = P => (sd < 0 ? flip(P) : P), from = s.last || upright(0, 0, 0, 0, 0);
  let P = own(DOWN[how]());
  if (left > 0) {
    const j = Math.sin(e * 27) * 0.5 + Math.sin(e * 41) * 0.5;
    P.p[2] += 0.1 * Math.abs(j) * left; P.chest[1] += 0.09 * j * left; P.head[0] += 0.1 * Math.sin(e * 19) * left;
    for (const i of [0, 1]) { P.hand[i][1] -= 0.9 * left * (how === 'face' ? 0.6 : 1); P.hand[i][2] += 0.35 * left * Math.abs(Math.sin(e * 23 + i)); P.foot[i][2] += 0.18 * left * Math.abs(Math.sin(e * 21 + i * 2)); }
  } else {
    const still = e - (f.t || 0);
    P.chest[2] += 0.03 * Math.sin(info.time * 5); P.p[2] += 0.1 * Math.exp(-still * 7) * Math.sin(still * 22);
    if (how === 'bounce') P.head[0] += 0.3 * Math.sin(still * 17) * Math.max(0, 1 - still / 0.6);
  }
  if (flown) {
    const u = e - flown.air, b = hump(u / 0.26), c = hump((u - 0.05) / 0.3); P.p[2] += 0.15 * b; P.chest[2] += 0.35 * b; P.head[2] += 0.4 * c; for (const i of [0, 1]) { P.foot[i][2] += (1.5 - 0.5 * i) * b; P.hand[i][2] += (1.1 + 0.5 * i) * c; P.ski[i] = qm(P.ski[i], qaxis(1, 0, 0, 0.35 * b)); }
    P = spun(P, -flown.a);
  } else if (how === 'tumble') {
    const all = Math.PI * 1.5 + ((f.t || 0) > 0.75 ? Math.PI * 2 : 0), q = f.t > 0 ? Math.min(1, slid / 0.86) : Math.min(1, e / 0.5), th = 0.5 + (all - 0.5) * (1 - (1 - q) ** 1.6);
    P = mix(roll(th, e, q, sd), P, ease((q - 0.74) / 0.26));
  } else if (how === 'spin' && left > 0) P = spun(P, Math.sign(f.spin || sd) * Math.PI * 2 * Math.max(1, Math.round(Math.abs(f.spin || 0) / 6.283)) * -(left * left));
  if (how !== 'tumble' && e < LAND[1]) P = mix(own(THROWN[how]()), P, ease((e - LAND[0]) / (LAND[1] - LAND[0])));
  if (e < LAND[0]) P = mix(from, P, 1 - (1 - e / LAND[0]) ** 2);
  if (p > RISE.rest) {
    const go = Math.abs(info.go || 0) > 1.2 ? Math.sign(info.go) : sd, own2 = Q => (go < 0 ? flip(Q) : Q), R = RISE;
    if (p < R.knees) P = mix(P, own2(UP.knees()), ease((p - R.rest) / (R.knees - R.rest)));
    else if (p < R.push) P = mix(own2(UP.knees()), own2(UP.push()), ease((p - R.knees) / (R.push - R.knees)));
    else {
      const q = clamp((p - R.stand) / (0.985 - R.stand), 0, 1), w = a => clamp((q - a) / 0.31, 0, 1);
      const low = go > 0 ? 0 : 1, yaw = go * ACROSS, a = i => { const k = i === low ? [0, 0.46] : [0.23, 0.69]; return [yaw * (1 - 0.5 * ease(w(k[0])) - 0.5 * ease(w(k[1]))), 0.55 * (hump(w(k[0])) + hump(w(k[1])))]; };
      const [l, zl] = a(0), [r, zr] = a(1), U = info.poling != null ? poled((l + r) / 2, info.poling, l, r, zl, zr) : upright((l + r) / 2, l, r, zl, zr);
      P = p < R.stand ? mix(own2(UP.push()), U, ease((p - R.push) / (R.stand - R.push))) : U;
    }
  }
  lost(f).forEach((q, i) => { if (q && slid >= q.at && p < RISE.clip) (i < 2 ? P.on : P.held)[i % 2] = 0; });
  return P;
}

function tossed(info, s) {
  const f = info.fall, K = f.toss, e = info.time - f.at, W = Math.sin, sd = K.side, up = info.below || 0, all = K.over * Math.PI * 2, rate = all / (K.air - K.hook / 2), last = K.air - e;
  const th = e < K.hook ? 0.5 * rate * e * e / K.hook : rate * (e - K.hook / 2), fly = clamp((e - K.hook) / 0.25, 0, 1), bent = 1 - ease(clamp((e - 0.1) / 0.3, 0, 1)), curl = hump(clamp((e - 0.2) / (K.air - 0.45), 0, 1)), from = s.last || upright(0, 0, 0, 0, 0);
  const spin = qm(qaxis(0, 1, 0, sd * 0.32 * hump(clamp(e / K.air, 0, 1))), qaxis(1, 0, 0, th)), c = [0, 0.5 * bent, lerp(3.3, 2.4, clamp(e / K.air, 0, 1))], low = 0.3 - up;
  const at = v => { const w = add(c, qrot(spin, v)); return [w[0], w[1], Math.max(low, w[2])]; }, wave = (n, q) => W(e * n + q);
  const foot = both(i => at([i * (0.75 + 0.75 * fly + 0.25 * wave(7, i)), lerp(-1.1, 0.5 + 0.9 * curl, fly) + (0.75 * wave(8.5, i * 1.6)) * fly, lerp(-3.3, -3.05 + 0.8 * curl, fly) + 0.35 * wave(6.3, i * 2) * fly]));
  const hand = both(i => at([i * (2.6 + 0.35 * wave(6, i)), lerp(1.9, 0.1, fly) + 1.35 * wave(9, i * 1.3) * fly, lerp(1.2, 3.0, fly) + 1.1 * wave(9, i * 1.3 + 1.6) * fly]));
  const ski = both(i => qm(spin, board(-i * (0.12 + 0.3 * fly) + 0.22 * wave(7.5, i) * fly, i * 0.25 * fly, 0.5 * bent - (0.25 + 0.4 * wave(6.6, i * 2.1)) * fly)));
  let P = pose({ p: at([0, 0, 0]), q: spin, chest: [0.16 * wave(6, 1) * fly, 0.14 * sd * fly, lerp(-0.4, 0.1 + 0.42 * curl, 1 - bent)], head: [0.2 * wave(7, 0), 0, lerp(-0.5, 0.25 * curl, 1 - bent)], foot, ski, hand, tip: both(i => at([i * (6.4 + wave(5, i)), 1.4 + 2.6 * wave(7, i), 3 + 3.4 * wave(6, i * 2)])), elbow: [0.9, -0.2, 0.3] });
  const down = DOWN[f.how](), D = sd < 0 ? flip(down) : down; D.foot = D.foot.map(v => add(v, [0, 0, 0.9])); D.hand = D.hand.map(v => add(v, [0, 0, 0.7]));
  P = spun(mix(P, D, ease(clamp(1 - last / 0.3, 0, 1))), -K.a * ease(clamp(e / (0.55 * K.air), 0, 1)));
  if (e < 0.14) P = mix(from, P, ease(e / 0.14));
  lost(f).forEach((q, i) => { if (q && e > 0.07) (i < 2 ? P.on : P.held)[i % 2] = 0; });
  return P;
}

const moved = (P, d) => { const v = a => add(a, d); return { ...P, p: v(P.p), hand: P.hand.map(v), foot: P.foot.map(v), tip: P.tip.map(v) }; };
const STANDS = 3.5, SWIMS = 4.7;
function dived(info, s) {
  const f = info.fall, K = f.dive, e = info.time - f.at, [t1, t2, t3, t4, t5] = K.t, W = Math.sin, TAU = Math.PI * 2, sd = Math.sign(f.vx) || 1, a0 = K.toss ? -K.toss.a + (K.toss.over > 1 ? Math.PI : 0) : Math.atan2(-f.vx, Math.max(20, K.v)), a1 = Math.atan2(-(K.x2 - K.x1), K.y2 - K.y1);
  const way = q => { let d = a1 - a0; d -= TAU * Math.round(d / TAU); return a0 + d * q; }, home = q => { let d = -a1; d -= TAU * Math.round(d / TAU); return a1 + d * q; };
  const own = P => (sd < 0 ? flip(P) : P), from = s.last || upright(0, 0, 0, 0, 0);
  const trip = u => { const k = Math.min(1, u / 0.2), c = 0.9 * W(u * 17), P = own(pose({ p: [0.3, 0.7 + 1.2 * k, 3.4 - 0.5 * k], q: facing([0.12, 0.6 - 0.5 * k, -0.5 - 0.5 * k], [0.06, 0.5 + 0.45 * k, 0.8 - 0.6 * k]), chest: [0.2, 0.1, -0.1], head: [0.1, 0, -0.7], foot: [[-0.9, -1.4 * k, -0.5 + 1.0 * k], [0.9, -1.1 * k, -0.6 + 0.7 * k]], ski: [board(0.12, 0.1, -0.55 * k), board(-0.16, -0.1, -0.42 * k)],
    hand: [[-2.7, 2.6 + 1.2 * k, 4.4 + c], [2.6, 3.2 + 1.0 * k, 3.9 - c]], tip: [[-6.4, 1.5, 6.2 + c], [6.2, 2.6, 5.4 - c]] })); return P; };
  const inIt = own(pose({ p: [0, 2.6, 0.9], q: facing([0.05, 0.12, -0.98], [0.06, 0.98, -0.05]), chest: [0, 0.05, -0.2], head: [0.1, 0, -0.4], foot: [[-0.9, -1.2, 1.0], [0.8, -1.4, 0.7]], ski: [board(0.3, 0.1, -0.7), board(-0.24, -0.1, -0.55)], hand: [[-1.8, 6.2, 0.2], [1.5, 6.6, 0]], tip: [[-5.4, 7.6, 1.4], [5.2, 8.0, 1.0]] }));
  const under = u => { const k = Math.min(1, u / 0.6), r = 0.9 * k; return own(pose({ p: [0.4 * k, 2.2 - 0.6 * k, -3.2 - 0.6 * k], q: facing([0.75 * r, 0.3, -0.9 + 0.5 * r], [0.2, 0.9 - 0.3 * k, 0.1 + 0.55 * k]), chest: [0.2 * k, 0.1, 0.4 * k], head: [0.2, 0, -0.2], foot: [[-0.9, -1.4 + 0.8 * k, -4.2], [0.9, -1.2 + 0.6 * k, -4.4]], ski: [board(0.3 - 0.2 * k, 0, -0.3), board(-0.3 + 0.2 * k, 0, -0.2)], hand: [[-2.4 - 0.4 * k, 4.2 - 2.4 * k, -3.0 + 0.6 * k], [2.4 + 0.4 * k, 4.0 - 2.2 * k, -3.2 + 0.8 * k]], tip: [[-6, 4, -3.0], [6, 4, -3.2]] })); };
  const up = (u, low) => { const q = clamp((u - 0.16) / 0.26, 0, 1), sh = 0.55 * W(u * 26) * Math.max(0, 1 - Math.abs(u - 0.52) / 0.2); return moved(pose({ p: [0, -0.2, 3.5], q: face(0, 0, 0.06 + 0.1 * q), chest: [0.4 * sh, 0, 0.02 + 0.12 * q], head: [sh, 0.2 * sh, 0.42 - 0.75 * ease(clamp((u - 0.24) / 0.24, 0, 1))], foot: [[-0.95, 0.2, 0], [0.95, -0.3, 0]], ski: [board(0.1), board(-0.1)], hand: [[-2.9, 1.3, 4.1 + 1.3 * (1 - q)], [2.9, 1.3, 4.1 + 1.3 * (1 - q)]], tip: [[-7.6, 2.2, 3.9], [7.6, 2.2, 3.9]], elbow: [1, -0.1, 0.2] }), [0, 0, -low]); };
  const step = u => W(u * TAU / 0.62), wade = (u, low) => { const c = step(u), c2 = W(u * TAU / 0.62 + 1.2); return moved(pose({ p: [0.32 * c, 0.1, 3.5 + 0.16 * Math.abs(c2)], q: face(0.2 * c, 0.1 * c, 0.36), chest: [-0.42 * c, -0.05 * c, 0.24], head: [0.18 * c, 0, -0.5], foot: [[-0.9, 0.1 + 0.9 * c, 0.2 + 0.4 * Math.max(0, c2)], [0.9, 0.1 - 0.9 * c, 0.2 + 0.4 * Math.max(0, -c2)]], ski: [board(0.05), board(-0.05)],
    hand: [[-2.35 - 0.3 * c2, 1.9 + 1.5 * c, 3.9 + 0.5 * Math.max(0, c2)], [2.35 - 0.3 * c2, 1.9 - 1.5 * c, 3.9 + 0.5 * Math.max(0, -c2)]], tip: [[-6.2, 0.4 + 2 * c, 3.7], [6.2, 0.4 - 2 * c, 3.7]], elbow: [1, -0.3, 0.1] }), [0, 0, -low]); };
  const swim = u => { const w = u * TAU / 0.8, arm = i => { const a = w + (i > 0 ? Math.PI : 0); return [i * 1.7, 3.2 + 2.3 * Math.cos(a), 0.25 + 1.5 * Math.max(-0.5, W(a))]; }; return pose({ p: [0.1 * W(w), 0, -0.9], q: qm(facing([0, 0.45, -0.9], [0, 0.9, 0.42]), qaxis(0, 0, 1, 0.22 * W(w))), chest: [0.2 * W(w), 0, -0.2], head: [-0.2 * W(w), 0, -0.6], foot: [[-0.8, -4.0, -2.2 + 0.5 * W(w * 2)], [0.8, -4.0, -2.2 - 0.5 * W(w * 2)]], ski: [board(0.1, 0, 0.3), board(-0.1, 0, 0.3)], hand: [arm(-1), arm(1)], tip: [[-5.4, 1.2, 0.1], [5.4, 1.2, 0.1]], elbow: [1, 0.2, 0.5] }); };
  const out = u => { const low = STANDS * (1 - ease(u / 0.62)), a = ease(clamp(u / 0.34, 0, 1)), b = ease(clamp((u - 0.28) / 0.34, 0, 1)), st = ease(clamp((u - 0.55) / 0.4, 0, 1)); return pose({ p: [0.3 * (a - b), 0.5 - 0.6 * st, 3.2 + 0.25 * st - low], q: face(0, 0.12 * (b - a), 0.75 - 0.42 * st), chest: [0, 0, 0.45 - 0.2 * st], head: [0, 0, -0.65 + 0.15 * st], foot: [[-0.85, 0.7 * a - 0.7 * st, -low * (1 - a) + 0.5 * W(Math.PI * a)], [0.85, 0.5 * b - 0.5 * st, -low * (1 - b) + 0.5 * W(Math.PI * b)]], ski: [board(0.08, 0, 0.3 * W(Math.PI * a)), board(-0.08, 0, 0.3 * W(Math.PI * b))],
    hand: [[-1.7 - 0.3 * st, 2.6 - 0.7 * st, 2.4 + 1.1 * st - 0.5 * low], [1.7 + 0.3 * st, 2.6 - 0.7 * st, 2.4 + 1.1 * st - 0.5 * low]], tip: [[-2.0 - 0.8 * st, 3.6 - 5.4 * st, 0.1], [2.0 + 0.8 * st, 3.6 - 5.4 * st, 0.1]], elbow: [0.6, -0.6, -0.2] }); };
  const low = K.deep ? SWIMS : STANDS, IN = 0.16, FLAT = 0.34, far = K.deep ? clamp((e - t3) / (t4 - t3) / 0.62, 0, 1) : 1; let P;
  if (K.toss && e < FLAT) { const D = DOWN[K.toss.over > 1 ? 'tumble' : 'face'](), far = -K.toss.a - a0, turn_ = far - TAU * Math.round(far / TAU); P = spun(mix(spun(K.toss.side < 0 ? flip(D) : D, turn_), under(0), ease(e / FLAT)), a0); }
  else if (e < IN) P = mix(from, spun(trip(e), a0), 1 - (1 - e / IN) ** 2);
  else if (e < FLAT) P = spun(mix(trip(e), inIt, ease((e - IN) / (FLAT - IN))), a0);
  else if (e < t2) P = spun(K.toss ? under(e - FLAT) : mix(inIt, under(e - FLAT), ease((e - FLAT) / 0.22)), a0);
  else if (e < t3) { const u = e - t2, q = ease(u / 0.44); P = spun(mix(under(t2 - FLAT), up(u, low + 0.9 * (1 - q) - 0.45 * W(Math.PI * clamp((u - 0.2) / 0.4, 0, 1))), q), way(ease(u / (t3 - t2)))); }
  else if (e < t4) { const u = e - t3, W_ = far < 1 ? mix(swim(u), wade(u, STANDS), ease((far - 0.75) / 0.25)) : wade(u, STANDS); P = spun(mix(up(t3 - t2, low), W_, ease(u / 0.22)), a1); }
  else { const u = clamp((e - t4) / (t5 - t4), 0, 1); P = spun(mix(wade(t4 - t3, STANDS), out(u), ease(u / 0.2)), home(ease((u - 0.45) / 0.5))); }
  return P;
}
