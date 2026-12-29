import { lateness, noChip } from './slalomheadshow.js';
import { resting } from './slalomrest.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const hash = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return v - Math.floor(v); };
const noise = (x, y, z) => {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), q = v => v * v * (3 - 2 * v), a = q(x - i), b = q(y - j), c = q(z - k), l = (p, r, t) => p + (r - p) * t, h = (u, v, w) => hash(i + u, j + v, k + w);
  return l(l(l(h(0, 0, 0), h(1, 0, 0), a), l(h(0, 1, 0), h(1, 1, 0), a), b), l(l(h(0, 0, 1), h(1, 0, 1), a), l(h(0, 1, 1), h(1, 1, 1), a), b), c);
};
const fbm = (x, y, z, n) => { let s = 0, a = 0.5; for (let i = 0; i < n; i++) { s += a * noise(x, y, z); a *= 0.5; x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; z = z * 2.03 + 1.9; } return s; };

export function boulderMesh(M = 44) {
  const V = [], I = [], unit = v => { const l = Math.hypot(...v); return v.map(q => q / l); };
  const cuts = [...Array(15)].map((_, i) => ({ d: unit([hash(i, 1, 5) - 0.5, hash(i, 2, 7) - 0.5, hash(i, 3, 9) - 0.5]), h: 0.8 + 0.15 * hash(i, 4, 2) }));
  const shape = u => {
    let p = u.map(v => v * 1.05);
    for (const { d, h } of cuts) { const over = p[0] * d[0] + p[1] * d[1] + p[2] * d[2] - h; if (over > 0) p = p.map((v, i) => v - over * d[i] * 0.86); }
    const k = 1 + 0.17 * (fbm(u[0] * 1.7 + 4, u[1] * 1.7, u[2] * 1.7, 3) - 0.44) + 0.10 * (fbm(u[0] * 4.6, u[1] * 4.6 + 9, u[2] * 4.6, 3) - 0.44);
    return p.map(v => v * k);
  };
  for (let f = 0; f < 6; f++) {
    const base = V.length / 6;
    for (let i = 0; i <= M; i++) for (let j = 0; j <= M; j++) {
      const a = Math.tan((i / M - 0.5) * Math.PI / 2), b = Math.tan((j / M - 0.5) * Math.PI / 2), c = [[1, a, b], [-1, b, a], [b, 1, a], [a, -1, b], [a, b, 1], [b, a, -1]][f], u = unit(c), e = 0.012;
      const t = unit(Math.abs(u[2]) < 0.9 ? [-u[1], u[0], 0] : [0, -u[2], u[1]]), w = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]];
      const p = shape(u), at = (q, s) => shape(unit(u.map((v, n) => v + q[n] * s))), p1 = at(t, e), p2 = at(w, e), A = p1.map((v, n) => v - p[n]), B = p2.map((v, n) => v - p[n]);
      const n = unit([A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]]);
      V.push(...p, ...n);
      if (i < M && j < M) { const q = base + i * (M + 1) + j; I.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2); }
    }
  }
  return { v: new Float32Array(V), i: new Uint16Array(I) };
}

export const TALL = 0.75, ROOM = 1.22;
const SHAPE = `#version 300 es
precision highp float; layout(location=0) in vec3 p; layout(location=1) in vec3 n; uniform mat3 turn; out vec3 own, nn, at;
void main(){ own = p; at = turn * p; nn = turn * n; gl_Position = vec4(at.x / ${ROOM.toFixed(2)}, -(at.y - at.z) * ${TALL} / ${ROOM.toFixed(2)}, -(at.y + at.z) * .3, 1.); }`;
const LOOK = `#version 300 es
precision highp float; in vec3 own, nn, at; uniform mat3 turn; uniform vec3 sun; uniform vec4 lit; uniform float dust; out vec4 o;
float h(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float ns(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y), mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fb(vec3 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * ns(p); a *= .5; p = p * 2.03 + 5.3; } return s; }
float high(vec3 p){ float b = p.z * 5.2 + p.x * 1.5 + 2.6 * fb(p * 1.7); return .62 * fb(p * 3.6) + .15 * smoothstep(.15, .7, abs(fract(b) - .5) * 2.) + .34 * fb(p * 11.); }
void main(){
  vec3 p = own + 11.; float e = .02, h0 = high(p); vec3 g = vec3(high(p + vec3(e,0,0)), high(p + vec3(0,e,0)), high(p + vec3(0,0,e))) - h0;
  vec3 N = normalize(normalize(nn) - turn * g * 4.4);

  float z = own.z * 1.0 + own.x * .28 + .62 * (fb(p * 1.3) - .45), q = z * 2.5, bed = fb(vec3(q, 3., 1.)), thin = ns(vec3(q * 3.7, p.x * .9, p.y * .9));
  vec3 c = mix(vec3(.40,.085,.045), vec3(.66,.185,.085), smoothstep(.25, .42, bed)); c = mix(c, vec3(.80,.35,.17), smoothstep(.42, .52, bed)); c = mix(c, vec3(.88,.55,.33), smoothstep(.52, .60, bed) * (1. - smoothstep(.62, .68, bed))); c = mix(c, vec3(.42,.10,.075), smoothstep(.62, .74, bed));
  c *= .62 + .7 * thin; c *= .5 + 1.0 * fb(p * 7.); 
  float old = smoothstep(.52, .70, fb(p * 1.9 + 20.)); c = mix(c, vec3(.13,.05,.06), old * .62);

  float s = smoothstep(.50, .60, fb(p * 1.45 + 4.) + .30 * (.5 - h0) + .16 * (fb(p * 9.) - .5)); vec3 snow = vec3(.93,.94,.98);
  c = mix(c, snow, s); N = normalize(mix(N, normalize(nn), s * .6));
  c = mix(c, vec3(.74,.30,.18), dust * .4 * (1. - s));

  float up = at.z * .5 + .5, on = up < .5 ? mix(lit.x, lit.y, up * 2.) : mix(lit.y, lit.z, up * 2. - 1.), l = max(dot(N, sun), 0.), wrap = max(dot(normalize(at), sun) + .15, 0.);
  float hollow = mix(.55, 1., smoothstep(.25, .6, h0)), under = smoothstep(-1.05, -.2, at.z);
  vec3 L = vec3(2.45, 1.86, 1.30) * l * smoothstep(0., .25, wrap) * on;
  L += mix(vec3(.20,.12,.15), vec3(.37,.40,.70), smoothstep(-.7, 1., N.z)) * 1.0 * hollow * (.35 + .65 * under);
  L += vec3(.62,.34,.26) * (max(-N.z, 0.) * .5 + .12) * (.35 + .65 * on) * under;
  L += lit.w * vec3(.52,.20,.10) * (abs(N.x) * .28 + .3);
  vec3 see = vec3(0., .7071, .7071); float rim = pow(1. - max(dot(normalize(nn), see), 0.), 3.); L += rim * vec3(.24,.26,.42) * .5;
  c *= L; c = c / (1. + max(c.r, max(c.g, c.b)) * .24) * 1.08; o = vec4(pow(clamp(c, 0., 1.), vec3(.4545)), 1.);
}`;

const norm = v => { const l = Math.hypot(...v); return v.map(q => q / l); };
const turned = ([w, x, y, z]) => [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)];
export function openBoulder(px = 420, sun = [-1.22, -0.62, 1]) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = px;
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, SHAPE], [gl.FRAGMENT_SHADER, LOOK]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
  const M = boulderMesh(), U = n => gl.getUniformLocation(p, n), at = { turn: U('turn'), sun: U('sun'), lit: U('lit'), dust: U('dust') };
  gl.bindVertexArray(gl.createVertexArray()); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, M.v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, M.i, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  const s = norm(sun), it = { canvas, gl, fine: 1, lost: () => gl.isContextLost(),
    draw(q, lit, dots, dust = 0) {
      const w = Math.max(16, Math.min(px, Math.ceil(dots * it.fine)));
      gl.useProgram(p); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.viewport(0, px - w, w, w); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix3fv(at.turn, false, turned(q)); gl.uniform3f(at.sun, ...s); gl.uniform4f(at.lit, ...lit); gl.uniform1f(at.dust, dust); gl.drawElements(gl.TRIANGLES, M.i.length, gl.UNSIGNED_SHORT, 0); return w;
    } };
  return it;
}

export const STONE = { any: false, it: null, off: false, lost: 0, late: null };
resting(() => { const it = STONE.it; STONE.it = null; return it && it.gl; });
export function realBoulder() {
  if (STONE.off || typeof document === 'undefined') return null;
  if (STONE.it && STONE.it.lost()) { STONE.it = null; if (STONE.lost++ > 2) STONE.off = true; }
  if (!STONE.it && !STONE.off) try { STONE.it = openBoulder(); if (!STONE.it || (!STONE.any && noChip(STONE.it.gl))) { STONE.it = null; STONE.off = true; } else STONE.late = lateness({ least: 40 }); } catch (e) { STONE.it = null; STONE.off = true; STONE.why = String((e && e.message) || e); }
  return STONE.it;
}
export const pace = now => { const b = STONE.it; if (b && !STONE.any && STONE.late(now) && b.fine > 0.5) b.fine -= 0.2; };
