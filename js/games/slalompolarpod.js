import { play } from '../core/sfx.js';
import { resting, shut } from './slalomrest.js';
import { ACTS, BEND, COAT, NODES, NOISE, Pod, Water, bring } from './slalomnarwhals.js';
const { sin, cos, abs, min, max, hypot, exp, ceil, PI } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export const SEA = { x: 50, y: 5416, m: 6, wide: 23, tall: 12.5, up: 1.5 };
const TOP = [5388, 5388, 5391, 5394, 5399, 5398, 5396, 5394, 5391, 5386, 5385, 5387, 5390, 5393, 5398, 5400, 5402, 5401, 5402, 5401, 5399], FOOT = [5440, 5442, 5442, 5440, 5438, 5436, 5434, 5435, 5437, 5436, 5434, 5433, 5433, 5435, 5437, 5438, 5438, 5439, 5439, 5438, 5436];
const row = (T, x) => { const q = clamp((x + 12) / 6, 0, T.length - 1.001), i = q | 0; return lerp(T[i], T[i + 1], q - i); }, hillX = x => SEA.x + x * SEA.m;
export const EDGE = { far: x => (SEA.y - row(TOP, hillX(x))) / SEA.m, near: x => (SEA.y - row(FOOT, hillX(x))) / SEA.m };
const inside = (x, y, r = 1.6) => [clamp(x, -14, 14), clamp(y, EDGE.near(x) + 0.35 + 0.5 * r, EDGE.far(x) - 0.5 - 0.7 * r)];
const RIPPLES = { x: -11.5, y: -4.8, w: 23, h: 9.6, nx: 184, ny: 78 };

const seen = w => abs(w.x) < 7;
const HERE = {
  inside, meet: [-0.6, -1.35], lolls: seen, at: { old: { x: -3.4, y: -1.4, white: 0.95 }, dark: { x: 2.6, y: -1.3, white: 0.55 }, mother: { x: 10.2, y: 1.0, yaw: -PI / 2, z: -1.4, white: 0.8 }, calf: { x: 11.9, y: 2.15, yaw: -PI / 2, z: -1.2 }, young: { x: -10.2, y: 1.3, yaw: 1.45, z: -1.3, white: 0.35 } },
  begin(p) { p.meet(...HERE.meet); p.mother.busy = HERE.by(p, p.mother); p.young.busy = HERE.young(p, p.young); },
  *by(p, w) { yield* ACTS.rolls(w, 3, 0.5, 1.0); yield* ACTS.lies(w, 6); },
  *young(p, w) { yield* ACTS.rolls(w, 2, -3.4, 1.7); yield* ACTS.dives(w, 1.35); },
  place(p, w) { let best = null, far = -1; for (let i = 0; i < 7; i++) { const [x, y] = inside(lerp(-7.5, 7.5, p.rnd()), lerp(-3, 3.5, p.rnd())), d = min(...p.all.filter(o => o !== w && o.grey < 1).map(o => hypot(o.x - x, (o.y - y) * 1.6)), 0.7 * hypot(w.x - x, w.y - y) + 1.5); if (d > far) { far = d; best = [x, y]; } } return best; },
};

const TALL = 0.86, SUN = [-0.80, 0.30, 0.52];
const HEAD = `#version 300 es
precision highp float; const float SEA = 0.; const vec3 SUN = normalize(vec3(${SUN.join()})), EYE = normalize(vec3(0., -${TALL}, 1.)); uniform vec2 half_; const float UP = ${SEA.up.toFixed(2)};
vec4 lay(vec3 w){ return vec4(w.x / half_.x, (w.y + w.z * ${TALL} - UP) / half_.y, -w.z / 9., 1.); } vec3 lin(vec3 c){ return pow(max(c, 0.), vec3(2.2)); } vec3 scr(vec3 c){ return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
${NOISE}`;
const WHALE = [HEAD + BEND + ' gl_Position = lay(W); }', HEAD + `in vec3 W, N; in vec2 Q; in float K; in vec3 B; uniform sampler2D skin; uniform float white, grey, flip, t; out vec4 o;
void main(){ float up = W.z; vec3 n = normalize(N), v = EYE, alb; if (dot(n, v) < 0. && K > .5 && K < 3.5) n = -n; float wet = 1., gloss = .5;
${COAT}
  alb = mix(alb, vec3(.62, .64, .62), .22 * step(K, 3.5) * (1. - grey) * white); float d = dot(n, SUN); vec3 c = alb * (vec3(1.75, 1.62, 1.42) * max(d * .94 + .06, 0.) + mix(vec3(.14, .22, .30), vec3(.46, .56, .74), n.z * .5 + .5));
  vec3 h = normalize(SUN + v); c += vec3(1., .96, .86) * (pow(max(dot(n, h), 0.), 70.) * .9 + pow(max(dot(n, h), 0.), 14.) * .10) * step(0., up) * step(K, 3.5);
  if (up >= 0.) { c = mix(c, vec3(.55, .74, .82), .50 * smoothstep(.10, .0, up + .09 * noise(W.xy * 6. + t))); o = vec4(scr(c), 1.); return; }

  float dp = -up, wave = noise(W.xy * 2.6 + vec2(t * .7, -t * .5)) * noise(W.xy * 4.1 - vec2(t * .6, t * .4)); c *= vec3(exp(-dp * 1.5), exp(-dp * .36), exp(-dp * .22)) * (.78 + 1.0 * wave); c += vec3(.004, .055, .085) * (1. - exp(-dp * 1.3)); float a = exp(-dp * .62) * smoothstep(3.6, 1.6, dp) * .94;
  a = mix(a, 1., smoothstep(.16, .0, dp) * .6); o = vec4(scr(c) * a, a); }`];
const SHEET = [HEAD + 'in vec2 p; out vec2 W; void main(){ W = p; gl_Position = lay(vec3(p, 0.)); }', HEAD + `in vec2 W; uniform sampler2D rip; uniform float t; out vec4 o;
void main(){ vec2 s = texture(rip, (W - vec2(${RIPPLES.x.toFixed(2)}, ${RIPPLES.y.toFixed(2)})) / vec2(${RIPPLES.w.toFixed(2)}, ${RIPPLES.h.toFixed(2)})).xy; float k = length(s); s += .10 * k * vec2(noise(W * 5. + t) - .5, noise(W.yx * 5. - t) - .5);
  float lit = dot(s, vec2(.9, -.35)), a = smoothstep(.02, .22, lit) * .62, b = smoothstep(.02, .20, -lit) * .42; vec3 c = vec3(.80, .93, .97) * a + vec3(.03, .13, .24) * b; o = vec4(c, min(1., a + b)); }`];
const MIST = [HEAD + 'in vec4 p; in vec4 c; uniform float unit; out vec4 C; out vec2 Z; void main(){ gl_Position = lay(p.xyz); gl_PointSize = max(1.5, p.w * unit); C = c; Z = p.xy * 7. + p.w * 3.; }',
HEAD + 'in vec4 C; in vec2 Z; out vec4 o; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); if (r > 1.) discard; float a = C.a * (C.a > .7 ? 1. : pow(1. - r, 1.3) * smoothstep(.12, .85, noise(q * 2.2 + Z) * .7 + noise(q * 5. - Z) * .4)); o = vec4(C.rgb * a, a); }'];

let GL = null;
resting(() => { const it = GL; GL = null; return it && it.gl; });
async function open(dir) {
  const c = document.createElement('canvas'), g = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'high-performance' }), it = { c, gl: g, ready: false }; if (!g) return it;
  c.addEventListener('webglcontextlost', e => { e.preventDefault(); it.lost = true; if (GL === it) GL = null; });
  const [bin, skin] = await Promise.all([bring(dir + 'whale.bin', 'bin'), bring(dir + 'skin.webp')]); if (g.isContextLost()) return it;
  const prog = ([a, b]) => { const p = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, a], [g.FRAGMENT_SHADER, b]]) { const q = g.createShader(k); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(q)); g.attachShader(p, q); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = g.getUniformLocation(p, n); } return { p, u, a: n => g.getAttribLocation(p, n) }; };
  const buf = (kind, data, use = g.STATIC_DRAW) => { const b = g.createBuffer(); g.bindBuffer(kind, b); g.bufferData(kind, data, use); return b; }, vao = f => { const v = g.createVertexArray(); g.bindVertexArray(v); f(); g.bindVertexArray(null); return v; }, at = (P, name, size, type, norm, stride, off) => { const l = P.a(name); if (l < 0) return; g.enableVertexAttribArray(l); g.vertexAttribPointer(l, size, type, norm, stride, off); };
  const W = it.W = prog(WHALE), S = it.S = prog(SHEET), M = it.M = prog(MIST), n = new DataView(bin).getUint32(0, true); it.n = new DataView(bin).getUint32(4, true);
  it.body = vao(() => { buf(g.ARRAY_BUFFER, new Uint8Array(bin, 8, n * 16)); at(W, 'p', 3, g.SHORT, false, 16, 0); at(W, 'k', 1, g.SHORT, false, 16, 6); at(W, 'nn', 3, g.BYTE, true, 16, 8); at(W, 'uv', 2, g.UNSIGNED_SHORT, true, 16, 12); buf(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(bin.slice(8 + n * 16))); });
  const { x, y, w, h } = RIPPLES; it.sheet = vao(() => { buf(g.ARRAY_BUFFER, new Float32Array([x, y, x + w, y, x, y + h, x + w, y + h])); at(S, 'p', 2, g.FLOAT, false, 8, 0); });
  it.mistV = vao(() => { it.mistB = buf(g.ARRAY_BUFFER, new Float32Array(1), g.DYNAMIC_DRAW); at(M, 'p', 4, g.FLOAT, false, 32, 0); at(M, 'c', 4, g.FLOAT, false, 32, 16); });
  const set = (mip, wrap) => { g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, wrap); };
  it.skin = g.createTexture(); g.bindTexture(g.TEXTURE_2D, it.skin); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, skin); g.generateMipmap(g.TEXTURE_2D); set(true, g.CLAMP_TO_EDGE);
  it.rip = g.createTexture(); g.bindTexture(g.TEXTURE_2D, it.rip); g.texStorage2D(g.TEXTURE_2D, 1, g.RG16F, RIPPLES.nx, RIPPLES.ny); set(false, g.CLAMP_TO_EDGE);
  it.ready = true; return it;
}
const STILL = { im: null, src: 'courses/ends/35-polar-star/above.webp' };
export const warmPod = dir => { if (GL || typeof document === 'undefined') return; const it = GL = { ready: false }; open(dir).then(q => { if (GL === it) GL = q; else shut(q.gl); }, () => { if (GL === it) GL = { ready: false }; }); };

export class Shoal {
  constructor(rnd = Math.random) { this.rnd = rnd; this.pod = new Pod(rnd, HERE); this.water = new Water(RIPPLES, (x, y) => min(y - EDGE.near(x) - 0.2, EDGE.far(x) - 0.3 - y)); this.mist = []; this.t = 0; }
  step(dt, near = 0) {
    this.t += dt; this.pod.step(dt); for (const w of this.pod.all) { w.y = clamp(w.y, EDGE.near(w.x) + 0.45, EDGE.far(w.x) - 0.45); if (w.puff) { w.puff = 0; this.puffs(w, near); } this.drips(w, dt); } this.water.feel(this.pod.all, []); this.water.step(dt);
    for (const m of this.mist) { const d = exp(-m.drag * dt); m.vx = (m.vx - 0.5) * d + 0.5; m.vy *= d; m.vz = m.vz * d - m.g * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; m.t += dt; } this.mist = this.mist.filter(m => m.t < m.life && (m.puff || m.z > 0));
  }
  puffs(w, near) {
    const r = this.rnd, i = 3, k = w.k, at = j => w.P[i * 3 + j] + w.U[i * 3 + j] * 0.36 * k, X = at(0), Y = at(1), Z = max(0.02, at(2)), u = [0, 1, 2].map(j => w.U[i * 3 + j]);
    for (let j = 0; j < 70 * k; j++) { const a = r() * 6.28, s = 0.8 * Math.sqrt(r()), v = (1.6 + 3 * r()) * Math.sqrt(k); this.mist.push({ puff: 1, x: X, y: Y, z: Z, vx: u[0] * v + s * cos(a), vy: u[1] * v + s * sin(a), vz: u[2] * v, t: -0.25 * r() * r(), life: 1.1 + 1.3 * r(), r: (0.05 + 0.09 * r()) * k, grow: (0.18 + 0.42 * r()) * k, a: 0.20 + 0.14 * r(), g: 0.12, drag: 2.3 }); }
    if (near > 0) try { play('blow', { gain: 0.42 * near * k, rate: 1.28 - 0.30 * k + 0.05 * r(), pan: clamp(w.x / 12, -0.6, 0.6) }); } catch {  }
  }
  drips(w, dt) { const r = this.rnd; for (const i of [0, 2, 5, NODES - 2, NODES - 1]) { const z = w.P[i * 3 + 2], was = (w.was || (w.was = {}))[i] ?? z, up = (z - was) / max(dt, 1e-3); w.was[i] = z; if (z < 0.05 || z > 1.4) continue; if (r() < (up > 0.15 ? 30 * up : 1.6) * dt * w.k) this.mist.push({ x: w.P[i * 3] + (r() - 0.5) * 0.5 * w.k, y: w.P[i * 3 + 1] + (r() - 0.5) * 0.3, z: max(0.03, z - 0.2 * w.k), vx: 0.4 * (r() - 0.5), vy: 0.4 * (r() - 0.5), vz: 0.3, t: 0, life: 1, r: 0.02 + 0.02 * r(), a: 0.8, g: 7, drag: 0.2 }); } }
  draw(g2, sx, sy, u, k) {
    const it = GL, box = [sx(SEA.x - SEA.wide / 2 * SEA.m), sy(SEA.y - (SEA.tall / 2 + SEA.up) * SEA.m), SEA.wide * SEA.m * u, SEA.tall * SEA.m * u]; g2.globalAlpha = 1; g2.imageSmoothingEnabled = true;
    if (!it || !it.ready || it.lost) { if (!STILL.im) { STILL.im = new Image(); STILL.im.src = STILL.src; } if (STILL.im.complete && STILL.im.naturalWidth) g2.drawImage(STILL.im, ...box); return false; } const g = it.gl, W = min(2048, ceil(SEA.wide * SEA.m * k / 32) * 32), H = ceil(W * SEA.tall / SEA.wide); if (it.c.width !== W || it.c.height !== H) { it.c.width = W; it.c.height = H; }
    g.viewport(0, 0, W, H); g.clearColor(0, 0, 0, 0); g.depthMask(true); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.disable(g.CULL_FACE); g.enable(g.DEPTH_TEST); g.disable(g.BLEND); const half = P => g.uniform2f(P.u.half_, SEA.wide / 2, SEA.tall / 2), bind = t => { g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); };
    g.useProgram(it.W.p); half(it.W); bind(it.skin); g.uniform1i(it.W.u.skin, 0); g.uniform1f(it.W.u.t, this.t); g.bindVertexArray(it.body);
    for (const w of this.pod.all) { g.uniform3fv(it.W.u.P, w.P); g.uniform3fv(it.W.u.T, w.T); g.uniform3fv(it.W.u.U, w.U); for (const [n, v] of [['size', w.k], ['tusk', w.tusk], ['flap', w.flap], ['white', w.white], ['grey', w.grey], ['flip', w.flip]]) g.uniform1f(it.W.u[n], v); g.drawElements(g.TRIANGLES, it.n, g.UNSIGNED_SHORT, 0); }
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.depthMask(false); g.useProgram(it.S.p); half(it.S); bind(it.rip); g.pixelStorei(g.UNPACK_ALIGNMENT, 4); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, RIPPLES.nx, RIPPLES.ny, g.RG, g.FLOAT, this.water.s); g.uniform1i(it.S.u.rip, 0); g.uniform1f(it.S.u.t, this.t); g.bindVertexArray(it.sheet); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    if (this.mist.length) { const A = new Float32Array(this.mist.length * 8); let n = 0; for (const m of this.mist) { if (m.t < 0) continue; const p = m.t / m.life, r = m.puff ? m.r + m.grow * (1 - exp(-2.2 * m.t)) : m.r, a = m.puff ? m.a * ss(0, 0.05, p) * (1 - p) ** 1.5 : m.a; A.set([m.x, m.y, m.z, 2 * r, 0.96, 0.98, 1, m.puff ? min(0.6, a) : a], n++ * 8); } g.disable(g.DEPTH_TEST); g.useProgram(it.M.p); half(it.M); g.bindVertexArray(it.mistV); g.bindBuffer(g.ARRAY_BUFFER, it.mistB); g.bufferData(g.ARRAY_BUFFER, A, g.DYNAMIC_DRAW); g.uniform1f(it.M.u.unit, W / SEA.wide); g.drawArrays(g.POINTS, 0, n); }
    g.bindVertexArray(null); g.depthMask(true); g2.drawImage(it.c, ...box); return true;
  }
}
