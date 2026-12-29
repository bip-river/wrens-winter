import { LAY as G } from './slalombeaverslay.js';
import { share } from './slalombeavers.js';

const { min, max, abs, sqrt, exp } = Math;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;

export const SURGE = { least: 0.25, from: 20, fast: 126, slow: 76, eases: 0.5, high: [7, 12.5], long: 1.15, sit: 0.34, rim: 2288, bowl: 3.4 };
export const LODGE = { x: 30.5, y: 2331, z: 10.2, r: 11.5, at: [31.2, 2331], slide: 23 };
const lodgeUp = (x, y) => LODGE.z * (1 - ((x - LODGE.x) ** 2 + (y - LODGE.y) ** 2) / LODGE.r ** 2);

const ENDS = new WeakMap();
export function endOf(S, calm = false) {
  if (!S.ended || !S.world) { ENDS.delete(S); return null; } let E = ENDS.get(S); if (E) return E;
  const k = share(S.world), v = max(30, S.speed || 0); E = { k, rides: !calm && k >= SURGE.least && !(S.down > 0) && !(S.air > 0), x: S.x, y: S.y, v, vx: clamp(S.vx || 0, -24, 24), high: lerp(...SURGE.high, k) }; ENDS.set(S, E);
  if (E.rides) { let e = 0; const y1 = LODGE.at[1] - LODGE.slide; while (down(E, e) < y1 && e < 6) e += 1 / 240; E.e1 = e; E.v1 = (down(E, e) - down(E, e - 0.02)) / 0.02; E.T = 2 * LODGE.slide / E.v1; E.y1 = down(E, e); }
  return E;
}
export function coming(S, calm = false) {
  if (S.ended || !S.world || calm || S.down > 0 || S.air > 0) return null; const v = max(40, S.speed || 0), e = (S.y - G.fin) / v, k = share(S.world); return e < -1.1 || k < SURGE.least ? null : { E: { k, rides: true, x: S.x, y: G.fin, v, vx: 0, high: lerp(...SURGE.high, k) }, e };
}
export const surgeAt = (E, e) => e < 0 ? E.y - SURGE.from + SURGE.fast * e : E.y - SURGE.from + SURGE.slow * e + (SURGE.fast - SURGE.slow) * SURGE.eases * (1 - exp(-e / SURGE.eases));
const STANDS = 54, SOFT = 5, long = E => E.high * SURGE.long + 1.5, seat = E => long(E) * sqrt(1 - (1 - SURGE.sit) ** 2);
const down = (E, e) => { const own = E.y + STANDS * e + (E.v - STANDS) * 0.35 * (1 - exp(-e / 0.35)), q = (surgeAt(E, e) - seat(E) - own) / SOFT; return own + SOFT * (q > 20 ? q : max(0, Math.log(1 + exp(q)) - 0.05)); };
const across = (E, y) => { const L = LODGE.at[1] - E.y, s = clamp((y - E.y) / L, 0, 1), m0 = E.vx / E.v * L, m1 = -0.10 * L, s2 = s * s, s3 = s2 * s; return E.x * (2 * s3 - 3 * s2 + 1) + m0 * (s3 - 2 * s2 + s) + LODGE.at[0] * (3 * s2 - 2 * s3) + m1 * (s3 - s2); };
const roofAt = E => { E.roof = 1e9; let e = E.e1; while (herAt(E, e).on !== 'lodge' && e < 9) e += 1 / 120; return e; };
export function herAt(E, e) {
  if (!E || !E.rides) return null; const q = clamp(e - E.e1, 0, E.T), y = e < E.e1 ? down(E, e) : E.y1 + E.v1 * (q - q * q / (2 * E.T)), x = across(E, y), v = e < E.e1 ? (down(E, e + 0.01) - down(E, e - 0.01)) / 0.02 : E.v1 * (1 - q / E.T), vx = (across(E, y + 0.5) - across(E, y - 0.5)) * v;
  const f = surgeAt(E, e), F = long(E), d = clamp((f - y) / F, 0, 1), sunk = SURGE.bowl * ss((y - SURGE.rim) / 16), wave = E.high * (1 - sqrt(1 - d * d)) * (1 - 0.35 * ss((y - SURGE.rim) / 24)) - sunk, roof = lodgeUp(x, y), m = clamp((roof - wave) / 5 + 0.5, 0, 1), z = f <= y ? 0 : lerp(wave, roof, m) + 5 * m * (1 - m) * 0.5;
  const l = e - (E.roof ??= roofAt(E)), sinks = l > 0 ? 1.15 * Math.sin(min(l * 7.2, Math.PI * 2)) * exp(-3.4 * l) : 0;
  return { x, y, z: max(z, -SURGE.bowl) - sinks, vx, v, on: f <= y ? 'snow' : m > 0.6 ? 'lodge' : 'wave', stop: max(0, e - E.e1), T: E.T, landed: l, lifts: clamp((f - y) / (F * 0.5), 0, 1) };
}

export const AREA = { x: 1, q: 2272, w: 99, h: 126, d: 1.5 };
const HEAVY = 42, DRAG = 0.011, THICK = 0.12, WET = 0.03, QUICK = 100, STEP = 1 / 120, CAP = 7;
export class Basin {
  constructor(nx, ny, d, bed, sink, dam) {
    const n = nx * ny; Object.assign(this, { nx, ny, d, n, bed, sink, dam, t: 0, late: 0 }); for (const k of ['h', 'foam', 'was', 'rx', 'ry', 'out']) this[k] = new Float32Array(n + nx + 1); for (const k of ['u', 'v', 'u2', 'v2']) this[k] = new Float32Array(n + 2 * nx + 1);
    this.over = new Float32Array(nx); this.flung = new Float32Array(nx); this.hit = new Float32Array(nx).fill(-1); this.most = 0; this.shows = new Float32Array(4 * n); this.goes = new Float32Array(4 * n);
  }
  clear() { for (const k of ['h', 'foam', 'u', 'v', 'u2', 'v2']) this[k].fill(0); this.hit.fill(-1); this.t = this.late = this.most = 0; }
  run(dt, flow) { this.over.fill(0); this.flung.fill(0); this.late = min(this.late + dt, 0.1); let k = 0; while (this.late >= STEP) { this.late -= STEP; this.t += STEP; this.step(STEP, flow ? flow(this.t) : null); k++; } if (k) { this.froths(k * STEP); this.soaks(k * STEP); } return k; }
  soaks(dt) { const { h, bed: b, n } = this, k = exp(-1.5 * dt); if (this.t > 0.9) for (let i = 0; i < n; i++) if (b[i] > 0.6 && h[i] > 0) h[i] *= k; }
  step(dt, F) {
    const { nx, ny, d, bed: b, h, u, v, u2, v2, rx, ry, out, sink, n } = this, k0 = dt / d;
    for (let i = 0; i < nx; i++) { const on = F && F.h > 0 && i >= F.x0 && i <= F.x1, e = on ? min(1, (min(i - F.x0, F.x1 - i) + 1) / 5) : 0; v[i] = on ? F.v * (0.6 + 0.4 * e) : 0; ry[i] = on ? v[i] * F.h * e : 0; }
    for (let j = 0, k = 0; j < ny; j++) for (let i = 0; i < nx; i++, k++) {
      if (i) { const l = k - 1, bl = b[l], br = b[k], s = bl > br ? bl : br, el = max(h[l] + bl, s), er = max(h[k] + br, s), hf = max(el, er) - s; if (hf < WET) u2[k] = 0; else {
        let a = u[k]; if (!a) a = 0.96 * (h[k] < WET && u[k - 1] > 0 ? u[k - 1] : h[l] < WET && u[k + 1] < 0 ? u[k + 1] : 0); const w = 0.25 * (v[l] + v[k] + v[l + nx] + v[k + nx]), m = 0.5 * (a + u[k - 1]), o = 0.5 * (a + u[k + 1]), ax = m > 0 && (o >= 0 || m > -o) ? m * (a - u[k - 1]) : o < 0 ? o * (u[k + 1] - a) : 0, ay = w * (w > 0 ? a - (j ? u[k - nx] : a) : (j < ny - 1 ? u[k + nx] : a) - a); u2[k] = clamp((a - k0 * (ax + ay + HEAVY * (er - el))) / (1 + dt * (DRAG * sqrt(a * a + w * w) / max(hf, 0.3) + THICK)), -QUICK, QUICK); } }
      if (j) { const l = k - nx, bl = b[l], br = b[k], s = bl > br ? bl : br, el = max(h[l] + bl, s), er = max(h[k] + br, s), hf = max(el, er) - s; if (hf < WET) v2[k] = 0; else {
        let a = v[k]; if (!a) a = 0.96 * (h[k] < WET && v[l] > 0 ? v[l] : h[l] < WET && v[k + nx] < 0 ? v[k + nx] : 0); const w = 0.25 * (u[l] + u[k] + u[l + 1] + u[k + 1]), m = 0.5 * (a + v[l]), o = 0.5 * (a + v[k + nx]), ay = m > 0 && (o >= 0 || m > -o) ? m * (a - v[l]) : o < 0 ? o * (v[k + nx] - a) : 0, ax = w * (w > 0 ? a - (i ? v[k - 1] : a) : (i < nx - 1 ? v[k + 1] : a) - a); v2[k] = clamp((a - k0 * (ax + ay + HEAVY * (er - el))) / (1 + dt * (DRAG * sqrt(a * a + w * w) / max(hf, 0.3) + THICK)), -QUICK, QUICK); } }
    }
    for (let i = 0; i < nx; i++) v2[i] = v[i]; this.u = u2; this.u2 = u; this.v = v2; this.v2 = v;
    out.fill(0); for (let k = 0; k < n; k++) { const i = k % nx; if (i) { const a = u2[k], l = k - 1, s = max(b[l], b[k]); if (a > 0) out[l] += rx[k] = a * clamp(h[l] + b[l] - s, 0, h[l]); else out[k] -= rx[k] = a * clamp(h[k] + b[k] - s, 0, h[k]); } else rx[k] = 0; if (k >= nx) { const a = v2[k], l = k - nx, s = max(b[l], b[k]); if (a > 0) out[l] += ry[k] = a * clamp(h[l] + b[l] - s, 0, h[l]); else out[k] -= ry[k] = a * clamp(h[k] + b[k] - s, 0, h[k]); } }
    for (let k = 0; k < n; k++) out[k] = out[k] * k0 > h[k] ? h[k] / (out[k] * k0) : 1; for (let k = 0; k < n; k++) { if (k % nx) rx[k] *= out[rx[k] > 0 ? k - 1 : k]; if (k >= nx) ry[k] *= out[ry[k] > 0 ? k - nx : k]; } rx[n] = 0; for (let i = 0; i < nx; i++) ry[n + i] = 0;
    for (let k = 0; k < n; k++) { const i = k % nx; h[k] = max(0, h[k] + k0 * (rx[k] - (i < nx - 1 ? rx[k + 1] : 0) + ry[k] - (k + nx < n ? ry[k + nx] : 0))); if (sink[k]) { if (h[k] > 0) this.over[i] += h[k]; h[k] = 0; } }
    for (let i = 0; i < nx; i++) { const j = this.dam[i]; if (!(j > 0)) continue; const k = j * nx + i, m = max(0, v2[k]) * h[k]; if (this.hit[i] < 0 && m > 28) this.hit[i] = this.t; if (m > this.most) this.most = m; for (let q = 0; q < 4; q++) { const c = k - q * nx, up = min(h[c], h[c] + b[c] - CAP); if (up > 0) { h[c] -= up; this.flung[i] += up; } } }
  }
  froths(dt) {
    const { nx, ny, d, h, bed: b, u, v, foam: f, was: w } = this, T = this.t, S = [0.31, 0.83], X = S.map((q, m) => Float32Array.from({ length: nx }, (_, i) => Math.sin(i * q + (m ? -3.1 : 1.9) * T + m))), Y = S.map((q, m) => Float32Array.from({ length: ny }, (_, j) => Math.cos(j * q * 0.8 - (m ? 6.3 : 3.7) * T + 2 * m))), ebb = 1.5 * dt * max(0, T - 2.8), less = 1 - ss((T - 3.4) / 1.3); w.set(f); const at = (x, y) => { x = clamp(x, 0, nx - 1.001); y = clamp(y, 0, ny - 1.001); const i = x | 0, j = y | 0, a = x - i, c = y - j, k = j * nx + i; return (w[k] * (1 - a) + w[k + 1] * a) * (1 - c) + (w[k + nx] * (1 - a) + w[k + nx + 1] * a) * c; };
    for (let j = 0, k = 0; j < ny; j++) for (let i = 0; i < nx; i++, k++) {
      if (h[k] < WET) { f[k] = 0; continue; } const a = 0.5 * (u[k] + (i < nx - 1 ? u[k + 1] : 0)), c = 0.5 * (v[k] + v[k + nx]), e = h[k] + b[k], ex = (i < nx - 1 && h[k + 1] > WET ? h[k + 1] + b[k + 1] : e) - (i && h[k - 1] > WET ? h[k - 1] + b[k - 1] : e), ey = (j < ny - 1 && h[k + nx] > WET ? h[k + nx] + b[k + nx] : e) - (j && h[k - nx] > WET ? h[k - nx] + b[k - nx] : e), steep = sqrt(ex * ex + ey * ey) / (2 * d), squeezed = max(0, -((i < nx - 1 ? u[k + 1] : 0) - u[k] + v[k + nx] - v[k]) / d), quick = sqrt(a * a + c * c);
      const fore = quick > 24 && (h[k + nx] <= WET || h[k + 2 * nx] <= WET || (i > 1 && (h[k - 1] <= WET || h[k - 2] <= WET) && a < -12) || (i < nx - 2 && (h[k + 1] <= WET || h[k + 2] <= WET) && a > 12)), more = (fore ? 10 : 0) + 7 * ss((steep - 0.35) / 0.7) + 5 * ss((squeezed - 4) / 10) + 0.5 * ss((quick - 40) / 40); const e1 = X[0][i] * Y[0][j], e2 = X[1][i] * Y[1][j], w1 = quick * (0.24 * e1 + 0.20 * e2), w2 = quick * (0.14 * X[1][i] * Y[0][j]); f[k] = clamp(at(i - (a + w1) * dt / d, j - (c + w2) * dt / d) + dt * more * less, 0, 1.2) * exp(-dt / (0.30 + 0.50 * f[k]) - ebb);
    }
  }
  settles(to, dt, rate) { const { h, bed: b, n } = this, k = 1 - exp(-rate * dt); for (let i = 0; i < n; i++) if (h[i] > WET && b[i] < to) h[i] = max(WET * 1.01, h[i] + (to - h[i] - b[i]) * k); }
  at(x, q) { const i = clamp(Math.floor((x - AREA.x) / this.d), 0, this.nx - 1), j = clamp(Math.floor((q - AREA.q) / this.d), 0, this.ny - 1); return j * this.nx + i; }
  up(x, q) { const k = this.at(x, q); return this.h[k] > WET ? this.h[k] + this.bed[k] : null; }
  show() {
    const { nx, ny, h, bed: b, foam, shows: A, goes: B, u, v, n, was: e } = this;
    for (let k = 0; k < n; k++) { if (h[k] > WET) { e[k] = h[k] + b[k]; continue; } const i = k % nx; let s = 0, c = 0, wet = 0; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const q = k + y * nx + x; if (i + x < 0 || i + x >= nx || q < 0 || q >= n || !(h[q] > WET)) continue; wet = 1; s += h[q] + b[q]; c++; } e[k] = wet ? min(s / c, max(b[k], s / c > b[k] + 0.5 && h[k] <= WET ? b[k] : s / c)) : b[k] > 0 ? 0 : b[k]; if (wet && b[k] >= s / c) e[k] = s / c; }
    for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i; if (h[k] > 0.9) continue; let s = 0, c = 0, wet = 0; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const q = k + y * nx + x, g = b[q] - b[k]; if (g > 1.2 || g < -1.2) continue; const m = (x ? 1 : 2) * (y ? 1 : 2); s += m * min(h[q], 1.5); c += m; if (h[q] > WET) wet++; } if (wet > 2) e[k] = b[k] + max(h[k] * 0.4, s / c); }
    for (let j = 0, k = 0; j < ny; j++) for (let i = 0; i < nx; i++, k++) { const l = i ? k - 1 : k, r = i < nx - 1 ? k + 1 : k, a = j ? k - nx : k, c = j < ny - 1 ? k + nx : k, o = 4 * k; let wet = h[k] > WET ? 1 : 0; if (!wet && (h[l] > WET || h[r] > WET || h[a] > WET || h[c] > WET)) wet = 0.5; A[o] = 0.5 * e[k] + 0.125 * (e[l] + e[r] + e[a] + e[c]); A[o + 1] = wet ? max(h[k], 0.2) : 0; A[o + 2] = foam[k] || (wet ? max(foam[l], foam[r], foam[a], foam[c]) : 0); A[o + 3] = b[k]; B[o] = 0.5 * (u[k] + (i < nx - 1 ? u[k + 1] : 0)); B[o + 1] = 0.5 * (v[k] + v[k + nx]); let c9 = 0; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const q = clamp(j + y, 0, ny - 1) * nx + clamp(i + x, 0, nx - 1); if (h[q] > 0.08) c9 += (x ? 1 : 2) * (y ? 1 : 2); } B[o + 2] = c9 / 16; }
  }
}
const DEEP = 7, crest = x => { const C = G.dams.find(q => q.home).c; let i = 1; while (i < C.length - 1 && C[i][0] < x) i++; const a = C[i - 1], b = C[i], y = lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); return y - 0.115 * (y - 2300) + 0.35; };
export function basinOf(map) {
  const { x: X0, q: Q0, w, h, d } = AREA, nx = Math.round(w / d), ny = Math.round(h / d), n = nx * ny, wet = new Float32Array(n), bed = new Float32Array(n), sink = new Uint8Array(n), dam = new Int16Array(nx).fill(-1), far = new Float32Array(n).fill(99);
  for (let k = 0; k < n; k++) { const x = X0 + (k % nx + 0.5) * d, q = Q0 + (Math.floor(k / nx) + 0.5) * d; let r = 0, g = 0, c = 0; for (const a of [-0.4, 0, 0.4]) for (const b of [-0.4, 0, 0.4]) { const m = map(x + a * d, q + b * d); r += m[0]; g += m[0] * m[1]; c++; } wet[k] = r / c; bed[k] = r > 0.01 ? -DEEP * g / r - 0.25 : 0; if (wet[k] > 0.5) far[k] = 0; }
  for (let p = 0; p < 2; p++) { for (let k = 0; k < n; k++) { if (k % nx) far[k] = min(far[k], far[k - 1] + d); if (k >= nx) far[k] = min(far[k], far[k - nx] + d); } for (let k = n - 1; k >= 0; k--) { if (k % nx < nx - 1) far[k] = min(far[k], far[k + 1] + d); if (k + nx < n) far[k] = min(far[k], far[k + nx] + d); } }
  for (let k = 0; k < n; k++) {
    const i = k % nx, j = Math.floor(k / nx), x = X0 + (i + 0.5) * d, q = Q0 + (j + 0.5) * d, c = crest(x); if (wet[k] <= 0.5) { const above = q < 2304 ? ss((44 - abs(x - 56)) / 12) : 0, bank = 1.5 + 0.5 * far[k], slope = max(0.35, 0.35 + 0.115 * (2300 - q)); bed[k] = lerp(bank, slope + (far[k] < 9 ? 0.7 : 0), above); }
    const r = 1 - ((x - LODGE.x) ** 2 + (q - LODGE.y + 0.5) ** 2) / 10.5 ** 2; if (r > 0) bed[k] = max(bed[k], -4 + 20 * sqrt(r)); if (abs(q - c) < 2.2) bed[k] = 1.1; if (q >= c + 2.2) { sink[k] = 1; bed[k] = -12; } if (q < c - 2.2 && x > 8 && x < 94) dam[i] = j;
  }
  return new Basin(nx, ny, d, bed, sink, dam);
}
export const FILL = { deep: [4.6, 7.4], quick: [80, 98], lasts: [0.24, 0.52], mouth: [26, 84], creek: [64, 78], runs: [2.2, 5.2], for: [1.6, 3.4] };
export const pours = E => t => {
  const { k } = E, col = x => Math.round((x - AREA.x) / AREA.d); if (E.rides) { const D = lerp(...FILL.lasts, k), on = ss(t / 0.05) * (1 - ss((t - D) / 0.8)), e = ss((t - D) / 0.9), h = max(lerp(...FILL.deep, k) * on, t < 4 ? 1.1 * (1 - ss((t - 2.5) / 1.5)) : 0); return h > 0.02 ? { x0: col(lerp(FILL.mouth[0], FILL.creek[0], e)), x1: col(lerp(FILL.mouth[1], FILL.creek[1], e)), h, v: lerp(lerp(...FILL.quick, k), 26, ss((t - D * 0.7) / 1)) } : null; }
  const D = lerp(...FILL.for, k), h = lerp(...FILL.runs, k) * ss(t / 0.3) * (1 - 0.8 * ss((t - D) / 1.4)) * (1 - ss((t - 5) / 1.5)); return h > 0.02 ? { x0: col(FILL.creek[0]), x1: col(FILL.creek[1]), h, v: lerp(36, 60, k) * (1 - 0.6 * ss((t - D) / 1.4)) } : null;
};
export const brim = k => (k >= 0.999 ? 0.12 : -lerp(4.6, 0.5, ss(k / 0.95)));
