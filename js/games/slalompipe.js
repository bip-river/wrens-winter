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
  ease: [0.84, 1.25],
  pull: 80,
  least: 36,
  drop: 40,
  air: [0.68, 0.95, 1.15],
  out: 7,
  cross: 1.2,
  quick: 0.12,
  ends: 38,
};
export const setPipe = o => Object.assign(PIPE, o);
export const pipeTall = (p, y) => smooth((y - p.y0) / PIPE.ends) * smooth((p.y1 - y) / PIPE.ends);
export const pipeAt = (S, y = S.y) => (S.pipes || []).find(p => y > p.y0 && y < p.y1) || null;

const round = p => (p.half - p.floor) / Math.sin(PIPE.steep);
export const pipeBend = (p, x) => { const d = Math.abs(x - p.x) - p.floor; return d <= 0 ? 0 : Math.asin(Math.min(Math.sin(PIPE.steep), d / round(p))); };
export const pipeDeep = (p, x, y) => { const k = pipeTall(p, y); return k && Math.abs(x - p.x) < p.half ? k * round(p) * (Math.cos(pipeBend(p, x)) - Math.cos(PIPE.steep)) : 0; };
export const pipeDip = (S, x, y) => { const p = S.pipes && S.pipes.length ? pipeAt(S, y) : null; return p ? pipeDeep(p, x, y) * PIPE.tilt : 0; };
const over = (p, x) => { const d = Math.abs(x - p.x), s = x < p.x ? -1 : 1; return s * (d <= p.floor ? d : p.floor + round(p) * pipeBend(p, x) + Math.max(0, d - p.half)); };
export const pipeTop = p => p.floor + round(p) * PIPE.steep;
export const pipeX = (p, a) => { const d = Math.abs(a), s = a < 0 ? -1 : 1; return p.x + s * (d <= p.floor ? d : p.floor + round(p) * Math.sin(Math.min(PIPE.steep, (d - p.floor) / round(p)))); };
export const pipeUp = S => { const p = S.pipes && !(S.air > 0) ? pipeAt(S) : null; return p ? pipeBend(p, S.x) / PIPE.steep * pipeTall(p, S.y) : 0; };
export function pipeLean(S) { const p = S.pipes && pipeAt(S); return p ? 1 / Math.hypot(1, Math.tan(pipeBend(p, S.x)) * pipeTall(p, S.y)) : 1; }

const fast = (p, S) => (p.v && S.speed > p.v * 0.75 ? p.v : Math.max(20, S.speed));

const reachOf = p => p.reach || PIPE.reach;
function hold(S, p) {
  const most = p.half / reachOf(p) + 1, at = S.raw != null && clamp(S.raw, EDGE, WIDE - EDGE) === S.tx ? S.raw : S.tx, far = Math.abs(at - p.x) - most;
  if (far <= 0 || pipeTall(p, S.y) < 0.6) return;
  const to = p.x + Math.sign(at - p.x) * most;
  S.carry = (S.carry || 0) + to - at; S.tx = S.raw = to;
}
export const pipeTouch = S => { const p = S.pipes && S.pipes.length ? pipeAt(S) : null; return p ? p.x + (S.x - p.x) / mix(1, reachOf(p), pipeTall(p, S.y)) : S.x; };
export function pipeTurn(S, dt, follow, carve) {
  const p = S.pipes && pipeAt(S), k = p ? pipeTall(p, S.y) : 0;
  if (k < 0.04) { if (S.pipeSide) S.pipeSide = 0; return false; }
  hold(S, p);
  const d = S.x - p.x, here = Math.sign(d) || 1, bend = pipeBend(p, S.x), at = mix(d, over(p, S.x), k);
  if (bend < PIPE.steep * 0.2) S.pipeFree = true;
  const to = (S.tx - p.x) * mix(1, reachOf(p), k), side = Math.sign(to) || 1;
  const free = S.pipeFree || S.pipeSide !== side;
  let go = k >= 0.75 && free && Math.abs(to) >= p.floor + round(p) * Math.sin(PIPE.steep * PIPE.go) ? side : 0;
  if (!go && S.pipeGoes === here && k >= 0.75 && bend > PIPE.steep * 0.7 && S.vx * here > 0) go = here;
  S.pipeGoes = go;
  const flags = go && here !== go ? S.gates[S.next] : null, pace = PIPE.pace * (flags && flags.pipe === go ? clamp((pipeTop(p) - at * go) / PIPE.pace / Math.max(0.1, (flags.y - S.y) / fast(p, S)), ...PIPE.ease) : 1);
  if (go && bend > 0 && here === go && S.vx * go > PIPE.least) {
    S.vx = go * Math.max(PIPE.least, Math.abs(S.vx) - PIPE.pull * Math.sin(bend) * dt);
  } else {
    const most = p.floor + round(p) * PIPE.steep * PIPE.ride, aim = clamp(over(p, p.x + clamp(to, -p.half, p.half)), -most, most);
    const want = go ? go * (here === go ? Math.max(PIPE.pace, Math.abs(S.vx)) : pace) : clamp((mix(to, aim, k) - at) * follow, -PIPE.pace, PIPE.pace);
    S.vx += clamp(want - S.vx, -carve, carve);
    if (S.vx * here < 0 && want * here < 0) S.vx = clamp(S.vx - here * PIPE.pull * Math.sin(bend) * k * dt, -pace * 1.08, pace * 1.08);
  }
  return true;
}

export function pipeStep(S, dt, ev) {
  const p = pipeAt(S);
  if (!p) return;
  const side = Math.sign(S.x - p.x) || 1, k = pipeTall(p, S.y), past = Math.abs(S.x - p.x) - p.half;
  if (past > 0.01) {
    if (k > 0.05) { S.x -= side * Math.min(past, 46 * dt); if (S.vx * side > 0) S.vx = 0; }
    return;
  }
  if (past < -0.35 || S.vx * side <= 0 || k < 0.05) return;
  if (S.pipeGoes !== side) { S.vx = 0; return; }
  const A = PIPE.air, h = p.high || 1, next = S.gates.find(g => g.pipe === -side && g.y > S.y + 40), good = A[1] * h;
  const air = next ? clamp((next.y - S.y) / fast(p, S) - PIPE.cross - good / 2, A[0] * h, A[2] * h) : good, q = clamp((air / h - A[0]) / (A[2] - A[0]), 0, 1);
  S.air = air; S.vx = side * PIPE.drop;
  S.flight = { air, zone: null, jump: true, pipe: { side, x0: S.x, x1: p.x + side * (p.half - 0.5), out: PIPE.out * (0.6 + 0.6 * q), q } };
  S.jumps = (S.jumps || 0) + 1; S.piped = (S.piped || 0) + 1; S.pipeSide = side; S.pipeFree = false; S.pipeGoes = 0;
  puff(S, S.x, S.y, side, 0.5 + 0.5 * q, true);
  ev.push({ jump: p, pipe: true, side });
}
export function pipeFly(S) {
  const f = S.flight && S.flight.pipe;
  if (!f) return false;
  const p = pipeAt(S), u = clamp(1 - S.air / S.flight.air, 0, 1);
  if (p) hold(S, p);
  S.x = mix(f.x0, f.x1, u) + f.side * f.out * Math.sin(Math.PI * u);
  S.vx = f.side * PIPE.drop * Math.cos(Math.PI * u);
  return true;
}
function puff(S, x, y, side, k, off) { const F = S.puffs || (S.puffs = []); F.push({ x: r1(x), y: r1(y), side, k, off, at: S.time }); if (F.length > 4) F.shift(); }
export function pipeLand(S, f) { puff(S, f.x1, S.y, -f.side, 0.35 + 0.4 * f.q, false); S.x = f.x1; S.vx = -f.side * PIPE.drop; S.pump = { at: S.time, k: PIPE.quick * (0.4 + 0.6 * f.q) }; }
export const pipePump = S => (S.pump ? 1 + S.pump.k * Math.exp(-(S.time - S.pump.at) / 1.1) : 1);

export function pipeAim(S, ahead) {
  const p = pipeAt(S, ahead) && pipeAt(S, S.y + 1);
  if (!p) return null;
  const g = S.gates[S.next], most = p.half / reachOf(p);
  if (!g || g.y > p.y1 - 6 || !g.pipe) {
    if (g && g.y - S.y < 60) return null;
    const side = -(S.pipeSide || -(p.first || 1));
    return S.y > p.y1 - PIPE.ends * 1.6 || S.y < p.y0 + PIPE.ends * 0.7 ? p.x : p.x + side * most;
  }
  const far = pipeTop(p) - over(p, S.x) * g.pipe, left = (g.y - S.y) / Math.max(20, S.speed);
  if (left <= far / 56 + 0.16 + PIPE.air[1] * (p.high || 1) / 2) S.pipeFor = g.n;
  return p.x + (S.pipeFor === g.n && S.pipeSide !== g.pipe ? g.pipe * most : -g.pipe * most * 0.5);
}
