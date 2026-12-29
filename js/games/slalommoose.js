import { LAY as G } from './slalomorchardlay.js';
import { dice, draws } from './slalomluck.js';

const { sin, cos, min, max, hypot, atan2, abs, PI } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, bump = (t, a, b, c) => ss((t - a) / (b - a)) * (1 - ss((t - b) / (c - b))), spin = a => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
export const FLAT = 0.8, METER = 6.8;
const X = METER, Y = METER * FLAT;
export const ACT = { alone: 24, off: 3, by: 176, reel: 54, falls: 38, gone: 345, end: 420 };
export const FROM = { x: 30, y: 116, a: 0.45 };

const near = (x, y) => (G.trees || []).reduce((a, t) => (hypot(t[0] - x, t[1] - y) < hypot(a[0] - x, a[1] - y) ? t : a));
const tree = (x, y) => { const t = near(x, y); return ['tree', t[0], t[1], t[0] < 50 ? 1 : -1]; }, flag = (gate, i) => ['flag', 0, 0, gate, i], by = (x, y) => ['by', x, y];
const MAY = [
  [[tree(8.6, 143), by(29, 176)], [tree(8.6, 143), by(29, 176)], [by(30, 150), tree(8.5, 175.6), by(29, 206)], [flag(1, 0)], [['basket', 36, 162]], [['drift', 43, 166]], [['feet', 40, 162]]],
  [[tree(92.5, 191.6)], [flag(2, 0)], [flag(2, 1)], [['basket', 60, 206]], [['drift', 64, 208]], [['feet', 56, 206]]],
  [[tree(8.6, 240.8)], [tree(8.6, 240.8)], [['basket', 27, 246]], [['drift', 30, 248]], [['feet', 40, 246]], [['feet', 30, 244]]]];
export const FALLS = ['timber', 'nose', 'slip'];
const HITS = { tree: [0.42, 0.35, 26], flag: [0.86, 0.12, 8], basket: [0.6, 0.18, 20], drift: [0.5, 0.1, 22], feet: [0.45, 0.2, 24], reel: [1, 0, 0] };
const WIDE = 0.45, REACH = 1.5;
const meets = ([k, x, y, s]) => (k === 'by' ? [x / X, y / Y] : k === 'tree' ? [x / X + s * (WIDE + 0.6), y / Y + 1.2] : k === 'flag' ? [x / X, y / Y - REACH] : [x / X, y / Y - (k === 'feet' ? 0 : k === 'basket' ? 1.5 : 0.8)]);

const RUN = { up: 0.0046, brake: 0.009, turn: 0.056, weave: [0.62, 60], slack: [0.024, 0.2], swing: 0.045, ends: 2.7 };
const BED = 33;
function ran(r, pick) {
  const at = [], hits = [], how = FALLS[Math.floor(r() * FALLS.length)], ends = (r() < 0.5 ? -1 : 1) * (0.85 + 0.45 * r()), end = ['reel', BED - Math.sign(ends) * (cos(ends) * 1.46 + abs(sin(ends)) * 0.35) * X + 4 * (r() - 0.5), 270 + 10 * r()], L = [...pick, end], phase = 2 * PI * r(), beat = RUN.weave[1] * (0.85 + 0.3 * r()), sways = RUN.weave[0] * (0.85 + 0.3 * r()), by = ACT.by - 14 * r();
  let x = FROM.x / X, y = FROM.y / Y, h = FROM.a, a = h, av = 0, v = 0, i = 0, daze = 0, kick = 0, reel = 0, down = null; const total = L.reduce((s, t, n) => { const p = n ? meets(L[n - 1]) : [x, y], m = meets(t); return s + hypot(m[0] - p[0], m[1] - p[1]); }, 0) - RUN.ends, top = clamp(total / (by - ACT.off - 24 - 12 * pick.filter(t => t[0] !== 'by').length), 0.16, 0.275);
  for (let q = 0; q < 330; q++) {
    if (q >= ACT.off && !reel) {
      const T = meets(L[i]), dx = T[0] - x, dy = T[1] - y, d = hypot(dx, dy), last = i === L.length - 1;
      if (L[i][0] === 'by' && (d < 1.4 || dy < 0.2)) i++; else if (last && d < RUN.ends) reel = q; else if (!last && d < max(0.12, v * 1.1)) {
        const [k, ox, oy, s, n] = L[i], [keep, off, sea] = HITS[k], way = k === 'tree' ? s : r() < 0.5 ? 1 : -1; hits.push({ q, k, x: ox, y: oy, side: way, v: Math.round(v * 1000) / 1000, a, u: r(), ...(k === 'flag' ? { gate: s, post: n } : {}) });
        v *= keep; daze = sea; kick = way * off; if (k === 'tree') { h = s * 0.5; x = T[0]; } i++;
      } else {
      if (dx * sin(h) + dy * cos(h) < -0.3) return { at, hits };
      const sea = daze > 0 ? daze-- / 26 : 0, weave = sways * sin(phase + 2 * PI * q / beat) * ss((d - 2) / 3.6) * ss((q - 14) / 30), want = atan2(dx, dy) + weave + kick * sea; h += clamp(spin(want - h), -RUN.turn, RUN.turn) * (d < 2 ? 1.4 : 0.4 + 0.6 * (1 - sea));
      v += clamp((sea ? top * (0.42 + 0.58 * (1 - sea)) : top) - v, -RUN.brake, RUN.up * (sea ? 0.6 : 1)); }
      if (reel) down = { q: reel + ACT.reel, how, side: ends > 0 ? -1 : 1, v, h, a };
    }
    if (reel) { const e = q - reel, f = q - down.q, slow = 0.02 * max(0, sin(e * 0.21)) * ss(e / 20); v = f < 0 ? max(slow, down.v * max(0, 1 - e / 30) ** 1.5) : { timber: 0, nose: 0.05, slip: 0.035 }[how] * bump(f, 0, 7, how === 'nose' ? 26 : 30); h += (f < 0 ? 0.02 * sin(e * 0.17 + phase) : 0) + 0.02 * spin(ends - h) * ss(e / 20); }
    x += v * sin(h); y += v * cos(h);
    av += RUN.slack[0] * spin(h - a) - RUN.slack[1] * av; if (hits.length && hits.at(-1).q === q - 1) av += 0.03 * hits.at(-1).side * (hits.at(-1).k === 'flag' ? 0.4 : 1); if (reel) av += 0.011 * spin(ends - a) * ss((q - reel) / 16) - 0.08 * av; av = clamp(av, -RUN.swing, RUN.swing); a += av;
    at.push([x * X, y * Y, a, v]);
  }
  const hics = down ? [0, ...hits.map(t => t.q)].map((q, n, L) => [q, L[n + 1] ?? reel]).filter(([a, b]) => b - a > 44).map(([a, b]) => Math.round(a + 0.72 * (b - a))) : [];
  return { at, hits, hics, reel, down, top, lies: down ? down.q + ACT.falls : 0 };
}
const HANGS = [[43.6, 98.4], [46.4, 106.4], [49.2, 114.4], [52.2, 122.4], [56.7, 133.5], [46.7, 226.9], [52.7, 234.9], [53.6, 242.9], [54.6, 250.9], [60.7, 258.9]], ROOM = 6.4, TRUNKS = (G.trees || []).filter(t => t[1] > 60 && t[1] < 330);
const STANDING = [...(G.baskets || []).flatMap(([x, y]) => [[x, y - 1, 5.4], [x + 4, y + 1, 5.4]]), ...(G.ladders || []).filter(l => l[0] < 50).flatMap(([x, y]) => [[x + 5, y - 12, 4.4], [x + 5, y - 5, 4.6], [x + 5.5, y + 3, 4.8], [x + 9, y + 8.5, 6.4]]), [67, 240, 11]];
const BOUGHS = { out: 13.5, up: 3, down: 6 };
const clears = (P, tick) => { const trees = TRUNKS.filter(t => !P.hits.some(h => hypot(h.x - t[0], h.y - t[1]) < 1)); if (P.at.some(([x, y]) => trees.some(t => abs(t[0] - x) < BOUGHS.out && y > t[1] - BOUGHS.up && y < t[1] + BOUGHS.down))) return false; const all = [...STANDING, ...HANGS.map(q => [...q, ROOM]), ...TRUNKS.map(t => [t[0], t[1], 3.6]), ...tick.slice(0, 4).flatMap(([x, w, y]) => [-1, 1].map(k => [x + k * w / 2, y, 4.4]))].filter(([x, y]) => !P.hits.some(h => hypot(h.x - x, h.y - y) < 1)); return P.at.every(([x, y, h], q) => { const X2 = x + 1.9 * X * sin(h), Y2 = y + 1.9 * Y * cos(h), up = q < P.down.q; return all.every(([a, b, m]) => hypot(x - a, (y - b) / FLAT) > m && (!up || hypot(X2 - a, (Y2 - b) / FLAT) > m * 0.62)); }); };
const fair = (P, tick) => P.down && P.reel > ACT.by - 45 && P.reel <= ACT.by + 2 && P.at.every(([x, y, , v], q) => v < 0.28 && x > 9 && x < 91 && (q > P.down.q || y > q + 36)) && P.at[329][1] < 288 && P.lies < P.at[P.lies][1] - 5 && spread(P).every(([x, y]) => x > 17 && y < 296 && way(tick, y) - x > ASIDE) && clears(P, tick);
const way = (tick, y) => { const L = [[tick[0][0], 0], ...tick.map(t => [t[0], t[2]])], i = clamp(L.findIndex(t => t[1] > y), 1, L.length - 1), [a, b] = [L[i - 1], L[i]]; return mix(a[0], b[0], ss((y - b[1] + 0.8 * (b[1] - a[1])) / (0.8 * (b[1] - a[1])))); }, ASIDE = 12;
export const spread = P => { const p = placeAt(P, 329), s = sin(p.a), c = cos(p.a), k = P.down.side; return [[-1.3, 1.5], [-1.1, -0.5], [0.9, -0.5], [2.15, 1.5], [1.7, 2.4], [1.9, 0.7]].map(([f, r]) => [p.x + (s * f - c * r * k) * X, p.y + (c * f + s * r * k) * Y]); };
const PLANS = new Map(), TRIES = 300;
export function planOf(luck, tick = G.tick) {
  const key = luck + '/' + tick[1][1]; let P = PLANS.get(key), n = 0; if (P) return P; const r = draws(luck, 'moose') || dice(5), post = t => (t[0] === 'flag' ? ['flag', tick[t[3]][0] + (t[4] ? 0.5 : -0.5) * tick[t[3]][1], tick[t[3]][2], t[3], t[4]] : t);
  for (P = null; n < TRIES && !(P && fair(P, tick)); n++) { const pick = [], skip = r() < 0.35 ? Math.floor(3 * r()) : -1; MAY.forEach((L, j) => { if (j === skip) return; const l = L.filter(T => !T.some(t => t[0] !== 'by' && pick.some(p => p[0] === t[0]))); pick.push(...l[Math.floor(r() * l.length)].map(post)); }); if (pick.some(p => p[0] !== 'flag' && p[0] !== 'feet' && p[0] !== 'by')) P = ran(r, pick); }
  if (luck && !(P && fair(P, tick))) P = { ...planOf(0, tick) }; P.tries = n; P.first = 3.1 * r(); if (PLANS.size > 40) PLANS.clear(); PLANS.set(key, P); return P;
}
const gatesOf = S => { const L = (S.gates || []).slice(0, G.tick.length); return L.length === G.tick.length && L.every((g, i) => g.y === G.tick[i][2]) ? L.map(g => [g.x, g.w, g.y]) : G.tick; };
export const planFor = S => { const W = S.world; return planOf(W.luck || 0, W.tick || (W.tick = gatesOf(S))); };
export const placeAt = (P, q) => { q = clamp(q, 0, P.at.length - 1.001); const i = Math.floor(q), k = q - i, a = P.at[i], b = P.at[i + 1]; return { x: mix(a[0], b[0], k), y: mix(a[1], b[1], k), a: mix(a[2], b[2], k), v: mix(a[3], b[3], k) }; };

const OVER = { timber: [0, 36], nose: [16, 37], slip: [13, 35] };
export const overAt = (P, q) => { if (!P.down) return 0; const [a, b] = OVER[P.down.how], t = clamp((q - P.down.q - a) / (b - a), 0, 1); return t * t * (P.down.how === 'timber' ? 0.25 + 0.75 * t : 0.5 + 0.5 * t); };
const UP = [[-0.9, 0, 0.4, 1.9], [-0.22, 0, 0.45, 2], [0.45, 0, 0.47, 2.1]], FLATOUT = [[-0.85, 1.35, 0.47, 0.7], [-0.22, 1.46, 0.52, 0.8], [0.45, 1.52, 0.52, 0.84], [1.1, 1.58, 0.34, 0.68], [-0.85, 0.5, 0.31, 0.34], [0.56, 0.5, 0.31, 0.34]];
export const partsAt = (P, q) => { const p = placeAt(P, q), k = overAt(P, q), s = sin(p.a), c = cos(p.a), way = P.down ? P.down.side : 1; return (k > 0.5 ? FLATOUT : UP).map(([f, r, w, h]) => [p.x + (s * f - c * r * way) * X, p.y + (c * f + s * r * way) * Y, w * X, h * X]); };

export const MEET = { her: 2.6, air: 1.02, high: 13, keep: [0.5, 24], clear: 2.2, aside: 36, looms: 5 };
export const nearest = (P, q, px, py) => { let best = null; for (const [x, y, r] of partsAt(P, q)) { const dx = px - x, dy = (py - y) / FLAT, d = hypot(dx, dy) || 1e-3, g = d - r - MEET.her - MEET.looms * max(0, -dy / d); if (!best || g < best.g) best = { g, nx: dx / d, ny: dy / d, x, y }; } return best; };
export const solidAt = (P, q) => partsAt(P, q).map(([x, y, r]) => ({ x, y, r }));
export const ready = W => Object.assign(W, { mq: 0, mhit: -9, mhard: 0, mhits: 0, boing: 0 });
export function step(S, W, dt, ev, say, whirl) {
  if (S.y > ACT.gone) return; const P = planFor(S); W.mq = min(ACT.end, max(W.mq + (S.y > 1 ? ACT.alone * dt : 0), S.y));
  if (W.boing && !(S.air > 0)) W.boing = 0;
  if (S.guess || S.air > 0 || S.down > 0 || W.mq < ACT.off || S.y < FROM.y - 30) return; const best = nearest(P, W.mq, S.x, S.y); if (!best || best.g >= 0) return;
  const hard = clamp(S.speed / 60, 0.3, 1);
  if (S.time - W.mhit > MEET.clear && overAt(P, W.mq) > 0.5) {
    const T = MEET.air * mix(0.75, 1, hard); W.mhit = S.time; W.mhard = Math.round(hard * 100) / 100; W.mhits++; W.boing = Math.round(MEET.high * mix(0.6, 1, hard) * 10) / 10;
    S.speed = max(MEET.keep[1], S.speed * MEET.keep[0]);
    const g = (S.gates || []).slice(S.next || 0).find(g => g.y > S.y + 4), to = g && !g.pipe ? g.x : 50, way = to < S.x ? -1 : 1; S.vx = clamp((to - S.x) / clamp(((g ? g.y : S.y + 60) - S.y) / S.speed, 0.4, T), -MEET.aside, MEET.aside); S.air = T; S.flight = { air: T, zone: null, jump: true }; S.flow = 0; if (whirl) whirl(S, way, T * 0.94);
    ev.push({ jump: { x: Math.round(S.x * 10) / 10, y: Math.round(S.y * 10) / 10, half: 9, big: true } }); say(W, S, 'moose', way, W.mhard); return;
  }
  const out = min(-best.g + 0.05, 60 * dt); S.x = clamp(S.x + best.nx * out, 3, 97); S.y += best.ny * FLAT * out;
}
