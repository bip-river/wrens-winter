
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const MAX = 560;
const FAR = -1e6;

let N = 0, Z, NX, NY, NZ, C, G, IMG = null, cv = null, cg = null;
const need = n => {
  if (n <= N) return;
  N = n; Z = new Float32Array(n); NX = new Float32Array(n); NY = new Float32Array(n); NZ = new Float32Array(n);
  C = new Uint32Array(n); G = new Uint8Array(n);
};
export const rgb = hex => parseInt(hex.slice(1), 16);
export const mixc = (a, b, k) => {
  const f = s => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k);
  return (f(16) << 16) | (f(8) << 8) | f(0);
};
export const canDraw = () => {
  if (cg) return true;
  cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(8, 8) : (typeof document !== 'undefined' && document.createElement ? document.createElement('canvas') : null);
  cg = cv && cv.getContext ? cv.getContext('2d') : null;
  if (!cg || !cg.createImageData) { cg = null; return false; }
  return true;
};

export class Rig {
  constructor(tilt = 0.3) { this.parts = []; this.set(tilt); }
  set(tilt) { this.ct = Math.cos(tilt); this.st = Math.sin(tilt); this.parts.length = 0; }
  see(p) { return [p[0], p[1] * this.ct - p[2] * this.st, p[1] * this.st + p[2] * this.ct]; }
  limb(a, b, ra, rb, paint, o = {}) { this.parts.push({ k: 0, a: this.see(a), b: this.see(b), wa: a, wb: b, ra, rb, paint, gloss: o.gloss || 0, puff: o.puff || 0, deep: o.deep || 0, ref: o.ref ? this.see(o.ref) : null, cast: o.cast !== false, snap: o.snap || 0 }); }
  egg(c, ax, ay, az, paint, o = {}) { this.parts.push({ k: 1, c: this.see(c), wc: c, ax: this.see(ax), ay: this.see(ay), az: this.see(az), paint, gloss: o.gloss || 0, cast: o.cast !== false, snap: o.snap || 0, r: o.r || Math.max(Math.hypot(...ax), Math.hypot(...ay), Math.hypot(...az)) }); }
  plank(rows, top, base, o = {}) { this.parts.push({ k: 2, rows: rows.map(([l, r, t]) => [this.see(l), this.see(r), t]), w: rows, top, base, gloss: o.gloss || 0, cast: o.cast !== false }); }

  skin(rows, paint, o = {}) {
    const f = o.fine || 3, n = o.n || 20, R = [], at = (i, k) => rows[Math.max(0, Math.min(rows.length - 1, i))][k];
    const curve = (i, u, k) => { const a = at(i - 1, k), b = at(i, k), c = at(i + 1, k), d = at(i + 2, k); return [0, 1, 2].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u)); };
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < f; j++) R.push([curve(i, j / f, 'c'), curve(i, j / f, 'x'), curve(i, j / f, 'z')]);
    const e = rows[rows.length - 1]; R.push([e.c, e.x, e.z]);
    const W = R.map(([c, x, z]) => { const P = []; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, co = Math.cos(a), si = Math.sin(a); P.push([c[0] + x[0] * co + z[0] * si, c[1] + x[1] * co + z[1] * si, c[2] + x[2] * co + z[2] * si]); } return P; });
    this.parts.push({ k: 3, W, V: W.map(P => P.map(p => this.see(p))), n, paint, gloss: o.gloss || 0, cast: o.cast !== false });
  }

  draw(g, u, light, o = {}) {
    if (!this.parts.length || !canDraw()) return false;
    const m = g.getTransform ? g.getTransform() : { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
    const kx = Math.hypot(m.a, m.b) || 1, ky = Math.hypot(m.c, m.d) || 1, flat = Math.abs(m.b) + Math.abs(m.c) < 1e-6 && m.a > 0 && m.d > 0;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const box = (x, y, r) => { if (x - r < x0) x0 = x - r; if (x + r > x1) x1 = x + r; if (y - r < y0) y0 = y - r; if (y + r > y1) y1 = y + r; };
    for (const p of this.parts) {
      if (p.k === 0) { box(p.a[0], p.a[1], p.ra); box(p.b[0], p.b[1], p.rb); }
      else if (p.k === 1) box(p.c[0], p.c[1], p.r);
      else if (p.k === 3) { for (const P of p.V) for (const q of P) box(q[0], q[1], 0.02); }
      else for (const [l, r] of p.rows) { box(l[0], l[1], 0.05); box(r[0], r[1], 0.05); }
    }
    const began = typeof performance !== 'undefined' ? performance.now() : 0;
    const dots = u * kx;
    let ss = o.fine || (dots < 10 ? 3 : 2);
    let R = dots * ss;
    const big = Math.max(x1 - x0, y1 - y0) * R + 4 * ss;
    if (big > MAX) R *= MAX / big;
    if (this.slow > 9) R *= 0.72;
    const eff = R / ss;
    const fx = flat ? m.e : 0, fy = flat ? m.f : 0, same = flat && Math.abs(eff - dots) < 1e-6;
    let px = Math.floor(fx + x0 * eff) - 1, py = Math.floor(fy + y0 * eff) - 1;
    const w = Math.ceil(fx + x1 * eff) + 2 - px, h = Math.ceil(fy + y1 * eff) + 2 - py, W = w * ss, H = h * ss;
    if (!(w > 0 && h > 0) || W * H > MAX * MAX * 1.4) return false;
    const ox = (fx - px) * ss, oy = (fy - py) * ss;
    need(W * H); Z.fill(FAR, 0, W * H);
    for (const p of this.parts) p.hi = p.k === 0 ? Math.max(p.a[2] + p.ra, p.b[2] + p.rb) : p.k === 1 ? p.c[2] + p.r : p.k === 3 ? Math.max(...p.V.map(P => Math.max(...P.map(q => q[2])))) : p.rows[0][0][2];
    for (const p of [...this.parts].sort((a, b) => !!a.snap - !!b.snap || b.hi - a.hi)) (p.k === 0 ? limb : p.k === 1 ? egg : p.k === 3 ? skin : plank)(p, R, ox, oy, W, H);
    let page = cv, pg = cg;
    if (o.kept) { page = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }); pg = page.getContext('2d'); }
    if (!IMG || IMG.width !== w || IMG.height !== h) {
      if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }
      IMG = cg.createImageData(w, h);
    }
    if (o.water) o.water.oy = oy;
    light3(this, light, o, R, W, H, w, h, ss, IMG.data);
    pg.clearRect(0, 0, page.width, page.height); pg.putImageData(IMG, 0, 0);
    g.save();
    if (same) { g.setTransform(1, 0, 0, Math.abs(ky / kx), 0, fy * (1 - ky / kx)); g.imageSmoothingEnabled = ky !== kx; g.drawImage(page, 0, 0, w, h, px, py, w, h); }
    else { g.imageSmoothingEnabled = true; const s = u / eff; g.drawImage(page, 0, 0, w, h, (px - fx) * s, (py - fy) * s, w * s, h * s); }
    g.restore();
    if (began) { const ms = Math.min(40, performance.now() - began); this.slow = this.slow == null ? 0 : this.slow > 9 ? Math.max(9.01, this.slow) : this.slow + (ms - this.slow) * 0.015; }
    return true;
  }

  shadow(g, u, sx, sy, up = 0) {
    const at = p => [p[0] + sx * (p[2] + up), p[1] + sy * (p[2] + up)];
    const round = (x, y, r) => { g.moveTo((x + r) * u, y * u); g.arc(x * u, y * u, r * u, 0, Math.PI * 2); };
    const poly = ps => {
      let a = 0; for (let i = 0; i < ps.length; i++) { const p = ps[i], q = ps[(i + 1) % ps.length]; a += p[0] * q[1] - q[0] * p[1]; }
      if (a < 0) ps.reverse();
      g.moveTo(ps[0][0] * u, ps[0][1] * u); for (let i = 1; i < ps.length; i++) g.lineTo(ps[i][0] * u, ps[i][1] * u); g.closePath();
    };
    for (const p of this.parts) {
      if (!p.cast) continue;
      if (p.k === 0) {
        const a = at(p.wa), b = at(p.wb), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
        round(a[0], a[1], p.ra); round(b[0], b[1], p.rb);
        if (d > 1e-3) { const nx = -dy / d, ny = dx / d; poly([[a[0] + nx * p.ra, a[1] + ny * p.ra], [b[0] + nx * p.rb, b[1] + ny * p.rb], [b[0] - nx * p.rb, b[1] - ny * p.rb], [a[0] - nx * p.ra, a[1] - ny * p.ra]]); }
      } else if (p.k === 1) { const c = at(p.wc); round(c[0], c[1], p.r * 0.92); }
      else if (p.k === 3) { for (let i = 1; i < p.W.length; i++) poly(hull([...p.W[i - 1], ...p.W[i]].map(at))); }
      else { const L = p.w.map(r => at(r[0])), Rr = p.w.map(r => at(r[1])); poly(L.concat(Rr.reverse())); }
    }
  }
}

const put = (i, z, nx, ny, nz, c, gl) => { Z[i] = z; NX[i] = nx; NY[i] = ny; NZ[i] = nz; C[i] = c; G[i] = gl; };

function topAt(x, y, R, ox, oy, W, H) {
  const i = Math.round(ox + x * R), j = Math.round(oy + y * R);
  return i >= 0 && j >= 0 && i < W && j < H ? Z[j * W + i] : FAR;
}

function limb(p, R, ox, oy, W, H) {
  let { a, b } = p; const { ra, rb, paint } = p, gl = p.gloss * 255;
  if (p.snap) { a = [...a]; b = [...b]; const za = topAt(a[0], a[1], R, ox, oy, W, H), zb = topAt(b[0], b[1], R, ox, oy, W, H); if (za > a[2] - ra * 0.5) a[2] = za + ra * p.snap; if (zb > b[2] - rb * 0.5) b[2] = zb + rb * p.snap; }
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], rr = ra - rb;
  const m0 = bx * bx + by * by + bz * bz, m2 = -bz, d2 = m0 - rr * rr, k2 = d2 - m2 * m2, len = Math.sqrt(m0) || 1e-6;
  const ax0 = bx / len, ay0 = by / len, az0 = bz / len;
  const X0 = Math.max(0, Math.floor(ox + Math.min(a[0] - ra, b[0] - rb) * R)), X1 = Math.min(W - 1, Math.ceil(ox + Math.max(a[0] + ra, b[0] + rb) * R));
  const Y0 = Math.max(0, Math.floor(oy + Math.min(a[1] - ra, b[1] - rb) * R)), Y1 = Math.min(H - 1, Math.ceil(oy + Math.max(a[1] + ra, b[1] + rb) * R));
  const wide = Math.max(ra, rb) * R * Math.hypot(bx, by) / (Math.abs(by) || 1) + 1.5;
  const top = p.snap ? 1e6 : p.hi, ref = p.ref; let rl = 1; if (ref) rl = Math.hypot(ref[0], ref[1], ref[2]) || 1;
  for (let j = Y0; j <= Y1; j++) {
    const oay = (j + 0.5 - oy) / R - a[1], row = j * W;
    let i0 = X0, i1 = X1;
    if (Math.abs(by) > 1e-3) { const mx = ox + (a[0] + bx * oay / by) * R; i0 = Math.max(X0, Math.floor(mx - wide)); i1 = Math.min(X1, Math.ceil(mx + wide)); }
    for (let i = i0; i <= i1; i++) {
      if (Z[row + i] >= top) continue;
      const oax = (i + 0.5 - ox) / R - a[0];
      const m1 = bx * oax + by * oay, m5 = oax * oax + oay * oay;
      let z = FAR, nx = 0, ny = 0, nz = 1, tt = 0, hit = false;
      if (d2 > 1e-6 && k2 > 1e-7) {
        const k1 = -m1 * m2 + m2 * rr * ra, k0 = d2 * m5 - m1 * m1 + m1 * rr * ra * 2 - m0 * ra * ra, h = k1 * k1 - k0 * k2;
        if (h < 0) continue;
        const t = (-Math.sqrt(h) - k1) / k2, y = m1 - ra * rr + t * m2;
        if (y > 0 && y < d2) {
          hit = true; z = a[2] - t; tt = y / d2;
          nx = d2 * oax - bx * y; ny = d2 * oay - by * y; nz = d2 * -t - bz * y;
          const n = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz); nx *= n; ny *= n; nz *= n;
        }
      }
      if (!hit) {
        const h1 = ra * ra - m5, qx = oax - bx, qy = oay - by, h2 = rb * rb - qx * qx - qy * qy;
        if (h1 < 0 && h2 < 0) continue;
        if (h1 >= 0) { const s = Math.sqrt(h1); z = a[2] + s; nx = oax / ra; ny = oay / ra; nz = s / ra; tt = 0; }
        if (h2 >= 0) { const s = Math.sqrt(h2); if (b[2] + s > z) { z = b[2] + s; nx = qx / rb; ny = qy / rb; nz = s / rb; tt = 1; } }
      }
      const o = row + i;
      if (z <= Z[o]) continue;
      const c = paint(tt, ref ? (nx * ref[0] + ny * ref[1] + nz * ref[2]) / rl : 0);
      if (c < 0) continue;
      if (p.puff) {
        const q = Math.sin((tt * p.puff) * Math.PI * 2) * p.deep;
        nx += ax0 * q; ny += ay0 * q; nz += az0 * q; const n = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz); nx *= n; ny *= n; nz *= n;
      }
      put(o, z, nx, ny, nz, c, gl);
    }
  }
}

function egg(p, R, ox, oy, W, H) {
  const { ax, ay, az, paint } = p, gl = p.gloss * 255; let c = p.c;
  if (p.snap) { const z = topAt(c[0], c[1], R, ox, oy, W, H); if (z > c[2] - p.r * 0.5) c = [c[0], c[1], z + p.r * p.snap]; }
  const la = ax[0] ** 2 + ax[1] ** 2 + ax[2] ** 2, lb = ay[0] ** 2 + ay[1] ** 2 + ay[2] ** 2, lc = az[0] ** 2 + az[1] ** 2 + az[2] ** 2;
  const A0 = ax[0] / la, A1 = ax[1] / la, A2 = ax[2] / la, B0 = ay[0] / lb, B1 = ay[1] / lb, B2 = ay[2] / lb, C0 = az[0] / lc, C1 = az[1] / lc, C2 = az[2] / lc;
  const qa = A2 * A2 + B2 * B2 + C2 * C2, top = p.snap ? 1e6 : p.hi;
  const rx = Math.sqrt(ax[0] ** 2 + ay[0] ** 2 + az[0] ** 2), ry = Math.sqrt(ax[1] ** 2 + ay[1] ** 2 + az[1] ** 2);
  const X0 = Math.max(0, Math.floor(ox + (c[0] - rx) * R)), X1 = Math.min(W - 1, Math.ceil(ox + (c[0] + rx) * R));
  const Y0 = Math.max(0, Math.floor(oy + (c[1] - ry) * R)), Y1 = Math.min(H - 1, Math.ceil(oy + (c[1] + ry) * R));
  for (let j = Y0; j <= Y1; j++) {
    const dy = (j + 0.5 - oy) / R - c[1], row = j * W;
    for (let i = X0; i <= X1; i++) {
      if (Z[row + i] >= top) continue;
      const dx = (i + 0.5 - ox) / R - c[0];
      const e0 = A0 * dx + A1 * dy, e1 = B0 * dx + B1 * dy, e2 = C0 * dx + C1 * dy;
      const qb = A2 * e0 + B2 * e1 + C2 * e2, qc = e0 * e0 + e1 * e1 + e2 * e2 - 1, h = qb * qb - qa * qc;
      if (h < 0) continue;
      const dz = (-qb + Math.sqrt(h)) / qa, z = c[2] + dz, o = row + i;
      if (z <= Z[o]) continue;
      const x = e0 + A2 * dz, y = e1 + B2 * dz, w = e2 + C2 * dz, col = paint(x, y, w);
      if (col < 0) continue;
      let nx = A0 * x + B0 * y + C0 * w, ny = A1 * x + B1 * y + C1 * w, nz = A2 * x + B2 * y + C2 * w;
      const n = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
      put(o, z, nx * n, ny * n, nz * n, col, gl);
    }
  }
}

function hull(P) {
  P.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = Q => { const h = []; for (const p of Q) { while (h.length > 1) { const a = h[h.length - 2], b = h[h.length - 1]; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break; h.pop(); } h.push(p); } h.pop(); return h; };
  return half(P).concat(half(P.reverse()));
}

function skin(p, R, ox, oy, W, H) {
  const { V, n, paint } = p, gl = p.gloss * 255, m = V.length, N3 = [];
  for (let i = 0; i < m; i++) for (let k = 0; k < n; k++) {
    const a = V[Math.max(0, i - 1)][k], b = V[Math.min(m - 1, i + 1)][k], c = V[i][(k + n - 1) % n], d = V[i][(k + 1) % n];
    const tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2], sx = d[0] - c[0], sy = d[1] - c[1], sz = d[2] - c[2];
    let nx = sy * tz - sz * ty, ny = sz * tx - sx * tz, nz = sx * ty - sy * tx; const l = Math.hypot(nx, ny, nz) || 1;
    N3.push([nx / l, ny / l, nz / l]);
  }
  let out = 0; for (let k = 0; k < n; k++) { const i = m >> 1, q = V[i][k], o = V[i][(k + (n >> 1)) % n], v = N3[i * n + k]; out += (q[0] - o[0]) * v[0] + (q[1] - o[1]) * v[1] + (q[2] - o[2]) * v[2]; }
  if (out < 0) for (const v of N3) { v[0] = -v[0]; v[1] = -v[1]; v[2] = -v[2]; }
  const tri = (ia, ka, ib, kb, ic, kc) => {
    const A = V[ia][ka % n], B = V[ib][kb % n], D = V[ic][kc % n], na = N3[ia * n + ka % n], nb = N3[ib * n + kb % n], nd = N3[ic * n + kc % n];
    if (na[2] <= 0 && nb[2] <= 0 && nd[2] <= 0) return;
    const x0 = ox + A[0] * R, y0 = oy + A[1] * R, x1 = ox + B[0] * R, y1 = oy + B[1] * R, x2 = ox + D[0] * R, y2 = oy + D[1] * R, area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (Math.abs(area) < 1e-6) return;
    const X0 = Math.max(0, Math.floor(Math.min(x0, x1, x2))), X1 = Math.min(W - 1, Math.ceil(Math.max(x0, x1, x2))), Y0 = Math.max(0, Math.floor(Math.min(y0, y1, y2))), Y1 = Math.min(H - 1, Math.ceil(Math.max(y0, y1, y2)));
    for (let j = Y0; j <= Y1; j++) for (let i = X0; i <= X1; i++) {
      const X = i + 0.5, Y = j + 0.5, a = ((x1 - X) * (y2 - Y) - (x2 - X) * (y1 - Y)) / area, b = ((x2 - X) * (y0 - Y) - (x0 - X) * (y2 - Y)) / area, c = 1 - a - b;
      if (a < -1e-4 || b < -1e-4 || c < -1e-4) continue;
      const z = A[2] * a + B[2] * b + D[2] * c, o = j * W + i;
      if (z <= Z[o]) continue;
      const g = (ka * a + kb * b + kc * c) / n * Math.PI * 2, col = paint((ia * a + ib * b + ic * c) / (m - 1), Math.cos(g), Math.sin(g));
      if (col < 0) continue;
      let nx = na[0] * a + nb[0] * b + nd[0] * c, ny = na[1] * a + nb[1] * b + nd[1] * c, nz = na[2] * a + nb[2] * b + nd[2] * c; const l = Math.hypot(nx, ny, nz) || 1;
      put(o, z, nx / l, ny / l, nz / l, col, gl);
    }
  };
  for (let i = 1; i < m; i++) for (let k = 0; k < n; k++) { tri(i - 1, k, i - 1, k + 1, i, k + 1); tri(i - 1, k, i, k + 1, i, k); }
}

function plank(p, R, ox, oy, W, H) {
  const gl = p.gloss * 255, tri = (A, B, Cc, ta, tb, tc, va, vb, vc) => {
    const x0 = ox + A[0] * R, y0 = oy + A[1] * R, x1 = ox + B[0] * R, y1 = oy + B[1] * R, x2 = ox + Cc[0] * R, y2 = oy + Cc[1] * R;
    const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (Math.abs(area) < 1e-6) return;
    let nx = (B[1] - A[1]) * (Cc[2] - A[2]) - (B[2] - A[2]) * (Cc[1] - A[1]), ny = (B[2] - A[2]) * (Cc[0] - A[0]) - (B[0] - A[0]) * (Cc[2] - A[2]), nz = (B[0] - A[0]) * (Cc[1] - A[1]) - (B[1] - A[1]) * (Cc[0] - A[0]);
    const up = nz > 0, n = (up ? 1 : -1) / (Math.hypot(nx, ny, nz) || 1); nx *= n; ny *= n; nz *= n;
    const X0 = Math.max(0, Math.floor(Math.min(x0, x1, x2))), X1 = Math.min(W - 1, Math.ceil(Math.max(x0, x1, x2))), Y0 = Math.max(0, Math.floor(Math.min(y0, y1, y2))), Y1 = Math.min(H - 1, Math.ceil(Math.max(y0, y1, y2)));
    const paint = up ? p.top : p.base;
    for (let j = Y0; j <= Y1; j++) for (let i = X0; i <= X1; i++) {
      const X = i + 0.5, Y = j + 0.5;
      const a = ((x1 - X) * (y2 - Y) - (x2 - X) * (y1 - Y)) / area, b = ((x2 - X) * (y0 - Y) - (x0 - X) * (y2 - Y)) / area, c = 1 - a - b;
      if (a < -1e-4 || b < -1e-4 || c < -1e-4) continue;
      const z = A[2] * a + B[2] * b + Cc[2] * c, o = j * W + i;
      if (z <= Z[o]) continue;
      const col = paint(va * a + vb * b + vc * c, ta * a + tb * b + tc * c);
      if (col < 0) continue;
      put(o, z, nx, ny, nz, col, gl);
    }
  };
  for (let i = 1; i < p.rows.length; i++) {
    const [l0, r0, t0] = p.rows[i - 1], [l1, r1, t1] = p.rows[i];
    tri(l0, r0, r1, t0, t0, t1, -1, 1, 1); tri(l0, r1, l1, t0, t1, t1, -1, 1, -1);
  }
}

function light3(rig, light, o, R, W, H, w, h, ss, out) {
  const L = Math.hypot(light.x, light.y, light.z) || 1, power = clamp(L, 0, 1);
  const v = rig.see([light.x / L, light.y / L, light.z / L]), lx = v[0], ly = v[1], lz = v[2];
  const sun = o.sun ?? 0xfff1d6, dim = o.dim ?? 0x7f8fc4;
  const uR = 1.16 * (sun >> 16 & 255) / 255, uG = 1.16 * (sun >> 8 & 255) / 255, uB = 1.16 * (sun & 255) / 255;
  const dR = 0.55 + 0.45 * (dim >> 16 & 255) / 150, dG = 0.55 + 0.45 * (dim >> 8 & 255) / 150, dB = 0.55 + 0.45 * (dim & 255) / 150;
  const own = o.glow != null, full = own ? 1.22 : 1;
  const rim = own ? clamp(o.glow, 0, 1) * clamp((power - 0.4) / 0.4, 0, 1) * clamp(((sun >> 16 & 255) - (sun & 255) + 20) / 60, 0, 1) : 0;
  const kr = sun >> 16 & 255, kg = 0.85 * (sun >> 8 & 255), kb = 0.56 * (sun & 255), warm = own ? 0.08 * rim : 0;
  const uy = -rig.st, uz = rig.ct;
  const hl = Math.hypot(lx, ly, lz + 1), hx = lx / hl, hy = ly / hl, hz = (lz + 1) / hl;
  const across = Math.hypot(lx, ly) || 1e-6, steps = 6, SX = [], SY = [], UP = [];
  for (let k = 1; k <= steps; k++) { const d = 1.9 * (k / steps) ** 2 + 0.09; SX.push(Math.round(lx / across * R * d)); SY.push(Math.round(ly / across * R * d)); UP.push(lz / across * d); }
  const near = Math.max(1, Math.round(0.11 * R));
  const ax = Math.round(lx / across * R * 0.1), ay = Math.round(ly / across * R * 0.1), bx = Math.round(lx / across * R * 0.23), by = Math.round(ly / across * R * 0.23), tx = Math.round(lx / across * R * 0.42), ty = Math.round(ly / across * R * 0.42);
  const inv = 1 / (ss * ss), pool = o.water || null, wr = pool ? pool.c >> 16 & 255 : 0, wg = pool ? pool.c >> 8 & 255 : 0, wb = pool ? pool.c & 255 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0, n = 0, shut = -1, ao = 1, gone = 0;
    for (let sy = 0; sy < ss; sy++) for (let sx = 0; sx < ss; sx++) {
      const X = x * ss + sx, Y = y * ss + sy, i = Y * W + X, z = Z[i];
      if (z === FAR) continue;
      const nx = NX[i], ny = NY[i], nz = NZ[i], c = C[i], gl = G[i];
      const nl = nx * lx + ny * ly + nz * lz;
      let lit = nl <= -0.12 ? 0 : nl >= 0.62 ? 1 : (nl + 0.12) / 0.74; lit = lit * lit * (3 - 2 * lit);
      if (!n) {
        const e = z + 0.16; let k = 0;
        if (X >= near && X < W - near && Y >= near && Y < H - near) {
          if (Z[i - near] > e) k++; if (Z[i + near] > e) k++; if (Z[i - near * W] > e) k++; if (Z[i + near * W] > e) k++;
        }
        ao = 1 - 0.17 * k;
      }
      if (shut < 0 && lit > 0.02 && power > 0.05) {
        shut = 0;
        for (let s = 0; s < steps; s++) {
          const X2 = X + SX[s], Y2 = Y + SY[s];
          if (X2 < 0 || Y2 < 0 || X2 >= W || Y2 >= H) break;
          const over = Z[Y2 * W + X2] - z - UP[s];
          if (over > 0.05) { const q = over > 0.27 ? 1 : (over - 0.05) / 0.22; if (q > shut) { shut = q; if (q === 1) break; } }
        }
      }
      n++;
      if (shut > 0) lit *= 1 - 0.85 * shut;
      lit *= power;
      const sky = 0.5 + 0.5 * (ny * uy + nz * uz);
      const amb = (0.62 + 0.08 * sky) * ao, edge = 1 - nz, lk = lit * (0.88 + 0.12 * ao);
      let cr = c >> 16 & 255, cg2 = c >> 8 & 255, cb = c & 255;
      if (own) { const mid = 0.3 * cr + 0.59 * cg2 + 0.11 * cb; cr = clamp(mid + (cr - mid) * full, 0, 255); cg2 = clamp(mid + (cg2 - mid) * full, 0, 255); cb = clamp(mid + (cb - mid) * full, 0, 255); }
      let R1 = cr * amb * dR, G1 = cg2 * amb * dG, B1 = cb * amb * dB;
      R1 += (cr * uR + 13 - R1) * lk; G1 += (cg2 * uG + 10 - G1) * lk; B1 += (cb * uB + 8 - B1) * lk;
      if (own) { const away = 1 - lk; R1 *= 1 - 0.13 * away + warm * lk; B1 += (255 - B1) * 0.08 * away; B1 *= 1 - 2 * warm * lk; }
      if (edge > 0.55) { const rk = (edge - 0.55) / 0.45 * 0.2 * ao; R1 += (206 - R1) * rk; G1 += (219 - G1) * rk; B1 += (238 - B1) * rk; }
      if (rim && edge > 0.15) {
        const open = (dx, dy) => X + dx < 0 || Y + dy < 0 || X + dx >= W || Y + dy >= H || Z[(Y + dy) * W + X + dx] === FAR;
        const near1 = open(ax, ay), q = (near1 ? 1 : open(bx, by) ? 0.5 : 0) * (open(-tx, -ty) ? 0 : rim * clamp(0.4 + nl, 0, 0.82));
        R1 += (kr - R1) * q; G1 += (kg - G1) * q; B1 += (kb - B1) * q;
      }
      if (gl) {
        const hh = nx * hx + ny * hy + nz * hz;
        if (hh > 0.8) { const q = (hh - 0.8) * 5, sp = q * q * q * gl / 255 * (0.35 + 0.65 * lit) * 0.9; R1 += (255 - R1) * sp; G1 += (252 - G1) * sp; B1 += (244 - B1) * sp; }
      }
      if (pool) {
        const deep = pool.z - (z * rig.ct - (Y + 0.5 - pool.oy) / R * rig.st);
        if (deep > 0) { const q = Math.min(1, deep / pool.see), k = 0.42 + 0.58 * q; R1 += (wr - R1) * k; G1 += (wg - G1) * k; B1 += (wb - B1) * k; gone += q * (2 - q) * 0.97; if (deep < 0.16) { R1 += (238 - R1) * 0.7; G1 += (250 - G1) * 0.7; B1 += (255 - B1) * 0.7; } }
      }
      r += R1; g += G1; b += B1;
    }
    const q = (y * w + x) * 4;
    if (!n) { out[q + 3] = 0; continue; }
    out[q] = r / n; out[q + 1] = g / n; out[q + 2] = b / n; out[q + 3] = 255 * (n - gone) * inv;
  }
}
