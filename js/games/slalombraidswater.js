export const FLOW = { dx: 0.7, n: 72, fps: 30, side: 29, rise: 0.34, bank: 0.62, pull: 200, deep: 0.7, near: 4.2, first: 0.07 };

export function surge({ high, out, on, lasts, beat = 0, falls = 0 }) {
  const { dx, n, fps, side, rise, bank, pull: G } = FLOW, frames = Math.round(lasts * fps), sub = 12, dt = 1 / fps / sub, k = dt / dx;
  const b = Float64Array.from({ length: n }, (_, i) => { const d = side - (i + 0.5) * dx; return d > 0 ? -rise * d : -bank * d; });
  let h = new Float64Array(n), q = new Float64Array(n), h2 = new Float64Array(n), q2 = new Float64Array(n);
  const deep = new Float32Array(n * frames), fast = new Float32Array(n * frames), foam = new Float32Array(n * frames), wet = new Float32Array(n * frames), edge = new Float32Array(frames), brim = new Float32Array(frames);
  const F = [0, 0], flux = (hl, ul, hr, ur) => {
    const cl = Math.sqrt(G * hl), cr = Math.sqrt(G * hr), sl = Math.min(ul - cl, ur - cr, 0), sr = Math.max(ul + cl, ur + cr, 0); if (sr - sl < 1e-6) { F[0] = F[1] = 0; return; }
    const w = 1 / (sr - sl), a = hl * ul, c = hr * ur; F[0] = (sr * a - sl * c + sl * sr * (hr - hl)) * w; F[1] = (sr * (a * ul + 0.5 * G * hl * hl) - sl * (c * ur + 0.5 * G * hr * hr) + sl * sr * (c - a)) * w;
  };
  const lerp = (a, c, t) => a + (c - a) * t, ss = (a, c, v) => { const t = Math.max(0, Math.min(1, (v - a) / (c - a))); return t * t * (3 - 2 * t); };
  for (let f = 0; f < frames; f++) {
    const t = f / fps, up = ss(0, 0.1, t) * ss(on, on * 0.6, t), hs = high * up * (beat ? 1 - falls * (0.5 - 0.5 * Math.cos(2 * Math.PI * Math.max(0, t - 0.35) / beat)) : 1), us = up > 0.05 ? out * up * (beat && Math.sin(2 * Math.PI * Math.max(0, t - 0.35) / beat) > 0 ? 0.1 : 1) : -20;
    for (let s = 0; s < sub; s++) {
      for (let i = 0; i < n; i++) {
        const hc = h[i], uc = hc > 0.004 ? q[i] / Math.max(hc, 0.02) : 0, B = b[i]; let r0 = 0, r1 = 0;
        for (const e of [-1, 1]) {
          const j = i + e; let hn, un, bn;
          if (j < 0) { hn = hs; un = us; bn = B; } else if (j >= n) { hn = hc; un = -uc; bn = B; } else { hn = h[j]; un = hn > 0.004 ? q[j] / Math.max(hn, 0.02) : 0; bn = b[j]; }
          const top = Math.max(B, bn), hl = Math.max(0, hc + B - top), hr = Math.max(0, hn + bn - top);
          if (e > 0) { flux(hl, uc, hr, un); r0 -= F[0]; r1 -= F[1] - 0.5 * G * hl * hl; } else { flux(hr, un, hl, uc); r0 += F[0]; r1 += F[1] - 0.5 * G * hl * hl; }
        }
        const a = Math.max(0, hc + k * r0); let m = q[i] + k * r1; const snow = b[i] > 0;
        if (a < 0.004) m = 0; else { m /= 1 + dt * (snow ? 0.9 : 0.06) * (1 + 0.6 * Math.abs(m) / a / 40) / Math.max(a, 0.12); m = Math.max(-110 * a, Math.min(110 * a, m)); }
        h2[i] = Math.max(0, a - (snow ? 1.1 : 0.1) * dt); q2[i] = m;
      }
      [h, h2] = [h2, h]; [q, q2] = [q2, q];
    }
    const ends = ss(lasts, lasts - 0.5, t); let far = 0, over = 0, front = -1; for (let i = 0; i < n; i++) if (h[i] > 0.05) front = i;
    for (let i = 0; i < n; i++) {
      const c = f * n + i, u = h[i] > 0.03 ? q[i] / h[i] : 0, run = Math.abs(u), dampened = f ? wet[c - n] : 0;
      deep[c] = h[i] * ends; fast[c] = u; if (deep[c] > 0.12) far = (i + 1) * dx; if (deep[c] > FLOW.deep) over = (i + 1) * dx;
      const x = Math.max(0, Math.min(n - 1.001, i - u / fps / dx)), k = Math.floor(x), was = f ? lerp(foam[c - i - n + k], foam[c - i - n + k + 1], x - k) : 0;
      const made = h[i] > 0.05 ? ss(5.5, 0.5, front - i) * ss(6, 34, u) * 11 + ss(0.5, 0, h[i]) * ss(20, 60, run) * (u > 0 ? 2.6 : 1.5) + (i && i < n - 1 ? ss(0.10, 0.36, (h[i - 1] - h[i + 1]) / 2) * ss(2, 16, u) * 3 : 0) : 0;
      foam[c] = h[i] > 0.02 ? Math.min(1, was * Math.exp(-1 / fps / 0.8) + made * ends / fps) : was * 0.9; wet[c] = Math.max(dampened * Math.exp(-1 / fps / 2.6), ss(0.02, 0.08, h[i]));
    }
    edge[f] = far; brim[f] = over;
  }
  return { n, frames, lasts, deep, fast, foam, wet, edge, brim };
}
export function waterAt(W, d, t) {
  const f = (t + FLOW.first * Math.max(0, 1 - Math.abs(d) / FLOW.near)) * FLOW.fps, c = Math.max(FLOW.near, Math.abs(d)) / FLOW.dx - 0.5; if (t < 0 || f >= W.frames - 1 || c >= W.n - 1) return null;
  const a = Math.floor(f), i = Math.max(0, Math.floor(c)), p = f - a, q = Math.max(0, c - i), at = A => { const o = a * W.n + i, m = A[o] + (A[o + 1] - A[o]) * q, e = A[o + W.n] + (A[o + W.n + 1] - A[o + W.n]) * q; return m + (e - m) * p; };
  return { h: at(W.deep), u: at(W.fast) };
}
