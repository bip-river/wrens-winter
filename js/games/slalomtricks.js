import { clamp } from '../core/util.js';
import { store } from '../core/store.js';
import { onHill } from './slalomgranshill.js';

export const TRICKS = { hang: 1.15, seen: 3, shown: 10, room: 0.12 };

export const KINDS = {
  spin: { dur: 0.42, ribbons: 2, word: '360' },
  star: { dur: 0.46, ribbons: 1, word: 'Spread eagle' },
  spin7: { dur: 0.6, ribbons: 3, word: '720' },
  spin10: { dur: 0.86, ribbons: 4, word: '1080' },
};
export const ORDER = ['spin', 'star'];
const BIGGEST = ['spin10', 'spin7', 'spin', 'star'];
export const LEARN = [{ kind: 'spin7', at: 10 }, { kind: 'spin10', at: 25 }];
const CLEAN = { spin: 0.86, star: 0.4, spin7: 0.9, spin10: 0.92 };

const SEEN = 'tricks:up', SHOWN = 'tricks:shown', LANDED = 'tricks:landed';
const seen = () => store.get(SEEN, 0) || 0;
export const landedEver = () => store.get(LANDED, 0) || 0;
export const listNow = (n = landedEver()) => [...ORDER, ...LEARN.filter(l => n >= l.at).map(l => l.kind)];

export const PIPED = 3;
export function countJumps(S) {
  S.kicks = S.mode !== 'open' && !S.practice ? (S.ramps || []).filter(r => !r.roll).length + PIPED * (S.pipes || []).length : 0;
}

function tr(S) { return S.tr || (S.tr = { cur: null, flight: [], n: 0, next: 0, hung: false }); }

function start(S, dir) {
  const T = tr(S);
  if (!(S.air > 0) || (T.cur && !T.cur.sent)) return false;
  const list = S.sim ? ORDER : listNow();
  const piped = !!(S.flight && S.flight.pipe), more = TRICKS.hang > 1 && !T.hung && !piped && !S.world ? TRICKS.hang : 1;
  const need = k => KINDS[k].dur * CLEAN[k];
  const can = BIGGEST.filter(k => list.includes(k) && S.air * more >= need(k) + 0.02), done = (T.did || []).slice(can.length > 2 ? -2 : -1);
  const pick = can.find(k => !done.includes(k)) || can[0] || list.reduce((a, k) => (need(k) < need(a) ? k : a));
  const kind = onHill(S) ? 'spin' : pick;
  T.did = [...done, kind];
  T.next++;
  T.side = !!(S.flight && S.flight.jump);
  T.cur = { kind, dir: dir || (T.next % 2 ? 1 : -1), at: S.time, dur: onHill(S) ? clamp(S.air - 0.24, KINDS[kind].dur, 0.78) : KINDS[kind].dur };
  if (more > 1) {
    T.hung = true;
    const add = S.air * (more - 1);
    S.air += add; if (S.flight) S.flight.air += add;
  }
  if (!S.sim && seen() < TRICKS.seen) store.set(SEEN, seen() + 1);
  return true;
}

export function whirl(S, dir, dur) { const T = tr(S); T.cur = { kind: 'spin', dir, at: S.time, dur, sent: true }; T.side = false; }

export const isUp = f => !!f && f.dy < 0 && -f.dy >= Math.abs(f.dx);
export function trickTouch(S, f) {
  if (!S || S.ended || S.down > 0 || !S.started || !(S.air > 0)) return false;
  if (S.world && S.world.hands) return false;
  return isUp(f) && start(S, Math.sign(f.dx));
}

export function trickStep(S) {
  const T = S.tr;
  if (!T || !T.cur) return;
  if (S.time - T.cur.at >= T.cur.dur) { if (!T.cur.sent) T.flight.push(T.cur); T.cur = null; }
}

export function trickLost(S) { const T = S.tr; if (T) Object.assign(T, { cur: null, hung: false, side: false, flight: [], sk: null, shut: null }); }
export function trickLand(S) {
  const T = S.tr;
  if (!T) return null;
  if (T.cur && T.cur.sent) T.cur = null;
  const c = T.cur;
  let sketchy = false;
  if (c) {
    if (clamp((S.time - c.at) / c.dur, 0, 1) >= CLEAN[c.kind]) T.flight.push(c);
    else sketchy = true;
  }
  const side = T.side;
  T.sk = sketchy ? { at: S.time, kind: c.kind, dir: c.dir || 1, rem: rest(c, S.time), v: shapeOf(c, S.time) } : null;
  T.shut = c && !sketchy ? { at: S.time, kind: c.kind, dir: c.dir || 1, rem: rest(c, S.time), v: shapeOf(c, S.time) } : null;
  T.cur = null; T.hung = false; T.side = false;
  const landed = T.flight.slice();
  T.flight = [];
  if (sketchy) {
    S.speed *= 0.85;
    const side = Math.sign(S.vx) || 1;
    S.wob = { at: S.time, dur: 0.8, amp: 1, side, style: 'rock', what: 'trick' };
    S.stumble = { at: S.time, side };
    return { sketchy: true };
  }
  if (!landed.length) return null;
  T.n += landed.length;
  if (side) T.styled = (T.styled || 0) + 1;
  if (!S.sim) store.set(LANDED, landedEver() + landed.length);
  const n = landed.reduce((a, q) => a + KINDS[q.kind].ribbons, 0) + (landed.length > 1 ? landed.length : 0);
  const C = S.collect;
  if (C) {
    C.held += n;
    const F = C.flies || (C.flies = []);
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + S.time; F.push({ x: S.x + Math.cos(a) * 7, y: S.y - 4 + Math.sin(a) * 5, at: S.time + i * 0.05, ph: i * 1.7 }); }
  }
  const word = landed.map(q => KINDS[q.kind].word).join(' + ');
  if (!T.best || n > T.best.n) T.best = { word, n };
  return { landed: landed.map(q => q.kind), n, word };
}

const ss = p => p * p * (3 - 2 * p);
const TURN = { spin: 2 * Math.PI, spin7: 4 * Math.PI, spin10: 6 * Math.PI };
const spinAt = (c, p) => (c.dir || 1) * TURN[c.kind] * ss(Math.pow(p, 1.15));
const progress = (c, t) => clamp((t - c.at) / c.dur, 0, 1);
function rest(c, t) {
  if (!TURN[c.kind]) return 0;
  const left = (c.dir || 1) * TURN[c.kind] - spinAt(c, progress(c, t));
  return Math.sign(left) * (Math.abs(left) % (2 * Math.PI));
}
const shapeOf = (c, t) => { const p = progress(c, t); return ss(clamp(Math.min(p / 0.3, (1 - p) / 0.3), 0, 1)); };
const TUCK = { spin: 0.45, star: 0, spin7: 0.6, spin10: 0.7 };

export function trickPose(S) {
  const T = S.tr, c = T && T.cur, out = {};
  if (S.air > 0) {
    const gone = S.flight && S.flight.air ? S.flight.air - S.air : 1;
    const pop = gone < 0.16 ? 1 - ss(gone / 0.16) : 0, reach = S.air < 0.15 ? ss(1 - S.air / 0.15) : 0;
    if (pop) out.ext = pop;
    if (reach) { out.ext = Math.max(out.ext || 0, reach); out.reach = reach; }
    if (c) {
      const p = progress(c, S.time), q = shapeOf(c, S.time), dir = c.dir || 1;
      out.dir = dir;
      out.tuck = TUCK[c.kind] * q * (1 - (out.reach || 0));
      if (TURN[c.kind]) {
        out.spin = spinAt(c, p);
        out.lead = dir * (c.kind === 'spin' ? 0.55 : 0.7) * Math.sin(Math.PI * Math.min(1, p * 1.1)) ** 0.8;
        out.arms = Math.sin(Math.PI * clamp(p * 1.15, 0, 1)) ** 0.5;
        const spot = ss(clamp((p - 0.5) / 0.3, 0, 1));
        if (spot) out.look = clamp(dir * TURN[c.kind] - out.spin - out.lead, -1.3, 1.3) * spot;
      } else { out[c.kind] = q; out.ext = Math.max(out.ext || 0, q * 0.8); }
    }
    return Object.keys(out).length ? out : null;
  }
  const e = S.landAt != null ? S.time - S.landAt : 9;
  const sk = T && T.sk && T.sk.at === S.landAt ? T.sk : null;
  if (sk && e < 0.9) {
    const dur = 0.3 + 0.12 * Math.abs(sk.rem);
    if (sk.rem && e < dur) { out.skiA = -sk.rem * (1 - ss(e / dur)) ** 1.4; out.lead = -out.skiA * 0.65; out.skid = 1 - e / dur; }
    if (sk.v && e < 0.22) { const v = sk.v * (1 - e / 0.22); if (!TURN[sk.kind]) out[sk.kind] = v; out.dir = sk.dir; }
    out.mill = { e, a: ss(Math.min(1, e / 0.08)) * (1 - e / 0.9) ** 1.2, dir: sk.dir };
    out.absorb = e < 0.35 ? Math.sin(Math.PI * Math.min(1, e / 0.35)) : 0;
    return out;
  }
  const hard = clamp(((S.flew || 0.5) - 0.2) / 0.7, 0.3, 1), up = 0.3 + 0.28 * hard, held = 0.1 + 0.07 * hard;
  const shut = lastOf(S, e);
  if (e < held + up + 0.3) {
    const a = e < 0.08 ? ss(e / 0.08) : e < held ? 1 : e < held + up ? 1 - ss((e - held) / up) : 0, over = e > held + up * 0.7 ? Math.sin(Math.PI * clamp((e - held - up * 0.7) / (0.3 + up * 0.3), 0, 1)) * 0.3 * hard : 0;
    if (a > 0.01 || over > 0.01) return { absorb: a * (0.75 + 0.65 * hard), ...(over > 0.01 ? { ext: over } : {}), ...shut };
  }
  return shut;
}
const SHUT = 0.2;
function lastOf(S, e) {
  const q = S.tr && S.tr.shut; if (!q || q.at !== S.landAt || !(e >= 0 && e < SHUT)) return null;
  const k = 1 - ss(e / SHUT); return TURN[q.kind] ? (q.rem ? { skiA: -q.rem * k, lead: q.rem * k * 0.65, dir: q.dir } : null) : { [q.kind]: q.v * k, dir: q.dir };
}

export function trickOver(S, own) {
  const T = S.tr, c = S.air > 0 ? T && T.cur : null, late = !(S.air > 0) && T && T.sk && T.sk.at === S.landAt ? S.time - S.landAt : 9;
  if (!c && late >= 0.9 && !(S.air > 0) && lastOf(S, S.time - (S.landAt ?? -9))) { const q = trickPose(S), out = { ...own }; for (const [k, v] of Object.entries(q)) if (k !== 'absorb' && k !== 'ext') out[k] = k === 'dir' ? v : (out[k] || 0) + v; return out; }
  if (!c && late >= 0.9) return own;
  const p = c ? progress(c, S.time) : 0, w = c ? ss(clamp(Math.min(p, 1 - p) / 0.18, 0, 1)) : 1 - ss(clamp((late - 0.6) / 0.3, 0, 1)), out = {};
  for (const [k, v] of Object.entries(own || {})) out[k] = typeof v === 'number' ? v * (1 - w) : v;
  for (const [k, v] of Object.entries(trickPose(S) || {})) out[k] = k === 'dir' || typeof v !== 'number' ? v : k === 'ext' ? Math.max(out[k] || 0, v) : (out[k] || 0) + v;
  return out;
}

export const HINT = { wait: 0.05, long: 0.44, every: 0.66 };
const UP_AT = new WeakMap();
export function ghostOn(S) {
  if (!(S.air > 0) || !S.flight || S.flight.unasked || (S.tr && (S.tr.cur || S.tr.flight.length)) || (S.world && S.world.hands)) return null;
  if (seen() >= TRICKS.seen || store.get(SHOWN, 0) >= TRICKS.shown) return null;
  if (!UP_AT.has(S.flight)) UP_AT.set(S.flight, S.time);
  const t = S.time - UP_AT.get(S.flight) - HINT.wait, q = t - Math.floor(t / HINT.every) * HINT.every;
  return t >= 0 && q < HINT.long && S.air + q >= HINT.long + TRICKS.room ? { t: q } : null;
}
const LIT = new WeakSet();
export function ghostShown(S) { if (S.flight && !LIT.has(S.flight)) { LIT.add(S.flight); store.set(SHOWN, store.get(SHOWN, 0) + 1); } }
export const ghostReset = () => { store.set(SEEN, 0); store.set(SHOWN, 0); };

export const LIP = 0.15;
export function flickOf(pts, now) {
  const n = pts.length;
  if (n < 2) return null;
  const b = pts[n - 1], c = pts[n - 2], ux = b.x - c.x, uy = b.y - c.y;
  let a = c, from = n - 2;
  for (let i = n - 2; i >= 0; i--) {
    const p = pts[i], q = pts[i + 1];
    if (now - p.t > 100) break;
    if ((q.x - p.x) * ux + (q.y - p.y) * uy < 0) break;
    a = p; from = i;
  }
  const dt = Math.max(1, b.t - a.t), dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
  return d >= 22 && d / dt >= 0.4 ? { dx, dy, from } : null;
}
