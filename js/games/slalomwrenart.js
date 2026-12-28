
export const WREN = {
  jacket: '#5e3557', helmet: '#c9a55b', hair: '#5a3b24', skin: '#d8a27f', tee: '#6f9a86', shorts: '#4f6f97',
  scarf: '#2f6f73', stripe: '#efe6d2', pants: '#4a5470', glove: '#2f3238', rental: '#9aa0a6', boot: '#5e3557',
  lamp: '#f2c14e', knee: '#2f3238', ski: '#2a2c33', ink: '#1d2533', lip: '#b8665a', cheek: '#e58f7e',
};
export const STYLES = ['paper', 'paint', 'ink'];
export const AGES = ['kid', 'young', 'grown'];
export const MOODS = ['calm', 'grin', 'laugh', 'focus', 'snowy', 'proud', 'wow', 'sleepy'];
export const FACE_REST = { eo: 1, es: 0, el: 0, er: 0, lx: null, ly: 0, cross: 0, bl: 0, br: 0, bt: 0, mw: 0, ms: 0.3, mo: 0, mt: 0, lt: 0, mp: 0, pr: 0, mx: 0, tt: 0, ch: 0, cp: 0, ns: 0 };
export const FACE_OF = {
  calm: {}, focus: { ms: 0, pr: 0.5, bt: -0.6 }, sleepy: { eo: 0.4, bl: 0.4, br: 0.4, ms: 0.15 },
  grin: { es: 0.55, ms: 0.95, mo: 0.55, mt: 1, bl: 0.7, br: 0.7, ch: 0.3 },
  laugh: { eo: 0, es: 1, ms: 1.15, mo: 0.95, mt: 1, bl: 1.1, br: 1.1, ch: 0.9 },
  proud: { eo: 0, es: 1, ms: 1.15, bl: 0.9, br: 0.9, ch: 0.5 },
  snowy: { eo: 0.92, es: 0.5, ms: 0.75, mo: 0.45, mt: 1, bt: 0.8, bl: 0.6, br: 0.3, ch: 0.9, mx: 0.25 },
  wow: { eo: 1.16, mw: -2.6, mo: 0.75, ms: 0, bl: 2, br: 2, mp: 0.25 },
};
export const POSES = ['skis', 'lean', 'shoulder', 'cheer', 'wave', 'goggles', 'sit', 'stretch', 'tuck', 'look', 'blow', 'hips', 'chin', 'clap', 'lookback', 'sitback', 'sitwave', 'sitlook'];
export const poseFor = mood => ({ proud: 'cheer', laugh: 'cheer', grin: 'wave', snowy: 'shoulder', focus: 'goggles', wow: 'skis', sleepy: 'sit' })[mood] || 'lean';
const FRECKLES = (() => {
  let a = 1234567; const r = () => ((a = (a * 16807) % 2147483647) / 2147483647);
  const out = [];
  for (let i = 0; i < 34; i++) {
    const x = (r() * 2 - 1) * 12.5, y = 5 + r() * 7 + Math.abs(x) * 0.12;
    if (Math.abs(x) < 4.6 && y > 6.8) continue;
    out.push([+x.toFixed(2), +y.toFixed(2), +(0.28 + r() * 0.3).toFixed(2), +(0.22 + r() * 0.26 - Math.abs(x) * 0.008).toFixed(2)]);
  }
  return out;
})();
export const FINISH = { light: true, shadow: true, face: true, braid: true, cloth: true, texture: true };
export const FINISH_OFF = { light: false, shadow: false, face: false, braid: false, cloth: false, texture: false };
const BARE = { helmet: false, goggles: false, jacket: false, gloves: false, pants: false, scarf: false, poles: false, boots: false, lamp: false, knees: false, race: false };
export const KIT = { helmet: true, goggles: true, jacket: true, gloves: true, pants: true, poles: true, boots: true, classic: true };
export const FULL = { helmet: true, goggles: true, jacket: true, gloves: true, pants: true, scarf: true, poles: true, boots: true, lamp: true, knees: true, race: true };

const f1 = v => Math.round(v * 100) / 100;
const f2 = v => Math.round(v * 100) / 100;
const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16), c = x => Math.max(0, Math.min(255, Math.round(x * k)));
  return '#' + ((c(n >> 16) << 16) | (c((n >> 8) & 255) << 8) | c(n & 255)).toString(16).padStart(6, '0');
};
const mix = (hex, to, k) => {
  const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
  const ch = s => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k);
  return '#' + ((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0');
};
const ell = (cx, cy, rx, ry) => `M${f1(cx - rx)} ${f1(cy)} A${f1(rx)} ${f1(ry)} 0 1 0 ${f1(cx + rx)} ${f1(cy)} A${f1(rx)} ${f1(ry)} 0 1 0 ${f1(cx - rx)} ${f1(cy)}Z`;
const rrect = (x, y, w, h, r) => `M${f1(x + r)} ${f1(y)} H${f1(x + w - r)} Q${f1(x + w)} ${f1(y)} ${f1(x + w)} ${f1(y + r)} V${f1(y + h - r)} Q${f1(x + w)} ${f1(y + h)} ${f1(x + w - r)} ${f1(y + h)} H${f1(x + r)} Q${f1(x)} ${f1(y + h)} ${f1(x)} ${f1(y + h - r)} V${f1(y + r)} Q${f1(x)} ${f1(y)} ${f1(x + r)} ${f1(y)}Z`;
const pt = p => `${f1(p[0])} ${f1(p[1])}`;
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const rot = (p, c, deg) => {
  const a = deg * Math.PI / 180, s = Math.sin(a), k = Math.cos(a), x = p[0] - c[0], y = p[1] - c[1];
  return [c[0] + x * k - y * s, c[1] + x * s + y * k];
};
function smooth(pts, closed = true) {
  const n = pts.length, P = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  let d = `M${pt(pts[0])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    d += ` C${pt([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6])} ${pt([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6])} ${pt(p2)}`;
  }
  return d + (closed ? 'Z' : '');
}
function limb(js, ws) {
  const J = [], Wd = [];
  for (let i = 0; i < js.length; i++) {
    J.push(js[i]); Wd.push(ws[i]);
    if (i < js.length - 1) { J.push(lerp(js[i], js[i + 1], 0.5)); Wd.push((ws[i] + ws[i + 1]) / 2 * 1.03); }
  }
  const n = J.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = J[Math.max(0, i - 1)], b = J[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l, w = Wd[i] / 2;
    L.push([J[i][0] + nx * w, J[i][1] + ny * w]); R.push([J[i][0] - nx * w, J[i][1] - ny * w]);
  }
  const end = (i, j, w) => { const dx = J[j][0] - J[i][0], dy = J[j][1] - J[i][1], l = Math.hypot(dx, dy) || 1; return [J[j][0] + dx / l * w * 0.42, J[j][1] + dy / l * w * 0.42]; };
  return smooth([end(1, 0, Wd[0]), ...L, end(n - 2, n - 1, Wd[n - 1]), ...R.reverse()]);
}
const oval = (c, rx, ry, deg = 0) => smooth(Array.from({ length: 12 }, (_, i) => { const t = i / 12 * 2 * Math.PI; return rot([c[0] + Math.cos(t) * rx, c[1] + Math.sin(t) * ry], c, deg); }));
function reach(a, h, l1, l2, hint) {
  let dx = h[0] - a[0], dy = h[1] - a[1], d = Math.hypot(dx, dy) || 1;
  const max = (l1 + l2) * 0.995;
  if (d > max) { h = [a[0] + dx / d * max, a[1] + dy / d * max]; dx = h[0] - a[0]; dy = h[1] - a[1]; d = max; }
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)), ux = dx / d, uy = dy / d;
  const m1 = [a[0] + ux * x - uy * y, a[1] + uy * x + ux * y], m2 = [a[0] + ux * x + uy * y, a[1] + uy * x - ux * y];
  const dist = m => Math.hypot(m[0] - hint[0], m[1] - hint[1]);
  return [dist(m1) <= dist(m2) ? m1 : m2, h];
}

const BUILD = {
  kid:   { leg: 116, torso: 76, sw: 52, hw: 46, waist: 40, hr: 22, hry: 25.5, neck: 6, arm: 10, legw: 15 },
  young: { leg: 156, torso: 94, sw: 62, hw: 56, waist: 46, hr: 20.5, hry: 25, neck: 8, arm: 11, legw: 17 },
  grown: { leg: 156, torso: 97, sw: 66, hw: 60, waist: 50, hr: 21, hry: 25.5, neck: 8, arm: 11.5, legw: 18 },
};

function posesOf(B, g) {
  const { sL, sR, shY, hipY, T, skiX, headCY } = g;
  const cx = s => g.cx + s * (B.hw * 0.25);
  return {
    skis:     { turn: 0.35, hip: [5, -5], sh: 3, lean: -1.5, head: [-4, 0.3], feet: [[-7, 6], [1, 0]], skis: 'up', poles: 'hang',
                hL: [sL - 13, hipY - 24], eL: [sL - 18, shY + T * 0.5], hR: [skiX - 7, shY + T * 0.62], eR: [sR + 18, shY + T * 0.62] },
    lean:     { turn: -0.3, hip: [-5, 6], sh: -3.5, lean: 1, head: [8, -0.35], feet: [[-1, 0], [9, 7]], skis: 'feet', poles: 'plant',
                hL: [sL - 3, hipY - 8], eL: [sL - 22, shY + T * 0.42], hR: [sR + 9, hipY - 15], eR: [sR + 22, shY + T * 0.42] },
    shoulder: { turn: -0.4, hip: [-5, 6], sh: -5, lean: -2.5, head: [-6, -0.3], feet: [[0, 0], [8, 6]], skis: 'shoulder', poles: 'hang',
                hL: [sL - 12, hipY - 22], eL: [sL - 16, shY + T * 0.5], hR: [sR + 10, shY + T * 0.22], eR: [sR + 16, shY + T * 0.62] },
    cheer:    { turn: 0.15, hip: [2, -2], sh: 2, lean: 0, head: [-3, 0.1], feet: [[-9, 0], [8, 0]], skis: 'feet', poles: 'raise',
                hL: [sL - 9, shY - T * 0.58], eL: [sL - 24, shY - T * 0.08], hR: [sR + 14, shY - T * 0.5], eR: [sR + 26, shY - T * 0.02] },
    wave:     { turn: 0.35, hip: [-4, 5], sh: -2.5, lean: 1.5, head: [7, 0.3], feet: [[-2, 0], [8, 6]], skis: 'feet', poles: 'pair', open: 'R',
                hL: [sL - 12, hipY - 20], eL: [sL - 16, shY + T * 0.5], hR: [sR + 18, shY - T * 0.36], eR: [sR + 30, shY + T * 0.12] },
    goggles:  { hip: [2, -2.5], sh: 1.5, lean: 0, head: [-2, 0], feet: [[-4, 0], [4, 0]], skis: 'feet', poles: 'stand', front: true,
                hL: [0, 0], eL: [sL - 22, shY + T * 0.1], hR: [0, 0], eR: [sR + 22, shY + T * 0.1], goggles: true },
    sit:      { turn: 0.2, hip: [0, 1.5], sh: -1.5, lean: -3, head: [7, 0.25], feet: [[0, 0], [0, 0]], skis: 'under', poles: 'lie', drop: B.leg - 20, legsFront: true, front: true,
                knees: s => [cx(s) + s * 19, -44], ankles: s => [cx(s) + s * 21, 12],
                hL: [g.cx - 7, 0], eL: [sL - 12, shY + T * 0.62], hR: [g.cx + 7, 0], eR: [sR + 12, shY + T * 0.62], hug: true },
    stretch:  { turn: 0.1, hip: [10, -5], sh: 1, lean: -13, head: [-13, 0.15], feet: [[-6, 0], [6, 0]], skis: 'feet', poles: 'stand',
                hL: [sL + 8, hipY - 20], eL: [sL - 22, shY + T * 0.42], hR: [g.cx - 34, shY - T * 1.02], eR: [sR + 30, shY - T * 0.6] },
    tuck:     { turn: 0, hip: [0, 0], sh: 0, lean: 0, head: [-4, 0], feet: [[-4, 0], [4, 0]], skis: 'feet', poles: 'tuck', drop: B.leg * 0.47, tk: 0.5, legsFront: true, front: true,
                knees: s => [cx(s) + s * 9, 8],
                hL: [g.cx - 6, 0], eL: [0, 0], hR: [g.cx + 6, 0], eR: [0, 0], tuckHands: true },
    look:     { turn: 0.2, hip: [-4, 4], sh: -2, lean: 0.5, head: [-3, 0.45], feet: [[-2, 0], [7, 5]], skis: 'feet', poles: 'pair', front: true, brow: true,
                hL: [sL - 12, hipY - 20], eL: [sL - 16, shY + T * 0.5], hR: [0, 0], eR: [sR + 26, shY - T * 0.02] },
    blow:     { turn: -0.1, hip: [3, -3], sh: 1.5, lean: -0.5, head: [3, -0.1], feet: [[-4, 0], [4, 0]], skis: 'feet', poles: 'stand', front: true, mouth: true,
                hL: [0, 0], eL: [sL + 2, shY + T * 0.66], hR: [0, 0], eR: [sR - 2, shY + T * 0.66] },
    hips:     { turn: -0.15, hip: [-4, 5], sh: -2, lean: 0.5, head: [4, -0.15], feet: [[-8, 0], [9, 0]], skis: 'feet', poles: 'stand',
                hL: [sL + 4, hipY - 12], eL: [sL - 24, shY + T * 0.58], hR: [sR - 4, hipY - 12], eR: [sR + 24, shY + T * 0.58] },
    chin:     { turn: 0.05, hip: [2, -2], sh: 1, lean: 0, head: [-5, 0], feet: [[-5, 0], [5, 0]], skis: 'feet', poles: 'stand', front: true, chinHands: true,
                hL: [0, 0], eL: [sL - 6, shY + T * 0.6], hR: [0, 0], eR: [sR + 6, shY + T * 0.6] },
    clap:     { turn: -0.05, hip: [3, -3], sh: 1.5, lean: 0, head: [3, 0.1], feet: [[-5, 0], [5, 0]], skis: 'feet', poles: 'stand', front: true,
                hL: [g.cx - 7, shY + T * 0.4], eL: [sL - 12, shY + T * 0.66], hR: [g.cx + 7, shY + T * 0.4], eR: [sR + 12, shY + T * 0.66] },
    lookback: { turn: -0.6, far: 0.16, hip: [-4, 4], sh: -2.5, lean: -1, head: [-9, -1], feet: [[-3, 0], [7, 5]], skis: 'feet', poles: 'pair',
                hL: [sL - 12, hipY - 20], eL: [sL - 16, shY + T * 0.5], hR: [sR - 5, hipY - 12], eR: [sR + 22, shY + T * 0.55] },
    sitback:  { turn: 0.1, hip: [0, 1], sh: -1.5, lean: -9, head: [-9, 0.15], feet: [[0, 0], [0, 0]], skis: 'under', poles: 'lie', drop: B.leg - 20, legsFront: true, front: true,
                knees: s => [cx(s) + s * 17, -38], ankles: s => [cx(s) + s * 24, 12],
                hL: [g.cx - 60, g.hipY + B.leg - 6], eL: [sL - 30, shY + B.leg - 20 + T * 0.42], hR: [g.cx + 60, g.hipY + B.leg - 6], eR: [sR + 30, shY + B.leg - 20 + T * 0.42] },
    sitwave:  { turn: 0.25, hip: [0, 1.5], sh: -2.5, lean: -2, head: [6, 0.3], feet: [[0, 0], [0, 0]], skis: 'under', poles: 'lie', drop: B.leg - 20, legsFront: true, front: true, open: 'R', hugL: true,
                knees: s => [cx(s) + s * 19, -44], ankles: s => [cx(s) + s * 21, 12],
                hL: [0, 0], eL: [sL - 12, shY + B.leg - 20 + T * 0.62], hR: [sR + 18, shY + B.leg - 20 - T * 0.34], eR: [sR + 30, shY + B.leg - 20 + T * 0.12] },
    sitlook:  { turn: 0.2, hip: [0, 1.5], sh: -2, lean: -2.5, head: [-3, 0.45], feet: [[0, 0], [0, 0]], skis: 'under', poles: 'lie', drop: B.leg - 20, legsFront: true, front: true, hugL: true, brow: true,
                knees: s => [cx(s) + s * 19, -44], ankles: s => [cx(s) + s * 21, 12],
                hL: [0, 0], eL: [sL - 12, shY + B.leg - 20 + T * 0.62], hR: [0, 0], eR: [sR + 26, shY + B.leg - 20 - T * 0.02] },
  };
}

function mixPoses(A, Z, k) {
  const e = ease(k), n = (x, y, d = 0) => (x == null ? d : x) + ((y == null ? d : y) - (x == null ? d : x)) * e;
  const v = (x, y) => [n(x[0], y[0]), n(x[1], y[1])];
  const P = { ...(k < 0.5 ? A : Z) };
  P.turn = n(A.turn, Z.turn); P.hip = v(A.hip, Z.hip); P.sh = n(A.sh, Z.sh); P.lean = n(A.lean, Z.lean);
  P.head = v(A.head, Z.head); P.feet = [v(A.feet[0], Z.feet[0]), v(A.feet[1], Z.feet[1])];
  P.drop = n(A.drop, Z.drop); P.tk = n(A.tk, Z.tk, 1); P.far = n(A.far, Z.far);
  if (A.knees || Z.knees) {
    P.kneeW = A.knees && Z.knees ? 1 : A.knees ? 1 - e : e;
    P.knees = A.knees && Z.knees ? s => v(A.knees(s), Z.knees(s)) : (A.knees || Z.knees);
  } else delete P.knees;
  if (A.ankles || Z.ankles) {
    P.ankW = A.ankles && Z.ankles ? 1 : A.ankles ? 1 - e : e;
    P.ankles = A.ankles && Z.ankles ? s => v(A.ankles(s), Z.ankles(s)) : (A.ankles || Z.ankles);
  } else delete P.ankles;
  P.poles0 = A.poles; P.poles = Z.poles; P.polesK = e;
  return P;
}

const FRAME_TOP = -12;
let made = 0;
export function wrenSvg(o = {}) {
  const style = STYLES.includes(o.style) ? o.style : 'paint';
  const age = AGES.includes(o.age) ? o.age : 'young';
  const mood = MOODS.includes(o.mood) ? o.mood : 'calm';
  const W = { ...BARE, ...(o.wear || {}) };
  const crop = o.crop === 'bust' || o.crop === 'face' ? 'bust' : 'full';
  const pose = POSES.includes(o.pose) ? o.pose : 'skis';
  const id = o.keepId && o.id ? o.id : (o.id || 'w') + style[0] + age[0] + (made++).toString(36);
  const FN = { ...FINISH, ...(o.fin || {}) };
  const DARK = '#2a2036';
  const B = BUILD[age];
  const cx = 120, ground = 404, bootH = 30;
  const ankleY = ground - bootH + 7, hipY = ground - B.leg, shY = hipY - B.torso, neckY = shY - B.neck;
  const headCY = neckY - B.hry + 4, crown = headCY - B.hry, chin = headCY + B.hry;
  const T = B.torso, sL = cx - B.sw / 2, sR = cx + B.sw / 2, skiX = sR + 30;
  const PS = posesOf(B, { cx, sL, sR, shY, hipY, T, skiX, headCY });
  const mixK = POSES.includes(o.from) && o.from !== pose ? Math.max(0, Math.min(1, o.mixK == null ? 1 : o.mixK)) : 1;
  const P0 = mixK < 1 ? PS[o.from] : null, P1 = PS[pose];
  const P = P0 ? mixPoses(P0, P1, mixK) : { ...P1 };
  const M = o.mo || {}, v2 = (a, i) => (a && a[i]) || 0;
  const breath = M.breath || 0, wind = M.wind || 0, wt = M.wt || 0;
  P.hip = [P.hip[0] + v2(M.hip, 0), P.hip[1] + v2(M.hip, 1)];
  P.sh += M.sh || 0; P.lean += M.lean || 0;
  P.head = [P.head[0] + v2(M.head, 0), P.head[1] + v2(M.head, 1)];
  P.turn = (P.turn || 0) + (M.turn || 0);
  P.feet = P.feet.map((f, i) => [f[0] + v2(M.feet && M.feet[i], 0), Math.max(0, f[1] + v2(M.feet && M.feet[i], 1))]);
  if (M.drop) P.drop = (P.drop || 0) + M.drop;

  const shapes = [];
  const clips = { torso: [], legs: [], eye: [], mouth: [] };
  let g = '';
  const add = (d, fill, part = 'body', more = {}) => shapes.push({ d, fill, part, g, ...more });
  const line = (d, color, w, more = {}) => shapes.push({ d, line: true, color, w, part: more.part || 'line', g, ...more });

  const pelvis = [cx + P.hip[0], hipY + (P.drop || 0)];
  const Tk = T * (P.tk || 1) * (1 + breath * 0.014);
  const bt = P.turn || 0, kFar = 1 - Math.abs(bt) * 0.3, kNear = 1 + Math.abs(bt) * 0.05, x0 = bt * B.sw * 0.14;
  const X = x => x0 + x * (bt && Math.sign(x) === Math.sign(bt) ? kFar : kNear);
  const hipAng = P.hip[1], spineAng = P.lean, shAng = P.sh + P.lean;
  const up = [Math.sin(spineAng * Math.PI / 180), -Math.cos(spineAng * Math.PI / 180)];
  const axis = deg => [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)];
  const hipAx = axis(hipAng), shAx = axis(shAng);
  const J = (x, y) => {
    const t = Math.max(0, Math.min(1, y / T)), ax = [hipAx[0] + (shAx[0] - hipAx[0]) * t, hipAx[1] + (shAx[1] - hipAx[1]) * t];
    const yy = y * (Tk / T), xx = X(x);
    return [pelvis[0] + up[0] * yy + ax[0] * xx, pelvis[1] + up[1] * yy + ax[1] * xx];
  };
  const shC = J(0, T), neck = J(0, T + B.neck);
  const sU = (M.shrug || 0) * 1.35;
  const shoulder = s => J(s * (B.sw / 2 - 6), T - 6 + sU);
  const hipJ = s => J(s * B.hw * 0.25, -8);
  const headMove = [neck[0] - cx, neck[1] - neckY], headTilt = P.head[0] + spineAng * 0.6, turnTo1 = M.yaw != null ? M.yaw : P.head[1] + bt * 0.6, turn = 1.12 * Math.tanh(turnTo1 / 1.12);
  const TF = { '': '', head: `translate(${f1(headMove[0])} ${f1(headMove[1])}) rotate(${f1(headTilt)} ${cx} ${f1(neckY)})`, neck: `translate(${f1(headMove[0])} ${f1(headMove[1])}) rotate(${f1(spineAng)} ${cx} ${f1(neckY)})` };
  const headAt = p => { const r = rot(p, [cx, neckY], headTilt); return [r[0] + headMove[0], r[1] + headMove[1]]; };
  let top = crown - 16;
  const skiTone = W.classic ? shade(WREN.helmet, 0.95) : W.race ? WREN.helmet : WREN.rental;

  const thigh = (ankleY - hipJ(0)[1]) * 0.508, shin = thigh;
  const legs = [-1, 1].map((s, i) => {
    const [fx, lift] = P.feet[i];
    const h = hipJ(s);
    const ankD = [cx + s * (B.hw * 0.31 + 1) + fx, ankleY - lift];
    const ankP = P.ankles ? [P.ankles(s)[0], ankleY + P.ankles(s)[1]] : ankD;
    if (P.knees && (P.kneeW == null || P.kneeW >= 1)) {
      const k = P.knees(s), knee = [k[0] + (h[0] - (cx + s * B.hw * 0.25)), h[1] + k[1]];
      return { s, hip: h, knee, ank: P.ankles ? lerp(ankD, ankP, P.ankW == null ? 1 : P.ankW) : ankD, lift };
    }
    const ank = P.ankles ? lerp(ankD, ankP, P.ankW == null ? 1 : P.ankW) : ankD;
    const [k0, a] = reach(h, ank, thigh, shin, [(h[0] + ank[0]) / 2 - s * 6, (h[1] + ank[1]) / 2]);
    const mid = lerp(h, a, 0.5), knee = lerp(mid, k0, 0.3);
    if (P.knees) {
      const k = P.knees(s), kp = [k[0] + (h[0] - (cx + s * B.hw * 0.25)), h[1] + k[1]], w = P.kneeW;
      return { s, hip: h, knee: lerp(knee, kp, w), ank: lerp(a, ank, w), lift };
    }
    return { s, hip: h, knee, ank: a, lift };
  });
  const handsOf = Q => {
    let hL = Q.hL, hR = Q.hR, eL = Q.eL, eR = Q.eR;
    if (Q.goggles) { hL = headAt([cx - B.hr - 3, headCY - 2]); hR = headAt([cx + B.hr + 3, headCY - 2]); }
    if (Q.hug) { const ky = (legs[0].knee[1] + legs[1].knee[1]) / 2 + 16; hL = [cx - 7, ky]; hR = [cx + 7, ky]; }
    if (Q.tuckHands) {
      const y = J(0, T * 0.92)[1]; hL = [cx - 6, y]; hR = [cx + 6, y];
      eL = [legs[0].knee[0] + 4, legs[0].knee[1] - 14]; eR = [legs[1].knee[0] - 4, legs[1].knee[1] - 14];
    }
    if (Q.brow) hR = headAt([cx + 3, crown + 12]);
    if (Q.mouth) { hL = headAt([cx - 5, headCY + B.hry * 0.78]); hR = headAt([cx + 5, headCY + B.hry * 0.78]); }
    if (Q.chinHands) { hL = headAt([cx - 7, chin + 3]); hR = headAt([cx + 7, chin + 3]); }
    if (Q.hugL) { const ky = (legs[0].knee[1] + legs[1].knee[1]) / 2 + 16; hL = [cx - 4, ky]; }
    const dy = Q.tuckHands || Q.skis === 'under' && Q !== PS.sit ? (M.drop || 0) : (Q.drop || 0) + (M.drop || 0);
    return { hL, hR, eL: [eL[0], eL[1] + dy], eR: [eR[0], eR[1] + dy] };
  };
  const rideOf = Q => Q.goggles || Q.hug || Q.tuckHands || Q.brow || Q.mouth || Q.chinHands ? 0 : Q.poles === 'plant' ? 0.25 : Q.skis === 'under' && !Q.open ? 0.3 : 0.85;
  const riding = (H, Q) => {
    if (!o.mo) return H;
    const ride = rideOf(Q);
    const bx = v2(M.hip, 0) * ride + (M.lean || 0) * 1.6 * ride, by = ((M.drop || 0) - breath * T * 0.014) * ride;
    return { ...H, hL: [H.hL[0] + bx + v2(M.hL, 0), H.hL[1] + by + v2(M.hL, 1)], hR: [H.hR[0] + bx + v2(M.hR, 0), H.hR[1] + by + v2(M.hR, 1)] };
  };
  const H1 = riding(handsOf(P1), P1), H0 = P0 ? riding(handsOf(P0), P0) : null, kArm = ease(mixK);
  const mitt = M.mitt && M.mitt.k > 0.001 ? M.mitt : null;
  Object.assign(P, H0 ? { hL: lerp(H0.hL, H1.hL, kArm), hR: lerp(H0.hR, H1.hR, kArm), eL: lerp(H0.eL, H1.eL, kArm), eR: lerp(H0.eR, H1.eR, kArm) } : H1);
  const upper = B.torso * 0.47, fore = B.torso * 0.44;
  const turnTo = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * k; };
  const arm = s => {
    const sh = shoulder(s), side = H => reach(sh, s < 0 ? H.hL : H.hR, upper, fore, s < 0 ? H.eL : H.eR);
    if (!H0) { const [el, hd] = side(H1); return { s, sh, el, hd }; }
    const [e0, h0] = side(H0), [e1, h1] = side(H1);
    const a1 = turnTo(Math.atan2(e0[1] - sh[1], e0[0] - sh[0]), Math.atan2(e1[1] - sh[1], e1[0] - sh[0]), kArm);
    const a2 = turnTo(Math.atan2(h0[1] - e0[1], h0[0] - e0[0]), Math.atan2(h1[1] - e1[1], h1[0] - e1[0]), kArm);
    const l2 = Math.hypot(h0[0] - e0[0], h0[1] - e0[1]) * (1 - kArm) + Math.hypot(h1[0] - e1[0], h1[1] - e1[1]) * kArm;
    const el = [sh[0] + Math.cos(a1) * upper, sh[1] + Math.sin(a1) * upper];
    return { s, sh, el, hd: [el[0] + Math.cos(a2) * l2, el[1] + Math.sin(a2) * l2] };
  };
  const armL = arm(-1), armR = arm(1);
  if (mitt) {
    const A = mitt.s < 0 ? armL : armR, k = mitt.k, to = headAt([cx + mitt.at[0], headCY + mitt.at[1]]);
    A.el = lerp(A.el, [A.sh[0] + mitt.s * (6 + Math.max(0, (to[0] - cx) * mitt.s) * 0.55), A.sh[1] + 33], k);
    A.hd = [A.hd[0] + (to[0] - A.hd[0]) * k + mitt.s * 16 * Math.sin(k * Math.PI), A.hd[1] + (to[1] - A.hd[1]) * k];
  }
  const farArm = bt && !P.front ? (bt > 0 ? armR : armL) : null;

  const footY = L => L.ank[1] + bootH - 7 + L.lift * 0.6;
  if (crop === 'full') {
    const fx = (legs[0].ank[0] + legs[1].ank[0]) / 2;
    add(ell(fx, Math.max(footY(legs[0]), footY(legs[1])) + (P.skis === 'feet' ? 13 : 2), P.skis === 'under' ? 80 : 52, 7), '#16263a', 'shadow', { flat: true, soft: true, op: 0.13 });
  }
  if (P.skis === 'under') {
    const y = pelvis[1] + 14;
    for (const [dy, k] of [[0, 1], [9, 0.94]]) {
      add(smooth([[cx - 92, y + dy - 2], [cx - 84, y + dy - 6], [cx + 88, y + dy - 4], [cx + 90, y + dy + 1], [cx + 86, y + dy + 4], [cx - 88, y + dy + 3]]), shade(WREN.ski, k), 'ski');
      line(`M${pt([cx - 80, y + dy - 1])} L${pt([cx + 84, y + dy])}`, skiTone, 1.5, { part: 'ski' });
    }
  }

  const pole = (x0, y0, x1, y1, basket = true) => {
    line(`M${pt([x0, y0])} L${pt([x1, y1])}`, '#8f969f', 2.2, { part: 'pole' });
    if (basket) { const k = 16 / Math.hypot(x1 - x0, y1 - y0); add(ell(x1 - (x1 - x0) * k, y1 - (y1 - y0) * k, 6, 2), 'none', 'pole', { strokeOnly: '#2b2d33' }); }
    top = Math.min(top, y0 - 4, y1 - 4);
  };
  const grip = (x, y, a = 0) => add(rrect(x - 4, y - 9, 8, 18, 3.5), '#1f2125', 'pole');
  if (P.skis === 'up') {
    const sx = armR.hd[0] + 7, skiTop = crown - (age === 'kid' ? 8 : 22);
    top = Math.min(top, skiTop - 8);
    for (const dx of [-5.5, 5.5]) {
      const x = sx + dx * 0.9, lean = 3;
      add(`M${pt([x - 4.5, ground])} L${pt([x - 4.5 - lean, skiTop + 16])} Q${pt([x - 4.5 - lean, skiTop])} ${pt([x + 1 - lean, skiTop - 4 + Math.abs(dx) * 0.4])} Q${pt([x + 4.5 - lean, skiTop + 6])} ${pt([x + 4.5 - lean, skiTop + 16])} L${pt([x + 4.5, ground])}Z`, WREN.ski, 'ski');
      line(`M${pt([x, ground - 6])} L${pt([x - lean, skiTop + 14])}`, skiTone, 1.6, { part: 'ski' });
    }
  }
  const polesOf = mode => {
    const [lx, ly] = armL.hd, [rx, ry] = armR.hd;
    if (mode === 'hang') return [[[lx - 3.5, ly - 2], [lx - 12.3, ground - 2], [lx, ly - 4]], [[lx + 3.5, ly - 2], [lx + 0.3, ground - 2], null]];
    if (mode === 'plant') return [[[lx, ly - 2], [sL - 30, ground - 3], [lx, ly - 4]], [[rx, ry - 2], [sR + 34, ground - 1], [rx, ry - 4]]];
    if (mode === 'pair') return [[[lx - 2, ly - 2], [lx - 22, ground - 3], [lx - 2, ly - 4]], [[lx + 2, ly - 2], [lx - 9, ground - 1], [lx + 2, ly - 3]]];
    if (mode === 'lie') return [0, 6].map(dy => [[cx + 40, ground + 16 + dy], [cx + 112, ground + 2 + dy], null]);
    if (mode === 'tuck') return [armL, armR].map(A => [[A.hd[0] + A.s * 3, A.hd[1] + 2], [A.hd[0] + A.s * 92, A.hd[1] - 40], [A.hd[0] + A.s * 2, A.hd[1]]]);
    if (mode === 'raise') { const L = age === 'kid' ? 84 : 104; return [armL, armR].map(A => [[A.hd[0], A.hd[1] + 6], [A.hd[0] + A.s * L * 0.34, A.hd[1] - L], [A.hd[0], A.hd[1] + 2]]); }
    return [-4, 4].map(dx => [[sR + 36 + dx, hipY - 40], [sR + 36 + dx * 1.6, ground - 2], [sR + 36 + dx, hipY - 42]]);
  };
  const polesNow = () => {
    const B1 = polesOf(P.poles);
    if (!P.poles0 || P.poles0 === P.poles || P.polesK >= 1) return B1;
    const B0 = polesOf(P.poles0), k = P.polesK;
    return B1.map((q, i) => { const p = B0[i], gr = p[2] && q[2] ? lerp(p[2], q[2], k) : (k < 0.5 ? p[2] && lerp(p[2], q[1], k * 0.2) : q[2]); return [lerp(p[0], q[0], k), lerp(p[1], q[1], k), gr]; });
  };
  const polesInFront = (P.polesK < 0.5 && P.poles0 ? P.poles0 : P.poles) === 'raise';
  const drawPoles = () => { for (const [a, b, gr] of polesNow()) { pole(a[0], a[1], b[0], b[1]); if (gr) grip(gr[0], gr[1]); } };
  if (W.poles && !polesInFront) drawPoles();

  const braid = () => {
    const ya = turn * 0.56, root = headAt([cx - Math.sin(1.35 - ya) * B.hr * 0.72, headCY + B.hry * 0.45 + (M.nod || 0) * 2]);
    const n = age === 'kid' ? 6 : 8, step = age === 'kid' ? 8 : 9;
    const shTop = J(-(B.sw / 2 - 12), T + 2);
    const path = [];
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const p = t < 0.35 ? lerp(root, [shTop[0] + 4, shTop[1] + 2], t / 0.35) : [shTop[0] + 4 + Math.sin(i * 0.6) * 1.6, shTop[1] + 2 + (t - 0.35) / 0.65 * step * (n - 3)];
      if (wind && t >= 0.35) {
        const k = Math.pow((t - 0.35) / 0.65, 1.3);
        p[0] += k * (wind * 9 + Math.abs(wind) * 2.2 * Math.sin(wt * 6.3 - i * 0.9));
        p[1] -= k * Math.abs(wind) * 3;
      }
      path.push(p);
    }
    if (!FN.braid) for (let i = 0; i < n; i++) {
      const [x, y] = path[i], w = 7.2 - i * 0.38;
      add(ell(x + (i % 2 ? 1.4 : -1.4), y, w, step * 0.6), i % 2 ? shade(WREN.hair, 1.1) : WREN.hair, 'hair');
    } else {
      if (FN.shadow) for (let i = 2; i < n; i++) { const [x, y] = path[i]; add(ell(x + 3, y + 3, 6.6 - i * 0.36, step * 0.62), DARK, 'shadow', { flat: true, op: 0.18, clip: 'torso' }); }
      const hi = [], lo = [];
      for (let i = 0; i < n; i++) {
        const p0 = path[i], p1 = path[Math.min(n - 1, i + 1)], pm = path[Math.max(0, i - 1)];
        const dx = p1[0] - pm[0], dy = p1[1] - pm[1], ang = Math.atan2(dy, dx) * 180 / Math.PI - 90, w = 6.8 - i * 0.36;
        for (const side of [-1, 1]) {
          const c = [p0[0] + side * w * 0.42 + (i % 2 ? 0.6 : -0.6), p0[1] + side * 1.2], tilt = ang + side * 32;
          const col = side < 0 ? WREN.hair : shade(WREN.hair, 0.86);
          add(oval(c, w * 0.62, step * 0.62, tilt), col, 'hair');
          const u = [Math.sin(tilt * Math.PI / 180), -Math.cos(tilt * Math.PI / 180)];
          (side < 0 ? hi : lo).push(`M${pt([c[0] - u[0] * step * 0.45 - 1, c[1] - u[1] * step * 0.45])} L${pt([c[0] + u[0] * step * 0.45 - 1, c[1] + u[1] * step * 0.45])}`);
          lo.push(`M${pt([c[0] - u[0] * step * 0.38 + 1.4, c[1] - u[1] * step * 0.38])} L${pt([c[0] + u[0] * step * 0.38 + 1.4, c[1] + u[1] * step * 0.38])}`);
        }
      }
      line(hi.join(''), shade(WREN.hair, 1.6), 0.8, { part: 'hair', op: 0.45 });
      line(lo.join(''), shade(WREN.hair, 0.65), 0.6, { part: 'hair', op: 0.4 });
      const [lx, ly] = path[2], [mx2, my2] = path[4];
      line(`M${pt([lx - 5, ly])} Q${pt([lx - 10 + wind * 6, ly + 4])} ${pt([lx - 8 + wind * 9, ly + 11])}`, shade(WREN.hair, 1.3), 0.5, { part: 'hair', op: 0.6 });
      line(`M${pt([mx2 + 5, my2])} Q${pt([mx2 + 9 + wind * 6, my2 + 3])} ${pt([mx2 + 8 + wind * 9, my2 + 8])}`, shade(WREN.hair, 1.3), 0.5, { part: 'hair', op: 0.5 });
    }
    const [tx, ty] = path[n - 1];
    add(rrect(tx - 4, ty + step * 0.45, 8, 4, 1.5), WREN.tee, 'hair');
    add(`M${pt([tx - 4, ty + step * 0.45 + 4])} Q${pt([tx, ty + step * 0.45 + 15])} ${pt([tx + 4, ty + step * 0.45 + 4])}Z`, WREN.hair, 'hair');
  };

  if (P.skis === 'feet' && crop !== 'bust') for (const L of legs) {
    const x = L.ank[0], y = footY(L);
    add(`M${pt([x - 10, y - 5])} H${f1(x + 10)} L${pt([x + 13, y + 13])} Q${pt([x, y + 18])} ${pt([x - 13, y + 13])}Z`, WREN.ski, 'ski');
    add(`M${pt([x - 12.5, y + 10.5])} Q${pt([x, y + 15])} ${pt([x + 12.5, y + 10.5])} L${pt([x + 13, y + 13])} Q${pt([x, y + 18])} ${pt([x - 13, y + 13])}Z`, shade(WREN.ski, 1.7), 'ski', { flat: true });
    line(`M${pt([x, y - 2])} L${pt([x, y + 12])}`, skiTone, 1.8, { part: 'ski' });
  }

  const drawLeg = L => {
    if (crop === 'bust' && !P.legsFront) return;
    const far = bt && Math.sign(bt) === L.s, dim = far ? 0.9 : 1;
    const thighP = lerp(L.hip, L.knee, 0.42), calfP = lerp(L.knee, L.ank, 0.32);
    const out = [L.s * 1.6, 0];
    const js = [L.hip, [thighP[0] + out[0], thighP[1]], L.knee, [calfP[0] + out[0] * 0.6, calfP[1]], L.ank];
    if (W.pants) {
      const legD = limb(js, [B.legw + 9, B.legw + 7.5, B.legw + 4.5, B.legw + 6, B.legw + 6]);
      clips.legs.push(legD);
      add(legD, shade(WREN.pants, dim), 'pants');
      const kx = L.knee[0], ky = L.knee[1];
      line(`M${pt([kx - 5, ky - 2])} Q${pt([kx, ky + 2])} ${pt([kx + 5, ky - 1])}`, shade(WREN.pants, 0.72), 1.1, { part: 'pants', op: 0.55 });
      line(smooth([[L.hip[0] + L.s * (B.legw / 2 + 2), L.hip[1] + 6], [thighP[0] + L.s * (B.legw / 2 + 4), thighP[1]], [L.knee[0] + L.s * (B.legw / 2 + 1.5), L.knee[1]], [L.ank[0] + L.s * (B.legw / 2 + 2.5), L.ank[1] - 4]], false), shade(WREN.pants, 0.8), 1, { part: 'pants', op: 0.5 });
    } else {
      add(limb(js, [B.legw + 1, B.legw, B.legw - 3, B.legw - 2, B.legw - 6]), WREN.skin, 'skin');
      add(rrect(L.ank[0] - (B.legw - 3) / 2, L.ank[1] - 12, B.legw - 3, 9, 3), '#f3efe6', 'sock');
    }
    if (W.knees) add(ell(L.knee[0], L.knee[1], (B.legw + 4) / 2, 10), WREN.knee, 'knee');
    const bx = L.ank[0], by = footY(L), col = shade(W.classic ? '#2f3238' : W.boots ? WREN.boot : WREN.rental, dim);
    const tilt = L.lift ? L.s * -3 : 0;
    const B0 = p => rot(p, [bx, by], tilt);
    add(smooth([B0([bx - 9.5, by - bootH]), B0([bx + 9.5, by - bootH]), B0([bx + 11, by - 14]), B0([bx + 13, by - 4]), B0([bx + 9, by - 1]), B0([bx - 9, by - 1]), B0([bx - 13, by - 4]), B0([bx - 11, by - 14])]), col, 'boot');
    for (let k = 0; k < 2; k++) line(`M${pt(B0([bx - 8, by - bootH + 8 + k * 9]))} L${pt(B0([bx + 9, by - bootH + 7 + k * 9]))}`, shade(col, 0.6), 1.8, { part: 'boot' });
    if (FN.cloth) for (let k = 0; k < 2; k++) {
      add(rrect(...B0([bx + 3.5, by - bootH + 5.5 + k * 9]), 4.5, 2.6, 0.8), '#b9bec6', 'boot', { flat: true, op: 0.9 });
      line(`M${pt(B0([bx - 7.5, by - bootH + 3]))} Q${pt(B0([bx - 9.5, by - 16]))} ${pt(B0([bx - 9, by - 8]))}`, '#ffffff', 1.2, { part: 'boot', op: 0.22 });
    }
    add(rrect(bx - 12, by - 4, 24, 4, 2), shade(col, 0.55), 'boot');
  };
  const legOrder = bt > 0 ? [legs[1], legs[0]] : [legs[0], legs[1]];
  const drawLegs = () => legOrder.forEach(drawLeg);
  if (!P.legsFront) drawLegs();
  if (W.pants) add(smooth([J(-B.waist / 2 + 2, 20), J(B.waist / 2 - 2, 20), J(B.hw / 2 - 1, -6), J(B.hw * 0.3, -20), J(0, -14), J(-B.hw * 0.3, -20), J(-B.hw / 2 + 1, -6)]), WREN.pants, 'pants');
  else add(smooth([J(-B.hw / 2, 18), J(B.hw / 2, 18), J(B.hw / 2 + 5, -18), J(4, -18), J(0, -8), J(-4, -18), J(-B.hw / 2 - 5, -18)]), WREN.shorts, 'shorts');

  if (farArm && !(mitt && farArm === (mitt.s < 0 ? armL : armR))) drawArm(farArm, P.open === (farArm.s < 0 ? 'L' : 'R'));
  if (FN.shadow && W.jacket && !P.legsFront) add(smooth([J(-(B.hw / 2 + 4), -6), J(0, -12), J(B.hw / 2 + 4, -6), J(B.hw / 2 + 2, -20), J(0, -25), J(-(B.hw / 2 + 2), -20)]), DARK, 'shadow', { flat: true, op: 0.24, clip: 'legs' });
  const topC = W.jacket ? WREN.jacket : WREN.tee;
  const half = B.sw / 2 * (1 + breath * 0.012), wa = B.waist / 2, hemY = W.jacket ? -12 : 10, hemW = W.jacket ? B.hw / 2 + 5 : B.hw / 2 + 1;
  const hemD = s => wind ? wind * (s * wind > 0 ? 2 : 0.8) + Math.abs(wind) * 0.9 * Math.sin(wt * 8.7 + s) : 0;
  const torso = [
    J(-B.hr * 0.72, T + B.neck - 1), J(-half + 7, T + 3 + sU), J(-half - 1, T - 7 + sU), J(-half + 2, T - 30),
    J(-wa, T * 0.36), J(-hemW + hemD(-1), hemY + 3), J(0, hemY - 2), J(hemW + hemD(1), hemY + 3), J(wa, T * 0.36),
    J(half - 2, T - 30), J(half + 1, T - 7 + sU), J(half - 7, T + 3 + sU), J(B.hr * 0.72, T + B.neck - 1),
  ];
  add(smooth(torso), topC, 'top');
  clips.torso.push(smooth(torso));
  if (W.jacket) {
    line(smooth([J(1, T + B.neck - 3), J(1, T * 0.5), J(1, hemY + 1)], false), shade(WREN.jacket, 0.6), 1.5, { part: 'top' });
    add(smooth([J(-hemW - 1 + hemD(-1), hemY + 9), J(0, hemY + 5), J(hemW + 1 + hemD(1), hemY + 9), J(hemW + hemD(1), hemY + 2), J(0, hemY - 3), J(-hemW + hemD(-1), hemY + 2)]), shade(WREN.jacket, 0.82), 'top');
    for (const fy of [0.78, 0.56, 0.34]) {
      const w = fy > 0.5 ? half - 2 : wa + 2;
      if (FN.cloth) {
        line(smooth([J(-w + 3, T * fy + 2.4), J(0, T * fy - 0.4), J(w - 3, T * fy + 2.4)], false), shade(WREN.jacket, 0.62), 3.4, { part: 'top', op: 0.3 });
        line(smooth([J(-w + 5, T * fy - 4.6), J(-w * 0.2, T * fy - 7.2), J(w * 0.4, T * fy - 6.8)], false), mix(shade(WREN.jacket, 1.45), '#fff1dc', 0.15), 4, { part: 'top', op: 0.14 });
      }
      line(smooth([J(-w, T * fy), J(0, T * fy - 2.5), J(w, T * fy)], false), shade(WREN.jacket, 0.74), 1.1, { part: 'top', op: 0.55 });
    }
    if (FN.cloth) line(smooth([J(-half + 6, T - 6), J(-half * 0.3, T - 2), J(half * 0.2, T - 3)], false), mix(shade(WREN.jacket, 1.45), '#fff1dc', 0.15), 4, { part: 'top', op: 0.14 });
    const fs = bt ? Math.sign(bt) : 1;
    add(smooth([J(fs * (half - 9), T - 2), J(fs * (half + 1), T - 9), J(fs * (half - 1), T - 30), J(fs * wa, T * 0.36), J(fs * hemW, hemY + 3), J(fs * (hemW - 9), hemY + 2), J(fs * (wa - 7), T * 0.4), J(fs * (half - 9), T - 28)]), shade(WREN.jacket, 0.7), 'top', { flat: true, soft: true, op: 0.35 });
    const sideIn = P.hip[1] > 0 ? 1 : -1;
    for (let k = 0; k < 2; k++) line(smooth([J(sideIn * (wa - 2), T * 0.42 + k * 7), J(sideIn * (wa - 9), T * 0.4 + k * 7 - 1)], false), shade(WREN.jacket, 0.7), 1.1, { part: 'top', op: 0.5 });
    add(smooth([J(-B.hr * 0.78, T + 2), J(-B.hr * 0.7, T + B.neck + 6), J(0, T + B.neck + 3), J(B.hr * 0.7, T + B.neck + 6), J(B.hr * 0.78, T + 2), J(0, T - 4)]), shade(WREN.jacket, 1.12), 'top');
    if (o.emblem) {
      const [ex, ey] = J(B.sw * 0.27, T - 18);
      add(ell(ex, ey, 4.4, 3.4), WREN.stripe, 'emblem');
      add(`M${pt([ex + 3, ey - 1])} L${pt([ex + 8, ey - 7])} L${pt([ex + 5, ey + 1])}Z`, WREN.stripe, 'emblem');
      add(ell(ex - 4, ey - 2.4, 2.3, 2.1), WREN.stripe, 'emblem');
      add(`M${pt([ex - 6.1, ey - 2.8])} L${pt([ex - 8.6, ey - 2])} L${pt([ex - 6.1, ey - 1.4])}Z`, WREN.lamp, 'emblem');
    }
  } else {
    add(smooth([J(-10, T + 3), J(0, T - 7), J(10, T + 3)], false), 'none', 'top', { strokeOnly: shade(WREN.tee, 0.72), sw: 2 });
  }

  if (P.skis === 'shoulder') {
    const rest = J(half - 9, T + 4), hd = armR.hd, dx = hd[0] - rest[0], dy = hd[1] - rest[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const lo = [hd[0] + ux * 58, hd[1] + uy * 58], hi = [rest[0] - ux * (age === 'kid' ? 86 : 112), rest[1] - uy * (age === 'kid' ? 86 : 112)];
    top = Math.min(top, hi[1] - 10);
    for (const k of [-5, 5]) {
      const ox = -uy * k, oy = ux * k;
      add(limb([[lo[0] + ox, lo[1] + oy], [hi[0] + ox, hi[1] + oy]], [9, 9]), WREN.ski, 'ski');
      add(ell(hi[0] + ox - ux * 2, hi[1] + oy - uy * 2, 5, 5), shade(WREN.ski, 1.25), 'ski');
      line(`M${pt([lo[0] + ox - ux * 4, lo[1] + oy - uy * 4])} L${pt([hi[0] + ox + ux * 6, hi[1] + oy + uy * 6])}`, skiTone, 1.6, { part: 'ski' });
    }
  }
  if (W.poles && polesInFront) drawPoles();

  function drawArm(A, open) {
    const { sh, el, hd } = A;
    const fx = hd[0] - el[0], fy = hd[1] - el[1], fl = Math.hypot(fx, fy) || 1, ux = fx / fl, uy = fy / fl;
    const wrist = [hd[0] - ux * 6, hd[1] - uy * 6];
    if (W.jacket) {
      const far = A === farArm, upP = lerp(sh, el, 0.4), foP = lerp(el, wrist, 0.35);
      if (FN.shadow && !far) add(limb([sh, upP, el, foP, wrist].map(p => [p[0] + 2.6, p[1] + 3.2]), [B.arm + 7, B.arm + 6, B.arm + 3.5, B.arm + 4, B.arm + 2.5]), DARK, 'shadow', { flat: true, op: 0.2, clip: 'torso' });
      add(limb([sh, upP, el, foP, wrist], [B.arm + 8, B.arm + 6.5, B.arm + 3.5, B.arm + 4, B.arm + 2.5]), shade(WREN.jacket, far ? 0.86 : 1), 'top');
      if (FN.cloth) line(`M${pt(lerp(sh, el, 0.08))} Q${pt([lerp(sh, el, 0.5)[0] - 2.5, lerp(sh, el, 0.5)[1]])} ${pt(lerp(sh, el, 0.85))}`, mix(shade(WREN.jacket, 1.45), '#fff1dc', 0.15), 3, { part: 'top', op: far ? 0.08 : 0.16 });
      const ax0 = el[0] - sh[0], ay0 = el[1] - sh[1], al0 = Math.hypot(ax0, ay0) || 1, b0 = lerp(sh, el, 0.5), bw = (B.arm + 6) / 2;
      line(`M${pt([b0[0] - ay0 / al0 * bw, b0[1] + ax0 / al0 * bw])} Q${pt([b0[0] + ax0 / al0 * 2, b0[1] + ay0 / al0 * 2])} ${pt([b0[0] + ay0 / al0 * bw, b0[1] - ax0 / al0 * bw])}`, shade(WREN.jacket, 0.74), 1, { part: 'top', op: 0.5 });
      const ex = el[0], ey = el[1], ax = (sh[0] + wrist[0]) / 2 - ex, ay = (sh[1] + wrist[1]) / 2 - ey, al = Math.hypot(ax, ay) || 1;
      if (al > 3) line(`M${pt([ex + ax / al * 3 - uy * 3, ey + ay / al * 3 + ux * 3])} Q${pt([ex + ax / al * 5, ey + ay / al * 5])} ${pt([ex + ax / al * 3 + uy * 3, ey + ay / al * 3 - ux * 3])}`, shade(WREN.jacket, 0.68), 1.1, { part: 'top', op: 0.6 });
    } else {
      add(limb([sh, el, wrist], [B.arm - 1, B.arm - 3, B.arm - 4]), WREN.skin, 'skin');
      add(limb([sh, lerp(sh, el, 0.45)], [B.arm + 4, B.arm + 3]), WREN.tee, 'top');
    }
    if (W.gloves) {
      const c = [hd[0] + ux * 1.5, hd[1] + uy * 1.5], a = Math.atan2(uy, ux) * 180 / Math.PI - 90;
      add(oval(c, 6.8, 8.8, a), WREN.glove, 'glove');
      const ts = open ? A.s : -A.s, th = [c[0] - uy * ts * 6.5 * -1, c[1] + ux * ts * 6.5 * -1];
      add(limb([lerp(c, th, 0.25), [th[0] - ux * 3, th[1] - uy * 3]], [5.2, 4.2]), WREN.glove, 'glove');
      add(limb([[wrist[0] - ux * 3, wrist[1] - uy * 3], [wrist[0] + ux * 2, wrist[1] + uy * 2]], [B.arm + 4, B.arm + 4]), shade(WREN.jacket, 0.9), 'glove');
      if (FN.cloth) {
        line(`M${pt([wrist[0] + ux * 3 - uy * 5.5, wrist[1] + uy * 3 + ux * 5.5])} L${pt([wrist[0] + ux * 3 + uy * 5.5, wrist[1] + uy * 3 - ux * 5.5])}`, shade(WREN.glove, 1.6), 0.9, { part: 'glove', op: 0.55 });
        line(`M${pt([c[0] + ux * 6 - uy * 3, c[1] + uy * 6 + ux * 3])} Q${pt([c[0] + ux * 8.4, c[1] + uy * 8.4])} ${pt([c[0] + ux * 6 + uy * 3, c[1] + uy * 6 - ux * 3])}`, shade(WREN.glove, 0.55), 0.9, { part: 'glove', op: 0.7 });
        add(oval([c[0] - 2.2 - ux, c[1] - 2.4 - uy], 1.6, 3.4, a + 20), '#ffffff', 'glove', { flat: true, op: 0.18 });
      }
    } else add(ell(hd[0], hd[1] + 2, 5, 6), WREN.skin, 'skin');
    top = Math.min(top, hd[1] - 12);
  }
  const lifted = mitt ? (mitt.s < 0 ? armL : armR) : null;
  const arms = () => { for (const A of [armL, armR]) if (A !== farArm && A !== lifted) drawArm(A, P.open === (A.s < 0 ? 'L' : 'R')); };
  if (P.legsFront) drawLegs();
  if (!P.front) arms();

  g = 'head';
  add(rrect(cx - 6.5, neckY - 8, 13, B.neck + 14, 5), shade(WREN.skin, 0.88), 'skin');
  if (FN.shadow) add(ell(cx + 1.5, chin + 1.5, 7.5, 4), shade(WREN.skin, 0.58), 'shadow', { flat: true, op: 0.5 });
  g = '';
  if (FN.cloth && W.jacket) {
    add(smooth([J(-B.hr * 0.8, T + 1), J(-B.hr * 0.76, T + B.neck * 0.78), J(0, T + B.neck * 0.52), J(B.hr * 0.76, T + B.neck * 0.78), J(B.hr * 0.8, T + 1), J(0, T - 4)]), shade(WREN.jacket, 1.12), 'collar');
    line(smooth([J(1, T + B.neck * 0.52), J(1, T - 3)], false), shade(WREN.jacket, 0.6), 1.5, { part: 'top' });
  }
  braid();
  g = 'head';
  const yaw = turn * (0.56 + (P.far || 0) * 1.6), pitch = Math.max(-1, Math.min(1, M.nod || 0)) * 0.32;
  const sY = Math.sin(yaw), cY = Math.cos(yaw), sP = Math.sin(pitch), cP = Math.cos(pitch);
  const spin = (x, y, z) => { const z1 = z * cY - x * sY; return [cx + x * cY + z * sY, headCY + y * cP - z1 * sP, z1 * cP + y * sP]; };
  const FR = [B.hr * 1.04, B.hry * 1.12, B.hr * 0.93];
  const on = (x, y, out = 0) => spin(x, y, FR[2] * Math.sqrt(Math.max(0, 1 - (x / FR[0]) ** 2 - (y / FR[1]) ** 2)) + out);
  const round = (a, y, r) => spin(Math.sin(a) * r, y, Math.cos(a) * r);
  const wide = (x, y) => Math.max(0.12, (on(x + 1, y)[0] - on(x - 1, y)[0]) / 2);
  const spot = (x, y, rx, ry, col, part, more, out = 0) => { const p = on(x, y, out); add(ell(p[0], p[1], rx * wide(x, y), ry), col, part, more); };
  const PI = Math.PI, HALF = PI / 2, domeR = B.hr + 5, domeH = B.hry + 9.5;
  const F = { ...FACE_REST, ...(FACE_OF[mood] || {}), ...(M.face || {}) };

  const nearEar = yaw > 0 ? -1 : 1, came = Math.min(1, Math.max(0, (Math.abs(yaw) - 0.05) / 0.14));
  const ear = (s, op) => { const p = round(s * 1.58, 3, B.hr + 0.5); add(ell(p[0], p[1], 3.2 + Math.max(0, Math.cos(s * 1.58 + yaw)) * 1.6, 5.8), shade(WREN.skin, 0.95), 'skin', op < 1 ? { op: f2(op) } : {}); };
  if (W.helmet) {
    for (const s of [-1, 1]) { const p = round(s * 2.2, 8, B.hr * 0.9); add(ell(p[0], p[1], 7, 11), shade(WREN.hair, 0.8), 'hair'); }
    const bk = [-1, -0.5, 0, 0.5, 1].map(k => round(PI + k * HALF - yaw, 2, domeR - 1.2));
    add(`M${pt([cx + domeR * 0.84, headCY - 17])} L${pt([cx - domeR * 0.84, headCY - 17])} L${pt([cx - domeR + 1.4, headCY - 6])} L${bk.reverse().map(pt).join(' L')} L${pt([cx + domeR - 1.4, headCY - 6])}Z`, shade(WREN.helmet, 0.34), 'lining', { flat: true });
  }
  ear(-1, 1); ear(1, 1);
  const puff = F.cp * 1.9;
  const edge = (x, y, z) => { const far = Math.sign(x) === Math.sign(yaw), p = spin(x, y, z); return far ? [cx + x * 0.985 + z * sY * 0.32 + (1 - cY) * x * 0.02, p[1]] : [p[0], p[1]]; };
  const chinY = B.hry + F.mo * 1.5;
  const outline = [spin(0, -B.hry, 0), edge(B.hr * 0.82, -B.hry * 0.82, 0), edge(B.hr, -2, 1), edge(B.hr * 0.86 + puff, B.hry * 0.55, 5), spin(B.hr * 0.3, chinY - 2, 11), spin(0, chinY, 12), spin(-B.hr * 0.3, chinY - 2, 11), edge(-B.hr * 0.86 - puff, B.hry * 0.55, 5), edge(-B.hr, -2, 1), edge(-B.hr * 0.82, -B.hry * 0.82, 0)];
  add(smooth(outline), WREN.skin, 'face');
  if (came > 0) ear(nearEar, came);
  { const p = on(-Math.sign(turn || 1) * B.hr * 0.6, B.hry * 0.5); add(ell(p[0], p[1], B.hr * 0.35, B.hry * 0.25), shade(WREN.skin, 0.82), 'face', { soft: true, flat: true, op: 0.35 }); }

  const wf = wind ? wind * 2.4 + Math.abs(wind) * 1.4 * Math.sin(wt * 9.1) : 0;
  if (!W.helmet) {
    const h = (x, y, z = 0) => pt(spin(x, y, z)), k = 0.55;
    add(`M${h(-B.hr - 2, 4)} Q${h(-B.hr - 3, -B.hry - 4)} ${h(0, -B.hry - 3, 4)} Q${h(B.hr + 3, -B.hry - 4)} ${h(B.hr + 2, 4)} Q${h(B.hr - 3, -8, 8)} ${h(5, 9 - B.hry, 15 * k)} Q${h(1, 6 - B.hry, 12 * k)} ${h(0, 3 - B.hry, 10 * k)} Q${h(-1, 6 - B.hry, 12 * k)} ${h(-5, 9 - B.hry, 15 * k)} Q${h(-B.hr + 3, -8, 8)} ${h(-B.hr - 2, 4)}Z`, WREN.hair, 'hair');
    for (const s of [-1, 1]) line(`M${h(s * 9, 2 - B.hry, 6)} Q${h(s * 16, 8 - B.hry, 6)} ${h(s * (B.hr - 1), -2, 4)}`, shade(WREN.hair, 1.35), 1.1, { part: 'hair', op: 0.6 });
  } else {
    for (const s of [-1, 1]) {
      const v = Math.cos(s * 1.15 + yaw); if (v < 0.02) continue;
      const h = (a, y, r = B.hr + 1, dx = 0) => { const p = round(s * a, y, r); return pt([p[0] + dx, p[1]]); };
      add(`M${h(1.4, -10)} Q${h(1.45, 4, B.hr + 2, wf * 0.5)} ${h(1.16, 11, B.hr, wf)} Q${h(1.02, 0, B.hr, wf * 0.5)} ${h(0.86, -11, B.hr)}Z`, WREN.hair, 'hair');
      if (FN.face) for (const k of [0, 1, 2]) line(`M${h(0.95 + k * 0.13, -9)} Q${h(1.16 + k * 0.1, 1, B.hr + 1, wf * 0.5)} ${h(1.1 + k * 0.08, 9 + k, B.hr + 1, wf * (0.8 + k * 0.1))}`, k === 1 ? shade(WREN.hair, 1.55) : shade(WREN.hair, k ? 1.25 : 0.75), k === 1 ? 0.7 : 0.6, { part: 'hair', op: s < 0 ? 0.8 : 0.45 });
    }
  }

  const eyeL = 2.5, eyeDX = B.hr * 0.4, mouthL = B.hry * 0.6;
  const LIT = '#fff2e2';
  const gogK = W.goggles ? Math.max(0, Math.min(1, M.gogg != null ? M.gogg : mood === 'focus' ? 1 : 0)) : 0;
  const goggleDown = gogK > 0.97;
  if (FN.face) {
    const fr = outline;
    add(smooth([on(B.hr * 0.3, 7 - B.hry), fr[2], fr[3], fr[4], on(B.hr * 0.42, B.hry * 0.42), on(B.hr * 0.6, -2)]), shade(WREN.skin, 0.84), 'face', { soft: true, op: 0.26 });
    spot(-B.hr * 0.3, -9, B.hr * 0.42, 4.2, LIT, 'face', { soft: true, op: 0.45 });
    spot(-B.hr * 0.5, eyeL + 6.5 - F.es * 0.8, 4.2 + F.cp, 2.2 + F.cp * 1.2, LIT, 'face', { soft: true, op: 0.35 + F.cp * 0.2 });
    spot(-1, chinY - 3, 4, 1.8, LIT, 'face', { soft: true, op: 0.3 });
  }
  const rimY = -B.hry * 0.5;
  if (FN.shadow && W.helmet) spot(1.5, rimY + 3.6, B.hr * 0.86, 2.4, shade(WREN.skin, 0.66), 'face', { soft: true, op: 0.3 });
  for (const s of [-1, 1]) spot(s * B.hr * 0.52, eyeL + 9 - F.es * 0.9, 4.8 + F.cp, 3 + F.cp, WREN.cheek, 'cheek', { op: f2(Math.min(0.8, (FN.face ? 0.42 : 0.34) + F.ch * 0.26)), soft: true });
  if (age !== 'grown') {
    if (FN.face) for (const [dx, dy, r, op] of FRECKLES) { const p = on(dx, eyeL + dy, 0.2); if (p[2] > 2) add(ell(p[0], p[1], r * wide(dx, dy), r * 0.9), shade(WREN.skin, 0.6), 'freckle', { flat: true, op }); }
    else for (const [dx, dy, r] of [[-9, 6.5, 0.75], [-6, 8.5, 0.6], [-11, 9.5, 0.65], [9, 6.5, 0.75], [6, 8.5, 0.6], [11, 9.5, 0.65]]) { const p = on(dx, eyeL + dy); add(ell(p[0], p[1], r, r), shade(WREN.skin, 0.7), 'freckle', { op: 0.75 }); }
  }
  {
    const N = (x, y) => on(x, eyeL + y - (y > 6 ? F.ns * 0.9 : 0), 0.4 + 4.6 * Math.max(0, Math.min(1, y / 9.4)) * (y > 11 ? 0.5 : 1));
    const np = (x, y) => pt(N(x, y)), no = (x, y, rx, ry) => { const p = N(x, y); return ell(p[0], p[1], rx, ry); };
    add(no(0.8, 12.3, 3.2, 1), shade(WREN.skin, 0.7), 'face', { flat: true, op: 0.25 });
    add(smooth([N(1, -1.5), N(2.6, 5), N(3.6, 9.2), N(1.6, 8.6), N(0.8, 4.5)]), shade(WREN.skin, 0.8), 'face', { flat: true, op: 0.32 });
    if (yaw < -0.16) line(`M${np(-0.9, 0)} Q${np(-1.6, 5)} ${np(-2.2, 8)}`, shade(WREN.skin, 0.72), 0.8, { part: 'face', op: f2(Math.min(0.5, (-yaw - 0.16) * 1.6)) });
    line(`M${np(-0.7, 0.5)} Q${np(-1.3, 5.5)} ${np(-0.7, 8)}`, mix(WREN.skin, LIT, 0.5), 1.2, { part: 'face', op: 0.4 });
    add(no(0.2, 9.4, 2.7, 2), WREN.skin, 'face', { flat: true });
    add(no(1.2, 10, 1.8, 1.3), shade(WREN.skin, 0.9), 'face', { flat: true, op: 0.6 });
    add(no(-0.5, 8.8, 0.7, 0.45), '#fff6ee', 'face', { flat: true, op: 0.45 });
    for (const s of [-1, 1]) {
      const w = 1 + F.ns * 0.15;
      line(`M${np(s * 2.9 * w, 8.2)} Q${np(s * 4 * w, 10.4)} ${np(s * 2.3, 11)}`, shade(WREN.skin, 0.7), 0.8, { part: 'face', op: s > 0 ? 0.6 : 0.35 });
      add(no(s * 1.5, 10.9, 0.75, 0.42), shade(WREN.skin, 0.5), 'face', { flat: true, op: 0.45 });
      if (F.ns > 0.05) line(`M${np(s * 1.2, 0.6)} Q${np(s * 2.6, 1.6)} ${np(s * 2.9, 3.4)}M${np(s * 0.8, 2.6)} Q${np(s * 1.9, 3.3)} ${np(s * 2.2, 4.8)}`, shade(WREN.skin, 0.72), 0.6, { part: 'face', op: f2(0.6 * F.ns) });
    }
  }
  if (!goggleDown) {
    const shut = Math.min(1, Math.max((M.blink || 0) * 1.15, (M.squint || 0) * 0.55));
    const lookY = Math.max(-1.3, Math.min(1.3, F.ly)), lk = F.lx != null ? F.lx : turn * 0.9 + (M.look || 0);
    for (const s of [-1, 1]) {
      const one = Math.max(0, Math.min(1, s < 0 ? F.el : F.er)), c = on(s * eyeDX, eyeL), far = wide(s * eyeDX, eyeL);
      const op = Math.max(0, F.eo * (1 - shut) * (1 - one)), sm = Math.max(0, Math.min(1, F.es + one * 0.55));
      const r = 2.9 * (1 + Math.max(0, F.eo - 1) * 1.2);
      const ex = c[0], eyeY = c[1], w = r * 1.35 * far;
      const L = [ex - w, eyeY + 0.4], R = [ex + w, eyeY + 0.2], base = eyeY + 0.3;
      const shutY = base + r * 0.35 * (1 - sm) - r * 0.7 * sm;
      const upY = shutY - op * r * (1.55 - Math.max(0, lookY) * 0.45 - Math.min(0, lookY) * 0.12) * (1 - 0.35 * sm), loY = shutY + op * r * 0.55 * (1 - 0.5 * sm);
      const ctl = y => [ex, 2 * y - (L[1] + R[1]) / 2];
      const upper = `M${pt(L)} Q${pt(ctl(upY))} ${pt(R)}`, open = op > 0.04;
      if (op > 0.1) line(`M${pt([L[0] + 0.6, L[1] - r * 0.5])} Q${pt(ctl(upY - 1.9 + r * 0.25))} ${pt([R[0] - 0.4, R[1] - r * 0.55])}`, shade(WREN.skin, 0.76), 0.7, { part: 'eye', op: f2(0.3 * Math.min(1, (op - 0.1) * 1.6)) });
      if (open) {
        const hole = `${upper} Q${pt(ctl(loY))} ${pt(L)}Z`;
        clips.eye.push(hole);
        add(hole, '#f6efe6', 'eye', { flat: true });
        const ix = ex + Math.max(-1.75, Math.min(1.75, lk + (F.cross || 0) * -s * 1.5)) * far, iy = base - r * 0.08 - sm * r * 0.25 + lookY * 1.15;
        add(ell(ix, iy, r * 0.8 * far, r * 0.8), `url(#${id}iris)`, 'eye', { flat: true, clip: 'eye' });
        add(ell(ix, iy, r * 0.38 * far, r * 0.38), '#1d140f', 'eye', { flat: true, clip: 'eye' });
        add(ell(ix - 0.9 * far, iy - 0.9, 0.8 * far, 0.8), '#ffffff', 'eye', { flat: true, clip: 'eye' });
        add(ell(ix + far, iy + 1, 0.4 * far, 0.4), '#ffffff', 'eye', { flat: true, clip: 'eye', op: 0.6 });
        add(ell(ex, upY + r * 0.15, w * 1.05, r * 0.5), '#8f7462', 'eye', { flat: true, clip: 'eye', op: 0.3 });
        line(`M${pt([L[0] + 0.8, L[1] + 0.2])} Q${pt(ctl(loY + 0.5))} ${pt([R[0] - 0.6, R[1] + 0.2])}`, shade(WREN.skin, 0.7), 0.7, { part: 'eye', op: f2(0.35 * Math.min(1, op * 2)) });
      }
      line(upper, '#33241b', 1.25, { part: 'eye' });
      const oe = s < 0 ? L : R;
      line(`M${pt([oe[0] - s * 1.2 * far, oe[1] - 0.5])} Q${pt([oe[0] + s * 0.6 * far, oe[1] - 0.8])} ${pt([oe[0] + s * 1.4 * far, oe[1] - 1.3])}`, '#33241b', 0.6, { part: 'eye', op: 0.8 });
      if (sm > 0.05) line(`M${pt([L[0] + 0.3, L[1] + 2.4])} Q${pt(ctl(loY + 2.2))} ${pt([R[0] - 0.3, R[1] + 2.2])}`, shade(WREN.skin, 0.74), 0.8, { part: 'eye', op: f2(0.45 * sm) });
      const up = (s < 0 ? F.bl : F.br) * 1.0, b = (x, y) => pt(on(s * x, y));
      const iy0 = -5 - up - F.bt * 1.5, my = -7.6 - up * 1.1 - F.bt * 0.2, oy = -5.2 - up * 0.7 + F.bt * 0.5;
      add(`M${b(3.7, iy0 + 0.7)} Q${b(8.6, my + 0.6)} ${b(13.4, oy)} Q${b(8.8, my - 1.5)} ${b(3.9, iy0 - 1)}Z`, shade(WREN.hair, 0.86), 'brow', { flat: true, op: FN.face ? 0.82 : 0.9 });
      if (F.bt < -0.4) line(`M${b(1.3, -4.6 - up)} Q${b(1.7, -3.2 - up)} ${b(1.4, -1.8)}`, shade(WREN.skin, 0.74), 0.6, { part: 'face', op: f2(Math.min(0.5, -F.bt * 0.4)) });
    }
  }
  const mouthAt = (x, y, out = 0) => on(x + F.mx * 1.5, mouthL + y, 0.8 + F.mp * 1.8 + out);
  {
    const yw = M.yawn || 0, tg = M.tongue || 0;
    const mo = Math.max(0, Math.min(1, Math.max(F.mo, yw * 0.95, tg * 0.42))), nar = Math.max(yw, tg), mw = F.mw * (1 - nar) - 2.6 * nar, ms = F.ms * (1 - nar), press = F.pr * (1 - nar);
    const W0 = Math.max(1.7, (age === 'kid' ? 5.6 : 6.2) + mw + ms * 0.9), rd = Math.max(0, Math.min(1, -mw / 3)) * Math.min(1, 0.15 + mo * 2.5);
    const q = (x, y) => pt(mouthAt(x, y)), cy = s => 0.2 - ms * 1.75 - s * (F.mx * 1.1 + 0.3);
    const mid = ms * 1.35 + (1 - Math.abs(ms)) * 0.35;
    const yU = mid - mo * (mid * 0.75 + rd * 2.6), yLo = mid + mo * (5 - rd * 0.6);
    const k = 0.5 + 0.44 * rd, hy = (ym, s) => (ym - 0.125 * (cy(-1) + cy(1))) / 0.75 + (cy(s) - (cy(-1) + cy(1)) / 2) * 0.12;
    const run = (ym, w = W0, dy = 0) => `C${q(-w * k, hy(ym, -1) + dy)} ${q(w * k, hy(ym, 1) + dy)} ${q(w, cy(1) + dy)}`;
    const back = (ym, w = W0, dy = 0) => `C${q(w * k, hy(ym, 1) + dy)} ${q(-w * k, hy(ym, -1) + dy)} ${q(-w, cy(-1) + dy)}`;
    const Lc = q(-W0, cy(-1));
    if (mo > 0.02) {
      const hole = `M${Lc} ${run(yU)} ${back(yLo)}Z`;
      clips.mouth.push(hole);
      add(hole, '#4a1d20', 'mouth', { flat: true });
      if (mo > 0.25) { const p = mouthAt(0, yLo - 0.4); add(ell(p[0], p[1], W0 * 0.62, 1.2 + mo * 1.3), '#c9666d', 'mouth', { flat: true, clip: 'mouth', op: f2(Math.min(0.95, (mo - 0.25) * 4)) }); }
      if (F.mt > 0.02) { const th = Math.min(2.7, (yLo - yU) * 0.55) * F.mt; add(`M${q(-W0, cy(-1) - 1)} ${run(yU, W0, -1)} L${q(W0, cy(1) + th * 0.3)} ${back(yU + th)}Z`, '#f7f1ea', 'mouth', { flat: true, clip: 'mouth' }); }
      if (F.lt > 0.02) add(`M${q(-W0, cy(-1) + 3)} ${run(yLo - 1.5 * F.lt)} ${back(yLo + 2)}Z`, '#ece4db', 'mouth', { flat: true, clip: 'mouth' });
    }
    const tu = (1.55 + F.mp * 0.9) * (1 - press * 0.72) * (1 - 0.35 * Math.max(0, ms) * (0.4 + mo * 0.6)), tl = (2.5 + F.mp * 0.8) * (1 - press * 0.72) * (1 - 0.3 * Math.max(0, ms)), bow = Math.min(1.9, W0 * 0.33), side = 0.5 + 0.42 * rd;
    const pk = yU - tu, cU = s => (cy(s) + pk) / 2 + 0.1 - rd * 0.8;
    add(`M${q(-W0 - 0.3, cy(-1))} Q${q(-W0 * side, cU(-1))} ${q(-bow, pk)} Q${q(-bow * 0.4, pk + 0.1)} ${q(0, pk + 0.75 * (1 - rd * 0.6))} Q${q(bow * 0.4, pk + 0.1)} ${q(bow, pk)} Q${q(W0 * side, cU(1))} ${q(W0 + 0.3, cy(1))} ${back(yU)}Z`, shade(WREN.lip, 0.88), 'mouth', { flat: true, op: 0.88 });
    add(`M${q(-W0 + 0.4, cy(-1) + 0.15)} ${run(yLo, W0 - 0.4)} ${back(yLo + tl, W0 - 0.4)}Z`, mix(WREN.lip, WREN.skin, 0.26), 'mouth', { flat: true, op: 0.92 });
    line(`M${Lc} ${run(yU)}`, shade(WREN.lip, 0.55), mo > 0.05 ? 0.6 : 0.95, { part: 'mouth', op: mo > 0.05 ? 0.55 : 1 });
    if (tl > 1.1) { const p = mouthAt(-0.8, yLo + tl * 0.55); add(ell(p[0], p[1], Math.min(1.7, W0 * 0.34), 0.55), '#fff4ee', 'mouth', { flat: true, op: 0.42 }); }
    { const p = mouthAt(0.5, yLo + tl + 1.4, -1); add(ell(p[0], p[1], 2.8, 0.9), shade(WREN.skin, 0.8), 'face', { flat: true, op: 0.32 }); }
    for (const s of [-1, 1]) {
      const c = Math.max(0, ms - 0.25) * 0.7 + Math.max(0, F.mx * s) * 0.6 + press * 0.3; if (c < 0.05) continue;
      line(`M${q(s * (W0 + 1.1), cy(s) - 1.5)} Q${q(s * (W0 + 2), cy(s) + 0.2)} ${q(s * (W0 + 1), cy(s) + 1.7)}`, shade(WREN.skin, 0.68), 0.75, { part: 'mouth', op: f2(Math.min(0.6, c)) });
    }
    if (tg > 0.02) {
      const t0 = mouthAt(0, yU + 1.2), x = t0[0], a = t0[1], tip = a + 1.8 + tg * 5.4, tw = 2.5 * Math.min(1, tg * 2.5), o1 = f2(Math.min(1, tg * 4));
      add(`M${pt([x - tw, a])} C${pt([x - tw - 0.4, tip - 2.4])} ${pt([x - 1.7, tip])} ${pt([x, tip - 0.2])} C${pt([x + 1.7, tip])} ${pt([x + tw + 0.4, tip - 2.4])} ${pt([x + tw, a])}Z`, '#d47479', 'mouth', { flat: true, op: o1 });
      add(`M${pt([x - tw + 0.6, tip - 1.6])} Q${pt([x, tip + 0.4])} ${pt([x + tw - 0.6, tip - 1.6])} Q${pt([x, tip - 0.6])} ${pt([x - tw + 0.6, tip - 1.6])}Z`, '#b9565e', 'mouth', { flat: true, op: f2(o1 * 0.55) });
      line(`M${pt([x + 0.1, a + 0.8])} Q${pt([x + 0.3, (a + tip) / 2])} ${pt([x, tip - 1.4])}`, '#a8464f', 0.6, { part: 'mouth', op: f2(o1 * 0.7) });
      add(ell(x - 1, a + (tip - a) * 0.42, 0.6, 1.2), '#ffe4e2', 'mouth', { flat: true, op: f2(o1 * 0.5) });
    }
    if (F.tt > 0.03) { const p = mouthAt(W0 * 0.62, (cy(1) + mid) / 2 + 0.5 + F.tt * 0.7, 0.6); add(oval(p, 1.7, 0.5 + F.tt * 1.5, -18), '#d47479', 'mouth', { flat: true }); }
  }

  const clampV = v => Math.max(-HALF, Math.min(HALF, v));
  const domeAt = y => y >= 0 ? domeR : domeR * Math.sqrt(Math.max(0, 1 - (y / domeH) ** 2));
  if (W.helmet) {
    const low = a => { const b = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); return rimY + (6.5 - rimY) * ease((b - 0.5) / 0.6) - 4 * ease((b - 1.12) / 0.5); };
    const rim = []; for (let i = 0; i <= 18; i++) { const v = HALF - i * PI / 18; rim.push(round(v - yaw, low(v - yaw), domeR - 0.8)); }
    const a0 = rim[0], a1 = rim[18], e = 0.5523, X = cx, Y = headCY;
    const curve = smooth(rim, false).replace(/^M\S+ \S+/, '');
    add(`M${pt(a1)} L${pt([X - domeR, Math.min(a1[1], Y)])} C${pt([X - domeR, Y - domeH * e])} ${pt([X - domeR * e, Y - domeH])} ${pt([X, Y - domeH])} C${pt([X + domeR * e, Y - domeH])} ${pt([X + domeR, Y - domeH * e])} ${pt([X + domeR, Math.min(a0[1], Y)])} L${pt(a0)}${curve}Z`, WREN.helmet, 'helmet');
    line(smooth(rim.slice(1, -1), false), shade(WREN.helmet, 0.55), 1.5, { part: 'helmet', op: 0.75 });
    const shell = (x, y) => { const r = domeAt(y), z = Math.sqrt(Math.max(0, r * r - x * x)); return spin(x, y, z); };
    const down = x => [-0.985, -0.9, -0.75, -0.6, -0.45].map(k => shell(x * Math.min(1, domeAt(domeH * k) / 12), domeH * k)).concat([shell(x, rimY - 0.5)]);
    const band = (x0, x1) => `${smooth(down(x0), false)} L${smooth(down(x1).reverse(), false).slice(1)}Z`;
    add(band(-3.4, 3.4), '#f4ead6', 'helmet'); for (const s of [-1, 1]) add(band(s * 4.1, s * 5.3), '#b9402f', 'helmet');
    for (const [a, y0, y1, w] of [[0.62, -29.5, -21, 2], [1.32, -23, -13, 2.1], [2.0, -23, -13, 2.1], [2.6, -23, -13, 2.1]]) for (const s of [-1, 1]) {
      const v = Math.cos(s * a + yaw); if (v < 0.12) continue;
      const kH = B.hry / 25, pA = round(s * a, y0 * kH, domeAt(y0 * kH)), pB = round(s * a, y1 * kH, domeAt(y1 * kH));
      add(limb([pA, pB], [w * 2 * Math.max(0.3, v), w * 2 * Math.max(0.3, v)]), shade(WREN.helmet, 0.62), 'helmet', { op: f2(Math.min(1, (v - 0.12) * 5)) });
    }
    for (const s of [-1, 1]) {
      const v = Math.cos(s * 1.35 + yaw); if (v < -0.15) continue;
      const p0 = round(s * 1.35, 5, domeR - 2), p1 = edge(s * (B.hr * 0.86 + 1 + puff), B.hry * 0.6, 5), p2 = spin(s * 5, chinY + 1.2, 10);
      line(`M${pt(p0)} Q${pt(p1)} ${pt(p2)}`, '#2b2d33', 1.4, { part: 'helmet', op: f2(0.72 * Math.min(1, (v + 0.15) * 4)) });
    }
    if (FN.face) {
      add(oval([cx - domeR * 0.64 + yaw * 1.5, crown + 6], 2.2, 6.5, -38), '#fffaf0', 'helmet', { flat: true, op: 0.4 });
      add(ell(cx - domeR * 0.68 + yaw * 1.5, crown + 2.5, 1.1, 1.1), '#ffffff', 'helmet', { flat: true, op: 0.65 });
    }
  }
  if (W.helmet) {
    const up = M.strand || 0, h = (x, y, d = 0, out = 1) => { const p = on(x, y, out); return pt([p[0] + d, p[1]]); };
    line(`M${h(-11.5, rimY + 1.5)} Q${h(-15.4 + up * 5, -5 - up * 5, wf * 0.5, 1.5 + up * 3)} ${h(-14.4 + up * 7, 2.5 - up * 13, wf * 1.1, 1 + up * 5)}`, shade(WREN.hair, 1.12), 1, { part: 'hair', op: 0.85 });
    line(`M${h(-10.6, rimY + 1.2)} Q${h(-14.2 + up * 5, -7 - up * 4, wf * 0.4, 1.5 + up * 3)} ${h(-15.3 + up * 7, -1.5 - up * 10, wf * 0.9, 1 + up * 5)}`, WREN.hair, 0.8, { part: 'hair', op: 0.8 });
  }
  if (W.goggles) {
    const up0 = W.helmet ? -B.hry * 0.86 : -B.hry * 0.68, gy = up0 + (eyeL - up0) * gogK, gr = B.hr + 4.6, half = 1.18, gh = 8.4;
    const back = W.helmet ? -B.hry * 0.62 : -B.hry * 0.5;
    for (const s of [-1, 1]) {
      const t = [], b = [], n = 9; let shown = 0;
      for (let i = 0; i <= n; i++) {
        const a = s * (half - 0.12 + (PI - half) * i / n), v = Math.atan2(Math.sin(a + yaw), Math.cos(a + yaw));
        if (Math.abs(v) > HALF + 0.02 && i > 0) { const cv = Math.sign(v) * HALF, y = gy + (back - gy) * Math.min(1, i / 4), r = (W.helmet ? domeAt(y) : B.hr) + 0.5; if (shown) { t.push(round(cv - yaw, y - 2.4, r)); b.push(round(cv - yaw, y + 2.4, r)); } break; }
        if (Math.abs(v) > HALF) break;
        const y = gy + (back - gy) * Math.min(1, i / 4), r = (W.helmet ? domeAt(y) : B.hr) + 0.5;
        t.push(round(a, y - 2.4, r)); b.push(round(a, y + 2.4, r)); shown++;
      }
      if (t.length > 1) add(`${smooth(t, false)} L${smooth(b.reverse(), false).slice(1)}Z`, '#2b3653', 'goggle');
    }
    const plate = (h2, ang, n = 14) => {
      const t = [], b = [];
      for (let i = 0; i <= n; i++) {
        const u = -1 + 2 * i / n, uu = Math.sin(u * HALF), a = uu * ang, h = h2 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(uu), 5)), 0.5), over = Math.max(0, Math.abs(a + yaw) - HALF), av = clampV(a + yaw) - yaw;
        const hh = h * (1 - Math.min(0.4, over * 1.2));
        t.push(round(av, gy - hh, gr)); b.push(round(av, gy + hh - (Math.abs(uu) < 0.3 ? 1.1 * (1 - Math.abs(uu) / 0.3) : 0), gr));
      }
      return smooth([...t, ...b.slice(1, -1).reverse()]);
    };
    add(plate(gh, half), '#24304a', 'goggle');
    shapes.push({ d: plate(gh - 2.4, half - 0.12), lens: true, part: 'goggle', g });
    const gl = (x, y) => pt(round(clampV(-0.72 - yaw * 0.45 + x + yaw) - yaw, gy + y, gr));
    add(`M${gl(0, -3.6)} L${gl(0.3, -3.6)} L${gl(0.1, 0.6)}Z`, '#ffffff', 'goggle', { op: 0.55, flat: true });
  }
  if (W.lamp) {
    const ly = W.goggles && gogK < 0.5 ? (W.helmet ? -B.hry - 4 : -B.hry) : (W.helmet ? -B.hry + 2 : -B.hry + 5);
    if (!W.helmet && !W.goggles) { const p = spin(0, ly, 0); add(rrect(cx - B.hr - 1, p[1] - 2, B.hr * 2 + 2, 4, 2), '#2b2d33', 'lamp'); }
    const p = spin(0, ly, W.helmet ? domeAt(ly) + 2 : B.hr * 0.7), w = Math.max(0.5, cY);
    add(rrect(p[0] - 6 * w, p[1] - 4.5, 12 * w, 9, 3), '#2b2d33', 'lamp');
    add(ell(p[0] + sY * 1.5, p[1], 3.6 * w, 3.2), WREN.lamp, 'lamp', { flat: true });
  }
  g = 'neck';
  if (W.scarf) {
    add(`M${pt([cx - B.hr * 0.85, neckY - 2])} Q${pt([cx, neckY + 6])} ${pt([cx + B.hr * 0.85, neckY - 2])} L${pt([cx + B.hr * 0.9, neckY + 8])} Q${pt([cx, neckY + 17])} ${pt([cx - B.hr * 0.9, neckY + 8])}Z`, WREN.scarf, 'scarf');
    const sx = cx + 9;
    add(`M${pt([sx - 6, neckY + 8])} L${pt([sx + 6, neckY + 8])} L${pt([sx + 9, shY + 46])} L${pt([sx - 2, shY + 48])}Z`, shade(WREN.scarf, 0.92), 'scarf');
    for (const k of [0, 6]) add(`M${pt([sx - 1.6, shY + 34 + k])} L${pt([sx + 8.4, shY + 33 + k])} L${pt([sx + 8.6, shY + 36 + k])} L${pt([sx - 1.4, shY + 37 + k])}Z`, WREN.stripe, 'scarf');
  }
  g = '';
  const snowK = M.snow != null ? M.snow : mood === 'snowy' ? 1 : 0;
  if (snowK > 0.02) {
    const op = f2(Math.min(1, snowK * 1.6)), q = 0.5 + 0.5 * snowK;
    for (const s of [-1, 1]) { const [x, y] = J(s * (half - 6), T + 3 + sU); add(ell(x, y, 10 * q, 4 * q), '#fbfaf5', 'snow', { op }); }
    g = 'head';
    const snowTop = W.helmet ? crown - 9 : crown - 3;
    for (const [dx, dy, rx, ry, z] of [[-12, 3, 7, 4, 4], [-3, 0, 8, 5, 1], [7, 2, 7, 4, -3], [14, 6, 5, 3, 3]]) { const p = spin(dx, snowTop + dy - headCY, z); add(ell(p[0], p[1], rx * q, ry * q), '#fbfaf5', 'snow', { op }); }
    for (const [dx, dy] of [[-14, 10], [13, 13], [-6, 22]]) { const p = on(dx, dy); add(ell(p[0], p[1], 1.5 * wide(dx, dy), 1.5), '#fbfaf5', 'snow', { op: f2(op * 0.9) }); }
    g = '';
  }
  if (P.front) arms();
  if (lifted) drawArm(lifted, mitt.open);
  if (M.bird) {
    const k = M.bird.k || 0, perch = headAt([cx + 5 + sY * 3, crown - 11]);
    const from = [cx + 150, crown - 90], to = [cx - 160, crown - 120];
    let [bx, by] = perch, fly = 0, face = -1;
    if (k < 0.22) { const u = ease(k / 0.22); [bx, by] = lerp(from, perch, u); by -= Math.sin(u * Math.PI) * 26; fly = 1; }
    else if (k > 0.82) { const u = ease((k - 0.82) / 0.18); [bx, by] = lerp(perch, to, u); by -= Math.sin(u * Math.PI) * 30; fly = 1; face = -1; }
    else { by -= Math.max(0, Math.sin(k * 60)) * (M.bird.hop || 0) * 3; face = Math.sin(k * 23) > 0.6 ? 1 : -1; }
    const fl = fly ? Math.sin((M.wt || k * 40) * 9 + k * 90) : 0;
    if (fly) for (const s of [-1, 1]) add(oval([bx + s * 2, by - 3], 2.4, 6.5, s * (40 + fl * 35)), '#6e4a32', 'bird', { flat: true });
    add(`M${pt([bx - face * 4, by])} L${pt([bx - face * 10, by - 8])} L${pt([bx - face * 7.5, by + 0.5])}Z`, '#6e4a32', 'bird', { flat: true });
    add(ell(bx, by, 6, 4.6), '#8a5d3d', 'bird');
    add(ell(bx + face * 0.8, by + 1.6, 3.6, 2.4), '#d9b890', 'bird', { flat: true });
    add(ell(bx + face * 4.6, by - 3, 3.2, 3), '#8a5d3d', 'bird');
    add(`M${pt([bx + face * 7.4, by - 3.6])} L${pt([bx + face * 10.4, by - 2.8])} L${pt([bx + face * 7.4, by - 2])}Z`, '#3b2a20', 'bird', { flat: true });
    add(ell(bx + face * 5.6, by - 3.6, 0.8, 0.8), '#1d1a18', 'bird', { flat: true });
    if (!fly) for (const s of [-1, 1]) line(`M${pt([bx + s * 1.5, by + 4])} L${pt([bx + s * 1.8, by + 7])}`, '#3b2a20', 0.8, { part: 'bird' });
    top = Math.min(top, by - 12);
  }
  if (M.hare) {
    const k = M.hare.k, hop = Math.abs(Math.sin(k * Math.PI * 7)), q = 1.9;
    const x0 = cx + 190 - 380 * k, y0 = ground + 12 - hop * 22, P2 = (dx, dy) => [x0 - dx * q, y0 + dy * q];
    const E = (dx, dy, rx, ry, c, o2) => add(ell(...P2(dx, dy), rx * q, ry * q), c, 'hare', o2);
    add(ell(x0, ground + 14, (10 - hop * 4) * q, 2.4 * q), '#16263a', 'shadow', { flat: true, soft: true, op: 0.12 });
    E(-7, -4, 3.2, 3, '#fbfaf6');
    E(0, -7, 9.5, 6.8 - hop * 0.8, '#f6f3ec');
    E(3, -1, 4.5, 2.2, '#ece6da');
    E(8, -13, 4.6, 4.3, '#f6f3ec');
    for (const k2 of [0, 2.4]) add(oval(P2(6 + k2, -21 + k2 * 0.5), 1.8 * q, 6 * q, (22 - k2 * 8) * (hop * 0.5 + 0.8)), k2 ? '#e9e2d6' : '#f1ece3', 'hare');
    add(ell(...P2(6.2, -24), 0.9 * q, 2.4 * q), '#3a3330', 'hare', { flat: true, op: 0.5 });
    E(10.3, -13.6, 0.85, 0.9, '#1d1a18', { flat: true });
    E(12.6, -12, 0.7, 0.6, '#b88b84', { flat: true });
  }
  if (M.clump != null && M.clump < 0.42) {
    const [hx0, hy0] = headAt([cx + 2, crown - 10]), u = M.clump / 0.42;
    add(ell(hx0 + 4 * (1 - u), hy0 - 170 * (1 - u * u), 9, 7), '#fbfaf5', 'snow');
    add(ell(hx0 + 11 * (1 - u), hy0 - 178 * (1 - u * u), 5, 4), '#fbfaf5', 'snow');
  }
  if (M.flake != null && M.flake < 1) {
    const [mwx, mwy] = headAt(mouthAt(0, 2)), k = M.flake;
    const fx0 = mwx + 16 * (1 - k) + Math.sin(k * 11) * 4 * (1 - k), fy0 = mwy - 90 * (1 - k) + 3;
    for (let a = 0; a < 3; a++) { const an = a * Math.PI / 3; line(`M${pt([fx0 - Math.cos(an) * 2.4, fy0 - Math.sin(an) * 2.4])} L${pt([fx0 + Math.cos(an) * 2.4, fy0 + Math.sin(an) * 2.4])}`, '#ffffff', 0.9, { part: 'flake' }); }
  }
  if (M.noseFlake > 0) {
    const [nx, ny] = headAt(on(0, 11, 5)), u = M.noseFlake, k = Math.min(1, u / 0.42), left = 1 - k, a = u < 0.8 ? 1 : (1 - u) / 0.2;
    const x = nx + 13 * left + Math.sin(k * 9) * 5 * left, y = ny - 62 * left, q = 2.3 * (0.4 + 0.6 * a);
    for (let i = 0; i < 3; i++) { const an = i * PI / 3 + left * 3; line(`M${pt([x - Math.cos(an) * q, y - Math.sin(an) * q])} L${pt([x + Math.cos(an) * q, y + Math.sin(an) * q])}`, '#ffffff', 1, { part: 'flake', op: f2(a) }); }
  }
  if (M.snowPuff > 0 && M.snowPuff < 1) {
    const k = M.snowPuff;
    for (const [dx, vx, vy] of [[-10, -1.2, -1], [-4, -0.5, -1.4], [3, 0.4, -1.5], [9, 1.1, -1.1], [14, 1.6, -0.6]]) {
      const [x, y] = headAt([cx + dx, crown - 8]);
      add(ell(x + vx * 18 * k, y + vy * 16 * k + 30 * k * k, 2.2 - k, 2.2 - k), '#fbfaf5', 'snow', { op: +(1 - k).toFixed(2), flat: true });
    }
  }
  if (M.puff > 0.02 && (!P.front || P.mouth)) {
    const [mx0, my0] = headAt(mouthAt(0, 1, 4)), a = M.puffAge || 0, bl = M.blow || 0;
    for (const [k, r0, dx] of [[1, 3, 0], [0.7, 2.2, 5], [0.5, 1.8, -3]]) {
      add(ell(mx0 + turn * (7 + 14 * bl) * (0.4 + a) + wind * 16 * a + dx * a, my0 - 2 - 7 * a + k, r0 + 7 * a, (r0 + 6 * a) * 0.8), '#ffffff', 'breath', { flat: true, soft: true, op: +(M.puff * (0.32 + 0.4 * bl) * k).toFixed(3) });
    }
  }

  const defs = [];
  const grads = new Map();
  const gradFor = (col, part) => {
    const soft = FN.light && (part === 'skin' || part === 'face' || part === 'hair' || part === 'snow');
    const key = col + (soft ? 's' : '');
    if (grads.has(key)) return `url(#${grads.get(key)})`;
    const gid = `${id}g${grads.size}`;
    grads.set(key, gid);
    if (!FN.light) defs.push(`<radialGradient id="${gid}" cx="0.3" cy="0.25" r="0.95"><stop offset="0" stop-color="${shade(col, 1.32)}"/><stop offset="0.55" stop-color="${col}"/><stop offset="1" stop-color="${shade(col, 0.74)}"/></radialGradient>`);
    else if (soft) defs.push(`<linearGradient id="${gid}" x1="0.12" y1="0.02" x2="0.92" y2="0.98"><stop offset="0" stop-color="${mix(shade(col, 1.24), '#ffe6d2', 0.2)}"/><stop offset="0.5" stop-color="${shade(col, 1.07)}"/><stop offset="0.82" stop-color="${shade(col, 0.96)}"/><stop offset="1" stop-color="${mix(shade(col, 0.98), '#c4d6ea', 0.14)}"/></linearGradient>`);
    else defs.push(`<linearGradient id="${gid}" x1="0.08" y1="0" x2="0.95" y2="1"><stop offset="0" stop-color="${mix(shade(col, 1.3), '#fff1dc', 0.14)}"/><stop offset="0.36" stop-color="${shade(col, 1.06)}"/><stop offset="0.56" stop-color="${shade(col, 0.86)}"/><stop offset="0.84" stop-color="${shade(col, 0.7)}"/><stop offset="1" stop-color="${mix(shade(col, 0.84), '#a9c2df', 0.26)}"/></linearGradient>`);
    return `url(#${gid})`;
  };
  if (FN.light && style === 'paint') defs.push(`<linearGradient id="${id}edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff4e2" stop-opacity="0.42"/><stop offset="0.42" stop-color="#fff4e2" stop-opacity="0"/><stop offset="0.6" stop-color="${DARK}" stop-opacity="0"/><stop offset="1" stop-color="${DARK}" stop-opacity="0.6"/></linearGradient>`);
  const softs = new Map();
  const softFor = (col) => {
    if (!softs.has(col)) { const gid = `${id}s${softs.size}`; softs.set(col, gid); defs.push(`<radialGradient id="${gid}"><stop offset="0" stop-color="${col}"/><stop offset="0.6" stop-color="${col}" stop-opacity="0.8"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`); }
    return `url(#${softs.get(col)})`;
  };
  const EDGED = new Set(['top', 'pants', 'boot', 'glove', 'hair']);
  if (FN.face) defs.push(`<radialGradient id="${id}iris" cx="0.45" cy="0.62" r="0.6"><stop offset="0" stop-color="#b07c4c"/><stop offset="0.55" stop-color="#6e4529"/><stop offset="1" stop-color="#36210f"/></radialGradient>`);
  defs.push(`<linearGradient id="${id}lens" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="#f2a33a"/><stop offset="0.55" stop-color="#c8504a"/><stop offset="1" stop-color="#5b3a8a"/></linearGradient>`);
  if (style === 'paper') defs.push(`<filter id="${id}sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="1.1" dy="1.6" stdDeviation="0.9" flood-color="#28324a" flood-opacity="0.28"/></filter><filter id="${id}gr"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0.1  0 0 0 0 0.1  0 0 0 0 0.15  0 0 0 0.09 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>`);
  if (style === 'ink') defs.push(`<filter id="${id}wc" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter>`);
  for (const k in clips) if (clips[k].length) defs.push(`<clipPath id="${id}c${k}">${clips[k].map(d => `<path d="${d}"/>`).join('')}</clipPath>`);
  const out = [];
  const inkW = 1.25;
  let last = null, lastF = null;
  const grain = {}, grainAt = {};
  const floor = o.crop === 'face' ? (o.vb ? o.vb.split(' ').reduce((a, v, i) => a + (i === 1 || i === 3 ? +v : 0), 0) : crown + headMove[1] + 64) + 5 : Infinity;
  const below = s => {
    if (s.g || s.clip === 'eye' || /[AHV]/.test(s.d)) return false;
    const n = s.d.match(/-?\d+(?:\.\d+)?/g); for (let i = 1; i < n.length; i += 2) if (+n[i] < floor) return false;
    return true;
  };
  for (const s of shapes) {
    if (floor < Infinity && below(s)) continue;
    if (!s.line) last = null;
    if (s.line || !s.flat) lastF = null;
    const op = (s.op != null ? ` opacity="${s.op}"` : '') + (TF[s.g] ? ` transform="${TF[s.g]}"` : '') + (s.clip && clips[s.clip].length ? ` clip-path="url(#${id}c${s.clip})"` : '');
    if (s.line) {
      const col = style === 'ink' && (s.part === 'pole') ? WREN.ink : s.color;
      const key = `L${col}|${s.w}|${op}`;
      if (FN.light && last && last.key === key) { last.d += s.d; continue; }
      out.push(last = { key, d: s.d, tail: `" fill="none" stroke="${col}" stroke-width="${s.w}" stroke-linecap="round" stroke-linejoin="round"${op}/>` });
      continue;
    }
    last = null;
    if (s.lens) { out.push(`<path d="${s.d}" fill="url(#${id}lens)"${style === 'ink' ? ` stroke="${WREN.ink}" stroke-width="${inkW}"` : ''}${op}/>`); continue; }
    if (s.strokeOnly) { out.push(`<path d="${s.d}" fill="none" stroke="${s.strokeOnly}" stroke-width="${s.sw || 1.4}"${op}/>`); continue; }
    let fill = s.fill, extra = '';
    if (style === 'paint' && !s.flat && !s.soft) fill = gradFor(s.fill, s.part);
    if (style === 'paper' && !s.flat && !s.soft && s.part !== 'freckle') extra = ` filter="url(#${id}sh)"`;
    if (style === 'ink') {
      if (!s.flat && !s.soft) {
        const wash = s.part === 'freckle' ? s.fill : mix(s.fill, '#fbf8f0', 0.18);
        out.push(`<path d="${s.d}" fill="${wash}" filter="url(#${id}wc)"${op}/>`);
        if (s.part !== 'freckle' && s.part !== 'emblem') out.push(`<path d="${s.d}" fill="none" stroke="${WREN.ink}" stroke-width="${inkW}" stroke-linejoin="round" opacity="0.85"${TF[s.g] ? ` transform="${TF[s.g]}"` : ''}/>`);
        continue;
      }
    }
    if (s.soft && style !== 'ink' && FN.light) fill = softFor(s.fill);
    else if (s.soft && style !== 'ink') extra += ` style="filter:blur(1.2px)"`;
    else if (FN.light && style === 'paint' && !s.flat && EDGED.has(s.part)) extra += ` stroke="url(#${id}edge)" stroke-width="${s.part === 'hair' ? 0.7 : 1.1}"`;
    if (FN.light && s.flat && !extra && s.part !== 'eye') {
      const key = `F${fill}|${op}`;
      if (lastF && lastF.key === key) { lastF.d += s.d; continue; }
      out.push(lastF = { key, d: s.d, tail: `" fill="${fill}"${op}/>` });
      continue;
    }
    lastF = null;
    out.push(`<path${s.part === 'eye' ? ' class="w-eye"' : ''} d="${s.d}" fill="${fill}"${op}${extra}/>`);
    if (FN.texture && style === 'paint' && !s.flat && !s.soft && (EDGED.has(s.part) || s.part === 'helmet' || s.part === 'collar' || s.part === 'skin')) { const k = s.g + (s.part === 'skin' ? '|skin' : ''); (grain[k] = grain[k] || []).push(s.d); grainAt[k] = out.length; }
  }
  for (const k of Object.keys(grain).sort((a, b) => grainAt[b] - grainAt[a])) { const [gk, skin] = k.split('|'); out.splice(grainAt[k], 0, `<path d="${grain[k].join('')}" fill="url(#wren-grain)" opacity="${f2((skin ? 0.35 : 0.75) * (o.grain == null ? 1 : Math.max(0, Math.min(1.6, o.grain))))}"${TF[gk] ? ` transform="${TF[gk]}"` : ''}/>`); }
  if (style === 'paper') out.push(`<rect x="-20" y="-60" width="280" height="520" fill="#000" filter="url(#${id}gr)" opacity="0.6" style="mix-blend-mode:multiply" clip-path="url(#${id}fig)"/>`);
  const vb = o.vb ? o.vb : o.crop === 'face' ? `${f1(cx + headMove[0] - 44)} ${f1(crown + headMove[1] - 24)} 88 88` : crop === 'bust'
    ? `${f1(cx + headMove[0] - 52)} ${f1(crown + headMove[1] - 16)} 104 104`
    : `0 ${f1(Math.min(top, FRAME_TOP))} 240 ${f1(ground + 20 - Math.min(top, FRAME_TOP))}`;
  const clip = style === 'paper' ? `<clipPath id="${id}fig">${shapes.filter(s => !s.line && !s.strokeOnly).map(s => `<path d="${s.d}"${TF[s.g] ? ` transform="${TF[s.g]}"` : ''}/>`).join('')}</clipPath>` : '';
  const body = out.map(x => typeof x === 'string' ? x : `<path d="${x.d}${x.tail}`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${crop === 'full' ? ' preserveAspectRatio="xMidYMax meet"' : ''} role="img" aria-label="Wren"><defs>${defs.join('')}${clip}</defs>${body}</svg>`;
}
