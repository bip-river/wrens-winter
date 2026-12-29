import { noChip, pictures } from './slalomheadshow.js';
import { resting } from './slalomrest.js';

let G = null;
resting(() => { const q = G; if (q) G = null; return q && q.gl; });
export const LENS = {
  across: 110, down: 160, set: 26,
  row: 1,
  moves: 1,
  still: 0,
  deep: 46,
  up: 34 / 127, in: 0.1,
  fine: 4, rough: 0.3,
  sharp: 9,
  any: false,
};
try { Object.assign(LENS, JSON.parse(localStorage.getItem('slalom:dev:lens') || '{}')); } catch {  }

const AS_PAINTED = { x: 50, up: 1, still: 0 };
export function lens(o, top, bottom, eye = AS_PAINTED) {
  const m = o.calm ? 0 : LENS.moves, up = 1 + m * (eye.up - 1);
  return { x: 50 + m * (eye.x - 50), y: top + LENS.row * (bottom - top), top, bottom, across: LENS.across * up, down: LENS.down * up, still: G === false ? 1 : 1 - (1 - LENS.still) * (1 - (eye.still || 0)) };
}
export function seen(L, x, y, z) {
  const near = (h, v) => h / Math.max(20, h - v), a = near(L.across, z), b = near(L.down, z), r = y - z, t = L.still || 0, X = L.x + (x - L.x) * a, Y = L.y + (r - L.y) * b;
  return { x: X + t * (50 + (x - 50) * near(LENS.across, z) - X), y: Y + t * (r - LENS.set * z / Math.max(20, LENS.down - z) - Y), k: (a + b) / 2 };
}
export const blurred = (L, z) => Math.min(1, Math.max(0, (z / L.across - 0.36) / 0.3));

const VS = `#version 300 es
precision highp float;
layout(location = 0) in vec4 a;
uniform vec4 map;
uniform vec4 eye;
uniform vec4 org;
uniform vec4 was;
out vec2 at; out float high;
void main() {
  float z = max(0., a.z - 128. * 64.) / 64. * org.w; vec2 p = org.xy + (a.xy + .5) / org.z;
  float m = 1. - z / eye.z, n = 1. - z / eye.w, x = 50. + (p.x - 50.) * (1. - z / was.x), y = p.y + was.z * z / (was.y - z);
  vec2 q = mix(vec2(eye.x + (x - eye.x) / m, eye.y + (y - eye.y) / n), p, was.w);
  gl_Position = vec4((map.x * q.x + map.y) * m, (map.z * q.y + map.w) * m, (.9 - z / 40. + .05 * a.w) * m, m);
  at = p - org.xy; high = z;
}`;
const FS = `#version 300 es
precision highp float;
uniform sampler2D own, above, below, sky;
uniform vec4 size;
uniform vec4 lay;
uniform vec3 look;
uniform vec4 lies;
in vec2 at; in float high; out vec4 o;
float held(vec2 p) {
  if (p.y < 0.) return 128. - 255. * texture(above, (lay.zw + (p + vec2(0., size.w)) * 4.) * size.xy).r;
  if (p.y > size.w) return 128. - 255. * texture(below, (lay.zw + vec2(p.x, max(p.y - size.w, .125)) * 4.) * size.xy).r;
  return 128. - 255. * texture(own, (lay.zw + p * 4.) * size.xy).r;
}
vec3 deep(vec2 p) {
  if (p.y < 0.) return texture(above, (lay.xy + (p + vec2(0., size.w)) * size.z * .5) * size.xy).rgb;
  if (p.y > size.w - .12) return texture(below, (lay.xy + vec2(p.x, max(p.y - size.w, .1)) * size.z * .5) * size.xy).rgb;
  return texture(own, (lay.xy + p * size.z * .5) * size.xy).rgb;
}
void main() {
  vec3 c = texture(own, at * size.z * size.xy).rgb;
  float d = held(at), m = clamp((d - 2.) / 14., 0., 1.);
  if (m > 0. && high < .5) {
    vec2 f = (at - look.xy) / look.z, p = at + f * max(d, 16.) * .1;
    p = at + f * (max(16., held(p + vec2(0., 2.2))) + max(16., held(p + vec2(1.9, -1.1))) + max(16., held(p - vec2(1.9, 1.1)))) / 30.;
    float k = clamp((held(p) - 2.) / 12., 0., 1.); c += m * (k < 1. ? mix(deep(at), deep(p), k) : deep(p));
    if (lies.w > 0.) c = 1. - (1. - c) * (1. - lies.w * m * texture(sky, vec2(at.x / 124., (at.y + lies.y) * lies.z)).rgb);
  }
  o = vec4(c, 1.);
}`;

const T = 128, N = T + 1; let WAYS = null;
function ways() {
  if (WAYS) return WAYS; const n = T * T * 2 - 2, C = new Uint16Array(n * 4);
  for (let i = 0; i < n; i++) {
    let id = i + 2, ax = 0, ay = 0, bx = 0, by = 0, cx = 0, cy = 0; if (id & 1) bx = by = cx = T; else ax = ay = cy = T;
    while ((id >>= 1) > 1) { const mx = (ax + bx) >> 1, my = (ay + by) >> 1; if (id & 1) { bx = ax; by = ay; ax = cx; ay = cy; } else { ax = bx; ay = by; bx = cx; by = cy; } cx = mx; cy = my; }
    C[4 * i] = ax; C[4 * i + 1] = ay; C[4 * i + 2] = bx; C[4 * i + 3] = by;
  }
  return WAYS = C;
}
const off = new Float32Array(N * N), num = new Uint32Array(N * N);
function tile(Z, wide, x0, y0, out, most, last) {
  const C = ways(), n = C.length / 4, own = n - T * T; off.fill(0); num.fill(0); let flat = true;
  for (let j = 0; j < N && flat; j++) for (let i = 0; i < N; i++) if (Z[(y0 + j) * wide + x0 + i] !== Z[y0 * wide + x0]) { flat = false; break; }
  if (!flat) for (let i = n - 1; i >= 0; i--) {
    const ax = C[4 * i], ay = C[4 * i + 1], bx = C[4 * i + 2], by = C[4 * i + 3], mx = (ax + bx) >> 1, my = (ay + by) >> 1, cx = mx + my - ay, cy = my + ax - mx, at = my * N + mx, z = (x, y) => Z[(y0 + y) * wide + x0 + x];
    let e = Math.max(off[at], Math.abs((z(ax, ay) + z(bx, by)) / 2 - z(mx, my)) * (ay === by && (y0 + ay === 0 || y0 + ay === last) ? 4 : 1)); if (i < own) e = Math.max(e, off[((ay + cy) >> 1) * N + ((ax + cx) >> 1)], off[((by + cy) >> 1) * N + ((bx + cx) >> 1)]);
    off[at] = e;
  }
  const point = (x, y) => { const k = y * N + x; if (!num[k]) { out.v.push(x0 + x, y0 + y, Z[(y0 + y) * wide + x0 + x], 0); num[k] = out.v.length / 4; } return num[k] - 1; };
  const split = (ax, ay, bx, by, cx, cy) => { const mx = (ax + bx) >> 1, my = (ay + by) >> 1; if (Math.abs(ax - cx) + Math.abs(ay - cy) > 1 && off[my * N + mx] > most) { split(cx, cy, ax, ay, mx, my); split(bx, by, cx, cy, mx, my); } else out.i.push(point(ax, ay), point(bx, by), point(cx, cy)); };
  split(0, 0, T, T, T, 0); split(T, T, 0, 0, 0, T);
}

function open() {
  if (G !== null) return G || null; if (typeof document === 'undefined') { G = false; return null; }
  let c, gl; try { c = document.createElement('canvas'); gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, stencil: false, powerPreference: 'high-performance' }); } catch { gl = null; }
  if (!gl || (noChip(gl) && !LENS.any)) { G = false; return null; }
  try {
    const sh = (type, src) => { const q = gl.createShader(type); gl.shaderSource(q, src); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); return q; }, p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const q = gl.getActiveUniform(p, i).name; u[q] = gl.getUniformLocation(p, q); }
    G = { c, gl, p, u, strips: new Map(), less: 1, well: 0, late: 0, wait: 5, rose: false, rate: pictures() };
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); if (G && G.gl === gl) G = null; });
  } catch (e) { if (typeof console !== 'undefined') console.warn('relief: ' + String(e.message || e).slice(0, 200)); G = false; }
  return G || null;
}
export const raises = () => !!open();
const LAP = 1;
const layout = M => { const w = (M.x1 - M.x0) * M.p, h = (M.strip + LAP) * M.p + 6; return { deep: [0, h], map: [w / 2 + 4, h], cols: (M.x1 - M.x0) * LENS.fine, rows: (M.strip + LAP) * LENS.fine }; };
let pad = null;
function begin(M, i, im) {
  const { gl } = G, q = { im, M, i, step: 0, out: { v: [], i: [] }, n: 0 }; q.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, q.tex); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  return q;
}
function heights(q) {
  const { map: [x, y], cols, rows } = layout(q.M), W = Math.ceil((cols - 1) / T) * T + 1, D = document.createElement('canvas'); D.width = cols; D.height = rows; const g = pad = D.getContext('2d', { willReadFrequently: true }); g.drawImage(q.im, x, y, cols, rows, 0, 0, cols, rows); const p = g.getImageData(0, 0, cols, rows).data, Z = q.Z = new Uint16Array(W * rows); q.W = W;
  const A = new Int16Array(cols * rows), near = 11; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) A[j * cols + i] = p[4 * (j * cols + i)] * 64;
  for (let n = 0; n < 2; n++) { const O = A.slice(); for (let j = 0; j < rows; j++) for (let i = 1; i < cols - 1; i++) { const at = j * cols + i, v = O[at]; let s = 0, k = 0; for (let b = j ? -cols : 0; b <= (j < rows - 1 ? cols : 0); b += cols) for (let a = -1; a < 2; a++) { const w = O[at + b + a]; if (w - v < near * 64 && v - w < near * 64) { s += w; k++; } } A[at] = Math.round(s / k); } }
  for (let j = 0; j < rows; j++) for (let i = 0; i < W; i++) Z[j * W + i] = Math.max(128 * 64 + 32, A[j * cols + Math.min(i, cols - 1)]);
}
function hem(q) {
  const { v, i } = q.out, last = Math.floor((q.Z.length / q.W - 1) / T) * T, E = []; for (let k = 0; k < v.length; k += 4) if (v[k + 1] === last) E.push([v[k], k / 4]); E.sort((a, b) => a[0] - b[0]);
  const low = q.Z.length / q.W - 1, at = E.map(([x]) => { v.push(x, low, Math.max(128 * 64 + 32, q.Z[low * q.W + x] - 64), 0); return v.length / 4 - 1; });
  for (let k = 1; k < E.length; k++) if (E[k][0] !== E[k - 1][0]) i.push(E[k - 1][1], E[k][1], at[k], E[k - 1][1], at[k], at[k - 1]);
}
function sheet(q) {
  const { v, i } = q.out, n = v.length / 4, low = q.Z.length / q.W - 1; for (const [x, y] of [[0, 0], [q.W - 1, 0], [0, low], [q.W - 1, low]]) v.push(x, y, 128 * 64 + 32, 1);
  i.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
}
function skyOf(gl, im) {
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.REPEAT], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.activeTexture(gl.TEXTURE0); return t;
}
function further(q) {
  const { gl } = G; if (q.vao) return true; if (!q.Z) { heights(q); return false; }
  const across = (q.W - 1) / T, down = Math.floor((q.Z.length / q.W - 1) / T);
  if (q.step < across * down) { tile(q.Z, q.W, (q.step % across) * T, Math.floor(q.step / across) * T, q.out, LENS.rough / LENS.up * 64, down * T); q.step++; return false; }
  hem(q); sheet(q); q.vao = gl.createVertexArray(); gl.bindVertexArray(q.vao); q.vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q.vb); gl.bufferData(gl.ARRAY_BUFFER, new Uint16Array(q.out.v), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.UNSIGNED_SHORT, false, 8, 0);
  q.ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(q.out.i), gl.STATIC_DRAW); gl.bindVertexArray(null); q.n = q.out.i.length; q.Z = q.out = null; return true;
}
function letGo(i) { const q = G.strips.get(i), { gl } = G; if (!q) return; gl.deleteTexture(q.tex); if (q.vao) { gl.deleteVertexArray(q.vao); gl.deleteBuffer(q.vb); gl.deleteBuffer(q.ib); } G.strips.delete(i); }
export const reliefNow = () => (G ? { less: G.less, parts: [...G.strips.values()].map(q => q.n / 3) } : null);

export function pace(G, now) {
  const r = G.rate(now); if (!r) return;
  if (r < 40) { G.well = 0; if (++G.late > 1 && G.less > 0.55) { G.less -= 0.15; if (G.rose) { G.rose = false; G.wait *= 2; } } return; }
  G.late = 0; if (r > 55 && G.less < 1 && ++G.well >= G.wait) { G.well = 0; G.rose = true; G.less = Math.min(1, G.less + 0.15); }
}

export function relief(g, M, pics, L, k, x, sheen = null) {
  const { top, bottom } = L;
  if (!open()) return false; if (!LENS.any) pace(G, performance.now());
  const { c, gl, u, strips } = G, W = g.canvas.width, H = g.canvas.height, f = Math.min(1, LENS.sharp / k) * G.less, w = Math.round(W * f), h = Math.round(H * f), at = y => Math.min(M.n - 1, Math.max(0, Math.floor((y - M.y0) / M.strip))), a = at(top - 2), b = at(bottom + 60);
  if (G.dir !== M.dir) { for (const i of [...strips.keys()]) letGo(i); G.dir = M.dir; }
  for (const [i, q] of [...strips]) if (q.im !== pics[i] || i < a - 2 || i > b + 3) letGo(i);
  let spare = 2; for (let i = a; i <= Math.min(M.n - 1, b + 2); i++) {
    if (!pics[i]) { if (i <= at(bottom)) return false; continue; } let q = strips.get(i); if (q && q.vao) continue; const need = i <= at(bottom + 8); if (!need && !spare) break;
    if (!q) { strips.set(i, q = begin(M, i, pics[i])); if (!need) { spare = 0; break; } }
    while (need || spare > 0) { spare--; if (further(q)) break; }
  }
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const Y = layout(M);
  gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.useProgram(G.p);
  gl.uniform4f(u.map, 2 * k / W, 2 * x / W - 1, -2 * k / H, 1 + 2 * top * k / H); gl.uniform4f(u.eye, L.x, L.y, L.across, L.down); gl.uniform4f(u.was, LENS.across, LENS.down, LENS.set, L.still); gl.uniform4f(u.lay, ...Y.deep, ...Y.map); gl.uniform1i(u.own, 0); gl.uniform1i(u.above, 1); gl.uniform1i(u.below, 2); gl.uniform1i(u.sky, 3); if (sheen && !(G.sky && G.sky.im === sheen.im)) G.sky = { im: sheen.im, tex: skyOf(gl, sheen.im) }; gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, G.sky ? G.sky.tex : null);
  for (let i = a; i <= b; i++) {
    const q = strips.get(i); if (!q || !q.vao) continue; const y = M.y0 + i * M.strip;
    [q, strips.get(i - 1) || q, strips.get(i + 1) || q].forEach((s, n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, s.tex); });
    gl.uniform4f(u.size, 1 / q.im.width, 1 / q.im.height, M.p, M.strip); gl.uniform4f(u.org, M.x0, y, LENS.fine, LENS.up); gl.uniform3f(u.look, L.x - M.x0, top + 0.4 * (bottom - top) - y, LENS.deep / Math.max(1e-4, 1 - L.still)); gl.uniform4f(u.lies, 0, sheen ? y - sheen.y : 0, sheen ? 1 / sheen.h : 1, sheen ? sheen.a : 0);
    gl.bindVertexArray(q.vao); gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_INT, 0);
  }
  gl.bindVertexArray(null); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(c, 0, 0, W, H); g.restore(); return true;
}

const FLAT = new WeakMap();
export function unraised(im, M) {
  let q = FLAT.get(im); if (q) return q; const { deep, map, cols, rows } = layout(M), w = (M.x1 - M.x0) * M.p, h = M.strip * M.p, make = (a, b) => { const c = document.createElement('canvas'); c.width = a; c.height = b; return c; }; q = make(w, h + M.p / 2);
  const g = q.getContext('2d'), a = make(cols, rows), ag = a.getContext('2d', { willReadFrequently: true }), d = make(w / 2, h / 2), dg = d.getContext('2d'); ag.drawImage(im, map[0], map[1], cols, rows, 0, 0, cols, rows); const I = ag.getImageData(0, 0, cols, rows), p = I.data; for (let i = 0; i < p.length; i += 4) p[i + 3] = Math.max(0, Math.min(255, (126 - p[i]) * 255 / 14)); ag.putImageData(I, 0, 0);
  dg.drawImage(im, deep[0], deep[1], w / 2, h / 2, 0, 0, w / 2, h / 2); dg.globalCompositeOperation = 'destination-in'; dg.drawImage(a, 0, 0, cols, M.strip * LENS.fine, 0, 0, w / 2, h / 2); g.drawImage(im, 0, 0, w, q.height, 0, 0, w, q.height); g.globalCompositeOperation = 'lighter'; g.drawImage(d, 0, 0, w, h); FLAT.set(im, q); return q;
}
