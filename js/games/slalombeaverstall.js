import { openPictures } from './slalompictures.js';
import { lateness, noChip } from './slalomheadshow.js';
import { LAY, PICS } from './slalombeaverslay.js';
import { resting } from './slalomrest.js';

export const TALL = {
  across: 250, down: 290,
  sway: 0.42, lag: 0.55,
  back: 1.6,
  soft: 0.022, clear: 12,
  sharp: 9,
  bends: 14,
  any: false,
};
const COLS = 4, BORDER = 1, TOP = 64, W = PICS.x1 - PICS.x0, H = PICS.strip, HEM = 0.6, SHEER = 2.6;

const VS = `#version 300 es
precision highp float;
layout(location = 0) in vec4 a;
uniform vec4 map; uniform vec4 eye; uniform vec2 org; uniform vec4 lean[${TALL.bends}]; uniform float wide[${TALL.bends}];
out vec2 at; out float up, side;
void main() {
  vec2 p = org + a.xy; float h = smoothstep(.2, 6., a.z) * (1. - smoothstep(9., 11.5, a.z));
  for (int i = 0; i < ${TALL.bends}; i++) if (wide[i] > 0.) { vec2 d = org + a.xy - lean[i].xy; float w = h * (1. - smoothstep(wide[i], wide[i] + 1.6, length(vec2(d.x, (d.y + 2.2) * .72)))); p += lean[i].zw * w; p.y += .09 * dot(lean[i].zw, lean[i].zw) * w; }
  vec2 k = 1. / (1. - min(a.z, ${TOP - 4}.) / eye.zw), q = eye.xy + (p - eye.xy) * k;
  gl_Position = vec4(map.x * q.x + map.y, map.z * q.y + map.w, .9 - a.z / 40., 1.); at = a.xy; up = a.z; side = a.w;
}`, FS = `#version 300 es
precision highp float;
uniform sampler2D own, mask, high; uniform vec4 cell; uniform vec2 size, soft, least; uniform float past, from;
in vec2 at; in float up, side; out vec4 o;
void main() {
  if (from + at.y + up * 1.08 < past || up < least.x) discard;
  vec2 c = (cell.xy + at) * cell.zw; float whole = 1.;
  if (side != 0.) { float h = texture(high, c).r * ${TOP}. - abs(side); whole = clamp(sign(side) * h / max(fwidth(h), .02) + .5, 0., 1.); }
  float b = min(2.2, max(0., up - soft.y) * soft.x), m = texture(mask, c, b).r, w = .16 + .13 * b, k = smoothstep(.5 - w, .5 + w, m) * whole * smoothstep(least.x, least.y, up); if (k < .06) discard;
  o = vec4(texture(own, at * size, b).rgb * k, k);
}`;

let G = null;
resting(() => { const q = G; if (q) G = null; return q && q.gl; });
function open() {
  if (G !== null) return G || null; if (typeof document === 'undefined') { G = false; return null; }
  let c, gl; try { c = document.createElement('canvas'); gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: true, stencil: false, powerPreference: 'high-performance' }); } catch { gl = null; }
  if (!gl || (noChip(gl) && !TALL.any)) { G = false; return null; }
  try {
    const sh = (type, src) => { const q = gl.createShader(type); gl.shaderSource(q, src); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); return q; }, p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const q = gl.getActiveUniform(p, i).name; u[q] = gl.getUniformLocation(p, q); }
    G = { c, gl, p, u, strips: new Map(), less: 1, late: lateness({ least: 40 }), im: null };
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); if (G && G.gl === gl) G = null; });
  } catch (e) { if (typeof console !== 'undefined') console.warn('tall: ' + String(e.message || e).slice(0, 200)); G = false; }
  return G || null;
}
const picture = (gl, im, mips) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); if (mips) gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
const cellAt = i => [(i % COLS) * (W + 2 * BORDER) + BORDER, Math.floor(i / COLS) * (H + 2 * BORDER) + BORDER];
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function ready() {
  const s = openPictures(PICS).s, a = s.tallm && s.tallm.im, b = s.tallz && s.tallz.im, f = s.fill && s.fill.im; if (!a || !b || !f || !open()) return null; if (G.im === a) return G;
  const { gl } = G; G.im = a; G.mask = picture(gl, a, true); G.high = picture(gl, b, false); G.dots = a.width / (COLS * (W + 2 * BORDER)); G.wide = COLS * (W + 2 * BORDER); G.tall = a.height / G.dots;
  const c = G.fill = canvas(a.width / G.dots * 2, a.height / G.dots * 2), g = c.getContext('2d', { willReadFrequently: true }); g.filter = 'none'; g.imageSmoothingQuality = 'high'; g.drawImage(a, 0, 0, c.width, c.height); const M = g.getImageData(0, 0, c.width, c.height).data; g.drawImage(b, 0, 0, c.width, c.height); { const Z = g.getImageData(0, 0, c.width, c.height).data; G.high2 = new Float32Array(Z.length / 4); for (let i = 0; i < G.high2.length; i++) G.high2[i] = Z[4 * i] * TOP / 255; } g.drawImage(f, 0, 0, c.width, c.height); const I = g.getImageData(0, 0, c.width, c.height), D = I.data, w = c.width, h = c.height;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let m = 0; for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const X = x + k, Y = y + j; if (X >= 0 && Y >= 0 && X < w && Y < h) m = Math.max(m, M[4 * (Y * w + X)] * (j && k ? 0.7 : 1)); } D[4 * (y * w + x) + 3] = Math.min(255, m * 2.2); }
  g.putImageData(I, 0, 0); G.where = M; return G;
}
function further(q, i, rows) {
  if (q.vao) return true; const { gl } = G, { V, L } = q, [cx, cy] = cellAt(i), w = G.fill.width, z = (x, y) => G.high2[(cy * 2 + y) * w + cx * 2 + x], has = (x, y) => G.where[4 * ((cy * 2 + y) * w + cx * 2 + x)] > 12;
  const corner = (x, y, edge, up, own) => { let s = 0, n = 0; for (let b = -1; b < 1; b++) for (let a = -1; a < 1; a++) { const v = z(x + a, y + b); if (!up || (v > edge) === (up > 0)) { s += v; n++; } } return n ? s / n : own; };
  const quad = (x, y, d, edge, up, own) => { const n = V.length / 4; for (const [a, b] of [[0, 0], [d, 0], [0, d], [d, d]]) V.push((x + a) / 2, y + b >= 2 * H ? H + (d ? HEM * (y + b - 2 * H + 1) * 0.5 : 0) : (y + b) / 2, corner(x + a, Math.min(2 * H, y + b), edge, up, own), up * edge); L.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); };
  const span = (x, y, d) => { let lo = 99, hi = 0; for (let b = -1; b <= d; b++) for (let a = -1; a <= d; a++) { const v = z(x + a, Math.min(2 * H + 1, y + b)); lo = Math.min(lo, v); hi = Math.max(hi, v); } return [lo, hi]; };
  const end = Math.min(2 * H, q.y + 2 * rows); for (let y = q.y; y < end; y += 2) for (let x = 0; x < 2 * W; x += 2) {
    let on = false; for (let b = -1; b < 3 && !on; b++) for (let a = -1; a < 3; a++) if (has(x + a, y + b)) { on = true; break; } if (!on) continue;
    const [lo, hi] = span(x, y, 2); if (hi - lo < SHEER + 1.5) { quad(x, y, 2, 0, 0, 0); continue; }
    for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) { const [l, h] = span(x + a, y + b, 1); if (h - l < SHEER) quad(x + a, y + b, 1, 0, 0, 0); else { const m = (l + h) / 2; quad(x + a, y + b, 1, m, -1, l); quad(x + a, y + b, 1, m, 1, h); } }
  }
  q.y = end; if (end < 2 * H) return false;
  q.vao = gl.createVertexArray(); gl.bindVertexArray(q.vao); q.vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0);
  q.ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(L), gl.STATIC_DRAW); gl.bindVertexArray(null); q.n = L.length; q.V = q.L = null; return true;
}
function letGo(i) { const q = G.strips.get(i), { gl } = G; if (!q) return; gl.deleteTexture(q.tex); if (q.vao) { gl.deleteVertexArray(q.vao); gl.deleteBuffer(q.vb); gl.deleteBuffer(q.ib); } G.strips.delete(i); }
const PLATES = new Map();
resting(() => { PLATES.clear(); });
export function plate(i) {
  const im = openPictures(PICS).g[i]; if (!im) return null; if (!ready()) return im; let q = PLATES.get(i); if (q && q.im === im) return q.c;
  const c = q ? q.c : PLATES.size > 7 ? PLATES.get([...PLATES.keys()].sort((a, b) => Math.abs(b - i) - Math.abs(a - i))[0]).c : canvas(im.width, im.height); for (const [k, v] of PLATES) if (v.c === c) PLATES.delete(k);
  const g = c.getContext('2d'), [x, y] = cellAt(i); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0); g.drawImage(G.fill, x * 2, y * 2, W * 2, H * 2, 0, 0, c.width, c.height); PLATES.set(i, { im, c }); return c;
}
export function eyeOf(R, x, dt, calm) { const e = 50 + TALL.sway * (x - 50); R.eye = calm ? null : R.eye == null || !(dt >= 0) || Math.abs(x - (R.eyed ?? x)) > 30 ? e : R.eye + (e - R.eye) * (1 - Math.exp(-dt / TALL.lag)); R.eyed = x; }
const SOFT = [...(LAY.reeds || []).map(q => [...q, 1]), ...LAY.stands.filter(q => q[2] === 'b').map(q => [q[0], q[1], q[3] + 0.6, 0.6])].sort((a, b) => a[1] - b[1]);
export function stirs(R, [x, y], up, vx, vy, dt) {
  const L = R.leans ||= new Map(); if (!(dt > 0)) return; const v = Math.hypot(vx, vy), go = Math.min(1.2, v / 45);
  if (up < 3 && v > 4) for (let i = 0; i < SOFT.length; i++) { const q = SOFT[i]; if (q[1] < y - 8) continue; if (q[1] > y + 8) break; if (!L.has(i) && Math.hypot(q[0] - x, q[1] - y) < q[2] + 1.6) L.set(i, { x: 0, y: 0, u: 0, v: 0 }); }
  for (const [i, m] of L) {
    const q = SOFT[i], dx = q[0] - x, dy = q[1] - y, d = Math.hypot(dx, dy) || 1, near = up < 3 && v > 4 ? Math.max(0, Math.min(1, (q[2] + 1.6 - d) / 1.6)) : 0, n = Math.max(1, Math.ceil(dt * 240)), e = dt / n;
    const ax = near * q[3] * (1.3 * dx / d + 1.4 * vx / (v || 1)) * go, ay = near * q[3] * (0.5 * dy / d + 1.7 * vy / (v || 1)) * go, k = near ? 420 : 130, c = near ? 16 : 2.9;
    for (let j = 0; j < n; j++) { m.u += ((ax - m.x) * k - m.u * c) * e; m.v += ((ay - m.y) * k - m.v * c) * e; m.x += m.u * e; m.y += m.v * e; }
    if (!near && Math.hypot(m.x, m.y) + Math.hypot(m.u, m.v) * 0.1 < 0.05) L.delete(i);
  }
}
export function flattens(R, front, high, from, dt) {
  if (!(dt > 0)) return; const L = R.leans ||= new Map(); for (let i = 0; i < SOFT.length; i++) { const q = SOFT[i], d = front - q[1]; if (q[1] < from) continue; if (d < 0) break; const k = high * Math.max(0, 1 - Math.max(0, d - 40) / 80); if (k < 0.05) continue; let m = L.get(i); if (!m) L.set(i, m = { x: 0, y: 0, u: 0, v: 0 }); const to = q[3] * k * (1.5 + 0.25 * Math.sin(front * 0.4 + i * 2)), e = Math.min(dt, 0.03); m.v += ((to - m.y) * 260 - m.v * 20) * e; m.u += ((q[0] < 50 ? -0.35 : 0.35) * to - m.x) * 160 * e - m.u * 14 * e; }
}
const seenFrom = (R, top, bottom) => (R.eye == null ? [50, bottom, 1e6, 1e6] : [R.eye, bottom, TALL.across * R.high, TALL.down * R.high]);

function draw(R, top, bottom, k, past, box, least = -1) {
  const { c, gl, u, strips } = G, w = c.width, h = c.height, M = PICS, at = y => Math.min(M.g.length - 1, Math.max(0, Math.floor((y - M.y0) / H))), wide = w / k;
  gl.viewport(0, 0, w, h); if (box) { gl.enable(gl.SCISSOR_TEST); gl.scissor(box[0], h - box[1] - box[3], box[2], box[3]); } else gl.disable(gl.SCISSOR_TEST);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(G.p);
  gl.uniform4f(u.map, 2 / wide, -1 - 2 * M.x0 / wide, -2 * k / h, 1 + 2 * top * k / h); gl.uniform4f(u.eye, ...seenFrom(R, top, bottom)); gl.uniform2f(u.soft, R.eye == null ? 0 : TALL.soft, TALL.clear); gl.uniform1f(u.past, past); gl.uniform2f(u.least, least, least < 0 ? -.5 : least + 2.5); { const L = [...(R.leans || [])].slice(-TALL.bends), a = new Float32Array(4 * TALL.bends), b = new Float32Array(TALL.bends); L.forEach(([i, m], j) => { const q = SOFT[i]; a.set([q[0], q[1], m.x, m.y], 4 * j); b[j] = q[2]; }); gl.uniform4fv(u['lean[0]'], a); gl.uniform1fv(u['wide[0]'], b); }
  gl.uniform1i(u.own, 0); gl.uniform1i(u.mask, 1); gl.uniform1i(u.high, 2);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, G.mask); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, G.high); gl.activeTexture(gl.TEXTURE0); gl.uniform2f(u.size, 1 / W, 1 / H);
  for (let i = at(top); i <= at(bottom + 40); i++) { const q = strips.get(i); if (!q || !q.n) continue; const y = M.y0 + i * H, [cx, cy] = cellAt(i); gl.bindTexture(gl.TEXTURE_2D, q.tex); gl.uniform2f(u.org, M.x0, y); gl.uniform1f(u.from, y); gl.uniform4f(u.cell, cx, cy, 1 / G.wide, 1 / G.tall); gl.bindVertexArray(q.vao); gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_INT, 0); }
  gl.bindVertexArray(null);
}
export function tall(g, R, top, bottom, sx, sy, u) {
  if (!ready()) return false; if (G.less > 0.55 && !TALL.any && G.late(performance.now())) G.less -= 0.15;
  { const z = g.getTransform().a / (window.devicePixelRatio || 1); R.high = z > 0.5 && z < 1 ? z ** -TALL.back : 1; }
  const P = openPictures(PICS).g, at = y => Math.min(P.length - 1, Math.max(0, Math.floor((y - PICS.y0) / H))), a = at(top), b = at(bottom), n = PICS.g.length;
  for (const [i, q] of [...G.strips]) if (q.im !== P[i] || i < a - 1 || i > b + 2) letGo(i);
  for (let i = a, spare = 1; i <= Math.min(n - 1, b + 2); i++) {
    if (!P[i]) continue; let q = G.strips.get(i); if (q && q.vao) continue; if (i > b && !spare) break; spare = 0;
    if (!q) { G.strips.set(i, q = { im: P[i], tex: picture(G.gl, P[i], true), V: [], L: [], y: 0, n: 0 }); if (i > b) break; } if (further(q, i, i > b ? 12 : H)) plate(i);
  }
  const k = G.k = Math.min(TALL.sharp, u * (window.devicePixelRatio || 1)) * G.less, w = Math.round(W * k), h = Math.round((bottom - top) * k); if (G.c.width !== w || G.c.height !== h) { G.c.width = w; G.c.height = h; }
  draw(R, top, bottom, k, -1e9, null); g.save(); g.imageSmoothingEnabled = true; g.drawImage(G.c, sx(PICS.x0), sy(top), W * u, h / k * u); g.restore(); return true;
}
let nearby = null;
export function before(g, R, [x, y], up, top, bottom, sx, sy, u, past = y + 0.6, low = 7.5) {
  if (!G || !G.im || !G.k) return; const k = G.k, r = 9, x0 = Math.max(0, Math.floor((x - r - PICS.x0) * k)), y0 = Math.max(0, Math.floor((y - up - r - 3 - top) * k)), w = Math.min(G.c.width - x0, Math.ceil(2 * r * k)), h = Math.min(G.c.height - y0, Math.ceil(2 * r * k)); if (w < 2 || h < 2) return;
  draw(R, top, bottom, k, past, [x0, y0, w, h], low); const c = nearby ||= canvas(8, 8), q = c.getContext('2d'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } else { q.globalCompositeOperation = 'copy'; } q.drawImage(G.c, x0, y0, w, h, 0, 0, w, h);
  const X = (x - PICS.x0) * k - x0, Y = (y - up - top) * k - y0 - 3 * k, f = q.createRadialGradient(X, Y, 0, X, Y, r * k); f.addColorStop(0.62, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)'); q.globalCompositeOperation = 'destination-in'; q.fillStyle = f; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'source-over';
  g.drawImage(c, sx(PICS.x0 + x0 / k), sy(top + y0 / k), w / k * u, h / k * u);
}
