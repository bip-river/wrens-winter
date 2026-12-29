import { MADE_OF, program } from './slalombeaverswater.js';
import { AREA } from './slalombeaversfill.js';

const { HEAD, PUT, NOISE, SUN } = MADE_OF, { min, max } = Math;
const WATER = [`${HEAD} ${PUT} layout(location=0) in vec2 ij; uniform sampler2D A; uniform vec4 area; out vec2 s; void main(){ vec4 a = texelFetch(A, ivec2(ij), 0); s = area.xy + (ij + .5) * area.z; gl_Position = put(s.x, s.y - a.r); }`,
`${HEAD} ${NOISE} ${SUN} in vec2 s; uniform sampler2D A, B, pic; uniform vec4 area, at; uniform vec2 n; uniform float mud, rain, still_, rush, soft; out vec4 o;
const mat2 QA = mat2(.819, .574, -.574, .819), QB = mat2(.755, -.656, .656, .755), QC = mat2(.391, .921, -.921, .391);
float heave(vec2 q){ q += 1.6 * (vec2(ns(q * .11 + 3.), ns(q * .11 + 31.)) - .5); return .80 * gn(QA * q * vec2(.15, .22) + vec2(t * .16, -t * .22)) + .42 * gn(QB * q * vec2(.36, .47) - vec2(t * .31, t * .24)) + .20 * gn(QC * q * vec2(.80, .98) + vec2(-t * .7, t * .5)) + .08 * gn(QA * q * vec2(1.7, 2.1) + vec2(t * .9, t * .6)); }
float heap(vec2 q){ const mat2 R = mat2(.80, .60, -.60, .80); float a = 0., k = .48; for (int i = 0; i < 4; i++) { a += k * abs(2. * ns(q) - 1.); q = R * q * 2.07 + vec2(3.1, 7.7 + t * .35); k *= .56; } return a; }
float ring(vec2 q){ vec2 c = floor(q), f = fract(q) - .5; float k = h1(c), n = t * (1.1 + .9 * h1(c + 9.7)) + k, e = fract(n), j = floor(n), big = .10 + .34 * pow(h1(c + 1.9 + j), 2.); if (h1(c + 5.3 + j) > .46) return 0.; vec2 d = f - (1. - 2. * big) * (vec2(h1(c + 7.1 + j), h1(c + 3.3 + j)) - .5); return smoothstep(.055, .0, abs(length(d * vec2(1., 1.15)) - big * (.15 + .85 * e))) * (1. - e) * (.5 + big * 1.6); }
void main(){
  vec2 uv = (s - area.xy) / (area.z * n), px = 1. / n, m = (s - at.xy) / at.zw; vec4 a = texture(A, uv), b = texture(B, uv); if (b.z < .02) discard;
  vec4 M = m.x > 0. && m.x < 1. && m.y > 0. && m.y < 1. ? texture(pic, m) : vec4(0.);

  float r = smoothstep(.30, .62, M.r), g0 = mix(max(1.3 + 1.6 * f2(s * .30), a.a), mix(-7. * M.g - .2, a.a, .85), r), d = a.r - g0 + .10 * (ns(s * 1.7) - .5), al = smoothstep(.0, .20, d);

  float rag = b.z + (.62 * (ns(s * .34 + vec2(0., -t * .6)) - .5) + .34 * (ns(s * 1.05 + vec2(t * .8, 0.)) - .5) + .16 * (ns(s * 2.9) - .5)) * rush * smoothstep(.0, .2, b.z) * smoothstep(1., .6, b.z), low = s.y - area.y - 1., mouth = smoothstep(0., soft, low - 8. * f2(vec2(s.x * .13, 3.)) * (1. - .35 * ns(s * .7)) - (7. - soft) * (.8 + .5 * ns(s * 1.3))) * (soft > 3. ? mix(smoothstep(33., 28., abs(s.x - 55.) + 9. * (f2(s * .16 + 7.) - .3)), 1., smoothstep(8., 26., low)) : smoothstep(.8, -.8, abs(s.x - 78. + .76 * min(low, 16.)) - 1.6 - .30 * low - 1.6 * max(0., low - 18.) + 3. * (f2(s * .22 + 7.) - .5))); float inn = mix(smoothstep(.06, .42, b.z), smoothstep(.34, .42, rag), rush); float under = rush * smoothstep(.02, .30, rag) * (1. - inn) * mouth * .50; al *= inn * mouth; if (al + under < .01) discard; if (al < .01) { o = vec4(vec3(.05, .06, .09) * under, under); return; }

  vec2 e = vec2(1.2, 0.); vec2 G = vec2(texture(A, uv + e.xy * px).r - texture(A, uv - e.xy * px).r, texture(A, uv + e.yx * px).r - texture(A, uv - e.yx * px).r) / (2.4 * area.z);
  float h = heave(s), x = .4; vec2 g = vec2(heave(s + vec2(x, 0.)) - h, heave(s + vec2(0., x)) - h) / x * (.42 + .62 * mud); vec2 F = b.xy; float fast = length(F);
  if (rain > .01) { vec2 q = s * .62; float R = ring(q) + ring(q * 1.31 + 5.); g += rain * .5 * vec2(ring(q + vec2(.05, 0.)) - ring(q - vec2(.05, 0.)), ring(q + vec2(0., .05)) - ring(q - vec2(0., .05))) * 3.; }

  float T = 3.2, p1 = fract(t * T), p2 = fract(t * T + .5), w1 = 1. - abs(2. * p1 - 1.); vec2 S = vec2(s.x, s.y - .85 * a.r), s1 = S - F * (p1 - .5) / T + 17.3 * floor(t * T), s2 = S - F * (p2 - .5) / T + 23.9 * floor(t * T + .5); vec2 k = vec2(.23, .17);
  g += min(fast, 40.) * .010 * mix(vec2(ns(s2 * .9 + vec2(.4, 0.)) - ns(s2 * .9), ns(s2 * .9 + vec2(0., .4)) - ns(s2 * .9)), vec2(ns(s1 * .9 + vec2(.4, 0.)) - ns(s1 * .9), ns(s1 * .9 + vec2(0., .4)) - ns(s1 * .9)), w1) / .4;
  vec3 N = normalize(vec3(-(G * 1.25 + g), 1.));

  float D = max(d, .0); vec3 clear = mix(vec3(.225, .215, .165), vec3(.022, .082, .100), smoothstep(.1, 3.2, D)) * (.62 + .40 * lit(N)); float fres = clamp(.10 + 1.15 * pow(1. - max(dot(N, EYE), 0.), 2.3), 0., .7); vec3 c = mix(mix(clear, sky(N), fres), muddy(D, N) * mix(vec3(1.), vec3(.80, .75, .67), smoothstep(6., 34., low - 9. * f2(s * vec2(.12, .07)))), mud);

  vec2 w = vec2(gn(QA * s * vec2(.40, .62) + vec2(t * .5, -t * .7)) - .5, gn(QB * s * vec2(.31, .52) - vec2(t * .4, t * .6)) - .5) + G * 1.5; float dark = m.x > 0. && m.x < 1. ? texture(pic, clamp(m + w * vec2(.020, .012), 0., 1.)).a * r : 0.; vec3 up = mix(vec3(.23, .43, .66), vec3(.98, .84, .70), smoothstep(.30, 1.0, gn(QC * s * vec2(.018, .030) + 3.) + .62 * (.46 - m.y) + .30 * w.x - .8 * G.y + .10 * (h - .75)));
  c = mix(c, up, (.34 - .29 * dark) * (1. - .75 * mud)); c *= 1. - .34 * dark * (1. - mud); { vec2 z = (s - vec2(66., 2346.)) * mat2(.86, .51, -.51, .86) / vec2(15., 34.); float path = exp(-dot(z, z)), p1 = ns(QA * s * vec2(2.0, 4.3) + vec2(t * .9, -t * 1.3)), p2 = ns(QB * s * vec2(2.5, 5.3) - vec2(t * 1.1, t * .8)); c += vec3(1., .89, .70) * (smoothstep(.60, .92, p1 * p2 + .20 * path + .045) * 1.2 + .10 * path) * path * (1. - mud) * (1. - .8 * dark); } c += WARM * (gleam(N, 60.) * .30 + gleam(N, 260.) * .85 + gleam(N, 900.) * 1.2 * still_) * (1. - .7 * dark) * (1. - .65 * mud);

  float fo = a.b; if (fo > .012) { float even = inversesqrt(w1 * w1 + (1. - w1) * (1. - w1)), eps = .16; vec3 f1 = vec3(heap(s1 * k), heap((s1 + vec2(eps, 0.)) * k), heap((s1 + vec2(0., eps)) * k)) - .36, f3 = vec3(heap(s2 * k), heap((s2 + vec2(eps, 0.)) * k), heap((s2 + vec2(0., eps)) * k)) - .36, fq = (f1 * w1 + f3 * (1. - w1)) * even; float q0 = fq.x + .36; vec2 dq = (fq.yz - fq.x) / eps;
  float big = .5 + ((f2(s1 * vec2(.13, .08)) - .5) * w1 + (f2(s2 * vec2(.13, .08)) - .5) * (1. - w1)) * even, thick = fo * 1.05 + (big - .5) * .9 * smoothstep(.0, .5, fo) + (q0 - .36) * 1.35 * smoothstep(.0, .4, fo) + .55 * ((ns(s1 * vec2(1.15, .55)) - .5) * w1 + (ns(s2 * vec2(1.15, .55)) - .5) * (1. - w1)) * even * smoothstep(.1, .5, fo) + .30 * ((ns(s1 * vec2(3.1, 1.6)) - .5) * w1 + (ns(s2 * vec2(3.1, 1.6)) - .5) * (1. - w1)) * even - .06, white = smoothstep(.50, .90, thick), thin = smoothstep(.10, .55, thick) * smoothstep(.30, .10, abs(q0 - .20)) * .55; white = clamp(max(white, thin * (1. - white)), 0., 1.);
  vec3 W = normalize(vec3(-(G * .8 + dq * .75), 1.)); float br = clamp(.44 * lit(W) + .42 * (q0 - .1) + .62 * (big - .36) + .10 * (thick - .6), 0., 1.); vec3 fr = mix(vec3(.44, .45, .455), vec3(.71, .735, .755), smoothstep(.08, .36, br)); fr = mix(fr, vec3(.955, .948, .925), smoothstep(.36, .80, br)); fr = mix(fr, fr * vec3(1., .982, .950), mud); c = mix(c, fr, white); }

  float edge = smoothstep(.55, .08, d) * smoothstep(.12, .6, fo + .25 * mud); c = mix(c, vec3(.90, .90, .88), edge * .55 * smoothstep(.35, .6, ns(s * .9 + t))); al *= mix(.80, 1., smoothstep(.1, .9, d)); o = vec4(c * al, al + under * (1. - al));
}`];

const SPRAY = [`${HEAD} ${PUT} layout(location=0) in vec2 c; layout(location=1) in vec4 p0; layout(location=2) in vec4 v0; layout(location=3) in vec4 k0; uniform float now, shade; out vec2 uv; out float al, up, salt, kind;
void main(){ float e = now - p0.w, life = v0.w, k = e / life; uv = c * 2. - 1.; kind = k0.y; salt = k0.z; al = 0.; up = 0.; gl_Position = vec4(3., 3., 0., 1.); if (e < 0. || k > 1.) return;
  float dr = kind > 1.5 ? 2.2 : kind > .5 ? .25 : .45, g = kind > 1.5 ? 4. : 42., q = (1. - exp(-dr * e)) / dr, z = p0.z + v0.z * q - g * (kind > 1.5 ? .5 * e * e : (e - q) / dr); if (z < k0.w && e > .05) return; vec2 p = p0.xy + v0.xy * q + (kind > 1.5 ? vec2(1.6, .5) * e : vec2(0.));
  float vz = v0.z * exp(-dr * e) - g * q; vec2 way = vec2(v0.x, v0.y - vz) * vec2(exp(-dr * e), 1.); float r = k0.x * (kind > 1.5 ? 1. + 1.6 * k : kind > .5 ? 1. : 1. + 1.5 * k), near = 1. / (1. - clamp(z, 0., 34.) / 90.); up = clamp(z / 26., 0., 1.);
  al = (kind > 1.5 ? smoothstep(0., .18, k) * pow(1. - k, 1.5) * .34 : kind > .5 ? 1. - k * k * k : (1. - smoothstep(.45, 1., k)) * smoothstep(0., .04, e)); vec2 x = vec2(1., 0.), y = vec2(0., 1.); if (kind > .5 && kind < 1.5) { float l = length(way); y = way / max(l, 1.); x = vec2(y.y, -y.x); y *= 1. + min(l * .07, 3.6); } else { float a = salt * 6.28 + e * (salt - .5) * 2.; x = vec2(cos(a), sin(a)); y = vec2(-x.y, x.x); }
  vec2 at = shade > .5 ? p + vec2(1.15, .8) * max(z - k0.w, 0.) + vec2(0., -k0.w) : p - vec2(0., z); if (shade > .5) { al *= kind > .5 || salt < .7 ? 0. : .5 * (1. - .7 * up); r *= 1.3; }
  at += (x * uv.x + y * uv.y) * r * near; gl_Position = put(at.x, at.y); }`,
`${HEAD} ${NOISE} in vec2 uv; in float al, up, salt, kind; uniform float shade; out vec4 o;
void main(){ float r = length(uv); if (r > 1. || al < .01) discard; vec2 q = uv * 1.7 + salt * 91.7; float a;
  if (kind > 1.5) { a = al * smoothstep(1., .1, r) * smoothstep(.25, .75, f2(q * .8) + .25 * (1. - r)); vec3 c = mix(vec3(.86, .90, .96), vec3(1., .97, .92), up); o = vec4(c * a, a); return; }
  if (kind > .5) { a = al * smoothstep(1., .35, r); vec3 c = mix(vec3(.80, .86, .93), vec3(1., .99, .96), smoothstep(.3, -.6, uv.x + uv.y)); o = vec4(c * a, a) * .95; return; }
  float n = f2(q * 1.25) + .45 * (ns(q * 3.6) - .5), e = .13, n2 = f2((q + vec2(-e, -e)) * 1.25) + .45 * (ns((q + vec2(-e, -e)) * 3.6) - .5), body = smoothstep(.0, .24, n - .20 - .62 * r * r); a = al * body; if (shade > .5) { a *= .16; o = vec4(vec3(.16, .23, .38) * a, a); return; }
  float l = clamp(.55 + (n - n2) * 3.4 - .34 * (uv.x + uv.y) + .30 * up, 0., 1.); vec3 c = mix(vec3(.55, .63, .74), vec3(.84, .89, .94), smoothstep(.1, .45, l)); c = mix(c, vec3(1., .985, .95), smoothstep(.42, .80, l)); o = vec4(c * a, a) * .80; }`];

const FALLS = [`${HEAD} ${PUT} layout(location=0) in vec4 a; out vec2 uv; out float x; void main(){ uv = a.zw; x = a.x; gl_Position = put(a.x, a.y); }`,
`${HEAD} ${NOISE} in vec2 uv; in float x; uniform float much[33], got[33]; uniform float tall; out vec4 o;
void main(){ float u = clamp(uv.x, 0., .999) * 32.; int i = int(u); float m = mix(much[i], much[i + 1], fract(u)), v = uv.y * tall; if (m < .01) discard; m *= smoothstep(0., 5., mix(got[i], got[i + 1], fract(u)) - v + 5. * ns(vec2(x * .8, 3.)));

  float px = x + 2.2 * (ns(vec2(x * .22, v * .13 + 4.)) - .5) + .7 * (ns(vec2(x * .7, v * .34)) - .5), e = t - sqrt(max(v, 0.) / 30.), a = f2(vec2(px * .55, e * 4.2)), b = ns(vec2(px * 2.1, e * 7. + 3.)), c = ns(vec2(px * 5.6, e * 12.)), w = f2(vec2(px * .30 + 9., 2.)), h = f2(vec2(x * .42, v * .30)), s = .46 * a + .30 * b + .16 * c + .55 * (w - .5) - .42 * smoothstep(.50, .74, h) * (1. - .6 * m);
  float k = smoothstep(.66 - .60 * m, .98 - .58 * m, s + .12 * m), foot = smoothstep(.72, 1., uv.y), top = smoothstep(.09, 0., uv.y); k = max(k, foot * smoothstep(.42, .8, f2(vec2(x * .7, t * 3. - v * .2)) + .45 * m) * min(1., 1.6 * m)); k = max(k, top * smoothstep(.35, .7, s + .4 * m) * min(1., 3. * m) * .85);
  float l = clamp(.46 + .8 * (b - .45) + .5 * (a - .5) + .9 * (c - .5) + .35 * top + .30 * foot, 0., 1.); vec3 col = mix(vec3(.50, .59, .68), vec3(.97, .97, .955), l); float al = k * (.42 + .50 * m) * smoothstep(1., .80, uv.y + .16 * (ns(vec2(x * .9, t * 2.)) - .5)); o = vec4(col * al, al); }`];

const RUNOFF = [`${HEAD} ${PUT} layout(location=0) in vec4 a; out vec2 p; void main(){ p = a.xz; gl_Position = put(a.x, a.y); }`,
`${HEAD} ${NOISE} ${SUN} in vec2 p; uniform float soaked[33]; out vec4 o;
void main(){ float u = clamp((p.x + 2.) / 99., 0., .999) * 32., v = p.y; int i = int(u); float m = mix(soaked[i], soaked[i + 1], fract(u)); vec2 q = vec2(p.x + 4. * (ns(p * .13) - .5) + 1.1 * (ns(p * .6) - .5) - .20 * v, v); float way = f2(vec2(q.x * .15, q.y * .030)), n = f2(q * vec2(.42, .26)), fine = ns(q * vec2(1.7, 1.1)), far = 32. * m * (.02 + 1.6 * smoothstep(.40, .72, way)), d = far - v + 7. * (n - .5) + 1.6 * (fine - .5), k = smoothstep(0., 1.1, d) * smoothstep(-3., 0., v + 5. * (n - .5)) * smoothstep(.0, .12, m); if (k < .01) discard;

  float bed = smoothstep(.0, .07, way + .16 * (n - .5) + .10 * (fine - .5) - .50 + .16 * m) * smoothstep(1., 4., d), run = ns(vec2(q.x * 1.3, q.y * .34 - t * 4.6)), rip = ns(vec2(q.x * 3.1, q.y * .9 - t * 8.)); vec3 N = normalize(vec3(.9 * (run - .5), .7 * (rip - .5), 1.)), slush = mix(vec3(.56, .63, .75), vec3(.74, .78, .85), .6 * fine + .5 * (n - .3)), c = mix(slush, vec3(.15, .17, .175) + .07 * run + .09 * lit(N) + .13 * smoothstep(.45, .85, f2(vec2(q.x * .5, q.y * .10 - t * 1.6))) + WARM * (gleam(N, 40.) * .30 + gleam(N, 220.) * .8), bed);
  c = mix(c, vec3(.97, .96, .95), smoothstep(.70, .90, run * .6 + rip * .5) * bed * .30); float a = k * mix(.78, .96, bed); o = vec4(c * a, a); }`];

const AIR = { drag: 2.2, falls: 92 };
export const upFor = H => { let u = 60; const { drag: k, falls: g } = AIR; for (let i = 0; i < 24; i++) { const f = u / k - g / k / k * Math.log(1 + u * k / g) - H; u = max(4, u - f / (1 / k - (g / k / k) * (k / g) / (1 + u * k / g))); } return u; };
const WALL = [`${HEAD} ${PUT} layout(location=0) in vec4 a; out vec2 p; void main(){ p = a.xz; gl_Position = put(a.x, a.y - a.z); }`,
`${HEAD} ${NOISE} in vec2 p; uniform float since[33], hard[33]; uniform float mist, shade; out vec4 o;
const float K = ${AIR.drag.toFixed(2)}, FALL = ${AIR.falls.toFixed(1)};
float at1(float x, int w){ float u = clamp((x + 2.) / 99., 0., .999) * 32.; int i = int(u); return w == 0 ? mix(since[i], since[i + 1], fract(u)) : mix(hard[i], hard[i + 1], fract(u)); }
float broad(float x, float n){ return .46 * smoothstep(.10, .70, ns(vec2(.085 * x + n * 3.7, n))) + .34 * smoothstep(.12, .72, ns(vec2(.21 * x + n * 5.1, 4.))); }
float plume(float x, float n){ return .46 * smoothstep(.10, .70, ns(vec2(.085 * x + n * 3.7, n))) + .34 * smoothstep(.12, .72, ns(vec2(.21 * x + n * 5.1, 4.))) + .14 * ns(vec2(.55 * x, n + 8.)) + .06 * ns(vec2(1.3 * x, n)); }
void main(){
  if (shade > .5) {
    float d = -p.y, z = max(0., (d - 20.) / .8), x = p.x - 1.15 * (z + 13. * smoothstep(0., 18., d)), k = 0.; if (d < 0.) discard; for (int i = 1; i < 3; i++) { float n = float(i), e = at1(x, 0) - .06 * n; if (e < .03) continue; float s = (1. - exp(-K * e)) / K, top = at1(x, 1) * (i == 1 ? 1. : .9) * (.62 + .42 * plume(x, n)) * s - FALL * (e - s) / K; k += .5 * smoothstep(-2., 16., top - z) * smoothstep(3., 1.2, e); }
    k *= smoothstep(0., 9., d) * .58; o = vec4(vec3(.17, .25, .42) * k, k); return; }
  vec3 C = vec3(0.); float A = 0.;
  for (int i = 0; i < 5; i++) {
    float n = float(i), late = i == 0 ? .20 : i == 1 ? .02 : i == 2 ? .10 : i == 3 ? .34 : .17, way = i == 0 ? -8. : i == 1 ? -4. : i == 2 ? 4. : i == 3 ? -6. : 14., much = i == 0 ? .78 : i == 1 ? 1. : i == 2 ? .92 : i == 3 ? .56 : .70;
    float e = at1(p.x, 0) - late; if (e < .012) continue; float s = (1. - exp(-K * e)) / K, G = FALL * (e - s) / K, z = p.y + way * e, V0 = at1(p.x, 1); if (V0 < 4. || z < (way > 0. ? -24. : -3.)) continue;
    float x = p.x - s * (9. * sin(p.x * .05 + n * 2.3) + 5. * (ns(vec2(p.x * .10 + n * 7., 1.)) - .5)); V0 = at1(x, 1); float u = (z + G) / s, u1 = (z + G) / max(s, .20); if (u < 0.) continue;

    float fing = plume(x, n), lean = broad(x, n) - broad(x - 2.4, n), V = V0 * much * (.46 + .60 * (1. - (1. - fing) * (1. - fing))), r = u / V; if (r > 1.25) continue;
    vec2 q = vec2(x * .25 + n * 13.7, u1 * .044 + n * 5.3), d = vec2(-.16, .07); q += .34 * (vec2(ns(q * 1.7 + 5.), ns(q * 1.7 + 11.)) - .5); vec2 q1 = q * vec2(3.1, 2.7) + 3., q2 = q * vec2(8.3, 6.1) + 9., q3 = q * vec2(19., 13.) + 1.; float a = f2(q), b = ns(q1), c = ns(q2), g = ns(q3), m = .36 * a + .27 * b + .22 * c + .15 * g, sun = .55 * (a - f2(q + d)) / .17 + .45 * (b - ns(q1 + d * 2.)) / .34 + .40 * (c - ns(q2 + d * 3.)) / .5 + .5 * (g - .5);
    float torn = mix(.02, .60, smoothstep(.20, 2.1, e)) + .34 * r * r * r + (way > 0. ? .06 : 0.), k = smoothstep(torn - .04, torn + .26, m + .10) * smoothstep(1.16, .80, r + .62 * (b - .5) + .46 * (c - .5) + .26 * (a - .5)); k = smoothstep(0., .8, k * 1.7 - .8 * ns(q3 * 2.1 + 5.) * (1. - k)); { float fall = u * s, w2 = smoothstep(.85, 1.8, e), h = .62 * ns(vec2(x * .95 + n * 9., fall * .30)) + .38 * ns(vec2(x * 2.3 + 4., fall * .62 + n)); k *= smoothstep(mix(-.40, .40, w2), mix(-.05, .64, w2), h); }
    k *= (1. - smoothstep(way > 0. ? 1.3 : 1.7, way > 0. ? 2.1 : 2.8, e)) * smoothstep(way > 0. ? -24. : -3., way > 0. ? -8. : 1. + 16. * smoothstep(.5, 1.3, e) * b, z) * smoothstep(-26., -15., p.y) * smoothstep(0., 24., u - 40. * ns(vec2(x * .5, n)) * ns(vec2(x * 1.7, n)) * step(0., way));
    float l = clamp(.55 + .42 * sun + .30 * (m - .5) + .24 * (r - .5) + .10 * (n - 2.) + 1.5 * lean * (.4 + 1.2 * a), 0., 1.); vec3 w = mix(vec3(.58, .64, .72), vec3(.86, .885, .91), smoothstep(.0, .45, l)); w = mix(w, vec3(1., .985, .95), smoothstep(.38, .85, l));
    float al = k * .94; C += (1. - A) * al * w; A += (1. - A) * al;
  }

  if (mist > .001) { float f = f2(vec2(p.x * .040 - mist * .5, p.y * .05 - mist * .35)) * .62 + f2(vec2(p.x * .10 - mist * .8, p.y * .12 - mist * .6)) * .38, k = smoothstep(.34, .74, f) * smoothstep(-10., 8., p.y) * smoothstep(64., 18., p.y) * smoothstep(-6., 14., p.x) * smoothstep(106., 86., p.x) * smoothstep(.1, .8, mist) * smoothstep(3.9, 1.2, mist) * .50; C += (1. - A) * k * vec3(.95, .95, .955); A += (1. - A) * k; }
  if (A < .004) discard; o = vec4(C, A); }`];

const MOST = 2600, EACH = 12;
export function openSplash(it) {
  if (it.splash) return it.splash; const gl = it.gl, water = program(gl, WATER, ['A', 'B', 'pic', 'area', 'at', 'n', 'mud', 'rain', 'still_', 'rush', 'soft']), spray = program(gl, SPRAY, ['now', 'shade']), falls = program(gl, FALLS, ['much', 'got', 'tall']), wall = program(gl, WALL, ['since', 'hard', 'mist', 'shade']), runoff = program(gl, RUNOFF, ['soaked']);
  const nx = Math.round(AREA.w / AREA.d), ny = Math.round(AREA.h / AREA.d), net = gl.createVertexArray(), nb = gl.createBuffer(), ni = gl.createBuffer(), P = new Float32Array(2 * nx * ny), I = new Uint16Array(6 * (nx - 1) * (ny - 1));
  for (let k = 0; k < nx * ny; k++) { P[2 * k] = k % nx; P[2 * k + 1] = Math.floor(k / nx); } { let o = 0; for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const k = j * nx + i; I.set([k, k + 1, k + nx, k + 1, k + nx + 1, k + nx], o); o += 6; } }
  gl.bindVertexArray(net); gl.bindBuffer(gl.ARRAY_BUFFER, nb); gl.bufferData(gl.ARRAY_BUFFER, P, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ni); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
  const sheet = () => { const T = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, T); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return T; }, A = sheet(), B = sheet();
  const drops = gl.createVertexArray(), quad = gl.createBuffer(), D = gl.createBuffer(), data = new Float32Array(MOST * EACH).fill(-99); gl.bindVertexArray(drops); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, D); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, EACH * 4, i * 16); gl.vertexAttribDivisor(i + 1, 1); }
  const strip = gl.createVertexArray(), sb = gl.createBuffer(); gl.bindVertexArray(strip); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
  let at = 0, from = MOST, to = 0, last = -99, wrapped = false;
  const put = (T, unit, d) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, T); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, nx, ny, 0, gl.RGBA, gl.FLOAT, d); };
  return it.splash = {
    water(Q, im, where, o) {
      it.use(water); put(A, 1, Q.shows); put(B, 2, Q.goes); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, it.tex(im)); gl.uniform1i(water.pic, 0); gl.uniform1i(water.A, 1); gl.uniform1i(water.B, 2); gl.uniform4f(water.area, AREA.x, AREA.q, AREA.d, 0); gl.uniform4f(water.at, ...where); gl.uniform2f(water.n, nx, ny);
      gl.uniform1f(water.mud, o.mud); gl.uniform1f(water.rain, o.rain); gl.uniform1f(water.still_, 1 - o.mud); gl.uniform1f(water.rush, o.rush); gl.uniform1f(water.soft, o.soft); gl.bindVertexArray(net); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_SHORT, 0); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0);
    },
    fling(when, x, y, z, vx, vy, vz, life, r, kind, low = 0) { data.set([x, y, z, when, vx, vy, vz, life, r, kind, Math.random(), low], at * EACH); from = min(from, at); to = max(to, at + 1); last = max(last, when + life); if (++at === MOST) { at = 0; wrapped = true; } },
    spray(now) {
      if (now > last) return; if (to > from) { gl.bindBuffer(gl.ARRAY_BUFFER, D); gl.bufferSubData(gl.ARRAY_BUFFER, from * EACH * 4, data, from * EACH, (to - from) * EACH); from = MOST; to = 0; }
      it.use(spray); gl.uniform1f(spray.now, now); gl.bindVertexArray(drops); const n = wrapped ? MOST : at; for (const q of [1, 0]) { gl.uniform1f(spray.shade, q); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); } gl.bindVertexArray(null);
    },
    falls(L, much, got, tall) { const d = new Float32Array(L.length * 8); L.forEach(([x, a, b], i) => d.set([x, a, i / (L.length - 1), 0, x, b, i / (L.length - 1), 1], i * 8)); it.use(falls); gl.uniform1fv(falls.much, much); gl.uniform1fv(falls.got, got); gl.uniform1f(falls.tall, tall); gl.bindVertexArray(strip); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, L.length * 2); gl.bindVertexArray(null); },
    wet(L, soaked) { const d = new Float32Array(L.length * 8); L.forEach(([x, y], i) => d.set([x, y - 4, -4, 0, x, y + 44, 44, 0], i * 8)); it.use(runoff); gl.uniform1fv(runoff.soaked, soaked); gl.bindVertexArray(strip); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, L.length * 2); gl.bindVertexArray(null); },
    wall(L, since, hard, mist) {
      it.use(wall); gl.uniform1fv(wall.since, since); gl.uniform1fv(wall.hard, hard); gl.uniform1f(wall.mist, mist); gl.bindVertexArray(strip); gl.bindBuffer(gl.ARRAY_BUFFER, sb);
      for (const [q, up, low] of [[1, 0, -48], [0, 82, -26]]) { const d = new Float32Array(L.length * 8); L.forEach(([x, y], i) => d.set([x, y, up, 0, x, y, low, 0], i * 8)); gl.uniform1f(wall.shade, q); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, L.length * 2); } gl.bindVertexArray(null);
    },
    clear() { data.fill(-99); from = 0; to = MOST; at = 0; last = -99; wrapped = false; },
  };
}
