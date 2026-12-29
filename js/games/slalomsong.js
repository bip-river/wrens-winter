import { createBand, loadNotes, notesReady } from '../core/band.js';
import { urgent } from '../core/turn.js';
import { store } from '../core/store.js';
import { isHushed } from '../core/sfx.js';
import { LAY as LARCH_LAY } from './slalomlarchlay.js';
import { LAY as OPEN_LAY } from './slalomwideopenlay.js';
import { LAY as DAWN_LAY } from './slalomdawnlay.js';
import { LAY as LAKE_LAY } from './slalomlakelay.js';
import { LAY as MELT_LAY } from './slalommeltlay.js';
import { LAY as FLOE_LAY } from './slalomfloelay.js';
import { LAY as BURN_LAY } from './slalomburnlay.js';
import { LAY as DUNES_LAY } from './slalomduneslay.js';
import { LAY as YARD_LAY } from './slalomyardlay.js';
import { LAY as MOONLESS_LAY } from './slalommoonlesslay.js';
import { LAY as ORCHARD_LAY } from './slalomorchardlay.js';
import { LAY as GIANTS_LAY } from './slalomgiantslay.js';
import { LAY as BOWL_LAY } from './slalombowllay.js';
import { LAY as LONGWAY_LAY } from './slalomlongwaylay.js';
import { LAY as GLADE_LAY } from './slalomgladelay.js';
import { LAY as FLOWERS_LAY } from './slalomflowerslay.js';
import { LAY as BRAIDS_LAY } from './slalombraidslay.js';
import { likeOf, runOf, signOf } from './slalomhill.js';

export const UNIT = 62;
export const TIGHT = 0.62 * UNIT, LONG = 5;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const midi = n => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return STEP[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (Number(m[3]) + 1); };
const ms = s => s.split(' ').map(midi);
export const CHORDS = {
  G: { bass: ms('G2 G3'), str: ms('B3 D4 A4'), harp: ms('G3 B3 D4 G4 A4 D5') },
  'D/F#': { bass: ms('F#2 F#3'), str: ms('A3 D4 A4'), harp: ms('F#3 A3 D4 F#4 A4 D5') },
  D: { bass: ms('D2 D3'), str: ms('A3 D4 F#4'), harp: ms('D3 A3 D4 F#4 A4 D5') },
  Em7: { bass: ms('E2 E3'), str: ms('B3 D4 G4'), harp: ms('E3 B3 D4 G4 B4 D5') },
  Asus: { bass: ms('A2 A3'), str: ms('B3 D4 E4'), harp: ms('A3 D4 E4 A4 B4 E5') },
  A: { bass: ms('A2 A3'), str: ms('A3 C#4 E4'), harp: ms('A3 C#4 E4 A4 B4 E5') },
  Bm7: { bass: ms('B2 B3'), str: ms('A3 D4 F#4'), harp: ms('F#3 B3 D4 F#4 A4 B4') },
  Bb: { bass: ms('Bb2 Bb3'), str: ms('Bb3 D4 F4'), harp: ms('Bb3 D4 F4 A4 C5 D5') },
  C: { bass: ms('C2 C3'), str: ms('C4 E4 G4'), harp: ms('C4 E4 G4 A4 C5 E5') },
};
export const TUNE = {
  verse: ['D|F#4 . A4|D4', 'G|B4 . .|D4', 'D/F#|A4 . F#4|D4', 'A|E4 . .|C#4', 'D|F#4 . A4|D4', 'G|B4 . D5|D4', 'A|C#5 . A4|E4', 'G|B4 . .|D4'],
  turn: ['Bm7|D5 . B4|F#4', 'D/F#|A4 . F#4|D4', 'G|G4 . B4|D4', 'G|D5 . .|B3', 'Bm7|D5 . B4|F#4', 'D/F#|A4 . F#4|D4', 'Em7|G4 . B4|B3', 'Asus|A4 . .|D4'],
  open: 'Asus|E4 . .|B3',
  snow: ['Bm7|D5 . B4|F#4', 'D/F#|A4 . F#4|D4'],
  wind: [['D|F#4 . A4|D4', 'G|B4 . .|D4', 'G|. . .|B3'], ['D/F#|A4 . F#4|D4', 'A|E4 . .|C#4', 'A|. . .|E4'], ['D|F#4 . A4|D4', 'G|B4 . D5|D4', 'A|C#5 . .|E4']],
  ford: ['G|B4 . D5|D4', 'D/F#|A4 . F#4|D4', 'Em7|E4 . .|B3'],
  trees: ['D|F#4 . .|D4', 'D|. . .|F#4', 'D/F#|. . .|A4', 'G|. . .|B4', 'D/F#|. . .|A4', 'Bm7|. . .|F#4', 'Asus|. . B4|E4'],
  late: [['Bm7|F#4 . A4|D4', 'G|B4 . .|D4'], ['Em7|G4 . B4|B3', 'Asus|A4 . B4|D4']],
  giants: ['D|F#5 . A5|D4', 'G|B5 . .|D4', 'D/F#|A5 . F#5|D4', 'G|B5 . D6|D4', 'A|E6 . D6|E4'], down: 'Asus|A5 . E5|E4',
};
const UP = { major: '-|. F#4 A4|', minor: '-|. A4 C#5|' };
const HOMEWARD = ['G|B4 . A4|D4', 'Asus|F#4 . E4|E4'], LEAN = 'A|A4 . C#5|E4';

const { verse: V } = TUNE;
const LARCH = {
  top: [UP.major],
  gates: [
    ...V.map(b => [b]), [TUNE.open],
    TUNE.snow, ...TUNE.wind, TUNE.ford, TUNE.trees,
    [V[0], V[1]], [V[2], V[3]], [V[4], V[5]], [V[6], V[7]],
    ...TUNE.late, ['A|C#5 . D5|E4'],
  ],
  lift: ['A|E5 . .|E4'],
  fly: { leap: ['Bb|F5 . .|D4'], land: ['C|G5 . .|E4'], giants: TUNE.giants, down: [TUNE.down] },
  ski: { at: ['G|. . .|D4', 'Asus|. D5 B4|E4'], gates: [[V[0]], [V[1]], [V[2]], [V[3]], ['Bm7|F#4 . A4|D4', HOMEWARD[1]]] },
  home: [LEAN], grand: ['A|A5 . C#6|E4'],
};

const TAIL = [['F#4', 0], ['A4', 0.6], ['D5', 1.35]];
export const ENDINGS = [
  { name: 'none', mix: 0.27, at: 0.35, vel: 0.62, bed: 0.4, len: [1.25, 1.35, 1.4, 4.2], chords: ['', '', '', 'Asus'], lead: 'F#4 . A4|B4 . .|A4 . F#4|E4 . .',
    dark: { chords: ['', '', '', 'Em7'], lead: 'D5 . B4|A4 . F#4|G4 . A4|B4 . .' } },
  { name: 'bronze', mix: 0.32, vel: 0.62, bed: 0.55, len: [1.5, 1.35, 4.4], chords: ['D', 'D', 'D'], lead: 'D5 . .|F#4 . A4|D5 . .' },
  { name: 'silver', mix: 0.37, vel: 0.62, bed: 0.62, len: [1.35, 1.3, 1.35, 1.35, 1.45, 4.6], chords: ['D', 'D', 'G', 'D/F#', 'A', 'D'], lead: 'D5 . .|F#4 . A4|B4 . .|- . .|- . .|F#4 . .', second: '- . .|- . .|D4 . .|A4 . F#4|E4 . .|D4 . .' },
  { name: 'gold', mix: 0.38, vel: 0.68, bed: 0.8, len: [1.4, 1.35, 1.4, 1.6, 6.4], horn: 0, air: 1, harp: [4], chords: ['D', 'Bm7', 'G', 'Asus>A', 'D'], lead: 'D5 . .|F#5 . D5|B4 . D5|E5 . C#5|D5 . .', second: 'A4 . .|F#4 . .|D4 . .|B4 . A4|F#4 . .', high: true, tail: 3.6 },
  { name: 'diamond', mix: 0.38, vel: 0.68, bed: 0.8, len: [1.4, 1.35, 1.5, 1.5, 1.55, 1.5, 1.9, 7.4], horn: 2, air: 2, choir: 2, harp: [4, 7], chords: ['D', 'G', 'Bb', 'C', 'D/F#', 'G', 'Asus>A', 'D'],
    lead: 'D5 . A4|B4 . D5|F5 . D5|G5 . E5|A5 . F#5|B5 . A5|F#5 . E5|D5 . .', second: '- . .|- . .|D4 . .|E4 . .|D5 . .|D5 . .|A4 . .|F#4 . .', high: true, tail: 4.4 },
];
const CLOSE = {
  D: ['D2 D3', 'A3 D4 F#4', 'F#3 D4', 'D3 A3 F#4 D5'], 'D/F#': ['F#2 F#3', 'A3 D4 A4', 'A3 D4', 'D3 A3 F#4 D5'], G: ['G2 D3', 'B3 D4 A4', 'G3 D4', 'D3 B3 G4 D5'], Bm7: ['B2 F#3', 'A3 D4 F#4', 'F#3 D4', 'D3 B3 F#4 D5'],
  Em7: ['E2 E3', 'B3 D4 G4', 'G3 B3', 'E3 B3 G4 D5'], Asus: ['A2 E3', 'A3 D4 E4', 'A3 D4', 'E3 A3 E4 D5'], A: ['A2 E3', 'A3 C#4 E4', 'A3 C#4', 'E3 A3 E4 C#5'], Bb: ['Bb2 F3', 'Bb3 D4 F4', 'F3 D4', 'D3 Bb3 F4 D5'], C: ['C3 G3', 'C4 E4 G4', 'G3 E4', 'E3 C4 G4 E5'],
};
const lineOf = s => { const T = s.split('|').flatMap(b => b.split(' ')), out = []; T.forEach((x, i) => { if (x === '.' ) return; const p = out[out.length - 1]; if (p && p.to == null) p.to = i; if (x !== '-') out.push({ i, m: midi(x), to: null }); }); for (const q of out) q.to ??= T.length; return out; };
export const endingSecs = e => (e.at || 0) + e.len.reduce((a, b) => a + b, 0);

export const BAND = {
  piano: { bank: 'grand', level: 0, send: 0.34, lp: 2800 },
  soloflute: { bank: 'flute', level: -3, send: 0.5, lp: 4200, sings: true, oct: 12, top: 90, touch: 'sweep' },
  solocello: { bank: 'cellos', level: -2, send: 0.42, lp: 3200, sings: true, top: 76, touch: 'pluck' },
  bells: { bank: 'vibraphone', level: -5, send: 0.5, lp: 4200 },
  solohorn: { bank: 'horn', level: -1.5, send: 0.5, lp: 3000, sings: true, top: 70, oct: -12, touch: 'sweep' },
  soloviolin: { bank: 'violins', level: -2, send: 0.45, lp: 3600, sings: true, top: 88, touch: 'pizz' },
  halo: { bank: 'vibraphone', level: -15, send: 0.6, pan: 0.18 },
  ring: { bank: 'vibraphone', level: -7, send: 0.6 },
  low: { bank: 'cellos', level: -5, send: 0.3, lp: 1400, start: 0 },
  bow: { bank: 'violins', level: -4.5, send: 0.5, lp: 2600, start: 0 },
  pizz: { bank: 'violinpizz', level: -6, send: 0.4, pan: -0.25, start: 0 },
  strings: { bank: 'violas', level: -6.5, send: 0.6, lp: 2600, wide: 0.7, start: 0 },
  pulse: { bank: 'bass', level: -7, send: 0.16, start: 0 },
  pluck: { bank: 'cellopizz', level: -8, send: 0.35, pan: 0.3, start: 0 },
  cello: { bank: 'cellos', level: -5.5, send: 0.45, lp: 2400, pan: 0.22, start: 0 },
  flute: { bank: 'flute', level: -12, send: 0.6, lp: 3400, pan: 0.24, start: 0 },
  fiddle: { bank: 'violins', level: -8, send: 0.55, lp: 2600, pan: 0.24, start: 0 },
  glassy: { bank: 'vibesbow', level: -9, send: 0.7, pan: 0.24, start: 0 },
  farhorn: { bank: 'horn', level: -5, send: 0.7, pan: 0.24, start: 0 },
  high: { bank: 'violins', level: -6.5, send: 0.6, lp: 4200, pan: -0.12, start: 1 },
  air: { bank: 'violins', level: -12, send: 0.7, lp: 3600, wide: 0.8, start: 1 },
  horn: { bank: 'horn', level: -8, send: 0.6, pan: 0.3, start: 1 },
  choirB: { bank: 'choirbassah', level: -11, send: 0.75, lp: 3000, pan: 0.3, start: 1 },
  choirT: { bank: 'choirtenorah', level: -12, send: 0.75, lp: 3400, pan: -0.3, start: 1 },
  choirA: { bank: 'choiraltoah', level: -12, send: 0.75, lp: 3600, pan: 0.45, start: 1 },
  choirS: { bank: 'choirsopah', level: -12, send: 0.75, lp: 3800, pan: -0.45, start: 1 },
  spark: { bank: 'glock', level: -21, send: 0.6, lp: 5000, pan: 0.35, start: 1 },
  sweep: { bank: 'harp', level: -14, send: 0.5, start: 1 },
  glass: { bank: 'vibesbow', level: -17, send: 0.7, start: 1 },
};
export const REGIONS = {
  green: { name: 'Sunny Foothills', key: -3, lead: 'soloflute', sing: ['cello'] },
  blue: { name: 'Golden Lakes', key: 0, lead: 'piano', sing: ['cello', 'flute'] },
  black: { name: 'Storm Side', key: -2, minor: true, lead: 'solocello', sing: ['fiddle'], part: { pizz: { bank: 'cellopizz', level: -4 } } },
  double: { name: 'High Peaks', key: 2, minor: true, lead: 'bells', sing: ['glassy'], part: { pizz: { bank: 'harp', level: -9, send: 0.5 }, halo: { bank: 'harp', level: -12 } } },
  back: { name: 'Far Side', key: 3, lead: 'solohorn', sing: ['flute'], thin: true, part: { pizz: { bank: 'cellopizz', level: -3, send: 0.55 } } },
  spring: { name: 'The Melt', key: 1, lead: 'soloviolin', sing: ['flute', 'cello'], drop: true },
  open: { name: 'Open hill', key: -1, lead: 'piano', leads: ['piano', 'soloflute', 'solocello', 'bells', 'solohorn', 'soloviolin'], sing: ['flute', 'cello', 'fiddle'] },
};
const OCTAVE = { flute: 12, farhorn: -12 };
const RUNS = ['green', 'blue', 'black', 'double', 'back', 'spring'], tuneOf = n => RUNS[runOf(n)] || RUNS[signOf(n)];
export const regionOf = S => (S.mode === 'open' ? 'open' : S.mode === 'daily' ? RUNS[likeOf(S.day)] || 'green' : tuneOf(S.course) || 'green');
const LEADS = ['piano', 'soloflute', 'solocello', 'bells', 'solohorn', 'soloviolin'];
export const bandOf = r => { const P = { ...BAND }; for (const [k, p] of Object.entries(REGIONS[r].part || {})) P[k] = { ...P[k], ...p }; const Q = REGIONS[r], keep = [...Q.sing, Q.lead, ...(Q.leads || [])]; for (const k of ['cello', 'flute', 'fiddle', 'glassy', 'farhorn', ...LEADS]) if (!keep.includes(k)) delete P[k]; return P; };
const FIRST = [['strings', 'Strings'], ['halo', 'Bells'], ['second', 'A second tune'], ['pizz', 'Plucked strings']], ORDERS = [[0, 1, 2, 3], [1, 0, 3, 2], [0, 3, 1, 2]];
export const paceOf = gates => (gates > 28 ? gates / 28 : clamp((gates * 0.82) / 18, 0.5, 1));
export const playersOf = (run = 0, pace = 1) => [...ORDERS[run % ORDERS.length].map(k => FIRST[k]), ['violins', 'Violins'], ['horns', 'Horns']].map(([k, w], i) => [k, Math.max(i + 1, Math.round(3 * (i + 1) * pace)), w]);
const BUILT = 12, GROWN = 22;
const WAVE = [42, 7];
const MIX = { wait: 0.2, from: 0.2, to: 0.36, lift: 0.32, full: 0.4 }, BRASS = 0.45, HIGH = 0.6;

const parse = s => { const [c, t, v] = s.split('|'); return { c: c === '-' ? null : c, t: t.split(' ').map(x => (x === '.' ? null : midi(x))), v: v ? midi(v) : null }; };
function lay(out, y0, y1, beats, o = {}) {
  const n = beats.length, d = (y1 - y0) / n;
  beats.forEach((s, i) => out.push({ y: y0 + d * i, d, ...parse(s), gate: i ? null : o.gate ?? null, more: [], ...(o.tag ? { tag: o.tag } : {}), ...(o.all ? { all: true } : {}), ...(o.solo && i ? { solo: true } : {}) }));
}
export const beatsIn = gap => Math.max(1, Math.round(gap / UNIT));
const placeOf = g => (g.kind === 'closed' ? g.y + (g.h || 0) / 2 : g.y);
export function layOut(gates, fin, { minor = false, k = null } = {}) {
  const G = [], slots = [], song = minor ? [...TUNE.turn, ...TUNE.turn, ...V] : [...V, ...TUNE.turn, ...V];
  for (const g of gates) { const y = placeOf(g), q = G[G.length - 1]; if (q && y - q.y < TIGHT) q.more.push({ gate: g.n, y }); else G.push({ gate: g.n, y, more: [] }); }
  if (!G.length) return { beats: [], k, next: null };
  let i = k ?? 0;
  G.slice(0, -1).forEach((q, j) => { const n = beatsIn(G[j + 1].y - q.y), d = (G[j + 1].y - q.y) / n; for (let b = 0; b < n; b++) slots.push({ y: q.y + d * b, d, gate: b ? null : q.gate, more: b ? [] : q.more, solo: n >= LONG && b > 0, end: b === n - 1 }); });
  const n = slots.length;
  slots.forEach((s, j) => {
    const w = parse(fin != null && n - j <= 2 ? HOMEWARD[2 - (n - j)] : song[i++ % song.length]);
    if (s.solo) { w.sung = w.t; w.v = w.t[0] ?? w.v; w.t = [null, null, s.end ? w.t[2] : null]; if (w.v < 62) w.v += 12; } else delete s.solo;
    delete s.end; Object.assign(s, w);
  });
  const last = G[G.length - 1];
  if (fin != null) slots.push({ y: last.y, d: Math.max(1, fin - last.y), gate: last.gate, more: last.more, ...parse(LEAN), tag: 'home' });
  slots.forEach((s, j) => s.more.forEach(q => {
    q.m = s.t[2]; s.t[2] = null;
    if (q.m == null) { const next = (slots[j + 1] && slots[j + 1].t[0]) ?? s.t[0], a = [...new Set(CHORDS[s.c].harp.flatMap(m => [m, m + 12]))].filter(m => m >= 64 && m <= 76 && m !== s.t[0]); q.m = nearest(a, (s.t[0] + next) / 2); }
  }));
  if (k == null) slots.unshift({ y: Math.max(0, G[0].y - UNIT), d: Math.min(UNIT, G[0].y), ...parse(minor ? UP.minor : UP.major), gate: null, more: [] });
  return { beats: slots, k: i, next: fin != null ? null : last.gate };
}
const nearest = (a, m) => a.reduce((p, q) => (Math.abs(q - m) < Math.abs(p - m) ? q : p), a[0]);
export const LAND = 1.15;
const MOMENTS = {
  bowl: S => (S.world.leap === 'fly' || S.world.leap === 'low') && S.y < BOWL_LAY.exit[1],
  glade: S => S.world.leap > 0 && S.y < GLADE_LAY.open[0][2],
  giants: S => S.world.leap > 0 && S.y < GIANTS_LAY.loads[2][1] + 20,
  flowers: S => { const W = S.world, y = S.y; return !!W.ride && (y < FLOWERS_LAY.e[0][2] + 20 || y > FLOWERS_LAY.brook.lip); },
  open: S => { const W = S.world; return !!W.hop && W.hop.i === 2 ? true : W.i === 3 && /leap|clean/.test(W.leapt[2]) && S.y < OPEN_LAY.deep[0] + 24; },
  dawn: S => { const W = S.world; return !!W.hop || (W.lead > 0 && (W.tap ? true : /leap|clean/.test(W.leapt || '')) && S.y < DAWN_LAY.fork[1][2]); },
  floe: S => S.y > FLOE_LAY.cracks.at(-3)[0] && S.time - (S.world.fellAt ?? -99) > 8,
  melt: S => S.y > MELT_LAY.rafts.at(-2).y0 - 20 && S.y < MELT_LAY.hole.out && !S.world.sunk,
  lake: S => S.world.leap > 2 && S.y < LAKE_LAY.four[0][2],
  burn: S => S.world.flew > 0 && S.y < BURN_LAY.gates.at(-2)[2],
  basins: S => { const W = S.world; return W.mode === 'fly' || (!!W.dry && S.y < S.gates.at(-4).y); },
  dunes: S => S.world.woke.at(-1) != null && S.y < DUNES_LAY.drifts.at(-1).rest[0],
  cliff: S => !!S.world.leap || (S.world.far > 0 && S.y < S.gates.at(-3).y),
  avalanche: S => { const W = S.world; return !!W.on || !!W.leap || (W.off != null && S.time - W.off < 6 && !W.in && W.lost == null && !(S.down > 0)); },
  moonless: S => { const W = S.world; return !!W.gone && S.time > W.gone + 2 && W.n * 2 > W.at && S.y < MOONLESS_LAY.gates.sky[5][2]; },
  yard: S => S.world.leapt > 0 && S.y < YARD_LAY.home[1].y,
  orchard: S => S.world.with > 11 && S.y > ORCHARD_LAY.flags.at(-1)[1] && S.y < ORCHARD_LAY.pipe.y1 + 40,
  sea: S => { const W = S.world, Q = W.ride; return Q ? Q.boat && !Q.off : W.due != null && !W.sunk; },
  braids: S => S.y > BRAIDS_LAY.surges.at(-1)[0] && S.y < BRAIDS_LAY.parts.at(-1)[2] && !(S.down > 0),
  beavers: S => { const W = S.world; return !!W.wave && (W.wave.on > 0 || !!W.hop); },
  longway: S => { const W = S.world, i = W.lit.length - 1; return (W.lit[i] && S.y > LONGWAY_LAY.fires[i][1] - 20) || (!!W.leap && !W.leap.down); },
  glacier: S => { const W = S.world, b = W.br[3]; if (b.on > 0 && b.gone == null && (!b.done || S.time - b.done < 1.5)) return true; const lit = W.rung + W.leaps >= 10 && W.ev.filter(e => e[1] === 't' || e[1] === 'j')[9]; return !!lit && S.time - lit[0] < 8; },
};
export const moment = S => !!S.world && (!!S.world.big || !!(MOMENTS[S.world.kind] && MOMENTS[S.world.kind](S)));
const LEAPS = 10, leaper = S => !!S.world && S.world.hops != null;
export const countOf = S => S.gates.length + (leaper(S) ? LEAPS : 0);
export const SCORES = {
  larches: {
    first(S) {
      const out = [], g = S.gates, L = LARCH, n = L.gates.length, mid = g[n - 1].y + (S.world.lip - g[n - 1].y) * 0.5;
      lay(out, 0, g[0].y, L.top);
      L.gates.forEach((b, i) => lay(out, g[i].y, i < n - 1 ? g[i + 1].y : mid, b, { gate: g[i].n, solo: b === TUNE.trees }));
      lay(out, mid, S.world.lip, L.lift, { tag: 'lift' });
      return out;
    },
    after(S, giants = LARCH_LAY.giants) {
      const out = [], g = S.gates, L = LARCH, n = L.gates.length, lip = S.world.lip, end = g[g.length - 1], G = giants && giants.length ? giants.map(q => q[2]) : null, ride = S.world.leap === 'long' && !!G;
      if (ride) {
        const back = lip + LAND * ((S.speed || 62) + 9);
        lay(out, lip, back, L.fly.leap, { tag: 'leap' }); lay(out, back, G[0], L.fly.land, { tag: 'rise' });
        L.fly.giants.slice(0, -1).forEach((b, i) => lay(out, G[i], G[i + 1], [b], { tag: 'full' }));
        const mid = (G[G.length - 1] + end.y) / 2;
        lay(out, G[G.length - 1], mid, L.fly.giants.slice(-1), { tag: 'full' }); lay(out, mid, end.y, L.fly.down, { tag: 'down', all: true });
      } else {
        lay(out, lip, g[n].y, L.ski.at);
        L.ski.gates.forEach((b, i) => lay(out, g[n + i].y, g[n + i + 1].y, b, { gate: g[n + i].n }));
      }
      lay(out, end.y, S.finish ?? end.y + 60, ride ? L.grand : L.home, { gate: end.n, tag: 'home', all: ride });
      return out;
    },
  },
};

const AHEAD = 0.09;
const HARP = ms('A3 B3 D4 E4 F#4 A4 B4 D5 E5 F#5 A5 B5 D6');
const FIG3 = [[[0, 2, 3], [4, 3, 2]], [[0, 2, 4], [3, 2, 3]], [[1, 2, 3], [5, 3, 2]]], FIG6 = [[0, 1, 2, 3, 4, 5], [5, 4, 3, 2, 3, 4]], FIG2 = [[0, 3], [4, 2]];
const FIVE = [0, 2, 4, 7, 9], REST = [['D3 A3', 'A3 D4 E4'], ['G2 D3', 'B3 D4 G4'], ['B2 F#3', 'A3 D4 F#4'], ['A2 E3', 'A3 B3 E4']].map(c => c.map(ms)), BREATH = 8.5;

export function createSong(ac, out, o = {}) {
  let band = null, region = '', R = null, runs = o.run || 0;
  const vol = ac.createGain(), veil = ac.createBiquadFilter(); vol.gain.value = o.gain ?? 1; veil.type = 'lowpass'; veil.Q.value = 0.3; veil.frequency.value = 20000; veil.connect(vol); vol.connect(out);
  const seat = r => { if (band && region === r) return; if (band) band.close(); region = r; band = createBand(ac, veil, bandOf(r), REGIONS[r].key); };

  function open(S, t) {
    const page = S.world && SCORES[S.world.kind], endless = S.finish == null;
    seat(regionOf(S));
    const pace = endless ? 1 : paceOf(countOf(S));
    R = { S, page, endless, pace, Q: REGIONS[region], E: [], beats: [], byGate: new Map(), inner: new Map(), i: 0, gi: 1, ci: 1, built: 0, soft: false, pickup: true, y: S.y, t, v: 0, x: S.x, vx: 0, gap: 0, wait: 0, air: 0, down: false, ev: 0, still: 0, n: runs, players: playersOf(runs, pace), all: false, tail: !page || !page.after, chord: null, beat: null, ended: 0, won: null, over: 0, wind: 0, fell: 0, ride: false, edge: 0, lean: 0, note: 0, rest: 0, bi: 0, k: null, next: null, wave: 0, sung: null, hops: 0 };
    if (page) add(page.first(S)); else more(S);
  }
  function more(S) {
    const G = R.next == null ? S.gates : S.gates.filter(g => g.n >= R.next); if (!G.length || (R.endless && R.next != null && G.length < 5)) return;
    const q = layOut(G, R.endless ? null : S.finish, { minor: !!R.Q.minor, k: R.k }); R.k = q.k; R.next = q.next; add(q.beats);
  }
  function add(beats) {
    const base = R.beats.length, E = []; R.beats.push(...beats);
    beats.forEach((b, i) => {
      b.n = base + i; if (b.gate != null) R.byGate.set(b.gate, b); for (const q of b.more) R.inner.set(q.gate, { b, m: q.m });
      E.push({ y: b.y, k: 'beat', b });
      b.t.forEach((m, j) => { if (m != null && !(j === 0 && b.gate != null)) E.push({ y: b.y + (b.d * j) / 3, k: 'tune', b, m, j }); });
      if (b.sung && leaper(R.S)) b.sung.forEach((m, j) => { if (m != null) E.push({ y: b.y + (b.d * j) / 3, k: 'tune', b, m, j, big: true }); });
      for (let j = 0; j < 6; j++) E.push({ y: b.y + (b.d * j) / 6, k: 'ripple', b, j });
    });
    R.E.push(...E.sort((a, b) => a.y - b.y || (a.k === 'beat' ? -1 : b.k === 'beat' ? 1 : 0)));
  }
  const gateAt = n => { const G = R.S.gates; return G.length ? G[n - G[0].n] : undefined; };
  const on = name => R.all || big() || R.players.some(j => j[0] === name && R.built >= j[1]);
  const big = () => !R.page && !R.S.ended && moment(R.S);
  const thin = b => !!b && (b.tag === 'lift' || b.tag === 'leap');
  const isFull = b => !!b && (b.tag === 'full' || b.tag === 'rise' || !!b.all || big());
  const secs = b => clamp(b.d / Math.max(18, R.v), 0.5, 3.2);
  const lean = (m, v) => clamp(v + (m - 71) * 0.007, 0.1, 1);
  const lead = () => (R.Q.leads ? R.Q.leads[R.wave % R.Q.leads.length] : R.Q.lead);
  function solo(m, at, { vel, lp, dur, rel, attack, first = true, touch = 0.3 }) {
    const who = lead(), P = band.parts[who]; if (!P) return null; m += P.oct || 0;
    if (!P.sings) return band.note(who, m, at, { vel, lp, dur, rel, attack, must: true });
    if (R.sung) R.sung.end(at, 0.16);
    if (P.touch && first && touch) band.note(P.touch, m, at, { vel: vel * touch, dur: 1, rel: 0.6 });
    return (R.sung = band.note(who, m, at - 0.03, { vel, lp: lp && lp * 1.5, dur: dur * 1.25, rel: rel * 0.6, attack: 0.055, swell: 0.3, must: true }));
  }
  const singer = () => R.Q.sing[R.n % R.Q.sing.length];

  function tune(b, m, j, at, { made = true, tight = false } = {}) {
    const full = isFull(b) && made, first = j === 0, len = secs(b) * (first ? 1.5 : 0.9);
    let v = lean(m, first ? 0.74 : 0.5); if (b.tag === 'home') v *= 0.95; if (R.pickup) v = 0.34;
    if (!made) v = 0.24; if (R.down) v *= 0.4;
    const lp = made ? (first ? 2500 : 2000) + 12 * R.v : 720;
    if (full) {
      if (big() && m < 77) m += 12;
      band.note('high', m, at - 0.03, { vel: (first ? 0.62 : 0.5) * HIGH, attack: 0.11, dur: secs(b) * (first ? 0.6 : 0.36), rel: 0.45, must: true });
      band.note('strings', m - 12, at - 0.03, { vel: 0.7, attack: 0.12, dur: secs(b) * (first ? 0.6 : 0.36), rel: 0.5 });
      band.note('horn', m - 24, at - 0.02, { vel: 0.62 * BRASS, attack: 0.07, dur: secs(b) * (first ? 0.62 : 0.34), rel: 0.4 });
      if (lead() === 'piano') band.note('piano', m - 12, at, { vel: v, lp: 4200, dur: len, rel: 0.9 }); else solo(big() && band.parts[lead()].sings ? m - 12 : m, at, { vel: v, lp: 4200, dur: len, rel: 0.9, first });
      return;
    }
    solo(m, at, { vel: v, lp, dur: len, rel: made ? 1 : 0.6, attack: made ? 0.004 : 0.012, first, touch: made ? 0.3 : 0 });
    if (made && on('violins') && m + 12 + Math.max(0, R.Q.key) <= 87) band.note('high', m + 12, at - 0.03, { vel: (first ? 0.5 : 0.4) * (thin(b) ? 0.5 : 1) * HIGH, attack: 0.09, dur: secs(b) * (first ? 0.6 : 0.34), rel: 0.4 });
    if (made && first && (tight || on('halo')) && m + 12 <= 88) band.note('halo', m + 12, at + 0.012, { vel: tight ? 0.62 : 0.44, dur: 1.4, rel: 0.8 });
  }
  const chordTones = (lo, hi) => { const C = CHORDS[R.chord || 'D'], a = []; for (const m of C.harp) for (const k of [-12, 0, 12, 24]) if (m + k >= lo && m + k <= hi && !a.includes(m + k)) a.push(m + k); return a.sort((p, q) => p - q); };
  const seatOf = t => { const b = R.beat; if (!b || R.v < 8) return t + 0.01; const f = ((R.y - b.y) / b.d) * 6, n = Math.ceil(f + 0.05); return t + clamp(((n - f) * b.d) / 6 / R.v, 0.005, 0.24); };
  const sweep = (t, notes, { gap = 0.055, vel = 0.4 } = {}) => notes.forEach((m, i) => band.note('sweep', m, t + i * gap, { vel: vel * (0.75 + 0.25 * (i / Math.max(1, notes.length - 1))) }));

  function beat(b, at) {
    R.beat = b; const C = b.c && CHORDS[b.c], full = isFull(b) && b.tag !== 'rise', s = secs(b); if (!C) return;
    R.chord = b.c;
    const quick = clamp(s * 0.35, 0.18, 0.6);
    band.hold('low', C.bass, at, { attack: quick, rel: quick * 1.6, vel: 0.62 });
    band.hold('strings', C.str, at, { attack: quick * 1.3, rel: quick * 1.8, vel: 0.6 });
    if (b.v != null) for (const w of R.Q.sing) band.hold(w, w === singer() ? [b.v + (OCTAVE[w] || 0)] : [], at, { attack: quick * 0.8, rel: quick * 1.3, vel: 0.62 });
    if (on('pizz') && at >= R.gap && !thin(b) && b.tag !== 'rise' && !R.down) band.note('pulse', C.bass[0] < 33 ? C.bass[1] : C.bass[0], at, { vel: b.n % 2 ? 0.5 : 0.66, dur: s * 0.9, rel: 0.4 });
    band.hold('horn', isFull(b) || (on('horns') && !thin(b)) ? [C.str[0], C.str[1]] : [], at, { attack: isFull(b) ? 0.12 : quick, rel: isFull(b) ? 0.3 : quick * 1.6, vel: isFull(b) ? 0.34 : 0.5 });
    band.hold('air', full ? [C.str[1] + 12, C.str[2] + 12] : [], at, { attack: 0.16, rel: 0.5, vel: 0.6 });
    if (b.tag === 'leap') sweep(at, chordTones(58, 86), { gap: 0.05, vel: 0.42 });
  }
  function ripple(b, j, at) {
    const C = b.c && CHORDS[b.c]; if (!C || R.down || !on('pizz') || at < R.gap || thin(b) || b.tag === 'home') return;
    const full = isFull(b), sparse = R.Q.thin && !full, six = full || (!sparse && R.built >= BUILT * R.pace && R.v > 58), up = b.n % 2;
    if (sparse ? j % 3 : !six && j % 2) return;
    const k = sparse ? FIG2[up][j / 3] : six ? FIG6[up][j] : FIG3[R.n % 3][up][j / 2], m = C.harp[k] + (full || C.harp[k] < 55 ? 12 : 0) + (R.Q.drop && !full ? 12 : 0);
    band.note('pizz', m, at, { vel: j === 0 ? 0.62 : j % 2 ? 0.36 : 0.48, dur: secs(b) * (six ? 0.7 : 1), rel: 0.7 });
    if (j === 4 && !full) band.note('pluck', C.str[up ? 2 : 1], at, { vel: 0.5 });
  }
  const SIDE = 8;
  function stroke(S, t, dt) {
    const vx = S.vx || 0, side = Math.abs(vx) > SIDE ? Math.sign(vx) : 0; R.lean += (clamp((Math.abs(vx) - SIDE * 0.5) / 45, 0, 1) - R.lean) * Math.min(1, dt * 7);
    if (R.down) { band.hold('bow', [], t, { rel: 0.3 }); R.edge = 0; return; }
    const turned = side && side !== R.edge, tones = chordTones(62, 76), stray = R.edge && !tones.includes(R.note);
    if (turned) R.edge = side; else if (!stray) return;
    const free = tones.filter(m => m !== R.note); R.note = nearest(free.length ? free : tones, stray && !turned ? R.note : R.edge > 0 ? 73 : 65);
    band.hold('bow', [R.note], t + 0.005, { attack: turned ? 0.16 : 0.3, rel: 0.4, vel: 0.62 });
  }
  function gate(g, made, at, tight) {
    R.pickup = false; R.soft = !made; R.wait = made ? 0 : g.y + UNIT * 2.2; R.gap = made ? 0 : at + 1.1;
    const b = R.byGate.get(g.n), q = R.inner.get(g.n);
    if (b && b.t[0] != null) tune(b, b.t[0], 0, at, { made, tight }); else if (q) tune(q.b, q.m, 2, at, { made });
  }
  const doors = g => [g, g.alt, g.alt2].filter(Boolean);
  const sideOf = (g, x) => (g.kind === 'single' ? (x - g.pole) * g.pass - 1 : g.kind === 'closed' ? 99 : Math.max(...doors(g).map(d => d.w / 2 - Math.abs(x - d.x))));
  function sees(g, dt) {
    const x = R.S.x + (R.S.vx || 0) * dt; if (g.kind === 'closed') return g.top != null && Math.abs(x - g.x) > 1.6 ? { made: Math.sign(x - g.x) !== g.top, tight: false } : null;
    const m = sideOf(g, x); return Math.abs(m) < 1.6 ? null : { made: m > 0, tight: m > 0 && m < 7 };
  }

  function levels(t) {
    const S = R.S, b = R.beat, L = (name, v, over) => band.level(name, v, t, over), J = n => (on(n) ? 1 : 0);
    const quiet = R.down || t < R.fell ? 0.25 : 1, full = isFull(b), lift = thin(b), idle = !S.started || R.rest > 0, k = Math.min(1, R.built / (GROWN * R.pace)) ** 1.35;
    const v = idle ? MIX.wait : full ? MIX.full * (leaper(S) ? 0.85 : 1) : lift ? MIX.lift : MIX.from * (MIX.to / MIX.from) ** k * (b && b.solo ? 0.66 : 1);
    if (!S.ended || R.rest > 0) band.master(v * (quiet < 0.3 ? 0.6 : 1), t, full || quiet < 0.3 ? 0.5 : 2);
    if (idle) { L('low', 0.3, 2.5); L('strings', S.started ? 0.36 : 0.22, 3); for (const p of [...R.Q.sing, 'bow', 'pizz', 'pulse', 'pluck']) L(p, 0, 1); return; }
    if (S.ended) return;
    L('low', Math.max(J('strings') * (full ? 0.9 : 0.55) * quiet, R.down ? 0.4 : 0), R.down ? 0.4 : 1.6);
    L('strings', J('strings') * (full ? 1.05 : lift ? 0.7 : 0.58) * quiet, R.down ? 0.4 : 1.2);
    L('pizz', J('pizz') * (lift ? 0 : full ? 0.7 : 0.9) * quiet, R.down ? 0.2 : 0.8); L('pulse', J('pizz') * quiet, 0.5); L('pluck', J('pizz') * quiet, 0.5);
    L('bow', R.lean * quiet, 0.2); L('horn', (full ? 1 : 1.2 * quiet) * BRASS, 0.8);
    for (const w of R.Q.sing) L(w, w === singer() ? (b && b.solo && !(full && leaper(S)) ? 1.05 : J('second') * (lift ? 0.4 : 0.7)) * quiet : 0, 1.2);
  }
  function rest(t) {
    if (!R.rest) { R.rest = t; for (const p of [...R.Q.sing, 'horn', 'air', 'bow']) band.hold(p, [], t, { rel: 2 }); R.breath = t; }
    if (t < R.breath) return;
    const [low, str] = REST[R.bi++ % REST.length]; R.breath = t + BREATH;
    band.hold('low', low, t, { attack: 2.5, rel: 2.5, vel: 0.5 }); band.hold('strings', str, t, { attack: 3, rel: 3, vel: 0.5 });
  }
  function place(S) {
    while (R.i < R.E.length && R.E[R.i].y < S.y) { if (R.E[R.i].k === 'beat') R.beat = R.E[R.i].b; R.i++; }
    const G = S.gates, g = G[S.next] || G.find(q => !q.state && q.y >= S.y); R.gi = R.ci = g ? g.n : G.length ? G[G.length - 1].n + 1 : 1;
  }

  const song = {
    get band() { return band; },
    get state() { return R; },
    get region() { return region; },
    get players() { return R ? R.players : playersOf(runs); },
    get parts() { return !R ? [] : R.players.filter(j => on(j[0])).map(j => j[0]); },
    get big() { return !!R && isFull(R.beat) && !R.ended; },
    get won() { return R && R.ended ? R.won : null; },
    get built() { return R ? R.built : 0; },
    frame(S, t) {
      if (!S) return;
      if (!R || R.S !== S) { if (R && band) { for (const p of [...R.Q.sing, 'horn', 'air', 'bow']) band.hold(p, [], t, { rel: 0.6 }); for (const v of R.last || []) if (v) v.end(t, 0.6); } open(S, t); }
      const dt = Math.max(1e-3, t - R.t), dy = S.y - R.y;
      if (!S.started) { rest(t); levels(t); R.t = t; R.y = S.y; R.x = S.x; return; }
      if (!R.begun) { R.begun = true; R.n = runs++; R.rest = 0; R.players = playersOf(R.n, R.pace); R.hops = leaper(S) ? S.world.hops : 0; place(S); if (o.counted) o.counted(runs); }
      if (S.ended) { finish(t); if (t > R.over) rest(t); levels(t); R.t = t; return; }
      if (dy > 45 && dt < 0.6 && !(R.v > 60 && dy < R.v * dt * 1.6)) { place(S); R.pickup = false; }
      else if (dt < 0.5) { R.v += (dy / dt - R.v) * Math.min(1, dt * 14); if (Math.abs(dy) < 1e-4) R.still += dt; else R.still = 0; }
      if (R.still > 0.15) R.v = 0;
      if (R.still > 2.5) rest(t); else if (R.rest) { R.rest = 0; if (R.beat && R.beat.c) beat(R.beat, t + 0.02); }
      moments(S, t); stroke(S, t, dt); R.vx = S.vx || 0; R.x = S.x; R.y = S.y; R.t = t;
      const reach = S.y + R.v * AHEAD, from = S.gates.length ? S.gates[0].n : 1; R.gi = Math.max(R.gi, from); R.ci = Math.max(R.ci, from);
      if (R.endless) { more(S); if (R.built >= WAVE[0]) { R.built = WAVE[1]; R.n++; R.wave++; R.players = playersOf(R.n, R.pace); } }
      for (let g; (g = gateAt(R.ci)) && g.state; R.ci++) if (g.state === 1) R.built++;
      if (leaper(S)) { R.built += Math.max(0, S.world.hops - R.hops); R.hops = S.world.hops; }
      for (let g; (g = gateAt(R.gi)); R.gi++) {
        if (g.state) { gate(g, g.state === 1, t + 0.004, g.state === 1 && sideOf(g, S.x) < 7); continue; }
        const y = placeOf(g); if (y > reach || R.v < 8) break;
        const at = Math.max(0, (y - S.y) / R.v), q = sees(g, at); if (!q) break; gate(g, q.made, t + at, q.tight);
      }
      while (R.i < R.E.length && R.E[R.i].y <= reach) {
        const e = R.E[R.i++], at = t + (R.v > 8 ? Math.max(0, (e.y - S.y) / R.v) : 0);
        if (e.k === 'beat') beat(e.b, at);
        else if (e.k === 'tune' && (!e.big === !(e.b.solo && big()) || !leaper(S))) { if (!R.soft || e.b.tag || e.y > R.wait) tune(e.b, e.m, e.j, at, { made: !R.soft || !!e.b.tag }); }
        else ripple(e.b, e.j, at);
      }
      levels(t);
    },
    take(kind, chain = 1, pan = 0) {
      if (!band || !R || !R.begun) return; const t = ac.currentTime, a = chordTones(74, 88), i = clamp(chain - 1, 0, a.length - 1), at = seatOf(t);
      for (const [k, m] of (kind === 'catch' ? a.slice(0, 3) : [a[i]]).entries()) band.note('halo', m, at + k * 0.09, { vel: 0.56, dur: 1, rel: 0.7, pan: clamp(pan * 0.5, -0.5, 0.5) });
    },
    ring(step, { vel = 0.6, after = 0, pan = 0 } = {}) {
      if (!band || !R || !R.begun) return; const five = ['Bb', 'C'].includes(R.chord) && !R.ended ? [...new Set(CHORDS[R.chord].harp.map(m => (m - 2) % 12))].sort((a, b) => a - b) : FIVE, n = five.length;
      let m = 62 + 12 * Math.floor(step / n) + five[((step % n) + n) % n]; while (m > 91) m -= 12;
      const at = (R.ended ? ac.currentTime + 0.01 : seatOf(ac.currentTime)) + after, q = { dur: 1.6, rel: 1, pan: clamp(pan * 0.5, -0.5, 0.5) };
      band.note('ring', m, at, { ...q, vel }); if (m <= 80) band.note('spark', m + 12, at + 0.015, { ...q, vel: vel * 0.7 });
    },
    stop(over = 1.2) { if (band) band.close(over); band = null; region = ''; R = null; },
    volume(v, t, under = 0, over = 0.3) { vol.gain.setTargetAtTime(v, t, over / 3); veil.frequency.setTargetAtTime(under || 20000, t, 0.12); },
  };
  function moments(S, t) {
    const W = S.world, down = S.down > 0;
    if (down && !R.down) {
      sweep(t + 0.02, chordTones(58, 78).reverse().slice(0, 5), { gap: 0.1, vel: 0.36 });
      if (!R.all) { const last = R.players.filter(j => R.built >= j[1]).pop(); if (last) R.built = Math.max(0, last[1] - 2); }
    }
    if (!down && R.down) R.fell = t + 0.5;
    R.down = down;
    if (S.air > 0 && !R.air) { R.air = S.air >= 0.42 && !leaper(S) ? 2 : 1; if (R.air > 1 && !(R.page && S.y >= W.lip - 3)) sweep(t + 0.01, chordTones(62, 84).slice(0, 6), { gap: 0.06, vel: 0.36 }); }
    else if (!(S.air > 0) && R.air) { if (R.air > 1 && !down && !R.ride) band.note('sweep', nearest(chordTones(45, 56), 50), t + 0.01, { vel: 0.42 }); R.air = 0; }
    const w = S.wind || 0; if (Math.abs(w) > 14 && !R.wind) { R.wind = 1; band.note('glass', nearest(chordTones(69, 78), 74), t + 0.02, { vel: 0.6, attack: 0.6, dur: 1.5, rel: 1.4, pan: w > 0 ? -0.6 : 0.6 }); } else if (Math.abs(w) < 4) R.wind = 0;
    if (!W) return;
    const q = W.tap; if (q && q.t != null && R.tapped !== q.y && !leaper(S)) { R.tapped = q.y; sweep(seatOf(t), chordTones(69, 86).slice(0, 4), { gap: 0.05, vel: 0.44 }); }
    if (!R.page) return;
    const ev = W.ev || []; if (R.ev > ev.length) R.ev = 0;
    for (; R.ev < ev.length; R.ev++) {
      const [, k] = ev[R.ev], at = seatOf(t);
      if (k === 'b') { const a = chordTones(76, 86), i = R.brush = ((R.brush ?? -1) + 1) % a.length; band.note('halo', a[i], at, { vel: 0.5, dur: 0.9, rel: 0.7, pan: 0.2 }); band.note('halo', a[(i + 1) % a.length], at + 0.11, { vel: 0.36, dur: 0.9, rel: 0.7, pan: -0.2 }); }
      else if (k === 'd') sweep(at, chordTones(62, 86).slice(0, 8), { vel: 0.44 });
      else if (k === 'k') { sweep(at, chordTones(69, 88).slice(-6), { gap: 0.045, vel: 0.5 }); band.note('spark', nearest(chordTones(81, 88), 86), at + 0.27, { vel: 0.7 }); }
    }
    if (R.page.after && W.leap && (R.tail === false || (W.leap === 'long' && R.tail !== 'long'))) {
      if (R.tail) { R.E.length = R.tailE; R.beats.length = R.tailB; R.i = Math.min(R.i, R.tailE); }
      R.tail = W.leap; R.tailE = R.E.length; R.tailB = R.beats.length; R.ride = W.leap === 'long'; if (R.ride) R.all = true;
      const y0 = Math.max(Math.min(R.y, W.lip) - 0.5, S.y - 45); add(R.page.after(S)); while (R.i < R.E.length && R.E[R.i].y < y0) R.i++;
    }
  }
  function finish(t) {
    if (R.ended) return; R.ended = t; R.rest = 0;
    const m = o.medal ? o.medal(R.S) : null, base = ENDINGS[R.won = m == null ? 1 : clamp(m, 0, 4)], E = R.Q.minor && base.dark ? { ...base, ...base.dark } : base;
    const last = R.last = [], N = (...q) => { const v = band.note(...q); if (v) last.push(v); return v; };
    const T = [t + (E.at || 0.01)]; for (const d of E.len) T.push(T[T.length - 1] + d); const n = E.len.length, at = i => (i >= 3 * n ? T[n] : T[Math.floor(i / 3)] + (E.len[Math.floor(i / 3)] * (i % 3)) / 3);
    R.over = T[n] + (E.tail ? 1.5 : 0.5);
    for (const p of ['pulse', 'pluck', 'pizz', 'bow']) band.level(p, 0, t, 0.8);
    for (const p of [...R.Q.sing, 'bow', 'low', 'strings', 'horn', 'air']) band.hold(p, [], t, { rel: R.won ? 0.6 : 2 });
    if (R.sung) { R.sung.end(t + 0.02, 0.25); R.sung = null; }
    band.master(E.mix, t, R.won ? 0.4 : 1.2);
    for (const [p, v] of [['low', 1], ['strings', 1], ['horn', BRASS], [singer(), 1.15], [lead(), (band.parts[lead()] || {}).sings ? 1 : 1.35]]) band.level(p, v, t + (R.won ? 0 : 1), 0.2);
    const CH = []; E.chords.forEach((c, i) => { const [a, b] = c.split('>'); if (!a) return; const p = CH[CH.length - 1]; if (p && p.c === a && p.to === 3 * i) p.to = 3 * i + 3; else CH.push({ c: a, i: 3 * i, to: 3 * i + (b ? 2 : 3) }); if (b) CH.push({ c: b, i: 3 * i + 2, to: 3 * i + 3 }); });
    for (const q of CH) {
      const [low, str, horn, choir] = CLOSE[q.c].map(ms), t0 = at(q.i), end = q.to >= 3 * n, k = q.i / 3, dur = at(q.to) - t0 - (end ? 1.6 : 0.1), rel = end ? 3 : 0.7, h = { dur, rel }, v = E.bed;
      for (const m of low) N('low', m, t0, { ...h, vel: 0.68 * v, attack: q.i ? 0.2 : 0.09 }); for (const m of str) N('strings', m, t0, { ...h, vel: 0.72 * v, attack: q.i ? 0.24 : 0.12 });
      if (k >= (E.horn ?? 99)) for (const m of horn) N('horn', m, t0, { ...h, vel: 0.5, attack: 0.16 });
      if (k >= (E.air ?? 99)) for (const m of str.slice(1)) N('air', m + 12, t0, { ...h, vel: 0.5, attack: 0.22 });
      if (k >= (E.choir ?? 99)) ['choirB', 'choirT', 'choirA', 'choirS'].forEach((p, j) => N(p, choir[j], t0 + 0.02, { ...h, vel: k < 4 ? 0.46 : 0.62, attack: k < 4 ? 0.45 : 0.2 }));
    }
    const who = lead(), P = band.parts[who] || {}, line = lineOf(E.lead), fold = (P.oct || 0) - (Math.max(...line.map(q => q.m)) + R.Q.key + (P.oct || 0) > (P.top || 90) ? 12 : 0);
    const say = (m, t0, dur, vel, end) => N(who, m + fold, t0 - (P.sings ? 0.03 : 0), { vel, lp: 3400, dur: dur * 1.02, rel: end ? (P.sings ? 1.6 : 2) : P.sings ? 0.3 : 1.2, attack: P.sings ? 0.07 : 0.004, swell: P.sings ? 0.3 : 0, must: true });
    for (const q of line) { const t0 = at(q.i), end = q.to >= 3 * n; say(q.m, t0, end ? Math.min(at(q.to) - t0 - 1.4, E.tail ? E.tail - 0.8 : 9) : at(q.to) - t0, lean(q.m, E.vel * (q.i % 3 ? 0.84 : 1)), end); }
    if (E.high) for (const q of line) { const t0 = at(q.i), end = q.to >= 3 * n; N('high', q.m, t0 - 0.03, { vel: 0.5 * HIGH * (q.i % 3 ? 0.85 : 1), attack: 0.12, dur: end ? at(q.to) - t0 - 2.2 : at(q.to) - t0 - 0.05, rel: end ? 2.4 : 0.5, must: true }); }
    if (E.second) { const w = singer(); for (const q of lineOf(E.second)) { const t0 = at(q.i), end = q.to >= 3 * n; N(w, q.m + (OCTAVE[w] || 0), t0, { vel: 0.62, attack: 0.12, dur: end ? at(q.to) - t0 - 1.6 : at(q.to) - t0, rel: end ? 2.2 : 0.4 }); } }
    for (const i of E.harp || []) HARP.forEach((m, j) => N('sweep', m, T[i] - 0.62 + j * 0.05, { vel: 0.34 + 0.02 * j, dur: 2.5, rel: 1.5, pan: -0.6 + j * 0.1 }));
    if (E.tail) TAIL.forEach(([m, d], i) => { const t0 = T[n - 1] + E.tail + d; say(midi(m), t0, i === 2 ? 2.4 : TAIL[i + 1][1] - d, 0.5 - 0.03 * i, i === 2); if (E.choir != null) N('halo', midi(m) + 12, t0 + 0.02, { vel: 0.34, dur: 2, rel: 1.4 }); });
  }
  return song;
}

const banksOf = r => Object.values(bandOf(r)).map(p => p.bank), ALL = [...new Set(Object.keys(REGIONS).flatMap(banksOf))], CORE = ['violas', 'cellos', 'violins', 'violinpizz'];
const firstOf = r => [...new Set([...REGIONS[r].lead ? [bandOf(r)[REGIONS[r].lead].bank] : [], ...CORE])];
export const songReady = (region = 'blue') => notesReady(firstOf(region)), songWhole = () => notesReady(ALL);
export async function loadSong(region = 'blue', ac = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100), hurry = () => false) {
  const first = loadNotes(ac, firstOf(region), () => (hurry() ? 0 : 40)); urgent(first, 1); await first;
  await loadNotes(ac, banksOf(region), () => (hurry() ? 0 : 20)); await loadNotes(ac, ALL, () => 20);
}
let live = null, on = () => true, asked = false, again = 0, failed = false;
export const singing = () => on();
export const songFailed = () => singing() && failed && !songReady();
const LEVELS = { full: 1, card: 1, quiet: 1, deep: 0.8, duck: 0.42, hush: 0 }, ASLEEP = 180;
export function follow(game, sound, { allowed, scene = () => null, medal } = {}) {
  if (allowed) on = allowed;
  let touched = 0, looked = 0, sc = null, set = '', slept = 0; const began = performance.now();
  for (const e of ['pointerdown', 'keydown']) document.addEventListener(e, () => { touched = performance.now(); }, true);
  const tick = now => {
    requestAnimationFrame(tick);
    if (!singing()) { if (live) { live.song.stop(); live = null; } return; }
    const G = game(), S = G && G.S;
    if (!asked && now > again && (S || now - began > 4000) && !songWhole()) { asked = true; loadSong(S ? regionOf(S) : undefined, undefined, () => touched > 0).then(() => { failed = false; }, () => { failed = true; again = performance.now() + 6000; }).then(() => { asked = false; }); }
    if (!songReady(S ? regionOf(S) : undefined)) return;
    const dst = S && sound.musicOut(); if (!dst) return;
    if (!live || live.ac !== dst.ac) { live = { ac: dst.ac, song: createSong(dst.ac, dst.out, { gain: 0, medal, run: store.get('song:runs', 0) | 0, counted: n => store.set('song:runs', n % 1000) }) }; set = ''; }
    if (now - looked > 120) { looked = now; sc = scene() || { level: 'full', moving: true }; }
    const t = dst.ac.currentTime, tired = !sc.moving && now - touched > ASLEEP * 1000, v = (tired ? 0 : LEVELS[sc.level] ?? 1), top = sc.level === 'duck' || sc.level === 'deep' ? sc.top || 0 : 0;
    if (!tired) slept = 0; else if (!slept) slept = now; else if (now - slept > 9000) return;
    if (`${v} ${top}` !== set) { live.song.volume(v, t, top, set === '' ? 0.6 : tired ? 6 : v > 0 && set.startsWith('0 ') ? 1.2 : 0.9); set = `${v} ${top}`; }
    live.song.frame(S, t); sound.awake();
  };
  requestAnimationFrame(tick);
}
export const playing = () => (live ? live.song : null);
export const bell = (step, o) => { if (isHushed()) return true; const song = singing() ? playing() : null; if (song) song.ring(step, o); return !!song; };
