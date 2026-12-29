import { clamp } from '../core/util.js';
import {
  AIR, BANK, BANKS, BANKS_MORE, BERM, BONUS, BRIDGE, CAMBER, CRESTS, EDGE, FALL, FLAG_HIT, FLATS,
  GRACE, ICE, ICE_AIM, driftOf, JUMPS, MOGULS, PENALTY, POND, POND_AIM, POND_REF, SETTER, SKIER,
  SKIM, SLIDE_DECEL, SLUSH, SLUSH_AIM, SLUSH_CALM, SLUSH_FLOW, TIGHT, TUNE, WALL, WIDE,
  addGate, bankAt, bendOf, bridgeAt, buildAt, bumpAt, chancesLeft, creekY, grade, gustAt, heightAt,
  blobAt, blobReach, corniceY, ridgeTop, ridgeBot, inPatch, inZoneAt, landHow, lightOf2, logHit, lookFeed, onFlat, onPond, onSlush, onWall, passed, polesAt, pondAt, r1,
  RISE_JUMP, rOf, ridgeAt, timed, zoneBy
} from './slalomhill.js';
import { tally } from './slalomscore.js';
import { wildStep } from './slalomwild.js';
import { foxClear, visitStep } from './slalomvisits.js';
import { pitchTop, scrubOf, skidStep } from './slalomreal.js';
import { NEAR, SHORT, levelCrash, levelLand, levelPush } from './slalomlevel.js';
import { quickIce, quickStep, quickTop } from './slalomquick.js';
import { collectGuard, collectStep } from './slalomcollect.js';
import { nearFrom, sortedObs } from './slalomtopo.js';
import { IMPACT, fallFrom, hitAnimal, hitThing, meet, severity, STUFF, wobStep } from './slalomimpact.js';
import { trickLand, trickLost, trickStep } from './slalomtricks.js';
import { worldAboard, worldEdges, worldFlown, worldJudge, worldLed, worldLine, worldPath, worldRiding, worldSolid, worldStep } from './slalomworlds.js';
import { onHill } from './slalomgranshill.js';
import { FLOAT, floatPath, floatStep, ghostBurst, powderAt } from './slalomfloat.js';
import { herdMove, herdPath, herdStep } from './slalomherd.js';
import { pipeAim, pipeFly, pipeLand, pipeLean, pipePump, pipeRound, pipeStep, pipeTurn } from './slalompipe.js';
import { roofAim, roofStep, roofTall } from './slalomroof.js';
import { RIDE, railAhead, railCatch, railStep, railX, sunupAt } from './slalomrides.js';

export const clockOf = S => (onHill(S) ? 0 : S.time - (S.t0 || 0));
export const total = S => Math.round((clockOf(S) + Math.max(0, S.missed - (S.caught || 0)) * PENALTY - (S.bonus || 0)) * 100) / 100;

export function clearX(S, y = S.y) {
  const b = S.gates[S.next];
  if (!b) return S.x;
  const a = S.next > 0 ? S.gates[S.next - 1] : { x: WIDE / 2, y: 0 };
  const u = clamp((y - a.y) / ((b.y - a.y) || 1), 0, 1);
  return clamp(a.x + (b.x - a.x) * u, EDGE, WIDE - EDGE);
}
export function laneX(S, y) {
  if (S.herds && S.herds.length) { const w = herdPath(S, y); if (w != null) return w; }
  for (const r of S.ridges || []) if (y >= r.y0 && y <= r.y1) return ridgeAt(r, y).x;
  return clearX(S, y);
}
export const across = (S, x) => (S.sides ? clamp(x, S.sides[0], S.sides[1]) : clamp(x, EDGE, WIDE - EDGE));
export function steer(S, tx) { S.hold = false; S.lead = 0; S.tx = across(S, tx); S.raw = tx; }

export function under(S) {
  if (S.air > 0) return null;
  if (S.world && S.world.snow) return S.world.snow === 'ice' ? 'ice' : null;
  for (const p of S.patches || []) {
    if (p.kind === 'zone' || Math.abs(p.y - S.y) > blobReach(p).y || !inPatch(p, S.x, S.y)) continue;
    if (p.kind === 'berm' && (S.x - p.x) * p.side < -2) { if (p.long) continue; if (BANKS_MORE.chop < 1) return 'chop'; continue; }
    return p.kind;
  }
  if (S.powders && powderAt(S)) return 'powder';
  if (S.quick && quickIce(S)) return 'ice';
  return null;
}
export const dip = S => 1 - heightAt(S, S.x, S.y);

const OBSTACLE_KINDS = new Set(['tree', 'birch', 'rock', 'log', 'tower']);
export function around(px, py, R, dist, dx, more = [], within = null) {
  const all = [[px, py, R], ...more], clear = (d, l) => (!within || within(d, l)) && all.every(([x, y, r]) => { const q = clamp((x * d + y) / (d * d + 1), 0, l); return Math.hypot(x - d * q, y - q) >= r; });
  if (clear(dx, dist)) return [dist, dx];
  const side = Math.sign(-px) || Math.sign(dx) || 1;
  for (let d = Math.max(0, dx * side); d <= 0.8; d += 0.1) if (clear(side * d, dist)) return [dist, side * d];
  if (within) for (let d = 0; d <= 0.8; d += 0.1) if (clear(-side * d, dist)) return [dist, -side * d];
  let l = 0; while (l < dist && clear(dx, l + 0.25)) l += 0.25;
  return [Math.min(l, dist), dx];
}
function standing(S, from, dist, wide = 0.8 * dist) {
  const L = []; for (const o of [...S.obs, ...worldSolid(S)]) { if (o === from || o.y < S.y - 14 || o.y > S.y + dist + 14 || o.kind === 'log' || o.ghost || (o.star && o.hit)) continue; const x = o.x - S.x, y = o.y - S.y, r = o.kind ? rOf(o) + 1 : o.r + 1, n = Math.hypot(x, y); if (Math.abs(x) < wide + r && n > r * 0.8) L.push([x, y, Math.min(r, n - 0.01)]); }
  return L;
}
function roundIt(S, o, dt) {
  const R = rOf(o) + SKIER * 0.6, y = S.y - o.y; if (y >= R || o.by > 1.8) { o.by = 0; return; } if (S.air > 0 || S.down > 0 || y < -R) return;
  const w = Math.sqrt(R * R - y * y); if (Math.abs(S.x - o.x) >= w) return;
  let side = o.side; if (!side || o.by === 1) { side = Math.sign(S.x - o.x) || 1; const e = worldEdges(S), [a, b] = e ? e(o.y) : [EDGE, WIDE - EDGE]; if (side > 0 ? o.x + R > b : o.x - R < a) side = -side; o.side = side; o.from = S.x; }
  o.by += dt; const to = (o.x + side * w) * side; S.x = side * Math.min(to, Math.max(S.x * side, o.from * side + Math.max(40, S.speed) * dt)); o.from = S.x; if (S.vx * side < 0) S.vx = 0;
  const left = Math.abs(S.x - o.x); if (y < 0 && left < R) S.y = Math.min(S.y, Math.max(o.y - Math.sqrt(R * R - left * left), S.y - S.speed * dt));
}
function aside(S, f, q) {
  if (!f.trees) { const a = Math.min(f.from, S.rise) - 5, b = Math.max(f.from, S.rise) + 5; f.at0 = S.y; f.trees = S.obs.filter(o => o.kind !== 'log' && OBSTACLE_KINDS.has(o.kind) && !o.ghost && Math.abs(o.y - S.y) < 5 && o.x > a && o.x < b); }
  let y = f.at0; for (const o of f.trees) { const R = rOf(o) + SKIER * 0.6, d = Math.abs(S.x - o.x); if (d < R) { const side = f.at0 > o.y + 0.5 ? 1 : -1, w = Math.sqrt(R * R - d * d); y = side > 0 ? Math.max(y, o.y + w) : Math.min(y, o.y - w); } }
  if (f.trees.length) S.y += clamp(y - S.y, -0.9, 0.9);
}
export function goDown(S, what, from, rise, st = null) {
  S.slip = 0;
  S.falls++; S.streak = 0; S.flow = 0; S.wob = null;
  if (st && (st.how === 'bounce' || st.how === 'sit') && from && from.y != null && from.y > S.y - 1 && OBSTACLE_KINDS.has(from.kind) && !from.tan) {
    const r = from.kind === 'log' ? 1 : rOf(from);
    S.y = Math.min(S.y, from.y - (r > 5 ? Math.sqrt(Math.max(0, r * r - (S.x - from.x) ** 2)) : r) - SKIER * (st.how === 'bounce' ? 1.1 : 0.55));
  }
  const edges = worldEdges(S); if (edges) { const [a, b] = edges(S.y); S.x = clamp(S.x, a, b); }
  const v = S.speed;
  let dist = 0, dx = 0;
  if (FALL.slide > 0 && what !== 'ridge' && what !== 'creek' && what !== 'pond' && what !== 'pit') {
    dist = (v * v) / (2 * SLIDE_DECEL) * FALL.slide * (st ? st.slide : 1);
    const g = S.gates[S.next];
    if (g) dist = Math.min(dist, g.y - 2.5 - S.y);
    if (S.finish != null) dist = Math.min(dist, S.finish - 1 - S.y);
    dist = Math.max(0, dist);
    dx = clamp(S.vx / (v || 1) * 0.6 + (st ? st.dx : from && from.x != null && what !== 'log' ? Math.sign(S.x - from.x) * 0.35 : 0), -0.8, 0.8);
  }
  if (dist > 0) { const hit = st && from && from.y != null && OBSTACLE_KINDS.has(from.kind) && from.kind !== 'log', near = standing(S, from, dist), one = hit ? [from.x - S.x, from.y - S.y, rOf(from) + 1] : near.shift();
    const within = edges && ((d, l) => [0.25, 0.5, 0.75, 1].every(q => { const [a, b] = edges(S.y + l * q), x = S.x + d * l * q; return x >= a - 0.1 && x <= b + 0.1; }));
    if (one || within) [dist, dx] = around(...(one || [0, -99, 0]), dist, dx, near, within); }
  const t = dist > 0 && v > 0 ? (2 * dist) / v : 0;
  S.fall = { at: S.time, x: S.x, y: S.y, v, vx: S.vx, what, dist, dx, t, hard: v > 26, own: rise == null && dist > 0 && [dx, dist] };
  if (st) Object.assign(S.fall, { how: st.how, spin: st.spin || 0, gear: st.gear || [], hit: st.hit || null, up: TUNE.down * (st.up || 1), animal: st.animal || null, o: from && OBSTACLE_KINDS.has(from.kind) ? from : null });
  if (dist > 0) (S.grooves = S.grooves || []).push({ x0: S.x, y0: S.y, x1: across(S, S.x + dx * dist), y1: S.y + dist, how: st ? st.how : null, f: S.fall });
  S.down = (S.fall.up || TUNE.down) + t; S.vx = 0; S.speed = 0;
  S.rise = rise;
}
function wayDown(S, what) {
  const m = { v: Math.hypot(S.vx, S.speed), vn: S.speed, square: what === 'ridge' ? 0.2 : what === 'pole' ? 0.4 : what === 'land' ? 0.5 : 0.8, nx: 0, ny: -1, side: Math.sign(S.vx) || 1 };
  const f = fallFrom(S, m, 0.8, what, S.x, S.y, [], {});
  if (what === 'ridge') f.how = 'side';
  if (what === 'creek' || what === 'slush') { const k = ((Math.sin((S.seed || 1) * 12.9 + S.x * 7.1 + S.y * 0.37) * 43758.5) % 1 + 1) % 1; f.how = k < 0.5 ? 'face' : k < 0.78 ? 'sit' : 'side'; }
  if (what === 'pond') return null;
  f.hit.how = f.how;
  return f;
}
export function badLanding(S, ev) {
  const st = wayDown(S, 'land'); goDown(S, 'land', null, null, st);
  ev.push({ fall: { kind: 'land', x: S.x, y: S.y }, ...(st ? { hit: st.hit } : {}) });
}
function struck(S, v, ev) {
  if (v.fall) return v.fall;
  if (v.kind === 'bear') {
    const B = v.knock;
    return hitAnimal(S, 'bear', { x: B.x, y: B.y }, ev, { vx: B.vx || 0, vy: B.vy || 0, lunge: 0.75 });
  }
  const o = { x: v.knock.x, y: v.knock.y, kind: v.kind === 'tree' ? 'stashtree' : v.kind };
  if (v.kind === 'snowcat' || v.kind === 'hut') {
    const m = meet(S, o.x, o.y), sev = severity(S, m, STUFF[v.kind].hard, o.x, o.y);
    if (sev >= IMPACT.fall) return fallFrom(S, m, sev, v.kind, o.x, o.y, ev);
  }
  return hitThing(S, o, ev);
}

const SLANT = 0.75;
function slantOf(S, f) {
  if (!f.own || S.rise != null || f.own[0] !== f.dx || f.own[1] !== f.dist) return 0;
  const y = f.y + f.dist, x = across(S, f.x + f.dx * f.dist), to = clamp(laneX(S, y) - x, -SLANT * f.dist, SLANT * f.dist);
  const near = standing(S, null, f.dist), e = worldEdges(S);
  const clear = k => !(S.obs || []).some(o => Math.abs(o.y - y) < 9 && Math.hypot(o.x - x - to * k, o.y - y) < (o.r || 2) + 3) && Array.from({ length: 12 }, (_, i) => (i + 1) / 12).every(p => {
    const X = f.dx * f.dist * p + to * k * p * p, Y = f.dist * p; if (near.some(([px, py, r]) => Math.hypot(px - X, py - Y) < r - 0.05)) return false;
    if (!e) return true; const [a, b] = e(f.y + Y); return f.x + X >= a && f.x + X <= b; });
  return to * ([1, 0.75, 0.5, 0.25].find(clear) || 0);
}
export const slidX = (S, f, p) => across(S, f.x + f.dx * f.dist * p + (f.slant || 0) * p * p);

const CROSS = 34;
const PUSH = 0.66, SET = 0.16;
export function pushShare(f, e) {
  const up = f.up || TUNE.down, c = f.cross || 0, T = 0.3 * up + c, u = (e - f.t - 0.55 * up) / T;
  return !(f.far > 3) || u < 0 || u >= 1 ? null : (SET + u * (Math.max(1, Math.round(T / PUSH)) - SET)) % 1;
}
export function upShare(f, e) { const u = e - f.t, up = f.up || TUNE.down, c = f.cross || 0; return clamp((u <= 0.7 * up ? u : Math.max(0.7 * up, u - c)) / up, 0, 1); }

function acrossTo(S, x) {
  const e = worldEdges(S); if (e) { const [a, b] = e(S.y); x = clamp(x, a, b); }
  const side = Math.sign(x - S.x) || 1; let far = Math.abs(x - S.x);
  for (const [px, py, r] of standing(S, null, 0, far)) if (px * side > 0 && Math.abs(py) < r) far = Math.min(far, Math.max(0, px * side - Math.sqrt(r * r - py * py)));
  return S.x + side * far;
}

export function rising(S, dt, ev = []) {
  S.down = Math.max(0, S.down - dt);
  const f = S.fall, e = f ? S.time - f.at : Infinity;
  if (f && e < f.t) {
    const k = e / f.t, p = k * (2 - k);
    if (f.slant == null) f.slant = slantOf(S, f);
    S.y = f.y + f.dist * p;
    S.x = slidX(S, f, p);
    return ev;
  }
  if (S.rise == null && f) S.rise = acrossTo(S, S.herds && S.herds.length && herdPath(S, S.y) != null ? laneX(S, S.y) : clearX(S));
  if (S.rise != null) {
    if (f) {
      const up = f.up || TUNE.down;
      if (f.from == null) {
        f.from = S.x; f.far = f.climb == null ? Math.abs(S.rise - S.x) : 0; f.cross = f.climb == null ? Math.max(0, Math.abs(S.rise - S.x) / CROSS - 0.3 * up) : 0; S.down += f.cross;
        if (f.climb == null && Math.abs(S.rise - S.x) > 3) (S.grooves = S.grooves || []).push({ skis: true, x0: S.x, x1: S.rise, y0: S.y, y1: S.y, f });
      }
      const q = clamp((e - f.t - 0.55 * up) / ((f.climb == null ? 0.3 : 0.45) * up + f.cross), 0, 1);
      S.x = f.from + (S.rise - f.from) * q * q * (3 - 2 * q);
      if (f.climb == null) aside(S, f, q);
    } else S.x += (S.rise - S.x) * Math.min(1, dt * 6);
    if (f && f.climb != null) {
      const q = clamp((e - f.t) / (f.ct || f.up || TUNE.down), 0, 1);
      S.y = f.y + (f.climb - f.y) * q * q * (3 - 2 * q);
    }
    if (!S.down) { S.risen = true; S.x = S.rise; S.tx = S.x; S.vx = 0; S.rise = null; S.hold = S.time + GRACE; S.pwant = null; S.lat = 0; S.calm = S.time + GRACE + SLUSH_CALM; ev.push({ up: true }); }
  }
  return ev;
}

const SIGN = { half: 5.2, tips: 2.4 };
export function forkSigns(q) {
  const ways = [{ x: q.x, w: q.w, k: 'narrow' }, { ...q.alt, k: 'wide' }, q.alt2 && { ...q.alt2, k: 'mid' }].filter(Boolean).sort((a, b) => a.x - b.x);
  const out = [];
  for (let i = 0; i + 1 < ways.length; i++) out.push({ x: (ways[i].x + ways[i].w / 2 + ways[i + 1].x - ways[i + 1].w / 2) / 2, y: q.y - 23, left: ways[i].k, right: ways[i + 1].k });
  return out;
}
export function step(S, dt) {
  const ev = stepOn(S, dt);
  if (S.world) {
    const up = S.air > 0; worldStep(S, dt, ev, goDown); if (S.world.pit && !S.world.pit.in) pitFall(S, ev);
    if (up && !(S.air > 0) && !(S.down > 0) && S.tr) { const tk = trickLand(S); if (tk) ev.push({ tricked: tk }); }
  }
  if (S.mode === 'open') foxClear(S, dt);
  return ev;
}
function pitFall(S, ev) {
  const P = S.world.pit, st = { ...wayDown(S, 'creek'), how: 'sit', gear: [] }; P.in = true;
  goDown(S, 'pit', null, 50, st); Object.assign(S.fall, { t: P.down, up: P.up, hard: false }); S.down = P.down + P.up;
  const e = { fall: { kind: 'pit', x: S.x, y: S.y }, pit: true, hit: st.hit }; ev.push(e); felled(S, [e], 0);
}
function felled(S, ev, dt) {
  tally(S, ev, dt);
  if (S.firstSlip == null) S.firstSlip = S.made;
  return ev;
}
function stepOn(S, dt) {
  const ev = [];
  if (S.ended) return ev;
  S.started = true;
  S.time += dt;
  if (S.mode === 'open' && !S.planner) {
    const w = wildStep(S, dt, ev, { step, follow, steer });
    if (w && w.knock) {
      const st = struck(S, { kind: 'bear', knock: w.knock }, ev);
      if (!st || st.fall) { goDown(S, 'bear', w.knock, null, st); ev.push({ fall: { kind: 'bear', x: w.knock.x, y: w.knock.y }, ...(st ? { hit: st.hit } : {}) }); return felled(S, ev, dt); }
    }
    const v = visitStep(S, dt, ev, { step, follow, steer });
    if (v && v.knock) {
      const st = struck(S, v, ev);
      if (!st || st.fall) { goDown(S, v.kind, v.knock, null, st); ev.push({ fall: { kind: v.kind, x: v.knock.x, y: v.knock.y }, ...(st ? { hit: st.hit } : {}) }); return felled(S, ev, dt); }
    }
  } else if (S.lifeTop) S.lifeTop = 1;
  if (S.herds && S.herds.length) {
    const k = herdMove(S, dt, ev);
    if (k && !(S.down > 0)) { goDown(S, 'elk', k.from, null, k.fall); ev.push({ fall: k.from, hit: k.fall.hit }); return felled(S, ev, dt); }
  }
  if (S.down > 0) return rising(S, dt, ev);
  const g = grade(S, (S.from || 0) + passed(S));
  const flying = S.air > 0;
  const y0 = S.y;
  if (S.pipes && S.pipes.length) pipeRound(S);
  if (flying) {
    const piped = !!(S.flight && S.flight.pipe);
    if (!piped) S.tx = across(S, S.tx + S.vx * dt);
    S.air = Math.max(0, S.air - dt);
    if (piped) { if (S.air) pipeFly(S); else pipeLand(S, S.flight.pipe); }
    if (S.air) trickStep(S);
    if (!S.air) {
      const z = S.flight && S.flight.zone;
      const inZone = !!z && inZoneAt(z, S.x, S.y + S.speed * dt);
      if (inZone) S.bonus = Math.round(((S.bonus || 0) + BONUS) * 100) / 100;
      const crash = levelCrash(S) && !!S.world && (z ? zoneBy(z, S.x, S.y + S.speed * dt) > NEAR : !!S.flight && S.flight.over > S.y + SHORT);
      let hard = crash ? levelLand(S) : 0;
      if (z && !inZone && !crash && JUMPS.knuckle) {
        hard = Math.max(S.y < z.y ? JUMPS.knuckle : JUMPS.knuckle / 2, levelLand(S));
        S.speed *= 1 - hard;
      }
      S.flew = (S.flight && S.flight.air) || 0.5;
      S.flight = null;
      S.landAt = S.time;
      if (z) {
        z.got = inZone;
        (S.landings || (S.landings = [])).push({ x: r1(S.x), y: r1(S.y), at: S.time, how: landHow(z, S, inZone), z });
      }
      const tk = crash ? null : trickLand(S);
      ev.push({ land: true, zone: inZone, hard: hard || (S.world && S.world.leap === 'wing' || tk && tk.sketchy ? 0.01 : 0), ...(crash ? { crash } : {}), ...(z ? { how: landHow(z, S, inZone) } : {}) });
      if (crash) { trickLost(S); badLanding(S, ev); return felled(S, ev, dt); }
      if (tk) ev.push({ tricked: tk });
    }
  } else if (S.rail) {
    railStep(S, dt, g.speed, ev);
  } else {
    if (S.hold && S.time < S.hold) S.tx = across(S, laneX(S, S.y + 3));
    else S.hold = false;
    if (S.lead) { if (S.time < S.lead && !(S.down > 0)) S.tx = across(S, follow(S)); else S.lead = 0; }
    const on = under(S);
    const want = clamp((S.tx - S.x) * TUNE.follow, -TUNE.maxv, TUNE.maxv);
    const d = on === 'moguls' ? dip(S) : 1;
    S.bump = on === 'moguls' ? 1 - d : 0;
    const onTop = CRESTS.light && (S.crests || []).find(c => S.y > c.y - 1.5 && S.y < c.y + 4);
    const light = onTop ? 1 - CRESTS.light * Math.min(1, S.speed / g.speed) : 1;
    const held = (S.wob ? wobStep(S, dt) : 1) * (S.world && S.world.grip != null ? S.world.grip : 1);
    const carve = held * light * TUNE.carve * (on === 'camber' ? CAMBER.grip : on === 'ice' ? TUNE.iceCarve * ICE.grip : on === 'powder' ? FLOAT.grip : on === 'moguls' ? MOGULS.turn + (1 - MOGULS.turn) * d : on === 'berm' ? 1.3 : on === 'chop' ? BANKS_MORE.chopGrip : 1) * dt;
    const vx0 = S.vx;
    const glide = SKIM.grip < 1 && S.ponds && S.ponds.length && onPond(S);
    const inPipe = !!(S.pipes && S.pipes.length) && pipeTurn(S, dt, TUNE.follow, carve);
    if (!inPipe) S.vx += clamp(want - S.vx, -carve * (glide ? SKIM.grip : 1), carve * (glide ? SKIM.grip : 1));
    if (on !== 'ice' && on !== 'powder' && !glide && !inPipe) skidStep(S, Math.abs(want - vx0), carve / dt, dt, ev);
    else if (S.pivot) S.pivot = 0;
    if (glide) { const m = S.vx * (1 - SKIM.grip) * dt; S.tx = across(S, S.tx + m); S.carry = (S.carry || 0) + m; }
    if (on === 'ice' && driftOf(S)) S.slip = (S.slip || 0) - (S.vx - vx0) * driftOf(S);
    S.need = on === 'ice' ? Math.abs(want - S.vx) : 0;
    if (on === 'ice' && ICE.skid && S.need > ICE.skid && !(S.skidAt > S.time - 0.45) && Math.abs(S.vx) > 6) {
      S.skidAt = S.time;
      S.slip = (S.slip || 0) + Math.sign(S.vx) * ICE.slide;
      S.speed *= 1 - ICE.loss;
      S.stumble = { at: S.time, side: Math.sign(S.vx) || 1 };
      S.flow = 0;
      ev.push({ skid: true, wobble: true });
    }
    if (S.slip) {
      S.slip *= Math.exp(-dt / (on === 'ice' ? ICE.hold : 0.08));
      if (on === 'ice' && ICE.scrape) S.speed *= 1 - Math.min(0.5, Math.abs(S.slip) * ICE.scrape * dt);
      const sc = S.scrapes || (S.scrapes = []), lq = sc[sc.length - 1];
      if (Math.abs(S.slip) > 1.5 && on === 'ice' && !(lq && Math.hypot(lq.x - S.x, lq.y - S.y) < 0.8)) sc.push({ x: r1(S.x), y: r1(S.y), s: Math.sign(S.slip), k: Math.min(1, Math.abs(S.slip) / 12) });
      if (Math.abs(S.slip) < 0.05) S.slip = 0;
    }
    S.edgeA = (S.edgeA || 0) + (Math.abs(S.vx - vx0) / dt - (S.edgeA || 0)) * Math.min(1, dt / 0.1);
    if (S.level) { S.turnV = (S.turnV || 0) + ((S.vx - vx0) / dt - (S.turnV || 0)) * Math.min(1, dt / 0.05); S.turnA = (S.turnA || 0) + (Math.abs(S.turnV) - (S.turnA || 0)) * Math.min(1, dt / 0.1); }
    S.edgeW = glide ? (S.edgeW || 0) + (Math.abs(S.vx - vx0) / dt - (S.edgeW || 0)) * Math.min(1, dt / 0.1) : 0;
    const jerk = S.pwant == null ? 0 : Math.abs(want - S.pwant) / dt * 0.1;
    S.pwant = want;
    S.lat = (S.lat || 0) + (jerk - (S.lat || 0)) * Math.min(1, dt / 0.1);
    if (onSlush(S) && S.lat > SLUSH.grab && !(S.grabAt > S.time - 0.35) && !(S.calm > S.time)) {
      const again = S.grabAt > S.time - SLUSH.again;
      S.grabAt = S.time;
      if (S.lat > SLUSH.grab * SLUSH.fall || again) { const st = wayDown(S, 'slush'); goDown(S, 'slush', null, S.x, st); ev.push({ fall: true, slush: true, ...(st ? { hit: st.hit } : {}) }); return felled(S, ev, dt); }
      S.speed *= 1 - SLUSH.loss;
      S.stumble = { at: S.time, side: Math.sign(S.vx) || 1 };
      S.flow = 0;
      ev.push({ grab: true, wobble: true });
    }
    const inSl = onSlush(S);
    if (inSl) {
      S.smooth = S.lat < SLUSH.grab * 0.5 && !(S.grabAt > S.time - 0.35) ? (S.smooth || 0) + dt : 0;
      if (S.smooth >= SLUSH_FLOW && (S.flow || 0) < 5) { S.flow = 5; ev.push({ flow: true }); }
      else if (!S.smooth) S.flow = 0;
    } else if (S.inSl) { S.flow = 0; S.smooth = 0; }
    S.inSl = inSl;
    if (on === 'moguls' && (MOGULS.push || MOGULS.jolt || MOGULS.wobble)) {
      const e = 0.3, b = buildAt(S, S.x, S.y);
      const hx = b * (bumpAt(S.x + e, S.y) - bumpAt(S.x - e, S.y)) / (2 * e), hy = b * (bumpAt(S.x, S.y + e) - bumpAt(S.x, S.y - e)) / (2 * e);
      S.vx -= MOGULS.push * hx * Math.min(1.5, S.speed / 50) * dt;
      if (hy > 0) S.speed -= MOGULS.jolt * hy * S.speed * dt;
      const steep = 0.55 * Math.PI / (2 * 0.62 * MOGULS.size);
      if (MOGULS.wobble && hy > steep && Math.abs(hx) < 0.6 * hy && S.speed > 0.85 * g.speed && !(S.wobbleAt > S.time - 0.8)) {
        S.wobbleAt = S.time;
        S.speed *= 1 - MOGULS.wobble;
        S.stumble = { at: S.time, side: Math.sign(S.vx) || 1 };
        S.flow = 0;
        ev.push({ wobble: true, mogul: true, vx: S.vx });
      }
    }
    if (S.pipes) pipeStep(S, dt, ev);
    let banked = 0;
    if (on === 'berm' && (BERM.bank || BERM.sling)) {
      const p = S.patches.find(q => q.kind === 'berm' && inPatch(q, S.x, S.y));
      if (p) banked = bankAt(p, S.x, S.y);
      if (p && !p.long && BANKS.lip && banked >= BANKS.lip && !(S.lipAt > S.time - 0.8) && S.vx * p.side > 0) {
        S.lipAt = S.time; S.speed *= 0.7; S.sling = 0; S.vx *= 0.3;
        S.stumble = { at: S.time, side: p.side }; S.flow = 0;
        ev.push({ lip: true, wobble: true });
      }
      if (banked < BANKS.band) banked = 0;
      if (p) S.vx -= p.side * BERM.bank * banked * dt;
      if (p && p.long && banked > 0.8) S.vx -= p.side * RIDE.hold * (banked - 0.8) * dt;
    }
    if (BERM.sling) S.sling = Math.max(banked * BERM.sling, (S.sling || 0) * Math.exp(-dt / BANKS_MORE.carry));
    if (S.sling && S.sling < (BANKS_MORE.fade || 0)) S.sling = 0;
    if (on === 'moguls' && MOGULS.flow) {
      const B = MOGULS.size, row = Math.floor((S.y - B / 2) / B);
      S.mpeak = Math.max(S.mpeak || 0, 1 - d);
      if (S.mrow != null && row !== S.mrow) {
        if (S.mpeak < 0.6) { S.flow = (S.flow || 0) + 1; if (S.flow === 5) ev.push({ flow: true }); }
        else S.flow = 0;
        S.mpeak = 0;
      }
      S.mrow = row;
    } else if (S.mrow != null) { S.mrow = null; S.flow = 0; }
    const flow = on === 'moguls' && MOGULS.flow ? 1 + MOGULS.flow * Math.min(1, (S.flow || 0) / 5) : 1;
    const steep = onWall(S) ? WALL.steep : 1, scrub = steep > 1 ? WALL.scrub : scrubOf(S, TUNE.scrub) * (on === 'powder' || inPipe ? 0.3 : 1 - 0.7 * (S.run || 0));
    const top = (S.powders ? floatStep(S, dt, ev) : 1) * (S.herds ? herdStep(S, dt, ev) : 1) * pipePump(S) * (onSlush(S) ? SLUSH.drag : 1) * steep * g.speed * (on === 'ice' ? TUNE.iceFast : on === 'berm' && !(BANKS.band && !banked) ? TUNE.bermFast : 1 - scrub * Math.abs(S.vx) / TUNE.maxv) * (on === 'moguls' ? 0.92 * flow : on === 'chop' ? BANKS_MORE.chop : 1) * (1 + (S.sling || 0)) * (S.lifeTop || 1) * (S.world ? S.world.top || 1 : 1) * (S.quick ? quickTop(S) : 1) * (steep > 1 ? 1 : pitchTop(S, g.t, onSlush(S)));
    if (onFlat(S)) {
      const K = S.sk || (S.sk = { x: S.tx, t: S.time, px: S.tx, dir: 0, last: -9 });
      const mv = S.tx - K.px; K.px = S.tx;
      if (Math.abs(mv) < 1e-6 || (mv > 0) !== (S.tx > K.x) || S.time - K.t > 0.22) { K.x = S.tx - mv; K.t = S.time - dt; }
      const d = S.tx - K.x, dir = Math.sign(d);
      if (Math.abs(d) >= FLATS.flick && dir !== K.dir && S.time - K.last >= 0.3) {
        K.dir = dir; K.last = S.time; K.x = S.tx; K.t = S.time;
        if (S.speed < FLATS.cap * g.speed) { S.speed = Math.min(FLATS.cap * g.speed, S.speed + FLATS.kick); ev.push({ skate: dir }); }
        (S.skates || (S.skates = [])).push({ x: r1(S.x), y: r1(S.y), dir, t: S.time });
      }
    } else if (S.sk) S.sk = null;
    if (onFlat(S)) {
      const ftop = FLATS.slow * g.speed * (1 - FLATS.scrub * Math.abs(S.vx) / TUNE.maxv);
      if (S.speed > ftop) S.speed = Math.max(ftop, S.speed - (FLATS.bleed + (FLATS.drag || 0) * S.speed) * (1 + 2 * Math.abs(S.vx) / TUNE.maxv) * dt);
      else S.speed = Math.min(ftop, S.speed + TUNE.push * 0.3 * dt);
    } else if (onPond(S)) {
      const k = g.speed / POND_REF;
      S.speed -= (POND.drag * k + POND.edge * (glide ? (S.edgeW || 0) : S.edgeA)) * dt;
    } else if (!(S.world && S.world.drive)) S.speed += clamp(top - S.speed, -TUNE.brake * dt, TUNE.push * levelPush(S, top) * steep * (onSlush(S) ? SLUSH.push : 1) * dt);
  }
  if (!flying && S.down === 0 && S.ponds && S.ponds.length) {
    const w = pondAt(S);
    if (w && !S.inPond) { S.inPond = w; ev.push({ skim: w, speed: S.speed }); }
    if (!w && S.inPond) { if (!S.inPond.sunk) { ev.push({ skimmed: S.inPond }); if (S.pondHelp) S.pondHelp--; } S.inPond = null; }
    if (w) S.sinkAt = POND.sink * g.speed / POND_REF;
    if (w && S.speed < S.sinkAt) {
      w.sunk = true; S.inPond = null;
      goDown(S, 'pond', null, null);
      S.fall.climb = w.y1 + 1.5; S.fall.ct = TUNE.down + POND.wade; S.down = S.fall.ct;
      ev.push({ fall: w, sink: true, first: !S.sunk });
      S.sunk = (S.sunk || 0) + 1;
      if (POND.help) S.pondHelp = POND.help;
      return felled(S, ev, dt);
    }
  }
  if (!flying && S.patches) {
    const p = S.patches.find(q => q.kind === 'camber' && inPatch(q, S.x, S.y));
    if (p) S.x += p.side * CAMBER.slip * Math.min(1.2, S.speed / g.speed) * dt;
  }
  S.wind = S.down > 0 ? 0 : gustAt(S);
  if (S.wind) S.x += S.wind * dt;
  if (!S.rail && !(S.flight && S.flight.pipe)) S.x += (S.vx + (S.slip || 0)) * (S.pipes && S.pipes.length ? pipeLean(S) : 1) * dt;
  { const x = across(S, S.x); if (x !== S.x) { S.x = x; S.vx = 0; S.slip = 0; } }
  if (!S.rail) S.y += S.speed * dt;
  if (S.rails && !flying && S.down === 0 && !S.rail) railCatch(S, y0, ev);
  if (S.roofs && S.roofs.length && S.down === 0) roofStep(S, y0, dt, g.speed, ev);

  const cg = S.gates[S.next];
  if (cg && cg.kind === 'closed' && cg.top == null && S.y >= cg.y - cg.h / 2) { cg.top = Math.sign(S.x - cg.x) || 1; cg.topNear = !flying && Math.abs(S.x - cg.x) < TUNE.pole; }
  while (S.next < S.gates.length && (S.gates[S.next].kind === 'closed' ? S.gates[S.next].y + S.gates[S.next].h / 2 : S.gates[S.next].y) <= S.y) {
    const gate = S.gates[S.next++], over = !!S.world && worldRiding(S), says = S.world ? worldJudge(S, gate) : null;
    if (says === 'none') { gate.state = 1; gate.at = -9; continue; }
    const made = over || (says != null ? says : gate.kind === 'closed' ? gate.top != null && (Math.sign(S.x - gate.x) || 1) !== gate.top
      : gate.kind === 'single' ? (S.x - gate.pole) * gate.pass >= 1
      : Math.abs(S.x - gate.x) <= gate.w / 2 || (!!gate.alt && Math.abs(S.x - gate.alt.x) <= gate.alt.w / 2) || (!!gate.alt2 && Math.abs(S.x - gate.alt2.x) <= gate.alt2.w / 2));
    gate.state = made ? 1 : 2;
    gate.at = S.time;
    if (made) { S.made++; S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak); } else { S.missed++; S.streak = 0; S.flow = 0; gate.off = S.x < (gate.kind === 'single' ? gate.pole : gate.x) ? -1 : 1; }
    ev.push({ gate, made, streak: S.streak, last: timed(S) && gate.n === S.gates.length, ...(over ? { flown: true } : {}) });
    const mode = S.flagHit || FLAG_HIT.mode, hit = mode === 'none' || flying || gate.pipe ? null : polesAt(gate, S.x)[0] || (gate.topNear ? { x: gate.x, i: 0 } : null);
    if (hit) {
      S.touched = (S.touched || 0) + 1;
      const v = Math.hypot(S.vx, S.speed) || 1, k = clamp(1 - Math.abs(S.x - hit.x) / TUNE.pole, 0, 1);
      gate.hit = { i: hit.i, x: hit.x, at: S.time, ux: S.vx / v, uy: S.speed / v, a: clamp((0.45 + 0.9 * k) * Math.min(1, v / 24), 0.3, 1.35), dir: Math.sign(S.vx) || 1, mode };
      if (mode === 'fall') { const st = wayDown(S, 'pole'); goDown(S, 'pole', hit, S.x, st); ev.push({ fall: gate, pole: true, ...(st ? { hit: st.hit } : {}) }); }
      else {
        const most = S.hitCost != null ? S.hitCost : mode === 'flex' ? TUNE.hitCost : FLAG_HIT.cost[mode];
        S.speed *= 1 - most * (0.3 + 0.7 * k);
        S.vx += Math.sign(S.x - hit.x || 1) * (1 - k) * TUNE.nudge * v;
        ev.push({ pole: gate, mode, square: k });
      }
    } else if (!flying) {
      const near = polesAt(gate, S.x, TUNE.flap).find(p => (S.x - p.x) * (gate.kind === 'single' ? gate.pass : p.i % 2 ? -1 : 1) > 0);
      if (near) gate.flap = { i: near.i, at: S.time };
    }
  }
  if (!flying) for (const q of S.gates.slice(S.next, S.next + 2)) if (q.alt && !q.alt.plain) forkSigns(q).forEach((sg, i) => {
    const y = sg.y - SIGN.tips, k = 1 - Math.abs(S.x - sg.x) / SIGN.half; if (y0 >= y || S.y < y || k <= 0) return;
    const v = Math.hypot(S.vx, S.speed) || 1;
    (q.signs = q.signs || [])[i] = { x: sg.x, at: S.time, ux: S.vx / v, uy: S.speed / v, a: clamp((0.45 + 0.9 * k) * Math.min(1, v / 24), 0.3, 1.35) };
    ev.push({ sign: q.signs[i], square: k });
  });
  if (!flying && CRESTS.hop && S.crests) {
    for (const c of S.crests) {
      if (c.hopped || c.y <= y0 || c.y > S.y) continue;
      c.hopped = true;
      const from = CRESTS.from, k = (S.speed / g.speed - from) / (1 - from);
      if (k <= 0) continue;
      S.air = CRESTS.hop * Math.min(1.3, k);
      S.flight = { air: S.air, zone: null };
      ev.push({ jump: c, crest: true });
    }
  }
  if (!flying && S.cornices) {
    for (const c of S.cornices) {
      const cy = corniceY(c, S.x);
      if (c.used || cy <= y0 || cy > S.y) continue;
      c.used = true;
      S.air = c.air * clamp(S.speed / g.speed, 0.4, 1.3);
      S.flight = { air: S.air, zone: null };
      S.jumps = (S.jumps || 0) + 1;
      ev.push({ jump: c, cornice: true });
    }
  }
  if (S.risen && S.speed >= RISE_JUMP.back * g.speed) S.risen = false;
  if (!flying && !S.rail && S.ramps) {
    for (const r of S.ramps) {
      if (r.used || r.y <= y0 || r.y > S.y || Math.abs(S.x - r.x) > r.half) continue;
      r.used = true;
      if (S.risen) { S.speed = Math.max(S.speed, g.speed); S.risen = false; }
      S.air = (r.air || AIR) * clamp(S.speed / g.speed, 0.4, 1.3);
      if (r.roof) S.air = Math.max(S.air, r.air * 0.8);
      S.flight = { air: S.air, zone: r.zone || null, ...(r.roll && !r.leap ? {} : { jump: true }), ...(r.roof ? { roof: { h: roofTall(S.roofs[r.roof - 1]) } } : {}) };
      S.jumps = (S.jumps || 0) + 1;
      ev.push({ jump: r });
    }
  }
  if (!(S.air > 0) && S.ridges && S.down === 0) {
    for (const r of S.ridges) {
      if (S.y < ridgeTop(r, S.x) + 2 || S.y > ridgeBot(r, S.x) - 2) continue;
      const { x: cx, left, right } = ridgeAt(r, S.y), half = S.x < cx ? left : right;
      if (r.edge && Math.abs(S.x - cx) > half - r.edge && Math.abs(S.x - cx) <= half) {
        S.speed *= 1 - 0.35 * dt;
        if (!(S.edgeAt > S.time - 0.5)) ev.push({ edge: r, side: Math.sign(S.x - cx) || 1 });
        S.edgeAt = S.time;
      }
      if (Math.abs(S.x - cx) > half) {
        S.x = clamp(S.x, cx - left - 1.5, cx + right + 1.5);
        const st = wayDown(S, 'ridge');
        goDown(S, 'ridge', null, cx, st);
        ev.push({ fall: r, ridge: true, ...(st ? { hit: st.hit } : {}) });
      }
      break;
    }
  }
  if (S.creeks && S.down === 0) {
    for (const c of S.creeks) {
      if (c.used) continue;
      const cy = creekY(c, S.x);
      if (!(y0 < cy && S.y >= cy)) continue;
      c.used = true;
      if (S.air > 0) break;
      const b = bridgeAt(c, S.x);
      if (b) { if (!b.line) S.speed *= 1 - BRIDGE.soft; ev.push({ bridge: c, narrow: !!b.line }); break; }
      S.y = cy;
      const st = wayDown(S, 'creek');
      goDown(S, 'creek', null, null, st);
      S.fall.climb = cy + c.h + 1.2;
      ev.push({ fall: c, creek: true, ...(st ? { hit: st.hit } : {}) });
      break;
    }
  }
  if (!(S.air > 0) && !S.rail && S.down === 0 && !(S.world && worldAboard(S))) {
    const sorted = sortedObs(S.obs);
    for (let i = nearFrom(S.obs, S.y - 6); i < S.obs.length; i++) {
      const o = S.obs[i];
      if (sorted && o.y > S.y + 6) break;
      if (o.by) roundIt(S, o, dt);
      if (o.hit || Math.abs(o.y - S.y) > Math.max(6, (o.r || 0) + 1)) continue;
      const struck = o.kind === 'log'
        ? (o.tan ? logHit(o, S) : Math.abs(o.y - S.y) < 1 + SKIER && Math.abs(o.x - S.x) < o.half + SKIER / 2)
        : Math.hypot(o.x - S.x, o.y - S.y) < rOf(o) + SKIER;
      if (struck) {
        o.hit = true;
        if (o.ghost) { ghostBurst(S, o, ev); break; }
        const st = hitThing(S, o, ev, rOf(o));
        if (st && st.fall) { goDown(S, o.kind || 'tree', o, FALL.slide > 0 ? null : clearX(S), st); ev.push({ fall: o, hit: st.hit }); }
        if (!o.bend && !o.trip && OBSTACLE_KINDS.has(o.kind) && o.kind !== 'log') o.by = 1;
        break;
      }
    }
  }
  tally(S, ev, dt);
  for (const e of ev) {
    if ((e.fall || (e.gate && !e.made)) && S.firstSlip == null) S.firstSlip = S.made;
    if (e.pole && S.firstTouch == null) S.firstTouch = S.made;
  }
  if (S.collect) collectGuard(S, ev);
  if (timed(S)) {
    if (S.y >= S.finish) {
      S.ended = true; ev.push({ finish: true });
      if (S.air > 0 && S.tr) { const tk = trickLand(S); if (tk && tk.word) ev.push({ tricked: tk }); }
    }
  } else {
    if (!S.free && !S.planner && chancesLeft(S) === 0) { S.ended = true; ev.push({ out: true }); }
    if (S.light === 'cycle') Object.assign(S, lightOf2(S));
    if (S.look) lookFeed(S); else if (!S.planner) while (S.gen.y < S.y + 320) addGate(S);
    forget(S);
  }
  if (S.sunup || S.sundown) Object.assign(S, sunupAt(S));
  quickStep(S, ev);
  collectStep(S, ev, dt);
  return ev;
}
export function forget(S) {
  while (S.gates.length && S.gates[0].y < S.y - 90 && S.next > 0) { S.gates.shift(); S.next--; }
  while (S.obs.length && S.obs[0].y < S.y - 90) S.obs.shift();
  for (const k of ['ramps', 'crests', 'cornices']) while (S[k] && S[k].length && S[k][0].y < S.y - 90) S[k].shift();
  if (S.patches && S.patches.length && S.patches[0].y < S.y - 90) S.patches = S.patches.filter(q => q.y + (q.ry ? blobReach(q).y : 0) >= S.y - 90);
  while (S.chutes && S.chutes.length && S.chutes[0].y1 < S.y - 90) S.chutes.shift();
  while (S.ridges && S.ridges.length && S.ridges[0].y1 < S.y - 90) S.ridges.shift();
  while (S.powders && S.powders.length && S.powders[0].y1 < S.y - 90) S.powders.shift();
  while (S.walls && S.walls.length && S.walls[0].y1 < S.y - 90) S.walls.shift();
  while (S.flats && S.flats.length && S.flats[0].y1 < S.y - 90) S.flats.shift();
  while (S.slush && S.slush.length && S.slush[0].y1 < S.y - 90) S.slush.shift();
  while (S.ponds && S.ponds.length && S.ponds[0].y1 < S.y - 90) S.ponds.shift();
  while (S.gusts && S.gusts.length && S.gusts[0].y1 < S.y - 90) S.gusts.shift();
  while (S.skates && S.skates.length && S.skates[0].y < S.y - 90) S.skates.shift();
  while (S.creeks && S.creeks.length && S.creeks[0].y < S.y - 90) S.creeks.shift();
  for (const k of ['lakes', 'lifts']) while (S[k] && S[k].length && S[k][0].y1 < S.y - 90) S[k].shift();
}

const TROUGHS = new WeakMap();
function troughWay(S, i) {
  const g = S.gates[i], prev = S.gates[i - 1] || { x: WIDE / 2, y: 0 };
  const B = MOGULS.size, key = B + ':' + (g ? g.n + ':' + g.y + ':' + prev.y : i);
  let memo = TROUGHS.get(S); if (!memo) TROUGHS.set(S, memo = {});
  if (key in memo) return memo[key];
  let way = null;
  if (g && S.patches && Math.abs(g.x - prev.x) / ((g.y - prev.y) || 1) >= 0.3) {
    const at = y => prev.x + (g.x - prev.x) * (y - prev.y) / ((g.y - prev.y) || 1);
    const gapNear = (k, x) => { const o = WIDE / 2 + (((k % 2) + 2) % 2 ? B / 2 : 0) + B / 2; return o + Math.round((x - o) / B) * B; };
    const inside = (x, y) => S.patches.some(q => q.kind === 'moguls' && inPatch({ ...q, rx: q.rx - 2, ry: q.ry - 2 }, x, y));
    const k0 = Math.ceil((prev.y + B * 0.75 - B / 2) / B), k1 = Math.floor((g.y - B * 0.75 - B / 2) / B);
    const rows = [], s0 = Math.sign(g.x - prev.x);
    let x = null;
    for (let k = k0; k <= k1; k++) {
      const y = k * B + B / 2;
      if (!inside(at(y), y)) { if (x != null) break; continue; }
      if (x == null) x = gapNear(k, at(y));
      else x += (x - at(y)) * s0 > B * 0.3 ? -s0 * B / 2 : s0 * B / 2;
      rows.push({ y, x });
    }
    if (rows.length > 1) way = rows;
  }
  return (memo[key] = way);
}
function troughX(S, x, y) {
  const way = troughWay(S, S.next), B = MOGULS.size;
  if (!way) return x;
  const first = way[0], last = way[way.length - 1];
  if (y <= first.y - B || y >= last.y + B) return x;
  if (y <= first.y) return x + (first.x - x) * (y - (first.y - B)) / B;
  if (y >= last.y) return last.x + (x - last.x) * (y - last.y) / B;
  const j = way.findIndex(w => w.y > y), a = way[j - 1], b = way[j];
  return a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y);
}
export function line(S, count = 4) {
  const pts = [{ x: S.x, y: S.y }];
  for (let i = S.next; i < Math.min(S.gates.length, S.next + count); i++) {
    const g = S.gates[i], before = pts[pts.length - 1], after = S.gates[i + 1] || g;
    const room = Math.max(0, g.w / 2 - 3.5);
    pts.push({ x: g.x + clamp((before.x + after.x) / 2 - g.x, -room, room), y: g.y });
  }
  if (S.finish != null && S.next + count >= S.gates.length) pts.push({ x: pts[pts.length - 1].x, y: S.finish });
  const out = [pts[0]], B = MOGULS.size;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    for (let y = Math.ceil(a.y / (B / 2)) * (B / 2); y < b.y - B * 0.75; y += B / 2) {
      if (y - a.y < B * 0.75) continue;
      const x = a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y), tx = troughX({ ...S, next: S.next + i - 1 }, x, y);
      if (tx !== x) out.push({ x: tx, y });
    }
    out.push(b);
  }
  return out;
}

export const HINT = { reach: 4 };
export const setHint = o => Object.assign(HINT, o);
export function skied(S, count = HINT.reach) {
  const T = structuredClone(S), goal = T.next + count, pts = [{ x: T.x, y: T.y, t: T.time }]; T.guess = true;
  for (let i = 0; i < 60 * 15 && !T.ended && T.next < goal; i++) {
    steer(T, follow(T)); step(T, 1 / 60);
    if (S.world && ((worldFlown(S, T.y) && !worldFlown(S, S.y)) || worldLed(S, T.y))) return pts;
    if (i % 3 === 2) pts.push({ x: T.x, y: T.y, t: T.time });
  }
  if (T.next >= goal || T.ended) for (let i = 0; i < 12 && !T.ended; i++) { steer(T, follow(T)); step(T, 1 / 60); if (i % 3 === 2) pts.push({ x: T.x, y: T.y, t: T.time }); }
  return S.world ? worldLine(S, pts) : pts;
}

export const HINT_SKATE = { share: 0.7, add: 0.3 };
export const setHintSkate = o => Object.assign(HINT_SKATE, o);
const skateFlick = () => FLATS.flick * HINT_SKATE.share + HINT_SKATE.add;
export const HUMAN = { sigmas: [0.3, 0.25, 0.2, 0.16, 0.12, 0.08, 0.05, 0.03, 0.02], tail: 1.2, max: 20 };
export function humanRun(S0, y1) {
  const DT = 1 / 60, A = structuredClone(S0), xs = [], push = [], flick = [], aims = [];
  let n = 0;
  const flickOf = X => (onFlat(X) && onFlat(X, X.y + X.speed * 0.16) && X.down === 0 ? (Math.floor(X.time / 0.32) % 2 ? 1 : -1) * skateFlick() : 0);
  for (let i = 0; i < HUMAN.max * 60 && !A.ended; i++) {
    const w = follow(A), f = flickOf(A), x0 = A.x;
    steer(A, w); step(A, DT);
    aims.push(A.tx); xs.push(A.x); push.push((A.x - x0) / DT - A.vx); flick.push(f);
    if (!n && A.y >= y1) n = i + 1;
    if (n && i >= n + HUMAN.tail * 60) break;
  }
  if (!n) n = xs.length;
  const smooth = sig => {
    const r = Math.ceil((sig * 3) / DT), k = [];
    let sum = 0;
    for (let j = -r; j <= r; j++) { const v = Math.exp(-0.5 * ((j * DT) / sig) ** 2); k.push(v); sum += v; }
    return xs.map((_, i) => { let v = 0; for (let j = -r; j <= r; j++) v += xs[clamp(i + j, 0, xs.length - 1)] * k[j + r]; return v / sum; });
  };
  const bad = (X, clips) => [X.missed - S0.missed, X.falls - S0.falls, (X.touched || 0) - (S0.touched || 0), clips];
  const clipped = ev => (ev || []).some(e => e.stumble || e.scrape);
  const ref = (() => { const X = structuredClone(S0); let c = 0; for (let i = 0; i < n && !X.ended; i++) { steer(X, aims[i]); if (clipped(step(X, DT))) c++; } return bad(X, c); })();
  for (const sig of HUMAN.sigmas) {
    const xd = smooth(sig), B = structuredClone(S0), thumb = [];
    let clips = 0;
    for (let i = 0; i < n && !B.ended; i++) {
      const vd = ((xd[i + 1] ?? xd[i]) - (i ? xd[i - 1] : S0.x)) / (2 * DT);
      const tx = xd[i] + (vd - push[i]) / TUNE.follow + flick[i];
      steer(B, tx); thumb.push(B.tx); if (clipped(step(B, DT))) clips++;
    }
    const b = bad(B, clips);
    if (b[0] <= 0 && b[1] <= 0 && b[2] <= ref[2] && b[3] <= ref[3]) return { thumb, n: thumb.length, sigma: sig };
  }
  return { thumb: aims.slice(0, n), n, sigma: 0 };
}

export function follow(S) {
  const wp = S.world ? worldPath(S) : null;
  if (wp != null) return across(S, wp);
  const g = S.gates[S.next];
  if (!g) return S.x;
  const p0 = S.gates[S.next - 1] || { x: WIDE / 2, y: 0 };
  let prev = p0.kind === 'closed' ? p0.out : p0;
  const after = S.gates[S.next + 1] || g;
  const room = Math.max(0, g.w / 2 - (S.tight ? TIGHT.edge : 3.5));
  let to = { x: g.x + clamp((prev.x + after.x) / 2 - g.x, -room, room) * 0.6, y: g.y };
  if (S.tight) {
    const a = S.gates[S.next + 1], u = a && a.y > prev.y ? (g.y - prev.y) / (a.y - prev.y) : 0.5;
    const ax = a ? (a.kind === 'closed' ? a.x : a.x) : g.x;
    to = { x: g.x + clamp(prev.x + (ax - prev.x) * u - g.x, -room, room), y: g.y };
  }
  if (g.setup) {
    const r = Math.max(0, g.w / 2 - SETTER.setedge);
    to = { x: g.x + clamp(after.x - g.x, -r, r), y: g.y };
  } else if (p0.setup) {
    const r0 = Math.max(0, p0.w / 2 - 3.5);
    prev = { x: p0.x + clamp(g.x - p0.x, -r0, r0), y: p0.y };
    to = { x: g.x + clamp(prev.x - g.x, -room, room), y: g.y };
  }
  if (g.kind === 'closed') {
    const look = S.y + S.speed * SETTER.look;
    if (look < g.in.y) to = g.in; else { prev = g.in; to = g.out; }
  }
  const sl = !!(S.slush && S.slush.length) && S.slush.some(w => S.y + S.speed * 0.6 >= w.y0 && S.y + S.speed * 0.6 < w.y1);
  const icy = (driftOf(S) > 0 || ICE.skid > 0) && under(S) === 'ice';
  const zig = g.kind === 'closed' || p0.kind === 'closed';
  const ahead = S.y + S.speed * (zig ? SETTER.look : sl ? SLUSH_AIM.look : icy ? ICE_AIM.look : 0.16);
  const u = clamp((ahead - prev.y) / (to.y - prev.y || 1), 0, 1);
  let on = troughX(S, prev.x + (to.x - prev.x) * u, ahead);
  const fp = S.powders && !S.tight ? floatPath(S, ahead) : null;
  if (fp != null) on = fp;
  const hp = S.herds ? herdPath(S, ahead) : null;
  if (hp != null) on = hp;
  const rp = (S.ramps || []).find(r => r.zone && !r.used && r.y > S.y - 1 && r.y - S.y < JUMPS.runin + (r.tan ? 30 : 8));
  const ng = S.gates[S.next], lining = rp && (!rp.tan || !ng || ng.y > rp.y || ng.y - S.y < 10);
  if (lining) on = rp.x + (rp.tan || 0) * Math.min(0, ahead - rp.y);
  const ch = (S.chutes || []).find(c => c.bow && S.y > c.y0 && ahead < c.y1);
  if (ch) on += bendOf(ch, ahead);
  const rr = (S.ridges || []).find(r => r.bow && ahead >= r.y0 && ahead <= r.y1);
  if (rr) on = ridgeAt(rr, ahead).x;
  for (const p of S.patches || []) {
    if (p.kind !== 'camber') continue;
    const d = blobAt({ ...p, rx: p.rx + 3, ry: p.ry + 4 }, on, ahead).q, k = clamp((1 - d) / 0.35, 0, 1);
    if (k > 0) { on -= k * p.side * CAMBER.slip * Math.min(1.2, S.speed / grade(S, (S.from || 0) + passed(S)).speed) / TUNE.follow; break; }
  }
  if (S.gusts && S.gusts.length) on -= gustAt(S, ahead) / TUNE.follow;
  const ck = (S.creeks || []).find(c => !c.used && creekY(c, on) > S.y - 1 && creekY(c, on) < ahead + 24);
  if (ck && !ck.leap && !(S.ramps || []).some(r => r.big && !r.used && r.y < ck.y && r.y > ck.y - 60)) {
    const b = ck.bridges[0], k = clamp((ahead + 24 - creekY(ck, on)) / 14, 0, 1);
    on += (b.x - on) * k;
  }
  const b = (S.patches || []).find(p => p.kind === 'berm' && !p.long && Math.abs(ahead - p.y) < p.ry * 0.8 && inPatch({ ...p, rx: p.rx + 6 }, on, ahead));
  if (b) {
    const k = 1 - Math.abs(ahead - b.y) / (b.ry * 0.8);
    on += b.side * BANK.ride * k * k * (3 - 2 * k);
    if (Math.abs(ahead - g.y) < 6) on = clamp(on, g.x - g.w / 2 + TUNE.pole + 1.5, g.x + g.w / 2 - TUNE.pole - 1.5);
  }
  const lb = (S.patches || []).find(p => p.long && Math.abs(ahead - p.y) < p.ry);
  if (lb) {
    const v = (ahead - lb.y) / lb.ry, E = lb.rx * Math.sqrt(1 - v * v), k = clamp((1 - Math.abs(v)) / 0.35, 0, 1);
    on += (lb.x + lb.side * (-2 + (E + 2) * RIDE.high) - on) * k * k * (3 - 2 * k);
    if (Math.abs(ahead - g.y) < 8) on = clamp(on, g.x - g.w / 2 + 4, g.x + g.w / 2 - 4);
  }
  const ra = S.roofs ? roofAim(S, ahead) : null;
  if (ra) on += (ra.x - on) * ra.k;
  const rl = railAhead(S);
  if (rl) on += (rl.x0 - on) * clamp((34 - (rl.y0 - S.y)) / 14, 0, 1);
  if (S.rail) return S.x;
  const pa = S.pipes ? pipeAim(S, ahead) : null;
  if (pa != null) return across(S, pa);
  let aim = on + (on - S.x) * (sl ? SLUSH_AIM.lean : zig ? SETTER.lean : 0.6);
  if (sl && SLUSH_AIM.tau > 0) {
    const F = S.fs && S.time - S.fs.t < 0.1 ? S.fs : { x: S.fa != null && S.time - S.faT < 0.1 ? S.fa : aim, t: S.time };
    F.x += (aim - F.x) * Math.min(1, (S.time - F.t) / SLUSH_AIM.tau); F.t = S.time;
    S.fs = F; aim = F.x;
  } else if (S.fs) S.fs = null;
  if (onFlat(S, ahead) && onFlat(S) && S.down === 0) aim += (Math.floor(S.time / 0.32) % 2 ? 1 : -1) * skateFlick();
  if (S.slush && S.slush.length) { S.fa = aim; S.faT = S.time; }
  if (S.slip && driftOf(S)) aim = clamp(aim - S.slip * ICE.hold * ICE_AIM.counter, EDGE, WIDE - EDGE);
  if (lining && rp.tan && S.y < rp.y) {
    const lx = rp.x + rp.tan * (S.y - rp.y);
    aim = lx + S.speed * rp.tan / TUNE.follow + (lx - S.x) * 1.2;
  }
  const pw = POND_AIM.on && S.down === 0 ? pondAt(S) : null;
  if (pw) {
    if (S.pondAimFor !== pw.y0) { S.pondAimFor = pw.y0; S.pondAim = aim; }
    aim = S.pondAim;
  }
  return aim;
}
