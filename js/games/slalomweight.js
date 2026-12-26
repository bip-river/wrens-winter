const { abs, min, max, exp } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
export const LAND = {
  pull: 24, run: 0.46, back: 0.85, push: 46, most: [-0.24, 0.4], level: 0.12, cross: [4, 96],
  fall: 330, hop: 6.5, light: 0.5, heavy: 1.35, soon: 0.05, thump: 26,
};
export function makeLand({ high, slope, ...own }) {
  const K = { ...LAND, ...own }, D = 1.5, steep = slope || ((x, y) => [(high(x + D, y) - high(x - D, y)) / (2 * D), (high(x, y + D) - high(x, y - D)) / (2 * D)]);
  const fresh = W => Object.assign(W, { up: 0, gz: null, vz: null, load: 1, press: 0, grip: 1, top: 1 });
  function weigh(S, W, dt, ev = [], held = false) {
    const z = high(S.x, S.y), was = W.gz; W.gz = z; if (was == null || dt <= 0 || abs(z - was) > 6) { W.vz = null; W.up = 0; return; }
    const g = (z - was) / dt; if (W.vz == null) { W.vz = g; return; } let load = 0;
    if (W.up > 0) {
      W.vz -= K.fall * dt; W.up += (W.vz - g) * dt; if (W.up > K.hop) { W.up = K.hop; W.vz = min(W.vz, g); }
      if (W.up <= 0) { const hit = g - W.vz; W.up = 0; W.vz = g; W.press = max(W.press, min(1, hit / 95)); load = 1 + hit / 60; if (hit > K.thump) ev.push({ thump: hit }); }
    } else if (!held && g < W.vz - K.fall * dt) { W.vz -= K.fall * dt; W.up = max(1e-3, (W.vz - g) * dt); } else { load = 1 + (g - W.vz) / dt / K.fall; W.vz = g; if (load < 0) load = 0.8; }
    W.load += (clamp(load, 0, 2.2) - W.load) * min(1, dt / K.soon); W.press *= exp(-dt / 0.16);
    W.grip = W.load < 1 ? lerp(K.light, 1, W.load) : lerp(1, K.heavy, W.load - 1);
  }
  function run(S, W, dt, to = 1) {
    if (W.up > 0.05) return; const [gx, gy] = steep(S.x, S.y), fall = -gy - K.level, q = clamp(fall * (fall > 0 ? K.run : K.back), ...K.most);
    S.x = clamp(S.x - gx * K.pull * min(1.25, S.speed / 90) * dt, ...K.cross); if (q > 0) S.speed += K.push * q / K.run * dt; W.top += (to * (1 + q) - W.top) * min(1, dt / 0.09);
  }
  return { K, fresh, weigh, run, pull: (x, y, v = 90) => -steep(x, y)[0] * K.pull * min(1.25, v / 90), up: S => S.world.up || 0, off: S => (S.world.up || 0) > 0.6,
    knees: S => { const W = S.world, absorb = clamp(1.1 * max(W.press || 0, 0.85 * (W.load - 1.15)), 0, 1), ext = clamp(1.1 * (0.85 - W.load), 0, 1) * (1 - absorb); return absorb > 0.03 || ext > 0.03 ? { absorb, ext } : null; } };
}
export function sheet({ P, n, x0, y0, d }) {
  const rows = P.length / n, w = t => { const s = 1 - t; return [s * s * s / 6, (3 * t * t * t - 6 * t * t + 4) / 6, (3 * s * s * s - 6 * s * s + 4) / 6, t * t * t / 6]; };
  return (x, y) => { const u = clamp((x - x0) / d, 1, n - 2.001), v = clamp((y - y0) / d, 1, rows - 2.001), i = Math.floor(u), j = Math.floor(v), U = w(u - i), V = w(v - j); let s = 0; for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) s += V[b] * U[a] * P[(j + b - 1) * n + i + a - 1]; return s; };
}
