import { LAY as G, PICS } from './slalompolarlay.js';
export { PICS, G as LAYOUT };
PICS.films = ['flow0', 'flow1'];
const { abs, min, max, sign, floor } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, r1 = v => Math.round(v * 10) / 10;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, co = t => (1 - Math.cos(Math.PI * clamp(t, 0, 1))) / 2;

export const PULL = { steep: [62, 74, 16], most: [178, 200, 178], go: 1.3, brake: 150, bend: 1.5, wide: [90, 165], hold: 0.66, ice: 0.62 };
export const ROCK = { skin: 2.7, brush: [0.12, 0.4], hard: 34, spare: 110 };
export const SLIDE = { hard: 80, within: 0.62, half: [8, 12.5], least: 105, front: 1.5, tail: 1.3, fed: 0.32, far: 3.4, out: 2, edge: 0.38, drag: 30, clog: 0.75, under: 0.24, again: 2.6, clear: 1.6, heap: 66, soft: 0.4 };
export const LEAP = { far: 170, up: 0.15, good: G.leap ? [G.leap.rock, G.leap.good] : [0, 999], near: [7, 14], cost: 0.34, lean: [5, 34, 130], foot: 12, close: 78 };
export const DRIFT = { scrap: 10, half: 1.55, rim: 4.5, cost: 0.3, ready: 290, within: 1.15, least: 26, front: 1.7, tail: 1.5, short: 105, send: 150 };
export const HEAPS = { scrape: 5.5, cost: 0.5 };

const along = (A, y) => { const q = clamp((y - G.y0) / G.d, 0, A.length - 1), a = Math.floor(q); return lerp(A[a], A[min(a + 1, A.length - 1)], q - a); };
export const leftAt = y => along(G.left, y), rightAt = y => along(G.right, y);
export const bareAt = (s, y) => (s < 0 ? leftAt(y) - along(G.bank.left, y) : rightAt(y) + along(G.bank.right, y));
export const edges = y => [max(1, bareAt(-1, y) + ROCK.skin), min(99, bareAt(1, y) - ROCK.skin)];
export const looseAt = y => ss(G.soft[0], G.soft[0] + 40, y) * (1 - ss(G.soft[1] - 40, G.soft[1], y));

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0);
  S.world = { kind: 'polar', ev: [], snow: 'firm', grip: 1, top: 1, drive: 1, hitAt: -9, fell: -999, slides: [], ran: -9, swing: null, in_: 0, thick: 0, heap: 0, far: 0, lain: [], shook: -9, leap: null, leapt: 0, up: 0, holes: (G.drifts || []).map(() => null), met: 0, rose: -9, rolls: null, troughs: [], aside: 0 };
  G.parts.forEach(([id, name, y], k) => { L.part(id, name, y); G.gates.filter(g => g[1] > y && g[1] <= (G.parts[k + 1] ? G.parts[k + 1][2] : 1e9)).forEach(([x, gy, w]) => L.gate(x, gy - L.y, w)); });
  L.end = G.end - 70;
}
const say = (S, ...e) => S.world.ev.push([Math.round(S.time * 100) / 100, ...e]);

export function step(S, dt, ev = [], down = null) {
  const W = S.world; if (!S.started || S.ended) return;
  slides(S, W, dt);
  if (S.down > 0) { lying(S, W); return; } W.rolls = null;
  if (W.leap) { leaping(S, W, dt, ev, down); return; } if (edge(S, W, ev)) return;
  if (W.aside) { const m = clamp(W.aside, -45 * dt, 45 * dt); S.x += m; W.aside = abs(W.aside - m) < 0.02 ? 0 : W.aside - m; }
  const y = S.y, z = y < G.mouth ? 0 : y < G.ice ? 1 : 2, pull = lerp(lerp(PULL.steep[0], PULL.steep[1], ss(G.mouth, G.mouth + 160, y)), PULL.steep[2], ss(G.ice, G.ice + 60, y)), most = PULL.most[z], v = S.speed;
  const across = clamp(abs(S.vx) / 70, 0, 1), slow = z === 2 ? 60 * (1 - ss(85, 118, v)) : 0, drag = pull / (most * most);
  S.speed = max(12, v + (slow + pull * lerp(PULL.go, 1, ss(50, 85, v)) - drag * v * v - PULL.brake * (z === 2 ? PULL.ice : 1) * across ** PULL.bend * ss(30, 80, v)) * dt);
  if (z === 2) { const out = abs(S.x - 50) - 25; if (out > 0) S.x -= sign(S.x - 50) * out * min(1, 2.2 * dt) * ss(G.end - 420, G.end - 200, y); }
  W.grip = lerp(1, PULL.hold, ss(PULL.wide[0], PULL.wide[1], S.speed)); W.far = max(W.far, S.speed);
  loosen(S, W); if (caught(S, W, dt, ev, down)) return; if (rock(S, W, ev, down)) return; drifts(S, W, ev, down); heaps(S, W, dt, ev, down);
}

function loosen(S, W) {
  const s = sign(S.vx), v = abs(S.vx), q = W.swing;
  if (!q || (s && s !== q.s)) { W.swing = { s: s || 1, top: v, at: S.time, was: q ? q.top : 0, when: q ? q.at : -9, x: S.x, y: S.y, gone: 0 }; return; }
  if (v > q.top) { q.top = v; q.at = S.time; }
  const next = driftBelow(S, W), d = next >= 0 ? G.drifts[next] : null, near = d && d.y - q.y < DRIFT.ready && !W.slides.some(l => l.k < 0.45 && l.a > d.y - DRIFT.ready - 20), fresh = S.time - W.rose < 2.5;
  if (q.gone || q.top + q.was < (near ? (fresh ? DRIFT.least : d.hard) : SLIDE.hard) || S.time - q.when > (near ? DRIFT.within : SLIDE.within) || (q.was < 18 && !(near && fresh)) || looseAt(q.y) < 0.5) return;
  q.gone = 1; const side = -q.s; if (!near && (S.time - W.ran < SLIDE.again || S.time - W.rose < SLIDE.clear)) return; send(S, W, q.x + side * SLIDE.out, q.y, side, near, clamp((q.top + q.was - SLIDE.hard) / 40, 0, 1), near || !d ? 1e9 : d.y - DRIFT.short);
  say(S, 'loose', r1(q.x), r1(q.y), side, r1(q.top + q.was));
}
const STEP = 6, NEARBY = 4;
export function wayOf(x, y, side) {
  const M = []; for (let i = 0; i < 180; i++) { const w = side < 0 ? leftAt(y + i * STEP) + 5 : rightAt(y + i * STEP) - 5, was = i ? M[i - 1] : x; M.push(side < 0 ? max(was, w) : min(was, w)); }
  const soft = (A, n) => A.map((_, i) => { let t = 0; for (let j = -n; j <= n; j++) t += A[clamp(i + j, 0, A.length - 1)]; return t / (2 * n + 1); }), L = soft(soft(M.map((_, i) => M[min(i + 2 * NEARBY, M.length - 1)]), NEARBY), NEARBY);
  return [y, ...L.map((v, i) => r1(lerp(M[i], v, ss(0, 9, i))))];
}
export function runsAt(q, y) { const w = q.w; if (!w) return q.x; const p = clamp((y - w[0]) / STEP, 0, w.length - 2), a = floor(p); return lerp(w[a + 1], w[min(a + 2, w.length - 1)], p - a); }
function send(S, W, x, y, side, near, big, to = 1e9) {
  W.ran = S.time; const v0 = max(SLIDE.least, S.speed), x0 = r1(clamp(x, leftAt(y) + 6, rightAt(y) - 6)); W.slides.push({ at: S.time, x: x0, y: r1(y - 6), w: wayOf(x0, r1(y - 6), side), side, ph: 0, a: r1(y), b: r1(y - 14), vf: r1(v0 * (near ? DRIFT.front : SLIDE.front)), vt: r1(v0 * (near ? DRIFT.tail : SLIDE.tail)), k: 0, big, to });
}
const going = k => 1 - 0.97 * ss(0.55, 1, k);
function slides(S, W, dt) {
  for (const q of W.slides) {
    const t = S.time - q.at, m = going(q.k); q.a += q.vf * ss(-0.1, 0.35, t) * m * dt; if (t > SLIDE.fed) q.b += q.vt * m * dt; if (q.k > 0.5) q.b += max(0, q.a - SLIDE.heap - q.b) * min(1, 2.4 * dt); q.ph += 20 * m * dt; q.o = t / SLIDE.far; q.k = q.rest ? q.k + dt / SLIDE.far : q.o;
    q.x = runsAt(q, q.a); if (q.a > min(G.soft[1] + 60, q.to - 50)) q.k = max(q.k, 0.6) + dt / SLIDE.far;
    (G.drifts || []).forEach((d, i) => { if (W.holes[i] || q.k > 0.7 || q.b > d.y || q.a < d.y - d.thick / 2 || (d.x && (runsAt(q, d.y) < d.x[0] || runsAt(q, d.y) > d.x[1]))) return; const c = runsAt(q, d.y), hw = max(11.5, halfOf(q) * DRIFT.half); W.holes[i] = through(d, c - hw, c + hw, S.time); const p = d.x ? 0.38 : 0.6; q.vf *= p; q.vt *= p; q.to = d.y + (d.x ? 50 : 150); say(S, 'burst', r1(c), d.y, i, r1(hw)); });
  }
  if (W.slides.length && W.slides[0].k >= 1) { const q = W.slides.shift(); W.lain.push({ at: q.at, x: q.x, w: q.w, a: q.a, b: q.b, side: q.side, k: 1, ph: q.ph, big: q.big }); }
  while (W.lain.length > 14 || (W.lain.length && W.lain[0].a < S.y - 320)) W.lain.shift();
}
export const halfOf = q => lerp(SLIDE.half[0], SLIDE.half[1], ss(0, 0.4, q.o ?? q.k)) * (0.85 + 0.15 * q.big);
export function deepIn(S, x = S.x, y = S.y) { let best = 0, w = null; for (const q of S.world.slides) { if (y < q.b || y > q.a || q.k > 0.9) continue; const h = halfOf(q), e = min(1 - abs(x - runsAt(q, y)) / h, (q.a - y) / 10, (y - q.b) / 10); if (e > best) { best = e; w = q; } } return [best, w]; }
const shaken = (S, W, ev, every) => { if (S.time - W.shook < every) return; W.shook = S.time; S.stumble = { at: S.time, side: sign(S.vx) || 1 }; ev.push({ wobble: true }); };
function caught(S, W, dt, ev, down) {
  const [d, q] = deepIn(S), was = W.in_; W.in_ = d;
  if (d <= 0) {
    W.thick = max(0, W.thick - dt); const l = W.lain.find(l => S.y > l.b + 8 && S.y < l.a && abs(S.x - runsAt(l, S.y)) < halfOf(l) - 2); if (l) { S.speed *= 1 - SLIDE.soft * dt; if (!l.over) { l.over = 1; shaken(S, W, ev, 0.5); say(S, 'soft', r1(S.x), r1(S.y)); } }
    return false;
  }
  if (was <= 0) say(S, 'edge', r1(S.x), r1(S.y));
  shaken(S, W, ev, 0.55); W.grip *= lerp(0.8, 0.5, d); S.vx += sign(runsAt(q, S.y) - S.x || 1) * SLIDE.drag * dt; S.speed = max(40, S.speed * (1 - SLIDE.clog * ss(0, 0.5, d) * dt));
  if (d < SLIDE.edge || S.time - W.rose < SLIDE.clear) return false; W.thick += dt; if (W.thick < SLIDE.under || !down || S.y < W.fell + 60) return false;
  W.fell = S.y; W.thick = 0; say(S, 'under', r1(S.x), r1(S.y)); falls(S, W, down, null, clearAt(S.x, S.y + 20), 'tumble'); ev.push({ fall: { kind: 'snow', x: S.x, y: S.y } }); return true;
}
function clearAt(x, y) { let l = 0, r = 100; for (let v = y - 10; v < y + 130; v += 6) { l = max(l, leftAt(v)); r = min(r, rightAt(v)); } return clamp(x, l + 7, r - 7); }

export const lipAt = x => (G.leap ? along2(G.leap.lip, x) : 1e9);
const along2 = (P, x) => { let k = P.findIndex(p => p[0] > x); if (k < 0) return P.at(-1)[1]; k = max(1, k); return lerp(P[k - 1][1], P[k][1], clamp((x - P[k - 1][0]) / (P[k][0] - P[k - 1][0]), 0, 1)); };
function edge(S, W, ev) {
  if (W.leapt || !G.leap || S.y < lipAt(S.x)) return false; const v = max(45, S.speed), far = v * v / LEAP.far; W.leapt = 1; W.leap = { x0: S.x, y0: S.y, at: S.time, v, far, up: LEAP.up * far + 1.5, p: 0 }; W.swing = null; W.in_ = 0;
  S.air = far / v; S.flight = { air: S.air, zone: null, jump: true }; S.jumps = (S.jumps || 0) + 1; ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 60, big: far > LEAP.good[0] } }); say(S, 'leap', r1(S.x), r1(S.y), r1(far), r1(v)); return true;
}
function leaping(S, W, dt, ev, down) {
  const l = W.leap, p = clamp((S.y - l.y0) / l.far, 0, 1), [k, v, a] = LEAP.lean; S.speed = l.v; S.vx += clamp(clamp((S.tx - S.x) * k, -v, v) - S.vx, -a * dt, a * dt); const lo = leftAt(S.y) + ROCK.skin + 2, hi = rightAt(S.y) - ROCK.skin - 2; if (S.x < lo || S.x > hi) { S.x = clamp(S.x, lo, hi); S.vx = 0; }
  l.p = p; W.up = l.up * 4 * p * (1 - p); if (p < 1) { S.air = max(0.03, l.far * (1 - p) / l.v); return; }
  W.leap = null; W.up = 0; S.air = 0; S.flight = null; const off = l.far - (l.far < LEAP.good[0] ? LEAP.good[0] : l.far > LEAP.good[1] ? LEAP.good[1] : l.far), k2 = off < 0 ? 'short' : off > 0 ? 'past' : 'down', bad = off < -LEAP.near[0] || off > LEAP.near[1];
  say(S, k2, r1(S.x), r1(S.y), r1(off)); if (bad && down) { W.fell = S.y; W.hitAt = S.time; S.speed = max(60, S.speed); falls(S, W, down, { x: S.x, y: S.y - 3 }, clearAt(S.x, max(S.y, footAt(S.x)) + 10), 'tumble'); if (off < 0) roll(S, W, S.y); ev.push({ fall: { kind: off < 0 ? 'rock' : 'snow', x: S.x, y: S.y } }); return; }
  ev.push({ land: true, zone: !off, hard: off ? 0.4 : 0 }); if (off) { S.speed *= 1 - LEAP.cost; S.stumble = { at: S.time, side: sign(S.vx) || 1 }; }
}
export const flown = (S, y) => !!G.leap && y > G.leap.y - 2 && y < G.leap.y + LEAP.good[0] + 20;
export const carried = S => S.world.up || 0, wet = S => !!S.world.leap, keepsThumb = () => true, nearer = S => 0.5 * (S.world.up || 0);

function falls(S, W, down, from, rise, how) {
  down(S, 'rock', from, rise, { how, slide: 1, spin: how === 'tumble' ? 1 : 0, gear: [], up: 1, dx: 0, hit: null }); const f = S.fall; if (!f) return; const L = S.grooves; if (L && L.length && L.at(-1).f === f) L.pop();
  W.troughs.push({ f, x: S.x, y: S.y }); if (W.troughs.length > 6) W.troughs.shift();
  if (G.leap && !W.leapt && S.y > lipAt(S.x) - LEAP.close - max(0, f.dist)) { roll(S, W, lipAt(S.x)); S.rise = clearAt(S.x, footAt(S.x) + 10); }
  const i = driftBelow(S, W), d = i >= 0 ? G.drifts[i] : null; if (d && !W.leap && d.y - S.y < DRIFT.send + max(0, f.dist) && d.y - S.y > 6 && !(d.x && (S.x < d.x[0] || S.x > d.x[1])) && !W.slides.some(q => q.a > S.y && q.a < d.y && q.k < 0.45 && q.to > d.y)) { S.speed = f.v; send(S, W, S.rise ?? S.x, S.y + 10, sign(S.x - 50) || 1, true, 0.4); S.speed = 0; say(S, 'sent', r1(S.x), r1(S.y)); }
}
const footAt = x => lipAt(x) + LEAP.good[0] + LEAP.foot;
function roll(S, W, y0) { const f = S.fall, y1 = footAt(S.x); if (!f || y1 - S.y < 4) return; const was = f.t; f.dist = y1 - S.y; f.dx = clamp((clearAt(S.x, y1) - S.x) / f.dist, -0.5, 0.5); f.t = 0.35 + f.dist / 88; f.own = null; f.how = 'tumble'; S.down += f.t - was; W.leapt = 1; W.rolls = [y0, y1]; }
function stopped(S, d) { const f = S.fall; if (!f || f.dist <= d) return; const t = f.t; f.dx *= 0.5; f.t = min(t, 0.2 + d / 60); f.dist = d; S.down -= t - f.t; f.own = null; }
function lying(S, W) {
  W.leap = null; W.up = W.aside = 0; W.grip = 1; W.swing = null; W.in_ = W.thick = 0; W.rose = S.time; if (!(S.fall && S.fall.t > 0)) S.speed = 0;
  if (W.rolls) { const [a, b] = W.rolls, p = clamp((S.y - a) / (b - a), 0, 1); if (p > 0.97 && !W.rolls[2]) { W.rolls[2] = 1; say(S, 'lands', r1(S.x), r1(S.y)); } W.up = S.y < a || p >= 1 ? 0 : 5.5 * abs(Math.sin(Math.PI * 3 * p ** 0.8)) * (1 - 0.6 * p); }
  for (const q of W.slides) if (q.a < S.y - 12 && !q.rest) { q.rest = 1; q.k = max(q.k, 0.6); }
  (G.drifts || []).forEach((d, i) => { if (W.met > i || S.y < d.y - d.thick / 2 || (d.x && (S.x < d.x[0] || S.x > d.x[1]))) return; W.met = i + 1; if (S.y > d.y + 12 || W.holes[i] && abs(S.x - W.holes[i][0]) < W.holes[i][1]) return; const h = W.holes[i], lo = min(h ? h[0] - h[1] : 99, S.x - 11.5), hi = max(h ? h[0] + h[1] : 0, S.x + 11.5); W.holes[i] = through(d, lo, hi, h ? h[2] : S.time); say(S, 'burst', r1(S.x), d.y, i, 11.5); });
}

const through = (d, lo, hi, at) => { const l = bareAt(-1, d.y), r = d.x ? d.x[1] : bareAt(1, d.y); if (lo - l < DRIFT.scrap) lo = min(lo, l - 2); if (r - hi < DRIFT.scrap) hi = max(hi, r + 2); return [r1((lo + hi) / 2), r1((hi - lo) / 2), at]; };
const driftBelow = (S, W) => (G.drifts || []).findIndex((d, i) => d.y > S.y && !W.holes[i]);
function drifts(S, W, ev, down) {
  (G.drifts || []).forEach((d, i) => {
    if (W.met > i || S.y < d.y - d.thick / 2 - 3) return; if (S.y > d.y + 14 || (d.x && (S.x < d.x[0] - 1 || S.x > d.x[1] + 1))) { if (S.y > d.y) W.met = i + 1; return; } const h = W.holes[i], off = h ? abs(S.x - h[0]) - h[1] + 2 : 99;
    if (off > DRIFT.rim) { if (!down) return; W.met = i + 1; W.fell = S.y; const lo = min(h ? h[0] - h[1] : 99, S.x - 8), hi = max(h ? h[0] + h[1] : 0, S.x + 8); W.holes[i] = through(d, lo, hi, h ? h[2] : S.time);
      say(S, 'buried', r1(S.x), r1(S.y), i); falls(S, W, down, null, h ? clamp(S.x, h[0] - h[1] + 4, h[0] + h[1] - 4) : clearAt(S.x, S.y + 30), 'tumble'); stopped(S, 27); ev.push({ fall: { kind: 'snow', x: S.x, y: S.y } }); return; }
    if (S.y < d.y - 2) return; W.met = i + 1; if (off <= 0) { say(S, 'gone', r1(S.x), d.y, i); return; }
    S.speed *= 1 - DRIFT.cost; W.aside = sign(h[0] - S.x) * off; S.vx = 0; S.stumble = { at: S.time, side: sign(h[0] - S.x) || 1 }; ev.push({ wobble: true }); say(S, 'plough', r1(S.x), d.y, i);
  });
}

function rock(S, W, ev, down) {
  const l = bareAt(-1, S.y) + ROCK.skin, r = bareAt(1, S.y) - ROCK.skin, s = S.x < l ? -1 : S.x > r ? 1 : 0; if (!s) return false;
  const edge = y => bareAt(s, y), lean = (edge(S.y + 4) - edge(S.y - 4)) / 8 * S.speed, into = (S.vx - lean) * s; S.x = s < 0 ? l : r;
  if (into > ROCK.hard && down && S.y > W.fell + ROCK.spare) { W.fell = S.y; W.hitAt = S.time; say(S, 'hit', r1(S.x), r1(S.y), r1(into)); falls(S, W, down, { x: S.x + s * 2.5, y: S.y + 4 }, clearAt(S.x - 10 * s, S.y + 15), 'side'); if (S.fall) S.fall.dx = -s * clamp(7 / max(6, S.fall.dist), 0.1, 0.9); ev.push({ fall: { kind: 'rock', x: S.x, y: S.y } }); return true; }
  S.vx = clamp(lean, -70, 70) - s * 8;
  if (S.time - W.hitAt > 0.35) { S.speed *= 1 - lerp(...ROCK.brush, clamp(into / ROCK.hard, 0, 1)); S.stumble = { at: S.time, side: -s }; ev.push({ wobble: true, scrape: true }); say(S, 'brush', r1(S.x), r1(S.y), r1(into)); }
  W.hitAt = S.time; return false;
}

function heaps(S, W, dt, ev, down) {
  const [x, w] = G.gap; if (W.heap && S.y > G.ice - 13 && S.y < G.ice + 7 && abs(S.x - x) > w / 2 - 1.5) { S.x = x + sign(S.x - x) * (w / 2 - 1.5); S.vx = 0; }
  if (W.heap || S.y < G.ice - 22) return; const off = abs(S.x - x) - w / 2 + 1.5;
  if (off >= HEAPS.scrape && down) { W.heap = 1; say(S, 'ice', r1(S.x), r1(S.y)); W.fell = S.y; falls(S, W, down, { x: S.x, y: S.y + 6 }, x, 'face'); stopped(S, 2.5); ev.push({ fall: { kind: 'rock', x: S.x, y: S.y } }); return; }
  if (S.y < G.ice - 5) return; W.heap = 1; if (off <= 0) { say(S, 'through', r1(S.x)); return; }
  S.speed *= 1 - HEAPS.cost; S.x = x + sign(S.x - x) * (w / 2 - 1.5); S.vx = 0; S.stumble = { at: S.time, side: sign(x - S.x) || 1 }; ev.push({ wobble: true, scrape: true }); say(S, 'scrape', r1(S.x));
}

export const WAY = { look: 0.17, ahead: 1.5, way: G.way };
export function wayAt(y) { const P = WAY.way; let k = P.findIndex(p => p[0] > y); if (k < 0) return P.at(-1)[1]; k = max(1, k); const p = P[k - 1], q = P[k], t = clamp((y - p[0]) / (q[0] - p[0]), 0, 1); return lerp(p[1], q[1], lerp(t, co(t), 0.75)); }
export const path = S => wayAt(S.y + WAY.ahead + (S.speed || 50) * WAY.look);
export const led = () => true, gaps = () => true;
export const WAIT = 4300, spot = () => G.mouth - 40;
export function afresh(S) { Object.assign(S.world, { slides: [], lain: [], shook: -9, ran: -9, swing: null, in_: 0, thick: 0, hitAt: -9, fell: -999, heap: S.y > G.ice ? 1 : 0, leap: null, up: 0, leapt: G.leap && S.y > G.leap.y ? 1 : 0, holes: (G.drifts || []).map(d => (d.y < S.y ? [50, 60, -9] : null)), met: (G.drifts || []).filter(d => d.y < S.y).length, rose: -9, rolls: null, troughs: [], aside: 0 }); }
export const grazed = S => S.world.ev.filter(e => e[1] === 'brush' || e[1] === 'hit' || e[1] === 'edge').map(e => ({ k: e[1] === 'edge' ? 'own' : 'rock', x: e[2], y: e[3] }));
export function words(S, g) { const at = g && { x: g.x, y: g.y }, i = driftBelow(S, S.world); return [G.leap && S.y < G.leap.y && S.y > G.leap.y - 500 ? 'How fast you leave the edge is how far you fly.' : i >= 0 && G.drifts[i].y - S.y < 420 ? 'Turn hard, and your own snow breaks the way through. Then follow it.' : S.y < G.soft[0] ? 'Turning is what slows you. Turn as often as you need to, and no more.' : S.y < G.mouth ? 'A hard turn sends snow down that side. Let it go by before you cross.' : 'Line up, then let go.', at]; }
