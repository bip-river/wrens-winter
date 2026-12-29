import { resting } from './slalomrest.js';

const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const some = (x, y, z) => { const s = Math.sin(Math.round(x * 50) * 12.9898 + Math.round(y * 50) * 78.233 + Math.round(z * 50) * 37.719) * 43758.5453; return s - Math.floor(s); };

const VERT = `#version 300 es
precision highp float; precision highp sampler2D; layout(location=0) in vec3 p; layout(location=1) in vec4 n; layout(location=2) in float id;
uniform sampler2D mid, going; uniform vec4 box, eye, skin; uniform float only; out vec3 was, is, nn, n0; out vec2 uv; out vec3 kk; flat out float seed, own, top;
void main(){
  ivec2 i = ivec2(int(id), 0); vec4 c = texelFetch(mid, i, 0); vec2 g = texelFetch(going, i, 0).xy; seed = c.w; own = step(1.5, g.y); g.y -= 2. * own; float strain = g.y; g.y = max(0., g.y - .22) / .78; float a = max(g.x, 0.), b = fract(seed * 7.31), d = fract(seed * 23.7), turn = 6.28318 * d;
  vec3 r = p - c.xyz; r.xy -= normalize(r.xy + 1e-4) * min(.2, length(r.xy) * .1) * g.y * exp(p.z / 16.);
  vec3 ax = normalize(vec3(cos(turn), sin(turn), .5 * (b - .5))); float w = (.04 * (seed - .5)) * g.y * g.y + (.9 + 2.6 * b) * a * smoothstep(-.1, .4, a), C = cos(w), S = sin(w);
  bool still = a <= 0. && g.y <= 0.; vec3 q = r * C + cross(ax, r) * S + ax * dot(ax, r) * (1. - C), m = n.xyz * C + cross(ax, n.xyz) * S + ax * dot(ax, n.xyz) * (1. - C);
  q += c.xyz + vec3((seed - .5) * 15. * a, (b - .5) * 10. * a, -.5 * g.y * g.y * d - 14. * a - 125. * a * a);
  top = step(n.w, -1e-4); if (still) q = p;
  was = p; is = q; nn = m; n0 = n.xyz; uv = (vec2(p.x, p.y - p.z) - skin.xy) / skin.zw; kk = vec3(n.w, smoothstep(0., .12, a), strain); if (only > .5 && g.x <= 0.) { gl_Position = vec4(2., 2., 2., 1.); return; }
  float f = max(.2, 1. - (q.z - eye.w) / eye.z); vec2 e = (eye.xy + (vec2(q.x, q.y - q.z) - eye.xy) / f - box.xy) / box.zw * 2. - 1.; gl_Position = vec4(e.x * f, -e.y * f, clamp((-(q.y - eye.y + q.z) + .5 * step(.001, n.w) * step(a, 0.)) / 420., -.99, .99) * f, f);
}`;
const FRAG = `#version 300 es
precision highp float; in vec3 was, is, nn, n0; in vec2 uv; in vec3 kk; flat in float seed, own, top; uniform sampler2D ground; uniform vec3 tone; uniform float deep, dark; out vec4 o;
const vec3 SUN = normalize(vec3(-1.12, -.8, 1.));
float spot(vec2 p){ p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.y * 7.13); }
float soft(vec2 p){ vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(spot(i), spot(i + vec2(1., 0.)), f.x), mix(spot(i + vec2(0., 1.)), spot(i + 1.), f.x), f.y); }
vec3 rough(vec3 p){ p = mat3(.36, .48, -.8, -.8, .6, 0., .48, .64, .6) * p; return vec3(soft(p.yz), soft(p.zx + 7.), soft(p.xy + 3.)) - .5; }
float lit(vec3 n){ return .5 + .62 * max(dot(n, SUN), 0.) + .16 * n.z; }
void main(){
  vec3 k = kk; if (top > .5) k.x = min(k.x, -1e-4);
  vec3 N = normalize(nn + (rough(was * vec3(.42, .42, .3)) * 1.1 + rough(was * vec3(1.3, 1.3, .8) + 11.) * .5 + rough(was * 4.1 + 5.) * .5) * (k.x < 0. ? .6 * k.y : 1.)); float l = lit(N), moved = k.y;

  float turned = clamp(l / lit(normalize(n0)), .45, 1.3), e = max(0., -k.x) / max(fwidth(k.x), 1e-4); vec3 dim = mix(vec3(.52, .6, .9), vec3(1.), smoothstep(.5, 1., turned)) * max(1., turned);
  vec3 paint = texture(ground, uv).rgb * mix(vec3(1.), dim, moved); if (k.x < 0.) paint *= mix(vec3(1.), vec3(.42, .55, .84), .8 * smoothstep(.0, .4, k.z) * (1. - smoothstep(.6, 2.6, e)) * (1. - moved));

  float d = -was.z, along = was.x * .8 + was.y * .6, n = soft(vec2(along * .4, d * .3) + seed * 9.), lay = soft(vec2(along * .05, d * .55) + 40.), wall = step(1.01, k.x);
  vec3 ice = mix(vec3(.62, .82, .97), vec3(.16, .44, .84), smoothstep(1., 30., d + 7. * (n - .5))) * (.9 + .22 * lay); ice += .1 * smoothstep(.62, .8, n) * vec3(.8, .95, 1.);
  float milk = smoothstep(.35, .85, soft(vec2(along * .16, d * .12) + seed * 17.)); ice = mix(ice, vec3(.74, .9, 1.), .3 * milk);
  float snow = 1. - smoothstep(2.4, 4.6, d + 2.4 * (n - .5)); ice = mix(ice * (.4 + .68 * l), mix(vec3(.50, .63, .93), vec3(.95, .96, 1.), smoothstep(.45, 1.05, l)), snow); ice *= mix(vec3(1.), mix(vec3(.2, .36, .66), vec3(.5, .62, .8), wall), dark * (1. - moved));
  float bare = clamp(k.x, 0., 1.); vec3 c = mix(paint, ice, bare); c *= mix(vec3(1.), tone, own * mix(1., snow, bare));
  float gone = max(0., was.z - is.z), far = 1. - exp(-(gone + .9 * max(0., d - 8.) * moved) / 15.); c = mix(c, vec3(.045, .2, .53) * (.62 + .34 * l + .22 * n + .2 * lay), far);
 
  float a = 1. - max(smoothstep(deep * .8, deep * 1.1, -is.z) * moved, smoothstep(32., 52., gone)); if (k.x > 0. && dark > .9) a *= mix((1. - smoothstep(1.5, 5., d)) * step(.22, k.z), 1., moved); if (kk.x > 1.5 && dark > .9 && moved <= 0. && k.z < .22) { c = paint; a = 1. - smoothstep(18., 30., d); }
  if (a < .02) discard; o = vec4(c * a, a);
 
}`;

const all = new Set();
resting(() => { const L = [...all]; all.clear(); return L.map(q => { q.gone = true; return q.gl; }); });

export function openBlocks() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 16; const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const p = gl.createProgram(); for (const [t, q] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const h = gl.createShader(t); gl.shaderSource(h, q); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p); const U = {}; for (const n of ['mid', 'going', 'box', 'eye', 'skin', 'only', 'ground', 'tone', 'deep', 'dark']) U[n] = gl.getUniformLocation(p, n);
  gl.uniform1i(U.ground, 1); gl.uniform1i(U.mid, 2); gl.uniform1i(U.going, 3); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const most = gl.getParameter(gl.MAX_TEXTURE_SIZE), sets = new Map();
  const tex = (at, small, big) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE1 + at); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, small], [gl.TEXTURE_MAG_FILTER, big], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const it = { gl, canvas, gone: false, sets,
    add(id, s, blocks, out, deep, dark) {
      const { V, K, from, mids } = shapes(blocks, out), vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      for (const [i, data, n] of [[0, V, 3], [1, K, 5]]) { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, Math.min(4, n), gl.FLOAT, false, n * 4, 0); if (i) { gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 20, 16); } }
      const T = [tex(0, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR)]; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s.im); gl.generateMipmap(gl.TEXTURE_2D);
      T.push(tex(1, gl.NEAREST, gl.NEAREST)); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, blocks.length, 1, 0, gl.RGBA, gl.FLOAT, mids); T.push(tex(2, gl.NEAREST, gl.NEAREST)); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, blocks.length, 1, 0, gl.RG, gl.FLOAT, new Float32Array(blocks.length * 2));
      sets.set(id, { vao, T, from, deep, dark, skin: [s.x, s.y, s.w, s.h], go: new Float32Array(blocks.length * 2), n: blocks.length });
    },
    draw(id, box, u, eye, tone, a, b, only = false) {
      const q = sets.get(id), f = Math.min(u, 8, most / box[2], most / box[3]), w = Math.max(2, Math.ceil(box[2] * f)), h = Math.max(2, Math.ceil(box[3] * f)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (b <= a) return canvas; gl.bindVertexArray(q.vao); for (let i = 0; i < 3; i++) { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, q.T[i]); } gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, q.n, 1, gl.RG, gl.FLOAT, q.go);
      gl.uniform4f(U.box, ...box); gl.uniform4f(U.eye, ...eye); gl.uniform4f(U.skin, ...q.skin); gl.uniform1f(U.deep, q.deep); gl.uniform1f(U.dark, q.dark); gl.uniform1f(U.only, only ? 1 : 0); gl.uniform3f(U.tone, ...tone); gl.drawArrays(gl.TRIANGLES, q.from[a], q.from[b] - q.from[a]); return canvas;
    } };
  all.add(it); return it;
}
function shapes(blocks, out) {
  const V = [], K = [], from = [], mids = new Float32Array(blocks.length * 4);
  for (const [i, B] of blocks.entries()) {
    from.push(V.length / 3); const [z0, z1] = B.z, m = Math.max(1, Math.ceil((z0 - z1) / 12)), rings = [];
    for (let j = 0; j <= m; j++) { const z = z0 + (z1 - z0) * j / m; rings.push(B.ring.map(([x, y, side]) => {
      if (side) { const [X, Y, on] = out(side, x, y + (some(y, side, z + 5) - 0.5) * 4 * Math.min(1, -z / 6), z); return [X, Y, z, on]; }
      const w = z < -0.01 ? Math.min(1, -z / 5) : 0; return [x + (B.lean ? B.lean(x, y, z) : 0) + (some(x, y, z) - 0.5) * 1.8 * w, y + (some(y, x, z + 3) - 0.5) * 1.6 * w, z + (z < -0.01 ? (some(x + 7, y, z) - 0.5) * Math.min(10, -z * 0.3) : 0), 0]; })); }
    const c = [0, 0, 0]; let count = 0; for (const r of rings) for (const p of r) { for (let j = 0; j < 3; j++) c[j] += p[j]; count++; } for (let j = 0; j < 3; j++) c[j] /= count; mids.set([...c, some(c[0], c[1], c[2])], i * 4);
    const tri = (a, b, d, painted, rim, flat) => { const [u, v] = flat || [[0, 1, 2].map(j => b[j] - a[j]), [0, 1, 2].map(j => d[j] - a[j])], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, way = n[0] * (a[0] - c[0]) + n[1] * (a[1] - c[1]) + n[2] * (a[2] - c[2]) < 0 ? -1 : 1; for (const [i3, p] of [a, b, d].entries()) { V.push(p[0], p[1], p[2]); K.push(...n.map(q => q / l * way), painted === true ? (rim || !i3 ? -1 : -0.001) : painted ? (a[3] || b[3] || d[3] ? 0 : 2) : 1, i); } };
    const N = B.ring.length, cap = (r, painted) => { const q = [0, 1, 2].map(j => r.reduce((a, p) => a + p[j], 0) / N); if (!painted) q[2] += (some(q[0], q[1], q[2]) - 0.5) * 3; for (let j = 0; j < N; j++) tri(q, r[j], r[(j + 1) % N], painted, B.ring[j][2] && B.ring[(j + 1) % N][2], [[1, 0, 0], [0, 1, 0]]); };
    cap(rings[0], z0 > -0.01); cap(rings[m], false);
    for (let j = 0; j < m; j++) for (let e = 0; e < N; e++) { const f = (e + 1) % N, wall = B.ring[e][2] && B.ring[f][2] ? 1 : false; const P = rings[j][e], Q = rings[j][f], R = rings[j + 1][e], T = rings[j + 1][f], flat = [[0, 1, 2].map(i => T[i] - P[i]), [0, 1, 2].map(i => Q[i] - R[i])]; tri(P, Q, R, wall, 0, flat); tri(Q, T, R, wall, 0, flat); }
  }
  from.push(V.length / 3); return { V, K, from, mids };
}
