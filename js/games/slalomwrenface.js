import { FACE_REST, FACE_OF } from './slalomwrenart.js';

export const LOOKS = {
  calm: {}, soft: { ms: 0.5, es: 0.15, bl: 0.2, br: 0.2 }, easy: { ms: 0.35, eo: 0.86, mx: 0.15 },
  fresh: { eo: 1.05, bl: 0.6, br: 0.6, ms: 0.45 }, dreamy: { eo: 0.72, ms: 0.45, bl: 0.7, br: 0.7, bt: 0.4 },
  warm: { ms: 0.85, es: 0.4, bl: 0.4, br: 0.4, ch: 0.3 }, tiny: { ms: 0.62, mw: -1, es: 0.2, ch: 0.2 },
  grin: { ...FACE_OF.grin }, beam: { ms: 1.2, mo: 0.7, mt: 1, es: 0.75, eo: 0.9, bl: 1.2, br: 1.2, ch: 0.6 },
  toothy: { ms: 0.75, mw: 1.4, mo: 0.36, mt: 1, lt: 1, es: 0.5, bl: 0.5, br: 0.5 },
  smirk: { ms: 0.6, mx: 0.9, es: 0.25, bl: -0.2, br: 1.1 }, smirkL: { ms: 0.6, mx: -0.9, es: 0.25, bl: 1.1, br: -0.2 },
  pleased: { ms: 1.05, es: 0.6, eo: 0.88, bl: 0.7, br: 0.7, ch: 0.35 }, bliss: { ...FACE_OF.proud },
  shy: { ms: 0.75, mw: -0.9, es: 0.4, bt: 0.8, bl: 0.5, br: 0.5, ch: 1.4, pr: 0.35 },
  heldIn: { ms: 0.85, pr: 1, mw: -0.6, es: 0.55, ch: 0.8, bl: 0.7, br: 0.7, cp: 0.3 },
  laugh: { ...FACE_OF.laugh }, giggle: { ms: 1.1, mo: 0.5, mt: 1, es: 1, eo: 0.35, bl: 0.9, br: 0.9, ch: 0.9 },
  wonder: { eo: 1.12, bl: 1.5, br: 1.5, mo: 0.22, mw: -1.6, ms: 0.35 }, ooh: { eo: 1.18, bl: 2.1, br: 2.1, mw: -3, mo: 0.6, mp: 0.5, ms: 0 },
  gasp: { eo: 1.2, bl: 2.4, br: 2.4, mo: 0.9, mw: -1.6, ms: 0.2 }, bright: { eo: 1.1, bl: 1.3, br: 1.3, ms: 0.9, mo: 0.4, mt: 1, es: 0.2 },
  hmm: { bl: 1.5, br: -0.7, mx: 0.55, ms: 0.05, mp: 0.35, mw: -1.2, eo: 0.92 }, think: { mx: -0.7, mp: 0.5, mw: -1.8, ms: 0, bt: -0.4, bl: 0.4, br: 0.4 },
  oneBrow: { bl: 2.2, br: -0.6, ms: 0.45, mx: 0.35, eo: 0.95 }, tip: { tt: 1, bt: -0.7, eo: 0.85, ms: 0.25, mx: 0.35 },
  puzzled: { bt: -0.6, bl: 1.1, br: -0.5, ms: -0.1, mw: -0.8, eo: 0.95 }, determined: { bt: -1.3, eo: 0.84, pr: 0.55, ms: 0.25, bl: -0.5, br: -0.5 },
  sheepish: { ms: 0.7, mw: 0.5, mo: 0.22, mt: 1, bt: 1.1, bl: 0.8, br: 0.8, es: 0.3, ch: 1 }, amused: { ms: 0.95, es: 0.55, mx: 0.35, bl: 0.7, br: 0.2, ch: 0.5 },
  wince: { el: 0.75, er: 0.55, ns: 0.8, ms: 0.1, mw: 1.3, mo: 0.32, mt: 1, lt: 1, bt: -0.6 }, ouch: { eo: 0.75, bt: 1.2, mw: -2.2, mo: 0.32, mp: 0.4, ns: 0.3, ms: -0.1 },
  ruffled: { bt: 0.6, ms: 0.3, mx: -0.4, eo: 0.9, bl: 0.8, br: 0.2 }, pout: { mp: 0.9, ms: -0.4, mw: -1.8, bt: 0.8, bl: 0.3, br: 0.3, ly: 0 },
  puffed: { cp: 1, pr: 0.6, mw: -2, ms: 0, bl: 0.9, br: 0.9, eo: 1.05 }, blow: { mp: 1, mw: -3.4, mo: 0.22, ms: 0, cp: 0.45, bl: 0.5, br: 0.5, eo: 0.9 },
  whew: { mw: -2.6, mo: 0.4, mp: 0.55, eo: 0.55, bl: 1.1, br: 1.1, bt: 0.5, ms: 0.1 }, brr: { ns: 0.4, mw: 1, mo: 0.24, mt: 1, lt: 1, ms: 0.15, eo: 0.6, es: 0.3, bt: 0.7, ch: 1 },
  sniff: { ns: 1, ms: 0.1, mx: 0.3, eo: 0.7, mp: 0.3, mw: -1 }, breatheIn: { eo: 0, es: 0.15, ms: 0.5, bl: 0.9, br: 0.9 }, bite: { pr: 0.2, mt: 1, mo: 0.14, ms: 0.55, mw: -0.7, bt: 0.5, es: 0.2, ch: 0.5 },
  sleepy: { ...FACE_OF.sleepy }, squinty: { eo: 0.42, es: 0.45, ns: 0.35, ms: 0.55, bt: -0.3 },
  hum: { pr: 0.35, ms: 0.6, eo: 0, es: 0.6, bl: 0.7, br: 0.7 }, whistle: { mp: 1, mw: -3.5, mo: 0.16, ms: 0, bl: 1, br: 1, eo: 0.95 },
};
export const RESTING = {
  calm: ['calm', 'soft', 'easy', 'fresh', 'tiny'],
  grin: ['warm', 'grin', 'pleased', 'soft', 'smirk'],
  laugh: ['pleased', 'grin', 'warm', 'amused', 'beam'],
  proud: ['pleased', 'warm', 'bright', 'smirkL', 'grin'],
  snowy: ['sheepish', 'amused', 'ruffled', 'soft', 'smirk'],
  wow: ['wonder', 'fresh', 'bright', 'soft', 'tiny'],
};

const TAU = Math.PI * 2;
const between = (r, a, b) => a + r() * (b - a);
export const ACTS = {
  glance: { w: 1, keys: (s, r) => [{ d: between(r, 0.9, 1.5), y: s * 0.55, g: [s * 0.95, 0.05], b: 1 }, { d: 0.5, b: r() < 0.5 }] },
  sideEye: { w: 1, keys: (s) => [{ d: 1.1, y: s * -0.15, g: [s * 0.95, 0], f: 'smirk' }, { d: 0.6, f: 'warm' }] },
  hillLook: { w: 1, open: ['calm', 'wow', 'grin'], keys: (s) => [{ d: 1.7, y: s * 0.95, n: 0.45, t: -s * 3, g: [s * 1.2, 0.8], f: 'wonder', b: 1, w: 6 }, { d: 1, f: 'pleased', b: 1 }] },
  doubleTake: { w: 0.8, open: ['wow'], keys: (s) => [{ d: 0.55, y: s * 0.35, g: [s * 0.6, 0] }, { d: 0.45 }, { d: 1.1, y: s * 0.7, n: 0.1, g: [s * 0.95, 0.1], f: 'gasp', b: 1, w: 13 }, { d: 0.9, f: 'bright' }] },
  scan: { w: 0.8, keys: (s) => [{ d: 2.6, y: 0, g: q => [s * 1.1 * Math.cos(q * Math.PI), 0.12], f: 'easy' }, { d: 0.5, b: 1 }] },
  skyward: { w: 1, m: { calm: 1.6, wow: 1.5 }, keys: (s) => [{ d: 1.9, y: s * 0.25, n: 0.95, t: s * 3, g: [s * 0.3, 1.5], f: 'dreamy', w: 5 }, { d: 0.8, f: 'soft', b: 1 }] },
  watchFlake: { w: 1, keys: (s) => [{ d: 2.6, y: s * 0.2, n: 0.2, g: q => [s * (0.75 - 0.5 * q) + 0.14 * Math.sin(q * 11), 1.3 - 2.4 * q], f: 'wonder', w: 5 }, { d: 0.9, f: 'tiny', b: 1 }] },
  birdOver: { w: 0.9, keys: (s) => [{ d: 2.1, n: 0.6, y: 0, g: q => [s * (1.3 - 2.6 * q), 1.1 + 0.25 * Math.sin(q * 9)], f: 'wonder', w: 6 }, { d: 0.9, y: -s * 0.6, g: [-s * 1, 0.7], f: 'bright' }, { d: 0.5, b: 1 }] },
  lookDown: { w: 0.9, m: { snowy: 1.6 }, keys: (s) => [{ d: 1.1, y: s * 0.2, n: -0.8, t: s * 3, g: [s * 0.2, -1.5], f: 'soft' }, { d: 0.8, f: 'warm', b: 1 }] },
  medalPeek: { w: 0.8, m: { proud: 2, laugh: 1.6 }, open: ['proud', 'grin'], keys: (s) => [{ d: 1.1, n: -0.65, g: [0, -1.6], f: 'bright' }, { d: 1.2, n: 0.15, f: 'beam', b: 1 }] },
  peekBack: { w: 0.8, keys: (s) => [{ d: 0.9, y: -s * 0.7, g: [-s * 1, 0], f: 'easy', b: 1 }, { d: 1.2, y: -s * 0.55, g: [0, 0], f: 'tiny' }, { d: 0.4 }] },
  drift: { w: 0.8, m: { calm: 1.5 }, keys: (s) => [{ d: 2.4, y: s * 0.4, n: 0.2, t: s * 5, g: [s * 0.8, 0.3], f: 'dreamy', w: 4 }, { d: 0.6, f: 'soft', b: 1 }] },
  wink: { w: 1, m: { proud: 1.8, grin: 1.5, laugh: 1.3 }, open: ['grin', 'proud'], keys: (s) => [{ d: 0.35, t: s * 3, f: 'smirk' }, { d: 0.34, t: s * 6, f: { ...LOOKS.smirk, er: 1, ms: 0.95 }, sp: 2.2 }, { d: 0.9, t: s * 4, f: 'warm' }] },
  winkL: { w: 0.7, m: { proud: 1.5, grin: 1.4 }, keys: (s) => [{ d: 0.3, t: -4, f: 'smirkL' }, { d: 0.34, t: -7, f: { ...LOOKS.smirkL, el: 1, ms: 0.95 }, sp: 2.2 }, { d: 0.9, f: 'pleased' }] },
  nod: { w: 1, open: ['calm', 'grin', 'proud'], keys: () => [{ d: 1.15, osc: { on: 'n', hz: 1.9, amp: 0.36 }, f: 'warm' }, { d: 0.6, f: 'soft' }] },
  slowNod: { w: 0.8, m: { proud: 1.6 }, keys: () => [{ d: 0.5, n: 0.3, f: 'soft' }, { d: 0.7, n: -0.55, g: [0, 0], f: 'bliss' }, { d: 0.8, f: 'pleased' }] },
  chinUp: { w: 0.7, m: { calm: 1.4, grin: 1.4 }, keys: (s) => [{ d: 0.28, n: 0.62, f: 'smirk', w: 13 }, { d: 0.9, f: 'warm' }] },
  headTilt: { w: 1, keys: (s) => [{ d: 1.5, y: s * 0.1, t: s * 10, f: 'tiny' }, { d: 0.6, b: 1 }] },
  curious: { w: 0.9, m: { wow: 1.6 }, keys: (s) => [{ d: 0.9, t: s * 9, f: 'oneBrow' }, { d: 1, t: -s * 8, f: 'wonder', b: 1 }, { d: 0.5, f: 'soft' }] },
  leanClose: { w: 0.7, keys: (s) => [{ d: 1.4, y: 0, n: -0.18, lean: 1, f: 'fresh' }, { d: 0.9, lean: 1, f: 'grin' }, { d: 0.5 }] },
  browWaggle: { w: 0.8, m: { grin: 1.5, laugh: 1.6 }, keys: () => [{ d: 0.22, f: { ...LOOKS.smirk, bl: 2.4, br: 2.4 }, sp: 2.4 }, { d: 0.2, f: { ...LOOKS.smirk, bl: 0, br: 0 }, sp: 2.4 }, { d: 0.22, f: { ...LOOKS.smirk, bl: 2.4, br: 2.4 }, sp: 2.4 }, { d: 0.2, f: { ...LOOKS.smirk, bl: 0, br: 0 }, sp: 2.4 }, { d: 0.7, f: 'grin' }] },
  slowBlink: { w: 0.9, keys: () => [{ d: 0.55, f: { ms: 0.6, eo: 0, bl: 0.4, br: 0.4 } }, { d: 0.9, f: 'soft' }] },
  flutter: { w: 0.5, keys: (s) => [{ d: 0.25, t: s * 5, f: 'tiny', b: 1 }, { d: 0.25, t: s * 5, f: 'tiny', b: 1 }, { d: 0.25, t: s * 5, f: 'tiny', b: 1 }, { d: 0.7, f: 'warm' }] },
  oneBrow: { w: 0.8, keys: (s) => [{ d: 1.3, y: s * 0.25, t: s * 3, g: [0, 0], f: 'oneBrow' }, { d: 0.6, f: 'smirk' }] },
  smileGrows: { w: 1.1, open: ['grin', 'calm', 'wow'], keys: () => [{ d: 0.7, f: 'tiny' }, { d: 0.7, f: 'warm' }, { d: 1.3, n: 0.12, f: 'grin' }] },
  beam: { w: 0.8, m: { proud: 2, laugh: 1.8 }, open: ['proud', 'laugh'], keys: (s) => [{ d: 1.6, n: 0.25, t: s * 4, f: 'beam', br: 1.2 }, { d: 0.8, f: 'pleased' }] },
  holdItIn: { w: 0.9, m: { laugh: 1.6, snowy: 1.4 }, open: ['laugh'], keys: (s) => [{ d: 1.1, n: -0.25, g: [s * 0.4, -0.2], f: 'heldIn', osc: { on: 'br', hz: 4.2, amp: 0.425 } }, { d: 1.2, n: 0.3, f: 'laugh', osc: { on: 'br', hz: 4.2, amp: 0.765 } }, { d: 0.8, f: 'grin' }] },
  giggle: { w: 0.8, m: { laugh: 2, snowy: 1.4, grin: 1.3 }, open: ['laugh'], keys: (s) => [{ d: 1.5, n: -0.3, t: s * 5, f: 'giggle', osc: { on: 'br', hz: 4.2, amp: 0.85 } }, { d: 0.8, f: 'warm', b: 1 }] },
  laughBack: { w: 0.5, m: { laugh: 2.4 }, open: ['laugh', 'proud'], keys: (s) => [{ d: 1.5, n: 0.65, t: s * 5, f: 'laugh', osc: { on: 'br', hz: 4.2, amp: 0.935 } }, { d: 1, n: -0.1, f: 'giggle' }, { d: 0.6, f: 'grin' }] },
  shySmile: { w: 0.8, m: { proud: 1.4 }, open: ['proud', 'grin'], keys: (s) => [{ d: 1.2, y: s * 0.45, n: -0.5, t: s * 5, g: [s * 0.6, -1], f: 'shy' }, { d: 1.1, y: s * 0.25, n: -0.2, g: [0, 0], f: 'shy', b: 1 }, { d: 0.5, f: 'warm' }] },
  smirk: { w: 0.8, m: { proud: 1.5 }, keys: (s) => [{ d: 1.5, y: s * 0.35, t: -s * 3, g: [0, 0], f: s > 0 ? 'smirk' : 'smirkL' }, { d: 0.4 }] },
  bigTeeth: { w: 0.6, m: { grin: 1.5, snowy: 1.3 }, keys: () => [{ d: 1.3, f: 'toothy' }, { d: 0.7, f: 'warm' }] },
  chinProud: { w: 0.5, m: { proud: 2.6 }, open: ['proud'], keys: (s) => [{ d: 1.7, n: 0.5, y: s * 0.2, f: 'bliss', br: 2 }, { d: 0.9, f: 'pleased', b: 1 }] },
  yes: { w: 0.4, m: { proud: 2.2, laugh: 1.8 }, open: ['proud', 'laugh'], keys: () => [{ d: 0.35, n: -0.45, f: { ...LOOKS.determined, ms: 0.7 }, w: 13 }, { d: 0.9, n: 0.35, f: 'beam', br: 2.4, w: 12 }, { d: 0.8, f: 'grin' }] },
  breatheIn: { w: 1, m: { calm: 1.8 }, open: ['calm', 'wow'], keys: () => [{ d: 1.7, n: 0.5, f: 'breatheIn', br: 3, w: 4 }, { d: 1.2, n: 0.05, f: 'soft', w: 4 }] },
  sunbathe: { w: 0.7, m: { calm: 1.5, proud: 1.3 }, keys: (s) => [{ d: 2.4, y: -0.35, n: 0.55, t: s * 2, f: { ...LOOKS.bliss, ms: 0.8 }, w: 4 }, { d: 0.7, f: 'soft', b: 1 }] },
  hum: { w: 0.8, m: { calm: 1.3, grin: 1.4 }, keys: () => [{ d: 2.8, f: 'hum', osc: { on: 't', hz: 0.85, amp: 5 } }, { d: 0.6, f: 'warm' }] },
  bob: { w: 0.8, m: { grin: 1.5, laugh: 1.4 }, keys: () => [{ d: 2.2, f: 'smirkL', osc: { on: 'n', hz: 1.8, amp: 0.2 } }, { d: 0.6, f: 'warm' }] },
  whistle: { w: 0.7, m: { calm: 1.3 }, keys: (s) => [{ d: 2, y: s * 0.45, n: 0.25, g: [s * 0.9, 0.7], f: 'whistle', osc: { on: 't', hz: 0.9, amp: 2.5 } }, { d: 0.7, f: 'warm' }] },
  ooh: { w: 0.6, m: { wow: 2.4 }, open: ['wow'], keys: (s) => [{ d: 1.1, n: 0.2, f: 'ooh', br: 1.5 }, { d: 1.2, f: 'bright', b: 1 }] },
  gasp: { w: 0.3, m: { wow: 2.2, proud: 1.4 }, open: ['wow', 'proud'], keys: () => [{ d: 0.8, n: 0.18, f: 'gasp', br: 3, w: 12 }, { d: 1.4, f: 'beam' }] },
  wordlessWow: { w: 0.5, m: { wow: 1.8 }, open: ['wow'], keys: (s) => [{ d: 0.3, f: 'ooh' }, { d: 0.3, f: { ...LOOKS.wonder, mo: 0.75, mw: -0.5 } }, { d: 0.4, f: 'ooh' }, { d: 1, f: 'bright', osc: { on: 'y', hz: 1.1, amp: 0.1 } }] },
  think: { w: 0.9, m: { calm: 1.4 }, keys: (s) => [{ d: 1.5, y: s * 0.3, n: 0.25, t: s * 4, g: [s * 0.9, 1], f: 'think' }, { d: 0.6, g: [0.1, 0], f: { ...LOOKS.fresh, bl: 1.6, br: 1.6 }, b: 1 }, { d: 0.6, f: 'soft' }] },
  hmm: { w: 0.8, keys: (s) => [{ d: 1.4, t: s * 5, g: [-s * 0.5, -0.5], f: 'hmm' }, { d: 0.7, f: 'smirk', b: 1 }] },
  lipsSide: { w: 0.7, keys: (s) => [{ d: 0.5, f: { mx: 1.2, mp: 0.7, mw: -2.4, ms: 0 } }, { d: 0.5, f: { mx: -1.2, mp: 0.7, mw: -2.4, ms: 0 } }, { d: 0.5, f: { mx: 1, mp: 0.7, mw: -2.4, ms: 0, bl: 0.8 } }, { d: 0.7, f: 'warm', b: 1 }] },
  tongueTip: { w: 0.7, keys: (s) => [{ d: 1.7, y: s * 0.15, n: -0.3, g: [s * 0.3, -0.9], f: 'tip' }, { d: 0.7, f: 'pleased', b: 1 }] },
  biteLip: { w: 0.7, m: { proud: 1.3, wow: 1.3 }, keys: (s) => [{ d: 1.3, t: s * 3, g: [s * 0.4, 0.3], f: 'bite' }, { d: 0.7, f: 'warm' }] },
  eyeRoll: { w: 0.6, m: { snowy: 1.9 }, open: ['snowy'], keys: (s) => [{ d: 0.9, t: s * 3, n: 0.1, g: q => [s * 1.0 * Math.sin((q - 0.5) * 2.8), 1.5 * Math.cos((q - 0.5) * 2.8)], f: 'ruffled' }, { d: 0.9, f: 'smirk', b: 1 }] },
  determined: { w: 0.6, m: { snowy: 1.5, calm: 1.3 }, open: ['calm'], keys: () => [{ d: 1.3, n: -0.22, f: 'determined' }, { d: 0.6, osc: { on: 'n', hz: 1.7, amp: 0.22 }, f: 'determined' }, { d: 0.7, f: 'smirk' }] },
  shakeOff: { w: 0.15, m: { snowy: 4 }, open: ['snowy'], snowOff: 0.25, keys: () => [{ d: 0.3, n: -0.3, f: 'squinty' }, { d: 1, n: -0.15, f: { ...LOOKS.squinty, eo: 0 }, osc: { on: 'y', hz: 3.4, amp: 0.62 } }, { d: 1, f: 'sheepish', b: 1 }], fx: u => ({ snowPuff: u > 0.2 && u < 0.62 ? (u - 0.2) / 0.42 : 0 }) },
  wince: { w: 0.2, m: { snowy: 3 }, open: ['snowy'], keys: (s) => [{ d: 0.9, y: s * 0.3, n: -0.2, t: s * 5, f: 'wince', br: 2.2 }, { d: 1.1, f: 'sheepish', b: 1 }] },
  didYouSee: { w: 0.4, m: { snowy: 2.4 }, open: ['snowy'], keys: (s) => [{ d: 0.7, y: s * 0.7, g: [s * 1, 0], f: 'ruffled', w: 11 }, { d: 0.7, y: -s * 0.6, g: [-s * 1, 0], f: 'ruffled', b: 1, w: 11 }, { d: 1.4, g: [0, 0], n: -0.15, f: 'sheepish', br: 1.6 }] },
  headShake: { w: 0.5, m: { snowy: 2 }, open: ['snowy', 'laugh'], keys: () => [{ d: 1.4, n: -0.25, f: 'amused', osc: { on: 'y', hz: 1.5, amp: 0.3 } }, { d: 0.7, f: 'warm' }] },
  pout: { w: 0.3, m: { snowy: 1.8 }, keys: (s) => [{ d: 1.2, n: -0.25, t: s * 5, f: 'pout' }, { d: 0.9, f: 'amused', b: 1 }] },
  whew: { w: 0.8, m: { snowy: 1.6 }, open: ['calm', 'grin', 'snowy', 'laugh', 'proud'], keys: () => [{ d: 0.6, n: 0.2, f: 'puffed', br: 3 }, { d: 1.1, n: -0.2, f: 'whew', br: -1 }, { d: 0.9, f: 'warm', b: 1 }], fx: u => blown(u, 0.24, 0.72) },
  smokeRing: { w: 0.8, keys: (s) => [{ d: 0.5, y: s * 0.3, n: 0.3, g: [s * 0.4, 0.6], br: 2.4, f: 'puffed' }, { d: 0.8, y: s * 0.35, n: 0.42, g: [s * 0.5, 0.8], f: 'blow' }, { d: 1.2, y: s * 0.3, n: 0.42, g: q => [s * (0.5 + 0.5 * q), 0.8 + 0.6 * q], f: 'wonder' }, { d: 0.5, f: 'tiny', b: 1 }], fx: u => blown(u, 0.17, 0.75) },
  hairBlow: { w: 0.8, m: { snowy: 1.5 }, keys: (s) => [{ d: 0.5, g: [-0.2, 1.6], f: { ...LOOKS.ruffled, mx: 0.3 } }, { d: 0.45, n: 0.1, g: [-0.2, 1.6], f: { ...LOOKS.blow, mx: -0.6, cp: 0.8 } }, { d: 0.9, f: 'pleased', b: 1 }], fx: u => ({ strand: u > 0.27 && u < 0.75 ? Math.sin((u - 0.27) / 0.48 * Math.PI) : 0 }) },
  puffCheeks: { w: 0.8, keys: (s) => [{ d: 0.8, f: 'puffed', g: [s * 0.3, 0.2] }, { d: 0.35, f: { ...LOOKS.puffed, mx: s * 0.9 } }, { d: 0.35, f: { ...LOOKS.puffed, mx: -s * 0.9 } }, { d: 0.8, f: 'grin' }] },
  brr: { w: 0.7, m: { snowy: 1.6 }, keys: () => [{ d: 1.2, n: -0.25, f: 'brr', br: 3, osc: { on: 'y', hz: 5, amp: 0.05 } }, { d: 0.8, f: 'warm', b: 1 }] },
  sniff: { w: 0.7, keys: (s) => [{ d: 0.28, n: 0.16, f: 'sniff', br: 1 }, { d: 0.22, f: { ns: 0.2 } }, { d: 0.32, n: 0.16, f: 'sniff', br: 1.2 }, { d: 0.7, f: 'soft', b: 1 }] },
  squint: { w: 0.7, keys: (s) => [{ d: 1.4, y: -0.5, n: 0.15, g: [-0.9, 0.5], f: 'squinty' }, { d: 0.6, f: 'warm', b: 1 }] },
  neckRoll: { w: 0.7, m: { calm: 1.3, snowy: 1.4 }, keys: (s) => [{ d: 0.9, t: s * 13, n: -0.15, f: { ...LOOKS.breatheIn }, w: 5 }, { d: 0.5, t: 0, n: -0.55, f: 'breatheIn', w: 5 }, { d: 0.9, t: -s * 13, n: -0.15, f: 'breatheIn', w: 5 }, { d: 0.7, f: 'soft' }] },
  shrug: { w: 0.8, m: { calm: 1.4, snowy: 1.6 }, open: ['calm', 'snowy'], keys: (s) => [{ d: 0.8, t: s * 6, br: 4.5, f: { ...LOOKS.easy, bl: 1.6, br: 1.6, mp: 0.4, ms: -0.1 } }, { d: 0.8, f: 'smirk' }] },
  yawn: { w: 0.35, m: { calm: 1.5 }, keys: (s) => [{ d: 0.4, n: 0.1, f: 'sleepy' }, { d: 1.5, n: 0.45, t: s * 4, f: { eo: 0, bl: 1.2, br: 1.2, bt: 0.5 }, br: 3, w: 4, yawn: 1 }, { d: 0.5, f: 'sleepy' }, { d: 0.6, f: 'soft', b: 1 }] },
  strapTug: { w: 0.6, keys: () => [{ d: 1.2, n: 0.4, t: -4, g: [0.3, 0.2], f: 'tip', mitt: { at: [11, 24], rub: [0, 1.3, 2.6] } }, { d: 0.7, f: 'warm' }] },
  noseRub: { w: 0.6, m: { snowy: 1.5 }, keys: () => [{ d: 1.1, n: -0.15, f: { ...LOOKS.squinty, eo: 0.2 }, mitt: { at: [5, 14], rub: [2, 0, 3] } }, { d: 0.7, f: 'soft', b: 1 }] },
  goggleNudge: { w: 0.7, keys: () => [{ d: 1, n: 0.12, g: [0.4, 1.4], f: 'think', mitt: { at: [20, -20], rub: [0, 1.4, 2] } }, { d: 0.8, f: 'pleased', b: 1 }] },
  coverGiggle: { w: 0.5, m: { laugh: 1.8, snowy: 1.4 }, open: ['laugh'], keys: () => [{ d: 1.5, n: -0.3, f: 'giggle', osc: { on: 'br', hz: 4.2, amp: 0.765 }, mitt: { at: [4, 20] } }, { d: 0.8, f: 'warm', b: 1 }] },
  cheekBrush: { w: 0.4, m: { snowy: 2.6 }, open: ['snowy'], snowOff: 0.35, keys: () => [{ d: 1.3, y: -0.2, t: -4, f: { ...LOOKS.amused, er: 0.6 }, mitt: { at: [15, 9], rub: [2.4, 1, 2.8] } }, { d: 0.8, f: 'warm' }] },
  salute: { w: 0.5, m: { proud: 1.7, grin: 1.4 }, open: ['proud', 'grin'], keys: () => [{ d: 0.75, n: 0.08, f: 'smirk', mitt: { at: [19, -11] } }, { d: 0.3, f: 'grin', mitt: { at: [27, -17] } }, { d: 0.8, f: 'grin' }] },
  wave: { w: 0.5, m: { grin: 1.7, wow: 1.4 }, open: ['grin', 'wow', 'laugh'], keys: () => [{ d: 1.6, t: 5, f: 'grin', mitt: { at: [35, 6], rub: [4, 0, 2.2], open: 1 } }, { d: 0.6, f: 'warm' }] },
  helmetPat: { w: 0.5, m: { snowy: 1.5 }, snowOff: 0.3, keys: () => [{ d: 1.1, n: -0.1, g: [0.2, 1.3], f: 'amused', mitt: { at: [12, -31], rub: [0, 2, 2.6] } }, { d: 0.7, f: 'warm', b: 1 }] },
  noseFlake: { w: 0.5, keys: () => [{ d: 1.5, n: 0.15, y: 0, g: q => [0.15 * (1 - q), 1.2 - 1.6 * q], f: 'wonder' }, { d: 1.3, y: 0, f: { ...LOOKS.wonder, mw: -2.2, bl: 1.2, br: 1.2 }, cross: 1 }, { d: 1.1, f: 'giggle', osc: { on: 'br', hz: 4.2, amp: 0.595 } }], fx: u => ({ noseFlake: Math.min(0.999, u / 0.78) }) },
  tongueFlake: { w: 0.5, keys: () => [{ d: 0.7, n: 0.35, y: 0.05, g: [0.2, 1.3], f: 'bright' }, { d: 2, n: 0.5, y: 0.05, g: [0.05, 0.9], f: { eo: 0.9, bl: 1, br: 1 }, tongue: 1 }, { d: 1.1, f: 'beam', b: 1 }], fx: u => ({ flake: Math.max(0.001, Math.min(1, (u - 0.05) / 0.62)) }) },
  sneeze: { w: 0.35, snowOff: 0.45, keys: () => [{ d: 0.7, n: 0.45, f: { ...LOOKS.sniff, eo: 0.35, mo: 0.35, mw: -1 }, br: 3.5 }, { d: 0.45, n: -0.75, f: { eo: 0, ns: 1, mo: 0.3, mw: -1.5 }, br: -1, w: 16, sp: 2 }, { d: 0.9, f: 'wonder', b: 1 }, { d: 0.7, f: 'giggle' }], fx: u => ({ snowPuff: u > 0.27 && u < 0.6 ? (u - 0.27) / 0.33 : 0 }) },
  bird: { w: 0.45, keys: () => [{ d: 1.6, g: [0.8, 1.2], y: 0.3, n: 0.2, f: 'wonder' }, { d: 1.4, y: 0, n: 0.05, g: [0.2, 1.8], f: 'ooh', w: 3 }, { d: 2.2, y: -0.05, g: [0, 0], f: 'heldIn', w: 3 }, { d: 0.9, g: [0.2, 1.7], f: 'warm', w: 3 }, { d: 1.7, y: -0.5, n: 0.4, g: [-1, 1.1], f: 'bright' }, { d: 0.7, f: 'pleased', b: 1 }], fx: u => ({ bird: { k: Math.min(0.999, u / 0.93), hop: 1 } }) },
  clump: { w: 0.35, keys: () => [{ d: 1.5, g: [0, 0], f: 'soft' }, { d: 0.55, n: -0.5, f: { ...LOOKS.wince, el: 1, er: 1 }, br: 3, w: 15, sp: 2 }, { d: 0.9, n: -0.1, g: [0.1, 1.7], f: 'ooh' }, { d: 1, n: -0.15, f: 'squinty', osc: { on: 'y', hz: 3.2, amp: 0.5 } }, { d: 1, f: 'giggle' }], fx: u => ({ clump: u < 0.33 ? u / 0.33 * 0.42 : 1, snowPuff: u > 0.31 && u < 0.5 ? (u - 0.31) / 0.19 : u > 0.62 && u < 0.8 ? (u - 0.62) / 0.18 : 0 }) },
};
function blown(u, u0, u1) { const k = (u - u0) / (u1 - u0); return k > 0 && k < 1 ? { puff: Math.sin(Math.min(1, k * 1.6) * Math.PI / 2) * (1 - k), puffAge: k, blow: 1 } : {}; }

const KEYS = Object.keys(FACE_REST).filter(k => k !== 'lx' && k !== 'cross');
const fullLook = f => ({ ...FACE_REST, ...(typeof f === 'string' ? LOOKS[f] || {} : f || {}) });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function faceLife({ mood = 'calm', r = Math.random, reduced = false, recent = [], did = null } = {}) {
  const resting = RESTING[mood] || RESTING.calm, names = Object.keys(ACTS);
  const st = {
    act: null, first: true, pace: 1, drop: [], nextAt: 0.35, base: fullLook(resting[Math.floor(r() * resting.length)]), baseAt: 3 + r() * 3,
    recent: recent.filter(k => ACTS[k]), force: null, snow: mood === 'snowy' ? 1 : 0, snowTo: mood === 'snowy' ? 1 : 0,
    h: { y: -0.25, n: 0, t: 0, br: 0, lean: 0 }, v: { y: 0, n: 0, t: 0, br: 0, lean: 0 }, lx: null, ly: 0, cross: 0, osc: 0,
    face: null, restY: -0.25, restT: 0, mitt: null, mk: 0, yawn: 0, tongue: 0, gx: 0, gy: 0, gAt: 1,
  };
  st.face = fullLook(mood === 'calm' ? 'calm' : FACE_OF[mood]);
  const pick = () => {
    let list = st.first ? names.filter(k => (ACTS[k].open || []).includes(mood)) : names;
    if (!list.length) list = names;
    const keep = st.first ? Math.floor(list.length * 0.6) : Math.floor(names.length * 0.65);
    const late = st.first ? st.recent.filter(k => list.includes(k)).slice(-keep) : st.recent.slice(-keep);
    list = list.filter(k => !late.includes(k) && !st.drop.includes(k));
    if (!list.length) list = names;
    const w = k => ACTS[k].w * ((ACTS[k].m || {})[mood] || 1);
    let x = r() * list.reduce((a, k) => a + w(k), 0);
    for (const k of list) { x -= w(k); if (x <= 0) return k; }
    return list[0];
  };
  const begin = (k, t) => {
    const s = r() < 0.5 ? -1 : 1, keys = ACTS[k].keys(s, r).map(q => ({ ...q, d: q.d * (0.88 + r() * 0.26) }));
    st.act = { k, t0: t, keys, i: -1, ends: 0, dur: keys.reduce((a, q) => a + q.d, 0) };
    st.first = false; st.recent = [...st.recent.filter(x => x !== k), k];
    if (did) did(st.recent);
  };
  st.next = (t, dt, m) => {
    let key = null, u = 0, q = 0;
    if (!reduced) {
      if (st.force && !(st.act && st.act.k === st.force)) { begin(st.force, t); st.force = null; }
      if (!st.act && t >= st.nextAt) begin(pick(), t);
      if (st.act) {
        const e = t - st.act.t0;
        if (e >= st.act.dur) { if (ACTS[st.act.k].snowOff) st.snowTo = 0; st.act = null; st.nextAt = t + (0.35 + r() * 1.3) * st.pace; st.gAt = t + 0.4; }
        else {
          let a = 0, i = 0; while (i < st.act.keys.length - 1 && e >= a + st.act.keys[i].d) a += st.act.keys[i++].d;
          key = st.act.keys[i]; q = (e - a) / key.d; u = e / st.act.dur;
          if (i !== st.act.i) { st.act.i = i; if (key.b) m.blinkNow = true; }
        }
      }
    }
    const A = st.act && ACTS[st.act.k];
    if (t >= st.baseAt) { st.base = fullLook(resting[Math.floor(r() * resting.length)]); st.baseAt = t + 3 + r() * 4; if (!reduced) { st.restY = -0.45 + r() * 0.6; st.restT = -3 + r() * 6; } }
    if (t >= st.gAt) { st.gx = (r() - 0.5) * 0.16; st.gy = (r() - 0.5) * 0.14; st.gAt = t + 0.5 + r() * 1.6; }
    const to = { y: key && key.y != null ? key.y : st.restY, n: key && key.n || 0, t: key && key.t != null ? key.t : st.restT, br: key && key.br || 0, lean: key && key.lean || 0 };
    const w = reduced ? 2.5 : key && key.w || 8.5;
    for (let left = dt; left > 1e-6; left -= 1 / 120) { const h = Math.min(left, 1 / 120); for (const k in st.h) { st.v[k] += (w * w * (to[k] - st.h[k]) - 2 * w * st.v[k]) * h; st.h[k] += st.v[k] * h; } }
    const os = key && key.osc, sw = { y: 0, n: 0, t: 0, br: 0 };
    st.osc += ((os ? Math.min(1, (1 - q) * 3.5) : 0) - st.osc) * (1 - Math.exp(-dt / 0.09));
    if (os) st.osL = os;
    if (st.osL && st.osc > 0.004) { st.osT = (st.osT || 0) + dt; sw[st.osL.on] = st.osL.amp * st.osc * Math.sin(st.osT * TAU * st.osL.hz); if (st.osL.on === 'br') sw.n = sw.br * 0.045; } else st.osT = 0;
    const y = st.h.y + sw.y, n = st.h.n + sw.n;
    m.yaw = y + ((m.head || [0, 0])[1] || 0); m.nod = n + (m.nod || 0);
    m.head = [((m.head || [0])[0] || 0) - 8 + st.h.t + sw.t, 0];
    m.shrug = st.h.br + sw.br; m.breath = (m.breath || 0) + (st.h.br + sw.br) * 0.3; m.drop = (m.drop || 0) + st.h.lean * 3;
    const g = key && key.g ? (typeof key.g === 'function' ? key.g(q) : key.g) : [st.gx, st.gy], held = key && key.g ? 1 : 0;
    const gx = g[0] + (held ? st.gx * 0.3 : 0), gy = g[1] + (held ? st.gy * 0.3 : 0);
    const lx = clamp((gx - m.yaw) * 2, -1.6, 1.6), ly = clamp((m.nod - gy) * 1.05, -1.25, 1.25), ke = 1 - Math.exp(-dt / 0.04);
    if (st.lx == null) { st.lx = lx; st.ly = ly; }
    st.lx += (lx - st.lx) * ke; st.ly += (ly - st.ly) * ke; st.cross += ((key && key.cross || 0) - st.cross) * (1 - Math.exp(-dt / 0.12));
    const f = key && key.f ? fullLook(key.f) : st.base, kf = 1 - Math.exp(-dt * (key && key.sp || 1) / (reduced ? 0.4 : 0.085));
    for (const k of KEYS) st.face[k] += (f[k] - st.face[k]) * kf;
    m.face = { ...st.face, lx: st.lx, ly: st.ly, cross: st.cross };
    const kt = 1 - Math.exp(-dt / 0.14);
    st.yawn += ((key && key.yawn || 0) - st.yawn) * kt; st.tongue += ((key && key.tongue || 0) - st.tongue) * kt;
    if (st.yawn > 0.01) m.yawn = st.yawn; if (st.tongue > 0.01) m.tongue = st.tongue;
    const mt = key && key.mitt;
    if (mt) { if (!st.mitt || st.mk <= 0) st.mitt = { at: mt.at.slice(), open: mt.open, rub: null }; st.mitt.open = mt.open; for (const i of [0, 1]) st.mitt.at[i] += (mt.at[i] - st.mitt.at[i]) * (1 - Math.exp(-dt / 0.1)); st.mitt.rub = mt.rub; st.mitt.rt = (st.mitt.rt || 0) + dt; }
    st.mk = clamp(st.mk + dt * (mt ? 1 / 0.42 : -1 / 0.5), 0, 1);
    if (st.mitt && st.mk > 0) {
      const e = st.mk * st.mk * (3 - 2 * st.mk), rb = st.mitt.rub, a = rb ? Math.sin((st.mitt.rt || 0) * TAU * rb[2]) * Math.max(0, st.mk * 4 - 3) : 0;
      m.mitt = { s: 1, k: e, open: st.mitt.open, at: [st.mitt.at[0] + (rb ? rb[0] * a : 0), st.mitt.at[1] + (rb ? rb[1] * a : 0)] };
    } else st.mitt = null;
    if (A && A.fx) Object.assign(m, A.fx(u, t));
    if (A && A.snowOff && u > A.snowOff) st.snowTo = 0;
    st.snow += (st.snowTo - st.snow) * (1 - Math.exp(-dt / 0.22));
    m.snow = st.snow < 0.02 ? 0 : st.snow;
    m.doing = st.act ? st.act.k : '';
    return m;
  };
  st.now = k => { if (ACTS[k]) { st.force = k; if (st.act && st.act.k === k) st.act = null; } };
  return st;
}
