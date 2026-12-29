import { N, SNOW3, noise } from './slalomavalanchewall.js';
import { RUN } from './slalomavalanche.js';
import { lateness, noChip } from './slalomheadshow.js';
import { resting } from './slalomrest.js';

const { abs, min, max, sin, cos, sqrt, exp, ceil, floor, hypot, PI } = Math, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const NEAR = 150;

const some = seed => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const areaOf = P => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
const middle = P => { let x = 0, y = 0; for (const p of P) { x += p[0]; y += p[1]; } return [x / P.length, y / P.length]; };
function cut(P, [px, py], [nx, ny]) {
  const A = [], B = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], da = (a[0] - px) * nx + (a[1] - py) * ny, db = (b[0] - px) * nx + (b[1] - py) * ny; (da >= 0 ? A : B).push(a); if (da * db < 0) { const t = da / (da - db), c = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; A.push(c); B.push(c); } }
  return A.length > 2 && B.length > 2 ? [A, B] : null;
}
export function shatter(x0, y0, x1, y1, seed = 5) {
  const rnd = some(seed), out = [], split = (P, deep) => {
    const [cx, cy] = middle(P); let far = 0, dir = [1, 0]; for (const p of P) for (const q of P) { const d = hypot(p[0] - q[0], p[1] - q[1]); if (d > far) { far = d; dir = [(p[0] - q[0]) / d, (p[1] - q[1]) / d]; } }
    const A = areaOf(P), want = 22 * exp(2.9 * rnd() ** 1.15) * (deep > 9 ? 3 : 1); if (abs(A) < want || deep > 13) { if (abs(A) > 0.5) out.push(P); return; }
    const t = 0.85 * (rnd() - 0.5), n = [dir[0] * cos(t) - dir[1] * sin(t), dir[0] * sin(t) + dir[1] * cos(t)], k = 0.42 * far * (rnd() - 0.5), two = cut(P, [cx + n[0] * k, cy + n[1] * k], n); if (!two) { out.push(P); return; } split(two[0], deep + 1); split(two[1], deep + 1);
  };
  split([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 0); return out;
}

const LIT = `
uniform sampler2D map, skin; uniform float skinned; uniform highp sampler2DShadow dark; uniform vec4 sbox; uniform vec3 sun;
float lit(vec3 p, float soft){
  vec2 s = (p.xy + sun.xy * p.z - sbox.xy) / sbox.zw; float d = .5 - (p.z + .10) / 40., k = 0.; vec2 e = soft / sbox.zw;
  for (int i = 0; i < 5; i++) { vec2 q = i == 0 ? vec2(0.) : i == 1 ? vec2(1., .4) : i == 2 ? vec2(-.4, 1.) : i == 3 ? vec2(-1., -.4) : vec2(.4, -1.); k += texture(dark, vec3(s + e * q, d)); } return k / 5.;
}

vec3 snow(vec3 n, float s, float sky, float warm){
  float f = max(dot(n, normalize(vec3(-sun.xy, 1.))), 0.) * s; vec3 shade = mix(vec3(.47, .545, .82), vec3(.735, .752, .90), clamp(sky, 0., 1.));
  return mix(shade, vec3(1., .982, .962) * warm, clamp(1. - exp(-2.7 * f), 0., 1.));
}`;
const NOSE = `

uniform vec4 sheet; uniform float quick;
float nose(float x){ return sheet.x + sheet.y * (13. * sin(x * .055 + 1.) + 5. * sin(x * .17)); }
`;
const MOVE = `
uniform vec4 box, view; uniform vec3 sun; uniform float ran, u, clock, side; uniform vec2 crack, edge[32]; uniform float edge0;
float r1(float n){ return fract(sin(n * 127.1 + 311.7) * 43758.5453); }
vec2 edges(float y){ float f = clamp((y - edge0) / 8., 0., 30.99); int i = int(f); return mix(edge[i], edge[i + 1], fract(f)); }

float swell(vec2 m){ return sin(m.y * .13 + m.x * .045 - clock * 2.1) * .5 + sin(m.y * .071 - m.x * .11 - clock * 1.55 + 2.) * .5; }
uniform float inShade;
${NOSE}vec4 put(vec3 p){
  if (inShade > .5) { vec2 s = (p.xy + sun.xy * p.z - view.xy) / view.zw * 2. - 1.; return vec4(s, -p.z / 20., 1.); }
  vec2 q = (vec2(p.x + (p.x - 50.) * p.z * sheet.w, p.y - p.z) - box.xy) / box.zw * 2. - 1.; return vec4(q.x, -q.y, -(p.y + p.z - box.y) / box.w * .7 + .4, 1.);
}`;
const PLATE = `#version 300 es
precision highp float; layout(location=0) in vec4 a; layout(location=1) in vec3 b; uniform highp sampler2D plates; ${MOVE}
out vec3 P, N; out vec2 M; out float D; flat out vec4 I;

void main(){
  int id = int(a.w); vec4 A = texelFetch(plates, ivec2(id % 64, (id / 64) * 2), 0), R = texelFetch(plates, ivec2(id % 64, (id / 64) * 2 + 1), 0);
  float t0 = u - distance(A.xy, crack) / quick, t = max(0., t0 - A.w * smoothstep(1., 24., nose(A.x) - A.y)), open = 1. - exp(-t * 1.05), snap = smoothstep(0., .12, t), whole = 1. - smoothstep(0., .05, t);
  vec2 rel = a.xy; float w = 1. - min(.9, (.2 * snap + (.55 + 1.35 * R.y) * open) / A.z) + whole * .6 / A.z, nd = nose(A.x) - A.y, pile = exp(-max(nd, 0.) / 6.) * open;
  float gone = R.x < .26 ? smoothstep(.5 + 5. * R.y, 1.6 + 5. * R.y, t) * step(A.z, 4.2) : 0.; vec2 e = edges(A.y + ran); gone = max(gone, 1. - smoothstep(-1., 2.5, min(A.x - e.x, e.y - A.x) - 1.5 * R.z));
  w *= 1. - .8 * gone; vec2 off = (R.zw - .5) * (vec2(1.5, 1.9) * open + vec2(1.1, 2.6) * smoothstep(.5, 7., t)) + vec2(0., 2.2 * pile * R.x); float turn = (R.y - .5) * .55 * open / max(1., A.z * .45), c = cos(turn), s = sin(turn); mat2 T = mat2(c, s, -s, c); rel = T * rel * w;
  vec2 tip = (R.xz - .5) * 2. * open * min(.62, 2.3 / A.z) + vec2(0., -.34 * pile) + .09 * open * vec2(sin(clock * (1.6 + R.x) + 40. * R.w), sin(clock * (1.9 + R.y) + 50. * R.z)) / max(1., A.z * .5);
  vec2 m = A.xy + off; float up = open * (3.6 * (R.w - .56) + .8 * swell(m)) + 1.7 * pile * (.3 + R.w) + sheet.w * 480. * smoothstep(-3., 7., A.y + ran - sheet.x) * step(4., sheet.z) + .18 * snap * (R.y - .5) - gone * 2.8, z = up + dot(tip, rel) - (1. - a.z) * (sheet.z + 1.8);
  P = vec3(m + rel, z); N = normalize(mix(vec3((T * b.xy) - tip * b.z, b.z + dot(tip, T * b.xy)), vec3(0., 0., 1.), whole)); M = A.xy + a.xy; D = a.z; I = vec4(R.x, R.y, open, up); gl_Position = put(vec3(P.x, P.y + ran, P.z)); if (nd < -.6 || t0 <= 0. || (abs(b.z) < .5 && ran < .8 && nd < 9. && sheet.z >= 4.)) gl_Position = vec4(3., 3., 3., 1.);
}`;
const CRUMB = `#version 300 es
precision highp float; layout(location=0) in vec3 c; layout(location=1) in vec4 a; layout(location=2) in vec2 b; ${MOVE}
out vec3 P, N; out vec2 M; out float D; flat out vec4 I;

void main(){
  float size = abs(a.z), lies = step(a.z, 0.);
  float k = a.w, t = max(0., u - distance(a.xy, crack) / quick - b.x), rise = smoothstep(0., .9, t), roll = b.y * max(0., t - .4); vec3 q = c;
  vec3 h = vec3(r1(k + c.x * 3.1 + c.y * 7.7 + c.z * 5.3), r1(k * 1.3 + c.x * 5.9 + c.y * 2.3 + c.z * 9.1), r1(k * 1.7 + c.x * 8.3 + c.y * 4.1 + c.z * 2.9)) - .5;
  q = (q + h * .75) * vec3(.62 + .5 * r1(k + 1.), .62 + .5 * r1(k + 2.), .38 + .4 * r1(k + 3.)) * size;
  float g = 6.283 * r1(k + 4.) + roll * .25, i = 1.1 * (r1(k + 5.) - .5) - roll / max(.4, size), cg = cos(g), sg = sin(g), ci = cos(i), si = sin(i);
  q = vec3(q.x, q.y * ci - q.z * si, q.y * si + q.z * ci); q = vec3(q.x * cg - q.y * sg, q.x * sg + q.y * cg, q.z);
  vec2 m = a.xy + vec2(.5 * (r1(k + 6.) - .5), roll); vec2 e = edges(m.y + ran); float nd = nose(m.x) + 5. * r1(k + 12.) - m.y, pile = exp(-max(nd, 0.) / 5.) * rise; float in_ = smoothstep(-.6, 2.4, min(m.x - e.x, e.y - m.x) - 1. + 2. * (r1(k + 7.) - .5));
  float z = mix(-1.6 - size, -1.5 + 1.1 * r1(k + 8.) + .5 * size + .5 * swell(m) * rise + (roll > 0. ? .9 : 0.) + lies * (.75 + .6 * r1(k + 11.)) + 1.3 * pile + sheet.w * 480. * smoothstep(-3., 7., m.y + ran - sheet.x) * step(4., sheet.z), rise * in_);
  P = vec3(m, z) + q; N = normalize(q + vec3(0., 0., .2 * size)); M = m; D = 2.; I = vec4(r1(k + 9.), r1(k + 10.), 1., 0.); gl_Position = put(vec3(P.x, P.y + ran, P.z)); if (nd < 0. || u - distance(a.xy, crack) / quick < .07) gl_Position = vec4(3., 3., 3., 1.);
}`;
const FLOOR = `#version 300 es
precision highp float; layout(location=0) in vec2 c; ${MOVE}
out vec3 P, N; out vec2 M; out float D; flat out vec4 I; void main(){ vec2 at = box.xy + (c * .5 + .5) * box.zw * vec2(1., 1.06); P = vec3(at.x, at.y - ran, -sheet.z); N = vec3(0., 0., 1.); M = P.xy; D = 3.; I = vec4(0.); gl_Position = put(vec3(P.x, P.y + ran, P.z)); }`;
const RIM = `#version 300 es
precision highp float; layout(location=0) in vec4 a; layout(location=1) in vec3 b; ${MOVE}
out vec3 P, N; out vec2 M; out float D; flat out vec4 I;
void main(){ float t = u - distance(a.xy, crack) / quick, open = smoothstep(0., .5, t); P = vec3(a.x, a.y - ran, -a.z * sheet.z * open); N = b; M = vec2(a.w, a.z); D = 6. + a.z * .9; I = vec4(0.); gl_Position = t < 0. ? vec4(3., 3., 3., 1.) : put(vec3(P.x, a.y, P.z)); }`;
const BLOCK = `#version 300 es
precision highp float; layout(location=0) in vec4 a; layout(location=1) in vec4 b; uniform vec4 where, lean; ${MOVE}
out vec3 P, N; out vec2 M; out float D; flat out vec4 I;

void main(){
  vec3 p = a.xyz * where.w, n = b.xyz; float c = cos(lean.x), s = sin(lean.x), d = cos(lean.y), e = sin(lean.y); p = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); n = vec3(n.x * c + n.z * s, n.y, -n.x * s + n.z * c); p = vec3(p.x, p.y * d - p.z * e, p.y * e + p.z * d); n = vec3(n.x, n.y * d - n.z * e, n.y * e + n.z * d);
  P = p + vec3(where.x, where.y, where.z); N = n; M = a.xy * where.w; D = 4. + a.w; I = vec4(b.w, lean.z, 1., 0.); gl_Position = put(vec3(P.x, P.y + ran, P.z));
}`;
const FACE = `#version 300 es
precision highp float; precision highp sampler2D; in vec3 P, N; in vec2 M; in float D; flat in vec4 I; uniform float ran, u, clock; uniform vec4 posts[12]; uniform vec2 crack, edge[32]; uniform float edge0, above, show, worn; uniform vec2 skinAt; uniform float crown[64]; ${LIT} ${NOSE}
out vec4 o;
vec2 edges(float y){ float f = clamp((y - edge0) / 8., 0., 30.99); int i = int(f); return mix(edge[i], edge[i + 1], fract(f)); }

float furrow(vec2 at){ float k = 9.; for (int i = 0; i < 12; i++) { vec4 p = posts[i]; if (p.z <= 0.) continue; float d = at.y - p.y; if (d < -1. || d > p.z) continue; float w = p.w * sqrt(clamp((d + 1.) * .9, 0., 1.)) * (1. - d / p.z); k = min(k, abs(at.x - p.x) - w); } return k; }
void main(){
  if (worn > .5 && D < 5.5 && P.z < -.05 && P.y + ran - P.z > nose(P.x)) discard;
  vec4 g = texture(map, M / 31.), f = texture(map, M / 7.3); vec3 n = normalize(N); float al = 1.; vec2 at = vec2(P.x, P.y + ran);
  if (D < 1.5 && D >= 0. || D > 2.5 && D < 3.5) {
    float cut = furrow(at) + .5 * (f.b - .5); if (D < 1.5 && cut < 0.) discard;
  }
  if (D > 3.5 && D < 5.5 && P.z < -.5 + .8 * (g.b - .5)) discard;
#ifdef DARK
  o = vec4(1.);
#else
  if (D > 1.5 && D < 2.5) { n = normalize(cross(dFdx(P), dFdy(P))); if (n.y + n.z < 0.) n = -n; n = normalize(mix(n, normalize(N), .6)); }
  vec3 c; float s = lit(vec3(P.x, P.y + ran, P.z) + n * .12, .28);
  if (D < 1.5) {
    float top = smoothstep(.62, .8, n.z); vec2 e = vec2(texture(map, (M + vec2(.35, 0.)) / 23.).g - texture(map, (M - vec2(.35, 0.)) / 23.).g, texture(map, (M + vec2(0., .35)) / 23.).g - texture(map, (M - vec2(0., .35)) / 23.).g);
    vec3 m = normalize(n - vec3(e * 1.3 + (f.bb - .5) * .12, 0.) * top); float deep = clamp((I.w + .1 - P.z) / 1.8, 0., 1.), band = smoothstep(.35, .65, fract(P.z * 1.35 + .35 * g.g + I.x)); 
    c = snow(m, s, mix(.9 - .75 * deep, 1., top), 1.) * mix(mix(.95, 1.02, band), 1., top) * (.985 + .03 * f.b);

    if (skinned > .5) { vec3 own = texture(skin, vec2((M.x + 12.) / 124., (M.y - skinAt.x) / skinAt.y)).rgb; c = mix(c, mix(own * c / vec3(.905, .905, .935) * 1.03, mix(own, own * c / vec3(.94, .93, .948), smoothstep(.0, .35, I.z)), worn), top); }
  } else if (D < 2.5) c = snow(n, s, clamp(.45 + .3 * (P.z + .6) + .3 * n.z, 0., 1.), 1.) * (.98 + .04 * I.x);
  else if (D < 3.5) {
    vec4 q = texture(map, M / 3.7); vec3 m = normalize(vec3((q.a - .45) * .9, (q.r - .45) * .9, 1.)); c = snow(m, s, .15 + .5 * q.r, 1.) * .97;
    vec2 e = edges(at.y); float w = 1.6 * (texture(map, M / 9.).g - .5) + 1.2 * (f.r - .5); al = smoothstep(-.1, .5, min(at.x - e.x, e.y - at.x) - 1. + 1.6 * w); float cx = clamp((M.x + 12.) / 2., 0., 61.99); int ci = int(cx); float cr = mix(crown[ci], crown[ci + 1], fract(cx)); if (worn > .5) cr = min(cr, 104.); al *= mix(smoothstep(0., 3., M.y - cr + 4. * w), step(-.6, at.y - cr), worn); if (worn > .5) { vec2 B = at; float q = texture(map, vec2(B.x / 9., B.y / 90.)).g * .6 + texture(map, vec2(B.x / 3.1, B.y / 47.)).r * .4; float q2 = texture(map, vec2(B.x / 5.3 + .4, B.y / 70.)).g; c = snow(normalize(vec3((q - .45) * .42 + (q2 - .5) * .34 + (f.r - .5) * .16, .10, 1.)), s, .25 + .4 * q, .95) * vec3(.895, .898, .978) * (.955 + .08 * q2) * (.945 + .11 * g.g) * (.985 + .03 * f.b); }
    al *= smoothstep(.05, .09, u - distance(at, crack) / quick); float nd = nose(M.x) + 1.5 * w - M.y; if (nd < 0.) { vec3 at0 = vec3(P.x, P.y + ran + sheet.z, 0.); float k = (1. - lit(at0, .4)) * .62 * smoothstep(-30., -8., nd); c = vec3(.44, .53, .84); al = k * smoothstep(-.1, .5, min(at.x - e.x, e.y - at.x)); }
  } else if (D > 5.5) {
    float deep = (D - 6.) / .9, t = deep * 6. + .35 * (texture(map, vec2(M.x / 19., .3)).g - .5) + .12 * g.b, band = smoothstep(.0, .2, abs(fract(t) - .5)), hard = r_(floor(t + .5) * 3.1); vec4 q = texture(map, vec2(M.x / 7., deep * .5)); vec3 m = normalize(n + (vec3(q.r, 0., q.a) - .45) * .5); float sunny = smoothstep(.15, .75, -n.x) * s;
    c = mix(vec3(.50, .59, .87), vec3(.845, .84, .90), sunny) * mix(.86, 1., band) * (.90 + .15 * hard) * (.94 + .12 * q.r); c = mix(c, vec3(.27, .36, .68), .75 * smoothstep(.35, 1., deep) * (1. - .45 * sunny)); c = mix(c, vec3(1., .99, .97), .9 * smoothstep(.13, .02, deep));
  } else {
    float t = fract(D), top = step(D, 4.02); vec4 q = texture(map, vec2(M.x + I.x * 9., (D - 4.) * 9. + M.y * .2) / 13.); float lay = (D - 4.) * 4.2 + .9 * q.g + .3 * q.b, band = smoothstep(.0, .22, abs(fract(lay) - .5)) , hard = r_(floor(lay + .5) + I.y * 7.);
    vec3 m = normalize(n + (vec3(q.r, f.r, q.a) - .45) * mix(.55, .22, top)); float low = clamp((P.z + .6) / 4.5, 0., 1.);
    c = snow(m, s, mix(-.0 + .5 * low, .95, top), 1.); if (top > .5 && skinned > .5) c *= texture(skin, vec2(.35 + .3 * I.x + M.x / 124., .35 + .3 * I.y + M.y / 288.)).rgb / vec3(.93, .93, .96); if (top < .5) {
      c *= mix(vec3(.50, .58, .76), vec3(.93, .93, .95), .2 * low + .6 * s) * mix(.86, 1., band) * (.94 + .1 * hard); float dirt = smoothstep(.62, .05, low + .5 * (q.r - .5) + .35 * (f.r - .5)) * .82 + .34 * step(.62, hard) * (1. - band * .4); c = mix(c, vec3(.25, .225, .245) + .30 * s * vec3(1., .86, .72), clamp(dirt, 0., .86)); } }

  if (D < 3.5 && worn < .5) c = mix(c, vec3(.865, .865, .945), smoothstep(.4, -2.6, P.z) * (.10 + .30 * smoothstep(.3, .75, texture(map, (M - vec2(clock * .8, clock * 1.7)) / 41.).g)));
  o = vec4(c, 1.) * al * show;
#endif
}`.replace('void main(){', 'float r_(float n){ return fract(sin(n * 91.7 + 11.7) * 43758.5453); }\nvoid main(){');

function programOf(gl, vs, fs) {
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
  const U = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); U[a] = gl.getUniformLocation(p, a); } return { p, U };
}

const worn = (P, rnd) => { const Q = []; for (let i = 0; i < P.length; i++) { const p = P[i], a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length]; for (const q of [a, b]) { const d = hypot(q[0] - p[0], q[1] - p[1]), k = min(0.4, (0.5 + 1.5 * rnd()) / d); Q.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); } } 
  const O = []; for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length], d = hypot(b[0] - a[0], b[1] - a[1]), n = min(4, floor(d / 1.5)); O.push(a); for (let j = 1; j <= n; j++) { const t = (j + 0.5 * (rnd() - 0.5)) / (n + 1), k = -0.34 * rnd() ** 1.5 * min(1, d / 4); O.push([a[0] + (b[0] - a[0]) * t + (b[1] - a[1]) / d * k, a[1] + (b[1] - a[1]) * t - (b[0] - a[0]) / d * k]); } } return O; };
function platesOf(P, rnd, late = 0) {
  const verts = [], info = new Float32Array(64 * 2 * ceil(P.length / 64) * 4), rows = []; P.sort((a, b) => middle(a)[1] - middle(b)[1]);
  P.forEach((p, id) => {
    const [cx, cy] = middle(p), r = sqrt(abs(areaOf(p)) / PI), W = worn(areaOf(p) < 0 ? [...p].reverse() : p, rnd).map(q => [q[0] - cx, q[1] - cy]), n = W.length, k = (floor(id / 64) * 128 + (id % 64)) * 4, B = min(0.42, 0.3 * r); rows.push([cy, verts.length / 7]);
    info.set([cx, cy, r, 0.06 * rnd() + (r < 2.4 ? 0.5 * rnd() : 0) + late * rnd() ** 1.6], k); info.set([rnd(), rnd(), rnd(), rnd()], k + 256);
    const in_ = W.map(([x, y]) => { const d = hypot(x, y); return [x * (1 - B / d), y * (1 - B / d)]; }), v = (q, z, m) => verts.push(q[0], q[1], z, id, ...m);
    for (let i = 1; i < n - 1; i++) for (const q of [in_[0], in_[i], in_[i + 1]]) v(q, 1, [0, 0, 1]);
    for (let i = 0; i < n; i++) { const a = W[i], b = W[(i + 1) % n], c = in_[i], d = in_[(i + 1) % n], L = hypot(b[0] - a[0], b[1] - a[1]) || 1, m = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L], e = [m[0] * 0.55, m[1] * 0.55, 0.83], z = 0.93; for (const [q, h] of [[c, 1], [a, z], [b, z], [c, 1], [b, z], [d, 1]]) v(q, h, e); for (const [q, h] of [[a, z], [a, 0], [b, 0], [a, z], [b, 0], [b, z]]) v(q, h, [...m, 0]); }
  });
  rows.push([1e9, verts.length / 7]); return { verts: new Float32Array(verts), info, rows };
}
function crumbsOf(P, rnd, y0, y1) {
  const L = [], put = (x, y, s, at, roll) => { if (y > y0 && y < y1) L.push([x, y, s, floor(rnd() * 9000) / 9, at, roll]); };
  for (const p of P) { const r = sqrt(abs(areaOf(p)) / PI), [cx, cy] = middle(p); for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], d = hypot(b[0] - a[0], b[1] - a[1]); for (let j = rnd(); j < d * 0.8; j++) { const t = j / (d * 0.8), h = rnd(); put(a[0] + (b[0] - a[0]) * t + 0.9 * (rnd() - 0.5), a[1] + (b[1] - a[1]) * t + 0.9 * (rnd() - 0.5), 0.2 + 1.6 * h ** 4.5, 0.9 * rnd(), rnd() < 0.07 ? 1 + 1.6 * rnd() : 0); } }
    for (let j = 0; j < r * r * 0.35; j++) put(cx + r * 1.7 * (rnd() - 0.5), cy + r * 1.7 * (rnd() - 0.5), -(0.12 + 0.4 * rnd() ** 3), 0.3 + 5 * rnd(), 0);
    if (r < 4.2) for (let j = 0; j < 2 + r * r * 0.5; j++) put(cx + r * 1.5 * (rnd() - 0.5), cy + r * 1.5 * (rnd() - 0.5), 0.26 + 1.5 * rnd() ** 4, 0.8 + 4 * rnd(), 0); }
  L.sort((a, b) => a[1] - b[1]); return L;
}
const CUBE = (() => { const o = [], q = (a, b, c, d) => o.push(...a, ...b, ...c, ...a, ...c, ...d); for (const s of [-1, 1]) for (const k of [0, 1, 2]) { const p = (u, v) => { const r = [0, 0, 0]; r[k] = s; r[(k + 1) % 3] = u; r[(k + 2) % 3] = v; return r; }; if (s > 0) q(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)); else q(p(-1, -1), p(-1, 1), p(1, 1), p(1, -1)); } return new Float32Array(o); })();

function blockOf(rnd) {
  const V = [], tri = (a, b, c, da, db, dc, id) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = hypot(...n) || 1; for (const [p, d] of [[a, da], [b, db], [c, dc]]) V.push(...p, d, n[0] / L, n[1] / L, n[2] / L, id); };
  const slab = (cx, cy, r, thick, up, tipx, tipy, turn, id, flat = 1) => {
    const n = 5 + floor(rnd() * 2.4), R = Array.from({ length: n }, (_, i) => { const a = 2 * PI * (i + 0.6 * (rnd() - 0.5)) / n + turn; return [a, r * (0.78 + 0.34 * rnd())]; }), H = 6, at = (i, h) => { const [a, q] = R[i % n], w = q * (0.97 + 0.12 * h) * (h > 0 && h < 1 ? 0.95 + 0.09 * J[i % n][floor(h * H)] : 1), x = cos(a) * w, y = sin(a) * w * flat, z = (1 - h) * thick; return [cx + x, cy + y - z * tipy * 0.25, up - thick + z + x * tipx + y * tipy]; }, J = R.map(() => Array.from({ length: H + 1 }, rnd));
    const mid = [cx, cy - thick * tipy * 0.25, up + 0.03 * r]; for (let i = 0; i < n; i++) { const a = at(i, 0), b = at(i + 1, 0), ia = a.map((v, k) => v + (mid[k] - v) * 0.09), ib = b.map((v, k) => v + (mid[k] - v) * 0.09); ia[2] += 0.035 * r; ib[2] += 0.035 * r; tri(mid, ia, ib, 0, 0, 0, id); tri(ia, a, b, 0, 0, 0, id); tri(ia, b, ib, 0, 0, 0, id); for (let j = 0; j < H; j++) { const h = j / H, g = (j + 1) / H, c = at(i, g), d = at(i + 1, g), e = at(i, h), f = at(i + 1, h); tri(e, c, d, max(0.03, h * 0.98), g * 0.98, g * 0.98, id); tri(e, d, f, max(0.03, h * 0.98), g * 0.98, max(0.03, h * 0.98), id); } }
  };
  const s = rnd() < 0.35 ? -1 : 1, t = rnd(); slab(-0.05 * s, 0, 0.92, 0.95, 0.56 + 0.1 * rnd(), (0.4 + 0.2 * t) * s, 0.2 + 0.16 * rnd(), rnd() * 6, 0.2, 0.88); slab(0.34 * s, 0.4, 0.56, 0.7, 0.3 + 0.1 * rnd(), -0.5 * s, 0.3, rnd() * 6, 0.6, 0.8); slab(-0.52 * s, 0.42 + 0.1 * rnd(), 0.42, 0.6, 0.2, 0.3 * s, 0.5, rnd() * 6, 0.8, 0.85);
  for (let j = 0; j < 22; j++) { const q = 0.06 + 0.15 * rnd() ** 1.8, a = 6.283 * rnd(), d = 0.72 + 0.34 * rnd(); slab(cos(a) * d, sin(a) * d * 0.9 + 0.08, q, q * 1.5, 0.05 + q * (0.7 + 0.8 * rnd()), 1.4 * (rnd() - 0.5), 1.4 * (rnd() - 0.5), rnd() * 6, rnd()); }
  return V;
}

function rimOf(L) {
  const o = []; let far = 0; for (let i = 0; i < L.length - 1; i++) { const [a, b] = [L[i], L[i + 1]], d = hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d, 0.06]; { const k = max(0, L[i][1] - 101) > 0 ? 1 : 0.12; n[0] = n[0] * k + (1 - k) * -(L[min(L.length - 1, i + 9)][1] - L[max(0, i - 9)][1]) / 16; } for (const [p, z, w] of [[a, 0, 0], [a, 1, 0], [b, 1, d], [a, 0, 0], [b, 1, d], [b, 0, d]]) o.push(p[0], p[1], z, far + w, ...n); far += d; } return new Float32Array(o);
}
function edged(p, H) {
  const at = x => H.snout + H.wave * (13 * sin(x * 0.055 + 1) + 5 * sin(x * 0.17)), [x] = middle(p), y = at(x); if (p.every(q => q[1] < at(q[0]) - 0.3)) return p; if (p.every(q => q[1] > at(q[0]) - 0.3)) return null;
  const g = at(x + 0.5) - at(x - 0.5), two = cut(p, [x, y], [g, -1]); return two && two[0].length > 2 && abs(areaOf(two[0])) > 2.5 ? two[0] : null;
}
export function openSlab(sun, sheets, soft) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 16; const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const dark = '#define DARK\n', two = vs => ({ on: programOf(gl, vs, FACE), dark: programOf(gl, vs, FACE.replace('precision highp float;', dark + 'precision highp float;')) });
  const plate = two(PLATE), crumb = two(CRUMB), floor_ = programOf(gl, FLOOR, FACE), block = two(BLOCK), rim = two(RIM), bufs = a => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); return b; }, array = f => { const v = gl.createVertexArray(); gl.bindVertexArray(v); f(); return v; }, at = (i, n, stride, off, each) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, off * 4); if (each) gl.vertexAttribDivisor(i, 1); };
  const VF = array(() => { bufs(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); at(0, 2, 2, 0); }), cube = bufs(CUBE);
  const made = [], first = []; { const r = some(31); for (let i = 0; i < 5; i++) { first.push(made.length / 8); for (const v of blockOf(r)) made.push(v); } first.push(made.length / 8); } const VB = array(() => { bufs(new Float32Array(made)); at(0, 4, 8, 0); at(1, 4, 8, 4); });
  const tex = (unit, set) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); set(); return t; }, S = 1536, near = k => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, k); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, k); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); };
  tex(1, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, soft); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); });
  const shade = tex(3, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, S, S, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); near(gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); }), frame = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shade, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0);
  const edges = new Float32Array(64), posts = new Float32Array(48), LAID = sheets.map(H => {
    const rnd = some(77), y0 = min(...H.crown), y1 = H.snout + (H.tail ?? 24), P = shatter(-14, y0 - 1, 114, y1, H.seed).filter(p => { const [x, y] = middle(p), i = clamp(floor((x + 12) / 2), 0, H.crown.length - 1); return y > H.crown[i] + 0.5; }).map(p => (H.worn ? edged(p, H) : p)).filter(Boolean), T = platesOf(P, rnd, H.late), C = crumbsOf(P, rnd, y0 + 1, y1), crown = new Float32Array(64).map((_, i) => H.crown[min(i, H.crown.length - 1)]); let CB = null;
    const plates = tex(2, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 64, T.info.length / 256, 0, gl.RGBA, gl.FLOAT, T.info); near(gl.NEAREST); }), skin = tex(4, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([240, 236, 244, 255])); });
    const VP = array(() => { bufs(T.verts); at(0, 4, 7, 0); at(1, 3, 7, 4); }), VC = array(() => { gl.bindBuffer(gl.ARRAY_BUFFER, cube); at(0, 3, 3, 0); CB = bufs(new Float32Array(C.flat())); at(1, 4, 6, 0, true); at(2, 2, 6, 4, true); }), R = H.rim ? rimOf(H.rim) : null, VR = R ? array(() => { bufs(R); at(0, 4, 7, 0); at(1, 3, 7, 4); }) : null;
    const rowAt = y => { let a = 0, b = T.rows.length - 1; while (a < b) { const m = (a + b) >> 1; if (T.rows[m][0] < y) a = m + 1; else b = m; } return T.rows[a][1]; }, crumbAt = y => { let a = 0, b = C.length; while (a < b) { const m = (a + b) >> 1; if (C[m][1] < y) a = m + 1; else b = m; } return a; };
    return { H, crown, plates, skin, VP, VC, VR, CB, rims: R ? R.length / 7 : 0, rowAt, crumbAt, dressed: false };
  });
  return { canvas, gl, fine: 1, dressed: (k = 0) => LAID[k].dressed, lost: () => gl.isContextLost(),
    dress(strips, k = 0) { const c = document.createElement('canvas'), w = 744, h = 576 * strips.length, q = c.getContext('2d'); c.width = w; c.height = h; strips.forEach((im, i) => q.drawImage(im, 0, i * h / strips.length, w, h / strips.length + 0.5)); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, LAID[k].skin); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.activeTexture(gl.TEXTURE0); LAID[k].dressed = true; },
    draw(which, box, scale, M) {
      const { H, crown, VP, VC, VR, CB, rims, rowAt, crumbAt, dressed } = LAID[which]; for (const [i, t] of [[2, LAID[which].plates], [4, LAID[which].skin]]) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); } gl.activeTexture(gl.TEXTURE0);
      const f = min(scale, 8) * this.fine, w = max(8, ceil(box[2] * f)), h = max(8, ceil(box[3] * f)), n = M.blocks.length, cell = 34, cw = ceil(cell * f), rows = max(1, floor(h / cw)), cols = n ? ceil(n / rows) : 0, W = w + cols * cw; if (canvas.width < W || canvas.width > W + 3 * cw) canvas.width = W + (n ? 0 : cw); if (canvas.height !== h) canvas.height = h;
      const top = box[1] - M.ran, sbox = [box[0] - 12, box[1] - 9, box[2] + 16, box[3] + 14], e0 = box[1] - 24; for (let i = 0; i < 32; i++) { const e = M.edge(e0 + 8 * i); edges[i * 2] = e[0]; edges[i * 2 + 1] = e[1]; } posts.fill(0); M.posts.slice(0, 12).forEach((p, i) => posts.set(p, i * 4));
      const p0 = rowAt(top - 12), p1 = rowAt(top + box[3] + 12), c0 = crumbAt(top - 30), c1 = crumbAt(top + box[3] + 4);
      const set = ({ p, U }, inShade, b = box) => { gl.useProgram(p); gl.uniform1i(U.map, 1); if (U.plates) gl.uniform1i(U.plates, 2); if (U.dark) gl.uniform1i(U.dark, 3); if (U.skin) { gl.uniform1i(U.skin, 4); gl.uniform1f(U.skinned, dressed ? 1 : 0); } gl.uniform4f(U.box, ...b); gl.uniform4f(U.view, ...sbox); if (U.sbox) gl.uniform4f(U.sbox, ...sbox); gl.uniform3f(U.sun, sun[0], sun[1], 1); gl.uniform1f(U.ran, M.ran); gl.uniform1f(U.u, M.u); gl.uniform1f(U.clock, M.clock); gl.uniform2f(U.crack, ...M.crack); if (U.edge) gl.uniform2fv(U.edge, edges); gl.uniform1f(U.edge0, e0); if (U.posts) gl.uniform4fv(U.posts, posts); if (U.crown) gl.uniform1fv(U.crown, crown); if (U.show) gl.uniform1f(U.show, 1); if (U.sheet) gl.uniform4f(U.sheet, H.snout, H.wave, H.deep, H.lean ? 1 / NEAR : 0); if (U.quick) gl.uniform1f(U.quick, H.quick); if (U.skinAt) gl.uniform2f(U.skinAt, ...H.skin); if (U.worn) gl.uniform1f(U.worn, H.worn || 0); gl.uniform1f(U.inShade, inShade); };
      const stuff = (k, inShade, b = box, p = [p0, p1], c = [c0, c1]) => { const [p0, p1] = p, [c0, c1] = c; set(plate[k], inShade, b); gl.bindVertexArray(VP); if (p1 > p0) gl.drawArrays(gl.TRIANGLES, p0, p1 - p0); set(crumb[k], inShade, b); gl.bindVertexArray(VC); gl.bindBuffer(gl.ARRAY_BUFFER, CB); at(1, 4, 6, c0 * 6, true); at(2, 2, 6, c0 * 6 + 4, true); if (c1 > c0) gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, c1 - c0); if (VR) { set(rim[k], inShade, b); gl.bindVertexArray(VR); gl.drawArrays(gl.TRIANGLES, 0, rims); } };
      const stand = (k, inShade, b, box_) => { const q = block[k]; if (box_ !== undefined) set(q, inShade, box_); gl.uniform4f(q.U.where, b.x, b.y - M.ran, b.up, b.r); gl.uniform4f(q.U.lean, b.lean[0], b.lean[1], b.look, 0); gl.bindVertexArray(VB); gl.drawArrays(gl.TRIANGLES, first[b.look], first[b.look + 1] - first[b.look]); };
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.viewport(0, 0, S, S); gl.clear(gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); stuff('dark', 1); if (n) { set(block.dark, 1); for (const b of M.blocks) stand('dark', 1, b); } gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, shade); gl.activeTexture(gl.TEXTURE0); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.viewport(0, canvas.height - h, w, h);
      stuff('on', 0); set(floor_, 0); gl.bindVertexArray(VF); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      this.tiles = M.blocks.map((b, i) => { const X = w + floor(i / rows) * cw, Y = (i % rows) * cw, q = [b.x - cell / 2, b.y - cell * 0.64, cell, cell]; gl.viewport(X, canvas.height - Y - cw, cw, cw); const t = q[1] - M.ran; gl.colorMask(false, false, false, false); stuff('on', 0, q, [rowAt(t), rowAt(t + cell + 6)], [crumbAt(t - 8), crumbAt(t + cell)]); gl.colorMask(true, true, true, true); stand('on', 0, b, q); return { from: [X, Y, cw, cw], box: q }; });
      this.field = [0, 0, w, h]; this.box = box; return this;
    } };
}

export const SLAB3 = { it: null, off: false, lost: 0, late: null };
resting(() => { const it = SLAB3.it; SLAB3.it = null; return it && it.gl; });
export function realSlab(sun, sheets) {
  if (SLAB3.off || SNOW3.hold || typeof document === 'undefined') return null;
  if (SLAB3.it && SLAB3.it.lost()) { SLAB3.it = null; if (SLAB3.lost++ > 2) SLAB3.off = true; }
  if (!SLAB3.it && !SLAB3.off) try { SLAB3.it = openSlab(sun, sheets, noise()); if (!SLAB3.it || (!SNOW3.any && noChip(SLAB3.it.gl))) { SLAB3.it = null; SLAB3.off = true; } else SLAB3.late = lateness({ least: 40 }); } catch (e) { SLAB3.it = null; SLAB3.off = true; SLAB3.why = String((e && e.message) || e); }
  return SLAB3.it;
}
export const slabPace = now => { const s = SLAB3.it; if (s && !SNOW3.any && SLAB3.late(now) && s.fine > 0.45) s.fine -= 0.15; };
