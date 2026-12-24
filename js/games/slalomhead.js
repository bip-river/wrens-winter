import { VS, FS, SVS, SFS, PVS, PFS, EFS, DVS, DFS } from './slalomheadlight.js';

const V3 = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix: (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k],
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const KIND = { '<i2': Int16Array, '<u2': Uint16Array, u1: Uint8Array, i1: Int8Array };
export function read(buf) {
  const n = new DataView(buf).getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n))), A = {};
  for (const k in h.arrays) {
    const [t, at, len, st, mode] = h.arrays[k], b = new Uint8Array(buf, 8 + n + at), out = new KIND[t](len), wide = t[1] !== '1' && t[2] === '2', rows = len / st;
    for (let c = 0, i = 0; c < st; c++) for (let r = 0, v = 0, d = 0; r < rows; r++, i++) {
      const z = wide ? b[i] | b[len + i] << 8 : b[i], e = z & 1 ? -((z + 1) >> 1) : z >> 1;
      if (mode === 0) v = e; else if (mode === 1) v += e; else { d += e; v += d; }
      out[r * st + c] = v;
    }
    A[k] = out;
  }
  const pos = k => { const q = A[k], out = new Float32Array(q.length); for (let i = 0; i < q.length; i++) out[i] = q[i] * h.scale + h.off[i % 3]; return out; };
  return { h, A, pos };
}
export function subdivide(n, quads) {
  const F = []; for (let i = 0; i < quads.length; i += 4) F.push(quads[i + 3] === 65535 ? [quads[i], quads[i + 1], quads[i + 2]] : [quads[i], quads[i + 1], quads[i + 2], quads[i + 3]]);
  const E = new Map(), vf = Array.from({ length: n }, () => []), ve = Array.from({ length: n }, () => []);
  F.forEach((f, i) => f.forEach((a, j) => { vf[a].push(i); const b = f[(j + 1) % f.length], k = a < b ? a * 65536 + b : b * 65536 + a; let e = E.get(k); if (!e) { e = { a: Math.min(a, b), b: Math.max(a, b), f: [], id: E.size }; E.set(k, e); ve[a].push(e); ve[b].push(e); } e.f.push(i); }));
  const rows = [], add = (r, i, w) => r.set(i, (r.get(i) || 0) + w), fp = (r, i, w) => { for (const a of F[i]) add(r, a, w / F[i].length); };
  for (let v = 0; v < n; v++) {
    const r = new Map(), es = ve[v], b = es.filter(e => e.f.length < 2);
    if (!es.length) add(r, v, 1);
    else if (b.length) { if (b.length === 2) { add(r, v, 0.75); for (const e of b) add(r, e.a === v ? e.b : e.a, 0.125); } else add(r, v, 1); }
    else { const m = es.length; for (const f of vf[v]) fp(r, f, 1 / (m * m)); for (const e of es) { add(r, e.a, 1 / (m * m)); add(r, e.b, 1 / (m * m)); } add(r, v, (m - 3) / m); }
    rows.push(r);
  }
  F.forEach((f, i) => { const r = new Map(); fp(r, i, 1); rows.push(r); });
  for (const e of E.values()) { const r = new Map(); if (e.f.length === 2) { add(r, e.a, 0.25); add(r, e.b, 0.25); fp(r, e.f[0], 0.25); fp(r, e.f[1], 0.25); } else { add(r, e.a, 0.5); add(r, e.b, 0.5); } rows.push(r); }
  const eo = n + F.length, key = (a, b) => a < b ? a * 65536 + b : b * 65536 + a, Q = [];
  F.forEach((f, i) => f.forEach((a, j) => { const nx = f[(j + 1) % f.length], pv = f[(j + f.length - 1) % f.length]; Q.push(a, eo + E.get(key(a, nx)).id, n + i, eo + E.get(key(pv, a)).id); }));
  let nz = 0; for (const r of rows) nz += r.size; const off = new Uint32Array(rows.length + 1), ix = new Uint16Array(nz), w = new Float32Array(nz); let k = 0;
  rows.forEach((r, i) => { off[i] = k; for (const [a, b] of r) { ix[k] = a; w[k++] = b; } }); off[rows.length] = k;
  const tri = new Uint16Array(Q.length / 4 * 6); for (let i = 0, j = 0; i < Q.length; i += 4) { tri[j++] = Q[i]; tri[j++] = Q[i + 1]; tri[j++] = Q[i + 2]; tri[j++] = Q[i]; tri[j++] = Q[i + 2]; tri[j++] = Q[i + 3]; }
  return { n: rows.length, quads: new Uint16Array(Q), tri, edge: (a, b) => eo + E.get(key(a, b)).id,
    run(src, dst, m) { for (let i = 0; i < rows.length; i++) for (let c = 0; c < m; c++) { let s = 0; for (let q = off[i]; q < off[i + 1]; q++) s += w[q] * src[ix[q] * m + c]; dst[i * m + c] = s; } return dst; } };
}
export function normals(P, Q, N) {
  N.fill(0);
  for (let i = 0; i < Q.length; i += 4) {
    const a = Q[i] * 3, b = Q[i + 1] * 3, c = Q[i + 2] * 3, d = Q[i + 3] * 3, ux = P[c] - P[a], uy = P[c + 1] - P[a + 1], uz = P[c + 2] - P[a + 2], vx = P[d] - P[b], vy = P[d + 1] - P[b + 1], vz = P[d + 2] - P[b + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const k of [a, b, c, d]) { N[k] += x; N[k + 1] += y; N[k + 2] += z; }
  }
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
  return N;
}
const M4 = {
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
  persp(f, asp, n, z, v) { const k = Math.tan(f / 2), r = k * asp * v[0], t = k * (1 + 2 * v[1]), b = -k * (1 + 2 * v[2]); return new Float32Array([1 / r, 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, (t + b) / (t - b), (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]); },
  ortho(r, n, z) { return new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (z - n), 0, 0, 0, -(z + n) / (z - n), 1]); },
  look(e, t, u) { const z = V3.norm(V3.sub(e, t)), x = V3.norm(V3.cross(u, z)), y = V3.cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V3.dot(x, e), -V3.dot(y, e), -V3.dot(z, e), 1]); },
  pose(y, p, r, c, m) { const cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p), cr = Math.cos(r), sr = Math.sin(r);
    const a = [cy, sy * sp, sy * cp, 0, cp, -sp, -sy, cy * sp, cy * cp], R = [cr * a[0] - sr * a[3], cr * a[1] - sr * a[4], cr * a[2] - sr * a[5], sr * a[0] + cr * a[3], sr * a[1] + cr * a[4], sr * a[2] + cr * a[5], a[6], a[7], a[8]];
    const t = [0, 1, 2].map(i => c[i] + m[i] - (R[i * 3] * c[0] + R[i * 3 + 1] * c[1] + R[i * 3 + 2] * c[2]));
    return new Float32Array([R[0], R[3], R[6], 0, R[1], R[4], R[7], 0, R[2], R[5], R[8], 0, t[0], t[1], t[2], 1]); },
  pt: (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14], m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]],
};
const LAYOUT = [['aP', 3], ['aN', 3], ['aT', 3], ['aR', 3], ['aU', 2], ['aA', 4]];
export const LOOK = { paint: 1, stroke: 1, sun: 1, sky: 1, rim: 1, lens: 1, blush: 1, freckle: 1, shine: 1, lash: 1, helmet: 'brass', braids: 'one' };
const HELMET = { brass: [.785, .530, .215, .800, .610, .300], moss: [.520, .535, .335, .50, .60, .42] };
export async function makeHead(canvas, buf, opt = {}) {
  const breathe = opt.breathe || (() => {});
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: !!opt.keep }); if (!gl) return null;
  const D = read(buf), { h, A } = D, look = { ...LOOK, ...(opt.look || {}) }; await breathe();
  const asked = [[VS, FS], [SVS, SFS], [PVS, PFS], [PVS, EFS], [DVS, DFS]].map(([v, f]) => { const p = gl.createProgram(), o = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([t, q]) => { const x = gl.createShader(t); gl.shaderSource(x, q); gl.compileShader(x); gl.attachShader(p, x); return x; }); LAYOUT.forEach(([n], i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); return { p, o }; });
  const made = ({ p, o }) => { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || o.map(x => gl.getShaderInfoLog(x)).join('\n')); const U = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p, i); U[u.name.replace('[0]', '')] = gl.getUniformLocation(p, u.name); } return { p, U }; };
  await breathe();
  const meshes = [];
  function mesh(name, mat, n, tri, a, dyn) {
    const vao = gl.createVertexArray(), bufs = {}; gl.bindVertexArray(vao);
    LAYOUT.forEach(([k, s], i) => { const d = a[k] || new Float32Array(n * s); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, 0, 0); bufs[k] = b; });
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, tri, gl.STATIC_DRAW); gl.bindVertexArray(null);
    const m = { name, mat, vao, bufs, count: tri.length, set(k, d) { gl.bindBuffer(gl.ARRAY_BUFFER, bufs[k]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d); }, on: true }; meshes.push(m); return m;
  }
  const f01 = (a, k = 255) => Float32Array.from(a, x => x / k);
  const P0 = D.pos('skin.p'), n0 = P0.length / 3, S = subdivide(n0, A['skin.q']), P = new Float32Array(P0.length), SP = new Float32Array(S.n * 3), SN = new Float32Array(S.n * 3), rest = S.run(P0, new Float32Array(S.n * 3), 3), sa = S.run(f01(A['skin.a']), new Float32Array(S.n * 4), 4);
  await breathe();
  const neck = new Float32Array(S.n * 2); for (let i = 0; i < S.n; i++) neck[i * 2] = smooth(5.45, 6.0, rest[i * 3 + 1]);
  const skin = mesh('skin', 0, S.n, S.tri, { aP: rest, aR: rest, aA: sa, aU: neck }, true);
  const lidOf = new Uint8Array(S.n); { const e = Float32Array.from(A['skin.eye'], x => x ? 1 : 0), o = S.run(e, new Float32Array(S.n), 1); for (let i = 0; i < S.n; i++) lidOf[i] = o[i] > 0.3 ? (rest[i * 3] > 0 ? 1 : 2) : 0; }
  const near = []; for (let i = 0; i < S.n; i++) if (lidOf[i]) near.push(i);
  const lidList = []; for (let i = 0; i < n0; i++) if (A['skin.eye'][i]) lidList.push(i);
  const M = {}; for (const k of h.morphs) M[k] = [A['m.' + k + '.i'], A['m.' + k + '.d']];
  const MS = h.scale / 2;
  await breathe();
  const T0 = D.pos('tongue.p'), TS = subdivide(T0.length / 3, A['tongue.q']), TP = new Float32Array(T0.length), TSP = new Float32Array(TS.n * 3), TSN = new Float32Array(TS.n * 3), one = (n, v) => { const a = new Float32Array(n * v.length); for (let i = 0; i < a.length; i++) a[i] = v[i % v.length]; return a; };
  const TR = TS.run(T0, new Float32Array(TS.n * 3), 3), tongue = mesh('tongue', 12, TS.n, TS.tri, { aP: TR, aR: TR, aA: one(TS.n, [1, 1, 0, 0]) }, true), TM = {}; for (const k of h.tmorphs) TM[k] = [A['t.' + k + '.i'], A['t.' + k + '.d']];
  const st = {};
  for (const m of h.meshes) { const p = D.pos(m.name + '.p'); if (m.free) for (let i = 0; i < p.length; i++) p[i] -= h.off[i % 3]; const a = A[m.name + '.a'], aA = new Float32Array(m.n * 4); for (let i = 0; i < m.n; i++) { aA[i * 4] = a[i * 3] / 255; aA[i * 4 + 1] = a[i * 3 + 1] / 255; aA[i * 4 + 2] = a[i * 3 + 2] / 255; }
    const g = mesh(m.name, m.mat, m.n, A[m.name + '.f'], { aP: p, aN: f01(A[m.name + '.n'], 127), aT: A[m.name + '.t'] && f01(A[m.name + '.t'], 127), aR: p, aU: f01(A[m.name + '.uv'], 2048), aA }, !!A[m.name + '.o']); st[m.name] = { g, p, q: new Float32Array(p.length), o: A[m.name + '.o'] }; }
  await breathe();
  { const c = heap(), n = c.p.length / 3; st.heap = { g: mesh('heap', 18, n, c.f, { aP: c.p, aN: c.n, aR: c.p, aA: one0(n) }) }; }
  const SN0 = new Float32Array(S.n * 3); normals(rest, S.quads, SN0);
  const held = ['strap2', 'buckle'].map(k => { const o = st[k], n = o.p.length / 3, at = new Uint16Array(n * 6), w = new Float32Array(n); for (let i = 0; i < n; i++) { const [x, y, z] = o.p.subarray(i * 3, i * 3 + 3), d = []; for (let j = 0; j < S.n; j++) { if (rest[j * 3 + 1] > 6.2 || rest[j * 3 + 1] < 5.4) continue; const q = (rest[j * 3] - x) ** 2 + (rest[j * 3 + 1] - y) ** 2 + (rest[j * 3 + 2] - z) ** 2; if (d.length < 6 || q < d[5][0]) { d.push([q, j]); d.sort((a, b) => a[0] - b[0]); d.length = Math.min(6, d.length); } } d.forEach((e, k) => { at[i * 6 + k] = e[1]; }); w[i] = 1 - smooth(0.42, 0.80, Math.abs(x)); } return Object.assign(o, { at, w }); });
  await breathe();
  const ball = (() => { const a = 40, b = 28, p = [], f = []; for (let i = 0; i <= b; i++) for (let j = 0; j <= a; j++) { const v = i / b * Math.PI * 0.62, u = j / a * Math.PI * 2; p.push(Math.sin(v) * Math.cos(u), Math.sin(v) * Math.sin(u), Math.cos(v)); } for (let i = 0; i < b; i++) for (let j = 0; j < a; j++) { const k = i * (a + 1) + j; f.push(k, k + a + 1, k + a + 2, k, k + a + 2, k + 1); } return { p: new Float32Array(p), f: new Uint16Array(f) }; })();
  const nb = ball.p.length / 3, balls = [0, 1].map(e => { const [x, y, z, r] = h.eyes[e], q = Float32Array.from(ball.p, (v, i) => v * r + [x, y, z][i % 3]); return mesh('eye' + e, 13, nb, ball.f, { aP: q, aN: ball.p, aR: ball.p, aA: one(nb, [1, 1, e, 0]) }, true); });
  const strips = (name, mat, k, seg, along) => { const n = k * (seg + 1) * 2, f = []; for (let i = 0; i < k; i++) for (let j = 0; j < seg; j++) { const a = (i * (seg + 1) + j) * 2; f.push(a, a + 1, a + 3, a, a + 3, a + 2); } const aA = one(n, [1, 1, 0, 0]); for (let i = 0; i < k; i++) for (let j = 0; j <= seg; j++) for (const s of [0, 1]) { aA[((i * (seg + 1) + j) * 2 + s) * 4 + 2] = j / seg; aA[((i * (seg + 1) + j) * 2 + s) * 4 + 3] = (i * 0.618) % 1; } const aU = new Float32Array(n * 2); if (along) for (let i = 0; i < n; i++) aU[i * 2] = along(Math.floor(i / ((seg + 1) * 2))); return { g: mesh(name, mat, n, new Uint16Array(f), { aA, aU }, true), p: new Float32Array(n * 3), n: new Float32Array(n * 3), t: new Float32Array(n * 3), k, seg }; };
  const NL = 17, NLo = 7, lash = strips('lash', 14, (NL + NLo) * 2, 5), nBrow = A['brow.i'].length / 12, browG = strips('brow', 15, nBrow, 3, i => (i % (nBrow / 2)) / (nBrow / 2)), linerG = strips('liner', 14, 2, 27), loose = strips('loose', 8, 3, 9);
  { const B = lash.g, a = one(lash.p.length / 3, [1, 1, 0, 0]); for (let i = 0; i < (NL + NLo) * 2; i++) if (i % (NL + NLo) >= NL) for (let j = 0; j < 12; j++) a[(i * 12 + j) * 4] = 0; B.set('aA', a); }
  const rims = h.rims.map(e => e.map(l => { const o = []; for (let i = 0; i < l.length; i++) { o.push(l[i]); if (i < l.length - 1) o.push(S.edge(l[i], l[i + 1])); } return o; }));
  await breathe();
  let W = 0, H = 0, ms = null, res = null, keep = null, art = null; const SHN = 1024;
  const shTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, shTex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHN, SHN); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
  const shFb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shFb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shTex, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
  function size() {
    if (W === canvas.width && H === canvas.height) return; W = canvas.width; H = canvas.height;
    const rb = (f, at) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), f, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, r); return r; };
    if (ms) { gl.deleteFramebuffer(ms.fb); ms.r.forEach(r => gl.deleteRenderbuffer(r)); for (const q of [res, keep, art]) { gl.deleteFramebuffer(q.fb); gl.deleteTexture(q.tex); } }
    ms = { fb: gl.createFramebuffer() }; gl.bindFramebuffer(gl.FRAMEBUFFER, ms.fb); ms.r = [rb(gl.RGBA8, gl.COLOR_ATTACHMENT0), rb(gl.RGBA8, gl.COLOR_ATTACHMENT1), rb(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT)]; gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    [res, keep, art] = [0, 1, 2].map(() => { const q = { fb: gl.createFramebuffer(), tex: gl.createTexture() }; gl.bindTexture(gl.TEXTURE_2D, q.tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, W, H); for (const a of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, a, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, q.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, q.tex, 0); return q; });
  }
  const tex = (src, wrap, mip = true) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); return t; };
  const strokes = tex(brushTile(opt.canvas), gl.REPEAT); await breathe();
  const paint = tex(paintMap(opt.canvas, h.rims.map(e => e[0].map(i => [P0[i * 3], P0[i * 3 + 1]]))), gl.CLAMP_TO_EDGE), ext = gl.getExtension('KHR_parallel_shader_compile');
  let scene = tex(opt.scene || plainScene(opt.canvas), gl.CLAMP_TO_EDGE);
  const see = src => { gl.deleteTexture(scene); scene = tex(src, gl.CLAMP_TO_EDGE); };
  await breathe(); for (let i = 0; ext && i < 200 && asked.some(q => !gl.getProgramParameter(q.p, ext.COMPLETION_STATUS_KHR)); i++) await breathe();
  const [main, shad, post, last, dust] = asked.map(made);
  const G = { w: {}, lids: [0, 0], glad: 0, low: 0, gaze: [[0, 0], [0, 0]], tm: {} };
  function shape(s) {
    P.set(P0); const w = s.w;
    for (const k in M) { const a = w[k]; if (!a) continue; const [I, d] = M[k], q = a * MS; for (let i = 0; i < I.length; i++) { const j = I[i] * 3; P[j] += d[i * 3] * q; P[j + 1] += d[i * 3 + 1] * q; P[j + 2] += d[i * 3 + 2] * q; } }
    const L = A['skin.lid'], EY = A['skin.eye'];
    for (const i of lidList) { const e = EY[i] - 1, [cx, cy, cz] = h.eyes[e], a0 = L[i * 3] / 20000, a1 = L[i * 3 + 1] / 20000, up = L[i * 3 + 2] / 20000; let g = s.glad[e], k = s.lids[e]; let a = k * (a0 + (a1 - a0) * g); if (up < 0) a = Math.max(a, (a0 + (a1 - a0) * 0.75) * s.low[e] * 1.0); 
      const j = i * 3, y = P[j + 1] - cy, z = P[j + 2] - cz, c = Math.cos(a), n = Math.sin(a); P[j + 1] = cy + y * c + z * n; P[j + 2] = cz - y * n + z * c; }
    S.run(P, SP, 3);
    for (const i of near) { const [cx, cy, cz, r] = h.eyes[lidOf[i] - 1], j = i * 3, x = SP[j] - cx, y = SP[j + 1] - cy, z = SP[j + 2] - cz, l = Math.hypot(x, y, z), m = r * 1.018; if (z > 0 && l < m && l > r * 0.72) { const k = m / l; SP[j] = cx + x * k; SP[j + 1] = cy + y * k; SP[j + 2] = cz + z * k; } }
    normals(SP, S.quads, SN); skin.set('aP', SP); skin.set('aN', SN);
    TP.set(T0); for (const k in TM) { const a = s.tm[k] != null ? s.tm[k] : (w[k] || 0); if (!a) continue; const [I, d] = TM[k], q = a * MS; for (let i = 0; i < I.length; i++) { const j = I[i] * 3; for (let c = 0; c < 3; c++) TP[j + c] += d[i * 3 + c] * q; } }
    TS.run(TP, TSP, 3); normals(TSP, TS.quads, TSN); tongue.set('aP', TSP); tongue.set('aN', TSN);
    { const o = st.teethB, a = (w.open || 0) * h.scale * 0.72; for (let i = 0; i < o.p.length; i++) o.q[i] = o.p[i] + o.o[i] * a; o.g.set('aP', o.q); }
    for (const o of held) { for (let i = 0; i < o.p.length / 3; i++) for (let c = 0; c < 3; c++) { let d = 0; for (let k = 0; k < 6; k++) { const j = o.at[i * 6 + k] * 3 + c; d += SP[j] - rest[j] + (SN[j] - SN0[j]) * 0.045; } o.q[i * 3 + c] = o.p[i * 3 + c] + d / 6 * o.w[i]; } o.g.set('aP', o.q); }
    const eye = s.eyeAt, put = (B, i, j, p, t, wd, nn) => { const v = V3.norm(V3.sub(eye, p)), sd = V3.norm(V3.cross(t, v)), k = (i * (B.seg + 1) + j) * 6; for (let c = 0; c < 3; c++) { B.p[k + c] = p[c] - sd[c] * wd; B.p[k + 3 + c] = p[c] + sd[c] * wd; B.n[k + c] = B.n[k + 3 + c] = nn[c]; B.t[k + c] = B.t[k + 3 + c] = t[c]; } };
    { const I = A['brow.i'], Wt = A['brow.w'], pts = [[], [], [], []].map(() => [0, 0, 0]); for (let b = 0; b < nBrow; b++) { for (let j = 0; j < 4; j++) { const q = pts[j]; q[0] = q[1] = q[2] = 0; for (let c = 0; c < 3; c++) { const i = I[(b * 4 + j) * 3 + c] * 3, ww = Wt[(b * 4 + j) * 3 + c] / 16384; q[0] += P[i] * ww; q[1] += P[i + 1] * ww; q[2] += P[i + 2] * ww; } q[2] += 0.004 + 0.012 * Math.sin(j / 3 * 2.4); } for (let j = 0; j < 4; j++) { const t = V3.norm(V3.sub(pts[Math.min(3, j + 1)], pts[Math.max(0, j - 1)])); put(browG, b, j, pts[j], t, [0.0020, 0.0042, 0.0036, 0.0008][j], [0, 0.25, 0.97]); } } flush(browG); }
    for (let e = 0; e < 2; e++) {
      const [cx, cy, cz, r] = h.eyes[e], C = [cx, cy, cz], sgn = e ? -1 : 1;
      for (const lo of [0, 1]) {
        const R = rims[e][lo], N = lo ? NLo : NL, base = e * (NL + NLo) + (lo ? NL : 0), at = u => { const f = clamp(u, 0, 1) * (R.length - 1), i = Math.min(R.length - 2, Math.floor(f)), k = f - i, a = R[i] * 3, b = R[i + 1] * 3; return [0, 1, 2].map(c => SP[a + c] * (1 - k) + SP[b + c] * k); };
        for (let i = 0; i < N; i++) {
          const u = lo ? 0.42 + 0.55 * (i + 0.5) / N : (i + 0.5) / N, jt = Math.sin(i * 12.9898 + e) * 43758.5453, j1 = jt - Math.floor(jt), p = at(u), al = V3.norm(V3.sub(at(u + 0.03), at(u - 0.03))), n = V3.norm(V3.sub(p, C)); let t = V3.norm(V3.cross(n, al)); if ((t[1] > 0) === !!lo) t = V3.mul(t, -1);
          const out = V3.mul(al, 0.15 + 0.75 * Math.max(0, u - 0.35) - 0.5 * Math.max(0, 0.2 - u)), len = lo ? (0.010 + 0.024 * u) * (0.8 + 0.3 * j1) * look.lash : (0.024 + 0.058 * smooth(0.1, 0.92, u)) * (0.86 + 0.24 * j1) * smooth(-0.05, 0.16, u) * look.lash; let q = p.slice();
          for (let j = 0; j <= 5; j++) { const f = j / 5, d = V3.norm(V3.add(V3.add(V3.mul(n, 1.0 - 0.75 * f), V3.mul(t, lo ? 0.1 + 0.5 * f : -0.25 + 1.75 * f)), out)); put(lash, base + i, j, q, d, (lo ? 0.0034 : 0.0068 + 0.0062 * u) * (1 - f * 0.95), n); q = V3.add(q, V3.mul(d, len / 5)); }
        }
      }
      const R = rims[e][0]; for (let j = 0; j <= 27; j++) { const u = j / 27, f = u * (R.length - 1), i = Math.min(R.length - 2, Math.floor(f)), k = f - i, g = q => [0, 1, 2].map(c => SP[R[q] * 3 + c]), p = V3.mix(g(i), g(i + 1), k), t = V3.norm(V3.sub(g(i + 1), g(i))), n = V3.norm(V3.sub(p, C)); put(linerG, e, j, V3.add(p, V3.mul(n, 0.006)), t, 0.002 + 0.0085 * smooth(0, 0.5, u) * (1 - 0.35 * smooth(0.9, 1, u)), n); }
    }
    flush(lash); flush(linerG);
    { const up = s.strand || 0, wv = (s.blows || 0) * 0.07 + 0.012 * Math.sin((s.t || 0) * 1.7); for (let i = 0; i < 3; i++) { const o = i * 0.028, K = [[0.36 - o * 0.9, 7.40, 1.40], [0.44 - o * 1.1 + wv * 0.3, 7.20 + up * 0.05, 1.56 + up * 0.08], [0.22 - o * 0.4 + wv * 0.8, 7.09 + o * 0.5 + up * 0.24, 1.64 + up * 0.22], [0.02 + o * 1.3 + wv * 1.4 + up * 0.12, 7.17 + o * 0.7 + up * 0.36 + i * 0.016, 1.60 + up * 0.32]]; for (let j = 0; j <= 9; j++) { const t = j / 9, b = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3], db = [-3 * (1 - t) ** 2, 3 * (1 - t) ** 2 - 6 * t * (1 - t), 6 * t * (1 - t) - 3 * t * t, 3 * t * t], q = [0, 1, 2].map(c => K.reduce((a, k, n) => a + k[c] * b[n], 0)), d = V3.norm([0, 1, 2].map(c => K.reduce((a, k, n) => a + k[c] * db[n], 0))); put(loose, i, j, q, d, (0.017 - 0.003 * i) * (1 - 0.90 * t * t * t), [-0.3, 0.1, 0.95]); } } flush(loose); }
    for (let e = 0; e < 2; e++) for (const lo of [0, 1]) for (let i = 0; i < 9; i++) { const R = rims[e][lo], j = R[Math.round(i / 8 * (R.length - 1))] * 3, [cx, cy, cz, r] = h.eyes[e]; edges[(e * 2 + lo) * 18 + i * 2] = (SP[j] - cx) / r; edges[(e * 2 + lo) * 18 + i * 2 + 1] = (SP[j + 1] - cy) / r; }
  }
  const spots = []; for (const [k, step] of [['hair', 29], ['braid', 37], ['fleece', 11], ['collar', 41], ['strap', 23], ['frame', 17], ['body', 47]]) { const p = st[k].p, n = A[k + '.n'], a = A[k + '.a']; for (let i = 0; i < p.length / 3; i += step) if (n[i * 3 + 2] > 50 && n[i * 3 + 1] > -30 && p[i * 3 + 2] > 0.55 && p[i * 3 + 1] < 7.9) spots.push([p[i * 3] + n[i * 3] / 127 * 0.012, p[i * 3 + 1] + n[i * 3 + 1] / 127 * 0.012, p[i * 3 + 2] + n[i * 3 + 2] / 127 * 0.012, a[i * 3 + 1] / 255, k === 'braid' ? a[i * 3 + 2] / 255 : 0]); }
  const edges = new Float32Array(72), flush = B => { B.g.set('aP', B.p); B.g.set('aN', B.n); B.g.set('aT', B.t); };
  const dustV = gl.createVertexArray(), dustB = gl.createBuffer(); gl.bindVertexArray(dustV); gl.bindBuffer(gl.ARRAY_BUFFER, dustB); [[0, 4, 0], [1, 4, 16], [2, 3, 32]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, o); gl.vertexAttribDivisor(i, 1); }); gl.bindVertexArray(null);
  const PIV = [0, 6.05, 0.25];
  const VW = opt.view || [1, 0, 0];
  function draw(s, env) {
    size(); const cam = { eye: [0, 6.72, 13.2], at: [0, 6.62, 0.3], fov: 0.226, ...(opt.cam || {}), ...(s.cam || {}) };
    const head = M4.pose(s.yaw || 0, s.pitch || 0, s.roll || 0, PIV, s.move || [0, 0, 0]), body = M4.pose((s.yaw || 0) * 0.12, 0, (s.lean || 0), [0, 4, 0.2], [0, (s.shrug || 0), 0]);
    const inv = p => { const q = V3.sub(p, [head[12], head[13], head[14]]); return [head[0] * q[0] + head[1] * q[1] + head[2] * q[2], head[4] * q[0] + head[5] * q[1] + head[6] * q[2], head[8] * q[0] + head[9] * q[1] + head[10] * q[2]]; };
    shape({ ...s, eyeAt: inv(cam.eye) });
    const sun = V3.norm(env.sun), Lv = M4.look(V3.add([0, 6.4, 0.4], V3.mul(sun, 8)), [0, 6.4, 0.4], [0, 1, 0.01]), LP = M4.mul(M4.ortho(2.35, 3, 13), Lv), VP = M4.mul(M4.persp(cam.fov, W / H * (1 + VW[1] + VW[2]) / VW[0], 5, 30, VW), M4.look(cam.eye, cam.at, [0, 1, 0]));
    const eyeM = e => { const [cx, cy, cz] = h.eyes[e], [gx, gy] = s.gaze[e]; return M4.pose(gx, -gy, 0, [cx, cy, cz], [0, 0, 0]); };
    const common = U => { gl.uniformMatrix4fv(U.uHead, false, head); gl.uniformMatrix4fv(U.uBody, false, body); gl.uniform3fv(U.uSway, s.sway || [0, 0, 0]); gl.uniform4f(U.uWind, s.blows || 0, s.wt || 0, s.ledge || 0, smooth(0.35, 0.6, s.snow || 0)); };
    const mk = s.mitt && s.mitt.k > 0.001 ? s.mitt : null, place = {}, HD = p => M4.pt(head, p).slice(0, 3);
    if (mk) place.mitt = place.cuff = place.sleeve = mittAt(mk, HD);
    if (s.bird) { const b = birdAt(s.bird, HD, s.t || 0); place.bird = b.m; place.wingL = b.l; place.wingR = b.r; }
    if (s.clump != null && s.clump > 0 && s.clump < 0.42) { const u = s.clump / 0.42, p = HD([0.08, 8.0, 0.5]); place.clump = M4.pose(u * 0.6, u * 0.4, 0.3, [0, 0, 0], [p[0] + 0.15 * (1 - u), p[1] + 0.06 + 4.4 * (1 - u * u), p[2]]); }
    if (s.snow > 0.03) { const k = Math.min(1, s.snow) ** 0.4, B = HEAP; place.heap = M4.mul(head, new Float32Array([k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0, B[0] * (1 - k), B[1] * (1 - k), B[2] * (1 - k), 1])); }
    for (const k of ['mitt', 'cuff', 'sleeve', 'bird', 'wingL', 'wingR', 'clump', 'heap']) st[k].g.on = !!place[k];
    const I4 = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    for (const m of meshes) if (m.name === 'braidB') m.on = look.braids === 'two';
    const pass = (U, sh) => { for (const m of meshes) { if (!m.on || (sh && (m.mat === 13 || m.mat === 5 || m.mat === 15))) continue; if (m.mat === 11 && !s.teeth) continue; gl.uniform1i(U.uMat, m.mat); gl.uniformMatrix4fv(U.uLoc, false, m.mat === 13 ? eyeM(m.name === 'eye1' ? 1 : 0) : place[m.name] || I4); if (U.uFree) gl.uniform1f(U.uFree, place[m.name] ? 1 : 0); if (m.mat === 13 && U.uEdge) gl.uniform2fv(U.uEdge, edges.subarray(m.name === 'eye1' ? 36 : 0, m.name === 'eye1' ? 72 : 36)); gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0); } };
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.depthMask(true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shFb); gl.viewport(0, 0, SHN, SHN); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); gl.useProgram(shad.p); common(shad.U); gl.uniformMatrix4fv(shad.U.uVP, false, LP); pass(shad.U, true); gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms.fb); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(main.p); const U = main.U; common(U); gl.uniformMatrix4fv(U.uVP, false, VP); gl.uniformMatrix4fv(U.uLP, false, LP); gl.uniform3fv(U.uEye, cam.eye); gl.uniform3fv(U.uSun, sun);
    const c3 = (n, v, k = 1) => U[n] && gl.uniform3f(U[n], v[0] * k, v[1] * k, v[2] * k); c3('uSunC', env.sunC, look.sun); c3('uSkyC', env.skyC, look.sky); c3('uGndC', env.gndC, look.sky); c3('uHorC', env.horC); c3('uRimC', env.rimC, look.rim); gl.uniform3fv(U.uRim, V3.norm(env.rim));
    gl.uniform3fv(U.uHelm, HELMET[look.helmet] || HELMET.brass); gl.uniform4f(U.uLook, look.stroke, look.blush * (1 + (s.rosy || 0)), look.freckle, look.shine); gl.uniform4f(U.uMouth, s.w.open || 0, Math.max(s.snow || 0, s.dust || 0), s.white == null ? 1 : s.white, look.lens);
    [[shTex, 'uSh'], [strokes, 'uBr'], [paint, 'uPa'], [scene, 'uSc']].forEach(([t, n], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); if (U[n]) gl.uniform1i(U[n], i); });
    pass(U, false);
    const air = airOf(s, HD, env, spots, body); if (air.length) {
      const f = new Float32Array(air.flat()); gl.useProgram(dust.p); gl.uniformMatrix4fv(dust.U.uVP, false, VP); gl.uniform2f(dust.U.uS, W, H); gl.bindVertexArray(dustV); gl.bindBuffer(gl.ARRAY_BUFFER, dustB); gl.bufferData(gl.ARRAY_BUFFER, f, gl.DYNAMIC_DRAW);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, air.length); gl.disable(gl.BLEND); gl.depthMask(true);
    }
    gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms.fb); [res, keep].forEach((q, i) => { gl.readBuffer(gl.COLOR_ATTACHMENT0 + i); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, q.fb); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, art.fb); gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); gl.useProgram(post.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, res.tex); gl.uniform1i(post.U.uT, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, strokes); gl.uniform1i(post.U.uBr, 1); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, keep.tex); gl.uniform1i(post.U.uK, 2);
    const scr = p => { const q = M4.pt(VP, M4.pt(head, p)); return [(q[0] / q[3] * 0.5 + 0.5) * W, (q[1] / q[3] * 0.5 + 0.5) * H]; }, e0 = scr(V3.add(h.eyes[0], [0, 0, 0.2])), e1 = scr(V3.add(h.eyes[1], [0, 0, 0.2])), mo = scr([0, 6.24, 1.4]);
    gl.uniform4f(post.U.uE, e0[0], e0[1], e1[0], e1[1]); gl.uniform4f(post.U.uM, mo[0], mo[1], H / (1 + VW[1] + VW[2]) / 450, look.paint); gl.uniform2f(post.U.uS, W, H); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(last.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, art.tex); gl.uniform1i(last.U.uT, 0); gl.uniform2f(last.U.uS, W, H); gl.uniform1f(last.U.uB, 1 / (1 + VW[1] + VW[2])); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function letGo() { if (!ms) return; gl.deleteFramebuffer(ms.fb); ms.r.forEach(r => gl.deleteRenderbuffer(r)); for (const q of [res, keep, art]) { gl.deleteFramebuffer(q.fb); gl.deleteTexture(q.tex); } ms = null; W = H = 0; }
  return { draw, look, see, rest: letGo, gl, meshes, data: h, lost: () => gl.isContextLost() };
}
const HEAP = [0, 7.62, 0.80], LUMPS = [[0.02, 7.95, 0.62, 0.30], [-0.36, 7.86, 0.66, 0.25], [0.40, 7.84, 0.62, 0.25], [0.17, 7.99, 0.92, 0.23], [-0.20, 7.95, 1.02, 0.21], [0.56, 7.74, 0.92, 0.17], [-0.60, 7.70, 0.86, 0.15], [0.33, 7.86, 1.24, 0.155], [-0.07, 7.92, 1.27, 0.135], [0.12, 7.93, 1.25, 0.15], [-0.40, 7.80, 1.17, 0.13]];
const one0 = n => { const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a[i * 4] = a[i * 4 + 1] = 1; return a; };
function heap() {
  const far = (x, y, z) => { let s = 0; for (const [a, b, c, r] of LUMPS) s += Math.exp(-(Math.hypot(x - a, (y - b) * 1.15, z - c) - r) * 16); return -Math.log(s) / 16 + 0.012 * Math.sin(x * 19 + z * 7) * Math.sin(z * 17 + y * 11); };
  const a = 44, b = 26, p = [], n = [], f = [];
  for (let i = 0; i <= b; i++) for (let j = 0; j < a; j++) {
    const v = i / b * Math.PI, u = j / a * Math.PI * 2, d = [Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)]; let t = 1.3; for (let k = 0; k < 40; k++) { const q = far(HEAP[0] + d[0] * t, HEAP[1] + d[1] * t, HEAP[2] + d[2] * t); if (q < 0.002 || t < 0.02) break; t = Math.max(0.01, t - q * 0.8); }
    const q = [0, 1, 2].map(c => HEAP[c] + d[c] * t), e = 0.012; p.push(...q); n.push(...V3.norm([0, 1, 2].map(c => { const g = q.slice(), h = q.slice(); g[c] += e; h[c] -= e; return far(...g) - far(...h); })));
    if (i < b) { const k = i * a + j, m = i * a + (j + 1) % a; f.push(k, k + a, m + a, k, m + a, m); }
  }
  return { p: new Float32Array(p), n: new Float32Array(n), f: new Uint16Array(f) };
}
const ez = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const onHead = (x, y) => { const jawS = clamp((y - 21) / 2.2, 0, 1) * clamp((x - 6) / 4, 0, 1), X = x * 0.0335 + 0.22 * jawS, Y = 6.95 - y * 0.0345, a = Math.min(1, Math.abs(X) / 1.05), up = clamp((Y - 7.2) / 0.9, 0, 1); return [X, Y, 0.42 + 1.20 * Math.sqrt(1 - a * a) * (1 - 0.35 * up * up) + 0.06]; };
function mittAt(m, HD) {
  const k = ez(m.k), at = onHead(m.at[0], m.at[1]), low = [1.35, 4.2, 1.35], out = Math.max(0, (Math.min(35, m.at[0]) - 24) / 11), swing = m.open ? (m.at[0] - 35) * 0.055 : 0; at[0] += 0.46 * out * out + swing; at[1] += 0.10 * out - 0.12 * Math.abs(swing); const hand = HD(at);
  const p = V3.mix(low, V3.add(hand, [0.02, -0.47, 0.12 - 0.25 * out]), k); p[2] += Math.sin(k * Math.PI) * 0.30;
  const elb = [1.25 + 0.55 * out, p[1] - 1.6, 1.15 - 0.2 * k], y = V3.norm(V3.sub(p, elb)), lean = m.open ? 0.10 : 0.62, up = V3.norm(V3.add(V3.mul(y, 1 - lean), V3.mul(V3.norm(V3.sub(V3.add(hand, [-0.35 * (1 - out), 0.35, 0]), p)), lean)));
  const z = V3.norm(V3.sub([0.25, 0.1, 1], V3.mul(up, V3.dot([0.25, 0.1, 1], up)))), x = V3.cross(up, z), s = 1.36;
  return new Float32Array([x[0] * s, x[1] * s, x[2] * s, 0, up[0] * s, up[1] * s, up[2] * s, 0, z[0] * s, z[1] * s, z[2] * s, 0, p[0], p[1], p[2], 1]);
}
function birdAt(b, HD, t) {
  const k = b.k || 0, perch = HD([0.07, 7.845, 1.27]), from = [3.0, 9.3, 1.9], to = [-3.2, 9.7, 0.8]; let p = perch, fly = 0, y = -2.5, tip = 0;
  if (k < 0.22) { const u = ez(k / 0.22); p = V3.mix(from, perch, u); p[1] += Math.sin(u * Math.PI) * 0.45; fly = 1 - smooth(0.95, 1, u); y = -2.95 + 0.45 * u; tip = 0.45 * Math.sin(u * Math.PI) + 0.2 * (1 - u); }
  else if (k > 0.82) { const u = ez((k - 0.82) / 0.18); p = V3.mix(perch, to, u); p[1] += Math.sin(u * Math.PI) * 0.55; fly = smooth(0, 0.03, u); y = -2.5 - 0.4 * u; tip = 0.35 * fly; }
  else { const a = (k - 0.22) / 0.6, h = Math.max(0, Math.sin(k * 60)) * (b.hop || 0); p = V3.add(perch, [0.045 * Math.sin(k * 30), h * 0.075, 0]); const look = [-2.5, -1.95, -1.25, -0.95, -2.1, -2.5], f = a * 5, i = Math.min(4, Math.floor(f)); y = look[i] + (look[i + 1] - look[i]) * smooth(0.55, 0.85, f - i); tip = -0.10 + 0.16 * Math.sin(k * 41) - 0.35 * smooth(0.3, 0.36, a) * smooth(0.62, 0.56, a); }
  const s = 1.35, m = M4.pose(y, 0, 0, [0, 0, 0], p), q = M4.pose(0, 0, tip, [0, 0.12, 0], [0, 0, 0]), n = M4.mul(m, q); for (let i = 0; i < 12; i++) n[i] *= s;
  const fl = Math.sin(t * 62), fold = 1 - fly, wing = g => M4.mul(n, M4.mul(M4.pose(0, g * fold * 1.12, 0, [0, 0, 0], [0.02 + 0.03 * fold, 0.205 - 0.015 * fold, g * (0.085 + 0.022 * fold)]), M4.pose(-g * fold * 1.38, -g * fly * (0.3 + 0.95 * fl), 0, [0, 0, 0], [0, 0, 0])));
  return { m: n, l: wing(1), r: wing(-1) };
}
function airOf(s, HD, env, spots = [], body = null) {
  const A = [], lit = [0, 1, 2].map(i => Math.min(1, Math.pow(Math.min(1, env.skyC[i] * 1.05 + env.sunC[i] * 0.33 + env.gndC[i] * 0.3), 1 / 2.2))), put = (p, r, a, k = 0, turn = 0, seed = 0) => { if (a > 0.004) A.push([p[0], p[1], p[2], r, a, k, turn, seed, ...lit]); };
  const mo = HD([(s.w.side || 0) * 0.1, 6.24, 1.52]), fw = V3.sub(HD([0, 6.16, 2.52]), HD([0, 6.24, 1.52]));
  if (s.puff > 0.02) { const a = s.puffAge || 0, b = s.blow || 0, sd = (s.yaw || 0) < -0.12 ? -1 : 1; for (let i = 0; i < 7; i++) { const u = i / 6, q = (0.10 + u * 0.90) * (0.30 + 0.70 * a), d = 0.42 + (0.42 + 1.0 * b) * q, w = 0.10 * Math.sin(i * 2.4 + 1) * q, near = smooth(0.04, 0.42, q); put([mo[0] + fw[0] * d + w + sd * (0.17 + 0.42 * q) * (1 - 0.5 * b) + (s.wind || 0) * 0.5 * a * q, mo[1] + fw[1] * d - 0.17 + (0.34 * a + 0.05 * Math.cos(i * 3.1)) * q, mo[2] + fw[2] * d], 0.09 + (0.32 + 0.12 * b) * q, s.puff * near * (0.20 + 0.20 * b) * (1 - 0.35 * u), 0, i * 1.7, i); } }
  if (s.snowPuff > 0 && s.snowPuff < 1) { const k = s.snowPuff; for (let i = 0; i < 46; i++) { const h = q => { const v = Math.sin(i * q) * 43758.5453; return v - Math.floor(v); }, an = h(12.99) * Math.PI * 2, r0 = 0.25 + 0.6 * h(78.2), p = HD([Math.sin(an) * r0 * 0.9, 7.86 - 0.35 * r0 * r0, 0.46 + Math.cos(an) * r0]), v = 0.5 + h(39.4); put([p[0] + Math.sin(an) * 1.25 * v * k, p[1] + (0.95 * v * k - 2.1 * k * k), p[2] + Math.cos(an) * 0.8 * k], i % 4 ? 0.024 + 0.044 * h(4.1) : 0.20 + 0.30 * k, (1 - k) * (i % 4 ? 0.98 : 0.34), i % 4 ? 1 : 0, an, i); } }
  if (s.snow > 0.15) for (const [x, y, z, r] of [[0.03, 6.54, 1.665, 0.052], [-0.50, 6.42, 1.33, 0.046], [-0.44, 6.36, 1.37, 0.030], [0.47, 6.24, 1.30, 0.036]]) put(HD([x, y, z]), r * Math.min(1, s.snow * 1.6), 0.96, 1, x * 9, y);
  if (s.clump > 0.30 && s.clump < 0.42) { const u = (s.clump - 0.30) / 0.12, p = HD([0.1, 8.0, 0.5]); for (let i = 0; i < 6; i++) put([p[0] + Math.sin(i * 9) * 0.3, p[1] + 1.2 + Math.cos(i * 5) * 0.5 + (1 - u) * 1.2, p[2]], 0.03 + 0.02 * (i % 3), 0.8, 1, i, i); }
  const h = (i, q) => { const v = Math.sin((i + 1) * q) * 43758.5453; return v - Math.floor(v); }, wt = s.wt || 0, dir = (s.blows || 0) < 0 ? -1 : 1, wrap = (v, n) => ((v % n) + n) % n, much = s.settle == null ? 1 : s.settle;
  if (!s.calm) for (let i = 0; i < Math.round(46 * much); i++) { const x = dir * (wrap(h(i, 12.99) * 6 + wt * (1.1 + 0.9 * h(i, 4.7)), 6) - 3), y = 5.0 + wrap(h(i, 78.2) * 4.2 - (s.t || 0) * (0.22 + 0.3 * h(i, 9.3)), 4.2) + 0.10 * Math.sin(wt * 2.1 + i), z = 2.3 - 3.4 * h(i, 39.4), far = Math.hypot(x, (y - 6.9) * 1.1), big = h(i, 23.1) > 0.8; put([x, y, z], big ? 0.036 + 0.018 * h(i, 5.5) : 0.013 + 0.018 * h(i, 7.7), (big ? 0.95 : 0.8) * (1 - smooth(1.35, 2.45, far)) * smooth(0.8, 1.25, Math.hypot(x / 0.58, (y - 6.80) / 0.34)), big ? 2 : 1, wt * (1 + h(i, 3.1)) + i, i); }
  const g = (s.gust || 0) * much; if (g > 0.05 && !s.calm) for (let i = 0; i < 34; i++) { const life = 0.8 + 0.5 * h(i, 6.1), u = wrap((s.t || 0) / life + h(i, 2.3), 1), a = h(i, 12.99) * 1.5 - 0.75, p = HD([a, 7.92 - 0.42 * a * a, 0.5 + 0.75 * h(i, 78.2)]), soft = i % 5 === 0; put([p[0] + dir * (0.05 + 1.7 * u * (0.6 + 0.6 * h(i, 3.7))), p[1] + 0.05 + 0.30 * Math.sin(u * 2.6) - 0.30 * u * u + 0.10 * h(i, 8.9), p[2]], soft ? 0.12 + 0.30 * u : 0.013 + 0.022 * h(i, 4.4), Math.min(1, g * 1.4) * Math.min(1, u * 9) * (1 - u) * (soft ? 0.22 : 0.9), soft ? 0 : 1, i, i); }
  if (spots.length && much > 0) for (let i = 0; i < Math.round(26 * much); i++) { const T = 9 + 7 * h(i, 5.1), n = (s.t || 0) / T + h(i, 8.3), u = n - Math.floor(n), q = spots[Math.floor(h(i + Math.floor(n) * 31, 17.7) * spots.length) % spots.length], sw = s.sway || [0, 0, 0], k = q[4] * q[4], p = [q[0] + sw[0] * k, q[1] + sw[1] * k, q[2] + sw[2] * k], a = HD(p), b = q[3] < 1 && body ? M4.pt(body, p).slice(0, 3) : a, big = h(i, 23.1) > 0.62; put(V3.mix(b, a, q[3]), big ? 0.036 : 0.019, smooth(0, 0.02, u) * (1 - smooth(0.72, 1, u)), big ? 2 : 1, i * 2.1, i); }
  if (s.flake != null && s.flake > 0 && s.flake < 1) { const k = s.flake, e = 1 - k, p = HD([0, 6.12, 1.84]); put([p[0] + 0.6 * e + Math.sin(k * 11) * 0.18 * e, p[1] + 2.4 * e, p[2] + 0.05], 0.105, 1, 2, k * 7, 1); }
  if (s.noseFlake > 0) { const u = s.noseFlake, k = Math.min(1, u / 0.42), e = 1 - k, a = u < 0.8 ? 1 : (1 - u) / 0.2, p = HD([0, 6.585, 1.63]); put([p[0] + 0.5 * e + Math.sin(k * 9) * 0.2 * e, p[1] + 2.1 * e, p[2] + 0.03], 0.10 * (0.5 + 0.5 * a), a, 2, e * 4 + 0.3, 2); }
  return A;
}
const mk = (c, w, h) => { if (c) return c(w, h); const x = document.createElement('canvas'); x.width = w; x.height = h; return x; };
function rnd(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function brushTile(c) {
  const n = 256, x = mk(c, n, n), g = x.getContext('2d'), r = rnd(5); g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, n, n); g.lineCap = 'round';
  for (let i = 0; i < 1500; i++) { const px = r() * n, py = r() * n, l = 14 + r() * 34, a = (r() - 0.5) * 0.7, w = 2.5 + r() * 6, v = Math.round(128 + (r() - 0.5) * 150), u = Math.round(128 + (r() - 0.5) * 150); g.strokeStyle = `rgba(${v},${u},${Math.round(r() * 255)},.5)`; g.lineWidth = w; for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) { if (px + ox < -60 || px + ox > n + 60 || py + oy < -60 || py + oy > n + 60) continue; g.beginPath(); g.moveTo(px + ox, py + oy); g.quadraticCurveTo(px + ox + Math.cos(a) * l / 2, py + oy + Math.sin(a) * l / 2 + 3, px + ox + Math.cos(a) * l, py + oy + Math.sin(a) * l); g.stroke(); } }
  return x;
}
function paintMap(c, lids = []) {
  const n = 512, x = mk(c, n, n), g = x.getContext('2d'), r = rnd(21), X = v => (v + 0.9) / 1.8 * n, Y = v => (7.4 - v) / 1.8 * n; g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.globalCompositeOperation = 'lighter';
  const soft = (cx, cy, rx, ry, col, a) => { g.save(); g.translate(X(cx), Y(cy)); g.scale(rx / 1.8 * n, ry / 1.8 * n); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, col.replace('A', a)); q.addColorStop(0.45, col.replace('A', a * 0.62)); q.addColorStop(1, col.replace('A', 0)); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
  for (const s of [-1, 1]) { soft(s * 0.46, 6.50, 0.30, 0.21, 'rgba(0,0,255,A)', 0.85); soft(s * 0.20, 6.55, 0.2, 0.12, 'rgba(0,0,255,A)', 0.25); }
  soft(0, 6.52, 0.13, 0.13, 'rgba(0,0,255,A)', 0.6); soft(0, 5.95, 0.2, 0.1, 'rgba(0,0,255,A)', 0.22);
  let k = 0; while (k < 210) { const s = r() < 0.5 ? -1 : 1, d = Math.pow(r(), 0.8), px = r() < 0.2 ? (r() - 0.5) * 0.16 : s * (0.10 + 0.50 * d), py = 6.56 + (r() + r() - 1) * 0.17 - Math.abs(px) * 0.05; if (Math.abs(px) > 0.1 && py > 6.68) continue; const sz = 0.0045 + 0.0075 * r() * r() * r() + 0.001, a = 0.25 + 0.6 * r(); g.fillStyle = `rgba(255,0,0,${a})`; g.beginPath(); g.ellipse(X(px), Y(py), sz / 1.8 * n * 1.15, sz / 1.8 * n, r() * 3, 0, 7); g.fill(); k++; }
  for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,0,0,${0.15 + 0.3 * r()})`; g.beginPath(); g.arc(X((r() - 0.5) * 1.1), Y(6.0 + r() * 1.2), 1 + r() * 1.2, 0, 7); g.fill(); }
  g.filter = 'none'; for (const s of [-1, 1]) for (let i = 0; i <= 40; i++) { const t = i / 40, q = [[0.110, 7.036], [0.21, 7.072], [0.33, 7.094], [0.44, 7.072], [0.53, 7.012]], f = t * 4, a = Math.min(3, Math.floor(f)), u = f - a, px = q[a][0] + (q[a + 1][0] - q[a][0]) * u, py = q[a][1] + (q[a + 1][1] - q[a][1]) * u; soft(s * px, py, 0.045 - 0.018 * t, 0.040 - 0.022 * t, 'rgba(0,255,0,A)', 0.20); }
  g.lineCap = 'round'; for (const L of lids) { const q = L.map(([a, b], i) => { const u = i / (L.length - 1); return [a + (u - 0.45) * 0.035 * Math.sign(a), b + 0.018 + 0.040 * Math.sin(Math.min(1, u * 1.15 + 0.08) * Math.PI * 0.86)]; }); for (const [w, a] of [[9, 0.10], [5, 0.14], [2.2, 0.30]]) { g.strokeStyle = `rgba(0,255,0,${a})`; g.lineWidth = w; g.beginPath(); q.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]))); g.stroke(); } }
  return x;
}
function plainScene(c) { const x = mk(c, 256, 128), g = x.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, '#8fa3c8'); q.addColorStop(0.5, '#f3cfae'); q.addColorStop(0.56, '#e9eef6'); q.addColorStop(1, '#b9c8e0'); g.fillStyle = q; g.fillRect(0, 0, 256, 128); g.fillStyle = '#7d8bab'; g.beginPath(); g.moveTo(0, 74); [[30, 60], [52, 66], [86, 34], [110, 56], [140, 62], [170, 48], [200, 64], [256, 58]].forEach(p => g.lineTo(p[0], p[1])); g.lineTo(256, 80); g.lineTo(0, 80); g.fill(); g.fillStyle = '#fff6e0'; g.beginPath(); g.arc(44, 54, 6, 0, 7); g.fill(); return x; }
