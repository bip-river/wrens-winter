import { noChip, pictures } from './slalomheadshow.js';
import { DEPTH } from './slalomdepth.js';
import { resting } from './slalomrest.js';

export const VIEW = { across: 140, down: 330, low: 12, focus: 1, moves: 1, any: false, skip: false, off: false, why: null, mist: 3 };
export const AT = { x0: -42, y0: -64, w: 184, h: 2400, p: 1.5, up: [40, 12], deep: 18, in: [128, 24] };
export const CAST = [1.22, 0.92];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), TAU = Math.PI * 2, hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }, ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

export const lens = (o, E) => ({ x: E ? E.x : 50, y: o.y + VIEW.low, a: VIEW.across * (E ? E.up : 1), d: VIEW.down * (E ? E.up : 1) });
export const seen = (L, x, y, z) => { const a = L.a / (L.a - z), b = L.d / (L.d - z); return { x: L.x + (x - L.x) * a, y: L.y + (y - z - L.y) * b, k: a }; };

const HEAD = `#version 300 es
precision highp float; precision highp sampler2D;
uniform vec4 uMap; uniform vec4 uEye; uniform float uT; uniform vec4 uAt; uniform sampler2D maps;
const vec2 CAST = vec2(${CAST[0]}, ${CAST[1]}); const vec3 SUN = normalize(vec3(-CAST, 1.));

float plane(vec2 p, float n) { vec2 q = clamp((p - uAt.xy) / uAt.zw, vec2(.003, .0005), vec2(.997, .9995)); return textureLod(maps, vec2((q.x + n) * .25, q.y), 0.).r * 255.; }
float high(vec2 p) { return (plane(p, 0.) - ${AT.up[0]}.) / ${AT.up[1]}.; }
float deep(vec2 p) { return plane(p, 1.) / ${AT.deep}.; }
float inward(vec2 p) { return (plane(p, 2.) - ${AT.in[0]}.) / ${AT.in[1]}.; }
float steamy(vec2 p) { return plane(p, 3.) / 255.; }
`;
const LOW = `

uniform vec4 uBowl[3]; uniform vec3 uMid;
float low(vec2 p) { float z = 0.; for (int i = 0; i < 3; i++) { vec4 q = uBowl[i]; if (q.z < .01) continue; float r = length((p - q.xy) * vec2(1., 1.08)) / q.z; if (r >= 1.) continue; float t = pow(clamp((r - uMid[i]) / (1. - uMid[i]), 0., 1.), 1.25); z += q.w * (1. - t * t * (3. - 2. * t)); } return z; }
`;
const PUT = `

vec4 put(vec3 p) { vec2 h = 1. - p.z / uEye.zw, q = uEye.xy + (vec2(p.x, p.y - p.z) - uEye.xy) / h; return vec4(uMap.x * q.x + uMap.y, uMap.z * q.y + uMap.w, .5 - p.z / 80., 1.); }
`;
const NOISE = `uniform sampler2D noise; uniform sampler2D waves; uniform vec4 uGrid;
vec4 nz(vec2 p) { return texture(noise, p); }
`;
const GROUND_V = `${HEAD}${PUT}${LOW}layout(location=0) in vec2 a; uniform vec4 uPatch, uSwell[3]; out vec2 at; out float up;
void main() { vec2 p = uPatch.xy + a * uPatch.zw; float z = high(p); for (int i = 0; i < 3; i++) z *= smoothstep(1.02, 1.13, length((p - uSwell[i].xy) * vec2(1., 1.08)) / max(uSwell[i].z, .01));

  bool by = false; for (int i = 0; i < 3; i++) { vec4 q = uBowl[i]; if (q.z > .01 && abs(p.x - q.x) < q.z && abs(p.y - q.y) < q.z - 1.2 * q.w) by = true; }
  if (by) { float b = low(p); for (int i = 0; i < 12; i++) b = low(p + vec2(0., b)); z += b; } vec2 h = 1. - z / uEye.zw, q = uEye.xy + (p - uEye.xy) / h; gl_Position = vec4(uMap.x * q.x + uMap.y, uMap.z * q.y + uMap.w, .5 - z / 80., 1.); at = p; up = z; }`;
const GROUND_F = `${HEAD}${NOISE}in vec2 at; in float up; out vec4 o; uniform sampler2D pic, above, below, mist, cap0, cap1, cap2; uniform vec4 uPic, uFocus; uniform vec2 uBeside; uniform vec4 uSwell[3]; uniform float uUp[3];
vec3 dot_(vec2 p, float s) { vec2 q = (p - uPic.xy) / uPic.zw; if (q.y < 0. && uBeside.x > 0.) return textureLod(above, vec2(q.x, q.y + 1.), s).rgb; if (q.y > 1. && uBeside.y > 0.) return textureLod(below, vec2(q.x, q.y - 1.), s).rgb; return textureLod(pic, q, s).rgb; }

vec3 pict(vec2 p, float s) { if (s < .15) return dot_(p, 0.); float r = .055 * exp2(s); return .25 * (dot_(p + vec2(r, r * .4), s) + dot_(p + vec2(-r, -r * .4), s) + dot_(p + vec2(-r * .4, r), s) + dot_(p + vec2(r * .4, -r), s)); }
vec2 wave(vec2 p) { vec2 g = (p - uGrid.xy) * uGrid.zw; g.x = clamp(g.x, .002, .998); return texture(waves, g).rg; }
vec3 lin(vec3 c) { return c * c; }
void main() {
  vec3 c, cv = vec3(0.); float w = inward(at), h = 0., cov = 0.;

  for (int i = 0; i < 3; i++) { vec4 q = uSwell[i]; if (q.z < .01) continue; float r = length((at - q.xy) * vec2(1., 1.08)) / q.z, k = (1. - smoothstep(1.03, 1.09, r)) * mix(1., 1. - smoothstep(-1.0, -.2, w), smoothstep(.72, .80, r) * step(-.5, uUp[i])); if (k <= 0.) continue; cov = k; vec2 e = (at - q.xy) / (q.z * 2.2) + .5; cv = i == 0 ? texture(cap0, e).rgb : i == 1 ? texture(cap1, e).rgb : texture(cap2, e).rgb; cv *= cv * mix(vec3(.91, .93, .98), vec3(1.), smoothstep(0., .3, uUp[i])); } if (cov > .5) w = -5.;
  vec2 wv = vec2(0.); if (w > -.6) { wv = wave(at); w += wv.x * .16; }
  if (w > 0.) {

    const float e = .75; vec2 s = vec2(wave(at + vec2(e, 0.)).x - wave(at - vec2(e, 0.)).x, wave(at + vec2(0., e)).x - wave(at - vec2(0., e)).x) / (2. * e);
    vec4 n1 = nz(at * .031 + uT * vec2(.011, -.017)), n2 = nz(at * .083 + uT * vec2(-.019, .023) + n1.r * .05), n3 = nz(at * .007 - uT * vec2(.004, .003)); float gust = smoothstep(.50, .74, n3.r), calm = smoothstep(0., 2.4, w);
    vec2 r = ((n1.ba - .5) * .34 + (n2.ba - .5) * (.22 + .34 * gust)) * calm, n = s * .62 + r;

    float d = deep(at); vec2 q = at + (at - uEye.xy) * min(d, 9.) / uEye.zw; d = deep(q); q = at + (at - uEye.xy) * min(d, 12.) / uEye.zw - n * (1.1 + .55 * min(d, 7.)); float wq = inward(q); q = mix(at, q, smoothstep(-.2, .7, wq)); d = deep(q);

    c = lin(pict(q, uFocus.x * smoothstep(1.5, 8., d) * smoothstep(uFocus.z, uFocus.z + 70., at.y) + uFocus.y));
    c += normalize(c + .002) * .13 * smoothstep(3., 11., d);

    vec2 cp = q * .115; float ca = abs(nz(cp + uT * vec2(.021, .013)).r - nz(cp * 1.13 + vec2(.37, .11) - uT * vec2(.017, .019)).r); ca = pow(1. - smoothstep(0., .10, ca), 2.2); c *= 1. + ca * .62 * exp(-d * .30) * smoothstep(.1, 1.6, w); c *= 1. - .10 * exp(-d * .3);

    vec3 N = normalize(vec3(-n * 1.0, 1.)), V = normalize(vec3((uEye.xy - at) / uEye.zw + vec2(0., .62), 1.)), R = reflect(-V, N); float F = .035 + .75 * pow(1. - max(dot(N, V), 0.), 3.2); float hz = clamp(1. - R.z, 0., 1.);
    vec3 sky = mix(vec3(.30, .46, .78), vec3(.98, .92, .84), smoothstep(.12, .62, hz + .25 * (-R.x))); c = mix(c, sky, clamp(F * (1. + 1.2 * gust), 0., .55));
    vec4 n4 = nz(at * .019 + uT * vec2(.013, .008)), n5 = nz(at * .044 - uT * vec2(.012, .021)); vec2 ns = s * 1.6 + (n4.ba - .5) * .75 + (n5.ba - .5) * .95; vec3 Ns = normalize(vec3(-ns, 1.)); float g = max(dot(reflect(-V, Ns), SUN), 0.), sp = pow(g, 70.) * .85 * (.10 + .90 * gust) * smoothstep(.42, .14, fwidth(at.x)) + pow(g, 9.) * .09; c += vec3(1., .90, .70) * sp;

    float bd = dot(s, vec2(-.80, -.60)); c = mix(c, vec3(.86, .93, 1.), clamp(bd * 1.7, 0., .40)); c *= 1. - clamp(-bd * 1.8, 0., .42);
    float f = wv.y; if (f > .01) { vec2 dr = n * .22 + (n1.rg - .5) * .03; float b1 = 1. - nz(at * vec2(.027, .031) + dr + uT * .004).g, b2 = 1. - nz(at * .071 + dr * 1.6 - uT * .006).g, fn = b1 * .62 + b2 * .38 + .10, th = 1.0 - .86 * f, lace = smoothstep(th, th + .26, fn) * min(1., f * 5.);
      c = mix(c, c * .55 + vec3(.26, .44, .46), smoothstep(.02, .55, f) * .62); c = mix(c, mix(vec3(.50, .70, .80), vec3(.95, .98, 1.), smoothstep(.15, .85, b1 * .55 + b2 * .55 - .08 + clamp(dot(n, vec2(-.8, -.6)) * 1.5, -.2, .2))), lace * .95); }
    float ed = 1. - smoothstep(0., .34, w); c = mix(c, c * vec3(.55, .56, .62), ed * .55); c += vec3(.30, .28, .24) * smoothstep(.22, .34, w) * (1. - smoothstep(.34, .62, w)) * .35 * mix(1., .12, step(1440., at.y) * step(at.y, 1760.));
  } else { c = lin(pict(at, uFocus.y)); if (w > -.9) c *= mix(1., .80, smoothstep(-.9, -.05, w) * step(up, 1.5)); }
  c = mix(c, cv, cov);

  for (int i = 0; i < 3; i++) if (uUp[i] > .02) { vec4 q = uSwell[i]; vec2 m = (at - q.xy - CAST * q.w * uUp[i] * .46) / (q.z * vec2(.98, .93)); float sh = 1. - smoothstep(.78, 1.10, length(m)); c *= mix(vec3(1.), vec3(.30, .43, .72), sh * smoothstep(.02, .35, uUp[i])); }
  vec2 mp = (vec2(uMap.x * (at.x - CAST.x * 9.) + uMap.y, uMap.z * (at.y - CAST.y * 9. - 9.) + uMap.w) * .5 + .5); float m = texture(mist, mp).a; c *= mix(vec3(1.), vec3(.55, .66, .90), clamp(m * .62, 0., .5));
  o = vec4(sqrt(clamp(c, 0., 1.)), 1.);
}`;
const FULL_V = `#version 300 es
layout(location=0) in vec2 a; out vec2 uv; void main() { uv = a; gl_Position = vec4(a * 2. - 1., 0., 1.); }`;
const LIT = `
vec4 lit(float a, float l) { vec3 c = mix(vec3(.56, .66, .86), vec3(1., .975, .93), clamp(l, 0., 1.)); return vec4(c * a, a); }
`;
const MIST_F = `${HEAD}${NOISE}${LIT}in vec2 uv; out vec4 o; const vec2 WIND = vec2(.80, -.60);

float thick(vec2 p, float h, float k) { float s = steamy(p - WIND * h * .7); if (s < .004) return 0.; vec2 q = p - WIND * uT * (5.5 + h * .45); q = vec2(dot(q, WIND), dot(q, vec2(-WIND.y, WIND.x))) * vec2(.36, 1.05); float a = nz(q * .0085 + k).r, b = nz(q * .025 + vec2(uT * .012, k * 1.7) + a * .06).r, c = nz(q * .066 - vec2(uT * .02, 0.) + b * .10).g; float n = a * .60 + b * .30 + c * .13; return s * smoothstep(.50 - .10 * s, .84, n); }
void main() {
  vec2 s = vec2((uv.x * 2. - 1. - uMap.y) / uMap.x, (uv.y * 2. - 1. - uMap.w) / uMap.z); float A = 0., L = 0.;
  for (int i = 0; i < 3; i++) { float h = i == 0 ? 2.5 : i == 1 ? 8. : 15., k = float(i) * .37; vec2 p = uEye.xy + (s - uEye.xy) * (1. - h / uEye.zw); p.y += h; float d = thick(p, h, k); if (d < .003) continue; float e = thick(p - normalize(CAST) * 3.4, h + 2., k), a = 1. - exp(-d * (i == 0 ? 1.5 : i == 1 ? 1.9 : 1.3)), l = clamp(.64 + (d - e) * 1.9 - d * .16, 0., 1.); L = L * (1. - a) + l * a; A = A * (1. - a) + a; }
  o = lit(A * .86, A > 0. ? L / A : 1.);
}`;
const RND = `vec4 rnd(float n) { return fract(sin(vec4(n, n + 17.3, n + 41.7, n + 73.1) * vec4(12.9898, 78.233, 37.719, 9.151)) * 43758.5453); }
`;
const PUFF_V = `${HEAD}${PUT}${RND}layout(location=0) in vec2 a; uniform vec4 uJet, uHow, uMore; uniform float uAge, uMany, uThick; out vec2 uv; out float al, li, sh; flat out float kind;
void main() { float n = float(gl_InstanceID), f = (n + .5) / uMany, len = uHow.x, turn = len > 4. ? floor(uAge / 3.8 - f) : 0.; if (turn < 0. || (len > 4. && (turn + f) * 3.8 > len)) { gl_Position = vec4(9.); return; } vec4 r = rnd(n + turn * 97. + uMore.w * 7.); float life = 2.1 + 1.6 * r.x, b = len > 4. ? (turn + f) * 3.8 : r.y * len, t = uAge - b - .12; vec2 way = vec2(.80, -.60);
  if (t < 0. || t > life) { gl_Position = vec4(9.); return; } float e = t / life, top = uJet.w * (1. - .55 * max(0., b / len - .5) * uMore.x), z = top * (.10 + .72 * r.z) + 7. * e * (1. - .4 * e), w = uJet.z * (.6 + 1.1 * r.z), g = (1.8 + uJet.z * .55 + top * .075) * (.55 + 1.9 * pow(e, .7)) * (.7 + .6 * r.w);
  vec3 p = vec3(uJet.xy + (vec2(r.w, fract(r.x * 7.)) - .5) * w * vec2(2., 1.) + way * (13. * t + 2.2 * t * t) * (.7 + .5 * r.z), z); vec4 c = put(p); vec2 q = a * 2. - 1.; float an = r.w * 6.28 + t * .25 * (r.x - .5), C = cos(an), S = sin(an); uv = vec2(q.x * C - q.y * S, q.x * S + q.y * C); gl_Position = c + vec4(q.x * g * uMap.x, q.y * g * uMap.z, 0., 0.); sh = .30 * uThick * dot(vec2(r.w, fract(r.x * 7.)) - .5, vec2(-1.6, -1.2)); al = min(1., uMore.y * (.82 + .3 * uThick)) * smoothstep(0., .26, e) * pow(1. - e, 1.15); kind = floor(r.x * 4.); li = -an; }`;
const PUFF_F = `#version 300 es
precision highp float; uniform sampler2D soft; in vec2 uv; in float al, li, sh; flat in float kind; out vec4 o; uniform float uThick;
void main() { if (dot(uv, uv) > 1.) discard; vec4 s = texture(soft, vec2((kind + uv.x * .5 + .5) * .25, uv.y * .25 + .25)); vec2 n = (s.rg - .5) * 2.; float C = cos(li), S = sin(li); n = vec2(n.x * C - n.y * S, n.x * S + n.y * C); float a = s.b * al, l = clamp(.60 - .10 * uThick + sh + (.62 + .2 * uThick) * dot(n, vec2(-.80, -.60)) - .12 * s.b, 0., 1.); o = vec4(mix(mix(vec3(.56, .66, .86), vec3(.40, .52, .78), uThick), vec3(1., .975, .93), l) * a, a); }`;
const LAY_F = `#version 300 es
precision highp float; uniform sampler2D pic; uniform vec4 uHer[5]; in vec2 uv; out vec4 o; uniform float uTall;
void main() { vec4 c = texture(pic, uv); float k = 1.; for (int i = 0; i < 5; i++) if (uHer[i].z > 0.) { vec2 d = (uv - uHer[i].xy) * vec2(1., uTall) / uHer[i].z; k *= mix(1., smoothstep(.45, 1.15, length(d)), uHer[i].w); } o = c * k; }`;
const JET_V = `${HEAD}${PUT}${RND}layout(location=0) in vec2 a; uniform vec4 uJet, uHow, uMore; uniform float uAge, uMany, uFingers, uRing; out vec2 uv; out float al, li; flat out float kind;
void main() { float n = float(gl_InstanceID), f = n / uMany, turn = 0., row = step(1.5, uRing), nth = mod(n, uFingers), age = uAge - row * nth * .12; if (age < 0.) { gl_Position = vec4(9.); return; } float ROUND = mix(3.3, 1.8, row); if (uHow.y < .5) { turn = floor(age / ROUND - f); if (turn < 0. || (turn + f) * ROUND > uHow.x) { turn -= 1.; if (turn < 0. || (turn + f) * ROUND > uHow.x) { gl_Position = vec4(9.); return; } } }
  float n_ = n + turn * 371.; vec4 r = rnd(n_ * 1.31 + uMore.w * 13.), r2 = rnd(n_ * 2.17 + 5. + uMore.w); float G = 66., K = .5, len = uHow.x, burst = step(.5, uHow.y), m = floor(r.x * uHow.y), at = (m + .5 * fract(sin(m * 7.7 + uMore.w) * 91.3)) / max(uHow.y, 1.) * len; float born = burst > .5 ? at + r.y * r.y * .16 : (turn + f) * ROUND; if (burst < .5) m = floor(born / .24);
  float t = age - born; if (t < 0.) { gl_Position = vec4(9.); return; }

  float finger = mix(floor(r.w * uFingers), nth, row), wide = mix(uJet.z, 3.2, row); vec4 q = rnd(m * 9.7 + finger * 3.3 + uMore.w * 5.1); vec2 from = uJet.xy; if (row > .5) { float a = 1.571 + .36 * ((uFingers - 1.) * .5 - nth); from += vec2(cos(a), sin(a) * .93) * uJet.z; } else if (uRing > .5) { q.x = (finger + .8 * q.x) / uFingers; q.w = 1.; q.y = .62 + .3 * q.y; } float along = pow(r.z, mix(.42, .75, burst)), big = mix(1., .66 + .34 * fract(sin((m + uMore.w) * 91.7) * 437.5), mix(.45, 1., burst)) * (1. - .75 * uMore.x * smoothstep(.40, 1., born / len)) * mix(smoothstep(-.02, .16, born / min(len, 3.) + .10), 1., burst), top = uJet.w * big * (.46 + .54 * q.z), v0 = sqrt(2. * G * top) * 1.15, v = v0 * (.30 + .70 * along), dec = (1. - exp(-K * t)) / K, z = (v + G / K) * dec - G / K * t; if (z < -.2) { gl_Position = vec4(9.); return; }
  float an = q.x * 6.283, out_ = uHow.z * v0 * (.10 + 1.25 * q.y * q.y); vec2 d = vec2(cos(an), sin(an) * .8), j = (r2.xy - .5) * vec2(1., .8), w = d * out_ + j * v0 * uHow.z * (.30 + .75 * (1. - along)), p = from + d * wide * mix(.28, .5, min(uRing, 1.)) * sqrt(q.w) + j * wide * (.75 - .45 * along) + w * dec + vec2(.80, -.60) * uMore.z * t * t * 5.; vec3 P = vec3(p, max(z, 0.)); float vz = (v + G / K) * exp(-K * t) - G / K; vec2 sp = vec2(w.x * exp(-K * t), w.y * exp(-K * t) - vz); float sv = length(sp), old = t * G / v0;
  float g = (.22 + .006 * uJet.w + .075 * wide) * mix(1.75, 1.15, max(burst, row)) * mix(1.25, .42, along) * (.55 + .9 * r2.w * r2.w) * (1. + 1.3 * old * uHow.w), st = 1. + min(sv, 90.) * .034 * (1. - .55 * smoothstep(.4, 1.1, old)); vec2 u = a * 2. - 1., y = sv > 1. ? sp / sv : vec2(0., -1.), x = vec2(-y.y, y.x), of = x * u.x * g + y * u.y * g * st; vec4 c = put(P);
  gl_Position = c + vec4(of.x * uMap.x, of.y * uMap.z, 0., 0.); uv = u; kind = floor(r2.w * 3.99); al = smoothstep(0., .03, t) * (1. - .85 * smoothstep(.55, 2., old)) * mix(.40, .90, r2.z); li = mix(.34, .46, burst) + .62 * dot(normalize(vec3((p - from) / (wide * .8 + .08 * z + .4), .45)), SUN) + .38 * (q.w - .5) + .14 * (r2.y - .5) + .16 * along; }`;
const JET_F = `#version 300 es
precision highp float; uniform sampler2D soft; in vec2 uv; in float al, li; flat in float kind; out vec4 o; uniform float uThick;
void main() { vec4 s = texture(soft, vec2((kind + uv.x * .5 + .5) * .25, uv.y * .25 + .75)); float a = s.b * min(1., al * (1. + .5 * uThick)); if (a < .01) discard; vec3 c = mix(mix(vec3(.44, .63, .86), vec3(.30, .47, .76), uThick), vec3(1., .985, .95), clamp(.5 + (li - .5 - .06 * uThick) * (1. + .5 * uThick) + (s.r - .5) * .7, 0., 1.)); o = vec4(c * a, a); }`;
const HOLD = `float hold(vec2 p, float r) { return smoothstep(.60, .80, r) * smoothstep(-5., -1., inward(p)); }
`;
const SLAB_V = `${HEAD}${PUT}${RND}layout(location=0) in vec4 a; layout(location=1) in vec4 b; uniform vec4 uSwell; uniform float uUp, uGone, uWide, uStone, uFlat, uFall, uMid1; uniform vec4 uHer; out vec2 rest; out vec3 nn; out float side, deepr, fade, z_;

${HOLD}float hill(vec2 p) { float r = length(p * vec2(1., 1.08)) / uSwell.z; return r >= 1. ? 0. : uSwell.w * uUp * pow(1. - r * r, 1.35) * (1. + .25 * r * r); }
void main() { vec2 c = a.xy, q = a.zw - c; float r = length(c * vec2(1., 1.08)) / uSwell.z, th = .55 + .75 * (1. - r); vec4 h = rnd(b.w * 3.7 + uSwell.x), h2 = rnd(b.w * 5.3 + uSwell.y); const float e = .4; vec2 g = vec2(hill(c + vec2(e, 0.)) - hill(c - vec2(e, 0.)), hill(c + vec2(0., e)) - hill(c - vec2(0., e))) / (2. * e);
  float held = uFall > 0. ? 0. : hold(uSwell.xy + c, r), loose = smoothstep(.02, .9, uUp) * smoothstep(1.02, .72, r) * (1. - held), gap = loose * (.022 + .17 * exp(-r * r / .30)) * (.25 + 1.5 * h.x * h.x) * (1. - .35 * uStone) + .006; g = g * (1. - held) + (h.yz - .5) * .30 * loose; float z = hill(c) * (1. - held) + (h.w - .5) * .7 * loose;

  vec2 to = uSwell.xy + c - uHer.xy; float w = uHer.z * exp(-dot(to, to) / 22.); z -= .75 * w * loose; g += to * .05 * w * loose;
  q *= 1. - gap; vec3 N = normalize(vec3(-g, 1.)), P = vec3(c + q, z + dot(q, g) * .92) - N * b.x * th; vec3 F = b.x > 0. || b.y > -8. ? normalize(vec3(b.yz, .25)) : N; side = b.y > -8. ? 1. : 0.; deepr = b.x; fade = smoothstep(1.0, .90, length(a.zw * vec2(1., 1.08)) / uSwell.z + .05 * (h2.x - .5)); fade = side > .5 ? 1. : mix(1., fade, 1. - smoothstep(0., .1, uGone)); fade *= 1. - step(.66, r) * step(-.6, inward(uSwell.xy + c)) * step(uFall, 0.);
  if (uFall > 0.) fade *= smoothstep(0., .10, uGone - .10 * r);
  if (uGone > 0. && uFall > 0.) {
    float t = max(0., uGone - .18 * r - .10 * h.x), G = 66., lasts_ = .46 + .22 * r + .10 * h.y, sl = clamp((t - .18) / lasts_, 0., 1.), to_ = uMid1 * (.25 + .60 * h2.y), rr = r > to_ ? mix(r, to_, sl * sl) : r, in_ = 1. - smoothstep(uMid1, uMid1 + .1, rr), tt = pow(clamp((rr - uMid1) / (1. - uMid1), 0., 1.), 1.25), fl = -uFall * (1. - tt * tt * (3. - 2. * tt)) + .35, zz = max(z - .5 * G * t * t, fl); vec3 ax = normalize(vec3(-c.y, c.x, 0.) / max(length(c), .1) + .5 * vec3(h2.zw - .5, 0.) + vec3(1e-3)); float an = -(mix(.62, .06, in_) * smoothstep(1., .8, r) + .9 * (h.x - .35) * smoothstep(0., .22, t) * (1. - smoothstep(.40, .75, t))) * smoothstep(0., .30, t) - (h2.z - .3) * 1.6 * sl * (1. - in_);
    vec3 mid = vec3(c, z), o_ = (P - mid) * mix(1., .34 + .26 * h2.x, smoothstep(.12, .75, t)); float C = cos(an), S = sin(an); o_ = o_ * C + cross(ax, o_) * S + ax * dot(ax, o_) * (1. - C); F = F * C + cross(ax, F) * S + ax * dot(ax, F) * (1. - C); P = vec3(c * (rr / max(r, .01)), zz) + o_; float sunk = smoothstep(0., .34, t - .18 - lasts_); P.z -= 1.2 * sunk; fade *= 1. - sunk;
  } else if (uGone > 0.) {
    float t = max(0., uGone - r * .10), G = 66., vz = mix(48., 14., r) * (.45 + .85 * h.y) * uWide; vec2 v = normalize(c + (h2.xy - .5) * 3.) * (9. + 30. * h.z) * (.45 + .7 * r); v.y -= 5.; float T = (vz + sqrt(vz * vz + 2. * G * max(z, 0.))) / G, k = min(t, T); vec3 ax = normalize(vec3(h2.zw - .5, .25 * (h.x - .5))); float an = (3. + 7. * h.x) * k * (h.w > .5 ? 1. : -1.); if (t >= T) an = floor(an / 6.2832 + .5) * 6.2832 + .22 * (h.x - .5);
    vec3 mid = vec3(c, z), o_ = P - mid; float C = cos(an), S = sin(an); o_ = o_ * C + cross(ax, o_) * S + ax * dot(ax, o_) * (1. - C); F = F * C + cross(ax, F) * S + ax * dot(ax, F) * (1. - C); P = mid + o_ * (.80 + .2 * h2.x) + vec3(v * k, vz * k - .5 * G * k * k); if (t >= T) P.z = max(P.z, .05); fade *= 1. - smoothstep(2.4, 3.4, t); }
  rest = uSwell.xy + a.zw; nn = F; z_ = z; gl_Position = put(uFlat > .5 ? vec3(uSwell.xy + P.xy + CAST * max(P.z, 0.), 0.) : vec3(uSwell.xy + P.xy, P.z)); }`;
const SLAB_F = `${HEAD}${NOISE}in vec2 rest; in vec3 nn; in float side, deepr, fade, z_; out vec4 o; uniform sampler2D pic; uniform vec4 uCap; uniform float uUp, uGone, uStone, uFlat, uFall; uniform vec4 uSwell;
void main() { if (uFlat > .5) { float a = fade * .34; if (a < .02) discard; o = vec4(vec3(.10, .17, .38) * a, a); return; } vec3 N = normalize(nn); float l = max(dot(N, SUN), 0.), up = N.z * .5 + .5; const vec3 S = vec3(1.353, .999, .575); vec3 A = mix(vec3(.17, .26, .44), vec3(.25, .34, .54), up), E = (A + S * l) / (vec3(.25, .34, .54) + S * SUN.z); E = min(E, 1. + mix(uFall > 0. ? .22 : .5, 1., uStone) * (E - 1.)); vec4 n = nz(rest * .11), n2 = nz(rest * .37); vec3 c;
  if (side < .5) { vec2 q = (rest - uCap.xy) / uCap.zw; vec3 p = texture(pic, clamp(q, vec2(.002), vec2(.998))).rgb; if (uStone * uGone > 0.) p = mix(p, vec3(.72, .64, .57), smoothstep(1.2, 1.5, p.b / max(p.r, .01)) * smoothstep(0., .16, uGone)); p = mix(p, vec3(.95, .94, .96), smoothstep(1.2, 1.5, p.r / max(p.b, .01)) * smoothstep(.02, .3, uUp) * (1. - uStone)); c = p * p * E * mix(vec3(.91, .93, .98), vec3(1.), smoothstep(0., .3, uUp)) * mix(1., .90 + .2 * n2.g, uUp); float hl = 1. - smoothstep(.004, .020, abs(nz(rest * .021 + uSwell.x).r + (n2.b - .5) * .03 - .5)); c *= mix(vec3(1.), mix(vec3(.42, .66, .88), vec3(.40, .33, .32), uStone), hl * smoothstep(.05, .5, uUp) * .7 * smoothstep(.52, .70, nz(rest * .043 + 3.1).g) * mix(1., smoothstep(.24, .32, length(rest - uSwell.xy) / uSwell.z), uStone)); if (uFall > 0.) { float m = length((rest - uSwell.xy) * vec2(1., 1.08)) / uSwell.z, w = exp(-m * m / .055) * (.55 + .45 * smoothstep(.3, .7, n.r)); c *= mix(vec3(1.), vec3(.50, .74, .86), w * .8); } }
  else { float t = clamp(deepr, 0., 1.); float k = smoothstep(.05, .9, t + (n2.r - .5) * .5); vec3 ice = mix(mix(vec3(.80, .90, .97), vec3(.24, .62, .80), k), mix(vec3(.92, .80, .64), vec3(.42, .29, .21), k), uStone); c = ice * (A * 1.25 + S * l * .8) + vec3(.02, .16, .20) * smoothstep(.2, 1., t) * uUp * (uGone > 0. ? .3 : 1.) * (1. - .7 * uStone); }
  if (gl_FrontFacing && side < .5) c = mix(mix(vec3(.50, .74, .86), vec3(.80, .88, .94), smoothstep(.4, .65, n.r)), mix(vec3(.40, .31, .25), vec3(.60, .48, .37), smoothstep(.15, .85, n.r * .6 + n2.g * .4)), uStone) * E; float a = fade; if (a < .02) discard; o = vec4(sqrt(clamp(c, 0., 1.)) * a, a); }`;
const UNDER_V = `${HEAD}${PUT}${HOLD}layout(location=0) in vec2 a; uniform vec4 uSwell; uniform float uUp, uStone; out vec2 p; out float r;
void main() { float an = a.x * 6.28318, q = a.y * (.97 - .13 * uStone); vec2 d = vec2(cos(an), sin(an) / 1.08) * q * uSwell.z; r = q; p = uSwell.xy + d; float z = uSwell.w * uUp * pow(1. - q * q, 1.35) * (1. + .25 * q * q) * (1. - hold(p, q)) - .75 - .35 * uUp * (1. - q) - 1.2 * smoothstep(.45, .75, q) - .8 * hold(p, q); gl_Position = put(vec3(p, z)); }`;
const UNDER_F = `${HEAD}${NOISE}in vec2 p; in float r; out vec4 o; uniform float uUp, uStone;
void main() { vec4 a = nz(p * .045 + uT * vec2(.05, -.03)), b = nz(p * .13 - uT * vec2(.07, .05) + a.r * .1); float hot = smoothstep(.2, 1., uUp) * exp(-r * r * 2.4), f = smoothstep(.56, .74, a.g * .5 + b.r * .6); vec3 c = mix(vec3(.004, .10, .26), vec3(.02, .42, .58), hot + .25 * (b.g - .5)); c = mix(c, vec3(.22, .82, .88), hot * smoothstep(.45, .7, b.r) * .8); c = mix(c, c * vec3(.75, .60, .56) + vec3(.012, .02, .02), uStone); c = mix(c, vec3(.85, .96, .98), f * hot * .75); o = vec4(sqrt(c), 1.); }`;

function noisePicture(N = 256) {
  const val = (P, seed) => { const T = new Float32Array(P * P); for (let i = 0; i < P * P; i++) T[i] = hash(i * 1.37 + seed * 91.3); return (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), X1 = (X + 1) % P, Y1 = (Y + 1) % P, p = (X % P) + (Y % P) * P; return (T[p] * (1 - a) + T[X1 + (Y % P) * P] * a) * (1 - b) + (T[(X % P) + Y1 * P] * (1 - a) + T[X1 + Y1 * P] * a) * b; }; };
  const cells = (P, seed) => { const C = []; for (let i = 0; i < P * P; i++) C.push([hash(i * 2.13 + seed), hash(i * 3.71 + seed * 5)]); return (x, y) => { let m = 9; const X = Math.floor(x), Y = Math.floor(y); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const c = C[((X + i + P) % P) + ((Y + j + P) % P) * P], a = X + i + c[0] - x, b = Y + j + c[1] - y; m = Math.min(m, a * a + b * b); } return Math.sqrt(m); }; };
  const V = [4, 8, 16, 32, 64].map((p, i) => [p, val(p, i + 1)]), C = [6, 12, 24].map((p, i) => [p, cells(p, i + 3)]), S = [8, 16, 32, 64].map((p, i) => [p, val(p, i + 11)]), A = new Float32Array(N * N), B = new Float32Array(N * N), H = new Float32Array(N * N), out = new Uint8Array(N * N * 4), even = Q => { let a = 0, b = 0; for (const v of Q) a += v; a /= Q.length; for (const v of Q) b += (v - a) ** 2; b = Math.sqrt(b / Q.length); return v => clamp(128 + 46 * (v - a) / b, 0, 255); };
  for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) { const x = i / N, y = j / N; let a = 0, w = 0.5; for (const [p, f] of V) { a += w * f(x * p, y * p); w *= 0.5; } let c = 0, w2 = 0.6; for (const [p, f] of C) { c += w2 * (1 - f(x * p, y * p)); w2 *= 0.5; } A[k] = a * 0.9 + c * 0.75; B[k] = 0.6 * (1 - C[1][1](x * 12, y * 12)) + 0.5 * (1 - C[2][1](x * 24, y * 24)) + 0.4 * V[3][1](x * 32, y * 32) + 0.25 * V[4][1](x * 64, y * 64); let h = 0, w3 = 0.5; for (const [p, f] of S) { h += w3 * f(x * p, y * p); w3 *= 0.52; } H[k] = h; }
  const ea = even(A), eb = even(B), X = new Float32Array(N * N), Y = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; X[k] = H[j * N + (i + 1) % N] - H[j * N + (i + N - 1) % N]; Y[k] = H[((j + 1) % N) * N + i] - H[((j + N - 1) % N) * N + i]; } const ex = even(X), ey = even(Y);
  for (let k = 0; k < N * N; k++) { out[4 * k] = ea(A[k]); out[4 * k + 1] = eb(B[k]); out[4 * k + 2] = ex(X[k]); out[4 * k + 3] = ey(Y[k]); } return { N, out, A, ea };
}
function softPicture(Z, M = 96) {
  const W = M * 4, out = new Uint8Array(W * M * 2 * 4), at = (x, y, k) => Z.out[4 * (((Math.floor(y) % Z.N + Z.N) % Z.N) * Z.N + ((Math.floor(x) % Z.N + Z.N) % Z.N)) + k] / 255;
  for (let n = 0; n < 4; n++) {
    const D = new Float32Array(M * M); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const x = (i + 0.5) / M * 2 - 1, y = (j + 0.5) / M * 2 - 1, r = Math.hypot(x, y), a = at(i * 0.62 + n * 61, j * 0.62 + n * 37, 0), b = at(i * 1.5 + n * 23, j * 1.5 + n * 91, 1); D[j * M + i] = Math.max(0, 1.05 - r * 1.05 - (1 - a) * 0.72 * (0.4 + r) - (1 - b) * 0.22) * ss((1 - r) / 0.2); }
    const g = (i, j) => D[clamp(j, 0, M - 1) * M + clamp(i, 0, M - 1)];
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const k = 4 * (j * W + n * M + i), e = 4, x = g(i - e, j) - g(i + e, j), y = g(i, j - e) - g(i, j + e), u = (i + 0.5) / M * 2 - 1, v = (j + 0.5) / M * 2 - 1; out[k] = clamp(128 + 127 * (x * 1.5 + u * 0.55), 0, 255); out[k + 1] = clamp(128 + 127 * (y * 1.5 + v * 0.55), 0, 255); out[k + 2] = 255 * clamp(1 - Math.exp(-D[j * M + i] * 2.6), 0, 1); out[k + 3] = 255; }
    const P = Array.from({ length: 46 }, (_, q) => { const a = TAU * hash(q * 3.1 + n * 7), r = 0.95 * Math.sqrt(hash(q * 5.3 + n)); return [Math.cos(a) * r, Math.sin(a) * r, 0.025 + 0.075 * hash(q * 9.7 + n) ** 2]; });
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const x = (i + 0.5) / M * 2 - 1, y = (j + 0.5) / M * 2 - 1, r = Math.hypot(x, y), a = at(i * 1.1 + n * 71 + 9, j * 0.75 + n * 17, 0), b = at(i * 2.6 + n * 13, j * 1.8 + n * 49, 1); let v = clamp((0.90 - Math.hypot(x * 1.25, y) * 1.05 - (1 - a) * 0.62 - (1 - b) * 0.72) * 4.2 + 0.40, 0, 1) * ss((1 - r) / 0.25); for (const [u, w, s] of P) v = Math.max(v, 0.85 * ss((s - Math.hypot(x - u, (y - w) * 0.7)) / 0.03) * (1 - 0.35 * r)); const k = 4 * ((j + M) * W + n * M + i); out[k] = 255 * clamp(0.35 + 0.65 * b, 0, 1); out[k + 1] = 128; out[k + 2] = 255 * v; out[k + 3] = 255; }
  }
  return { w: W, h: M * 2, out };
}
let PLAIN = null;
export function plainPuffs() {
  if (PLAIN || typeof document === 'undefined') return PLAIN; const M = 96, S = (G && G.softly) || softPicture(noisePicture(), M), cut = (n, row) => { const c = document.createElement('canvas'); c.width = c.height = M; const g = c.getContext('2d'), I = g.createImageData(M, M), D = I.data; for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const k = 4 * ((j + row * M) * S.w + n * M + i), o = 4 * (j * M + i), l = row ? clamp(0.5 + (S.out[k] / 255 - 0.5) * 0.9 + 0.25 * (1 - i / M), 0, 1) : clamp(0.60 - 0.62 * ((S.out[k] / 127.5 - 1) * 0.8 + (S.out[k + 1] / 127.5 - 1) * 0.6) - 0.10 * S.out[k + 2] / 255, 0, 1); D[o] = 255 * (0.62 + 0.38 * l); D[o + 1] = 255 * (0.72 + 0.265 * l); D[o + 2] = 255 * (0.91 + 0.04 * l); D[o + 3] = S.out[k + 2]; } g.putImageData(I, 0, 0); return c; };
  return PLAIN = { puff: [0, 1, 2, 3].map(n => cut(n, 0)), spray: [0, 1, 2, 3].map(n => cut(n, 1)) };
}
export function slabs(R, seed) {
  const S = [[0.4 * (hash(seed) - 0.5), 0.4 * (hash(seed + 1) - 0.5)]]; let r = R * (0.19 + 0.05 * hash(seed + 9)), w = R * (0.23 + 0.04 * hash(seed + 8)), n = 4 + Math.floor(2 * hash(seed + 4)), k = 0, turn = hash(seed + 2) * 6; while (r < R * 1.14) { for (let j = 0; j < n; j++) { const h = hash(seed * 3 + k * 1.7), h2 = hash(seed * 5 + k * 2.3); k++; const a = turn + TAU * (j + (h - 0.5) * 0.95) / n, q = r + (h2 - 0.5) * w * 1.25; S.push([Math.cos(a) * q, Math.sin(a) * q]); } turn += 0.4 + hash(k + seed); r += w * 1.02; w *= 1.10; n = Math.max(5, Math.round(TAU * r / (w * (1.15 + 0.5 * hash(k * 1.3 + seed))))); }
  const out = []; S.forEach(([x, y], i) => {
    let P = Array.from({ length: 24 }, (_, j) => [Math.cos(TAU * j / 24) * R * 1.0, Math.sin(TAU * j / 24) * R / 1.08]); for (let j = 0; j < S.length && P.length; j++) { if (j === i) continue; const [u, v] = S[j], nx = u - x, ny = v - y, m = (u * u + v * v - x * x - y * y) / 2, Q = []; if (nx * nx + ny * ny > R * R * 1.4) continue; for (let e = 0; e < P.length; e++) { const p = P[e], q = P[(e + 1) % P.length], a = p[0] * nx + p[1] * ny - m, b = q[0] * nx + q[1] * ny - m; if (a <= 0) Q.push(p); if ((a < 0 && b > 0) || (a > 0 && b < 0)) { const t = a / (a - b); Q.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } P = Q; }
    if (P.length < 3) return; let cx = 0, cy = 0; for (const p of P) { cx += p[0] / P.length; cy += p[1] / P.length; }
    const E = []; for (let e = 0; e < P.length; e++) { const p = P[e], q = P[(e + 1) % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(L / 0.8)); for (let j = 0; j < m; j++) { const t = j / m, key = Math.round((p[0] + q[0]) * 40) + Math.round((p[1] + q[1]) * 40) * 3.1, o = j ? (hash(key + Math.min(t, 1 - t) * 50) - 0.5) * 0.45 + Math.sin(Math.PI * t) * (hash(key) - 0.5) * L * 0.22 : 0, [a, b] = p[0] + p[1] * 7 < q[0] + q[1] * 7 ? [1, 1] : [-1, -1]; E.push([p[0] + (q[0] - p[0]) * t - (q[1] - p[1]) / L * o * a, p[1] + (q[1] - p[1]) * t + (q[0] - p[0]) / L * o * b]); } }
    if (E.length > 2) out.push({ c: [cx, cy], p: E, n: i });
  }); return out;
}
function slabMesh(R, seed) {
  const V = []; for (const { c, p, n } of slabs(R, seed)) for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], nx = b[1] - a[1], ny = -(b[0] - a[0]), l = Math.hypot(nx, ny) || 1, s = [nx / l, ny / l]; for (const q of [c, a, b]) V.push(...c, ...q, 0, -9, 0, n); const w = [[a, 0], [b, 0], [b, 1], [a, 0], [b, 1], [a, 1]]; for (const [q, d] of w) V.push(...c, ...q, d, s[0], s[1], n); }
  return new Float32Array(V);
}

export const POND = { st: 0.75, nx: 166, ny: 560, x0: -12.4, c: 15, hold: 0.988, foam: 0.965 };
export function pond(isWater) {
  const { st, nx, ny, x0 } = POND, N = nx * ny, q = { h: new Float32Array(N), v: new Float32Array(N), f: new Float32Array(N), m: new Uint8Array(N), row: new Int32Array(ny).fill(-1e9), wet: new Uint8Array(ny), out: new Float32Array(N * 2), left: 0, top: 0, live: 0 }, mod = (a, n) => ((a % n) + n) % n;
  q.see = (y0, y1) => { const a = Math.floor(y0 / st), b = Math.min(a + ny - 1, Math.ceil(y1 / st)); q.a = a; q.b = b; for (let r = a; r <= b; r++) { const j = mod(r, ny); if (q.row[j] === r) continue; q.row[j] = r; let w = 0; for (let i = 0, k = j * nx; i < nx; i++, k++) { q.h[k] = q.v[k] = q.f[k] = 0; const m = i && i < nx - 1 && isWater(x0 + i * st, r * st) ? 1 : 0; q.m[k] = m; w |= m; } q.wet[j] = w; } };
  q.again = (y0, y1) => { for (let r = Math.floor(y0 / st); r <= Math.ceil(y1 / st); r++) { const j = mod(r, ny); if (q.row[j] === r) q.row[j] = -1e9; } };
  q.touch = (x, y, r, a, foam = 0) => { const i0 = Math.max(1, Math.floor((x - 2 * r - x0) / st)), i1 = Math.min(nx - 2, Math.ceil((x + 2 * r - x0) / st)), r0 = Math.max(q.a ?? 0, Math.floor((y - 2 * r) / st)), r1 = Math.min(q.b ?? -1, Math.ceil((y + 2 * r) / st)); for (let w = r0; w <= r1; w++) for (let i = i0; i <= i1; i++) { const k = mod(w, ny) * nx + i; if (!q.m[k]) continue; const d = ((x0 + i * st - x) ** 2 + (w * st - y) ** 2) / (r * r), e = Math.exp(-d * 1.4); q.h[k] -= a * e; if (foam) q.f[k] = Math.min(1, q.f[k] + foam * Math.exp(-d)); } q.live = 1; };
  const step = () => { const { h, v, f, m } = q, k2 = (POND.c / 60 / st) ** 2; for (let r = q.a; r <= q.b; r++) { const j = mod(r, ny); if (!q.wet[j]) continue; const u = mod(r - 1, ny) * nx, d = mod(r + 1, ny) * nx, o = j * nx, u0 = r > q.a, d0 = r < q.b; for (let i = 1; i < nx - 1; i++) { const k = o + i; if (!m[k]) continue; const c = h[k], l = m[k - 1] ? h[k - 1] : c, g = m[k + 1] ? h[k + 1] : c, a = u0 && m[u + i] ? h[u + i] : c, b = d0 && m[d + i] ? h[d + i] : c; v[k] = (v[k] + (l + g + a + b - 4 * c) * k2) * POND.hold; if (f[k] > 0.004) f[k] = (f[k] * 0.96 + 0.01 * ((m[k - 1] ? f[k - 1] : f[k]) + (m[k + 1] ? f[k + 1] : f[k]) + (m[u + i] ? f[u + i] : f[k]) + (m[d + i] ? f[d + i] : f[k]))) * 0.9855; } } for (let r = q.a; r <= q.b; r++) { const j = mod(r, ny); if (!q.wet[j]) continue; const o = j * nx; for (let i = 1; i < nx - 1; i++) { const k = o + i; if (m[k]) h[k] = (h[k] + v[k]) * 0.9985; } } };
  q.go = dt => { q.left = Math.min(q.left + dt, 0.05); let n = 0; while (q.left > 1 / 120 && n < 3) { step(); q.left -= 1 / 60; n++; } return n; };
  q.fill = () => { const { h, f, m, out } = q; for (let k = 0; k < N; k++) { if (m[k]) { out[2 * k] = h[k]; out[2 * k + 1] = f[k]; } else { let s = 0, n = 0; if (k > 0 && m[k - 1]) { s += h[k - 1]; n++; } if (k < N - 1 && m[k + 1]) { s += h[k + 1]; n++; } if (k >= nx && m[k - nx]) { s += h[k - nx]; n++; } if (k < N - nx && m[k + nx]) { s += h[k + nx]; n++; } out[2 * k] = n ? s / n : 0; out[2 * k + 1] = 0; } } return out; };
  return q;
}

let G = null;
resting(() => { const q = G; if (q) G = null; return q && q.gl; });
function open() {
  if (G) return G; if (VIEW.off || typeof document === 'undefined') return null;
  try {
    const c = document.createElement('canvas'), gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, stencil: false, powerPreference: 'high-performance' }); if (!gl || (!VIEW.any && noChip(gl))) { VIEW.off = true; return null; }
    const make = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); const at = {}; return { p, at: n => (n in at ? at[n] : (at[n] = gl.getUniformLocation(p, n))) }; };
    const P = { ground: make(GROUND_V, GROUND_F), mist: make(FULL_V, MIST_F), puff: make(PUFF_V, PUFF_F), lay: make(FULL_V, LAY_F), jet: make(JET_V, JET_F), slab: make(SLAB_V, SLAB_F), under: make(UNDER_V, UNDER_F) };
    const vao = f => { const v = gl.createVertexArray(); gl.bindVertexArray(v); f(); gl.bindVertexArray(null); return v; }, put = (t, a) => { gl.bindBuffer(t, gl.createBuffer()); gl.bufferData(t, a, gl.STATIC_DRAW); }, on = (i, n, step = 0, from = 0) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, step, from); };
    const sheet = (nx, ny) => { const V = new Float32Array((nx + 1) * (ny + 1) * 2), I = new Uint32Array(nx * ny * 6); for (let j = 0, k = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { V[k++] = i / nx; V[k++] = j / ny; } for (let j = 0, k = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.set([a, b, a + 1, a + 1, b, b + 1], k); k += 6; } return { v: vao(() => { put(gl.ARRAY_BUFFER, V); on(0, 2); put(gl.ELEMENT_ARRAY_BUFFER, I); }), n: I.length }; };
    const pic = (w, h, data, wrap, fmt = [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE]) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, fmt[0], w, h, 0, fmt[1], fmt[2], data); for (const [k, v] of [[gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
    const Z = noisePicture(), S = softPicture(Z), Q = { softly: S, c, gl, P, vao, put, on, pic, strips: new Map(), slabs: new Map(), patch: sheet(160, 128), side: sheet(40, 128), disc: sheet(48, 14), quad: vao(() => { put(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])); on(0, 2); }), noise: pic(Z.N, Z.N, Z.out, gl.REPEAT), soft: pic(S.w, S.h, S.out, gl.CLAMP_TO_EDGE), waves: pic(POND.nx, POND.ny, null, gl.REPEAT, [gl.RG16F, gl.RG, gl.FLOAT]), none: pic(1, 1, new Uint8Array(4), gl.CLAMP_TO_EDGE), maps: null, fog: null };
    gl.bindTexture(gl.TEXTURE_2D, Q.noise); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.bindTexture(gl.TEXTURE_2D, Q.waves); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, POND.nx, POND.ny, gl.RG, gl.FLOAT, new Float32Array(POND.nx * POND.ny * 2));
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); if (G && G.gl === gl) G = null; }); return G = Q;
  } catch (e) { VIEW.off = true; VIEW.why = String((e && e.message) || e); if (typeof console !== 'undefined') console.warn('basins view:', VIEW.why.slice(0, 400)); return null; }
}
const upload = (Q, im, soft = 0) => { const { gl } = Q, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); if (soft) gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, soft ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
const has = im => im && im.width > 0;
const cracks = s => s.q.H < 0 && s.gone > 0 && s.gone < 0.2;

const common = (Q, p, F) => { const { gl } = Q; gl.useProgram(p.p); gl.uniform4f(p.at('uMap'), 2 * F.k / F.w, 2 * F.x / F.w - 1, (F.flip || -1) * 2 * F.k / F.h, -(F.flip || -1) * (1 + 2 * F.top * F.k / F.h)); gl.uniform4f(p.at('uEye'), F.L.x, F.L.y, F.L.a, F.L.d); gl.uniform1f(p.at('uT'), F.t % 4096); gl.uniform4f(p.at('uAt'), AT.x0, AT.y0, AT.w, AT.h); gl.uniform4f(p.at('uGrid'), POND.x0 - POND.st / 2, -POND.st / 2, 1 / (POND.nx * POND.st), 1 / (POND.ny * POND.st)); bind(Q, p, 'maps', 0, Q.maps); bind(Q, p, 'noise', 1, Q.noise); bind(Q, p, 'waves', 2, Q.waves); };
const bind = (Q, p, name, i, t) => { const u = p.at(name); if (u === null) return; Q.gl.activeTexture(Q.gl.TEXTURE0 + i); Q.gl.bindTexture(Q.gl.TEXTURE_2D, t || Q.none); Q.gl.uniform1i(u, i); };
function stripsNear(Q, F) {
  const { A } = F, M = A.M, at = y => clamp(Math.floor((y - M.y0) / M.strip), 0, M.n - 1), a = at(F.top - 26), b = at(F.bottom + 6); let spare = 1;
  for (const [i, q] of [...Q.strips]) if (typeof i === 'number' && (A.g[i] !== q.im || i < a - 2 || i > b + 2)) { Q.gl.deleteTexture(q.t); Q.strips.delete(i); }
  for (let i = a; i <= Math.min(M.n - 1, b + 1); i++) { if (Q.strips.has(i)) continue; if (!has(A.g[i])) { if (i >= at(F.top) && i <= at(F.bottom)) return null; continue; } if (i > b && !spare--) break; Q.strips.set(i, { im: A.g[i], t: upload(Q, A.g[i], 1) }); }
  return [a, b];
}
export function ready(A) { const Q = open(); if (!Q) return false; if (!Q.maps) { const s = A.s.maps; if (!s || !has(s.im)) return false; Q.maps = upload(Q, s.im); } return true; }
const fogOf = (Q, F) => { const { gl } = Q, w = Math.ceil(F.w / VIEW.mist), h = Math.ceil(F.h / VIEW.mist); if (!Q.fog || Q.fog.w !== w || Q.fog.h !== h) { if (Q.fog) { gl.deleteTexture(Q.fog.t); gl.deleteFramebuffer(Q.fog.f); } const t = Q.pic(w, h, null, gl.CLAMP_TO_EDGE), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); Q.fog = { t, f, w, h }; } return Q.fog; };
const jetSet = (gl, p, j) => { gl.uniform4f(p.at('uJet'), j.x, j.y, j.wide, j.tall); gl.uniform4f(p.at('uHow'), j.lasts, j.bursts, j.out, j.thin); gl.uniform4f(p.at('uMore'), j.dies, j.steam, j.lean, j.n % 97); gl.uniform1f(p.at('uAge'), j.age); gl.uniform1f(p.at('uThick'), j.thick || 0); };

const SAG = 2.6, max0 = v => Math.max(0, v);
export function paintGround(g, F) {
  const Q = open(); if (!Q || !ready(F.A)) return false; const at = stripsNear(Q, F); if (!at) return false; const { gl, c, P } = Q, { A } = F, M = A.M; F.L = lens(F.o, F.eye); if (c.width !== F.w || c.height !== F.h) { c.width = F.w; c.height = F.h; }
  if (F.pond) { gl.bindTexture(gl.TEXTURE_2D, Q.waves); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, POND.nx, POND.ny, gl.RG, gl.FLOAT, F.pond.fill()); }
  const fog = fogOf(Q, F); gl.bindFramebuffer(gl.FRAMEBUFFER, fog.f); gl.viewport(0, 0, fog.w, fog.h); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  common(Q, P.mist, F); gl.bindVertexArray(Q.quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  common(Q, P.puff, F); bind(Q, P.puff, 'soft', 3, Q.soft); for (const j of F.jets) if (j.steam > 0) { jetSet(gl, P.puff, j); gl.uniform1f(P.puff.at('uMany'), j.puffs || 34); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, j.puffs || 34); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, F.w, F.h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND);
  const capOf = i => { const cap = A.s['cap' + i]; if (!cap || !has(cap.im)) return null; let ct = Q.strips.get('cap' + i); if (!ct || ct.im !== cap.im) { if (ct) gl.deleteTexture(ct.t); Q.strips.set('cap' + i, ct = { im: cap.im, t: upload(Q, cap.im) }); } return ct.t; };
  const p = P.ground; common(Q, p, F); bind(Q, p, 'mist', 6, fog.t); const S = new Float32Array(12), U = new Float32Array(3); F.swells.filter(s => (!s.gone || cracks(s)) && s.q.y + s.q.R > F.top - 26 && s.q.y - s.q.R < F.bottom + 6 && capOf(s.i)).slice(0, 3).forEach((s, i) => { S.set([s.q.x, s.q.y, s.q.R, s.q.H], 4 * i); U[i] = s.q.H < 0 ? -1 : s.up; bind(Q, p, 'cap' + i, 7 + i, capOf(s.i)); }); for (let i = 0; i < 3; i++) if (!S[4 * i + 2]) bind(Q, p, 'cap' + i, 7 + i, null); gl.uniform4fv(p.at('uSwell'), S); gl.uniform1fv(p.at('uUp'), U); const B = new Float32Array(12), I = new Float32Array(3); (F.bowls || []).slice(0, 3).forEach((q, i) => { B.set([q.x, q.y, q.R, q.H], 4 * i); I[i] = q.mid; }); gl.uniform4fv(p.at('uBowl'), B); gl.uniform3fv(p.at('uMid'), I); gl.uniform4f(p.at('uFocus'), 3.2 * VIEW.focus, (F.soft || 0) * VIEW.focus, F.o.y + 34, 0);
  const lay = (t, x0, y0, w, h, up, dn, m, a, b) => { bind(Q, p, 'pic', 3, t); bind(Q, p, 'above', 4, up || t); bind(Q, p, 'below', 5, dn || t); gl.uniform4f(p.at('uPic'), x0, y0, w, h); gl.uniform2f(p.at('uBeside'), up ? 1 : 0, dn ? 1 : 0); gl.bindVertexArray(m.v); for (let y = a; y < b; y += 96) { gl.uniform4f(p.at('uPatch'), x0, y, w, Math.min(96, b - y)); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0); } };
  if (F.x / F.k > -1 || F.wide) for (const n of ['l0', 'r0', 'l1', 'r1', 'l2', 'r2']) { const s = A.s[n]; if (!s || !has(s.im) || s.y > F.bottom + 6 || s.y + s.h < F.top - 26) continue; let q = Q.strips.get(n); if (!q || q.im !== s.im) { if (q) gl.deleteTexture(q.t); Q.strips.set(n, q = { im: s.im, t: upload(Q, s.im, 1) }); } lay(q.t, s.x, s.y, s.w, s.h, null, null, Q.side, s.y, s.y + s.h); }
  for (let i = at[0]; i <= at[1]; i++) { const q = Q.strips.get(i), y = M.y0 + i * M.strip, t = n => (Q.strips.get(n) || {}).t; if (q) lay(q.t, M.x0, y, M.x1 - M.x0, M.strip, t(i - 1), t(i + 1), Q.patch, y, y + M.strip); }
  for (const s of [...F.swells].sort((a, b) => (a.gone ? 1 : 0) - (b.gone ? 1 : 0))) {
    if (s.q.y - 70 > F.bottom || s.q.y + 60 < F.top) continue; let m = Q.slabs.get(s.i); if (!m) { const V = slabMesh(s.q.R, 11 + s.i * 7); Q.slabs.set(s.i, m = { v: Q.vao(() => { Q.put(gl.ARRAY_BUFFER, V); Q.on(0, 4, 32, 0); Q.on(1, 4, 32, 16); }), n: V.length / 8 }); }
    const deep = max0(-s.q.H), high = deep ? -SAG : s.q.H;
    if (!s.gone) { common(Q, P.under, F); gl.uniform4f(P.under.at('uSwell'), s.q.x, s.q.y, s.q.R, high); gl.uniform1f(P.under.at('uUp'), s.up); gl.uniform1f(P.under.at('uStone'), s.stone || 0); if (s.up > 0.03) { gl.bindVertexArray(Q.disc.v); gl.drawElements(gl.TRIANGLES, Q.disc.n, gl.UNSIGNED_INT, 0); } }
    const e = P.slab, cap = A.s['cap' + s.i], ct = capOf(s.i); if (!ct || (!s.gone && s.up < 0.012)) continue;
    if (cracks(s)) gl.clear(gl.DEPTH_BUFFER_BIT); common(Q, e, F); bind(Q, e, 'pic', 3, ct); gl.uniform4f(e.at('uCap'), cap.x, cap.y, cap.w, cap.h); gl.uniform4f(e.at('uSwell'), s.q.x, s.q.y, s.q.R, high); gl.uniform1f(e.at('uFall'), deep); gl.uniform1f(e.at('uMid1'), s.q.mid || 0); gl.uniform1f(e.at('uUp'), s.up); gl.uniform1f(e.at('uGone'), s.gone || 0); gl.uniform1f(e.at('uWide'), s.wide || 1); gl.uniform1f(e.at('uStone'), s.stone || 0); gl.uniform1f(e.at('uFlat'), 0); gl.uniform4f(e.at('uHer'), ...(F.her || [0, 0, 0]), 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(m.v);
    if (s.gone && s.gone < 3.6 && !deep) { gl.uniform1f(e.at('uFlat'), 1); gl.clear(gl.DEPTH_BUFFER_BIT); gl.depthFunc(gl.LESS); gl.drawArrays(gl.TRIANGLES, 0, m.n); gl.depthFunc(gl.LEQUAL); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniform1f(e.at('uFlat'), 0); } gl.drawArrays(gl.TRIANGLES, 0, m.n); gl.disable(gl.BLEND);
  }
  gl.bindVertexArray(null); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0, F.w, F.h, 0, 0, F.w / F.fine, F.h / F.fine); g.restore(); return true;
}
export function paintAir(F) {
  const Q = G; if (!Q || !Q.fog || !F.L) return null; const { gl, c, P, fog } = Q, out = { im: c, jet: new Map(), mist: null }, W = F.w, H = F.h; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.SCISSOR_TEST);
  const near = F.jets.filter(j => j.y > F.top - 10 && j.y - j.tall * 1.15 - 10 < F.bottom && j.many !== 0).sort((a, b) => b.tall * (b.age < b.lasts ? 1 : 0.4) - a.tall * (a.age < a.lasts ? 1 : 0.4)).slice(0, 8), few = near.length < 3 ? [near.length + 1, 1] : near.length < 5 ? [3, 2] : [3, 3], cw = Math.floor((W - fog.w - 4) / Math.max(1, few[0] - 1)), ch = Math.floor(H / few[1]);
  const wide = near.findIndex(j => j.ring > 1), all = W - fog.w - 4, most = Math.floor(all * (near.length > 1 ? 0.64 : 1)), half = Math.floor(H * (near.length > 2 ? 0.56 : 1)), room = n => { if (wide < 0) return [(n % (few[0] - 1)) * cw, Math.floor(n / (few[0] - 1)) * ch, cw, ch]; if (n === wide) return [0, 0, most, half]; const k = n - (n > wide ? 1 : 0), m = near.length - 2, w = Math.floor(most / Math.max(1, m)); return k ? [(k - 1) * w, half, w, H - half] : [most, 0, all - most, H]; };
  near.forEach((j, n) => {
    const [rx, cy, rw, rh] = room(n), cx = fog.w + 4 + rx, reach = 5 + j.wide * 1.2 + j.tall * (0.16 + (j.ring ? 3.2 : 1.5) * j.out) - (j.ring > 1 ? j.wide * 0.1 : 0), up = j.tall * 1.18 + 5, dn = 4 + reach * (j.ring > 1 ? 1 : 0.5), t = seen(F.L, j.x, j.y, up), b = seen(F.L, j.x, j.y, 0); const x0 = Math.min(t.x, b.x) - reach, x1 = Math.max(t.x, b.x) + reach + 4, y0 = t.y - 3 - (j.ring > 1 ? j.wide : 0), y1 = b.y + dn, px = (x1 - x0) * F.k, py = (y1 - y0) * F.k, s = Math.min(1, (rw - 4) / px, (rh - 4) / py), w = px * s, h = py * s;
    gl.viewport(cx + 2, H - (cy + 2) - h, w, h); gl.scissor(cx + 2, H - (cy + 2) - Math.ceil(h), Math.ceil(w), Math.ceil(h)); const sub = { ...F, w: px, h: py, x: F.x === undefined ? 0 : -x0 * F.k, top: y0 }; common(Q, P.jet, sub); bind(Q, P.jet, 'soft', 3, Q.soft); jetSet(gl, P.jet, j); gl.uniform1f(P.jet.at('uMany'), j.many); gl.uniform1f(P.jet.at('uFingers'), j.fingers || 6); gl.uniform1f(P.jet.at('uRing'), j.ring || 0); gl.bindVertexArray(Q.quad); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, j.many); out.jet.set(j, [cx + 2, cy + 2, w, h, x0 * F.k + F.x, (y0 - F.top) * F.k, px, py]);
  });
  gl.viewport(0, H - fog.h, fog.w, fog.h); gl.scissor(0, H - fog.h, fog.w, fog.h); const p = P.lay; gl.useProgram(p.p); bind(Q, p, 'pic', 3, fog.t); const K = new Float32Array(20); (F.clear || []).slice(0, 5).forEach(([x, y, r, a], i) => K.set([(x * F.k + F.x) / W, 1 - (y - F.top) * F.k / H, r * F.k / W, a], 4 * i)); gl.uniform4fv(p.at('uHer'), K); gl.uniform1f(p.at('uTall'), H / W); gl.bindVertexArray(Q.quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); out.mist = [0, 0, fog.w, fog.h, 0, 0, W, H]; gl.disable(gl.SCISSOR_TEST); gl.bindVertexArray(null); return out;
}
export const lay = (g, im, q, fine = 1) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(im, ...q.slice(0, 4), ...q.slice(4).map(v => v / fine)); g.restore(); };
const FINE = { most: 2.4e6, steps: [1, 0.82, 0.68, 0.55] }; let step = 0; const rate = pictures({ over: 1500 });
export const fineOf = (w, h, now) => { const r = now ? rate(now) : 0; if (!VIEW.any && r > 0 && (r < 26 || (r > 33 && r < 48)) && step < FINE.steps.length - 1) step++; return Math.min(1, Math.sqrt(FINE.most / (w * h))) * FINE.steps[step]; };
export const letGo = () => { if (!G) return; const { gl } = G; for (const q of G.strips.values()) gl.deleteTexture(q.t); G.strips.clear(); if (G.maps) gl.deleteTexture(G.maps); G.maps = null; };
