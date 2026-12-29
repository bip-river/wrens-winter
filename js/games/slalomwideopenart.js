import { keep } from './slalompalette.js';
import { snowGlints } from './slalomglints.js';
import { DOGS, FROST as ICY, HORSES, play, want } from '../core/sfx.js';
import { turn } from '../core/turn.js';
import { hidesHer, isUp, opening, seated, seenAt, sheetUp, standUp, stood, through } from './slalomrise.js';
import { hasPictures, openPictures, storePictures } from './slalompictures.js';
import { bell } from './slalomsong.js';
import { PICS, LAY as G } from './slalomwideopenlay.js';
import { SNOWS, WALLS, dayOf, driftAt, setRun } from './slalomwideopen.js';
import { PICS as CLEARS } from './slalomwideopenclears.js';
import { PICS as MOONLIT } from './slalomwideopenmoon.js';
import { PICS as DAWNING } from './slalomwideopendawn.js';
import { PICS as FROSTED } from './slalomwideopenfrost.js';
import { snowfall } from './slalomsnowfall.js';
import { mist, moonlight, lanterns } from './slalomwideopendays.js';
import { DAWN, FROST, ROSY, diamondDust, firstLight, frost, frostBits, frostStep, frostTree, frostWaves, hoar, hollows, lowMist, outline } from './slalomwideopenmore.js';
import { DAY, deepSnow } from './slalomlongwaysnow.js';

import { CAST, granSeen, granTracks, hillGlow, hillThings } from './slalomgranshillart.js';
import { HILL_LAYOUT, HILL_PICS, cameDown, onHill } from './slalomgranshill.js';
import { resting, restPics } from './slalomrest.js';

let Q = null, coming = null;
export const herdHere = () => coming ||= Promise.all([import('./slalomhorses.js'), import('./slalomhorsebody.js'), import('./slalomhorseshow.js'), import('./slalomhorseplain.js'), import('./slalomdog.js')]).then(all => { Q = Object.assign({}, ...all); }, () => { coming = null; });

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
const ss = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const RISE = { cols: 4, lo: -2, hi: 14, eye: 230, down: 75 };
const DRAWN = new WeakMap();
const above = (S, o) => { if (o) DRAWN.set(S, o); if (!(S.air > 0 || S.world.over)) return 0; const d = DRAWN.get(S), at = d && Math.abs(d.y - S.y) < 2 ? d : S; return Math.max(0, (S.world.up || 0) - driftAt(at.x, at.y)); };
export const seats = seated(driftAt, above);
export const FEEL = { high: SNOWS, gain: 10, hop: 4, thump: 10, fall: 110, level: S => S.world.up > 0 };
const TREE = v => Math.max(0, -0.9 * v), STACK = v => Math.max(0, 0.64 * (4.8 - v)), HUT = [-18.4, -9, 0, 9, 18.4], house = tilt => [d => [-29.7, 30], d => [-23.6 + tilt * d, 23], d => [5.6 + tilt * d, 6.6], d => [12.2 + tilt * d, 0]];
const stands_ = (g, s, name, x, y, k, u, sx, sy) => { if (!s) return; const n = +name.slice(1), q = { im: s.im, x: s.x * k, y: s.y * k, w: s.w * k, h: s.h * k }; if (n > 10) sheetUp(g, q, x, y, u, sx, sy, HUT.map(d => d * k), house(n === 11 ? -0.1 : 0.1).map(f => d => f(d / k).map(v => v * k))); else standUp(g, q, x, y, u, sx, sy, 0, n > 8 ? STACK : TREE, 6); };
const snd = f => { try { f(); } catch {  } };
const SHADE = '#8fa3da', PRINT = '#93a9dd', SUN = G.sun, FAR = 15;
export const SNOW = '#d6d8e9', snowAt = (y, S = null) => (S && y < parted(S) ? '#e4e7ef' : y < 300 ? SNOW : '#f1f3fb');
const ridge = x => 304 + outline(x);
export const sunAt = (x, y) => ss((y - ridge(x) + 9) / 18);
const DIM = [204, 217, 246], ENDS = 372;
const NIGHT = [112, 124, 160];
const shade = (DIMS = DIM) => (typeof document === 'undefined' ? null : once('mountain' + DIMS, () => keep(() => {
  const c = canvas(124, ENDS + 400), q = c.getContext('2d'), I = q.createImageData(c.width, c.height);
  for (let j = 0, o = 0; j < c.height; j++) for (let i = 0; i < c.width; i++, o += 4) { const k = sunAt(i - 11.5, j - 399.5); for (let n = 0; n < 3; n++) I.data[o + n] = lerp(DIMS[n], 255, k); I.data[o + 3] = 255; }
  q.putImageData(I, 0, 0); return c;
}, null, [])));
const deepAt = y => ss((y - G.deep[0]) / 30) * ss((G.deep[1] + 40 - y) / 30);

const inDeep = (x, y) => y > G.deep[0] + 6 + 3 * Math.sin(x * 0.11) + 2 * Math.sin(x * 0.27 + 1) && y < G.deep[1] - 3 + 2 * Math.sin(x * 0.17) + Math.sin(x * 0.41), SUNNY = deepSnow({ ...DAY, where: inDeep });
const SILVER = deepSnow({ lit: [255, 255, 255], mid: [205, 212, 228], dark: [118, 128, 154], warm: [246, 249, 255], shade: ['108,118,146', '150,161,188', '122,132,160', '110,121,150', '98,108,138', '128,139,166'], bright: ['255,255,255', '255,255,255', '222,228,240', '250,252,255', '255,255,255'], back: DAY.back, where: inDeep }), snowsOf = S => (moonlit(S) ? SILVER : SUNNY);
export const ownPowder = true, leafy = S => inDeep(S.x, S.y);

const shared = f => `../${PICS.dir}/${f}`, DOGGED = { ...PICS, dir: PICS.dir + '-dog', g: PICS.g.map(shared), spr: [...PICS.spr.map(([n, f, ...at]) => [n, shared(f), ...at]), ['dog', '../25-long-way-round/wolfbody-732638.bin', 0, 0, 0, 0]] };
export const SKIES = [CLEARS, MOONLIT, DAWNING, FROSTED, DOGGED]; for (const P of SKIES) { Object.assign(P, { run: PICS.run, from: PICS.from }); if (!P.spr.some(s => s[0] === 'high')) P.spr.push(['high', shared(PICS.spr.find(s => s[0] === 'high')[1]), 0, 0, 0, 0]); }
export const LEADS_IN = [HILL_PICS];
const kindOf = S => S.world.day, moonlit = S => kindOf(S) === 'moon', clears = S => kindOf(S) === 'clears', asleep = S => kindOf(S) === 'asleep', frosty = S => kindOf(S) === 'frost';
const parted = S => (clears(S) ? 704 : asleep(S) ? DAWN : 0);
export const edge = (x, y = 704) => y - 0.42 * (x - 50) + 8 * Math.sin(x * 0.058 + 0.6) + 4 * Math.sin(x * 0.131 + 2.2) + 1.6 * Math.sin(x * 0.33);
const clearing = (x, y) => ss((y - edge(x) + 13) / 26), dawning = (x, y) => ss((y - edge(x, DAWN) + 13) / 26), sunOf = S => (clears(S) ? clearing : asleep(S) ? dawning : sunAt);
const GLOOM = [146, 160, 196], GLOOMS = 770;
const gloom = () => (typeof document === 'undefined' ? null : once('gloom', () => keep(() => {
  const c = canvas(124, GLOOMS + 400), q = c.getContext('2d'), I = q.createImageData(c.width, c.height);
  for (let j = 0, o = 0; j < c.height; j++) for (let i = 0; i < c.width; i++, o += 4) { const k = clearing(i - 11.5, j - 399.5); for (let n = 0; n < 3; n++) I.data[o + n] = lerp(GLOOM[n], 255, k); I.data[o + 3] = 255; }
  q.putImageData(I, 0, 0); return c;
}, null, [])));
export const picsFor = S => (cameDown(S) ? HILL_PICS : clears(S) ? CLEARS : moonlit(S) ? MOONLIT : asleep(S) ? DAWNING : frosty(S) ? FROSTED : kindOf(S) === 'dog' ? DOGGED : PICS);
export const dark = moonlit;
const picsOn = kind => picsFor({ world: { day: kind } }), fetched = d => { const P = picsOn(d && d.kind); return P === PICS || hasPictures(P) ? true : (storePictures(P), false); };
export const meets = (S, s, own = s) => { const n = own.herd || 0, d = S.remix ? null : dayOf(n); setRun(S.world, n, d && fetched(d) ? d : null, n ? 1 + Math.floor(Math.random() * 99990) : 0); };
export const late = (S, own) => { const d = S.remix ? null : dayOf(own.herd || 0); return !!d && d.kind !== S.world.day && fetched(d); };
export const keeps = (S, s) => { if (S.remix) return; s.herd = (s.herd || 0) + 1; for (const d of [dayOf(s.herd), dayOf(s.herd + 1)]) if (d && !hasPictures(picsOn(d.kind))) turn(2).then(() => fetched(d)); };

const MADE = new Map(), once = (key, f) => { let v = MADE.get(key); if (v === undefined) MADE.set(key, v = f()); return v; };
resting(() => restPics(MADE));
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const soft = name => (typeof document === 'undefined' ? null : once(name, () => keep(() => {
  const c = canvas(64, 64), q = c.getContext('2d'), [r, g, b] = { snow: [255, 252, 246], shade: [143, 163, 218], smoke: [226, 230, 244], breath: [246, 249, 255] }[name], f = q.createRadialGradient(32, 32, 0, 32, 32, 32);
  f.addColorStop(0, `rgba(${r},${g},${b},.95)`); f.addColorStop(0.5, `rgba(${r},${g},${b},.5)`); f.addColorStop(1, `rgba(${r},${g},${b},0)`); q.fillStyle = f; q.fillRect(0, 0, 64, 64); return c;
}, null, [])));

const RUNS = new WeakMap();
function runOf(S, o) {
  let R = RUNS.get(S); if (!o) return R;
  const end = o.stop ? o.stop.t : 0, t = S.started ? (S.time || 0) + end : 0, now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
  if (!R || t < R.t - 0.05) {
    RUNS.set(S, R = { t, dt: 0, n: 0, seen: S.world.ev.length, bits: [], prints: [], herd: [], all: [], clock: 0 }); herdHere(); if (frosty(S)) R.ice = frost();
  }
  if (Q && !R.herd.length) { R.herd = Q.newHerd(S.world.day === 'foal' ? S.world.age || 0 : false, S.world.luck || 0, S.world.day, S.world.runs || 0); R.all = R.herd.all; if (asleep(S)) R.beds = R.all.map(w => [w.x, w.y, w.a, w.wide]); if (S.world.met) Q.placed(R.herd, S, { x: o.x, y: o.y, v: S.speed || 40 }); }
  if (R.herd.length && !R.dog && kindOf(S) === 'dog' && !S.world.met && dogOf(S)) R.dog = Q.newDog(S.world.luck || 0, R.herd);
  const dt = S.started ? t - R.t : o.idle != null || o.live ? now - (R.now ?? now) : 0;
  if (t !== R.t || (dt > 0 && now !== R.now)) { R.dt = clamp(dt, 0, 0.05); R.t = t; R.n++; }
  R.now = now; R.x = o.x + (o.stop ? o.stop.dx || 0 : 0); R.y = o.y + (o.stop ? o.stop.dy || 0 : 0); R.back = S.ended || !S.started ? 0 : o.back || 0;
  if (S.ended && R.end == null) R.end = t; else if (!S.ended) R.end = null;
  if (cameDown(S)) { granSeen(S, R); if (!onHill(S) && !R.kept) { R.kept = 1; turn(2).then(() => storePictures(PICS)); } }
  return see(S, R);
}
export const moved = (S, d) => { const R = RUNS.get(S); if (R) { for (const b of R.bits) b.y += d; R.y += d; } };
export const herdOf = S => (RUNS.get(S) || { all: [] }).all;
const bit = (R, b) => R.bits.push({ at: R.clock, ...b });
const puffs = (R, n, f) => { for (let j = 0; j < n; j++) bit(R, f(Math.random(), Math.random(), j)); };
function bitAt(b, t) { const e = t - b.at, dr = b.drag ?? 1.6, q = (1 - Math.exp(-dr * e)) / dr, gr = b.g ?? 16; return [b.x + b.vx * q, b.y + b.vy * q, Math.max(0, b.z + b.vz * e - 0.5 * gr * e * e), e / b.life]; }
const HERS = 'hers', kicks = (R, n, x, y, k) => puffs(R, n, (h, h2, j) => { const s = j % 2 ? 1 : -1; return { by: HERS, x: x + s * (0.8 + 0.6 * h), y: y - 3.4 - 2 * h2, z: 1, vx: s * (5 + 24 * h * h) * k, vy: 14 - 24 * h2, vz: (3 + 10 * h2) * k, r: j % 3 ? (1 + 1.6 * h2) * k : 0.16 + 0.26 * h, life: 0.55 + 0.5 * h, drag: 3.2, g: 26, dot: j % 3 === 0 }; });
const ring = (R, n, x, y, r, v, on = 0, by) => puffs(R, n, (h, h2) => { const a = TAU * h, q = v * (0.4 + 0.6 * h2); return { by, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.7, z: 0.3, vx: Math.cos(a) * q, vy: Math.sin(a) * q * 0.7 + on, vz: 4 + 12 * h2, r: 0.7 + 1.5 * h2, life: 0.5 + 0.5 * h, drag: 2.6 }; });

function see(S, R) {
  if (R.did === R.n) return R; R.did = R.n; if (S.started && !R.asked) { R.asked = 1; snd(() => turn(2).then(() => want([...HORSES, ...(R.dog ? DOGS : []), ...(R.ice ? ICY : [])]))); } R.clock += R.dt;
  const W = S.world, E = W.ev, t = R.t, H = R.herd;
  if (R.seen > E.length) R.seen = 0;
  for (; R.seen < E.length; R.seen++) {
    const [at, k, a, b, c] = E[R.seen]; if (at > t) break; if (t - at > 1.5) continue;
    if (k === 'hear') snd(() => play('snort1', { gain: 0.6, pan: -0.4, delay: 0.25 }));
    else if (k === 'off') snd(() => { play('neigh1', { gain: 0.9, pan: -0.45 }); });
    else if (k === 'comes' && H[a]) { H[a].glad = t; snd(() => { play('snort1', { gain: 0.55, rate: [0.94, 1.02, 1.1][a], pan: clamp((H[a].x - 50) / 60, -0.6, 0.6) }); [0, 2, 4].forEach((s, i) => bell(b * 2 - 2 + s, { vel: 0.34 + 0.04 * b, after: 0.05 + 0.09 * i, pan: (H[a].x - 50) / 90 })); if (b === 3) [7, 9].forEach((s, i) => bell(s, { vel: 0.36, after: 0.34 + 0.1 * i })); }); }
    else if (k === 'strays' && H[a]) snd(() => { play('snort2', { gain: 0.8, rate: 1.15, pan: clamp((H[a].x - 50) / 60, -0.6, 0.6) }); });
    else if (k === 'leap') { kicks(R, a === 2 ? 46 : 34, b, c, a === 2 ? 1.25 : 1); snd(() => { play('silk', { gain: 0.9, rate: a === 2 ? 0.6 : 0.8, lp: 2400 }); (a === 2 ? [0, 4, 7, 9, 11, 14] : [0, 4, 7]).forEach((s, i) => bell(2 + s, { vel: (d1(E[R.seen][5]) ? 0.5 : 0.34) - 0.02 * i, after: 0.09 * i, pan: 0.2 * Math.sin(i * 2) })); if (a === 2) play('neigh2', { gain: 0.7, rate: 1.03, delay: 0.25, pan: 0.3 }); }); }
    else if (k === 'land') { const big = c === 2; if (R.ice && c >= 0) { R.ice.waves.push({ t: R.clock, x: a, y: b, far: FROST.far[c] }); snd(() => { play('tinkle1', { gain: big ? 1 : 0.75, delay: 0.05 }); [14, 16, 18, 21].forEach((s, i) => bell(s, { vel: 0.2, after: 0.08 + 0.13 * i, pan: 0.3 * Math.sin(i * 2.4) })); }); } ring(R, big ? 46 : c < 0 ? 16 : 26, a, b, 2.5, big ? 40 : 26, 22); snd(() => { play(big ? 'plunge2' : 'land', { gain: c < 0 ? 0.6 : 0.9, rate: 0.9 }); if (big) play('snowfall', { gain: 0.8, delay: 0.08 }); }); }
    else if (k === 'clip') { puffs(R, 26, (h, h2, j) => { const w = Math.random() + Math.random() - 1; return { x: b + 5 * w, y: c - 1 + 2 * h, z: 3 + 3 * h2, vx: 26 * w, vy: 4 + 44 * h2 * h2, vz: 3 + 15 * h, r: j % 2 ? 0.14 + 0.3 * h2 : 0.5 + 1.1 * h2, life: 0.4 + 0.45 * h, g: 40, dot: j % 2 }; }); snd(() => { play('scrape', { gain: 0.8, rate: 1.2 }); play('plop1', { gain: 0.7, rate: 0.9 }); }); }
    else if (k === 'way') snd(() => bell(4, { vel: 0.22 }));
  }
  { const k = S.started ? sunOf(S)(R.x, R.y) : 0; if (k > 0.5 && !R.sun) { R.sun = 1; if (R.y < (parted(S) ? parted(S) + 66 : ENDS + 20) && !(S.down > 0)) snd(() => [0, 2, 4, 7, 9, 11].forEach((s, i) => bell(s, { vel: 0.3 - 0.02 * i, after: 0.11 * i, pan: 0.1 * i - 0.25 }))); } }
  if (!Q) return R;
  if (R.dt > 0) {
    const on = R.on || (R.on = doing(R));
    Q.herdStep(H, S, { t: R.clock, dt: R.dt, x: R.x, y: R.y, vx: S.ended || S.down > 0 ? 0 : S.vx, v: S.ended ? 0 : S.down > 0 ? 0 : S.speed, end: R.end != null && !(S.down > 0) ? t - R.end : null, on });
    if (R.ice) { for (const w of R.all) w.white = Math.max(w.white || 0, 0.3); frostStep(R.ice, R.clock, [[R.x, R.y, S.ended ? 0 : S.speed], ...R.all.map(w => [w.x, w.y, w.v])], G.trees, icy(R)); }
    if (R.ice) glitters(R, S);
    if (asleep(S)) for (const w of R.all) { if (w.lie > 0.5 && w.white == null) w.white = 1; else if (w.white > 0 && !(w.lie > 0) && w.shed) w.white = Math.max(0, w.white - 1.3 * R.dt); }
    if (clears(S)) for (const w of R.all) { const out = clearing(w.x, w.y) > 0.6 && !w.fly; if (!out) w.white = w.white ?? 1; else if (w.white > 0) { if (!w.shook) { w.shook = 1; puffs(R, 26, (h, h2) => ({ by: w.i, x: w.x + (h - 0.5) * 5, y: w.y + (h2 - 0.5) * 8, z: 6 + 3 * h2, vx: (h - 0.5) * 34, vy: w.v * 0.35, vz: 7 + 12 * h, r: 0.5 + 0.9 * h2, life: 0.55 + 0.45 * h, drag: 1.8, g: 30 })); } w.white = Math.max(0, w.white - 1.6 * R.dt); } }
    if (R.dog) Q.dogStep(R.dog, H, S, { t: R.clock, dt: R.dt, x: R.x, y: R.y, tx: S.ended ? R.x : S.tx, true: 1, vx: S.ended ? 0 : S.vx, v: S.ended || S.down > 0 ? 0 : S.speed, end: R.end != null && !(S.down > 0) ? t - R.end : null, on: R.dogs || (R.dogs = dogs(R)) });
    for (const w of R.all) { breathes(R, w); const q = w.sn || (w.sn = {}); Object.assign(q, { dt: R.dt, t: R.clock, x: w.x, y: w.y }); snowsOf(S).snowStep(q, { speed: w.v * 0.8 }, w.v > 2 && !w.fly && inDeep(w.x, w.y)); q.snow.wide = w.foal ? 0.8 : 1.15; q.snow.falls.length = 0; }
    const drop = snowsOf(S).snowStep(R, S, inDeep(R.x, R.y) && !(S.air > 0) && !(S.down > 0));
    R.snow.wide = 2.3;
    if (drop === 'in') snd(() => { play('plop2', { gain: 0.9, rate: 0.6, lp: 1300 }); play('swish', { gain: 0.9, rate: 0.55, lp: 1700 }); });
    if (R.bits.length > 420) R.bits.splice(0, R.bits.length - 420); R.bits = R.bits.filter(b => R.clock - b.at < b.life); if (R.prints.length > 900) R.prints.splice(0, R.prints.length - 900);
  } else if (!H[0].body.now[0] && !H[0].body.now[2]) Q.herdStep(H, S, { t: 0, dt: 0, x: R.x, y: R.y, v: 0, end: null, on: { step() {} } });
  return R;
}
const d1 = v => v === 1;
const HOAR = { hers: 3.6, theirs: 0.7, most: 420 };
function glitters(R, S) {
  const L = R.ice.bits, t = R.clock; R.ice.bits = L.length > HOAR.most ? L.slice(-HOAR.most) : L.filter(b => t - b.t < b.life);
  const some = (n, x, y, vx, vy, up) => { for (let i = Math.floor(n + Math.random()); i > 0; i--) { const h = Math.random(), h2 = Math.random(); R.ice.bits.push({ t, x: x + (h - 0.5) * 3.4, y: y - 2 * h2, z: 0.4, vx: vx + (Math.random() - 0.5) * 20, vy: vy * (0.15 + 0.4 * h2), vz: up * (0.4 + 0.8 * h), r: 0.85 + 1.7 * h2 * h2, i: Math.floor(h * 97), life: 0.9 + 0.9 * h2 }); } };
  if (!S.ended && !(S.down > 0) && !(S.air > 0) && S.started) { const v = S.speed / 45, lean = clamp(Math.abs(S.vx) / 34, 0, 1); some(HOAR.hers * v * (0.5 + lean) * R.dt * 60, R.x, R.y, -S.vx * 0.55, S.speed, 13 + 12 * lean); if (R.clock > (R.chime || 0) && lean > 0.45) { R.chime = R.clock + 0.55 + 0.4 * Math.random(); snd(() => play('tinkle' + (1 + Math.floor(3 * Math.random())), { gain: 0.3 * lean, rate: 1.1 + 0.2 * Math.random(), pan: clamp(-S.vx / 80, -0.4, 0.4) })); } }
  for (const w of R.all) if (w.v > 14 && !w.fly && Math.abs(w.y - R.y) < 120) some(HOAR.theirs * w.v / 45 * R.dt * 60, w.x, w.y, Math.sin(w.a) * w.v * 0.3, w.v, 12);
}
const icy = R => R.icy || (R.icy = { shed(i, x, y) { if (Math.abs(y - R.y) > 170) return; if (R.clock - (R.rang || -9) < 0.1) return; R.rang = R.clock; const far = clamp(Math.hypot(x - R.x, y - R.y) / 150, 0, 1); snd(() => { play('tinkle' + (1 + i % 3), { gain: 0.85 - 0.5 * far, rate: 0.92 + 0.16 * hash(i), pan: clamp((x - R.x) / 60, -0.8, 0.8) }); play('snowfall', { gain: 0.35 - 0.2 * far, delay: 0.1, pan: clamp((x - R.x) / 60, -0.8, 0.8) }); bell(12 + [0, 2, 4, 7, 9][i % 5], { vel: 0.2 - 0.08 * far, after: 0.06, pan: clamp((x - R.x) / 80, -0.6, 0.6) }); }); } });
const calls = (w, delay) => snd(() => play('neigh2', { gain: 0.5, rate: 1.5, delay, pan: clamp((w.x - 50) / 60, -0.6, 0.6) }));
const doing = R => ({
  step(w, x, y, hind, v) {
    const deep = deepAt(y); R.prints.push([x, y, w.a, 0, driftAt(x, y)]); if (deep > 0.5) R.prints.pop(); if (v < 4) { if (v > 1 || deep) bit(R, { by: w.i, x, y, z: 0.2, vx: 0, vy: 0, vz: 3, r: 0.5, life: 0.4 }); return; }
    const s = Math.sin(w.a), c = Math.cos(w.a), z0 = driftAt(x, y), k = clamp(w.v / 50, 0.3, 1.2);
    puffs(R, hind ? 3 + Math.round(5 * deep) : 1 + Math.round(4 * deep), (h, h2) => ({ by: w.i, x: x + (h - 0.5) * 1.6, y: y - z0 + (h2 - 0.5), z: 0.2, vx: s * w.v * 0.35 + (h - 0.5) * 16 * k, vy: c * w.v * (0.2 + 0.3 * h2), vz: (4 + 13 * h2) * k * (1 + 0.6 * deep), r: (0.45 + 0.75 * h2) * (1 + 0.7 * deep), life: 0.35 + 0.3 * h, drag: 2, g: 34 }));
    if (hind) puffs(R, 5, (h, h2) => ({ by: w.i, dot: 1, x: x + (h - 0.5), y: y - z0, z: 0.4, vx: s * w.v * 0.4 + (h - 0.5) * 30, vy: c * w.v * (0.1 + 0.45 * h2), vz: 10 + 24 * h2 * k, r: 0.12 + 0.2 * h, life: 0.55 + 0.25 * h2, drag: 0.7, g: 62 }));
    if (hind && w.mode !== 'away' && !(R.clock - w.beat < 0.3)) { w.beat = R.clock; snd(() => play('hoof' + (1 + (R.beat = ((R.beat || 0) + 1) % 3)), { gain: (0.34 + 0.16 * k) * (Math.abs(w.y - R.y) < 40 ? 1 : 0.5) * (w.foal ? 0.6 : 1), rate: (w.foal ? 1.36 : 0.94 + 0.05 * w.i) + 0.05 * Math.random(), pan: clamp((w.x - R.x) / 45, -0.7, 0.7), lp: 3200 })); }
  },
  off(w) { ring(R, 10, w.x, w.y - driftAt(w.x, w.y), 1.5, 16, 8, w.i); },
  land(w, f) { if (f.arc < 3) { ring(R, 7, w.x, w.y + 1, 1.2, 14, 16, w.i); return; } ring(R, w.wall === 3 ? 26 : 16, w.x + Math.sin(w.a) * 3, w.y + 3, 2, 24, 26, w.i); snd(() => play('thud1', { gain: w.foal ? 0.35 : 0.5, rate: w.foal ? 1.15 : 0.8, pan: clamp((w.x - R.x) / 45, -0.7, 0.7), lp: 1400 })); if (w.foal) calls(w, 0.7); },
  shakes(w) { w.white = Math.max(w.white || 0, 0.01); w.shed = R.clock; puffs(R, 34, (h, h2) => ({ by: w.i, x: w.x + (h - 0.5) * 9, y: w.y + (h2 - 0.5) * 6, z: 5 + 4 * h2, vx: (h - 0.5) * 44, vy: (h2 - 0.5) * 16, vz: 6 + 14 * h, r: 0.5 + 0.9 * h2, life: 0.55 + 0.5 * h, drag: 1.8, g: 30 })); snd(() => play('snort2', { gain: 0.5, rate: 1.0, pan: clamp((w.x - 50) / 60, -0.6, 0.6) })); },
  cuts(w, q) { for (const [o, n, f] of [[w, 34, 0.7], [q, 46, 0.9]]) puffs(R, n, (h, h2) => ({ by: 9, x: o.x + (h - 0.5) * 4, y: o.y - driftAt(o.x, o.y) + (h2 - 0.5) * 3, z: 0.4, vx: Math.sin(o.a) * o.v * f * (0.3 + 0.7 * h2) + (h - 0.5) * 34, vy: Math.cos(o.a) * o.v * f * (0.3 + 0.7 * h2), vz: 8 + 22 * h2 * h, r: 0.6 + 1.3 * h2, life: 0.6 + 0.5 * h, drag: 2.2, g: 32 })); },
  rears(w) { snd(() => play('neigh2', { gain: 0.75, rate: 1.02, pan: clamp((w.x - 50) / 60, -0.6, 0.6) })); },
  start(w) { puffs(R, 10, (h, h2) => ({ by: w.i, x: w.x + (h - 0.5) * 5, y: w.y - 2 * h2, z: 0.3, vx: (h - 0.5) * 20, vy: -10 * h2, vz: 6 + 12 * h2, r: 0.6 + 0.8 * h2, life: 0.5 + 0.3 * h, g: 30 })); if (w.foal) calls(w, 0.55); },
});
const dogs = R => ({
  step(w, x, y, hind) { R.prints.push([x, y, w.a, 1, driftAt(x, y)]); if (w.v > 18) puffs(R, hind ? 3 : 1, (h, h2) => ({ by: 9, x: x + (h - 0.5), y: y - driftAt(x, y), z: 0.2, vx: Math.sin(w.a) * w.v * 0.3 + (h - 0.5) * 12, vy: Math.cos(w.a) * w.v * 0.25, vz: 3 + 8 * h2, r: 0.3 + 0.5 * h2, life: 0.3 + 0.2 * h, g: 34 })); },
  off() {}, land(w) { ring(R, 9, w.x, w.y + 1, 1.2, 15, 18, 9); snd(() => play('land', { gain: 0.3, rate: 1.4, pan: clamp((w.x - 50) / 60, -0.6, 0.6) })); },
  shy(w) { snd(() => play('snort2', { gain: 0.8, rate: 1.1, pan: clamp((w.x - 50) / 60, -0.6, 0.6) })); },
  back(w) { snd(() => { [0, 2, 4, 7].forEach((s, i) => bell(s, { vel: 0.4, after: 0.08 * i, pan: (w.x - 50) / 90 })); play('snort1', { gain: 0.5, delay: 0.15, pan: clamp((w.x - 50) / 60, -0.6, 0.6) }); }); },
  bark(w, n) { w.barked = R.clock; snd(() => { for (let i = 0; i < n; i++) play('dogbark' + (1 + (R.barks = ((R.barks || 0) + 1) % 2)), { gain: 0.5, rate: 1 + 0.04 * i, delay: 0.02 + 0.3 * i, pan: clamp((w.x - 50) / 60, -0.6, 0.6) }); }); },
});
function breathes(R, w) {
  const v = w.body.v || 0, every = v > 4 ? 0.52 : 2.3; w.air = (w.air ?? hash(w.i) * every) - R.dt; if (w.air > 0 || w.graze > 0.5) return; w.air = every * (0.85 + 0.3 * Math.random());
  const n = w.body.nose(), x = w.x + n[0] * w.k, y = w.y + n[1] * w.k * Q.FLAT, s = Math.sin(w.a), c = Math.cos(w.a);
  puffs(R, 4, (h, h2) => ({ breath: 1, x: x + (h - 0.5) * 0.6, y, z: n[2] * w.k + w.floor, vx: s * (w.v * 0.8 + 7) + (h - 0.5) * 4, vy: c * (w.v * 0.8 + 5 * h2), vz: 1.5 + 2 * h2, r: 0.5 + 0.6 * h2, life: v > 4 ? 0.45 : 1.1, drag: 2.4, g: -1.5 }));
}

const cell = (g, im, [x, y, w, h], [bx, by, bw, bh], X, Y, k) => { if (w > 0 && h > 0) g.drawImage(im, x, y, w, h, X + bx * k, Y + by * k, bw * k, bh * k); };
const seenX = (w, R) => w.x - R.back * w.v * Math.sin(w.a), seenY = (w, R) => w.y - R.back * w.v * Math.cos(w.a);
let DARK = null;
function drawHerd(R, S, A, g, u, top, bottom) {
  if (typeof document === 'undefined') return; const px = u * g.getTransform().a, at = R.n + ':' + px.toFixed(3) + ':' + top.toFixed(1); if (R.drew === at) return; R.drew = at; for (const w of R.all) w.pic = null;
  if (!Q) return; const L = R.all.filter(w => w.y > top - FAR && w.y - w.z < bottom + FAR && w.body.now[2]), clock = typeof performance === 'undefined' ? 0 : performance.now(); if (!L.length) { Q.pace(clock, false); return; }
  const H = A.s.horse && Q.theHorses(A.s.horse.im); if (!H) return;
  const lit = sunOf(S), out = H.draw(L.map(w => ({ body: w.body, k: w.k, z: 0, coat: w.coat, stout: w.foal ? 0.006 * w.old : 0.006, soft: parted(S) ? 1 - lit(w.x, w.y) : 0, white: w.white || 0 })), px, R.clock); L.forEach((w, i) => { w.pic = out[i]; });
  const c = DARK || (DARK = canvas(16, 16)), q = c.getContext('2d'); if (c.width !== H.canvas.width || c.height !== H.canvas.height) { c.width = H.canvas.width; c.height = H.canvas.height; }
  q.globalCompositeOperation = 'copy'; q.fillStyle = moonlit(S) ? '#454e68' : SHADE; q.drawImage(H.canvas, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillRect(0, 0, c.width, c.height); Q.pace(clock);
}
const horse = (g, w, R, sx, sy, u) => { const H = w.pic && Q.theHorses(), [X0, Y0, near] = seenAt(seenX(w, R), seenY(w, R) + 1.3 * sunkIn(w), w.floor), q = near * (1 + 0.011 * w.up), X = sx(X0), Y = sy(Y0); if (H) cell(g, H.canvas, w.pic.it, w.pic.box, X, Y, w.k * u * q); else Q.drawPlain(g, w.body, w.coat, X, Y, w.k * u); };

const dogOf = S => { const q = Q && openPictures(picsFor(S)).s.dog; return q ? Q.theDog(q.im, Q.SHOW.any) : null; };
const sunkIn = w => (w.sn && w.sn.snow ? w.sn.snow.q : 0);
function ploughs(g, w, R, sx, sy, u) {
  const q = sunkIn(w), I = soft('snow'); if (q < 0.03 || !I) return; const s = Math.sin(w.a), c = Math.cos(w.a), run = clamp(w.v / 30, 0, 1), X = seenX(w, R), Y = seenY(w, R) - w.floor + 1.3 * q;
  for (let j = 0; j < 11; j++) { const f = (j / 10 - 0.5) * 2, h = hash(j * 3.7 + w.i), x = X + s * f * 0.62 * w.wide + c * (h - 0.5) * 2.2, y = Y + c * f * 0.62 * w.wide * Q.FLAT + 0.5, up = run * (0.5 + 0.5 * f) * (1.2 + 0.9 * Math.sin(R.clock * (13 + 6 * h) + j * 2.1)), r = (1.0 + 0.5 * h + 0.5 * run) * q * (w.foal ? 0.8 : 1); g.globalAlpha = 0.92 * q; g.drawImage(I, sx(x) - 1.35 * r * u, sy(y - 0.35 * up) - r * u, 2.7 * r * u, 2 * r * u); }
  g.globalAlpha = 1;
}

export function ground(g, S, o, top, bottom, sx, sy, u) {
  const R = runOf(S, o), A = openPictures(picsFor(S)), sun = sunOf(S);
  snowGlints(g, A, R.now, sx, sy, u, Math.max(top, parted(S) ? parted(S) + 11 : ENDS - 60), bottom);
  if (R.ice) keep(() => { hoar(g, R.y, R.now, top, bottom, sx, sy, u); frostWaves(g, R.ice, R.clock, top, bottom, sx, sy, u); }, null, []);
  if (R.beds) keep(() => hollows(g, R.beds, sx, sy, u, top, bottom, 0), null, []);
  if (R.gran) keep(() => granTracks(g, S, R, o, u, sx, sy), null, []);
  keep(() => {
    g.save(); for (const [c, dx, dy, a] of [['#ffffff', 0.12, 0.16, 0.75], [PRINT, 0, 0, 0.62]]) { g.fillStyle = c; g.globalAlpha = a; g.beginPath(); for (const [x, y, an, , z] of R.prints) { if (y < top - 2 || y > bottom + 12) continue; const [X0, Y0] = z ? seenAt(x, y, z) : [x, y], X = sx(X0 + dx), Y = sy(Y0 + dy); g.moveTo(X + 0.44 * u * Math.cos(an), Y); g.ellipse(X, Y, 0.44 * u, 0.38 * u, -an, 0, TAU); } g.fill(); } g.restore();
    g.save(); for (const w of R.all) if (w.sn) snowsOf(S).trenches(g, w.sn, sx, sy, u, top, bottom); snowsOf(S).trenches(g, R, sx, sy, u, top, bottom); g.restore();
    drawHerd(R, S, A, g, u, top, bottom);
    { const D = R.dog; if (D) { D.pic = null; const T = D.body.now && D.y > top - 14 && D.y < bottom + 14 && dogOf(S); if (T) { D.pic = Q.drawDog(T, D, u * g.getTransform().a, R.clock);
      const c = once('dogdark', () => canvas(16, 16)), q = c.getContext('2d'); if (c.width !== T.canvas.width || c.height !== T.canvas.height) { c.width = T.canvas.width; c.height = T.canvas.height; } q.globalCompositeOperation = 'copy'; q.fillStyle = SHADE; q.drawImage(T.canvas, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillRect(0, 0, c.width, c.height);
      g.save(); g.globalCompositeOperation = 'darken'; g.imageSmoothingEnabled = true; g.globalAlpha = 0.86 * sun(D.x, D.y); { const [X, Y, near] = seenAt(seenX(D, R), seenY(D, R), D.floor); cell(g, c, D.pic.dark, D.pic.floor, sx(X), sy(Y), Q.DOG.k * u * near); } g.restore(); } } }
    g.save(); g.globalCompositeOperation = 'darken'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; const live = Q && Q.theHorses();
    for (const w of R.all) { if (w.y < top - FAR || w.y > bottom + FAR) continue; const [X0, Y0] = seenAt(seenX(w, R), seenY(w, R), w.floor), X = sx(X0), Y = sy(Y0); g.globalAlpha = (0.88 - 0.02 * w.up) * sun(w.x, w.y); if (!g.globalAlpha) continue; if (w.pic && live) cell(g, DARK, w.pic.dark, w.pic.floor, X, Y, w.k * u); else Q.drawPlain(g, w.body, w.coat, X, Y, w.k * u, SUN, moonlit(S) ? '#454e68' : SHADE); }
    g.restore();
    const I = soft('shade'); if (I && parted(S)) { g.save(); for (const w of R.all) { const dim = 1 - sun(w.x, w.y); if (w.y < top - FAR || w.y > bottom + FAR || dim < 0.02) continue; const s = Math.sin(w.a), c = Math.cos(w.a), X = seenX(w, R), Y = seenY(w, R) - w.floor, far = 1 / (1 + 0.16 * w.up); g.globalAlpha = 0.5 * far * dim; for (const [f, r] of [[-0.42, 0.52], [0, 0.58], [0.4, 0.5]]) { const q = r * w.wide * (1 + 0.05 * w.up) * u; g.drawImage(I, sx(X + s * f * w.wide) - 1.25 * q, sy(Y + c * f * w.wide * Q.FLAT) - 0.8 * q, 2.5 * q, 1.6 * q); } } g.restore(); }
    g.save(); for (const b of R.bits) { if (b.dot || b.breath) continue; const [x, y, z, p] = bitAt(b, R.clock); if (p <= 0 || p >= 1 || z < 1 || y < top || y > bottom) continue; const r = b.r * (1.1 + p) * u; g.globalAlpha = 0.3 * (1 - p) * Math.min(1, z / 5); g.drawImage(I, sx(x + z * SUN[0] * 0.5) - r, sy(y + z * SUN[1] * 0.5) - 0.6 * r, 2 * r, 1.2 * r); } g.restore();
  }, null, []);
}

export function things(S, o, u, sx, sy, top, bottom, w, h) {
  const R = runOf(S, o), A = openPictures(picsFor(S)), out = [], live = !o.calm, t = R.now;
  for (const [i, [x, y, name, k]] of G.trees.entries()) {
    if (y < top - 3 || y > bottom + 44) continue; const sway = +name.slice(1) < 9 ? 0.008 : 0;
    const hit = S.down > 0 && S.fall && S.fall.o, n = +name.slice(1), pic = A.s[name]; if (!pic) continue; const open = n > 10 || !isUp() ? 0 : opening(R.windows || (R.windows = new Map()), i, hidesHer({ x: pic.x * k, y: pic.y * k, w: pic.w * k }, x, y, 0, n > 8 ? STACK : TREE, S, o), R.dt);
    out.push({ y: hit && Math.abs(hit.x - x) < 1 && Math.abs(hit.y - y) < 1 && (n < 9 || !isUp()) ? Math.min(y, o.y - 0.02) : y, real: h => through(h, sx(o.x), sy(o.y - 3), 9 * u, 0.6 * open, g => { if (live && sway) { g.translate(sx(x), sy(y)); g.transform(1, 0, sway * Math.sin(t * 1.0 + x * 0.3 + y * 0.05), 1, 0, 0); g.translate(-sx(x), -sy(y)); } const bare = A.s['s' + name.slice(1)], put = s => stands_(g, s, name, x, y, k, u, sx, sy); if (R.ice && +name.slice(1) < 11) { g.globalAlpha = 1; const flat = g.getTransform(), up = f => a => { g.save(); g.setTransform(flat); if (a != null) g.globalAlpha = a; f(); g.restore(); }; stood(g, x, y, 0, 28, u, sx, sy); frostTree(g, R.ice, i, R.clock, A.s[name], k, 0, 0, u, up(() => put(A.s[name])), up(() => put(bare))); } else put(parted(S) && y > edge(x, parted(S)) - 6 ? bare : A.s[name]); } ) });
  }
  if (cameDown(S)) hillThings(S, R, A, o, out, u, sx, sy, top, bottom);
  if (R.bits.some(b => b.by === HERS)) out.push({ y: o.y - 0.5, real: g => keep(() => { g.save(); drawBits(g, R, HERS, sx, sy, u, top, bottom); g.restore(); }, null, []) });
  const D = R.dog; if (D && D.pic && D.y > top - 12 && D.y - D.up < bottom + 12) out.push({ y: seenY(D, R) + (D.fly ? 2 : 0), real: g => keep(() => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.save(); drawBits(g, R, 9, sx, sy, u, top, bottom); g.restore(); const T = dogOf(S); if (T) { const [X, Y, near] = seenAt(seenX(D, R), seenY(D, R), D.floor + D.up); cell(g, T.canvas, D.pic.it, D.pic.box, sx(X), sy(Y), Q.DOG.k * u * near * (1 + 0.007 * D.up)); } }, null, []) });
  for (const w1 of R.all) if (w1.y > top - FAR && w1.y - w1.z < bottom + FAR) out.push({ y: seenY(w1, R) + (w1.fly ? 2 : 0), real: g => keep(() => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.save(); drawBits(g, R, w1.i, sx, sy, u, top, bottom); g.restore(); horse(g, w1, R, sx, sy, u); ploughs(g, w1, R, sx, sy, u); }, null, []) });
  if (!o.calm) snowsOf(S).snowThings(S, R, out, sx, sy, u, top, bottom);
  return out;
}

function drawBits(g, R, by, sx, sy, u, top, bottom) {
  const I = soft('snow'), B = soft('breath'); if (!I) return; const dots = [];
  for (const b of R.bits) {
    if (b.by !== by) continue; const [x0, y, z, p] = bitAt(b, R.clock); if (p >= 1 || p <= 0) continue; const [x, Y, near] = seenAt(x0, y, z); if (Y < top - 5 || Y > bottom + 5) continue;
    if (b.dot) { if (z > 0.05 || p < 0.1) dots.push([x, Y, near * b.r * (1 - 0.6 * p)]); continue; }
    if (b.by === HERS) { const r = near * b.r * (0.9 + 1.4 * p); g.globalAlpha = 0.85 * (1 - p) * ss((R.clock - b.at) / 0.05); g.drawImage(soft('shade'), sx(x + 0.45) - r * u, sy(Y + 0.8) - r * u, 2 * r * u, 2 * r * u); }
    const e = R.clock - b.at, r = near * b.r * (0.35 + 0.65 * ss(e / 0.12)) * (1 + (b.breath ? 2.6 : 1.4) * p); g.globalAlpha = (b.breath ? 0.5 : 0.8) * (1 - p) * ss(e / 0.05); g.drawImage(b.breath ? B : I, sx(x) - r * u, sy(Y) - r * u, 2 * r * u, 2 * r * u);
  }
  g.globalAlpha = 1; if (dots.length) { g.fillStyle = '#fffdf8'; g.beginPath(); for (const [x, y, r] of dots) { g.moveTo(sx(x) + r * u, sy(y)); g.arc(sx(x), sy(y), r * u, 0, 7); } g.fill(); }
}
export function air(g, S, o, u, sx, sy, top, bottom, under = false) {
  if (under) return; const R = runOf(S, o), A = openPictures(picsFor(S));
  keep(() => {
    const I = soft('smoke'); if (I) for (const [i, [x, y, dx, z]] of (cameDown(S) ? [...G.smoke, HILL_LAYOUT.smoke] : G.smoke).entries()) { if (y - z < top - 14 || y - z - 60 > bottom) continue; for (let j = 0; j < 16; j++) { const q = (R.now * 0.07 + j / 16 + i * 0.3) % 1, [X, Y, near] = seenAt(x + dx + 9 * q * q + 1.6 * Math.sin(q * 7 + R.now * 0.4 + i) * q, y, z + 40 * q), r = near * (1.1 + 6.4 * q), a = 0.55 * ss(q / 0.08) * (1 - q) ** 1.2; g.globalAlpha = a; g.drawImage(I, sx(X) - r * u, sy(Y) - r * u, 2 * r * u, 2 * r * u); } }
    const N = soft('snow'); if (N) for (const w of WALLS) { if (w.y < top - 6 || w.y - 20 > bottom) continue; for (let j = 0; j < 12; j++) { const q = (R.now * 0.16 + hash(j * 3.1 + w.y)) % 1, x = w.a - 10 + 74 * hash(j * 7.7 + w.y) + 16 * q, r = 0.6 + 1.7 * q; const [X, Y] = seenAt(x, w.y, w.h + 0.6 + 1.5 * q - 3 * q * q); g.globalAlpha = 0.5 * ss(q / 0.15) * (1 - q); g.drawImage(N, sx(X) - r * u, sy(Y) - 0.6 * r * u, 2.6 * r * u, 1.2 * r * u); } }
    drawBits(g, R, undefined, sx, sy, u, top, bottom);
    const M = !parted(S) && top < ENDS && shade(moonlit(S) ? NIGHT : DIM);
    if (M && !moonlit(S)) {
      const T = g.getTransform(), join = cameDown(S) && top < -60 ? (Math.round(T.d * sy(Math.min(bottom + 4, -60)) + T.f) - T.f) / T.d : null, X = sx(-60), W = sx(160) - X;
      g.save(); g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.globalAlpha = 1;
      if (join != null) { g.fillStyle = `rgb(${DIM})`; g.fillRect(X, sy(top) - 4, W, join - sy(top) + 4); g.beginPath(); g.rect(X, join, W, sy(bottom) - join + 9 * u); g.clip(); }
      g.drawImage(M, sx(-12), sy(-400), sx(112) - sx(-12), sy(ENDS) - sy(-400)); g.restore();
    }
    if (M && cameDown(S)) hillGlow(g, R, u, sx, sy, top);
    if (clears(S) && top < GLOOMS) { const D = gloom(); if (D) { g.save(); g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.globalAlpha = 1; g.drawImage(D, sx(-12), sy(-400), sx(112) - sx(-12), sy(GLOOMS) - sy(-400)); g.restore(); } snowfall(g, R.now, top, bottom, sx, sy, u, 2.3, (x, y) => 1 - ss((y - edge(x) + 26) / 40)); }
    if (asleep(S)) { if (top < DAWN + 60) mist(g, S, R, top, bottom, sx, sy, u, lowMist, ROSY); firstLight(g, x => edge(x, DAWN), top, sx, sy); }
    if (R.ice) { frostBits(g, R.ice, R.clock, sx, sy, u, top, bottom); diamondDust(g, R.now, top, bottom, sx, sy, u); }
    if (moonlit(S)) moonlight(g, S, R, top, bottom, sx, sy, u, M && [M, -400, ENDS]);
    const rush = clamp((S.sling || 0) / 0.32, 0, 1) * (S.down > 0 || S.ended ? 0 : 1);
    if (rush > 0.08) { g.lineCap = 'round'; g.strokeStyle = '#ffffff'; const Y = R.y - (S.world.up || 0); for (let j = 0; j < 14; j++) { const h = hash(j * 4.3), c = (R.t * (2.2 + h) + h * 7) % 1, x = R.x + (j % 2 ? 1 : -1) * (4.5 + 12 * hash(j * 2.9)), y = Y + 32 - 80 * c, l = 5 + 9 * h; g.globalAlpha = 0.55 * rush * Math.sin(Math.PI * c); g.lineWidth = (0.18 + 0.26 * h) * u; g.beginPath(); g.moveTo(sx(x), sy(y)); g.lineTo(sx(x + (R.x - x) * 0.05), sy(y - l)); g.stroke(); } g.globalAlpha = 1; }
  }, null, []);
}

export const dress = (g, u, S) => { const R = RUNS.get(S), h = R && !(S.air > 0) && !(S.down > 0) ? snowsOf(S).lifted(R) : 0; if (h) g.translate(0, -h * u); };
export const height = S => above(S), carried = () => 0;
export const stands = S => !(S.air > 0);
const above_ = S => (cameDown(S) ? 1 - ss((S.y + 30) / 90) : 0);
export const shadow = S => `rgba(104,126,196,${lerp(0.6 * (0.3 + 0.7 * sunOf(S)(S.x, S.y)), CAST.a, above_(S)).toFixed(2)})`, castFor = S => sunOf(S);
export const nearer = S => { const W = S.world, h = W.hop, o = W.over, up = W.up || 0; if (W.set > 0 && !(S.air > 0) && !(S.down > 0)) return 0.25 * up - 4 * ss((S.time - W.set) / 0.16); if (h && S.air > 0) return 0.25 * up + (h.clip ? 1 : 1.8) * h.arc * Math.sin(Math.PI * clamp(1 - S.air / h.T, 0, 1)); return o && S.down > 0 ? 0.25 * up + 1.5 * o.arc * Math.sin(Math.PI * clamp((S.time - o.t) / o.T, 0, 1)) : 0.25 * up; };
export const falls = S => { const k = above_(S); return k > 0 ? SUN.map((v, i) => lerp(v, CAST.falls[i], k)) : parted(S) && sunOf(S)(S.x, S.y) < 0.5 ? [0.2, 0.1] : SUN; };
export const lookUp = S => { const z = 0.8 * (S.world.eye || 0); return (RISE.down + z) / (1 - z / RISE.eye) - RISE.down; };
export const lifted = (S, x, y) => driftAt(x, y);
const HELD = new WeakMap(), REST = { lift: 0, ln: 0, cast: 1, trick: {} };
export function stance(S) {
  if (S.world.hop && S.world.hop.drift) { HELD.delete(S); return null; }
  const to0 = holds(S), as = to0 ? to0.as : '', t = S.time; let H = HELD.get(S); if (!H || t < H.t - 0.05) HELD.set(S, H = { as, at: -9, from: REST, now: REST });
  const ln = clamp(S.vx / 62, -0.95, 0.95); if (as !== H.as) { H.as = as; H.at = t; H.from = { ...H.now, ln: H.now === REST ? ln : H.now.ln }; } H.t = t;
  const k = ss((t - H.at) / (S.down > 0 ? 0.001 : 0.14)); if (!to0 && k >= 1) { H.now = REST; return null; }
  const to = to0 || { ...REST, ln }, trick = {}; for (const n of new Set([...Object.keys(H.from.trick), ...Object.keys(to.trick)])) trick[n] = lerp(H.from.trick[n] || 0, to.trick[n] || 0, k);
  return (H.now = { lift: lerp(H.from.lift, to.lift, k), ln: lerp(H.from.ln, to.ln, k), cast: 1, trick });
}
function holds(S) {
  const W = S.world; if (S.down > 0 || S.ended) return null; const ln = clamp(S.vx / 62, -0.95, 0.95), hump = (x, c, w) => Math.max(0, 1 - ((x - c) / w) ** 2);
  if (W.hop && S.air > 0) {
    const q = clamp(1 - S.air / W.hop.T, 0, 1), e = q * W.hop.T, big = W.hop.i === 2 ? 1.15 : 1;
    if (W.hop.clip) return { as: 'clip', lift: 0.12 + 0.2 * Math.sin(Math.PI * q), ln: ln * 0.5 + 0.3 * W.hop.side * q, trick: { trip: ss(q / 0.2) * (1 - ss((q - 0.66) / 0.34)), reel: e, side: W.hop.side } };
    return { as: 'leap', lift: 0.45 * Math.sin(Math.PI * q), ln: ln * 0.7, trick: { ext: 1.3 * hump(q, 0.06, 0.24) + 1.1 * hump(q, 0.92, 0.24), tuck: big * hump(q, 0.45, 0.32), spread: 0.75 * hump(q, 0.36, 0.42), wing: Math.min(1, 1.4 * hump(q, 0.38, 0.44)), tips: 0.42 * hump(q, 0.1, 0.24) - 0.16 * hump(q, 0.78, 0.22), load: 1 - ss(q / 0.14), reach: 0.8 * hump(q, 0.92, 0.22) } };
  }
  if (W.set > 0 && !(S.air > 0)) return { as: 'set', lift: 0, ln, trick: { absorb: 1.2 * ss((S.time - W.set) / 0.16), load: ss((S.time - W.set - 0.04) / 0.2) } };
  { const e = S.time - (W.landed ?? -9); if (e >= 0 && e < 0.42 && !(S.air > 0) && !S.wob) return { as: 'land', lift: 0, ln, trick: { absorb: 1.4 * W.hard * ss(e / 0.05) * (1 - ss((e - 0.1) / 0.32)) } }; }
  return null;
}
