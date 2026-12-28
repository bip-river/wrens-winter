const DEF = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
`;
export const VS = DEF + `
in vec3 aP, aN, aT, aR; in vec2 aU; in vec4 aA;
uniform mat4 uHead, uBody, uLoc, uVP, uLP; uniform vec3 uSway; uniform vec4 uWind; uniform int uMat; uniform float uFree;
out vec3 vP, vN, vT, vR, vH; out vec2 vU; out vec4 vA, vS;
void main() {
  vec4 p = uLoc * vec4(aP, 1.); vec3 n = mat3(uLoc) * aN; float w = uMat == 0 ? aU.x : aA.y;
  if (uMat == 8 && aA.z > 0. && w < 1.) { float k = aA.z * aA.z; p.xyz += uSway * k; }

  if (uMat == 8 && w >= 1. && aA.z >= .5) { float k = aU.y * aU.y, f = uWind.x / (1. + (aP.x * uWind.x < 0. ? 2.6 : 1.1) * abs(uWind.x)) * (.56 + .18 * sin(uWind.y * 5. + aA.z * 40.)); p.xyz += k * vec3(f, abs(f) * .50 + .05 * uWind.x * sin(uWind.y * 7. + aA.z * 63.), abs(f) * .34); }
  if (uMat == 18 && uFree < .5) p.xyz -= aN * aA.z * .25 * (1. - uWind.z);
  if (uMat == 8 && w < 1.) p.xyz += aA.z * aA.z * uWind.x * vec3(.14 * sin(uWind.y * 4.2 - aA.z * 5.), .05 * cos(uWind.y * 4.2 - aA.z * 5.), 0.);
  vec3 a = (uHead * p).xyz, b = (uBody * p).xyz; vP = mix(b, a, w); vN = normalize(mix(mat3(uBody) * n, mat3(uHead) * n, w)); vT = mat3(uHead) * aT; vH = p.xyz; if (uFree > .5) { vP = p.xyz; vN = normalize(n); vT = mat3(uLoc) * aT; }
  vR = aR; vU = aU; vA = aA; vS = uLP * vec4(vP + vN * .018, 1.); gl_Position = uVP * vec4(vP, 1.);
}`;
export const SVS = DEF + `
in vec3 aP, aN, aT, aR; in vec2 aU; in vec4 aA; uniform mat4 uHead, uBody, uLoc, uVP; uniform vec3 uSway; uniform vec4 uWind; uniform int uMat; uniform float uFree;
void main() { vec4 p = uLoc * vec4(aP, 1.); float w = uMat == 0 ? aU.x : aA.y; if (uMat == 8 && aA.z > 0. && w < 1.) p.xyz += uSway * aA.z * aA.z;
  if (uMat == 8 && w >= 1. && aA.z >= .5) { float k = aU.y * aU.y, f = uWind.x / (1. + (aP.x * uWind.x < 0. ? 2.6 : 1.1) * abs(uWind.x)) * (.56 + .18 * sin(uWind.y * 5. + aA.z * 40.)); p.xyz += k * vec3(f, abs(f) * .50 + .05 * uWind.x * sin(uWind.y * 7. + aA.z * 63.), abs(f) * .34); }
  if (uMat == 18 && uFree < .5) p.xyz -= aN * aA.z * .25 * (1. - uWind.z);
  if (uMat == 8 && w < 1.) p.xyz += aA.z * aA.z * uWind.x * vec3(.14 * sin(uWind.y * 4.2 - aA.z * 5.), .05 * cos(uWind.y * 4.2 - aA.z * 5.), 0.);
  gl_Position = uVP * vec4(uFree > .5 ? p.xyz : mix((uBody * p).xyz, (uHead * p).xyz, w), 1.); }`;
export const SFS = DEF + `void main() {}`;
export const FS = DEF + `
in vec3 vP, vN, vT, vR, vH; in vec2 vU; in vec4 vA, vS; layout(location = 0) out vec4 o; layout(location = 1) out vec4 o2;
uniform int uMat; uniform vec3 uEye, uSun, uSunC, uSkyC, uGndC, uHorC, uRim, uRimC; uniform vec4 uLook, uMouth; uniform vec3 uHelm[2]; uniform vec4 uWind; uniform float uFree; uniform vec2 uEdge[18];
uniform sampler2DShadow uSh; uniform sampler2D uBr, uPa, uSc;
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
float h1(float x) { return fract(sin(x * 127.1) * 43758.5453); }
float n1(float x) { float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(h1(i), h1(i + 1.), f); }
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + 1.), f.x), f.y); }
const vec2 PD[12] = vec2[12](vec2(-.326,-.406), vec2(-.840,-.074), vec2(-.696,.457), vec2(-.203,.621), vec2(.962,-.195), vec2(.473,-.480), vec2(.519,.767), vec2(.185,-.893), vec2(.507,.064), vec2(.896,.412), vec2(-.322,-.933), vec2(-.792,-.598));
float shadow(float soft) {
  vec3 s = vS.xyz * .5 + .5; if (s.x < 0. || s.x > 1. || s.y < 0. || s.y > 1.) return 1.;
  float a = h2(gl_FragCoord.xy) * 6.283, c = cos(a), n = sin(a), r = 0.; mat2 R = mat2(c, n, -n, c);
  for (int i = 0; i < 12; i++) r += texture(uSh, vec3(s.xy + R * PD[i] * soft / 1024., s.z - .0012)); return r / 12.;
}

vec4 brush(vec3 p, vec3 n, float k) { vec3 w = pow(abs(n), vec3(4.)); w /= w.x + w.y + w.z; return texture(uBr, p.zy * k + .13) * w.x + texture(uBr, p.xz * k + .57) * w.y + texture(uBr, p.xy * k) * w.z; }
vec3 bump(vec3 n, float hgt, float k) { vec3 dx = dFdx(vP), dy = dFdy(vP); float hx = dFdx(hgt), hy = dFdy(hgt); vec3 r1 = cross(dy, n), r2 = cross(n, dx); float d = dot(dx, r1); vec3 g = sign(d) * (hx * r1 + hy * r2); return normalize(abs(d) * n - g * k); }
vec3 env(vec3 r, float lod) { vec2 u = vec2(.5 + r.x * .42, .60 - r.y * .55); return lin(textureLod(uSc, clamp(u, .02, .94), lod).rgb); }
float ggx(vec3 n, vec3 h, float a) { float d = max(dot(n, h), 0.), q = a * a; float k = d * d * (q - 1.) + 1.; return q / (3.1416 * k * k); }
vec3 amb(vec3 n, float ao) { float u = n.y * .5 + .5; vec3 c = mix(uGndC, uSkyC, smoothstep(.05, .85, u)); c += uHorC * pow(1. - abs(n.y), 3.) * .5; return c * ao; }
void main() {
  float keep = 0., snowed = 0., inner = 0.;
  vec3 N = normalize(vN), V = normalize(uEye - vP), L = uSun, P = vR; if (uMat == 5) { N = -N; N = normalize(N + V * max(0., .12 - dot(N, V))); } else if (uMat != 14 && uMat != 15 && dot(N, V) < 0. && uMat != 0) N = -N;
  float ao = vA.x; vec3 alb = vec3(.5), col; float rough = .6, spec = .04, sss = 0., sheen = 0., sh = shadow(uMat == 0 ? 6.4 : 3.2), rim = 1.;
  vec4 b = brush(uMat == 13 ? P : P, normalize(vN), uMat == 0 ? .42 : .55); vec3 bd = (b.rgb - .5) * uLook.x;
  if (uMat == 0) {

    vec2 q = vec2((P.x + .9) / 1.8, (7.4 - P.y) / 1.8); vec4 pt = texture(uPa, q); float front = smoothstep(.55, .95, P.z);
    vec3 base = lin(vec3(.865, .665, .535)), rosy = lin(vec3(.86, .43, .35)), lip = lin(vec3(.735, .405, .355));
    alb = base * (1. + .10 * bd.x); alb = mix(alb, alb * vec3(1.03, .95, .92), .5 + bd.y);
    inner = smoothstep(.35, .8, vA.w); float bl = pt.b * front * uLook.y; alb = mix(alb, rosy, clamp(bl * .46, 0., .8));
    alb = mix(alb, lin(vec3(.66, .36, .23)), pt.r * front * .66 * uLook.z); keep = max(keep, smoothstep(.12, .5, pt.r * front) * .9); keep = max(keep, vA.z * .8);
    alb = mix(alb, lin(vec3(.52, .33, .22)), clamp(pt.g * front * .50, 0., .5));
    alb = mix(alb, lin(vec3(.80, .50, .42)), .35 * smoothstep(.16, .05, abs(P.y - 6.86)) * smoothstep(.55, .3, abs(abs(P.x) - .28) * 2.) * front);
    float lp = vA.y; lp = smoothstep(.30, .80, lp + bd.z * .12); alb = mix(alb, lip * (1. + .2 * bd.x), lp * .78);
    alb = mix(alb, lin(vec3(.30, .13, .10)), vA.z * .55);
    float in_ = smoothstep(.35, .8, vA.w); alb = mix(alb, lin(vec3(.42, .10, .10)), in_); ao = mix(ao, mix(.13, .36, uMouth.x) * smoothstep(.55, 1.35, P.z), in_); sh *= 1. - in_ * .85;
    sss = (1. - in_) * (1. - .3 * lp); rough = mix(.46, .27, lp); spec = mix(.028, .05, lp) + .012 * pt.b * front; N = bump(N, b.r, .010 * uLook.x);
    
  } else if (uMat == 1) {

    alb = lin(uHelm[0]) * (1. + .16 * bd.x); alb = mix(alb, lin(uHelm[1]), .35 * (.5 + bd.y)); rough = .34; spec = .045;
    float ph = (vU.x * 2. - 1.) * 3.14159, a = abs(ph), k = vU.y, vent = 1.;
    float sx = abs(P.x), over = smoothstep(6.96, 7.02, P.y); alb = mix(alb, lin(vec3(.945, .895, .79)) * (1. + .10 * bd.x), smoothstep(.140, .128, sx) * over); alb = mix(alb, lin(vec3(.735, .235, .18)) * (1. + .12 * bd.x), smoothstep(.158, .168, sx) * smoothstep(.206, .196, sx) * over);

    vec2 g = vec2(P.x, P.z - .46); for (int i = 0; i < 3; i++) { float x0 = .30 + .18 * float(i), z0 = -.02 - .10 * float(i), l = .30 - .035 * float(i); vec2 d = vec2(abs(g.x) - x0 - .10 * (g.y - z0) * (g.y - z0), g.y - z0); d.y = max(abs(d.y) - l, 0.); vent = min(vent, length(d * vec2(1., 1.)) - .052); }
    if (P.y < 7.25) vent = 1.; float cut = smoothstep(.006, -.010, vent), lip = smoothstep(.034, .004, vent) * (1. - cut); alb = mix(alb, lin(vec3(.07, .08, .06)), cut); ao *= 1. - cut * .75; sh *= 1. - cut * .9; N = bump(N, vent < .04 ? smoothstep(-.02, .04, vent) : 1., .05 * step(vent, .05));
    float band = smoothstep(.012, .0, abs(k - .80 - .02 * cos(ph))) * smoothstep(1.0, 1.25, a); alb = mix(alb, lin(vec3(.93, .88, .76)), band * .85);

    vec2 e = vec2((a - 1.12) * -1., P.y - 6.93) * vec2(.95, 1.) / .16; float w = length((e - vec2(0., -.05)) * vec2(.95, 1.15)) - .52; w = min(w, length(e - vec2(.42, .32)) - .30); vec2 t = e - vec2(-.62, .38); t = mat2(.62, .78, -.78, .62) * t; w = min(w, max(abs(t.x) - .40, abs(t.y) - .10)); float bk = max(abs(e.y - .34 + .3 * (e.x - .78)) - .06 * (1. - (e.x - .66) * 2.6), abs(e.x - .80) - .16);
    float wr = smoothstep(.05, -.05, w); alb = mix(alb, lin(vec3(.95, .90, .79)), wr * .95); alb = mix(alb, lin(vec3(.93, .68, .30)), smoothstep(.04, -.04, bk)); alb = mix(alb, lin(vec3(.25, .20, .15)), smoothstep(.07, .03, length(e - vec2(.50, .36)))); alb = mix(alb, lin(vec3(.70, .55, .38)), .7 * smoothstep(.05, -.05, length((e - vec2(-.10, .0)) * vec2(.8, 1.3)) - .28));
    N = bump(N, b.r, .010 * uLook.x);
  } else if (uMat == 2) { alb = lin(vec3(.20, .19, .13)) * (1. + .3 * bd.x); rough = .55; }
  else if (uMat == 3) { float f = n2(vU * vec2(34., 34.)) * .6 + n2(vU * 80.) * .4; alb = lin(vec3(.335, .325, .30)) * (.80 + .35 * f); rough = .95; spec = .01; sheen = .35; N = bump(N, f, .012); }
  else if (uMat == 4) { alb = lin(vec3(.135, .165, .270)) * (1. + .25 * bd.x); rough = .30; spec = .05; ao = .35 + .65 * ao; N = bump(N, b.r, .006 * uLook.x); }
  else if (uMat == 6) {
    float y = vU.y, x = vU.x * 9.; float weave = .5 + .5 * sin(vU.x * 520.) * sin(y * 60.); alb = lin(vec3(.150, .180, .290)) * (.85 + .3 * weave); float z = abs(fract(x) - .5) * 2.; float pk = smoothstep(.10, .02, abs(y - (.36 + .30 * z)) - .02); alb = mix(alb, lin(vec3(.93, .80, .58)), pk * .9); float ed = smoothstep(.10, .06, min(y, 1. - y)); alb = mix(alb, lin(vec3(.80, .47, .33)), ed * .8); rough = .8; sheen = .2; }
  else if (uMat == 7) { float w = .5 + .5 * sin(vU.y * 60.); alb = lin(vec3(.30, .285, .30)) * (.85 + .3 * w); rough = .6; ao = .45 + .55 * ao; sheen = .3; }
  else if (uMat == 9) {
    alb = lin(vec3(.395, .250, .375)) * (1. + .16 * bd.x); alb = mix(alb, lin(vec3(.345, .225, .395)), .4 * (.5 + bd.y)); alb *= mix(1.12, .62, vA.z); float qv = vU.y * 2.; float fold = n2(vec2(vU.x * 46., qv * 3.)) * .6 + n2(vec2(vU.x * 110., qv * 5.)) * .4; float seam = abs(fract(qv + .5) - .5) * 2.; N = bump(N, fold * (1. - .6 * seam) + b.r * .3, .035); rough = .42; spec = .04; sheen = .25; }
  else if (uMat == 10) { float f = n2(vec2(vU.x * 90., vU.y * 70.)) * .6 + n2(vec2(vU.x * 200., vU.y * 150.)) * .4; alb = lin(vec3(.90, .84, .74)) * (.84 + .28 * f); rough = 1.; spec = 0.; sheen = .4; N = bump(N, f, .02); }
  else if (uMat == 11) { alb = lin(vec3(.95, .915, .86)); rough = .22; spec = .05; sss = .5; float d = smoothstep(1.05, 1.32, P.z); ao = mix(.16, .92, d) * mix(.45, 1., smoothstep(.0, .35, uMouth.x + .15)) * mix(.22, 1., uMouth.z); sh *= (.35 + .4 * d) * mix(.2, 1., uMouth.z); float g = vU.y; alb = mix(alb, lin(vec3(.78, .42, .40)), smoothstep(.16, .05, g)); }
  else if (uMat == 12) { alb = lin(vec3(.83, .42, .40)) * (1. - .12 * smoothstep(.03, .0, abs(vH.x))); alb = mix(lin(vec3(.62, .22, .19)), alb, smoothstep(1.05, 1.3, vH.z)); inner = .9 * smoothstep(1.32, 1.12, vH.z); rough = .24; spec = .05; sss = .7; ao = mix(.18, .9, smoothstep(1.12, 1.42, vH.z)) * mix(1., .30, smoothstep(.09, .16, abs(vH.x))); sh *= mix(.3, 1., smoothstep(1.3, 1.5, vH.z)) * (1. - smoothstep(.08, .14, abs(vH.x))); }
  else if (uMat == 16) {
    float f = n2(P.xy * 46.) * .6 + n2(P.xy * 110.) * .4; alb = lin(vec3(.285, .295, .345)) * (.82 + .35 * f) * (1. + .2 * bd.x); float se = abs(abs(P.x - .03 * vU.y) - .125); float st = smoothstep(.010, .004, se) * step(.35, fract(P.y * 22.)) * step(P.y, .42) * step(.05, N.z); alb = mix(alb, lin(vec3(.90, .66, .32)), st * .9); rough = .62; sheen = .5; N = bump(N, f, .012); }
  else if (uMat == 17) {
    keep = .55; float part = vA.z; vec3 br = lin(vec3(.52, .345, .215)), pale = lin(vec3(.86, .74, .57)); float bar = smoothstep(.35, .65, .5 + .5 * sin(P.x * 150. + 3. * n2(P.xy * 40.))); alb = br * (1. - .35 * bar * step(part, .1)); if (part < .1) alb = mix(pale, alb, smoothstep(.085, .15, P.y + P.x * .10)); else if (part < .3) { alb = mix(pale, br, smoothstep(.225, .262, P.y)); alb = mix(alb, pale, smoothstep(.010, .004, abs(P.y - .292 + (P.x - .13) * .10)) * step(.09, P.x)); alb = mix(alb, vec3(.01), smoothstep(.0165, .0125, length(vec2(P.x - .158, P.y - .276)))); alb = mix(alb, vec3(1.), smoothstep(.006, .003, length(vec2(P.x - .162, P.y - .281)))); }
    else if (part < .5) alb = br * (.62 + .5 * step(.5, fract(P.y * 40.))); else if (part < .9) alb = lin(vec3(.30, .22, .16)); else alb = br * (.58 + .55 * smoothstep(.3, .7, .5 + .5 * sin(P.z * 130.))); rough = .8; sheen = .5; }
  else if (uMat == 18) { alb = vec3(.86, .88, .92); rough = .9; sss = .3; N = bump(N, n2(P.xy * 22.), .02); }

  if (uMouth.y > .01 && (uMat == 1 || uMat == 4 || uMat == 5 || uMat == 6 || uMat == 8 || uMat == 9 || uMat == 10 || uMat == 0 || uMat == 15)) {
    float nz = n2(P.xz * 5.5 + P.y * 2.) * .55 + n2(P.xy * 13. + P.z * 6.) * .30 + n2(P.xy * 34.) * .15, lie = normalize(vN).y * .5 + .5; float want = uMat == 0 ? -.40 : uMat == 8 ? -.10 : uMat == 5 ? -.24 : uMat == 15 ? .0 : uMat == 4 || uMat == 6 ? mix(.20, .04, uWind.w) : uMat == 9 || uMat == 10 ? mix(.16, .04, uWind.w) : .04; if (uMat == 4 && P.y < 7.) want = -1.; if (uMat == 9 && uFree > .5) want -= .16; float c = nz * .9 + lie * .62 + want - (1.42 - .47 * uMouth.y); float s = smoothstep(.0, mix(.30, .10, uWind.w), c + .10 * (n2(P.xy * 70.) - .5) * uWind.w) * mix(.35 + .55 * n2(P.xy * 60.), 1., uWind.w); if (s > .0) { alb = mix(alb, vec3(.86, .885, .93), s); rough = mix(rough, .85, s); sss = mix(sss, .35, s); spec *= 1. - s * .7; N = normalize(mix(N, bump(normalize(vN), clamp(c, 0., .2) + n2(P.xy * 40.) * .02, .10), s)); keep *= 1. - s; ao = mix(ao, max(ao, .7), s); snowed = s; }
  }
  if (uMat == 5 && snowed < .5) {

    vec3 R = reflect(-V, N); if (N.y > 0.) R.y = mix(R.y, 1.4, smoothstep(.55, .10, R.z)); float f = pow(1. - max(dot(N, V), 0.), 4.); vec3 deep = mix(lin(vec3(.80, .43, .30)), lin(vec3(.30, .17, .36)), smoothstep(.05, .95, vU.x * .75 + (1. - vU.y) * .35)); vec3 e = env(normalize(R + vec3(0., -.42, 0.)), 0.); float lum = dot(e, vec3(.3, .55, .15));
    vec3 tint = mix(vec3(1.10, .74, .52), vec3(.62, .50, .92), smoothstep(.0, 1., vU.x * .8 + (1. - vU.y) * .25)); col = deep * .26 * (uSkyC + uSunC * .12) + e * tint * (.50 + .50 * f) * uMouth.w; vec3 Hh = normalize(L + V); float s = ggx(N, Hh, .035) * .012 + ggx(N, Hh, .16) * .018; col += uSunC * s * sh; col *= 1. + .10 * bd.x;
    float ed = min(min(vU.x, 1. - vU.x), min(vU.y, 1. - vU.y)); col *= mix(.72, 1., smoothstep(.0, .07, ed));
  } else if (uMat == 8 && snowed < .5) {

    keep = .28;
    float st = n1(vU.x * 70. + vA.z * 37.) * .55 + n1(vU.x * 190. + 11. + vU.y * 1.5) * .45, lock = h1(floor(vA.z * 97.));
    alb = mix(lin(vec3(.185, .115, .080)), lin(vec3(.470, .305, .200)), smoothstep(.12, .95, st * .75 + .25 * lock + .10 * bd.x)); vec3 T = normalize(vT + N * (st - .5) * .30); vec3 Hh = normalize(L + V); float tl = sqrt(max(0., 1. - pow(dot(T, L), 2.))), th = dot(T + N * .10, Hh), th2 = dot(T - N * .14, Hh);
    float s1 = pow(max(0., 1. - th * th), 90.), s2 = pow(max(0., 1. - th2 * th2), 22.); float wr = clamp((dot(N, L) + .35) / 1.35, 0., 1.), bd_ = smoothstep(6.0, 5.6, P.y); ao = .30 + .70 * ao; alb *= 1. + .65 * bd_; ao = mix(ao, 1., .35 * bd_); sh = mix(sh, 1., .3 * bd_); col = alb * (uSunC * wr * tl * sh * .9 + amb(N, ao) * 1.15) + uSunC * sh * wr * (s1 * .075 * vec3(1., .9, .75) + s2 * .26 * alb * 2.4) * uLook.w;
    float bk = pow(max(0., dot(-V, normalize(uRim))) * .5 + .5, 3.) * pow(1. - abs(dot(N, V)), 1.6); col += uRimC * alb * bk * 2.4 * ao; col += amb(reflect(-V, N), ao) * .035;
  } else if (uMat == 13) {

    vec3 d = normalize(P); float th = acos(clamp(d.z, -1., 1.)), ir = .545, an = atan(d.y, d.x); vec3 E = vH; int e = vA.z > .5 ? 1 : 0;
    vec3 wh = lin(vec3(.90, .865, .85)); wh = mix(wh, lin(vec3(.86, .62, .58)), smoothstep(.62, 1.25, th) * .45); float rad = th / ir;
    float fib = n1(an * 26. / 6.283 * 3. + 5.) * .5 + n1(an * 26. + 50.) * .5; vec3 i0 = lin(vec3(.165, .098, .065)), i1 = lin(vec3(.43, .275, .155)); i1 = mix(i1, lin(vec3(.36, .42, .30)), uMouth.w * .0); vec3 I = mix(i0, i1, smoothstep(.35, .62, rad) * (1. - smoothstep(.74, 1., rad)) * (.45 + .75 * fib)); 
    I *= .75 + .95 * smoothstep(.5, -.9, dot(normalize(vec3(d.xy, .001)), normalize(vec3(L.xy, .001)))) * smoothstep(.3, .8, rad); I = mix(I, lin(vec3(.10, .055, .04)), smoothstep(.80, 1., rad) * .8); float pu = .40; I = mix(vec3(.004, .003, .004), I, smoothstep(pu - .05, pu + .05, rad)); alb = mix(I, wh, smoothstep(.955, 1.045, rad)); 

    vec3 C = e == 0 ? vec3(0.) : vec3(0.); vec2 q = vec2(0.); q = (mat3(1.) * (vH - vH)).xy; vec3 loc = vN; float up = 9., lo = -9.; vec2 xy = vU; xy = (vA.yz * 0.) + vec2(0.);
    xy = vec2(0.); vec3 n0 = normalize(vN); vec3 hN = n0; xy = hN.xy; 
    for (int k = 0; k < 8; k++) { vec2 a = uEdge[k], c = uEdge[k + 1]; float s = (xy.x - a.x) / (c.x - a.x + 1e-5); if (s >= -.02 && s <= 1.02) up = mix(a.y, c.y, clamp(s, 0., 1.)); a = uEdge[k + 9]; c = uEdge[k + 10]; s = (xy.x - a.x) / (c.x - a.x + 1e-5); if (s >= -.02 && s <= 1.02) lo = mix(a.y, c.y, clamp(s, 0., 1.)); }
    float occ = (up > 8. ? .5 : smoothstep(-.04, .26, up - xy.y)) * .62 + .38; occ *= (lo < -8. ? .7 : smoothstep(-.06, .10, xy.y - lo)) * .3 + .7; ao = occ; float wrp = clamp((dot(N, L) + .25) / 1.25, 0., 1.); col = alb * (uSunC * wrp * mix(sh, 1., .15) * occ + amb(N, 1.) * occ * 1.05);
    vec3 R = reflect(-V, N); vec3 Nc = normalize(N + (th < ir ? .20 : 0.) * vec3(0.)); col += env(R, 3.) * (.035 + .10 * smoothstep(ir, 0., th)) * occ * smoothstep(-.2, .5, R.y);

    vec2 sc = xy - (d.z > 0. ? vec2(0.) : vec2(9.)); vec2 gz = vec2(dot(vec3(1, 0, 0), vN - vN)); 
    vec3 hd = normalize(vec3(L.x * .30, .17 + L.y * .12, .95)); float g1 = smoothstep(.135, .085, length((hN - hd).xy * vec2(1., .85))); vec3 h2_ = normalize(vec3(-L.x * .26, -.17, .95)); float g2 = smoothstep(.12, .03, length((hN - h2_).xy)); vec3 cl = uSunC * .42 + uSkyC * .55; col += min(cl, vec3(1.1)) * g1 * (.75 + .4 * sh) * smoothstep(.1, .5, occ) + uGndC * g2 * .35 * occ;
    keep = 1.; float ln = smoothstep(.05, .0, xy.y - lo); col += uSkyC * ln * .10 * step(-8., lo);
  } else if (uMat == 14) { keep = 1.; col = mix(lin(vec3(.50, .31, .235)), lin(vec3(.105, .055, .04)), vA.x) * (uSkyC * .9 + uSunC * .35 * sh); }
  else if (uMat == 15 && snowed < .5) { keep = .6; sh = mix(sh, 1., .55); col = mix(1.5, 1., smoothstep(.0, .3, vU.x)) * mix(lin(vec3(.40, .262, .172)), lin(vec3(.565, .395, .265)), vA.w) * (amb(N, .9) + uSunC * (.25 + .75 * clamp(dot(N, L), 0., 1.)) * sh * .8); }
  else {

    float nl = dot(N, L); vec3 wrap = mix(vec3(0.), vec3(.34, .17, .12), sss); vec3 df = clamp((vec3(nl) + wrap) / (1. + wrap), 0., 1.); df = mix(df, df * df * (3. - 2. * df), .35 * (1. - sss)); df = df * (1. + bd.x * .22 * smoothstep(.0, .35, df.r) * smoothstep(1., .5, df.r));
    vec3 sc = mix(vec3(sh), pow(vec3(sh), vec3(.78, 1., 1.08)), sss); vec3 am = amb(N, ao); if (sss > 0.) am = mix(am, am * vec3(1.06, .97, .95) + vec3(.020, .004, .002) * ao, sss); col = alb * (uSunC * df * sc + am);
    col += alb * uSunC * sss * vec3(.17, .055, .03) * pow(clamp(1. - abs(nl), 0., 1.), 5.) * sh * .7;
    vec3 Hh = normalize(L + V); float F = spec + (1. - spec) * pow(1. - max(dot(V, Hh), 0.), 5.); float s = ggx(N, Hh, rough * rough) * F * .25 * max(nl, 0.) / max(.12, dot(N, V)); col += uSunC * s * sh * uLook.w; float fr = pow(1. - max(dot(N, V), 0.), 4.); vec3 R = reflect(-V, N); col += mix(amb(R, ao), env(R, 5.) * ao, smoothstep(.6, .25, rough)) * (spec * (1. - rough) * 1.6 + (uMat == 12 ? 0. : 1. - inner) * fr * .30 * (1. - rough * .7));
    col += sheen * alb * (uSkyC + uSunC * .4 * sh) * pow(1. - max(dot(N, V), 0.), 2.5);

    float ri = (uMat == 11 || uMat == 12 ? 0. : 1. - inner) * smoothstep(.42, .95, 1. - max(dot(N, V), 0.)) * smoothstep(-.05, .55, dot(N, normalize(uRim))); col += uRimC * ri * mix(alb * 1.6, vec3(1.), .28) * (.25 + .75 * ao);
  }
  col = mix(col, max(col, lin(vec3(.36, .125, .115)) * (uSkyC + uSunC * .22 + uGndC * .3)), inner * smoothstep(-.4, .9, vR.z));
  col = col * 1.02; col = (col * (2.51 * col + .06)) / (col * (2.43 * col + .59) + .14) * 1.02; o = vec4(pow(clamp(col, 0., 1.), vec3(1. / 2.2)), 1.); o2 = vec4(keep, 0., 0., 1.);
}`;
export const PVS = DEF + `void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
export const PFS = DEF + `
uniform sampler2D uT, uBr, uK; uniform vec4 uE, uM; uniform vec2 uS; out vec4 o;
const vec3 TAP[12] = vec3[12](vec3(0.240, -0.080, 0.861), vec3(0.240, 0.080, 0.861), vec3(0.460, -0.210, 0.477), vec3(0.460, 0.000, 1.000), vec3(0.460, 0.210, 0.477), vec3(0.700, -0.315, 0.157), vec3(0.700, -0.105, 0.464), vec3(0.700, 0.105, 0.464), vec3(0.700, 0.315, 0.157), vec3(0.920, -0.300, 0.099), vec3(0.920, 0.000, 0.167), vec3(0.920, 0.300, 0.099));
void main() {
  vec2 p = gl_FragCoord.xy; float k = uM.z; vec4 c0 = texelFetch(uT, ivec2(p), 0); { vec2 e = 7. * k / uS, u = p / uS; if (c0.a + texture(uT, u + e).a + texture(uT, u - e).a + texture(uT, u + vec2(e.x, -e.y)).a + texture(uT, u + vec2(-e.x, e.y)).a + texture(uT, u + vec2(e.x, 0.)).a + texture(uT, u - vec2(e.x, 0.)).a == 0.) { o = vec4(0.); return; } } float d = min(min(length((p - uE.xy) / vec2(34., 24.)), length((p - uE.zw) / vec2(34., 24.))), length((p - uM.xy) / vec2(44., 26.))) / k; float kp = texelFetch(uK, ivec2(p), 0).r; float a = uM.w * mix(.35, 1., smoothstep(.8, 1.5, d)) * (1. - .92 * kp);
  if (a <= .01) { o = c0; return; }

  vec3 mm[8], ss[8]; float ww = 1.; for (int i = 0; i < 12; i++) ww += TAP[i].z; vec2 R = max(2., 4.6 * k * (.45 + .55 * a)) / uS, u0 = p / uS; mat2 T = mat2(1.);
  for (int i = 0; i < 8; i++) { vec3 m = c0.rgb, s = c0.rgb * c0.rgb; for (int n = 0; n < 12; n++) { vec3 q = texture(uT, u0 + (T * TAP[n].xy) * R).rgb; m += q * TAP[n].z; s += q * q * TAP[n].z; } mm[i] = m / ww; ss[i] = s / ww; T = T * mat2(.70710678, .70710678, -.70710678, .70710678); }
  vec4 acc = vec4(0.); for (int i = 0; i < 8; i++) { vec3 v = abs(ss[i] - mm[i] * mm[i]); float w = 1. / (1. + pow(1000. * (v.r + v.g + v.b), 4.)); acc += vec4(mm[i] * w, w); }
  vec3 c = mix(c0.rgb, acc.rgb / acc.w, a); 
  vec2 bw = (texture(uBr, p / (210. * k)).rg - .5) * 5. * k * a; vec4 e = texture(uT, (p + bw) / uS); float al = mix(c0.a, e.a, .85 * a);
  o = vec4(c * al, al); if (c0.a < .999) o = vec4(e.rgb, al); o.rgb = min(o.rgb, vec3(o.a));
}`;

export const EFS = DEF + `
uniform sampler2D uT; uniform vec2 uS; uniform float uB; out vec4 o;
float lu(vec4 c) { return dot(c.rgb, vec3(.299, .587, .114)) + c.a * .35; }
void main() {
  vec2 p = gl_FragCoord.xy, q = 1. / uS, u = p * q; vec4 m = texture(uT, u); float M = lu(m), a = lu(texture(uT, u + vec2(-1., -1.) * q)), b = lu(texture(uT, u + vec2(1., -1.) * q)), c = lu(texture(uT, u + vec2(-1., 1.) * q)), d = lu(texture(uT, u + vec2(1., 1.) * q));
  float lo = min(M, min(min(a, b), min(c, d))), hi = max(M, max(max(a, b), max(c, d))); o = m;
  if (hi - lo > max(.02, hi * .06)) { vec2 g = vec2(-((c + d) - (a + b)), (a + c) - (b + d)); float r = max((a + b + c + d) * .03, .008), k = 1. / (min(abs(g.x), abs(g.y)) + r); g = clamp(g * k, -8., 8.) * q; vec4 A = .5 * (texture(uT, u + g * (1. / 3. - .5)) + texture(uT, u + g * (2. / 3. - .5))), B = A * .5 + .25 * (texture(uT, u - g * .5) + texture(uT, u + g * .5)); float l = lu(B); o = l < lo || l > hi ? A : B; }
  o *= smoothstep(.02 * uB, .20 * uB, u.y) * smoothstep(1., .95, u.y) * smoothstep(0., .03, min(u.x, 1. - u.x));
}`;

export const DVS = `#version 300 es
precision highp float;
layout(location = 0) in vec4 a; layout(location = 1) in vec4 b; layout(location = 2) in vec3 c; uniform mat4 uVP; uniform vec2 uS; out vec2 q; flat out vec4 k; flat out vec3 col;
void main() { vec2 p = vec2[6](vec2(-1, -1), vec2(1, -1), vec2(1, 1), vec2(-1, -1), vec2(1, 1), vec2(-1, 1))[gl_VertexID]; q = p; k = b; col = c; gl_Position = uVP * vec4(a.xyz + vec3(p * a.w, 0.), 1.); }`;
export const DFS = `#version 300 es
precision highp float;
in vec2 q; flat in vec4 k; flat in vec3 col; layout(location = 0) out vec4 o; layout(location = 1) out vec4 o2;
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + 1.), f.x), f.y); }
void main() {
  float r = length(q), a = 0.; if (r > 1.) discard;
  if (k.y < .5) { float n = n2(q * 2.3 + k.w * 7.) * .6 + n2(q * 5. + k.w * 3.) * .4; a = smoothstep(1., .1, r + (n - .5) * .7) * (.55 + .7 * n); }
  else if (k.y < 1.5) a = smoothstep(1., .45, r);
  else { float an = atan(q.y, q.x) + k.z; float s = 3.14159 / 3.; float t = abs(mod(an, s) - s * .5); vec2 p = r * vec2(cos(s * .5 - t), sin(s * .5 - t)); a = smoothstep(.10, .03, abs(p.y)) * step(p.x, .92); for (int i = 0; i < 2; i++) { float x = .42 + .26 * float(i); vec2 d = p - vec2(x, 0.); float l = dot(d, vec2(.6, .8)); a = max(a, smoothstep(.09, .03, abs(dot(d, vec2(-.8, .6)))) * step(0., l) * step(l, .30 - .10 * float(i))); } a = max(a, smoothstep(.20, .10, r)); a = max(a * 1., smoothstep(1., .0, r) * .25); }
  a = clamp(a * k.x, 0., 1.); o = vec4((k.y > 1.5 ? mix(col, vec3(1.), .6) : col) * a, a); o2 = vec4(k.y > .5 ? a : 0., 0., 0., k.y > .5 ? a : 0.);
}`;
