import { lateness, noChip } from './slalomheadshow.js';
import { resting } from './slalomrest.js';

export const RELIEF = { on: true, any: false, eye: 380, sharp: 8, it: new Map() };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

const NONE = [0, 0], STRAIGHT = new Float32Array(9), EDGE = 36;
const VERT = `#version 300 es
#define EDGE ${EDGE}.
precision highp float; in float high; uniform highp vec4 box; uniform vec4 grid; uniform highp vec2 eye; uniform float far; uniform vec4 up; uniform vec2 span; uniform highp vec4 piece; uniform highp vec4 fell; uniform float left; out vec2 uv; out vec2 at; out float h; out float off;
void main(){
  float n = grid.w, i = float(gl_VertexID); vec2 k = vec2(mod(i, n) - EDGE, floor(i / n)); at = grid.xy + k; uv = piece.z > 0. ? (at - piece.xy) / piece.zw : vec2(k.x / (n - 1. - 2. * EDGE), k.y / grid.z);
  h = span.x + high * (span.y - span.x); if (left < 1.) h *= mix(left, 1., smoothstep(.96, 1.04, length((at - fell.xy) / fell.zw))); float z = h - up.w * clamp((at.y - up.y) / (up.z - up.y), 0., 1.) - up.x, w = max(.2, 1. - z / far); off = z; vec2 p = (eye + (at - eye) / w - box.xy) / box.zw * 2. - 1.;
  gl_Position = vec4(p.x * w, -p.y * w, clamp(-z / 260., -.99, .99) * w, w);
}`;
const FRAG = `#version 300 es
precision mediump float; in vec2 uv; in highp vec2 at; in float h; in float off; uniform sampler2D ground; uniform vec4 soft; uniform sampler2D wing; uniform highp vec4 past; uniform highp vec4 low; uniform vec2 rise; uniform vec4 tone; uniform sampler2D veil; uniform highp vec4 lies; uniform vec2 thins; uniform highp vec4 box; uniform highp vec2 eye; uniform highp vec4 dots; uniform highp vec4 piece; uniform float clear; uniform highp vec4 dawn; uniform highp vec3 waves[3]; out vec4 o;
vec3 at_(vec2 d, float b){ vec2 p = uv + d * soft.zw; vec3 c = texture(ground, p, b).rgb; if (past.w > past.z && (p.x < 0. || p.x > 1.)) { vec2 q = vec2(p.x < 0. ? .5 + p.x / past.x * .5 : .5 + (p.x - 1.) / past.x * .5, (at.y + d.y - past.z) / (past.w - past.z)); c = mix(c, texture(wing, q).rgb, smoothstep(0., .12, q.y) * smoothstep(1., .88, q.y)); } return c; }
void main(){ float k = smoothstep(low.x, low.y, at.y) * smoothstep(low.w, low.z, at.y), a = mix(1., smoothstep(rise.x, rise.y, h), k); 
  float s = clamp((-off - soft.x) * soft.y / (200. - off), 0., 1.6); vec3 g;
  if (s < .06) g = at_(vec2(0.), 0.); else { float b = log2(max(1., s * 4.)); g = .2 * at_(vec2(0.), b); for (int i = 0; i < 8; i++) { float a = 2.399 * float(i) + .6; g += .1 * at_(s * sqrt((float(i) + 1.) / 8.) * vec2(cos(a), sin(a)), b); } }
  vec3 c = g * mix(1., mix(tone.x, tone.y, smoothstep(tone.z, tone.w, h)), k);
  if (thins.y > 0.) { highp vec2 p = box.xy + vec2(gl_FragCoord.x, dots.y - gl_FragCoord.y) / dots.xy * box.zw; vec4 v = texture(veil, (eye + (p - eye) * dots.z - lies.xy) / lies.zw); c = mix(c, v.rgb / max(v.a, .01), v.a * smoothstep(thins.y, thins.x, h) * k); }
  float whole = 1.; if (piece.z > 0.) { if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) discard; whole = texture(ground, uv).a; } a *= clear; if (dawn.w > 0.) { highp float e = dawn.x; for (int i = 0; i < 3; i++) e += waves[i].x * sin(at.x * waves[i].y + waves[i].z); a *= smoothstep(0., 1., (at.y + dawn.y * (at.x - 50.) - e) / dawn.z); }
  o = vec4(c * a, whole * a); }`;

function heights(im, { cols }, w, rows) {
  const c = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0);
  const D = q.getImageData(0, 0, im.width, im.height).data, H = new Uint8Array(w * rows), R = (rows - 1) / cols;
  for (let y = 0; y < rows; y++) { const k = Math.min(cols - 1, Math.floor(y / R)), r = y - k * R; for (let x = 0; x < w; x++) H[y * w + x] = D[(r * im.width + k * w + x) * 4]; }
  return H;
}

const letGo = gl => { const e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); };
function open(im, P, shape) {
  const W = P.x1 - P.x0 + 1, N = P.strip, ROWS = P.g.length * N + 1, H = heights(im, shape, W, ROWS), high = (x, y) => { const X = clamp(Math.round(x - P.x0), 0, W - 1), Y = clamp(Math.round(y - P.y0), 0, ROWS - 1); return shape.lo + H[Y * W + X] / 255 * (shape.hi - shape.lo); };
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 16;
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'high-performance' }); if (!gl) return { high, dead: true };
  if (noChip(gl) && !RELIEF.any) { letGo(gl); return { high, dead: true }; }
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
  gl.bindAttribLocation(p, 0, 'high'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
  const U = {}; for (const n of ['box', 'grid', 'eye', 'far', 'up', 'span', 'ground', 'low', 'rise', 'tone', 'veil', 'lies', 'thins', 'dots', 'soft', 'wing', 'past', 'piece', 'fell', 'left', 'clear', 'dawn', 'waves']) U[n] = gl.getUniformLocation(p, n);
  const C = W + 2 * EDGE, V = new Uint8Array(C * ROWS * 4); for (let y = 0; y < ROWS; y++) for (let x = 0; x < C; x++) { const k = Math.abs(x - EDGE); V[(y * C + x) * 4] = H[y * W + (k < W ? k : 2 * (W - 1) - k)]; }
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW);
  const I = new Uint16Array((C - 1) * N * 6); let k = 0; for (let y = 0; y < N; y++) for (let x = 0; x < C - 1; x++) { const a = y * C + x; I[k++] = a; I[k++] = a + C; I[k++] = a + 1; I[k++] = a + 1; I[k++] = a + C; I[k++] = a + C + 1; }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); gl.enableVertexAttribArray(0);
  const plain = (small = gl.LINEAR) => { for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, small], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
  const sets = [new Map(), new Map()], room = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  const picture = (i, im, tex) => {
    let t = tex.get(i); gl.activeTexture(gl.TEXTURE1); if (t && t.im === im) { gl.bindTexture(gl.TEXTURE_2D, t.t); return; }
    if (!t) { const free = [...tex.keys()].sort((a, b) => Math.abs(b - i) - Math.abs(a - i))[0]; if (tex.size > 4) { t = tex.get(free); tex.delete(free); } else t = { t: gl.createTexture() }; tex.set(i, t); }
    gl.bindTexture(gl.TEXTURE_2D, t.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); plain(gl.LINEAR_MIPMAP_LINEAR); t.im = im;
  };
  const loose = new Map();
  const sheet = q => {
    let t = loose.get(q.id); gl.activeTexture(gl.TEXTURE1); if (t && t.key === q.key) { gl.bindTexture(gl.TEXTURE_2D, t.t); return; }
    if (!t) { if (loose.size > 7) { const old = loose.keys().next().value; t = loose.get(old); loose.delete(old); } else t = { t: gl.createTexture() }; loose.set(q.id, t); }
    gl.bindTexture(gl.TEXTURE_2D, t.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, q.im); plain(); t.key = q.key;
  };
  const mist = gl.createTexture(); let side = null;
  const past = (im, a, b) => { if (!side && im) { side = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, side); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); plain(); } gl.uniform1i(U.wing, 3); gl.uniform4f(U.past, side ? im.width / 2 / (im.height / (b - a)) / (W - 1) : 1, 0, side ? a : 0, side ? b : 0); };
  return { canvas, gl, high, shape, fine: 1, close: () => letGo(gl), late: lateness({ least: 40 }), lost: () => gl.isContextLost(),
    draw(g, box, u, eye, q) {
      const f = Math.min(u, RELIEF.sharp, room / box[2], room / box[3]) * this.fine, w = Math.max(2, Math.ceil(box[2] * f)), h = Math.max(2, Math.ceil(box[3] * f)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.uniform1i(U.ground, 1); gl.uniform4f(U.box, ...box); gl.uniform2f(U.eye, ...eye); gl.uniform1f(U.far, shape.eye || RELIEF.eye); gl.uniform4f(U.up, ...q.up || [0, 0, 1, 0]); gl.uniform2f(U.span, shape.lo, shape.hi); gl.uniform4f(U.low, ...q.low || [1e6, 2e6, 3e6, 4e6]); gl.uniform2f(U.rise, ...q.rise || [0, 1]); gl.uniform4f(U.tone, ...q.tone || [1, 1, 0, 1]); gl.uniform1i(U.veil, 2); gl.uniform2f(U.thins, ...q.veil ? q.veil.thins : [0, 0]);
      gl.uniform4f(U.soft, ...q.soft || [0, 0], 1 / (W - 1), 1 / N); gl.uniform4f(U.piece, 0, 0, 0, 0); gl.uniform1f(U.clear, 1); gl.uniform4f(U.dawn, 0, 0, 1, 0); gl.uniform4f(U.fell, ...q.fell ? q.fell.at : [0, 0, 1, 1]); gl.uniform1f(U.left, q.fell ? q.fell.left : 1); if (q.past) past(...q.past); else gl.uniform4f(U.past, 1, 0, 0, 0);
      if (q.veil) { gl.uniform4f(U.lies, ...q.veil.lies); gl.uniform4f(U.dots, w, h, 1 - q.veil.thins[0] / (shape.eye || RELIEF.eye), 0); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, mist); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, q.veil.im); plain(); }
      const a = Math.max(0, Math.floor((box[1] - (q.more || NONE)[0] - P.y0) / N)), b = Math.min(P.g.length - 1, Math.floor((box[1] + box[3] + (q.more || NONE)[1] - P.y0) / N)); let all = true;
      const mesh = (i, r0 = 0, r1 = N) => { if (r1 <= r0) return; gl.vertexAttribPointer(0, 1, gl.UNSIGNED_BYTE, true, 4, i * N * C * 4); gl.uniform4f(U.grid, P.x0, P.y0 + i * N, N, C); gl.drawElements(gl.TRIANGLES, (r1 - r0) * (C - 1) * 6, gl.UNSIGNED_SHORT, r0 * (C - 1) * 12); };
      const row = (y, i) => clamp(y - P.y0 - i * N, 0, N), edge = o => { const w = o.waves || STRAIGHT, far = Math.abs(o.dawn[1]) * (W / 2 + EDGE + Math.abs((P.x0 + P.x1) / 2 - 50)) + Math.abs(w[0]) + Math.abs(w[3]) + Math.abs(w[6]); return [Math.floor(o.dawn[0] - far), Math.ceil(o.dawn[0] + o.dawn[2] + far)]; };
      const under = i => { let r = N; for (const o of q.over || []) if (o.strips && o.strips[i] && (o.a ?? 1) === 1) r = Math.min(r, o.dawn ? row(edge(o)[1], i) : 0); return r; };
      for (let i = a; i <= b; i++) {
        const s = g[i], r = under(i); if (!r) continue; if (!s) { all = false; continue; } picture(i, s, sets[0]); mesh(i, 0, r);
      }
      if (q.over && q.over.length) {
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        const up = q.up || [0, 0, 1, 0], big = z => 1 / Math.max(0.2, 1 - (z - up[0]) / (shape.eye || RELIEF.eye)), sizes = [big(shape.lo - Math.max(0, up[3])), big(shape.hi - Math.min(0, up[3]))];
        for (const o of q.over) {
          gl.uniform1f(U.clear, o.a ?? 1); gl.uniform4f(U.dawn, ...o.dawn || [0, 0, 1], o.dawn ? 1 : 0); if (o.dawn) gl.uniform3fv(U.waves, o.waves || STRAIGHT);
          if (o.strips) { const from = o.dawn ? edge(o)[0] : -1e9; for (let i = a; i <= b; i++) if (o.strips[i] && row(from, i) < N) { picture(i, o.strips[i], sets[1]); mesh(i, row(from, i)); } continue; }
          sheet(o); if (o.add) gl.blendFunc(gl.ONE, gl.ONE); gl.uniform4f(U.piece, ...o.at); const X = [o.at[0], o.at[0] + o.at[2]].flatMap(x => sizes.map(k => (eye[0] + (x - eye[0]) * k - box[0]) / box[2] * w)), l = Math.floor(clamp(Math.min(...X) - 1, 0, w)), r = Math.ceil(clamp(Math.max(...X) + 1, 0, w));
          gl.enable(gl.SCISSOR_TEST); gl.scissor(l, 0, r - l, h); for (let i = Math.max(a, Math.floor((o.at[1] - P.y0) / N)); i <= Math.min(b, Math.floor((o.at[1] + o.at[3] - P.y0) / N)); i++) mesh(i, Math.floor(row(o.at[1], i)), Math.ceil(row(o.at[1] + o.at[3], i))); gl.disable(gl.SCISSOR_TEST); gl.uniform4f(U.piece, 0, 0, 0, 0); if (o.add) gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        }
      }
      gl.activeTexture(gl.TEXTURE0); return all;
    } };
}

const FEW = 3; let last = null;
resting(() => { last = null; return [...RELIEF.it.values()].map(q => { const it = q.it; q.it = null; return it && it.gl; }); });
function used(dir) {
  if (last === dir) return; last = dir; const q = RELIEF.it.get(dir); RELIEF.it.delete(dir); RELIEF.it.set(dir, q);
  const open = [...RELIEF.it.values()].filter(o => o.it && o.it.close); for (const o of open.slice(0, Math.max(0, open.length - FEW))) { o.it.close(); o.it = null; }
}

export function reliefOf(P, s, shape) {
  if (typeof document === 'undefined' || !RELIEF.on || !s) return null; let q = RELIEF.it.get(P.dir); if (q && q.off) return null;
  if (q && q.it && q.it.lost && q.it.lost()) { if (q.lost > 2) { q.off = true; return null; } q = { lost: q.lost + 1 }; RELIEF.it.set(P.dir, q); }
  if (!q) RELIEF.it.set(P.dir, q = { lost: 0 });
  if (!q.it) try { q.it = open(s.im, P, shape); } catch (e) { q.off = true; q.why = String(e && e.message || e); return null; }
  used(P.dir); return q.it.dead ? null : q.it;
}
export const bigger = (z, eye = RELIEF.eye) => 1 / Math.max(0.2, 1 - z / eye);
export function raised(g, it, [x, y], z, sx, sy, draw) { const k = bigger(z, it.shape.eye); g.save(); g.translate(sx(x), sy(y)); g.scale(k, k); g.translate(-sx(x), -sy(y)); draw(); g.restore(); }
export const keepUp = (it, now) => { if (it && it.late(now) && it.fine > 0.55) it.fine -= 0.15; };
