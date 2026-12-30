import { PICS, LAY as G, GATES } from './slalomracelay.js';
export { G as LAYOUT, PICS, GATES };

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const r1 = v => Math.round(v * 10) / 10;

export const WALL = { steep: 1.2, low: 0.18, high: 0.86, fast: 0.335, arc: 0.1, secs: 4, keep: 1.4, push: 26, carry: 0.5, drop: 0.5 };
export const HAY = { skis: 3.8, room: 1.7, touch: 2, cost: 0.18, held: 0.35, back: 15, spare: 0.7, slide: 75, tips: 3, last: 13 };
export const SIDES = { net: 5.6, rope: 13.8, soon: 46, back: 80, room: 2.6, long: 15 };
const IN = [1, -1].map(s => G.trees.map(([x, y]) => [s > 0 ? x : 100 - x, y]).filter(([x, y]) => x > SIDES.net - SIDES.room && x < 40 && y > 0 && y < G.fin));
export const edges = y => IN.map((L, i) => { const a = L.reduce((q, t) => Math.max(q, t[0] + SIDES.room - 6 * ss((Math.abs(y - t[1]) - 3) / SIDES.long)), lerp(SIDES.net, SIDES.rope, ss((y - G.fin + 92 + SIDES.soon) / SIDES.soon))); return i ? 100 - a : a; });
export const LENGTH = 9;

export const BANKS = G.banks;
const row = (a, i) => { const n = a.length - 1, q = clamp(i, 0, n), k = Math.min(Math.floor(q), n - 1), t = q - k, p = a[k], r = a[k + 1], m = k ? (r - a[k - 1]) / 2 : r - p, w = k < n - 1 ? (a[k + 2] - p) / 2 : r - p; return p + t * (m + t * (3 * (r - p) - 2 * m - w + t * (m + w - 2 * (r - p)))); };
export const footAt = (b, y) => row(b.F, (y - b.y0) / b.st);
export const tallAt = (b, y) => (y <= b.y0 || y >= b.y1 ? 0 : row(b.T, (y - b.y0) / b.st));
export const rimAt = (b, y) => footAt(b, y) + b.side * b.wide;
export const upAt = (b, x, y) => (x - footAt(b, y)) * b.side / b.wide;
export const reach = b => b.wide - (b.hay ? HAY.skis : 0);
const nearest = (b, y) => (b.hay && (footAt(b, y + HAY.tips) - footAt(b, y)) * b.side < 0 ? footAt(b, y + HAY.tips) : footAt(b, y));
export const edgeAt = (b, y) => nearest(b, y) + b.side * (b.wide - (b.hay ? HAY.touch : HAY.room));
export const balesAt = (b, y) => !!b.hay && y > b.y0 + b.hay[0] * (b.y1 - b.y0) && y < b.y0 + b.hay[1] * (b.y1 - b.y0) - HAY.last;
export const rideAt = (b, x, y) => (x - footAt(b, y)) * b.side / reach(b);
export const bankOn = y => { for (const b of BANKS) if (y > b.y0 && y < b.y1) return b; return null; };
const SIN = Math.sin(WALL.steep), COS = Math.cos(WALL.steep);
export const curve = u => (u <= 0 ? 0 : u >= 1 ? 1 : (1 - Math.sqrt(1 - (u * SIN) ** 2)) / (1 - COS));
const rollAt = y => { const [up, away, h] = G.roll; return y < G.lip - up || y > G.lip + away ? 0 : h * ss((y - G.lip + up) / up) * (1 - ss((y - G.lip) / away)); };
export const highAt = (x, y) => { const b = bankOn(y); return b ? tallAt(b, y) * curve(upAt(b, x, y)) : rollAt(y); };
const share = (b, y) => clamp(tallAt(b, y) / b.tall, 0, 1);
const pull = u => ss((u - WALL.low) / (WALL.high - WALL.low));

const BEHIND = 3.2;
const gateOn = (L, b, [x, w, y]) => {
  const near = x - b.side * w / 2, far = b.hay ? rimAt(b, y) + b.side * BEHIND : x + b.side * w / 2, wide = r1(Math.abs(far - near)), mid = near + b.side * wide / 2;
  Object.assign(L.gate(mid, y - L.y, wide), { x: mid, bank: b.id, way: [x, w] });
};

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 10);
  const pace = 40 + 28 * S.t + S.fast;
  S.world = { kind: 'race', ev: [], up: 0, eye: 0, eyeV: 0, top: 1, fling: 0, arc: 0, best: 0, u: 0, on: '', hay: 0, held: 0, q: {}, pace: r1(pace), gap: 0, rival: 0,
    foe: { x: 36, y: 0, v: 0, vx: 0, u: 0.4, h: 0, side: -1, air: 0, high: 0, next: 0, missed: 0, sorry: -9, apart: FOE.apart } };
  const pair = ([x, w, y]) => L.gate(x, y - L.y, w), bank = id => { const b = BANKS.find(q => q.id === id); for (const g of b.gates) gateOn(L, b, g); };
  L.part('first', 'Out of the gate'); G.first.forEach(pair);
  L.part('pair', 'Bank to bank', BANKS[0].y0); bank('a'); bank('b');
  L.part('sweeps', 'The whole hill'); G.sweeps.forEach(pair);
  L.part('great', 'The Great Bank'); bank('great');
  L.part('after', 'Flat out', BANKS[2].y1); G.after.forEach(pair);
  L.part('quick', 'Side to side'); bank('q1'); bank('q2'); bank('q3');
  L.part('gold', 'The Golden Bank'); bank('gold');
  L.part('fin', 'Home'); G.home.forEach(pair);
  for (const g of L.gates) g.panel = 1;
  S.ramps.push({ x: 50, y: G.lip, half: 60, air: ROLL.air, roll: true });
}
export const ROLL = { air: 0.95, high: 5.5 };

export const LINE = { u: 0.7, tight: 0.74, small: 0.9 };
const ENTER = { share: 0.3, most: 45 };
const WAY = (() => {
  const o = [[50, 0], ...G.first, ...G.sweeps, ...G.after, ...G.home].map(g => ({ y: g.at(-1), x: g[0], m: 0, up: 0 })).concat([{ y: G.len, x: 50, m: 0, up: 0 }]);
  for (const b of BANKS) { const d = Math.min(ENTER.share * (b.y1 - b.y0), ENTER.most), up = b.side * reach(b) * (b.hay ? 1 : LINE.small); for (const [y, off] of [[b.y0 + d], [b.y1 - d, 1]]) o.push({ y, x: footAt(b, y), m: (footAt(b, y + 4) - footAt(b, y - 4)) / 8, up, on: off ? null : b }); }
  return o.sort((a, b) => a.y - b.y);
})();
const wayAt = (y, u) => {
  let i = 1; while (i < WAY.length - 1 && WAY[i].y < y) i++;
  const a = WAY[i - 1], c = WAY[i], b = a.on; let x;
  if (b) x = footAt(b, y) + a.up * u;
  else { const h = c.y - a.y || 1, q = clamp((y - a.y) / h, 0, 1), r = 1 - q; x = (1 + 2 * q) * r * r * (a.x + a.up * u) + q * r * r * h * a.m + q * q * (3 - 2 * q) * (c.x + c.up * u) - q * q * r * h * c.m; }
  const w = bankOn(y), g = w && w.gates.find(q => Math.abs(q[2] - y) < 64);
  if (g) { const r = g[1] / 2 - 3.6, n = y < g[2] ? ss((64 - g[2] + y) / 34) : ss((52 - y + g[2]) / 30); x += (clamp(x, g[0] - r, g[0] + r) - x) * n; }
  return x;
};
export const path = S => { const y = S.y + S.speed * 0.16, on = wayAt(y, S.tight ? LINE.tight : LINE.u); return on + (on - S.x) * 0.6; };
export const flown = (S, y) => y > G.lip - 2 && y < G.lip + 100;
export const keepsThumb = S => S.y > G.lip - 4 && S.y < G.lip + 140;
export const WAIT = 3800;
export const spot = S => S.gates.filter(g => g.y < BANKS[2].y0).at(-1).y + 1;
export function afresh(S, was) {
  const W = S.world, F = W.foe, top = S.next < 1, y = S.y + (top ? -4 : PART.on); if (was && was.world) W.rival = was.world.rival; Object.assign(W, { fling: 0, arc: 0, held: 0, on: '' });
  Object.assign(F, { x: clamp(S.x + (S.x > 50 ? -1 : 1) * (top ? 14 : PART.aside), 8, 92), y, v: W.pace, vx: 0, air: 0, high: 0, next: S.gates.findIndex(g => g.y > y), missed: 0, sorry: -9 });
}
export const PART = { on: 14, aside: 14 };

const say = (W, S, ...e) => W.ev.push([Math.round(S.time * 100) / 100, ...e]);
const shove = (S, m) => { S.x += m; S.tx += m; S.carry = (S.carry || 0) + m; };

export function step(S, dt, ev = []) {
  const W = S.world; if (!S.started) return;
  if (S.ended) { if (!W.home) { W.home = S.time; if (!W.foe.fin) W.gap = r1((S.y - W.foe.y) / LENGTH); } return; }
  if (!(S.down > 0)) { aside(S, dt); if (S.air > 0) fly(S, W); else snow(S, W, dt, ev); }
  W.fling *= W.lift ? 1 : Math.exp(-dt / (W.on ? WALL.drop : WALL.keep));
  W.top = 1 + W.fling;
  racer(S, W, dt);
  const w = 5; W.eyeV += (w * w * (W.up - W.eye) - 2 * w * W.eyeV) * dt; W.eye += W.eyeV * dt;
}

function aside(S, dt) {
  const [l, r] = edges(S.y), side = S.x < l ? 1 : S.x > r ? -1 : 0; if (side) { S.x = side > 0 ? Math.min(l, S.x + SIDES.back * dt) : Math.max(r, S.x - SIDES.back * dt); if (S.vx * side < 0) S.vx = 0; }
}
function snow(S, W, dt, ev) {
  const b = bankOn(S.y), k = b ? share(b, S.y) : 0; W.lift = 0;
  if (W.out) { W.out = 0; W.up = 0; say(W, S, 'land', r1(S.x), r1(S.y)); }
  if (!b) { if (W.on) off(S, W); W.up = rollAt(S.y); W.u = 0; W.arc = 0; return; }
  if (W.on !== b.id) { if (W.on) off(S, W); W.on = b.id; W.q[b.id] = { sum: 0, t: 0, hay: 0 }; }
  let u = rideAt(b, S.x, S.y); const m = footAt(b, S.y) - footAt(b, S.y - S.speed * dt);
  shove(S, m * WALL.carry * k * ss((u + 0.1) / 0.4));
  const most = edgeAt(b, S.y), past = (S.x - most) * b.side, over = (S.tx - most) * b.side - 3;
  if (k > (S.y < (b.y0 + b.y1) / 2 ? 0.05 : 0.3)) {
    if (over > 0) { S.tx -= b.side * over; S.carry = (S.carry || 0) - b.side * over; }
    if (past > 0) {
      S.x -= b.side * Math.min(past, (HAY.slide + Math.max(0, S.vx * b.side)) * dt); const bales = balesAt(b, S.y), fresh = S.time > W.held + HAY.spare;
      if (bales && fresh) {
        W.hay++; W.q[b.id].hay++; W.held = S.time + HAY.held; W.arc = 0; W.fling *= 0.4; S.speed *= 1 - HAY.cost; S.vx = -b.side * HAY.back; S.stumble = { at: S.time, side: -b.side }; S.flow = 0;
        shove(S, 0); const t = (S.tx - (most - b.side * 5)) * b.side; if (t > 0) { S.tx -= b.side * t; S.carry -= b.side * t; }
        ev.push({ wobble: true, scrape: true }); say(W, S, 'hay', r1(rimAt(b, S.y)), r1(S.y), b.side);
      } else if (S.vx * b.side > 0) S.vx = 0;
    }
  }
  u = W.u = rideAt(b, S.x, S.y); W.up = highAt(S.x, S.y);
  const q = W.held > S.time ? 0 : pull(u) * k;
  W.arc = u > 0.5 && k > 0.4 && !(W.held > S.time) ? W.arc + dt : 0; W.best = Math.max(W.best, W.arc);
  const want = q * (WALL.fast + WALL.arc * ss(W.arc / WALL.secs));
  if (want > W.fling) { W.fling = Math.min(want, W.fling + 1.2 * dt); if (S.speed < W.pace * (1 + W.fling)) S.speed += WALL.push * q * dt; }
  W.lift = want >= W.fling - 1e-6 ? 1 : 0;
  if (k > 0.75) { const Q = W.q[b.id]; Q.sum += q * dt; Q.t += dt; }
}
function off(S, W) { const b = BANKS.find(q => q.id === W.on), Q = W.q[W.on]; Q.q = Q.t ? Math.round(Q.sum / Q.t * 100) / 100 : 0; say(W, S, 'off', W.on, Q.q, b.side); W.on = ''; }
function fly(S, W) {
  if (!S.flight) return; if (!W.out) { W.out = 1; W.h0 = W.up; say(W, S, 'roll', r1(S.x)); }
  const p = clamp(1 - S.air / S.flight.air, 0, 1); W.up = W.h0 * (1 - p * p) + ROLL.high * S.flight.air * 4 * p * (1 - p);
}
export const GREATS = BANKS.filter(b => b.great);
export const heldRound = (S, id) => { const Q = S.world.q[id]; return Q && Q.t ? Q.sum / Q.t : 0; };

export const FOE = { apart: 11, near: 15, off: 6, back: 0.011, most: 0.15, wall: 0.3 };
export const BUMP = { wide: 5, long: 7.5, hard: 12, out: 4, shove: 26, cost: 0.1 };
export const RIVALS = [{ color: 'green', low: 0.3, high: 0.83, lead: 3, last: 0.8 }, { color: 'blue', low: 0.32, high: 0.85, lead: 5, last: 1.1 }, { color: 'gold', low: 0.38, high: 0.9, lead: 7, last: 1, quick: 1.17, wary: true }];
export const THEIRS = { in: 2.8, over: 6, wide: 2.6, beside: 8.5, lying: 11.5, look: 120, sorry: 1.2, slow: 0.4, behind: -26, late: 0.5 };
export const WARY = { see: 0.8, long: 11, wide: 6, sure: 0.3, pass: 30, spare: 1.5, clear: 8, rate: 32, hard: 0.4, ease: 45, most: 0.4, fly: [150, 110] };
export const HONEST = BANKS.at(-1).y0;
export const CROSS = { ahead: 105, clear: 17 };
const sidesAt = (S, F, W, y) => { const b = bankOn(y); if (!b || share(b, y) < 0.3) return 0; const her = clamp(W.on === b.id ? W.u : Math.max(0.6, W.last || 0), 0, 0.9); return (her > 0.5 ? -1 : 1) * b.side; };
export const OUT = { tau: 0.6, aside: 18 };
export const runOut = (F, t) => { const q = 1 - Math.exp(-t / OUT.tau); return { x: lerp(F.x0, clamp(F.x0 + F.way * OUT.aside, 20, 80), ss(q)), y: G.fin + F.v0 * OUT.tau * q, v: F.v0 * (1 - q) }; };
const roomAt = y => { const b = bankOn(y) || bankOn(y + 45); if (!b) return [5, 95]; const most = clamp(footAt(b, Math.max(y, b.y0)) + b.side * (reach(b) - HAY.room - 0.4) + b.side * (Math.max(0, b.y0 - y) * 0.9 + 7 * (1 - ss(share(b, y) / 0.25))), 5, 95); return b.side < 0 ? [most, 95] : [5, most]; };
function tight(S, W, F, g, lo, hi) {
  const [mid, w] = g.way || [g.x, g.w], t = (g.y - S.y) / Math.max(30, S.speed), r = w / 2, plan = clamp(wayAt(g.y, W.on ? clamp(W.u, 0.3, 0.85) : 0.6), mid - r + 2, mid + r - 2);
  const at = lerp(plan, clamp(S.x + S.vx * Math.min(t, THEIRS.late), mid - r, mid + r), ss(((RIVALS[W.rival].wary ? WARY.see : THEIRS.late) - t) / 0.3)); return (F.side > 0 ? hi - at : at - lo) < THEIRS[g.bank ? 'lying' : 'beside'] + 0.3;
}
const swung = (v, t) => { const q = Math.min(t, (76 - v) / 380); return v * q + 190 * q * q + 76 * (t - q); };
function racer(S, W, dt) {
  const F = W.foe; if (F.fin) { Object.assign(F, runOut(F, S.time - F.fin)); F.vx = 0; F.h = 0; return; }
  const me = RIVALS[W.rival], gate = S.gates[F.next], to = gate ? gate.y - F.y : 999, D = F.y - S.y, X = F.x - S.x, b = bankOn(F.y), k = b ? share(b, F.y) : 0, honest = F.y > HONEST || S.y > HONEST;
  const edge = roomAt(F.y + F.v * 0.25);
  const wall = gate && gate.bank ? BANKS.find(q => q.id === gate.bank).side : 0, [mid, wide] = !gate ? [50, 100] : gate.way || [gate.x, gate.w], lo = gate ? mid - wide / 2 + (wall > 0 ? THEIRS.over : THEIRS.in) : 0, hi = gate ? mid + wide / 2 - (wall < 0 ? THEIRS.over : THEIRS.in) : 100, full = gate && !(F.air > 0) && to < THEIRS.look && Math.abs(D) < CROSS.clear + 6 && gate.y > S.y && tight(S, W, F, gate, lo, hi);
  F.apart += clamp((to < 46 ? THEIRS[gate.bank ? 'lying' : 'beside'] : k > 0.3 ? THEIRS.lying : FOE.apart) - F.apart, -14 * dt, 9 * dt);
  const Dn = D + (F.v - S.speed) * 0.22, Xn = X + (F.vx - S.vx) * 0.22, near = Math.min(Math.abs(D), Math.abs(Dn)), room = near < FOE.near ? F.apart * Math.sqrt(1 - (near / FOE.near) ** 2) : 0;
  if (!room) F.side = Math.sign(Xn) || F.side;
  const mine = b && W.on === b.id && W.u > 0.5 && D < 60, gains = mine && b.great && S.speed > F.v, soon = to / Math.max(30, F.v);
  if (me.wary && full && F.asked !== F.next) { F.asked = F.next; F.lets = gains && D + WARY.clear + 5 < soon * WARY.rate; }
  const pass = me.wary && mine && b.great && Math.abs(D) < WARY.pass && (D < 0 || (full ? F.lets : gains));
  if (me.wary) F.fly = F.y < G.lip - WARY.fly[0] || F.y > G.lip + WARY.fly[1] ? 0 : F.fly || (D + (F.v - S.speed) * 0.5 < 0 ? -1 : 1);
  const y = F.y + Math.max(30, F.v) * 0.17; let on = wayAt(y, F.u);
  if (b) {
    const goal = pass ? clamp(W.u - (THEIRS.lying + WARY.spare) / reach(b), -0.25, me.low) : mine ? me.low : me.high;
    F.u += clamp(goal - F.u, -0.55 * dt, 0.4 * dt);
  } else { F.u += clamp(0.45 - F.u, -0.4 * dt, 0.4 * dt); on += F.side * FOE.off * ss((36 - Math.abs(D)) / 16); }
  { const wide = Math.max(0, gate ? gate.y - y : 999) * 0.5; on = clamp(on, lo - wide, hi + wide); }
  let want = F.air > 0 ? F.vx : (on + (on - F.x) * 0.6 - F.x) * 7, slow = 0;
  if (F.fly && !b && F.y < G.lip) { const v = Math.max(30, F.v), land = G.lip + ROLL.air * v; want = (wayAt(land, 0.45) - F.x) / ((land - F.y) / v); }
  if (room && !(F.air > 0)) {
    const lack = room - F.side * Xn;
    if (lack > 0) want = F.side * Math.max(F.side * want, F.side * S.vx + lack * 8);
    const brink = F.side * (S.x + F.side * (room + 1)) > F.side * edge[F.side > 0 ? 1 : 0];
    if (room - F.side * X > 2 || brink) slow = D > (me.wary && brink && b && !gains ? 9 : 0) ? (pass ? 0 : 1) : -1;
  }
  if (to < 60 && !(F.air > 0)) {
    const tt = Math.max(0.05, to / Math.max(30, F.v)), touch = near < 9 ? 5.4 * Math.sqrt(1 - (near / 9) ** 2) : 0;
    want = clamp(want, (lo - F.x) / tt, (hi - F.x) / tt); if (touch) want = F.side * Math.max(F.side * want, F.side * S.vx + (touch - F.side * X) * 8);
    const flag = gate.x + F.side * gate.w / 2, late = me.wary && tt < WARY.sure, out = late ? WARY.wide : THEIRS.wide, by = Math.max(F.side * (F.x + want * tt - flag), me.wary && !gate.bank ? F.side * (F.x - flag) - swung(-F.side * F.vx, tt) : -99); if (by > -1.6 && (by < THEIRS.wide || F.wide === F.next) && F.side * (flag + F.side * out) < F.side * edge[F.side > 0 ? 1 : 0]) { want = (flag + F.side * out - F.x) / tt; if (late) F.wide = F.next; }
  }
  const turn = F.air > 0 ? 0 : 380; if (F.air > 0 && room && F.side * X < room + 1) want = F.side * Math.max(F.side * F.vx, F.side * S.vx + (room + 1 - F.side * X) * 5);
  F.vx += clamp(clamp(want, -76, 76) - F.vx, -(turn || 110) * dt, (turn || 110) * dt);
  let cross = full || (F.fly && Math.abs(D) < CROSS.clear + 6) ? 1 : 0; if (!cross && Math.abs(D) < CROSS.clear + 6 && !(F.air > 0)) for (let q = 0; q <= CROSS.ahead; q += 15) { const to = sidesAt(S, F, W, Math.max(S.y, F.y) + q); if (to && to !== F.side) { cross = 1; break; } if (to && q > 30 && to === F.side && bankOn(Math.max(S.y, F.y) + q) === b) continue; }
  const owes = more(S) > 0, give = full && pass && D > -WARY.clear - 5;
  const even = cross && F.fly ? F.fly * (CROSS.clear + 3) : cross ? (!give && !pass && D + (F.v - S.speed) * 0.4 >= 0 ? CROSS.clear + 3 : -CROSS.clear - 3) : owes ? THEIRS.behind : me.lead, gap = D - even;
  const held = S.time < F.sorry, come = held ? 0 : cross ? clamp(-gap * 0.03, give ? -WARY.hard : -0.2, 0.22) : honest ? (me.wary && D > WARY.ease ? -Math.min(WARY.most, (D - WARY.ease) * 0.01) : 0) : clamp(-gap * FOE.back, -FOE.most, FOE.most) * (k > 0.3 ? FOE.wall : 1) + (D < -40 ? (-40 - D) * 0.01 : 0) - (D > 45 ? Math.min(0.25, (D - 45) * 0.01) : 0);
  F.fl = Math.max(k * pull(F.u) * WALL.fast * (honest && !owes ? me.last : 1), (F.fl || 0) * Math.exp(-dt / WALL.keep));
  let top = W.pace * (owes ? 1 : me.quick || 1) * (held ? THEIRS.slow : 1 + F.fl + come) * (1 - 0.2 * Math.abs(F.vx) / 70) + slow * 26; if (F.fly < 0) top = Math.min(top, S.speed + (-CROSS.clear - 3 - D) / Math.max(0.3, (G.lip + WARY.fly[1] - F.y) / Math.max(30, F.v)));
  if (!(F.air > 0)) F.v += clamp(top - F.v, (slow < 0 || held || give ? -90 : -40) * dt, (34 + WALL.push * k + (slow > 0 ? 50 : 0)) * dt);
  const x0 = F.x, y0 = F.y; F.x += F.vx * dt; F.y += F.v * dt;
  const [left, right] = roomAt(F.y), over = F.x < left ? F.x - left : F.x > right ? F.x - right : 0;
  if (over) {
    const to = F.x - Math.sign(over) * Math.min(Math.abs(over), (70 + Math.max(0, F.vx * Math.sign(over))) * dt), dy = Math.abs(F.y - S.y), least = dy < 11 ? 6.5 * Math.sqrt(1 - (dy / 11) ** 2) : 0;
    if (F.side * (to - S.x) >= Math.min(least, F.side * (F.x - S.x))) F.x = to;
  }
  const by = Math.sign(F.x - S.x), into = by * (S.vx - F.vx) > BUMP.hard && by * (S.x - wayAt(S.y, W.on ? W.u : 0.6)) > BUMP.out && Math.abs(F.y - S.y) < 5;
  if (!(F.air > 0.35) && !into) { const ax = (F.x - S.x) / 5, dy = F.y - S.y, gone = Math.sqrt(Math.max(0, 1 - ax * ax)) * (me.wary ? WARY.long : 9); if (Math.abs(dy) < gone) { const way = Math.sign(dy + (F.v - S.speed) * 0.12) || 1; F.y += way * Math.min(gone - way * dy, 55 * dt); F.v = way > 0 ? Math.max(F.v, S.speed) : Math.min(F.v, S.speed); } }
  if (!(F.air > 0) && !(S.air > 0) && !(S.down > 0)) {
    const x = S.x + S.vx * dt, dy = (F.y - S.y) / BUMP.long, wide = Math.abs(dy) < 1 ? BUMP.wide * Math.sqrt(1 - dy * dy) : 0, way = Math.sign(F.x - S.x) || F.side;
    if (wide && way * (F.x - x) < wide) {
      F.x = x + way * wide; F.vx = way * Math.max(way * F.vx, way * S.vx + BUMP.shove);
      if (S.time > (F.bump || -9) + 0.8) { F.bump = S.time; F.v *= 1 - BUMP.cost; S.speed *= 1 - BUMP.cost; S.vx -= way * BUMP.shove; S.stumble = { at: S.time, side: -way }; say(W, S, 'bump', r1((F.x + S.x) / 2), r1((F.y + S.y) / 2), way); }
    }
  }
  if (F.air > 0) { F.air = Math.max(0, F.air - dt); const p = 1 - F.air / F.a0; F.high = F.air ? G.roll[2] * (1 - p * p) + ROLL.high * F.a0 * 4 * p * (1 - p) : 0; if (!F.air) say(W, S, 'theyland', r1(F.x), r1(F.y)); }
  else if (y0 < G.lip && F.y >= G.lip) { F.a0 = F.air = ROLL.air * clamp(F.v / W.pace, 0.4, 1.3); }
  F.h = F.air > 0 ? F.high : highAt(F.x, F.y);
  for (let g = S.gates[F.next]; g && F.y >= g.y; g = S.gates[++F.next]) {
    const x = x0 + (F.x - x0) * clamp((g.y - y0) / (F.y - y0 || 1), 0, 1); if (Math.abs(x - g.x) <= g.w / 2) continue;
    F.missed++; F.sorry = S.time + THEIRS.sorry; F.fl = 0; say(W, S, 'theymiss', r1(F.x), r1(F.y), Math.sign(x - g.x));
  }
  const lead = F.y > S.y + 4 ? -1 : F.y < S.y - 4 ? 1 : W.lead || 0; if (lead !== W.lead) { if (W.lead) say(W, S, lead > 0 ? 'ahead' : 'behind', r1(F.x), r1(F.y)); W.lead = lead; }
  if (F.y >= G.fin) { F.fin = S.time; F.x0 = F.x; F.v0 = F.v; F.way = Math.sign(F.x - S.x) * (F.x < 28 || F.x > 72 ? Math.sign(50 - F.x) * Math.sign(F.x - S.x) : 1) || 1; if (!W.home) { W.gap = r1(-(G.fin - S.y) / LENGTH); say(W, S, 'theyfin'); } }
}
const hers = S => Math.max(0, S.missed - (S.caught || 0)), more = S => S.world.foe.missed - hers(S);
export const outcome = S => Math.sign(more(S)) || (Math.abs(S.world.gap) < 0.2 ? 0 : Math.sign(S.world.gap));
const LONG = n => (n < 0.5 ? 'half a length' : n < 1.5 ? 'one length' : `${Math.round(n)} lengths`);
export const tally = S => {
  const n = S.world.gap, won = outcome(S), next = RIVALS[S.world.rival + 1], gates = Math.abs(more(S)) === 1 && !Math.min(hers(S), S.world.foe.missed) ? 'a gate' : 'more gates';
  return { label: 'The race', n, text: !won ? 'side by side' : won > 0 ? (n > 0 ? `won by ${LONG(n)}` : `won: they missed ${gates}`) : n < 0 ? `lost by ${LONG(-n)}` : `lost: you missed ${gates}`,
    best: won > 0 ? (next ? `next: a faster racer, in ${next.color}` : 'all three beaten') : `racer ${S.world.rival + 1} of ${RIVALS.length}` };
};
export const meets = (S, s) => { S.world.rival = clamp(s.beaten || 0, 0, RIVALS.length - 1); };
export const keeps = (S, s) => { if (outcome(S) > 0) s.beaten = Math.max(s.beaten || 0, S.world.rival + 1); };
export function words(S, g) {
  const b = g.bank && BANKS.find(q => q.id === g.bank);
  if (b && b.great) return ['A great wall of snow. The higher you ride it, the faster you go. The hay along the top holds you for a moment, so stay just under it.', { x: rimAt(b, g.y), y: g.y }];
  if (b) return [b.hay ? 'A wall of snow. Ride up it and round. Higher is faster, all the way to the hay.' : 'Up on this wall, then straight across to the next one.', { x: footAt(b, g.y) + b.side * b.wide * 0.7, y: g.y }];
  if (S.y < G.lip && g.y > G.lip - 160) return ['A roll of snow across the whole hill. She flies off it. Be turning for the gate as she lands.', { x: 50, y: G.lip }];
  return null;
}

export const lifted = (S, x, y) => highAt(x, y), lies = highAt;
export const stands = S => !(S.air > 0);
export const over_ = (S, o = S) => (S.air > 0 ? Math.max(0, (S.world.up || 0) - highAt(o.x, o.y)) : 0);
export const carried = () => 0, nearer = S => 0.6 * over_(S), height = over_;
export const wall = S => { const W = S.world, b = W.on && !(S.air > 0) ? BANKS.find(q => q.id === W.on) : null; return b ? { dir: -b.side, q: clamp((W.u - 0.12) / 0.5, 0, 1) * share(b, S.y) } : null; };
