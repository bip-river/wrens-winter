import { clamp } from '../core/util.js';

const EDGE = 3, WIDE = 100;
const r1 = v => Math.round(v * 10) / 10, mix = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

export const PIPE = {
  steep: 1.36,
  tilt: 0.7,
  reach: 2.05,
  go: 0.3,
  ride: 0.62,
  pace: 62,
  ease: [0.84, 1.25, 0.5, 1.5],
  early: 0.2,
  pull: 80,
  least: 36,
  drop: 40,
  air: [0.68, 0.95, 1.15],
  out: 7,
  cross: 1.2,
  quick: 0.12,
  ends: 38,
  more: { air: 0.5, pace: 0.2, out: 0.3 },
};
export const setPipe = o => Object.assign(PIPE, o);
export const pipeTall = (p, y) => smooth((y - p.y0) / PIPE.ends) * smooth((p.y1 - y) / PIPE.ends);
export const pipeAt = (S, y = S.y) => (S.pipes || []).find(p => y > p.y0 && y < p.y1) || null;

const row = (a, i) => { const n = a.length - 1, q = clamp(i, 0, n), k = Math.min(Math.floor(q), n - 1), t = q - k, p = a[k], r = a[k + 1], m = k ? (r - a[k - 1]) / 2 : r - p, w = k < n - 1 ? (a[k + 2] - p) / 2 : r - p; return p + t * (m + t * (3 * (r - p) - 2 * m - w + t * (m + w - 2 * (r - p)))); };
export const pipeMid = (p, y) => (p.M ? p.x + row(p.M, (y - p.y0) / p.st) : p.x);
export const pipeHalf = (p, y) => (p.H ? row(p.H, (y - p.y0) / p.st) : p.half);
export const pipeFloor = (p, y) => (p.H ? p.floor * pipeHalf(p, y) / p.half : p.floor);
const round = (p, y) => (pipeHalf(p, y) - pipeFloor(p, y)) / Math.sin(PIPE.steep);
export const pipeBend = (p, x, y) => { const d = Math.abs(x - pipeMid(p, y)) - pipeFloor(p, y); return d <= 0 ? 0 : Math.asin(Math.min(Math.sin(PIPE.steep), d / round(p, y))); };
export const pipeDeep = (p, x, y) => { const k = pipeTall(p, y); return k && Math.abs(x - pipeMid(p, y)) < pipeHalf(p, y) ? k * round(p, y) * (Math.cos(pipeBend(p, x, y)) - Math.cos(PIPE.steep)) : 0; };
export const pipeDip = (S, x, y) => { const p = S.pipes && S.pipes.length ? pipeAt(S, y) : null; return p && !p.own ? pipeDeep(p, x, y) * PIPE.tilt : 0; };
const over = (p, x, y) => { const c = pipeMid(p, y), f = pipeFloor(p, y), d = Math.abs(x - c), s = x < c ? -1 : 1; return s * (d <= f ? d : f + round(p, y) * pipeBend(p, x, y) + Math.max(0, d - pipeHalf(p, y))); };
export const pipeTop = (p, y) => pipeFloor(p, y) + round(p, y) * PIPE.steep;
export const pipeX = (p, a, y) => { const d = Math.abs(a), s = a < 0 ? -1 : 1, f = pipeFloor(p, y), r = round(p, y); return pipeMid(p, y) + s * (d <= f ? d : f + r * Math.sin(Math.min(PIPE.steep, (d - f) / r))); };
export const pipeUp = S => { const p = S.pipes && !(S.air > 0) ? pipeAt(S) : null; return p ? pipeBend(p, S.x, S.y) / PIPE.steep * pipeTall(p, S.y) : 0; };
export function pipeLean(S) { const p = S.pipes && pipeAt(S); return p ? 1 / Math.hypot(1, Math.tan(pipeBend(p, S.x, S.y)) * pipeTall(p, S.y)) : 1; }

const flyAt = g => g.fly ?? g.y;
const fast = (p, S) => (p.v && !S.lift && S.speed > p.v * 0.75 ? p.v : Math.max(20, S.speed));
const more = (S, what) => 1 + PIPE.more[what] * (S.lift || 0);

const reachOf = p => p.reach || PIPE.reach;
function hold(S, p) {
  const c = pipeMid(p, S.y), most = pipeHalf(p, S.y) / reachOf(p) + 1, at = S.raw != null && clamp(S.raw, EDGE, WIDE - EDGE) === S.tx ? S.raw : S.tx, far = Math.abs(at - c) - most;
  if (far <= 0 || pipeTall(p, S.y) < 0.6) return;
  const to = c + Math.sign(at - c) * most;
  S.carry = (S.carry || 0) + to - at; S.tx = S.raw = to;
}
export function pipeHeld(S, side) { const p = S.pipes && pipeAt(S); if (!p) return false; return (S.tx - pipeMid(p, S.y)) * side * reachOf(p) >= pipeFloor(p, S.y) + round(p, S.y) * Math.sin(PIPE.steep * PIPE.go); }
export const pipeBack = (S, side) => { const p = S.pipes && pipeAt(S); return !p || (S.tx - pipeMid(p, S.y)) * side <= 0; };
export const pipeTouch = S => { const p = S.pipes && S.pipes.length ? pipeAt(S) : null; if (!p) return S.x; const c = pipeMid(p, S.y); return c + (S.x - c) / mix(1, reachOf(p), pipeTall(p, S.y)); };
export function pipeRound(S) {
  const p = S.pipes && S.pipes.length ? pipeAt(S) : null;
  if (!p || !p.M) { S.pipeC = null; return; }
  const c = pipeMid(p, S.y), m = S.pipeC == null ? 0 : c - S.pipeC; S.pipeC = c;
  if (!m) return;
  S.x += m; S.tx += m; S.carry = (S.carry || 0) + m; if (S.raw != null) S.raw += m;
  const f = S.flight && S.flight.pipe; if (f) { f.x0 += m; f.x1 += m; }
}
export function pipeTurn(S, dt, follow, carve) {
  const p = S.pipes && pipeAt(S), k = p ? pipeTall(p, S.y) : 0;
  if (k < 0.04) { if (S.pipeSide) S.pipeSide = 0; return false; }
  hold(S, p);
  const c = pipeMid(p, S.y), half = pipeHalf(p, S.y), floor = pipeFloor(p, S.y), rd = round(p, S.y), d = S.x - c, here = Math.sign(d) || 1, bend = pipeBend(p, S.x, S.y), at = mix(d, over(p, S.x, S.y), k);
  if (bend < PIPE.steep * 0.2) S.pipeFree = true;
  const to = (S.tx - c) * mix(1, reachOf(p), k), side = Math.sign(to) || 1;
  const free = S.pipeFree || S.pipeSide !== side;
  let go = k >= 0.75 && free && Math.abs(to) >= floor + rd * Math.sin(PIPE.steep * PIPE.go) ? side : 0;
  if (!go && S.pipeGoes === here && k >= 0.75 && bend > PIPE.steep * 0.7 && S.vx * here > 0) go = here;
  if (go && p.own && S.pipeGoes !== go) { const f = S.gates[S.next]; if (f && f.pipe === go && (flyAt(f) - S.y) / fast(p, S) > (pipeTop(p, S.y) - at * go) / (PIPE.pace * more(S, 'pace')) + PIPE.air[1] * (p.high || 1) * more(S, 'air') / 2 + PIPE.early) go = 0; }
  S.pipeGoes = go;
  const flags = go && here !== go ? S.gates[S.next] : null, swift = PIPE.pace * more(S, 'pace'), pace = swift * (flags && flags.pipe === go ? clamp((pipeTop(p, S.y) - at * go) / swift / Math.max(0.1, (flyAt(flags) - S.y) / fast(p, S)), PIPE.ease[p.M ? 2 : 0], PIPE.ease[p.M ? 3 : 1]) : 1);
  if (go && bend > 0 && here === go && S.vx * go > PIPE.least) {
    S.vx = go * Math.max(PIPE.least, Math.abs(S.vx) - PIPE.pull * Math.sin(bend) * dt);
  } else {
    const most = floor + rd * PIPE.steep * PIPE.ride, aim = clamp(over(p, c + clamp(to, -half, half), S.y), -most, most);
    const want = go ? go * (here === go ? Math.max(swift, Math.abs(S.vx)) : pace) : clamp((mix(to, aim, k) - at) * follow, -swift, swift);
    S.vx += clamp(want - S.vx, -carve, carve);
    if (S.vx * here < 0 && want * here < 0) S.vx = clamp(S.vx - here * PIPE.pull * Math.sin(bend) * k * dt, -pace * 1.08, pace * 1.08);
  }
  return true;
}

export function pipeStep(S, dt, ev) {
  const p = pipeAt(S);
  if (!p) return;
  const c = pipeMid(p, S.y), half = pipeHalf(p, S.y), side = Math.sign(S.x - c) || 1, k = pipeTall(p, S.y), past = Math.abs(S.x - c) - half;
  if (past > 0.01) {
    if (k > 0.05) { S.x -= side * Math.min(past, 46 * dt); if (S.vx * side > 0) S.vx = 0; }
    return;
  }
  if (past < -0.35 || S.vx * side <= 0 || k < 0.05) return;
  if (S.pipeGoes !== side) { S.vx = 0; return; }
  const A = PIPE.air, h = (p.high || 1) * more(S, 'air'), next = S.gates.find(g => g.pipe === -side && flyAt(g) > S.y + 40), good = A[1] * h;
  const air = next ? clamp((flyAt(next) - S.y) / fast(p, S) - PIPE.cross / more(S, 'pace') - good / 2, A[0] * h, A[2] * h) : p.own ? A[2] * h : good, q = clamp((air / h - A[0]) / (A[2] - A[0]), 0, 1);
  S.air = air; S.vx = side * PIPE.drop;
  S.flight = { air, zone: null, jump: true, pipe: { side, x0: S.x, x1: c + side * (half - 0.5), out: (p.out || PIPE.out) * (0.6 + 0.6 * q) * more(S, 'out'), q } };
  S.jumps = (S.jumps || 0) + 1; S.piped = (S.piped || 0) + 1; S.pipeSide = side; S.pipeFree = false; S.pipeGoes = 0;
  puff(S, S.x, S.y, side, 0.5 + 0.5 * q, true);
  ev.push({ jump: p, pipe: true, side });
}
export function pipeFly(S) {
  const f = S.flight && S.flight.pipe;
  if (!f) return false;
  const p = pipeAt(S), u = clamp(1 - S.air / S.flight.air, 0, 1);
  if (p) hold(S, p);
  S.x = mix(f.x0, f.x1, u) + f.side * f.out * (f.far ?? 1) * Math.sin(Math.PI * u);
  S.vx = f.side * PIPE.drop * Math.cos(Math.PI * u);
  return true;
}
function puff(S, x, y, side, k, off) { const F = S.puffs || (S.puffs = []); F.push({ x: r1(x), y: r1(y), side, k, off, at: S.time }); if (F.length > 4) F.shift(); }
export function pipeLand(S, f) { puff(S, f.x1, S.y, -f.side, 0.35 + 0.4 * f.q, false); S.x = f.x1; S.vx = -f.side * PIPE.drop; S.pump = { at: S.time, k: PIPE.quick * (0.4 + 0.6 * f.q) }; }
export const pipePump = S => (S.pump ? 1 + S.pump.k * Math.exp(-(S.time - S.pump.at) / 1.1) : 1);

export function pipeAim(S, ahead) {
  const p = pipeAt(S, ahead) && pipeAt(S, S.y + 1);
  if (!p) return null;
  const c = pipeMid(p, S.y), g = S.gates[S.next], most = pipeHalf(p, S.y) / reachOf(p);
  if (!g || g.y > p.y1 - 6 || !g.pipe) {
    if (g && g.y - S.y < 60) return null;
    const side = -(S.pipeSide || -(p.first || 1));
    return S.y > p.y1 - PIPE.ends * 1.6 || S.y < p.y0 + PIPE.ends * 0.7 ? c : c + side * most;
  }
  const far = pipeTop(p, S.y) - over(p, S.x, S.y) * g.pipe, left = (flyAt(g) - S.y) / Math.max(20, S.speed);
  if (left <= far / (56 * more(S, 'pace')) + 0.16 + PIPE.air[1] * (p.high || 1) * more(S, 'air') / 2) S.pipeFor = g.n;
  return c + (S.pipeFor === g.n && S.pipeSide !== g.pipe ? g.pipe * most : -g.pipe * most * 0.5);
}
