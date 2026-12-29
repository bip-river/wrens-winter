import { pose as P } from './slalomleopardbody.js';
const { PI, sin, cos, max, min } = Math, TAU = 2 * PI, mod = (a, n) => ((a % n) + n) % n, lerp = (a, b, t) => a + (b - a) * t, ss = t => { t = max(0, min(1, t)); return t * t * (3 - 2 * t); };
export const FEET = { hl: [0.00, 0.235, -0.01, -0.34, 0.17], hr: [0.055, 0.285, -0.03, -0.34, 0.20], fr: [0.455, 0.655, 0.09, 0.30, 0.20], fl: [0.555, 0.745, 0.12, 0.30, 0.24] };
const OTHER = { hl: 'hr', hr: 'hl', fr: 'fl', fl: 'fr' }, LEAD = 1;
const round = (L, ph) => { const n = L.length; let i = 0; while (i < n - 1 && L[i + 1][0] <= ph) i++; const at = j => { const k = mod(i + j, n), w = Math.floor((i + j) / n); return [L[k][0] + w, L[k][1]]; }, [a, b, c, d] = [-1, 0, 1, 2].map(at), h = c[0] - b[0], s = (ph - b[0]) / h, m0 = (c[1] - a[1]) / (c[0] - a[0]) * h, m1 = (d[1] - b[1]) / (d[0] - b[0]) * h, s2 = s * s, s3 = s2 * s; return (2 * s3 - 3 * s2 + 1) * b[1] + (s3 - 2 * s2 + s) * m0 + (3 * s2 - 2 * s3) * c[1] + (s3 - s2) * m1; };
const HIP = [[0.03, 0.47], [0.15, 0.475], [0.27, 0.60], [0.38, 0.665], [0.48, 0.665], [0.60, 0.68], [0.72, 0.665], [0.88, 0.57]], SHO = [[0.03, 0.56], [0.15, 0.635], [0.27, 0.70], [0.38, 0.685], [0.48, 0.575], [0.60, 0.475], [0.72, 0.50], [0.88, 0.565]];
const LONG = [[0.05, 0.655], [0.16, 0.745], [0.28, 0.83], [0.40, 0.83], [0.52, 0.765], [0.66, 0.68], [0.80, 0.60], [0.92, 0.60]], ARCH = [[0.04, 0.115], [0.15, 0.03], [0.28, -0.045], [0.40, -0.04], [0.54, 0.015], [0.68, 0.085], [0.82, 0.145], [0.93, 0.145]], NECK = [[0.05, -0.10], [0.20, -0.34], [0.34, -0.38], [0.50, -0.12], [0.64, 0.12], [0.80, 0.02]];
export function bound(ph, { stride = 3.6, how = 1, hop = 0, low = 0, roll = 0, bend = 0, head = -0.06, when = ph, foot = -1 } = {}) {
  ph = mod(ph, 1); const fly = (ph > 0.285 && ph < 0.455 ? sin(PI * (ph - 0.285) / 0.17) : 0) * hop, mid = 0.555 - low, g = (L, a) => a + (round(L, ph) - a) * how, L = g(LONG, 0.745), hu = g(HIP, mid) - low * (how) * 0.8 + fly, su = g(SHO, mid + 0.02) - low * how + fly, o = { hip: [-0.03 - L / 2, hu], sho: [-0.03 + L / 2, su], arch: g(ARCH, 0.03), neck: g(NECK, -0.1), head, ears: 0.35, roll, bend: bend + 0.30 * how * sin(TAU * ph + 0.4), wide: 0.95 + 0.32 * how * max(0, cos(TAU * (ph - 0.42))) };
  for (const [n, [a0, b0, at0, joint, high0]] of Object.entries(FEET)) {
    const m = FEET[OTHER[n]], x = (1 + foot * LEAD) / 2, a = lerp(a0, m[0], x), b = lerp(b0, m[1], x), at = lerp(at0, m[2], x), high = lerp(high0, m[4], x);
    const hind = n[0] === 'h', j = hind ? joint + (o.hip[0] + 0.40) : joint + (o.sho[0] - 0.345), s = mod(ph - a, 1), st = b - a, f0 = j + at + st * stride / 2, f1 = j + at - st * stride / 2;
    if (s < st) { const k = s / st; o[n] = [lerp(f0, f1, k), 0, ss((k - 0.55) / 0.45) * (hind ? 0.75 : 0.55), 1]; }
    else {
      const k = (s - st) / (1 - st), e = k * k * (3 - 2 * k), out = sin(PI * k); const back = f1 - 0.10 * sin(PI * min(1, k * 2.4)) * (k < 0.42);
      o[n] = [lerp(back, f0, e) + 0.05 * sin(PI * max(0, (k - 0.6) / 0.4)), fly + high * how * out ** 0.9 + (hind ? 0.10 : 0.05) * how * sin(PI * min(1, k * 1.6)) ** 2, (hind ? 0.75 : 0.55) * (1 - ss(k / 0.35)) + (hind ? 0.95 : 1.65) * how * sin(PI * min(1, k * 1.08)) ** 1.3 * (1 - ss((k - 0.72) / 0.28)), 0];
    }
  }
  o.tail = [0.12 + 0.50 * how * sin(TAU * (ph + 0.02)) + 1.5 * low, 0.01 + 0.07 * how * cos(TAU * (ph + 0.05)) - 0.25 * low, -1.25 * bend, 0.30, 0.14]; o.wave = [0.26, TAU * ph * 1 + 0.6];
  const p = P(o); p.sway = [0.34, when * 4.2]; return p;
}
