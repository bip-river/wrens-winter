import { askTap, tapSettled } from './slalomtap.js';
import { PICS, LAY as G } from './slalometnalay.js';
import { makeLand, sheet } from './slalomweight.js';
import { FIRST, LAST, RIM, cold, near, pastSide, rim, round, settle } from './slalometnaroof.js';
export { G as LAYOUT, PICS };

const { abs, min, max, sign, sqrt, hypot } = Math;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, r1 = v => Math.round(v * 10) / 10;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export const ASH = { flat: 16, edge: 52, slow: 34, fast: 84, grind: 62, run: 54, across: 0.55, steep: [0.10, 0.36, 82] };
export const HILL = { down: 0.95, up: 0.46, most: [-0.26, 0.46], push: 105, pull: 15, level: 0 };
export const FIRE = { soft: 1.5, ice: 0.36, quick: 1.14, edge: 8, top: 0.97, brink: 1.08 };
export const LEAP = { early: 1.5, late: 0.3, far: [G.lava.wide + 2, G.lava.land - G.lava.over], up: [3.4, 26], short: G.lava.wide + 26, lean: [5, 40, 150] };
export const FAST = { from: G.lava.over + G.lava.wide + 34, to: G.lava.to + 6, over: [70, 24], top: 1.9, most: 128, push: 46, grip: 1.35 };
export const ROCK = { hard: 30, brush: [0.12, 0.4], skin: 3, spare: 140, singe: 1.5, slow: 30, crust: 2.4 };

const along = (A, y0, st, y) => { const q = clamp((y - y0) / st, 0, A.length - 1.001), a = Math.floor(q); return lerp(A[a], A[a + 1], q - a); };
export const ashAt = (x, y) => { for (const [a, b] of G.ashes) if (y > a && y < b) return min(ss(a, a + 34, y), ss(b, b - 34, y)) * (1 - bareAt(x, y)); return 0; };
export const bareAt = (x, y) => { let b = 0; for (const q of G.bare) { if (y < q.y0 || y > q.y1) continue; const t = (y - q.y0) / (q.y1 - q.y0), m = lerp(q.x0, q.x1, t), h = q.w * Math.sin(Math.PI * clamp(t, 0.04, 0.96)) ** 0.5; b = max(b, 1 - ss(h - 2, h + 2, abs(x - m))); } return b; };

export const FROM = G.lava.from, OVER = G.lava.over, TO = G.lava.to, FAR = OVER + G.lava.wide;
const SHORE = G.shore || (G.lake || []).map(q => [q[2], q[3]]).sort((a, b) => a[0] - b[0]);
export const shoreAt = x => { let i = SHORE.findIndex(p => p[0] > x); if (i < 0) return FAR; i = max(1, i); const a = SHORE[i - 1], b = SHORE[i]; return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0] || 1), 0, 1)); };
export const sideAt = y => (y < OVER ? 1 : -1);
const sidesOf = y => [max(3, leftAt(y) + ROCK.skin), min(97, rightAt(y) - ROCK.skin)];
export const leftAt = y => along(G.side.l, G.side.y0, G.st, y), rightAt = y => along(G.side.r, G.side.y0, G.st, y);
export const iceAt = (x, y) => { if (y < G.lava.ice[0] || y > G.lava.ice[1]) return 0; const m = along(G.lava.mid, FROM, G.st, y); return cold(x, y) * ss(-FIRE.edge, FIRE.edge, (m - x) * sideAt(y)) * ss(G.lava.ice[0], G.lava.ice[0] + 40, y) * ss(G.lava.ice[1], G.lava.ice[1] - 40, y) * (1 - ss(OVER - 60, OVER - 24, y) * (1 - ss(FAR + 6, FAR + 50, y))); };
export const fastAt = y => ss(FAST.from, FAST.from + FAST.over[0], y) * ss(FAST.to, FAST.to - FAST.over[1], y);
export function within(S, x, y) { if (y > OVER - 4 && y < FAR + 4) return x; return beside(S, clamp(x, max(3, leftAt(y) + ROCK.skin), min(97, rightAt(y) - ROCK.skin)), y); }
const BODY = 5.6;
const CRAGS = [...G.rocks, ...G.vents.filter(v => v[3]).map(([x, y, h], i) => [x, y, 3.4 + h, -1 - i])];
function beside(S, x, y) {
  const W = S.world, f = S.fall; if (!f || !(S.down > 0 || S.time - W.rose < 2.5)) return x; const R0 = BODY * max(ss(-3, 5, y - f.y), ss(0, 0.35, S.time - f.at));
  for (const [ox, oy, r, of] of CRAGS) { const R = r + R0, d = y - oy; if (abs(d) >= R || abs(x - ox) > R + 6) continue; const w = sqrt(R * R - d * d), side = sideOf(S, of); if ((x - ox) * side < w) x = ox + side * w; }
  return x;
}
function sideOf(S, of) {
  const W = S.world; if (W.off && W.off.of === of && W.off.side) return W.off.side;
  const met = W.met && W.met.of === of && W.met.f === S.fall, at = met ? W.met.f.y : S.y; let by = null; for (const c of CRAGS) if (c[3] === of && (!by || abs(at - c[1]) < abs(at - by[1]))) by = c;
  const [ox, , r] = by, side = sign((met ? W.met.x : S.x) - ox) || 1; return (side < 0 ? ox - r - BODY < 4 : ox + r + BODY > 96) ? -side : side;
}

const high = G.high ? sheet({ ...G.high, P: Float32Array.from(atob(G.high.s), c => G.high.lo + G.high.q * c.charCodeAt(0)) }) : () => 0;
const LAND = makeLand({ high, fall: 125, hop: 5.4, thump: 22 });
const steep = (S, W) => { const D = 1.5, gx = (high(S.x + D, S.y) - high(S.x - D, S.y)) / (2 * D), gy = (high(S.x, S.y + D) - high(S.x, S.y - D)) / (2 * D), v = hypot(S.vx || 0, S.speed) || 1; return [(gx * (S.vx || 0) + gy * S.speed) / v, gx]; };
function hill(S, W, dt) {
  const [up, gx] = steep(S, W); W.fall = max(-up, W.fall - 0.7 * dt); if (W.up > 0.05) return W.tilt; const q = clamp(up > 0 ? -up * HILL.up : -up * HILL.down, ...HILL.most); S.x = clamp(S.x - gx * HILL.pull * min(1.25, S.speed / 80) * dt, 3, 97);
  if (q > 0) S.speed += HILL.push * q / HILL.down * dt; W.tilt += (q - W.tilt) * min(1, dt / 0.08); return W.tilt;
}

export function lay(S, P, L) {
  S.fast = (S.fast || 0) + (P.fast ?? 0);
  S.world = { kind: 'etna', ev: [], snow: 'firm', top: 1, grip: 1, drive: 1, named: { x: 50 }, at: 'rim', v: 40, tilt: 0, fall: 0, edge: 1, flat: 0, ice: 0, leap: null, tap: null, hitAt: -9, fell: -999, by: 0, rose: -9, rub: 0, rubbed: -9, up: 0, load: 1, press: 0 };
  for (const [x, y, r, of] of CRAGS) S.obs.push({ x, y, r, of, kind: 'rock', edge: 1, big: true, tan: 1 });
  G.parts.forEach(([id, name, y], k) => { L.part(id, name, y); G.gates.filter(g => g[1] > y && g[1] <= (G.parts[k + 1] ? G.parts[k + 1][2] : 1e9)).forEach(([x, gy, w]) => L.gate(x, gy - L.y, w)); });
}
function past(S) {
  const d = o => hypot(o.x - S.x, o.y - S.y) - o.r, o = S.obs.filter(o => o.hit && o.of != null).sort((a, b) => d(a) - d(b))[0]; if (!o || d(o) > 8) return;
  S.world.off = { of: o.of, side: 0 }; for (const q of S.obs) if (q.of === o.of) Object.assign(q, { hit: true, by: 0 });
}
const OFF = 3;
function offRock(S, W, dt) {
  const k = W.off; if (!k) return; let need = -1e9, end = -1e9, by = null;
  for (const o of S.obs) { if (o.of !== k.of) continue; const R = o.r + OFF, d = S.y - o.y; end = max(end, o.y + R); if (!by || abs(d) < abs(S.y - by.y)) by = o; if (!k.side || abs(d) >= R) continue; need = max(need, o.x * k.side + sqrt(R * R - d * d)); }
  if (!by || S.y > end) { W.off = null; return; }
  if (!k.side) { k.side = sign(S.x - by.x) || 1; if (k.side < 0 ? by.x - by.r - OFF < 4 : by.x + by.r + OFF > 96) k.side = -k.side; return; }
  const deep = need - S.x * k.side; if (deep <= 0) return; const go = min(deep, max(60, S.speed) * dt); S.x += k.side * go; if (S.vx * k.side < 0) S.vx = 0; if (deep - go > 0.3) S.y -= min(0.8 * S.speed * dt, deep - go);
}
const NEAR = 46;
function short(S) {
  const f = S.fall; if (!f) return;
  if (f.y < OVER) { const most = OVER - 8 - f.y; if (f.dist > most) { f.dist = most; if (S.grooves) S.grooves = S.grooves.filter(q => q.f !== f); } if (f.y + max(0, f.dist || 0) > OVER - NEAR) S.world.free = 1; return; }
  const to = shoreAt(f.x) + 15 - f.y; if (f.y > OVER + 20 && to > 0 && to < 40) { const d = max(f.dist || 0, to), t = max(f.t || 0, 0.045 * d); S.down += t - (f.t || 0); Object.assign(f, { dist: d, t, own: null, slant: 0 }); if (S.grooves) S.grooves = S.grooves.filter(q => q.f !== f); }
}
const say = (S, ...e) => S.world.ev.push([Math.round(S.time * 100) / 100, ...e]);
const pace = (W, S, dt, want, up, down, across) => { W.v = max(W.v, 20); W.v += clamp(want - W.v, -down * dt, up * dt); S.speed = sqrt(max(324, W.v * W.v - across * S.vx * S.vx)); };

export function step(S, dt, ev = [], down = null) {
  const W = S.world; if (!S.started || S.ended) return;
  swept(S);
  if (S.down > 0) { W.rose = S.time; if (W.stood !== S.falls) { W.stood = S.falls; W.met = { f: S.fall, of: S.fall && S.fall.o ? S.fall.o.of : null, x: S.fall ? S.fall.x : S.x }; past(S); short(S); if (S.y > FIRST - 60 && S.y < LAST + 4) settle(S, sidesOf(S.y)); } Object.assign(W, { leap: null, tap: null, up: 0, gz: null, vz: null, load: 1, press: 0, grip: 1, top: 1, v: 24, drive: 1, tilt: 0 }); S.x = within(S, S.x, S.y); return; }
  if (S.hold || W.keep) keepOn(S, W); offRock(S, W, dt);
  if (W.leap) { leaping(S, W, dt, ev, down); return; }
  for (const e of ev) if (e.pole && !e.fall) W.v *= 0.9;
  LAND.weigh(S, W, dt, ev); const hold = W.grip; W.grip = 1; W.top = 1; W.drive = 1; W.ice = 0; W.edge = 1;
  const ash = ashAt(S.x, S.y), turn = S.turnA || 0, q = hill(S, W, dt);
  if (ash > 0.02) {
    W.at = 'ash'; W.edge = lerp(1, ss(ASH.flat, ASH.edge, turn), ash); const want = lerp(lerp(ASH.slow, ASH.steep[2], ss(ASH.steep[0], ASH.steep[1], W.fall)), ASH.fast, W.edge) * (1 + q); if (W.edge < 0.5) W.flat += dt;
    pace(W, S, dt, want, ASH.run * (1 + 0.9 * ss(ASH.steep[0], ASH.steep[1], W.fall)), ASH.grind, ASH.across);
  } else {
    W.at = S.y < G.ashes[0][0] ? 'rim' : S.y < FROM ? 'field' : S.y < OVER ? 'fire' : S.y < TO ? 'far' : 'home'; W.drive = 0; W.ice = iceAt(S.x, S.y); W.v = hypot(S.speed, S.vx);
    const by = ss(FROM, FROM + 50, S.y) * ss(TO + 20, TO - 20, S.y); W.grip = lerp(lerp(1.1, FIRE.soft, by), FIRE.ice, W.ice); W.top = lerp(1.07, FIRE.top * lerp(1, FIRE.quick, W.ice), by) * (1 + q);
    const k = fastAt(S.y); if (k > 0) { W.top *= lerp(1, FAST.top, k); W.grip = lerp(W.grip, FAST.grip, k); S.speed += FAST.push * k * ss(FAST.most, FAST.most - 24, S.speed) * dt; }
  }
  if (S.y > OVER - 90 && S.y < OVER) W.top = max(W.top, lerp(W.top, FIRE.brink, ss(OVER - 90, OVER - 60, S.y)));
  W.grip *= hold; if (walled(S, W, ev, down, dt)) return; before(S, W, ev); if (!W.leap) atRim(S, W, ev, down, dt);
}
function keepOn(S, W) {
  if (S.hold && S.y > FIRST - 60 && S.y < LAST + 4) { W.keep = S.hold; W.kept = S.tx; S.hold = false; }
  if (!W.keep) return; if (!(S.time < W.keep) || S.tx !== W.kept) { W.keep = 0; return; } W.kept = S.tx = path(S);
}
function walled(S, W, ev, down, dt) {
  const x = within(S, S.x, S.y); if (x === S.x) return false; const s = sign(S.x - x), at = s < 0 ? leftAt : rightAt, lean = (at(S.y + 4) - at(S.y - 4)) / 8 * S.speed, into = (S.vx - lean) * s; S.x = x; if ((s < 0 ? leftAt(S.y) + ROCK.skin < 3 : rightAt(S.y) - ROCK.skin > 97)) { S.vx = 0; return false; }
  if (into > ROCK.hard && down && S.y > W.fell + ROCK.spare) { W.fell = S.y; W.hitAt = S.time; S.x = x - s * 0.6; say(S, 'hit', r1(S.x), r1(S.y), r1(into)); down(S, 'rock', { x: S.x + s * 7, y: S.y + 4 }, null, null); ev.push({ fall: { kind: 'rock', x: S.x, y: S.y } }); return true; }
  S.vx = lean - s * 5; if (S.time - W.hitAt > 0.35) { const k = 1 - lerp(...ROCK.brush, clamp(into / ROCK.hard, 0, 1)); S.speed *= k; W.v *= k; S.stumble = { at: S.time, side: -s }; ev.push({ wobble: true, scrape: true }); say(S, 'brush', r1(S.x), r1(S.y), r1(into)); }
  if (S.y > FROM + 30 && S.y < TO - 20 && s === sideAt(S.y) && S.speed > ROCK.slow) { S.speed = max(ROCK.slow, S.speed * Math.exp(-ROCK.singe * dt)); if (!(S.time - W.burnt < 0.25)) { W.burnt = S.time; say(S, 'singe', r1(S.x), r1(S.y), s); } }
  W.hitAt = S.time; return false;
}
function atRim(S, W, ev, down, dt) {
  const hit = rim(S, S.time - W.rose < RIM.spare || !down); if (!hit) return; const [how, d, ox, oy, into] = hit;
  const pressed = d < RIM.skin + 0.5 && (S.tx - S.x) * ox < -2 && abs(ox) > 0.35; W.rub = pressed ? (S.time - W.rubbed < 0.2 ? W.rub : 0) + dt : W.rub; if (pressed) W.rubbed = S.time; const gone = pressed && W.rub > RIM.rub && down && S.time - W.rose > RIM.spare;
  if (S.time < W.slipTo && oy < -0.2) { S.vx = W.slip * max(W.slip * S.vx, RIM.slip); S.speed = min(S.speed, 34); }
  if (how === 'fall' || gone) { W.rub = 0; W.fell = S.y; W.hitAt = S.time; say(S, 'edge', r1(S.x), r1(S.y)); say(S, 'rim', r1(S.x), r1(S.y), r1(ox), r1(oy), 1); down(S, 'rock', { x: S.x - ox * 6, y: S.y - oy * 6 }, null, null); settle(S, sidesOf(S.y)); W.stood = S.falls; ev.push({ fall: { kind: 'rock', x: S.x, y: S.y }, tell: 'Too close to the edge' }); return; }
  if (!(S.time - W.crumb < 0.12) && (how === 'brush' || into > 4)) { W.crumb = S.time; say(S, 'rim', r1(S.x), r1(S.y), r1(ox), r1(oy), 0); } if (how === 'crumb') return;
  if (oy < -0.2 && S.speed < 30) { if (!(S.time < W.slipTo)) W.slip = pastSide(S.x, S.y - 1, sidesOf(S.y)) || sign(ox) || 1; W.slipTo = S.time + 0.35; }
  const k = RIM.skin - d, v = (S.vx || 0) * ox + S.speed * oy; S.x = within(S, S.x + ox * k, S.y); S.y += min(0, oy) * k; if (v < 0) { S.vx -= 1.3 * v * ox; S.speed = max(16, S.speed - v * min(0, oy)); }
  if (S.time - W.hitAt > 0.35) { say(S, 'edge', r1(S.x), r1(S.y)); S.speed *= 1 - lerp(...ROCK.brush, clamp(into / RIM.graze, 0, 1)); S.stumble = { at: S.time, side: sign(ox) || 1 }; ev.push({ wobble: true, scrape: true }); } W.hitAt = S.time;
}
export const brushed = S => S.world.ev.filter(e => e[1] === 'edge').map(e => ({ k: 'hole', x: e[2], y: e[3] }));
function before(S, W, ev) {
  if (!W.leapt && S.y > OVER - 200 && S.y < OVER) { const near = S.y > OVER - 110; if (!W.tap || (near && W.tap.quiet)) { if (W.tap && W.tap.t != null) W.soon = 1; W.tap = askTap('lava', OVER, near ? { early: LEAP.early, late: LEAP.late, own: 0.03 } : { early: 9, late: LEAP.late, own: 0.03, quiet: 1 }); } }
  const q = W.tap; if (!q || !(S.y >= OVER || (q.t != null && S.y > OVER - 3))) return;
  const e = q.t != null ? clamp(1 - max(0, abs(q.t) - 0.2) / 1.1, 0.5, 1) : W.soon || W.free ? 0.5 : 0, far = lerp(...LEAP.far, e); W.leapt = 1; W.free = W.soon = 0; if (e > 0) { tapSettled(S); W.tap = null; }
  W.leap = { x0: S.x, y0: S.y, at: S.time, v: max(66, S.speed), far, up: lerp(...LEAP.up, e), e, was: null }; W.up = 0; S.air = far / W.leap.v; S.flight = { air: S.air, zone: null, jump: true }; S.jumps = (S.jumps || 0) + 1;
  ev.push({ jump: { x: r1(S.x), y: r1(S.y), half: 60, big: e > 0 } }); say(S, 'leap', r1(S.x), r1(S.y), r1(e), r1(far));
}
function leaping(S, W, dt, ev, down) {
  const l = W.leap, q = W.tap; if (q && (q.t != null || S.time - l.at > LEAP.late)) { if (q.t != null) { l.was = [l.far, l.up, S.time]; l.e = 0.8; l.far = lerp(...LEAP.far, l.e); l.up = lerp(...LEAP.up, l.e); S.flight.air = l.far / l.v; } tapSettled(S); W.tap = null; }
  if (l.e === 0) l.far = shoreAt(S.x) + 3 - l.y0;
  const p = clamp((S.y - l.y0) / l.far, 0, 1), arc = (up, far) => { const p = clamp((S.y - l.y0) / far, 0, 1); return up * 4 * p * (1 - p); }; S.speed = l.v; const [k, v, a] = LEAP.lean; S.vx += clamp(clamp((S.tx - S.x) * k, -v, v) - S.vx, -a * dt, a * dt); { const k = ss(0.1, 0.9, p), y = l.y0 + l.far, a = lerp(3, leftAt(y) + 6, k), b = lerp(97, min(94, rightAt(y) - 6), k); if (S.x < a || S.x > b) { S.x = clamp(S.x, a, b); S.vx = 0; } }
  W.up = l.was ? lerp(arc(l.was[1], l.was[0]), arc(l.up, l.far), ss(0, 0.16, S.time - l.was[2])) : arc(l.up, l.far); l.p = p;
  if (p < 1) { S.air = max(0.05, (l.far * (1 - p)) / l.v); return; }
  W.leap = null; W.up = 0; S.air = 0; S.flight = null; Object.assign(W, { gz: null, vz: null, load: 1.6, press: 0.7 }); const short = l.far < LEAP.short;
  if (l.e === 0 && down) { W.short = 1; W.fell = S.y; say(S, 'short', r1(S.x), r1(S.y)); down(S, 'rock', { x: S.x, y: S.y - 4 }, null, null); ev.push({ fall: { kind: 'rock', x: S.x, y: S.y }, tell: 'Tap before the edge' }); return; }
  if (short) W.short = 1; ev.push({ land: true, zone: !short, hard: short ? 0.35 : 0 }); if (short) { S.speed *= 0.6; S.stumble = { at: S.time, side: sign(S.vx) || 1 }; } say(S, short ? 'short' : 'down', r1(S.x), r1(S.y));
}
export const flown = (S, y) => y > OVER && y < OVER + LEAP.far[1] + 2;
export const gaps = (S, y0, y1) => y1 > OVER && y0 < OVER + LEAP.far[1] + 2;
export const keepsThumb = () => true;
export const wet = S => LAND.off(S) || !!S.world.leap, carried = S => S.world.up || 0, nearer = S => 0.6 * (S.world.up || 0), knees = S => (S.world.leap ? null : LAND.knees(S));

export const WAY = { ahead: 4, round: [1, 0.6, 0.75] };
export const NUDGE = G.nudge || [], LEAD = G.lead || [];
const way = () => [[0, 50], ...G.gates.map((g, i) => [g[1], g[0] + (NUDGE[i] || 0)]), ...(G.via || []).map(g => [g[1], g[0]])].sort((a, b) => a[0] - b[0]);
let POINTS = way(); export const nudged = () => { POINTS = way(); LEADS = null; };
export function wayAt(y) {
  let k = POINTS.findIndex(p => p[0] > y); if (k < 0) return POINTS.at(-1)[1]; k = max(1, k); const p = POINTS[k - 1], q = POINTS[k], t = clamp((y - p[0]) / (q[0] - p[0]), 0, 1), c = (1 - Math.cos(Math.PI * t)) / 2;
  return lerp(p[1], q[1], lerp(t, c, ashAt(50, y) > 0.3 ? WAY.round[0] : y < FROM ? WAY.round[1] : WAY.round[2]));
}
let LEADS = null; const leads = () => [...G.gates.map((g, i) => [g[1], LEAD[i] ?? 0.18]), ...(G.via || []).map(g => [g[1], g[2] ?? 0.18])].sort((a, b) => a[0] - b[0]);
const leadAt = y => { const A = LEADS || (LEADS = leads()), i = A.findIndex(g => g[0] > y); if (i < 1) return A[i < 0 ? A.length - 1 : i][1]; return lerp(A[i - 1][1], A[i][1], clamp((y - A[i - 1][0]) / (A[i][0] - A[i - 1][0]), 0, 1)); };
export const path = S => round(S, clear(S, wayAt(S.y + WAY.ahead + (S.speed || 50) * leadAt(S.y))), wayAt, within);
function clear(S, to) {
  if (S.y < G.ashes[0][1] || S.y > FROM) return to; for (const [x, y, r] of G.rocks) if (y > S.y - r - 3 && y < S.y + 5 + 0.22 * S.speed && (x - S.x) * (x - to) < 0) { const s = sign(S.x - x) || 1; to = s > 0 ? max(to, x + r + 7) : min(to, x - r - 7); } return to;
}
export const WAIT = 2900;
export function afresh(S) { const W = S.world; Object.assign(W, { leap: null, tap: null, up: 0, gz: null, vz: null, load: 1, press: 0, grip: 1, v: max(40, S.speed || 0), tilt: 0, leapt: S.y > OVER ? 1 : 0 }); }
function swept(S) { const C = S.collect; if (!C || S.y < FIRST - 60 || S.y > LAST + 60) return; for (const q of C.loose || []) { if (!q.sinks && !(S.time > q.ready) && near(q.x, q.y) < 2.2) q.sinks = 2; if (q.sinks && !q.lit && S.time > q.at + 0.8) { q.lit = true; say(S, 'flare', r1(q.x), r1(q.y)); } } }
const RIBBONS = [[[33, 266], [28, 274], [23, 282]], [[87, 922], [89, 931], [88.5, 940]], [[57.6, 1523], [59.6, 1532], [62, 1541]], [[65.4, 1634], [66.6, 1642], [65.8, 1650]], [[32.4, 1686], [31.4, 1694], [32.4, 1702]], [[63.8, 1735], [64.8, 1742], [64, 1749]], [[66.4, 1838], [66, 1846], [64.6, 1854]], [[31.5, 2300], [28.6, 2314], [27.6, 2328]]].flatMap((L, s) => L.map(([x, y], j) => ({ x, y, s, j })));
export const strings = () => ({ all: RIBBONS.length, items: RIBBONS });
export const lost = (S, x, y) => y > FIRST - 2 && y < LAST + 2 && near(x, y) < 0.3;
export function words(S, g) {
  const at = g && { x: g.x, y: g.y }, y = g ? g.y : S.y;
  if (S.y > FIRST - 130 && S.y < LAST - 60) return ['The river runs under the snow here. Go between the holes.', { x: wayAt(S.y + 60), y: S.y + 60 }];
  if (S.y < OVER && S.y > OVER - 150 && y > OVER) return ['Tap at the edge, and leap the lava.', { x: 50, y: OVER }];
  if (y > G.ashes[0][1] && y < FROM) return ['Over the ridges where snow lies on them. Bare rock will throw you.', at];
  if (ashAt(50, y) > 0.3) return ['Keep turning. An edge cuts through the ash to the snow.', at];
  if (y > FAR && y < TO) return ['The fast straight. Begin each turn early, and let her run.', at];
  if (y > FROM && y < OVER) return ['Soft snow by the lava, ice on the far side. Start early on the ice.', at];
  return null;
}
export const spot = () => OVER - 130;
