import { el } from '../core/util.js';
import { Coin } from './slalomcoin.js';
import { keep } from './slalompalette.js';
import { across, downhill, drawTracks } from './slalomrun.js';
import { LAY as wideHill, PICS as widePics } from './slalomwideopenlay.js';
import { LAY as gladeHill, PICS as gladePics } from './slalomgladelay.js';
import { LAY as appleHill, PICS as applePics } from './slalomorchardlay.js';
import { LAY as liftHill, PICS as liftPics } from './slalomliftlinelay.js';
import { LAY as raceHill, PICS as racePics } from './slalomracelay.js';
import { PICS as funnelPics } from './slalomfunnellay.js';
import { LAY as larchHill, PICS as larchPics } from './slalomlarchlay.js';
import { LAY as bowlHill, PICS as bowlPics } from './slalombowllay.js';
import { LAY as lakeHill, PICS as lakePics } from './slalomlakelay.js';
import { PICS as pondPics } from './slalombeaverslay.js';
import { PICS as yardPics } from './slalomyardlay.js';
import { LAY as dawnHill, PICS as dawnPics } from './slalomdawnlay.js';
import { LAY as burnHill, PICS as burnPics } from './slalomburnlay.js';
import { PICS as dunePics } from './slalomduneslay.js';
import { LAY as moonHill, PICS as moonPics } from './slalommoonlesslay.js';
import { PICS as meltPics } from './slalommeltlay.js';
import { PICS as polePics } from './slalompolarlay.js';
import { RAFTS, half } from './slalommelt.js';
import { LAY as flowerHill, PICS as flowerPics } from './slalomflowerslay.js';
import { LAY as seaHill, PICS as seaPics } from './slalomsealong.js';
import { LAY as giantHill, PICS as giantPics } from './slalomgiantslay.js';
import { LAY as basinHill, PICS as basinPics } from './slalombasinslay.js';
import { LAY as pillowHill, PICS as pillowPics } from './slalompillowslay.js';
import { PICS as ridgePics } from './slalomridgelay.js';
import { LAY as braidHill, PICS as braidPics } from './slalombraidslay.js';
import { PICS as cliffPics } from './slalomclifflay.js';
import { PICS as forksPics } from './slalomforkslay.js';
import { PICS as icePics } from './slalomglacierlay.js';
import { LAY as chuteHill, PICS as chutePics } from './slalomavalanchelay.js';
import { PICS as trainPics } from './slalomtrainlay.js';
import { LAY as bathHill, PICS as bathPics } from './slalommonkeyslay.js';
import { PICS as ribbonPics } from './slalomwhitepics.js';
import { PICS as reinPics } from './slalomreinlay.js';
import { PICS as lavaPics } from './slalometnalay.js';
import { PICS as roadPics } from './slalomroadlay.js';

const floePics = { dir: 'ends/13-drift-ice', p: 3, x0: -12, x1: 112, y0: -64, strip: 480, g: [0, 1, 2, 3, 4, 5].map(k => `hill-${k}.webp`) };
const chuteSmall = { ...chutePics, spr: [0, 1, 2, 3].map(k => ['whole' + k, `../ends/20-the-avalanche/tree-${k}.webp`, -0.7, -38 / 30, 1.4, 56 / 30]) };
export const VIEWS = {
  1: { at: '01-wide-open', near: 0.475, snow: '#c3dbf9', ink: 'dark', sky: 'light', shade: '26,66,132', sun: [4, 22, '255,226,176'], air: 'few', ski: [0.492, 0.619], pics: widePics, trees: wideHill.trees },
  2: { at: '02-birch-glade', near: 0.4727, snow: '#cfb0bd', ink: 'dark', sky: 'dark', sun: [4, 24, '255,204,140'], air: 'needles', ski: [0.492, 0.619], pics: gladePics, trees: gladeHill.trees },
  3: { at: '03-metronome', near: 0.3811, snow: '#e7e5ee', ink: 'dark', sky: 'dark', sun: [96, 22, '255,226,170'], air: 'few', head: 0.33, ski: [0.492, 0.622], pics: applePics, trees: appleHill.trees.map(([x, y, , k, , s]) => [x, y, `t${k}0`, s]) },
  4: { at: '04-lift-line', near: 0.4916, snow: '#5d53a7', ink: 'light', sky: 'light', shade: '54,34,120', sun: [92, 40, '255,150,130', 0.5], air: 'snow', ski: [0.448, 0.634], pics: liftPics, trees: liftHill.trees, isles: () => roofs() },
  5: { at: '05-giant-slalom', near: 0.4844, snow: '#cea1b6', ink: 'dark', sky: 'dark', sun: [96, 28, '255,196,110'], air: 'few', ski: [0.492, 0.631], pics: racePics, trees: raceHill.trees },
  6: { at: '06-the-funnel', near: 0.4705, snow: '#f3e2ef', ink: 'dark', sky: 'dark', sun: [4, 22, '255,214,170'], air: 'few', ski: [0.492, 0.619], pics: funnelPics },
  7: { at: '07-golden-larches', near: 0.4822, snow: '#c3c8ec', ink: 'dark', sky: 'dark', sun: [4, 20, '255,206,130'], air: 'needles', ski: [0.49, 0.625], pics: larchPics, trees: larchHill.trees },
  8: { at: '08-powder-bowl', near: 0.2738, snow: '#dedefa', ink: 'dark', sky: 'light', shade: '26,66,150', sun: [98, 16, '255,232,196', 0.7], air: 'needles', head: 0.27, ski: [0.5, 0.632], pics: bowlPics, trees: [...bowlHill.trees, ...bowlHill.ghosts.map(([x, y, , , i, k]) => [x, y, 'g' + i, k])] },
  9: { at: '09-glass-lake', near: 0.2761, snow: '#4c59bd', ink: 'light', sky: 'light', shade: '20,22,84', sun: [100, 30, '255,140,130', 0.4], air: 'few', head: 0.29, ski: [0.5, 0.626], pics: lakePics, trees: [...[...lakeHill.firs, ...lakeHill.wood].map(([x, y, i, k]) => [x, y, 'f' + i, k]), ...lakeHill.drowned.map(([x, y, i, k]) => [x, y, 's' + i, k])] },
  10: { at: '10-beaver-ponds', near: 0.49, snow: '#efdced', ink: 'dark', sky: 'light', shade: '30,84,170', sun: [-6, 12, '255,226,176', 0.6], air: 'few', ski: [0.738, 0.65], pics: pondPics },
  11: { at: '11-the-log-yard', near: 0.3427, snow: '#dcc9da', ink: 'dark', sky: 'dark', sun: [2, 20, '255,224,176', 0.7], air: 'few', head: 0.33, ski: [0.507, 0.621], pics: yardPics },
  12: { at: '12-first-light', near: 0.3355, snow: '#a097d9', ink: 'dark', sky: 'dark', sun: [52, 35, '255,226,170', 0.4], air: 'few', head: 0.34, ski: [0.538, 0.61], pics: dawnPics, trees: dawnHill.trees },
  13: { at: '13-drift-ice', near: 0.4388, snow: '#a199dd', ink: 'dark', sky: 'light', shade: '58,50,130', veil: 0.6, sun: [96, 34, '255,200,140', 0.8], air: 'snow', ski: [0.563, 0.629], pics: floePics },
  14: { at: '14-the-giants', near: 0.4777, snow: '#f2cfc8', ink: 'dark', sky: 'light', shade: '34,20,22', sun: [96, 4, '255,214,150', 0.8], air: 'few', ski: [0.504, 0.621], pics: giantPics, trees: [...giantHill.big, ...giantHill.trees] },
  15: { at: '15-the-steam-basins', near: 0.4911, snow: '#e0d4ed', ink: 'dark', sky: 'light', shade: '24,70,150', veil: 0.58, sun: [4, 22, '255,226,186'], air: 'few', head: 0.3, ski: [0.55, 0.632], pics: basinPics, trees: basinHill.trees },
  16: { at: '16-the-pillows', near: 0.355, snow: '#dab4ea', ink: 'dark', sky: 'light', shade: '34,70,150', veil: 0.62, sun: [4, 26, '255,214,180'], air: 'few', head: 0.355, ski: [0.516, 0.617], pics: pillowPics, trees: pillowHill.wood },
  17: { at: '17-the-forks', near: 0.4805, snow: '#bbbcf1', ink: 'dark', sky: 'light', shade: '22,62,150', sun: [4, 22, '255,226,190'], air: 'snow', ski: [0.738, 0.628], pics: forksPics },
  18: { at: '18-the-cornice', near: 0.4822, snow: '#e2d9e6', ink: 'dark', sky: 'light', shade: '38,74,140', sun: [4, 26, '255,200,130'], air: 'sand', ski: [0.495, 0.625], pics: dunePics },
  19: { at: '19-glacier', near: 0.4738, snow: '#8885f3', ink: 'dark', sky: 'light', shade: '58,34,120', sun: [98, 28, '255,170,140', 0.6], air: 'few', head: 0.3, ski: [0.733, 0.617], pics: icePics },
  20: { at: '20-the-avalanche', near: 0.485, snow: '#e0defa', ink: 'dark', sky: 'light', shade: '18,58,140', veil: 0.64, sun: [2, 14, '255,232,200'], air: 'snow', head: 0.33, ski: [0.547, 0.634], pics: chuteSmall, trees: chuteHill.trees.map(([x, y, h, k]) => [x, y, 'whole' + k, h]) },
  21: { at: '21-big-air', near: 0.4705, snow: '#9a91ea', ink: 'dark', sky: 'light', shade: '76,36,120', sun: [98, 30, '255,180,170', 0.6], air: 'few', head: 0.2, ski: [0.78, 0.622], pics: trainPics },
  22: { at: '22-moonless', near: 0.4755, snow: '#2f449c', ink: 'light', sky: 'light', shade: '14,18,62', sun: [30, 58, '255,140,90'], air: 'few', ski: [0.49, 0.62], pics: moonPics, trees: moonHill.trees, tint: '#6272c4' },
  23: { at: '23-the-ridge', near: 0.4816, snow: '#b399e3', ink: 'dark', sky: 'light', shade: '86,42,120', veil: 0.62, sun: [84, 34, '255,196,180', 0.5], air: 'snow', ski: [0.548, 0.629], pics: ridgePics },
  24: { at: '24-the-ice-sheet', near: 0.4627, snow: '#c6d9fa', ink: 'dark', sky: 'light', shade: '32,72,150', sun: [4, 22, '255,226,176'], air: 'snow', ski: [0.49, 0.608], pics: meltPics, under: '#2f7196', isles: path => rafts(path) },
  26: { at: '26-creek-crossing', near: 0.4816, snow: '#d6bce6', ink: 'dark', sky: 'light', shade: '34,66,150', veil: 0.62, sun: [96, 28, '255,214,180', 0.7], air: 'few', ski: [0.723, 0.633], pics: braidPics, trees: braidHill.trees },
  27: { at: '27-the-burn', near: 0.4538, snow: '#5d57a6', ink: 'light', sky: 'light', shade: '24,26,76', sun: [30, 56, '255,130,60', 0.35], air: 'embers', fire: [0.33, 0.53, 0.08], ski: [0.503, 0.617], pics: burnPics, trees: burnHill.firs.map(([x, y, k, i]) => [x, y, 's' + i, k]) },
  28: { at: '28-the-wall', near: 0.4672, snow: '#d3b7e6', ink: 'dark', sky: 'light', shade: '40,42,126', veil: 0.68, sun: [96, 24, '255,190,170', 0.6], air: 'snow', ski: [0.724, 0.638], pics: cliffPics },
  29: { at: '29-first-flowers', near: 0.4866, snow: '#e4ecf6', ink: 'dark', sky: 'light', shade: '22,78,168', low: 1, sun: [6, 14, '255,226,160'], air: 'petals', ski: [0.49, 0.632], sway: 0.4, pics: flowerPics, trees: flowerHill.trees },
  30: { at: '30-snow-monkeys', near: 0.3022, snow: '#a1a3f1', ink: 'dark', sky: 'light', shade: '26,50,130', sun: [96, 24, '255,214,190', 0.5], air: 'snow', ski: [0.73, 0.625], pics: bathPics, trees: bathHill.trees },
  31: { at: '31-down-to-the-sea', near: 0.48, snow: '#5e54ae', ink: 'light', sky: 'light', shade: '66,30,110', sun: [68, 42, '255,196,120', 0.5], air: 'snow', ski: [0.445, 0.64], pics: seaPics, trees: seaHill.trees, under: '#16405c', isles: () => floes() },
  32: { at: '32-ribbons-of-snow', near: 0.4855, snow: '#dab0cd', ink: 'dark', sky: 'light', shade: '52,48,130', veil: 0.6, sun: [4, 22, '255,206,160', 0.8], air: 'few', ski: [0.558, 0.633], pics: ribbonPics },
  33: { at: '33-reindeer-drive', near: 0.4011, snow: '#9f9be7', ink: 'dark', sky: 'light', shade: '66,48,130', veil: 0.6, sun: [98, 32, '255,200,170', 0.7], air: 'few', ski: [0.743, 0.622], pics: reinPics },
  34: { at: '34-mount-etna', near: 0.4894, snow: '#5c66d2', ink: 'light', sky: 'light', shade: '40,14,70', sun: [30, 27, '255,120,60', 0.35], air: 'embers', fire: [0.34, 0.26, 0.05], head: 0.3, ski: [0.567, 0.634], pics: lavaPics, under: '#e2611f' },
  35: { at: '35-polar-star', near: 0.4516, snow: '#bdb0de', ink: 'dark', sky: 'light', shade: '38,58,140', sun: [4, 26, '255,190,140'], air: 'few', ski: [0.52, 0.62], pics: polePics, herd: 1 },
  36: { at: '35-winter-road', near: 0.4927, snow: '#d4bdee', ink: 'dark', sky: 'light', shade: '38,58,140', veil: 0.62, sun: [92, 30, '255,206,170', 0.5], air: 'few', head: 0.385, ski: [0.733, 0.641], pics: roadPics },
};
export const viewFor = S => (S && S.mode === 'course' && VIEWS[S.course]) || null;
const FEET = 0.655;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const file = (v, n) => `courses/ends/${v.at}/${n}.webp`;
const roofs = () => { const { hut: h, deck: d } = liftHill; return [[[h.x - h.half, h.y0 - h.eave], [h.x + h.half, h.y0 - h.eave], [h.x + h.half, h.y1], [d.b, d.y0], [d.b, d.y1], [d.a, d.y1], [d.a, d.y0], [h.x - h.half, h.y1]]]; };
const floes = () => (seaHill.floes || []).map(([x, y, a, b]) => Array.from({ length: 18 }, (_, i) => [x + a * Math.cos(i / 9 * Math.PI), y + b * Math.sin(i / 9 * Math.PI)]));
const rafts = path => RAFTS.map(r => { const mid = across(path, (r.y0 + r.y1) / 2), ys = Array.from({ length: 13 }, (_, i) => r.y0 + (r.y1 - r.y0) * i / 12); return [...ys.map(y => [mid - half(r, y)[0], y]), ...ys.reverse().map(y => [mid + half(r, y)[1], y])]; });
let kept = null;
const picture = src => { const i = new Image(); i.decoding = 'async'; i.src = src; i.ready = i.decode ? i.decode().then(() => i, () => null) : new Promise(ok => { i.onload = () => ok(i); i.onerror = () => ok(null); }); return i; };
export function warmView(v) {
  if (!v || typeof Image === 'undefined') return null;
  if (!kept || kept.v !== v) {
    const K = kept = { v, soft: picture(file(v, 'soft')), relief: picture(file(v, 'medal')), far: picture(file(v, v.herd ? 'herd' : 'far')), near: picture(file(v, 'near')), herd: v.herd ? import('./slalomnarwhals.js').then(m => (m.warmHerd(`courses/ends/${v.at}/`), m), () => null) : null };
    Promise.all([K.soft.ready, K.relief.ready, K.far.ready, K.near.ready]).then(p => { if (kept === K && !p.every(Boolean)) kept = null; });
  }
  return kept;
}

const some = Math.random;
const AIR = {
  snow: { n: 54, make: () => ({ r: 0.7 + some() ** 3 * 2.6, vx: -7 + some() * 10, vy: 16 }) },
  few: { n: 26, make: () => ({ r: 0.6 + some() ** 3 * 1.6, vx: -4 + some() * 6, vy: 10 }) },
  needles: { n: 22, make: () => ({ r: 1 + some() * 1.1, vx: 9 + some() * 12, vy: 15, turn: some() * 7, spin: -1.5 + some() * 3, c: ['#d9962f', '#e8b04a', '#b9741f'][some() * 3 | 0] }) },
  petals: { n: 13, make: () => ({ r: 1.5 + some() * 1.5, vx: 10 + some() * 14, vy: 9, turn: some() * 7, spin: -1 + some() * 2, c: ['#ffffff', '#f6c9d8', '#fff1c4'][some() * 3 | 0] }) },
  embers: { n: 20, even: true, make: () => ({ r: 0.75 + some() ** 2 * 1.4, life: 2.6 + some() * 3.4, age: -some() * 6, from: some() - 0.5, lean: 0.02 + some() * 0.10, up: 0.10 + some() * 0.17 }) },
  sand: { n: 30, make: () => ({ r: 0.5 + some() * 0.6, vx: 150 + some() * 190, vy: 0, long: 24 + some() * 60, low: 0.40 + some() * 0.24 }) },
};
class Air {
  constructor(kind, fire = null) { this.k = AIR[kind] || AIR.snow; this.kind = kind; this.fire = fire; this.c = el('canvas', { class: 'fv-air' }); this.P = null; }
  draw(W, H, t, dt, on) {
    const c = this.c, q = Math.min(2, window.devicePixelRatio || 1); if (c.width !== Math.round(W * q) || c.height !== Math.round(H * q)) { c.width = Math.round(W * q); c.height = Math.round(H * q); }
    if (!this.P) this.P = Array.from({ length: Math.round(this.k.n * (this.k.even ? 1 : clamp(W * H / 330000, 0.8, 2))) }, () => ({ ...this.k.make(), x: some(), y: some(), w: some() * 7 }));
    const g = c.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H); const up = Math.min(1, t / 2.5);
    if (this.fire) { if (on) keep(() => this.sparks(g, t, dt, on, up), null, []); return; }
    for (const p of this.P) {
      const near = p.r / 2; p.x += (p.vx * (0.5 + near) + Math.sin(t * 0.8 + p.w) * 7) * dt / W; p.y += p.vy * (0.6 + near) * dt / H;
      if (p.y > 1.03) { p.y = -0.03; p.x = some(); } if (p.x > 1.12) p.x = -0.12; if (p.x < -0.12) p.x = 1.12;
      const x = p.x * W, y = (p.low || p.y) * H;
      if (p.long) { const a = 0.34 * up * Math.sin(Math.PI * clamp(p.x, 0, 1)), l = g.createLinearGradient(x - p.long, 0, x, 0); l.addColorStop(0, 'rgba(246,206,170,0)'); l.addColorStop(1, `rgba(246,206,170,${a.toFixed(3)})`); g.strokeStyle = l; g.lineWidth = p.r; g.beginPath(); g.moveTo(x - p.long, y + 2 * Math.sin(t + p.w)); g.lineTo(x, y); g.stroke(); continue; }
      if (p.c) { g.save(); g.translate(x, y); g.rotate(p.turn + p.spin * t); g.globalAlpha = 0.9 * up * (this.kind === 'needles' ? clamp((0.60 - p.y) / 0.08, 0, 1) : 1); g.fillStyle = p.c; const s = Math.abs(Math.sin(t * 1.3 + p.w)) * 0.6 + 0.4; g.beginPath(); if (this.kind === 'needles') g.ellipse(0, 0, p.r * 3.1, p.r * 0.44, 0, 0, 7); else g.ellipse(0, 0, p.r * 1.7, p.r * s, 0, 0, 7); g.fill(); g.restore(); continue; }
      g.globalAlpha = up * (p.r > 2 ? 0.5 : 0.85) * (p.y < 0.26 || p.y > 0.58 ? 0.42 : 1); g.fillStyle = '#fff';
       g.beginPath(); g.arc(x, y, p.r, 0, 7); g.fill(); g.globalAlpha = 1;
    }
  }
  sparks(g, t, dt, on, up) {
    const [fx, fy, fw] = this.fire, k = clamp(on.w / 560, 0.8, 1.6); g.lineCap = 'round';
    for (const p of this.P) {
      p.age += dt; if (p.age > p.life) Object.assign(p, this.k.make(), { age: 0 }); if (p.age < 0) continue;
      const at = a => { const q = 1 - (1 - a) ** 1.6; return [on.x + (fx + p.from * fw * (1 - 0.3 * a) + p.lean * a + 0.008 * Math.sin(a * 11 + p.w)) * on.w, on.y + (fy - p.up * q) * on.h]; };
      const a = p.age / p.life, [x, y] = at(a), [u, v] = at(Math.max(0, a - 0.02)), glow = up * Math.min(1, a / 0.06) * (1 - a) ** 0.8 * (0.7 + 0.3 * Math.sin(t * 9 + p.w * 5)), r = p.r * k * (1 - 0.45 * a);
      g.globalAlpha = glow * 0.22; g.fillStyle = '#ff6a1a'; g.beginPath(); g.arc(x, y, r * 3.4, 0, 7); g.fill();
      g.globalAlpha = glow; g.strokeStyle = a < 0.4 ? '#ffc266' : '#ff8a34'; g.lineWidth = r * 1.5; g.beginPath(); g.moveTo(u, v); g.lineTo(x, y - 0.1); g.stroke();
    }
    g.globalAlpha = 1;
  }
}

export class View {
  constructor(v, { calm = false, sun = 1, run = null, fin = 0, mirror = false } = {}) {
    const K = warmView(v); this.v = v; this.kind = v.ink === 'dark' ? 'day' : 'moon'; this.calm = calm; this.off = false; this.x = this.y = this.tx = this.ty = 0;
    const img = (i, c) => { const n = i.cloneNode(); n.className = c; n.alt = ''; n.draggable = false; return n; };
    this.far = img(K.far, 'fv-far'); this.near = img(K.near, 'fv-near'); this.wait = Promise.all([K.far.ready, K.near.ready]);
    this.stage = el('div', { class: 'fv-stage' }, this.far, this.near); this.near.style.top = v.near * 100 + '%';
    this.path = downhill(run, fin); this.fin = fin; this.mirror = mirror; this.tracks = el('canvas', { class: 'fv-near fv-tracks' }); if (drawTracks(this.tracks, v, this.path, mirror)) { this.tracks.style.top = v.near * 100 + '%'; this.stage.append(this.tracks); } else this.tracks = null; this.herdOf = K.herd; this.herd = null;
    this.air = calm ? null : new Air(v.air, v.fire);
    this.c = el('div', { class: 'fin-sky view' + (v.low ? ' thick' : ''), 'aria-hidden': 'true', style: `--sun:${((v.sun[3] || 1) * (0.25 + 0.75 * clamp((sun - 0.4) / 0.6, 0, 1))).toFixed(2)};--sun-at:${v.sun[0]}% ${v.sun[1]}%;--sun-c:${v.sun[2]};--shade:${v.shade || '255,255,255'};--shade-k:${v.shade ? v.veil || 0.5 : 0.28}` },
      img(K.soft, 'fv-wide'), this.stage, el('i', { class: 'fv-sun' }), el('i', { class: 'fv-top' }), el('i', { class: 'fv-low' }), ...(this.air ? [this.air.c] : []));
  }
  place(words, time = 0) {
    const W = this.c.clientWidth, H = this.c.clientHeight; if (!W) return; this.W = W; this.H = H;
    const low = H < 480 && W > H, at = low ? H * 0.86 : words || H * 0.62, least = Math.max(at / FEET, H * 0.93), clear = this.v.head && time ? (at - time) / (FEET - this.v.head) * 0.92 : 1e9;
    const h = low ? W * 0.6 * 1.5 : Math.max(least, Math.min(W * 1.5, H * 2.3, W > H * 0.9 ? clear : 1e9)) * 1.05, w = h / 1.5, s = this.stage.style;
    s.width = w + 'px'; s.height = h + 'px'; s.left = (low ? -w * 0.04 : -(w - W) * (w < W ? 0.5 : 0.6)) + 'px'; s.top = Math.min(at - FEET * h, -6) + 'px'; this.on = { x: low ? -w * 0.04 : -(w - W) * (w < W ? 0.5 : 0.6), y: Math.min(at - FEET * h, -6), w, h }; this.room = low || w < W + 8 ? 1 : clamp(((w - W) * 0.4 - 1) / 22, 0.1, 1); this.c.classList.toggle('wide', low || w < W + 8); this.c.classList.toggle('low', low);
  }
  start() {
    this.wait.then(p => {
      if (this.off || !this.c.isConnected) return; if (!p.every(Boolean)) { this.c.classList.add('bare'); return; } this.c.classList.add('up'); if (this.herdOf && !this.calm) this.herdOf.then(m => m && this.wake(m)); const t0 = performance.now(); let was = t0;
      const frame = now => {
        if (this.off || !this.c.isConnected) return; const t = (now - t0) / 1000, dt = Math.min(0.05, (now - was) / 1000); was = now;
        this.x += (this.tx - this.x) * Math.min(1, dt * 5); this.y += (this.ty - this.y) * Math.min(1, dt * 5); if (!this.held) { this.tx *= 1 - dt * 1.2; this.ty *= 1 - dt * 1.2; }
        const e = Math.exp(-t / 2.4), M = (n, z, d) => { n.style.transform = `translate3d(${(this.x * d).toFixed(2)}px, ${(this.y * d * 0.4 + e * z * 60).toFixed(2)}px, 0) scale(${(1 + e * z).toFixed(4)})`; };
        const r = this.room; M(this.far, 0.03, 8 * r); if (this.herd) { M(this.herd.c, 0.03, 8 * r); this.herd.step(dt); this.herd.size(this.fine()); this.herd.draw(); this.pace(now); } M(this.near, 0.13, 22 * r); if (this.tracks) M(this.tracks, 0.13, 22 * r);
        this.air.draw(this.W, this.H, t, dt, this.on); requestAnimationFrame(frame);
      };
      if (!this.calm) requestAnimationFrame(frame);
    });
  }
  async wake(m, go = 1) {
    const h = new m.Herd(`courses/ends/${this.v.at}/`), out = () => this.off || !this.c.isConnected, say = t => { this.stage.dataset.herd = t; };
    const again = why => { h.close(); h.c.remove(); if (this.herd === h) this.herd = null; say('painted: ' + why); if (!out() && go < 2) setTimeout(() => out() || this.wake(m, go + 1), 500); };
    say('painted: waiting'); const ok = await Promise.race([h.ready, new Promise(no => setTimeout(() => { h.why = 'slow'; no(false); }, 15000))]); if (out()) { h.close(); return; } if (!ok) { again(h.why); return; } h.gone = () => again('lost');
    try { h.size(this.fine()); if (!h.drawn()) { again('blank'); return; } } catch (e) { again(String(e)); return; }
    h.c.style.opacity = 0; this.far.after(h.c); this.herd = h; say('alive'); requestAnimationFrame(() => { h.c.style.opacity = 1; });
  }
  fine() { return (this.on ? this.on.w : 600) * Math.min(3, window.devicePixelRatio || 1) / 1200 * (this.less || 1); }
  pace(now) { const P = this.pc || (this.pc = { t: now, n: 0 }); if (++P.n < 50) return; const ms = (now - P.t) / P.n; P.t = now; P.n = 0; if (ms > 23 && ms < 400 && (this.less || 1) > 0.45) this.less = (this.less || 1) * 0.75; }
  look(node) {
    if (this.calm) return; let x0 = null, y0 = 0;
    node.addEventListener('pointerdown', e => { if (e.target.closest('button, .fv-medal, .won .fv-art')) return; x0 = e.clientX; y0 = e.clientY; this.held = true; });
    node.addEventListener('pointermove', e => { if (x0 != null) { this.tx = clamp((e.clientX - x0) / 90, -1, 1); this.ty = clamp((e.clientY - y0) / 120, -1, 1); } });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) node.addEventListener(n, () => { x0 = null; this.held = false; });
  }
  stop() { this.off = true; const h = this.herd; this.herd = null; if (h) setTimeout(() => h.close(), 900); }
}

export class Held {
  constructor({ coin, m, calm, label }) {
    this.coin = coin; this.m = m; this.calm = calm; this.yaw = 0; this.v = 0; this.off = false; this.sway = 0; const c = coin.c; c.className = 'fv-coin';
    this.hang = el('div', { class: 'fv-hang' }, c);
    this.n = el('div', { class: 'fv-medal' + (m ? '' : ' none'), role: 'img', 'aria-label': label }, this.hang);
    let x = null, y = 0, moved = 0, last = 0;
    this.grab = e => { x = e.clientX; y = e.clientY; moved = 0; last = e.timeStamp; this.v = 0; this.held = true; this.wake(); };
    c.addEventListener('pointerdown', e => { this.grab(e); try { c.setPointerCapture(e.pointerId); } catch {  } e.preventDefault(); });
    c.addEventListener('pointermove', this.turn = e => { if (x == null) return; const d = e.clientX - x; x = e.clientX; moved += Math.abs(d) + Math.abs(e.clientY - y); y = e.clientY; const w = d / (c.clientWidth || 240) * 3.1; this.yaw += w; this.v = this.v * 0.5 + 0.5 * w / Math.max(0.008, (e.timeStamp - last) / 1000); last = e.timeStamp; });
    this.free = () => { x = null; this.held = false; this.v = 0; };
    this.drop = (tap = true) => { if (x == null) return; x = null; this.held = false; this.land = false; if (moved < 6) this.v = tap ? 8.2 : 0; this.wake(); };
    c.addEventListener('pointerup', () => this.drop()); c.addEventListener('pointercancel', () => this.drop(false));
  }
  start(wait = 0) { this.free(); this.yaw = this.calm || !this.m ? 0 : -Math.PI * 2; this.t0 = performance.now() + wait * 1000; this.land = !this.calm && !!this.m; this.wake(); }
  wake() { if (this.on || this.off) return; this.on = true; this.was = performance.now(); requestAnimationFrame(n => this.frame(n)); }
  frame(now) {
    this.on = false; if (this.off || !this.n.isConnected) return; const dt = Math.min(0.04, Math.max(0, (now - this.was) / 1000)); this.was = now; const t = (now - this.t0) / 1000;
    if (this.land && t >= 0) { const k = clamp(t / 1.9, 0, 1); if (!this.held && k < 1) this.yaw = -Math.PI * 2 * (1 - k) ** 3; else { this.land = false; this.v = 0; } }
    else if (!this.held && !this.land) {
      this.v *= Math.exp(-dt * 1.1); const rest = Math.round((this.yaw + this.v * 0.35) / Math.PI) * Math.PI;
      if (Math.abs(this.v) < 5) { this.v += (rest - this.yaw) * 26 * dt; this.v *= Math.exp(-dt * 5.5); } this.yaw += this.v * dt;
    }
    const idle = this.calm ? 0 : 1, a = idle * (this.m === 4 ? 0.24 : 0.13) * Math.sin(t * 0.62), b = idle * 0.045 * Math.sin(t * 0.47 + 1);
    this.coin.glint = this.calm || !this.m || t < 1 || t > 2.7 ? null : -1.5 + (t - 1) * 1.8;
    this.coin.draw(this.yaw - 0.05 + (this.held ? 0 : a), 0.07 + b, 0, this.m || 2, this.m ? 0 : 0.85);
    if (idle) this.hang.style.transform = `rotate(${(0.55 * Math.sin(t * 0.8) + (t < 5 ? 3.2 * Math.exp(-Math.max(0, t) * 0.9) * Math.sin(t * 3.4) : 0)).toFixed(3)}deg)`;
    if (idle || this.held || Math.abs(this.v) > 0.01) this.wake();
  }
  stop() { this.off = true; }
}

export function threadOf({ m, at, time, names, texts, also = [], fresh, capped = false }) {
  let x = -0.5; const n = at.length;
  if (time <= at[0]) { let i = 0; while (i < n - 1 && time <= at[i + 1]) i++; x = i >= n - 1 ? n - 1 + 0.43 + clamp((at[n - 1] - time) / 4, 0, 1) * 0.05 : i + 0.45 + 0.37 * (at[i] - time) / (at[i] - at[i + 1]); } else x = -0.32 - 0.12 * clamp((time - at[0]) / Math.max(2, (at[0] - at[1]) * 2), 0, 1);
  if (capped) x = Math.min(x, m - 1 + 0.82);
  const pos = i => `${((i + 0.5) / n * 100).toFixed(2)}%`, row = el('div', { class: 'sl-sc-ladder fv-line', role: 'img', 'aria-label': m ? `${names[m]} medal` : 'No medal', style: `--you:${pos(x)};--n:${n};--lead:${m ? 0 : 0.46}` }, el('i', { class: 'fv-rail' }), ...(m === n ? [] : [el('i', { class: 'fv-you' })]));
  at.forEach((_, i) => { const k = i + 1; row.append(el('div', { class: 'sl-sc-rung medal fv-stop' + (k === m ? ' won' : k < m ? ' under' : ''), 'data-m': k }, el('span', { class: 'sl-sc-rart medal fv-art' }, el('i')), el('b', { text: names[k] }), el('small', { text: texts[i] }), ...(also[i] ? [el('small', { text: also[i] })] : []))); });
  if (fresh && m) row.querySelector('.won').append(el('i', { class: 'fv-new', text: 'New' }));
  return row;
}
export function strike(line, coin, m) {
  const q = Math.min(3, window.devicePixelRatio || 1);
  for (const s of line.querySelectorAll('.fv-stop')) {
    const k = +s.dataset.m; if (k > m || !coin || !coin.ok) continue;
    const c = coin.still(Math.round((k === m ? 66 : 38) * q), k, 0, -0.12, 0.08, 1.4);
    const a = s.querySelector('.fv-art'); a.replaceChildren(c); a.classList.add('struck');
  }
}
export const day = d => d.toLocaleDateString('en-US', { day: 'numeric', month: 'long' });
export async function coinFor({ v, name, m, time, medal, when = day(new Date()), size = 900 }) {
  const K = warmView(v), [relief, soft] = await Promise.all([K.relief.ready, K.soft.ready, document.fonts && document.fonts.load ? Promise.all([document.fonts.load('500 40px Jost'), document.fonts.load('700 40px Jost')]).catch(() => 0) : 0]);
  return new Coin({ m, front: relief ? { relief, name, foot: 'Wren’s Winter' } : { flake: true, name, foot: 'Wren’s Winter' }, back: m ? { big: time, small: when, word: medal.toUpperCase(), name } : { flake: true, name }, env: soft }, size);
}
