import { clamp } from '../core/util.js';
import { store } from '../core/store.js';
import { drawnSize } from './slalompaper.js';
import { extrasOf } from './slalomlift.js';
import { follow, forget, steer, step } from './slalomski.js';
import { NATURE, SHAPE_SEEDS, blobIn, bumpNat, creekBend, inBand, inRun, mogulFade, ridgeSides } from './slalomnature.js';
import { layPlan, planOf } from './slalomrides.js';
import { addPath, laid, newPath, plantEdges } from './slalomtopo.js';
export * from './slalomnature.js';

export const WIDE = 100;
export const COURSES = 24;
export const TOP = 23;
export const PENALTY = 3;
export const CHANCES = 3;
export const SKIER = 1.6;
export const GRACE = 0.6;
export const FLAG_HIT = { mode: 'flex', cost: { down: 0.12 } };
export function polesAt(gate, x, near = TUNE.pole) {
  if (gate.stand) return [];
  const xs = gate.kind === 'single' ? [gate.pole] : gate.kind === 'closed' ? [gate.x] : [gate, gate.alt, gate.alt2].filter(Boolean).flatMap(a => [a.x - a.w / 2, a.x + a.w / 2]);
  return xs.map((px, i) => ({ x: px, i })).filter(p => Math.abs(p.x - x) < near);
}
export const EDGE = 3;
export const TUNE = {
  follow: 7, maxv: 70, carve: 300, scrub: 0.22, push: 34, brake: 60, down: 1.1,
  pole: 2.2, flap: 4.4, hitCost: 0.04, nudge: 0.08,
  iceCarve: 0.45, iceFast: 1.16, bermFast: 1.06,
};
export const TUNED = { ...TUNE };
export const STEER = { mode: 'move', ratio: 1.4, gain: 1.6 };
export const STEERED = { ...STEER };
export const FALL = { slide: 1, stumble: 0.8 };
export const RISE_JUMP = { back: 0.9 };
export const setRiseJump = o => Object.assign(RISE_JUMP, o);
export const HIT = { tower: 2 };
export const rOf = o => o.kind === 'tower' ? HIT.tower : ((o.kind === 'tree' || o.kind === 'rock' || o.kind === 'birch') && !o.big ? o.r * drawnSize(o.kind, o.x * 3 + o.y) / (o.kind === 'rock' ? 1.075 : 1.05) : o.r);
export { rOf as hitRadius };
export const SLIDE_DECEL = 60;
const START = 70;
const RUNOUT = 45;
export const AIR = 0.6;
const LONG_AIR = 0.85;
const TAKEOFF = 0.95;
export const BONUS = 0.3;
export const BANK = { ride: 6 };
export const MOGULS = { size: 14, turn: 0.35, push: 400, jolt: 18, flow: 0.12, offline: 3, wobble: 0.12, build: 0.5 };
export const setMoguls = o => Object.assign(MOGULS, o);
export const BERM = { bank: 60, sling: 0.5 };
export const BANKS_MORE = { chop: 0.82, chopGrip: 0.75, carry: 1.2, fade: 0.05, clear: 6, spray: true };
export const BANKS_MORE_READ = { chop: 0.82, chopGrip: 0.75, carry: 1.2, fade: 0.05, clear: 6, spray: true };
export const BERM_READ = { bank: 60, sling: 0.5 };
export const setBanksMore = o => Object.assign(BANKS_MORE, o);
export const setBerm = o => Object.assign(BERM, o);
export const BANKS = { gap: 1, swing: 1.15, band: 0.25, lip: 0.8, bend: 0 };
export const setBanks = o => Object.assign(BANKS, o);
export const JUMPS = { knuckle: 0.12, runin: 24, rise: 3 };
export const ANGLED = { most: 25, least: 12, straight: 4, from: 1, off: 0.15, turn: 0.4 };
export const setAngled = o => Object.assign(ANGLED, o);
const zoneUV = (z, x, y) => {
  const dx = x - z.x, dy = y - z.y, t = z.tan || 0, c = 1 / Math.hypot(1, t);
  return { u: (dx - dy * t) * c / z.rx, v: (dy + dx * t) * c / z.ry };
};
export const logHit = (o, S) => { const dx = S.x - o.x, dy = S.y - o.y, c = 1 / Math.hypot(1, o.tan); return Math.abs((dy + dx * o.tan) * c) < 1 + SKIER && Math.abs((dx - dy * o.tan) * c) < o.half + SKIER / 2; };
export const zoneBy = (z, x, y) => { const q = zoneUV(z, x, y); return Math.hypot(q.u, q.v); };
export const inZoneAt = (z, x, y) => { const q = zoneUV(z, x, y); return q.u * q.u + q.v * q.v <= 1; };
export const LANDED = { size: 0.8 };
export const setLanded = o => Object.assign(LANDED, o);
export const landHow = (z, S, inZone) => { const q = zoneUV(z, S.x, S.y); return inZone ? 'in'
  : Math.abs(q.u) > Math.abs(q.v) ? 'wide'
  : q.v < 0 ? 'short' : 'long'; };
export const ICE = { grip: 1, drift: 0.35, lake: 0.15, hold: 0.4, scrape: 0, skid: 0, slide: 9, loss: 0.12, turns: 1.4 };
export const driftOf = S => (S.sig === 'lake' || (S.lakes && S.lakes.some(l => S.y >= l.y0 && S.y <= l.y1)) ? ICE.lake ?? ICE.drift : expertIce(S));
const expertIce = S => { const x = S.mode === 'open' && S.gates && S.gates[S.next] ? expertOf(S, S.gates[S.next].n) : 0; return x ? ICE.drift + (EXPERT.drift - ICE.drift) * x : ICE.drift; };
export const setIce = o => Object.assign(ICE, o);
export const PATCH = { size: 1.5, at: 0.5, swing: 1, from: 1 };
export const ICY = { place: 'gate', size: 1.8, fork: 2.2, from: 0.5 };
export const ICY_READ = { place: 'gate', size: 1.35, fork: 1.6, from: 0.5 };
export const setIcy = o => Object.assign(ICY, o);
export const setPatch = o => Object.assign(PATCH, o);
export const ICE_AIM = { look: 0.16, counter: 1 };
export const setJumps = o => Object.assign(JUMPS, o);
export const FORKS = { narrow: 0.85, top: 1.5 };
export const setForks = o => Object.assign(FORKS, o);
export const CHUTE = { exit: 8, from: 0.3, soft: 0.4, bow: 6 };
export const setChute = o => Object.assign(CHUTE, o);
export const CORNICE = { size: 1.3 };
export const setCornice = o => Object.assign(CORNICE, o);
export const CRESTS = { light: 0.6, hop: 0.45, place: 0.4, from: 0.6 };
export const setCrests = o => Object.assign(CRESTS, o);
export const RIDGES = { half: 4.5, taper: 0.3, bow: 0, edge: 1.2 };
export const setRidges = o => Object.assign(RIDGES, o);
export function ridgeAt(r, y) {
  const u = Math.min(1, Math.max(0, (y - r.y0) / ((r.y1 - r.y0) || 1)));
  const half = r.half * (1 - (r.taper || 0) * u), sd = ridgeSides(r, y, half);
  return { x: r.x0 + (r.x1 - r.x0) * u + (r.bow || 0) * Math.sin(Math.PI * u) ** 2, half, left: sd.l, right: sd.r, u };
}
const hash01 = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
export function bankAt(p, x, y) {
  const v = (y - p.y) / p.ry, along = 1 - v * v;
  if (along <= 0) return 0;
  const E = p.rx * Math.sqrt(along), z = -2 + BANKS.bend * E;
  return clamp(((x - p.x) * p.side - z) / (E - z || 1), 0, 1) * Math.min(1, along * 3);
}
export function bumpAt(x, y) {
  return bumpNat(x, y, MOGULS.size, WIDE);
}
export function buildAt(S, x, y) {
  if (!MOGULS.build || !S.patches) return 1;
  const p = S.patches.find(q => q.kind === 'moguls' && inPatch(q, x, y));
  if (!p) return 1;
  return (1 - MOGULS.build * (1 - clamp((y - (p.y - p.ry)) / (2 * p.ry), 0, 1))) * mogulFade(p, x, y);
}
export const heightAt = (S, x, y) => bumpAt(x, y) * buildAt(S, x, y);

export const FEATURES = {
  single: { name: 'single flags', how: 'A gate with only one flag. Pass it on the side the flag points to.' },
  deep: { name: 'deep powder', how: 'Big, round turns float you up on it, faster and faster. Go straight and you sink.' },
  ice: { name: 'ice', how: 'Patches of ice sit right at the gates. They’re fast, and your skis slide wide after every turn, so start each turn early.' },
  tight: { name: 'tight pairs', how: 'Two narrow gates close together. Set up for both at once.' },
  jump: { name: 'jumps', how: 'Hit the ramp to clear the log. You can’t steer in the air.' },
  moguls: { name: 'moguls', how: 'Bumps lift you, so you can only steer in the dips between them. Turn early.' },
  flush: { name: 'hairpins', how: 'Sideways gates: both flags stand one above the other. Cross between them from one side to the other, weaving down the line.' },
  fork: { name: 'forks', how: 'Trees split a gate in two. The narrow side is the short way; the wide side is easier but longer.' },
  crest: { name: 'blind crests', how: 'You can’t see over a crest until you’re on it. The sign on top points to the next gate. Fast over the top, you fly: go the arrow’s way before the top, because a rock waits where a straight line lands.' },
  berm: { name: 'banked turns', how: 'Ride high on the banked snow round the turn and you come out faster. Cut inside it and you skid through chopped snow.' },
  chute: { name: 'tree chutes', how: 'A lane through the trees that closes in as it goes, and from Black on bends. Stay in the middle.' },
  landing: { name: 'landing zones', how: 'Long jumps. Keep your speed up to the ramp and land in the marked zone to take 0.3 seconds off your time. From Black on, some ramps are angled: ski off the lip the way it points, because that’s the way you fly.' },
  cornice: { name: 'cornices', how: 'A lip of snow over a drop, with no ramp. Wherever you cross it, you fly, so line up before the edge.' },
  ridge: { name: 'ridges', how: 'A raised lane with drops on both sides, narrowing as it goes. Crumbling snow warns you near the edge. Leave the lane and you fall.' },
  delay: { name: 'gates far across', how: 'Some gates sit far across the hill. Start the turn early and make one big round arc.' },
  wall: { name: 'the wall', how: 'A steep drop: you speed up fast and its gates sit far across. Start each turn early and make it round.' },
  pond: { name: 'meltwater ponds', how: 'Spring meltwater pools across the hill. Your skis can’t turn on the water, so be on your line to the gate before you reach it. Some ponds you cross straight, some at an angle. Come in slow and you sink and wade out.' },
  slush: { name: 'slush', how: 'Soft wet spring snow. It slows you, and a sharp, jerky turn makes it grab your skis: you lurch and lose speed, or fall. Turn early, smooth and round.' },
  flat: { name: 'flats', how: 'A nearly level stretch: you slow down until you stop. Skate across it: flick your thumb a little one way, then the other, again and again. Each flick pushes you on.' },
  camber: { name: 'sidehills', how: 'The slope tilts away from the turn, so your skis slide out toward the outside. Come in high, start the turn early, and steer against the slide.' },
  gust: { name: 'squalls', how: 'Gusts of wind blow across the hill. Blowing snow streams sideways just before each one. Steer into the wind, or it pushes you off your line.' },
  bridge: { name: 'snow bridges', how: 'A creek crosses the hill. Cross it on a snow bridge: the narrow one is on the line, a wider one is off to the side. Miss and you drop into the creek.' },
};
export const SIGS = {
  open: { name: 'Wide Open', how: 'Wide, easy turns down an old meadow, where wild horses live. Tap to leap its stone walls.' },
  birch: { name: 'Birch Glade', how: 'Birches bent double under the snow. Pass close to the flags, through their gold leaves, and they spring up and flick you on. Tap to jump up on the fallen one, and ride it to its tip.' },
  rhythm: { name: 'Metronome', how: 'Swing from wall to wall of a halfpipe, and fly off the top among old apple trees. Your thumb steers in the air too: follow the row of apples. The ones you touch roll on with you, and the more you have, the higher you fly.' },
  lift: { name: 'Lift Line', how: 'Under the ski lift at sunset, then up a ramp onto the roof of the halfway hut, along it and off its end, over everyone on the deck. Then catch up with the snowcat: the snow behind it is new, and fast.' },
  giant: { name: 'Giant Slalom', how: 'Race day: three racers, each faster than the last. Miss more gates than they do and you lose. Big turns right across the hill, and great walls of snow to ride. The higher you hold, the faster you go, all the way up to the hay.' },
  narrowing: { name: 'The Funnel', how: 'A boulder rolls down the canyon after you. Go by close to a pillar and the boulder smashes it, and the burst of snow carries you on. Be out through the gap before it.' },
  larches: { name: 'Golden Larches', how: 'Ski close past the golden trees and their needles fly with you. Off the narrow ramp they become an eagle. Tap to leap onto its back, then swing it round each giant tree: it flies faster every time.' },
  deep: { name: 'Powder Bowl', how: 'Big, even turns grow the plume of snow behind you. It carries you faster, shakes buried larches gold, and flies you off the lip.' },
  lake: { name: 'Glass Lake', how: 'A silk kite pulls you over the ice. Sweep your thumb wide, and it drags you after it. Slide down and it flies low and fast, up and it floats. Tap at the top of a ramp, and it lifts you over what lies beyond.' },
  tight: { name: 'Beaver Ponds', how: 'Race straight over a frozen pond, and the wave you push along under the ice breaks its dam. One round turn keeps the water in your tracks. Where a dam leaks, cross the ice in one long turn from bank to bank: the piece you cut slides down and shuts it. Then tap to leap off the last dam and ride the wave home. The more water you save, the bigger it is.' },
  yard: { name: 'The Log Yard', how: 'Ski in the icy ruts: they hold your skis and carry you faster. Knock the red wedge out from under the flags and a log comes loose. In the flume, steer for the blue ice on the outside of each bend. Every log slides under the ramp at the end and lifts it. Tap at its red edge to leap over the mill: the more logs, the farther you fly.' },
  dawn: { name: 'First Light', how: 'Elk are feeding in the last of the dark. Run in among them and turn when they turn, until the sun comes up and they turn with you. Tap to leap the creek together. Bring all twelve of them home.' },
  field: { name: 'The Pillows', how: 'Deep snow lies in great round pillows on a field of boulders. Come down on one, tap as it springs, and it throws you to the next. The last one bursts.' },
  giants: { name: 'The Giants', how: 'Trees as wide as houses. Swing round them and ski through them. Tap to jump up on a fallen one, ride its back and leap off its roots. Then dodge the snow they let go.' },
  fork3: { name: 'The Forks', how: 'Pull a sled down blue ice. Throw your thumb across to slide round a bend. The sled swings out behind you: take it over meteorites, and you go faster.' },
  rollers: { name: 'The Steam Basins', how: 'Weave between the hot pools. Ski on the pale blue ice at their edge, and each one goes off behind you and throws you on. Ride over the swellings, and low round the bowls where the snow falls in. The more pools you set off in a row, the higher the geyser at the end throws you: stay over the deep blue. And give the bulls room.' },
  floe: { name: 'Drift Ice', how: 'First a long wave runs in under the ice: stay on its sunny front, for a hard turn lets it go by. Then plates that tip to the side you’re on: out to the flags and back, before the sea comes up over the low edge. Last, cracks, most of them at a slant: turn to cross each one head-on. A little off and you stumble, too far off and you fall.' },
  cornice: { name: 'Snow on the Sahara', how: 'Snow has fallen on the dunes of the Sahara. Turn hard on a fat drift and it slides away, and leaves a clean, quick way down. Thin rippled snow won’t bear that: go softly there, or it slides off from under you. Camels cross it too: slip between them.' },
  narrows: { name: 'The Avalanche', how: 'Your second hard turn breaks the slope, and all of it comes down after you. Ski clean and you stay ahead of it. Then the hill breaks up around you: pick your side of each great block early. If it swallows you, tap fast to come up on top.' },
  kickers: { name: 'Big Air', how: 'A steam train runs under the hill, and its smoke holes throw you into the air. Tap to drop onto its roof. Ride the coaches, tap to leap each gap, and fly off over the engine.' },
  moonless: { name: 'Moonless', how: 'A night with no moon. Turn early and your tracks light up, and the light runs on ahead of you. Turn late and it goes out until your next good turn, and a boulder may be waiting where you end up.' },
  ridge: { name: 'The Ridge', how: 'The narrow top of a mountain at sunrise. One side is night, and fast ice. The other is morning, and snow that holds you. Fly off the lip over a river of cloud, then keep to the very top: the longer you hold it, the faster you go.' },
  glacier: { name: 'The Glacier', how: 'Four deep cracks in the ice, and their bridges are giving way. Ski over, or go round between the ice towers. Every tower you pass close rings and stays lit, and so does every ramp. Light ten and evening comes.' },
  melt: { name: 'Carried Away', how: 'First the flags move: they stand on rafts of ice that slide across blue lakes, so aim for where they’ll be. Then you move: rivers of broken ice carry you, against your turn or with it. Near the end, both.' },
  delay: { name: 'Long Way Round', how: 'You set off alone, with no moon and few gates. Ski close by a lamp and your torch lights it, and a wolf made of stars comes to run with you. Twice a wall of rock parts the hill, with deep snow down one side. Tap to leap from the last rise.' },
  bridge: { name: 'Creek Crossing', how: 'Two of you on one thumb: your friend does the opposite of you. Orange flags are yours, blue ones are your friend’s, so go as far the other way. The river comes up out of the crack down its middle: get out to the bank before it, then cross behind it. Dark water takes your feet; once it’s pale it carries you on.' },
  burn: { name: 'The Burn', how: 'A fire went through here, and the trees stand dead. Brush one and they knock each other down, all the way to the cliff. Ski around them. When one lies right across your way and catches the light, tap to jump it.' },
  wall: { name: 'The Wall', how: 'The way down is a cliff, and its snow is folded like a curtain. Turn on the crests, where your skis are light: between them the snow is deep. Then a crack in the rock: swing wide where it opens, and be straight before it closes. Last, one great leap: tap at the lip, and fly out into the sun.' },
  flowers: { name: 'First Flowers', how: 'The last snow of the winter, down a hill of flowers. Tap at the edge of each patch to leap to the next. The last one slides off with you on it: ride it home before it melts, and gather the snow left in the shade.' },
  slush: { name: 'Mashed Potatoes', how: FEATURES.slush.how },
  sea: { name: 'Down to the Sea', how: 'Ski down through the thaw, tapping to leap each stream as it opens, then skim across the sea from floe to floe. Turn on snow, hold still on water. Leap well and a whale comes sooner. Stay dry, and it takes you in to the harbor.' },
  gust: { name: 'Squall', how: 'Gusts sweep across an open ridge. Watch the blowing snow, and aim into the wind.' },
};
export const GHOST_V = { 1: 4, 2: 4, 3: 4, 4: 5, 5: 5, 6: 5, 7: 5, 8: 6, 9: 5, 10: 3, 11: 4, 12: 8, 13: 5, 14: 3, 15: 5, 16: 5, 17: 6, 18: 11, 19: 8, 20: 5, 21: 6, 22: 6, 23: 7, 24: 13, 25: 3, 26: 4, 27: 4, 28: 4, 29: 4, 30: 2, 31: 7, 32: 2 };
export const RUNS = ['Green', 'Blue', 'Black', 'Double black'];
export const runOf = course => (course <= 24 ? Math.floor((course - 1) / 6) : RUNS.length + Math.max(0, AREAS.findIndex(a => a.courses.includes(course))));
const BLACK = { fast: 4, wide: 0.88, p: 0.65, gold: 0.8 }, DOUBLE = { fast: 7, wide: 0.8, p: 0.75, gold: 0.6 };
const SPECS = {
  1: { t: 0, gates: 16, feat: [], sig: 'open', wide: 1.25 },
  2: { t: 0.2, gates: 18, feat: [], sig: 'birch' },
  3: { t: 0.4, gates: 20, feat: [], sig: 'rhythm' },
  4: { t: 0.6, gates: 22, feat: [], sig: 'lift', swingx: 1.45 },
  5: { t: 0.8, gates: 14, feat: [], sig: 'giant', dyx: 1.6, wide: 1.15, fast: 6 },
  6: { t: 1, gates: 26, feat: [], sig: 'narrowing' },
  7: { t: 0.35, gates: 28, feat: ['single'], sig: 'larches' },
  8: { t: 0.45, gates: 23, feat: ['deep'], sig: 'deep' },
  9: { t: 0.5, gates: 22, feat: [], sig: 'lake' },
  10: { t: 0.65, gates: 22, feat: ['tight'], sig: 'tight' },
  11: { t: 0.55, gates: 19, feat: ['jump'], sig: 'yard' },
  12: { t: 0.9, gates: 16, feat: ['deep'], sig: 'dawn' },
  13: { ...BLACK, t: 1, gates: 22, feat: [], sig: 'field' },
  14: { ...BLACK, t: 1.04, gates: 19, feat: ['single'], sig: 'giants' },
  15: { ...BLACK, t: 1.08, gates: 22, feat: ['fork'], sig: 'fork3' },
  16: { ...BLACK, t: 1.12, gates: 22, feat: ['crest'], sig: 'rollers' },
  17: { ...BLACK, t: 1.16, gates: 24, feat: ['single'], sig: 'floe', p: 1 },
  18: { ...BLACK, t: 1.2, gates: 44, feat: ['cornice', 'moguls', 'flush', 'fork', 'crest', 'berm'], sig: 'cornice', mix: true },
  19: { ...DOUBLE, t: 1.15, gates: 24, feat: ['chute'], sig: 'narrows' },
  20: { ...DOUBLE, t: 1.19, gates: 24, feat: ['landing'], sig: 'kickers' },
  21: { ...DOUBLE, t: 1.23, gates: 24, feat: ['single', 'tight', 'crest', 'berm'], sig: 'moonless', mix: true },
  22: { ...DOUBLE, t: 1.27, gates: 24, feat: ['ridge'], sig: 'ridge' },
  23: { ...DOUBLE, t: 1.31, gates: 26, feat: ['ice'], sig: 'glacier' },
  24: { ...DOUBLE, t: 1.3, gates: 41, feat: ['single'], sig: 'melt' },
};
SPECS[25] = { t: 0.7, gates: 21, feat: ['delay'], sig: 'delay' };
SPECS[26] = { t: 0.75, gates: 20, feat: ['bridge'], sig: 'bridge', p: 0.6 };
SPECS[27] = { t: 0.8, gates: 22, feat: ['camber'], sig: 'burn', p: 0.6 };
SPECS[28] = { t: 0.85, gates: 24, feat: ['wall'], sig: 'wall', p: 0.6 };
SPECS[29] = { t: 0.8, gates: 22, feat: ['flat'], sig: 'flowers', p: 0.6 };
SPECS[30] = { t: 0.85, gates: 22, feat: ['slush'], sig: 'slush', p: 0.6 };
SPECS[31] = { t: 0.35, gates: 7, feat: ['single'], sig: 'sea' };
SPECS[32] = { t: 0.85, gates: 22, feat: ['gust'], sig: 'gust', p: 0.6 };
const AREA_COURSES = [[25, 26, 27, 28, 32], [29, 30, 31]];
export const AREAS = [{ name: 'Backcountry', courses: AREA_COURSES[0] }, { name: 'Spring', courses: AREA_COURSES[1] }];
const OWN_ONLY = ['gust'];
const thingsNow = () => Object.keys(FEATURES).filter(f => !OWN_ONLY.includes(f));
export const lastCourse = () => Math.max(COURSES, ...AREAS.flatMap(a => a.courses));
export const allRuns = () => [...RUNS, ...AREAS.map(a => a.name)];
const RUN_ORDER = { 2: [16, 14, 15, 17, 13, 18] };
export const coursesOf = r => (r < RUNS.length ? RUN_ORDER[r] || Array.from({ length: 6 }, (_, i) => r * 6 + i + 1) : (AREAS[r - RUNS.length] || { courses: [] }).courses);
export const courseLine = () => allRuns().flatMap((_, r) => coursesOf(r));
export const POWDERS = { gates: 3, under: 2, beat: 1.5, across: 24, wide: 20, land: 0.75, out: 1.5, rest: 5 };
export const setPowders = o => Object.assign(POWDERS, o);
export const DELAY = { across: 1.8, gap: 1.15 };
export const BRIDGE = { count: 2, narrow: 2, wide: 4.5, off: 16, soft: 0.4 };
export const setBridge = o => Object.assign(BRIDGE, o);
export const CAMBER = { slip: 50, grip: 0.6, size: 1, width: 0.75 };
export const setCamber = o => Object.assign(CAMBER, o);
export const WALL = { steep: 1.6, scrub: 0.5, swing: 1.4, width: 0.9, gap: 1, wind: 1 };
export const setWall = o => Object.assign(WALL, o);
export const onWall = (S, y = S.y, x = S.x) => !!inRun(S.walls || [], 'wall', x, y);
export const FLATS = { slow: 0, bleed: 6, drag: 0.15, scrub: 0.6, line: 0.35, kick: 7, cap: 0.85, flick: 3.5 };
export const setFlats = o => Object.assign(FLATS, o);
export const onFlat = (S, y = S.y, x = S.x) => !!inRun(S.flats || [], 'flat', x, y);
export const SLUSH = { drag: 0.85, push: 0.35, grab: 40, fall: 1.2, again: 1.2, loss: 0.35, swing: 1.1 };
export const setSlush = o => Object.assign(SLUSH, o);
export const SLUSH_CALM = 0.8;
export const SLUSH_FLOW = 1;
export const SLUSH_AIM = { look: 0.35, lean: 0.3, tau: 0.15 };
export const onSlush = (S, y = S.y, x = S.x) => !!inRun(S.slush || [], 'slush', x, y);
export const POND = { len: 0.55, drag: 30, edge: 0.4, sink: 28, wade: 1.2, line: 0.25, help: 2 };
export const SKIM = { mix: 0.5, angle: 0.6, from: 0.6, grip: 0 };
export const SKIM_READ = { mix: 0.5, angle: 0.6, from: 0.6, grip: 0 };
export const setSkim = o => Object.assign(SKIM, o);
export const GUST = { push: 45, len: 0.6, at: 0.75 };
export const setGust = o => Object.assign(GUST, o);
export function gustAt(S, y = S.y) {
  for (const b of S.gusts || []) {
    if (y < b.y0 || y >= b.y1) continue;
    const u = (y - b.y0) / (b.y1 - b.y0);
    return b.dir * GUST.push * (b.k || 1) * Math.sin(Math.PI * Math.pow(u, Math.log(0.5) / Math.log(b.pk || 0.5)));
  }
  return 0;
}
export const SETTER = { gap: 7, across: 1.3, stack: 32, h: 20, o: 7, look: 0.16, lean: 0.6, pondswing: 1.2, sink: null, after: 1.3, pondgap: 0.85, dpos: 0.5, dshare: 0.015, dunder: 0.3, dfloor: 0.15, setedge: 4.5 };
export const setSetter = o => Object.assign(SETTER, o);
export const setPond = o => Object.assign(POND, o);
export const TIGHT = { edge: 2.2, lean: 0.6 };
export const POND_AIM = { on: true };
export const POND_REF = 65;
export const pondAt = (S, y = S.y, x = S.x) => (S.ponds || []).find(w => y >= w.y0 && y < w.y1 && inBand(w, 'pond', x, y)) || null;
export const onPond = (S, y = S.y, x = S.x) => !!pondAt(S, y, x);
export const creekY = (c, x) => c.y + c.amp * (Math.sin(x * 0.07 + c.ph) - Math.sin(c.x * 0.07 + c.ph)) + creekBend(c, x);
export const bridgeAt = (c, x) => c.bridges.find(b => Math.abs(x - b.x) <= b.half) || null;
export const CTUNE = {};
const CLIMB = { 13: 17, 14: 14, 15: 16, 16: 13, 17: 15, 18: 18, 19: 23, 20: 19, 21: 20, 22: 21, 23: 22, 24: 24 };
export const LENGTH = { 1: 14, 2: 14, 3: 21, 4: 19, 5: 23, 6: 18, 7: 31, 8: 23, 9: 14, 10: 22, 11: 19, 12: 16, 13: 46, 14: 30, 15: 22, 16: 26, 17: 23, 18: 44, 19: 41, 20: 52, 21: 39, 22: 56, 23: 42, 24: 41, 25: 21, 26: 38, 27: 20, 28: 24, 29: 21, 30: 22, 31: 9, 32: 22 };
export const sourceOf = course => CLIMB[course] || course;
export function specOf(course) {
  const src = sourceOf(course);
  let sp = src === course ? SPECS[course] : { ...SPECS[src], t: SPECS[course].t };
  if (LENGTH[course]) sp = { ...sp, gates: LENGTH[course] };
  if (CTUNE[course]) sp = { ...sp, ...CTUNE[course] };
  return sp;
}
export const layoutTag = course => (course > 12 ? 'o' : '') + 'l' + ((SPECS[course].feat || []).length ? 's' : '') + 'q';
export const gatesIn = course => specOf(course).gates;
export const featuresOf = course => specOf(course).feat;
export const lightOf = course => specOf(course).light || null;
export const sigOf = course => specOf(course).sig;
const OPEN_ORDER = ['single', 'tight', 'flush', 'moguls', 'deep', 'berm', 'fork', 'crest', 'ice', 'chute', 'jump', 'landing', 'cornice', 'ridge'];
export const openFeatures = n => {
  const all = OPEN_ORDER.slice(0, 3).concat(['delay'], OPEN_ORDER.slice(3, 6), ['bridge'], OPEN_ORDER.slice(6, 9), ['camber'], OPEN_ORDER.slice(9, 11), ['wall'], OPEN_ORDER.slice(11), ['flat', 'slush', 'pond']);
  all.splice(15, 0, 'gust');
  return all.slice(0, Math.max(0, Math.floor((n - 10) / STRETCH.pace)));
};
export const STRETCH = { from: 40, every: 28, pace: 10, lake: 58 };
export const setStretch = o => Object.assign(STRETCH, o);
export const STRETCHES = {
  open: { t: 0, len: 6, name: 'Wide open' },
  birch: { t: 0, len: 7, name: 'A birch glade' },
  rhythm: { t: 0, len: 8, name: 'An even rhythm' },
  lift: { t: 0, len: 8, name: 'Under the lift' },
  giant: { t: 0.3, len: 5, name: 'Giant slalom', dials: { dyx: 1.6, wide: 1.15 } },
  lake: { t: 0.45, len: 11, name: 'A frozen lake', dials: { wide: 1.25, swingx: 0.8 } },
  narrowing: { t: 0.5, len: 8, name: 'Gates that narrow' },
  field: { t: 0.8, len: 11, name: 'A mogul field' },
  alley: { t: 1, len: 9, feat: ['flush'], p: 0.9, name: 'Hairpin alley' },
  fork3: { t: 1, len: 7, feat: ['fork'], p: 0.8, name: 'Three-way forks' },
  rollers: { t: 1, len: 7, feat: ['crest'], p: 0.8, name: 'Rollers' },
  gully: { t: 1.05, len: 7, feat: ['berm'], p: 1, name: 'A gully of banks' },
  kickers: { t: 1.1, len: 7, feat: ['landing'], p: 0.8, name: 'Kickers' },
  narrows: { t: 1.15, len: 6, feat: ['chute'], p: 0.8, name: 'The narrows' },
  superg: { t: 1.2, len: 7, feat: ['ice', 'crest', 'landing', 'berm'], p: 0.85, name: 'Super-G', dials: { dyx: 1.7, wide: 0.75 } },
};
export const sigHere = S => (S.mode === 'open' && S.gen && S.gen.st ? S.gen.st.sig : S.sig);
function stretchOn(S, G) {
  if (G.st && G.st.n >= G.st.len) { G.st = null; G.stAt = G.n + STRETCH.every; }
  if (G.st || G.flush > 0 || G.tight || G.den > 0 || G.powder > 0) return;
  if (G.stAt == null) G.stAt = Math.max(STRETCH.from, (S.from || 0) + 12);
  if (G.n < G.stAt) return;
  const t = grade(S, G.n).t;
  const ok = Object.keys(STRETCHES).filter(k => STRETCHES[k].t <= t + 1e-9);
  G.stDone = (G.stDone || []).filter(k => ok.includes(k));
  let left = ok.filter(k => !G.stDone.includes(k));
  if (!left.length) { G.stDone = []; left = ok; }
  let sig = left[Math.floor(rnd(S) * left.length)];
  if (STRETCH.force && STRETCHES[STRETCH.force]) sig = STRETCH.force;
  G.stDone.push(sig);
  G.stId = (G.stId || 0) + 1;
  G.st = { sig, n: 0, id: G.stId, ...STRETCHES[sig] };
}

export const timed = S => S.mode !== 'open';
export const FREE = { cap: 55, paces: [[55, 'Blue'], [90, 'Black'], [160, 'Double black'], [700, 'Expert'], [1500, 'Extreme']] };
export const freeOn = () => store.get('opt:slalom:free', false) === true;
export const freeKey = () => 'opt:slalom:freeTo';
export const freePace = () => { const d = FREE_CLIMB.pick, v = store.get(freeKey(), d) | 0; return FREE.paces.some(([n]) => n === v) ? v : d; };
export const capOf = S => S.cap || FREE.cap;
export const FREE_CLIMB = { pick: 160, rate: 1 };
export const setFreeClimb = o => Object.assign(FREE_CLIMB, o);
export const FREE_RIDE = { decor: 'sparse', kinds: ['berries', 'grass', 'frost', 'rosehips', 'ripples', 'tracks'], clear: 9,
  fox: 'visits', company: 'some', animals: ['hare', 'caribou', 'owl'], moon: 0.42, clock: true, ticks: ['animals', 'fox'] };
export const setFreeRide = o => Object.assign(FREE_RIDE, o);
export function clockGate(date = new Date()) {
  const D = OPEN_DAY, at = [[7, 0], [8.5, D.glow], [16, D.glow + D.day], [18, D.glow + D.day + D.dusk], [29.5, D.glow + D.day + D.dusk + D.night], [31, D.glow + D.day + D.dusk + D.night + D.predawn]];
  let h = date.getHours() + date.getMinutes() / 60; if (h < 7) h += 24;
  for (let i = 1; i < at.length; i++) if (h <= at[i][0]) { const [h0, n0] = at[i - 1], [h1, n1] = at[i]; return Math.round(n0 + (n1 - n0) * (h - h0) / (h1 - h0)); }
  return 0;
}
const freeN = (S, n) => Math.min(n * FREE_CLIMB.rate, capOf(S));
export const OPEN_START = { at: [[0, 'Top'], [30, 'Blue'], [90, 'Black'], [160, 'Double black']] };
export const openStarts = best => OPEN_START.at.filter(([n]) => n === 0 || (best || 0) >= n);
export const openScore = S => (S.from || 0) + S.made + (S.stash || 0);
const hardness = S => (S.t != null ? S.t : (S.course - 1) / 5);

export const OPEN_CLIMB = { top: 1.5, to: 350, wide: 0.74, fast: 9, share: 0.85, rest: false, trees: 1.3 };
export const EXPERT = { from: 350, to: 1500, fast: 12, wide: 0.9, gusts: 2, push: 1.15, drift: 0.42, exit: 7, kick: 1, least: 15, most: 30, straight: 3, off: 0.2, turn: 0.55 };
export const setExpert = o => Object.assign(EXPERT, o);
export const expertOf = (S, n) => (S.mode === 'open' ? clamp(((S.free ? freeN(S, n) : n) - EXPERT.from) / Math.max(1, EXPERT.to - EXPERT.from), 0, 1) : 0);
const mixX = (a, b, x) => a + (b - a) * x;
export const OPEN_DAY = { glow: 25, day: 85, dusk: 45, night: 60, predawn: 35 };
export const setOpenDay = o => Object.assign(OPEN_DAY, o);
export const dayN = S => (S.from || 0) + (S.dayAt || 0) + S.made + S.missed;
export const lightOf2 = S => { const l = lightOpen(dayN(S)); return { dawn: l.dawn, dark: l.dark }; };
export const lightOpen = n => {
  const D = OPEN_DAY, len = D.glow + D.day + D.dusk + D.night + D.predawn;
  let p = ((n % len) + len) % len;
  if (p < D.glow) return { dawn: 1 - p / D.glow, dark: 0 };
  p -= D.glow; if (p < D.day) return { dawn: 0, dark: 0 };
  p -= D.day; if (p < D.dusk) return { dawn: 0, dark: p / D.dusk };
  p -= D.dusk; if (p < D.night) return { dawn: 0, dark: 1 };
  p -= D.night; return { dawn: Math.max(0, 2 * p / D.predawn - 1), dark: 1 - p / D.predawn };
};
export const setOpenClimb = o => Object.assign(OPEN_CLIMB, o);
export const climbOf = (S, n) => (S.mode === 'open' ? clamp(((S.free ? freeN(S, n) : n) - 90) / (OPEN_CLIMB.to - 90), 0, 1) : 0);

export function grade(S, n) {
  const raw = n;
  if (S.free) n = freeN(S, n);
  const u = climbOf(S, raw);
  const t = timed(S) ? hardness(S) : Math.min(1, n / 90) + u * (OPEN_CLIMB.top - 1);
  const extra = S.mode !== 'open' ? 0 : u * OPEN_CLIMB.fast;
  const x = expertOf(S, raw), more = x * EXPERT.fast;
  const wide = (S.mode === 'open' ? 1 - u * (1 - OPEN_CLIMB.wide) : 1) * (1 - x * (1 - EXPERT.wide));
  const narrow = (S.sig === 'narrowing' || S.sig === 'narrows') && S.count ? 1.15 - 0.4 * Math.min(1, n / (S.count - 1)) : 1;
  const flat = S.lakes && S.lakes.some(l => raw >= l.n0 && raw <= l.n1) ? STRETCH.lake : Infinity;
  return { t, x, speed: Math.min(flat, 40 + 28 * t + extra + more + (S.fast || 0)), width: (22 - 6 * Math.min(1, t) - 3 * Math.max(0, t - 1)) * (S.wide || 1) * wide * narrow,
    swing: (11 + 11 * Math.min(1, t) + 6 * Math.max(0, t - 1)) * (S.swingx || 1), dy: (56 + 8 * t + extra * 0.8) * (S.dyx || 1) };
}

export const gradeOf = (S, n) => grade(S, n);
function rnd(S) {
  const a = (S.rs = (S.rs + 0x6D2B79F5) | 0);
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const u = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(px - ax - u * dx, py - ay - u * dy);
}
export const r1 = v => Math.round(v * 10) / 10;
export const inPatch = (p, x, y) => blobIn(p, x, y) && !(p.cut && x > p.cut[0] && x < p.cut[1]);

function chuteOf(S, G, g, gate) {
  const d0 = gate.w / 2 + 6, hard = g.t >= 1;
  const exit = mixX(CHUTE.exit, EXPERT.exit, CHUTE.exit ? expertOf(S, G.n) : 0);
  const d1 = exit ? d0 + (exit / 2 + 3.2 - d0) * (hard ? 1 : CHUTE.soft) : d0;
  let bow = hard && CHUTE.bow ? CHUTE.bow * (hash01(G.y * 0.71 + 3.3) < 0.5 ? -1 : 1) : 0;
  const mid = (G.x + gate.x) / 2;
  if (mid + bow < d0 + 4 || mid + bow > WIDE - d0 - 4) bow = -bow;
  if (mid + bow < d0 + 4 || mid + bow > WIDE - d0 - 4) bow = 0;
  return { y0: r1(G.y), y1: r1(gate.y), x0: r1(G.x), x1: r1(gate.x), bow, d0: r1(d0), d1: r1(d1) };
}
export const bendOf = (c, y) => { const v = clamp((y - c.y0) / ((c.y1 - c.y0) * 0.75), 0, 1); return c.bow * (1 - Math.cos(2 * Math.PI * v)) / 2; };
export const chuteX = (c, y) => { const u = clamp((y - c.y0) / (c.y1 - c.y0), 0, 1); return c.x0 + (c.x1 - c.x0) * u + bendOf(c, y); };
export const chuteHalf = (c, y) => { const u = clamp((y - c.y0) / (c.y1 - c.y0), 0, 1), k = clamp((u - CHUTE.from) / (0.85 - CHUTE.from), 0, 1); return c.d0 + (c.d1 - c.d0) * k * k * (3 - 2 * k); };

function rampTan(S, G, g, a, c, rx, gate) {
  if (!ANGLED.most || g.t < ANGLED.from) return 0;
  const h = hash01(a.y * 1.7 + a.x * 0.31), h2 = hash01(a.y * 0.53 + 9.1);
  const sig = sigHere(S), xe = expertOf(S, G.n);
  const A = xe ? { least: mixX(ANGLED.least, EXPERT.least, xe), most: mixX(ANGLED.most, EXPERT.most, xe), straight: mixX(ANGLED.straight, EXPERT.straight, xe), off: mixX(ANGLED.off, EXPERT.off, xe), turn: mixX(ANGLED.turn, EXPERT.turn, xe) } : ANGLED;
  if (sig === 'kickers' ? G.kick % 3 === 1 : h < 1 / A.straight) return 0;
  const come = G.py != null && G.y > G.py ? (G.x - G.px) / (G.y - G.py) : 0;
  const dG = c.y - G.y, shift = G.x - c.x;
  const room = sd => Math.min((sd > 0 ? WIDE - 8 - rx - G.x : G.x - 8 - rx) / dG, Math.max(0, (sd > 0 ? WIDE - gate.w / 2 - 6 - gate.x - shift : gate.x + shift - gate.w / 2 - 6)) / dG);
  const lo = Math.tan(A.least * Math.PI / 180), hi = Math.tan(A.most * Math.PI / 180);
  const ok = [];
  for (let k = 0; k <= 8; k++) for (const sd of [-1, 1]) {
    const t = sd * (lo + (hi - lo) * k / 8), d = Math.abs(t - come);
    if (Math.abs(t) <= room(sd) && d >= A.off && d <= A.turn) ok.push(t);
  }
  if (!ok.length) return 0;
  const want = sig === 'kickers' ? ok.filter(t => Math.sign(t) === (G.kick % 3 === 2 ? 1 : -1) * (h2 < 0.5 ? 1 : -1)) : ok;
  const pick = want.length ? want : ok;
  return pick[Math.floor(h2 * 997) % pick.length];
}

export const STATIONS = { up: 48, room: 40, down: 42, gap: 44, by: 26, lane: 22 };
export const setStations = o => Object.assign(STATIONS, o);
export const LIFT_KINDS = ['double', 'triple', 'quad', 'six'];
export const liftLook = (S, id) => {
  const h = k => hash01(S.seed * 0.013 + id * 7.31 + k * 3.7);
  return { kind: STATIONS.kind || LIFT_KINDS[Math.floor(h(1) * LIFT_KINDS.length)], paint: Math.floor(h(2) * 4), hut: Math.floor(h(3) * 3), up: h(4) < 0.5 ? -1 : 1 };
};
const STATION_ZONE = { x: 34, up: 22, down: 20 };
const inStation = (S, x, y) => (S.lifts || []).some(l => Math.abs(x - WIDE / 2) < STATION_ZONE.x && [l.top, l.bottom].some(sy => sy != null && y > sy - STATION_ZONE.up && y < sy + STATION_ZONE.down));
const outBy = (x, side, m) => (side * (x - WIDE / 2) >= m ? x : WIDE / 2 + side * m);
function stationBlocks(S, end, y, up, work, look) {
  const c = WIDE / 2;
  S.obs = S.obs.filter(o => !(['tree', 'rock', 'birch', 'log'].includes(o.kind) && Math.abs(o.x - c) < STATION_ZONE.x && o.y > y - STATION_ZONE.up && o.y < y + STATION_ZONE.down));
  for (const dx of [-12, -6, 0, 6, 12]) S.obs.push({ kind: 'block', x: c + dx, y: r1(y), r: 4.2 });
  if (end === 'top' && up === work) for (const dy of [6, 11]) S.obs.push({ kind: 'block', x: c + up * 13, y: r1(y + dy), r: 4 });
  if (end === 'bottom') for (const [dx, dy] of [[13, 9], [19, 11]]) S.obs.push({ kind: 'block', x: c + up * dx, y: r1(y + dy), r: 4 });
  S.obs.push({ kind: 'block', x: c + work * 21, y: r1(y - 1), r: 3.6 });
  if (look) for (const e of extrasOf(end, look, work)) if (['patrol', 'rack', 'map'].includes(e.what)) S.obs.push({ kind: 'block', x: r1(c + e.x * 1.3), y: r1(y + (e.y - (e.what === 'patrol' ? 2 : 0.5)) * 1.3), r: e.what === 'patrol' ? 5 : 3.2 });
  S.obs.sort((p, q) => p.y - q.y);
}

export function addGate(S) {
  const G = S.gen;
  if (S.mode === 'open') stretchOn(S, G);
  const den = S.mode === 'open' && G.den > 0 && !G.st && !(G.flush > 0) && !G.tight;
  if (den) G.den--;
  const st = S.mode === 'open' && !den ? G.st : null, sig = st ? st.sig : S.sig, sn = st ? st.n : G.n;
  let g = grade(S, G.n), feat = den ? [] : S.mode === 'open' ? openFeatures(G.n) : S.feat || [];
  if (st) {
    const d = st.dials || {};
    const narrow = sig === 'narrowing' ? 1.15 - 0.4 * Math.min(1, sn / Math.max(1, st.len - 1)) : 1;
    g = { ...g, width: g.width * (d.wide || 1) * narrow, dy: g.dy * (d.dyx || 1), swing: g.swing * (d.swingx || 1) };
    feat = st.feat || [];
    if (!feat.length && !OPEN_CLIMB.rest && climbOf(S, G.n) > 0.25) { feat = openFeatures(G.n); st.p = st.p || OPEN_CLIMB.share * 0.7; }
  }
  if (g.x && feat.length) feat = feat.concat(feat.includes('gust') ? Array(Math.round(g.x * EXPERT.gusts)).fill('gust') : [], feat.includes('landing') ? Array(Math.round(g.x * EXPERT.kick)).fill('landing') : []);
  const plain = G.plain > 0;
  if (plain) { G.plain--; feat = []; g = { ...g, width: g.width * 1.2, swing: g.swing * 0.7 }; }
  const second = !!G.tight;
  const stacked = G.flush > 0;
  G.tight = false;
  G.side = -G.side;
  if (G.keepSide) { G.side = G.keepSide; delete G.keepSide; }
  let x, y, w = g.width;
  if (second) {
    w *= 0.75;
    x = clamp(G.x + G.side * (5 + 4 * rnd(S)), w / 2 + 6, WIDE - w / 2 - 6);
    y = G.y + g.dy * 0.5;
  } else if (stacked) {
    G.flush--;
    w *= 0.8;
    x = clamp(G.x + G.side * (2.5 + 2 * rnd(S)), w / 2 + 6, WIDE - w / 2 - 6);
    y = G.y + 17 + 4 * rnd(S);
    x = G.x; y = G.y + SETTER.stack;
  } else if (sig === 'rhythm') {
    x = WIDE / 2 + G.side * g.swing * 0.9;
    y = G.y + (G.n ? g.dy : START);
  } else if (sig === 'lift') {
    const span = 2 * g.dy;
    const ends = st;
    if (ends && sn === 0) { st.look = liftLook(S, st.id); G.side = st.pass = Math.sign(G.x - WIDE / 2) || -st.look.up; }
    if (ends && sn === st.len - 1) G.side = -st.look.up;
    if (sn % 2 === 0) { x = WIDE / 2 + G.side * g.swing * (0.8 + 0.2 * rnd(S)); y = st ? (st.base == null ? (st.base = G.y + g.dy + (STATIONS.room)) : st.base) + (sn / 2) * span : START + (G.n / 2) * span; }
    else { x = WIDE / 2 + G.side * g.swing * (0.6 + 0.4 * rnd(S)); y = G.y + span * (0.4 + 0.2 * rnd(S)); }
  } else {
    const swing = g.swing * (sig === 'lake' && sn >= 4 && sn <= 9 ? ICE.turns : 1);
    const reach = swing + g.width / 2 + 6;
    G.c = clamp(G.c + (rnd(S) - 0.5) * 12, Math.min(reach, WIDE / 2), Math.max(WIDE - reach, WIDE / 2));
    const straight = g.t > 0.3 && rnd(S) < 0.12 && sig !== 'lift';
    x = G.c + (straight ? 0 : G.side * swing * (0.7 + 0.3 * rnd(S)));
    y = G.y + (G.n ? g.dy * (0.9 + 0.25 * rnd(S)) : START);
  }
  if (G.gapNext && !second && !stacked) { y += G.gapNext; delete G.gapNext; G.calm = 1; }
  const calm = (st && sig === 'lift' && (sn === 0 || sn === st.len - 1)) || G.calm;
  delete G.calm;
  if (MOGULS.offline && !second && !stacked && G.n >= 2 && S.patches
    && S.patches.some(q => q.kind === 'moguls' && inPatch({ ...q, rx: q.rx - 8, ry: q.ry - 8 }, x, y))
    && (G.mog = (G.mog || 0) + 1) % MOGULS.offline === 0) {
    const B = MOGULS.size, k = Math.round((y - B / 2) / B), off = ((k % 2) + 2) % 2 ? B / 2 : 0;
    const cx = WIDE / 2 + off + Math.round((x - WIDE / 2 - off) / B) * B;
    if (cx - w / 2 > 6 && cx + w / 2 < WIDE - 6 && k * B + B / 2 > G.y + 20) { x = cx; y = k * B + B / 2; G.onMound = true; }
  }
  let what = null;
  const climb = climbOf(S, G.n), share = st ? st.p || 0 : (climb ? 0.45 + climb * (OPEN_CLIMB.share - 0.45) : S.p || (S.mix ? 0.6 : 0.45)) * (S.count ? 0.5 + Math.min(1, G.n / (S.count - 1)) : 1);
  if (feat.length && !second && !stacked && !calm && G.n >= 2 && rnd(S) < Math.min(0.95, share)) {
    what = S.mix ? feat[(G.k = (G.k || 0) + 1) % feat.length] : feat[Math.floor(rnd(S) * feat.length)];
    if (S.legs && S.count > 2) { const L = S.legs.length, parts = L + (L >= 3 ? 1 : 0), leg = Math.min(parts - 1, Math.floor((G.n - 2) * parts / (S.count - 2))); if (leg < L) what = S.legs[leg]; }
    if (what === 'tight' && S.count && G.n >= S.count - 1) what = null;
    if (what === 'flush' && S.count && G.n >= S.count - 4) what = null;
  }
  const inPow = G.powder > 0 && !second && !stacked && !calm;
  const outPow = G.wasPow && !inPow && !second && !stacked && !calm;
  if (inPow) { what = null; G.powder--; } else G.powder = 0;
  if (outPow) what = null;
  if (what === 'deep' && ((S.count && G.n > S.count - 2) || G.n - (G.powN ?? -99) < POWDERS.rest)) what = null;
  G.wasPow = inPow || what === 'deep';
  if (G.wasPow) { G.powN = G.n; w = Math.max(w, POWDERS.wide); }
  if (G.pondNext && !second && !stacked) { what = 'pond'; G.pondNext = false; }
  else if (what === 'pond' && !G.pond && !G.alt && !(S.count && G.n >= S.count - 1)) {
    x = clamp(G.c + G.side * g.swing * SETTER.pondswing, w / 2 + 6, WIDE - w / 2 - 6);
    y = G.y + (y - G.y) * SETTER.pondgap;
    what = null; G.pondNext = true; G.setup = true;
  }
  if (what === 'delay' && !G.alt) {
    x = clamp(G.c + G.side * g.swing * DELAY.across, w / 2 + 6, WIDE - w / 2 - 6);
    y = G.y + (y - G.y) * DELAY.gap;
  } else if (what === 'delay') what = null;
  if (G.berm && !second && !stacked && !G.alt && (BANKS.gap !== 1 || BANKS.swing !== 1)) {
    x = clamp(G.x + (x - G.x) * BANKS.swing, w / 2 + 6, WIDE - w / 2 - 6);
    y = G.y + (y - G.y) * BANKS.gap;
  }
  G.berm = false;
  if (G.wasPow) { x = WIDE / 2 + G.side * Math.max(g.swing, POWDERS.across); y = G.y + g.speed * POWDERS.beat; }
  else if (outPow) y = Math.max(y, G.y + g.speed * POWDERS.out);
  if (what === 'wall' && !G.alt) { x = clamp(G.c + G.side * g.swing * WALL.swing * (0.85 + 0.15 * rnd(S)), w / 2 + 6, WIDE - w / 2 - 6); y = G.y + (y - G.y) * WALL.gap; }
  if ((what === 'ice' || what === 'moguls') && PATCH.swing != null && g.t >= (what === 'ice' ? ICY.from ?? PATCH.from : PATCH.from) && !G.alt) x = clamp(G.c + G.side * g.swing * PATCH.swing, w / 2 + 6, WIDE - w / 2 - 6);
  if (what === 'landing' && !G.alt) x = clamp(G.x + (x - G.x) * 0.4, w / 2 + 6, WIDE - w / 2 - 6);
  if (what === 'slush' && !G.alt) x = clamp(G.c + G.side * g.swing * SLUSH.swing * (0.85 + 0.15 * rnd(S)), w / 2 + 6, WIDE - w / 2 - 6);
  if (what === 'flat' && !G.alt) x = clamp(G.c + G.side * g.swing * FLATS.line, w / 2 + 6, WIDE - w / 2 - 6);
  if (what === 'fork' && sig === 'fork3' && G.forkN != null && G.n - G.forkN < 3 && SETTER.gap != null) what = null;
  if (what === 'pond' && G.pond) what = null;
  if (what === 'pond' && !G.alt) {
    const angled = SKIM.mix > 0 && g.t >= SKIM.from && hash01(G.y * 0.37 + 5) < SKIM.mix;
    x = clamp(G.x + (clamp(G.c + G.side * g.swing, w / 2 + 6, WIDE - w / 2 - 6) - G.x) * (angled ? SKIM.angle : POND.line), w / 2 + 6, WIDE - w / 2 - 6);
    if (angled) G.skewed = true;
  }
  else if (what === 'pond') what = null;
  const closedHere = stacked || what === 'flush';
  if (SETTER.gap != null && G.n > 0 && !closedHere && !calm && !G.closed && !G.single && what !== 'single' && what !== 'pond'
      && what !== 'landing' && !G.setup) {
    const need = ((G.w || w) + w) / 2 + SETTER.gap, d = x - G.x;
    if (Math.abs(d) < need) {
      const dir = Math.sign(d) || G.side, lo = w / 2 + 6, hi = WIDE - w / 2 - 6;
      const a = G.x + dir * need, b = G.x - dir * need;
      x = a >= lo && a <= hi ? a : b >= lo && b <= hi ? b : clamp(a, lo, hi);
    }
  }
  if (SETTER.gap != null && G.single && G.flag && !closedHere && !calm && what !== 'single' && what !== 'pond' && what !== 'landing' && !G.setup) {
    const ps = G.flag.pass, far = G.flag.pole - ps * (SETTER.gap + w / 2);
    if ((x - far) * ps > 0) x = clamp(far, w / 2 + 6, WIDE - w / 2 - 6);
  }
  if (SETTER.gap != null && G.doors && !closedHere && !calm && !['single', 'pond', 'landing', 'fork'].includes(what)) {
    const lo = w / 2 + 6, hi = WIDE - w / 2 - 6, off = q => Math.min(SETTER.gap, ...G.doors.map(([a, b]) => Math.max(a - q - w / 2, q - w / 2 - b)));
    let best = x;
    for (let q = lo; q <= hi; q++) if (off(q) > off(best) + 0.01 || (off(q) > off(best) - 0.01 && Math.abs(q - x) < Math.abs(best - x))) best = q;
    x = best;
    y = Math.max(y, G.y + Math.max(...G.doors.map(([a, b]) => Math.abs(x - (a + b) / 2))) * SETTER.across);
  }
  if (G.closed && !closedHere && G.out) y = Math.max(y, G.out.y + Math.abs(x - G.out.x) * SETTER.after);
  if (what === 'jump') y += 34;
  if (what === 'landing') y += 62 + JUMPS.runin - 14;
  if (what === 'chute' && G.alt) what = null;
  if (what && !['single', 'tight', 'ice', 'moguls', 'deep', 'berm', 'delay', 'camber', 'wall', 'slush'].includes(what)) {
    for (const q of S.patches) if (q.kind === 'ice' && q.at === 'gate' && Math.abs(q.y + q.ry - 4 - G.y) < 1) { q.y = r1(G.y - q.ry - 3); q.at = 'above'; }
  }
  if (what === 'chute') x = G.x + (x - G.x) * 0.5;
  if (what === 'crest') y += sig === 'rollers' ? 4 : 12;
  if (what === 'cornice') { w = Math.max(w, POWDERS.wide); y = Math.max(y + 34, G.y + 26 + g.speed * (0.55 * CORNICE.size * 1.3 + POWDERS.land)); G.wasPow = true; }
  if (what === 'ridge') y += 10;
  if (what === 'bridge') y += 8;
  let alt = null, alt2 = null;
  if (what === 'fork') {
    const three = sig === 'fork3', nw = w * (three ? 0.5 : 0.6) * FORKS.narrow, aw = w * 1.15, mw = w * 0.8, sep = three ? 10 : 13;
    const fits = (cx, cw) => cx - cw / 2 > 6 && cx + cw / 2 < WIDE - 6;
    const o = G.side, reach = nw / 2 + sep + aw, inner = three ? nw / 2 + sep + mw : nw / 2;
    x = o > 0 ? Math.min(x, WIDE - 6 - reach) : Math.max(x, 6 + reach);
    x = o > 0 ? Math.max(x, 6 + inner) : Math.min(x, WIDE - 6 - inner);
    alt = { x: r1(x + o * (nw / 2 + sep + aw / 2)), w: r1(aw), o };
    if (three) alt2 = { x: r1(x - o * (nw / 2 + sep + mw / 2)), w: r1(mw), o: -o };
    if (!fits(alt.x, aw) || (alt2 && !fits(alt2.x, mw))) alt = alt2 = null;
    if (SETTER.gap != null && three && alt && G.n > 0) {
      const was = G.doors || [[G.x - G.w / 2, G.x + G.w / 2]], mine = [[x, nw], [alt.x, aw], [alt2.x, mw]];
      const off = d => Math.min(SETTER.gap, ...mine.flatMap(([cx, cw]) => was.map(([p, q]) => Math.max(p - cx - d - cw / 2, cx + d - cw / 2 - q))));
      let best = 0;
      for (let d = -40; d <= 40; d++) if (mine.every(([cx, cw]) => fits(cx + d, cw)) && (off(d) > off(best) + 0.01 || (off(d) > off(best) - 0.01 && Math.abs(d) < Math.abs(best)))) best = d;
      x += best; alt.x = r1(alt.x + best); alt2.x = r1(alt2.x + best);
    }
    if (alt) { w = nw; G.forkN = G.n; } else what = null;
  }
  if (calm) {
    x = clamp(outBy(x, G.side, STATIONS.by), w / 2 + 6, WIDE - w / 2 - 6);
    if (st && sig === 'lift' && sn === 0) {
      const a = G.side * (G.x - WIDE / 2), b = G.side * (x - WIDE / 2);
      const f = a >= STATIONS.lane ? 0.3 : clamp((STATIONS.lane - a) / Math.max(1, b - a) + 0.08, 0.3, 0.85);
      st.topY = r1(G.y + f * (y - G.y));
    }
  }
  const gate = { n: G.n + 1, x: r1(x), y: r1(y), w: r1(w), state: 0, ...(den ? { den: 1 } : {}) };
  if (closedHere) {
    const D = SETTER.stack, o = SETTER.o, sd = stacked && G.cs ? -G.cs : (Math.sign(G.x - gate.x) || -G.side);
    gate.kind = 'closed'; gate.h = SETTER.h; gate.w = 0;
    gate.in = stacked && G.out ? G.out : { x: r1(gate.x + sd * o * 1.6), y: r1(gate.y - D * 0.7) };
    gate.out = { x: r1(gate.x - sd * o), y: r1(gate.y + D / 2) };
    G.cs = sd;
  }
  if (!gate.kind && !alt && (sig === 'giant' || sig === 'superg')) gate.panel = 1;
  if (G.pondNext) gate.setup = true;
  if (G.onMound) { gate.mound = true; G.onMound = false; }
  if (what === 'delay') gate.delay = true;
  if (alt) gate.alt = { x: alt.x, w: alt.w };
  if (alt2) gate.alt2 = { x: alt2.x, w: alt2.w };
  const at = u => ({ x: G.x + (gate.x - G.x) * u, y: G.y + (gate.y - G.y) * u });
  const keep = [];
  let slide = null;
  if (gate.kind === 'closed') {
    for (let k = 0; k <= 8; k++) { const u = k / 8; keep.push([gate.in.x + (gate.out.x - gate.in.x) * u, gate.in.y + (gate.out.y - gate.in.y) * u, 9]); }
    for (const e of [gate.in, gate.out]) keep.push([gate.x + (e.x - gate.x) * 1.5, e.y, 9]);
  }
  if (gate.kind === 'closed' || G.closed) {
    const a = G.closed && G.out ? G.out : { x: G.x, y: G.y }, b = gate.kind === 'closed' ? gate.in : gate;
    for (let k = 0; k <= 6; k++) { const u = k / 6; keep.push([a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, 9]); }
  }
  if (what === 'single') {
    gate.kind = 'single';
    gate.pass = G.side;
    gate.pole = r1(gate.x - G.side * gate.w / 2);
    if (SETTER.gap != null && G.n > 1 && !G.closed) {
      const from = G.flag ? (G.flag.pass === -gate.pass ? G.flag.pole : null) : G.x + gate.pass * (G.w || gate.w) / 2;
      if (from != null && (gate.pole - from) * gate.pass < SETTER.gap) {
        gate.pole = r1(clamp(from + gate.pass * SETTER.gap, Math.max(14, gate.w + 3.5), Math.min(WIDE - 14, WIDE - 3.5 - gate.w))); gate.x = r1(gate.pole + gate.pass * gate.w / 2);
      }
    }
  } else if (what === 'tight') {
    gate.w = r1(gate.w * 0.75);
    G.tight = true;
  } else if (what === 'deep') {
    for (let i = 0; i < 4; i++) rnd(S);
    S.powders.push({ y0: r1(G.y + 12), y1: r1(gate.y + 16) });
    G.powder = POWDERS.gates - 1;
  } else if (what === 'ice') {
    const big = g.t >= (ICY.from ?? PATCH.from), k = (big ? PATCH.size : 1) * ICY.size, rx = (11 + 4 * rnd(S)) * k, ry = (9 + 3 * rnd(S)) * k;
    const p = ICY.place === 'gate' ? { x: gate.x, y: gate.y + 4 - ry } : at((big && PATCH.at) || 0.42);
    S.patches.push({ kind: 'ice', x: r1(p.x), y: r1(p.y), rx: r1(rx), ry: r1(ry), ...(ICY.place === 'gate' ? { at: 'gate' } : {}) });
  } else if (what === 'jump') {
    const a = at(14 / (gate.y - G.y)), b = at(31 / (gate.y - G.y));
    S.ramps.push({ x: r1(a.x), y: r1(a.y), half: 5 });
    S.obs.push({ kind: 'log', x: r1(b.x), y: r1(b.y), half: 10, r: 10 });
    keep.push([a.x, a.y, 9], [b.x, b.y, 15]);
  } else if (what === 'landing') {
    const run = JUMPS.runin, dy = gate.y - G.y, a = at(run / dy), b = at((run + 20) / dy), land = run + g.speed * LONG_AIR * TAKEOFF ** 2, c = at(land / dy);
    const k = sig === 'kickers' ? (G.kick = (G.kick || 0) + 1) % 3 : 0;
    let tan = 0;
    const ry = (6 - k) * LANDED.size, rx = (9 - 1.5 * k) * LANDED.size;
    c.x = a.x; c.y = a.y + g.speed * LONG_AIR - 0.4 * ry;
    tan = rampTan(S, G, g, a, c, rx, gate);
    if (tan) {
      const f = 1 - TUNE.scrub * g.speed * Math.abs(tan) / TUNE.maxv;
      c.y = a.y + g.speed * LONG_AIR * f * f + 1.2;
      const cx0 = c.x;
      a.x = G.x + tan * (a.y - G.y);
      c.x = a.x + tan * (c.y - a.y);
      const dz = c.x - cx0;
      gate.x = r1(clamp(gate.x + dz, gate.w / 2 + 6, WIDE - gate.w / 2 - 6));
      for (let q = 1; q <= 3; q++) keep.push([a.x - tan * 9 * q, a.y - 9 * q, 8]);
      for (let q = 1; q <= 4; q++) keep.push([a.x + tan * (c.y - a.y) * q / 5, a.y + (c.y - a.y) * q / 5, 9]);
    }
    b.x = a.x + tan * (b.y - a.y);
    S.ramps.push({ x: r1(a.x), y: r1(a.y), half: 5.5, air: LONG_AIR, ...(tan ? { tan: Math.round(tan * 1000) / 1000 } : {}), zone: { x: r1(c.x), y: r1(c.y), rx: r1((9 - 1.5 * k) * LANDED.size), ry: r1((6 - k) * LANDED.size), ...(tan ? { tan: Math.round(tan * 1000) / 1000 } : {}) } });
    S.obs.push({ kind: 'log', x: r1(b.x), y: r1(b.y), half: 10, r: 10, ...(tan ? { tan: Math.round(tan * 1000) / 1000 } : {}) });
    keep.push([a.x, a.y, 9], [b.x, b.y, 15], [c.x, c.y, 13]);
  } else if (what === 'moguls') {
    const big = g.t >= PATCH.from, p = at((big && PATCH.at) || 0.5), k = big ? PATCH.size : 1;
    S.patches.push({ kind: 'moguls', x: r1(p.x), y: r1(p.y), rx: r1((15 + 3 * rnd(S)) * k), ry: r1((13 + 3 * rnd(S)) * k) });
  } else if (what === 'flush') {
    G.flush = sig === 'alley' ? 3 : 1 + Math.floor(rnd(S) * 3);
  } else if (what === 'berm') {
    const p = { x: gate.x, y: gate.y + 5 };
    S.patches.push({ kind: 'berm', x: r1(p.x), y: r1(p.y), rx: 12, ry: 17, side: G.side });
    G.berm = true;
    keep.push([p.x + G.side * 6, p.y, 15]);
    if (S.bankClear) S.bankClear = S.bankClear.filter(k => k[1] > p.y - 200);
    if (BANKS_MORE.clear) for (const dy of [-12, -4, 4, 12, 20]) (S.bankClear || (S.bankClear = [])).push([p.x + G.side * (8 + BANKS_MORE.clear / 2), p.y + dy, 8 + BANKS_MORE.clear / 2]);
  } else if (what === 'crest') {
    const c = at(CRESTS.place), side = gate.x < c.x ? -1 : 1;
    S.crests.push({ x: r1(c.x), y: r1(c.y), side, ...(sig === 'rollers' ? { far: 1 } : {}) });
    const y = Math.min(c.y + g.speed * CRESTS.hop * (0.85 + 0.1 * hash01(c.y)), gate.y - 8);
    const lxs = [[G.x, G.y], G.alt && [G.alt.x, G.y], G.alt2 && [G.alt2.x, G.y], G.closed && G.out && [G.out.x, G.out.y]].filter(Boolean).map(([fx, fy]) => {
      const dy = (gate.y - fy) || 1, sl = (gate.x - fx) / dy;
      return fx + sl * (y - fy) - side * 10.5 * Math.hypot(1, sl);
    });
    const x = clamp(side > 0 ? Math.min(c.x + 2.5, ...lxs) : Math.max(c.x - 2.5, ...lxs), 4, WIDE - 4);
    S.obs.push({ x: r1(x), y: r1(y), r: 2.4, kind: 'rock', crest: true });
  } else if (what === 'fork') {
    const ways = [{ x: gate.x, w: gate.w }, alt, alt2].filter(Boolean).sort((p, q) => p.x - q.x);
    const from = [[G.x, G.y], G.alt && [G.alt.x, G.y], G.alt2 && [G.alt2.x, G.y], G.closed && G.out && [G.out.x, G.out.y]].filter(Boolean), to = ways.map(o => o.x);
    const pathX = (edge, y) => G.x + (edge - G.x) * (y - G.y) / ((gate.y - G.y) || 1);
    const ups = [6.5, 12.5, 18];
    for (let i = 0; i + 1 < ways.length; i++) {
      const A = ways[i], B = ways[i + 1], n = gate.n * 7 + i;
      ups.forEach((up, k) => {
        const y = gate.y - up, x = (pathX(A.x + A.w / 2, y) + pathX(B.x - B.w / 2, y)) / 2 + (hash01(n + k + 1) - 0.5) * 1.2, top = k === ups.length - 1;
        const o = top ? { x, y, r: 2.4, kind: 'rock' } : { x, y, r: 3.2, kind: 'tree' };
        if (from.some(f => to.some(t => distToSegment(o.x, o.y, f[0], f[1], t, gate.y) < o.r * 1.4 + SKIER + (top ? FORKS.top : 1)))) return;
        S.obs.push({ ...o, x: r1(o.x), y: r1(o.y) });
        keep.push([x, y, 7]);
      });
    }
  } else if (what === 'cornice') {
    const c = at(26 / (gate.y - G.y)), air = 0.55 * CORNICE.size, far = 1.3;
    const corn = { y: r1(c.y), air: r1(air * 100) / 100, size: CORNICE.size, clear: r1(c.y + g.speed * air * far + 10) };
    S.powders.push({ y0: r1(c.y + 8 + (NATURE.lip * 0.6 + ((NATURE.lean && NATURE.lean.cornice) || 0))), y1: r1(Math.max(corn.clear, gate.y + 16)), lip: true });
    if (sig === 'cornice') G.powder = POWDERS.under;
    S.cornices.push(corn);
  } else if (what === 'ridge') {
    const a = at(0.12), b = at(0.8);
    const bow = RIDGES.bow ? r1(RIDGES.bow * (hash01(a.y) < 0.5 ? -1 : 1)) : 0;
    S.ridges.push({ x0: r1(a.x), y0: r1(a.y), x1: r1(b.x), y1: r1(b.y), half: RIDGES.half, ...(RIDGES.taper ? { taper: RIDGES.taper } : {}), ...(bow ? { bow } : {}), ...(RIDGES.edge ? { edge: RIDGES.edge } : {}) });
  } else if (what === 'pond') {
    const dy = gate.y - G.y, a = G.y + dy * (1 - POND.len) * 0.55, b = gate.y - dy * (1 - POND.len) * 0.45;
    const pond = { y0: r1(a), y1: r1(b), ph: r1(6.28 * hash01(a)), ...(G.skewed ? { skew: 1 } : {}) };
    if (hash01(a * 0.71 + 5.3) < (NATURE.pondEnd || 0)) {
      const gw = (G.w || gate.w) / 2, lo = Math.min(G.x, gate.x) - gw, hi = Math.max(G.x, gate.x) + gw, m = 14 + 10 * hash01(a + 8.1);
      if (lo > WIDE - hi && lo - m > 14) pond.xa = r1(lo - m);
      else if (hi + m < WIDE - 14) pond.xb = r1(hi + m);
    }
    S.ponds.push(pond);
    G.skewed = false;
  } else if (what === 'slush') {
    S.slush.push({ y0: r1(G.y), y1: r1(gate.y) });
  } else if (what === 'flat') {
    S.flats.push({ y0: r1(G.y), y1: r1(gate.y) });
  } else if (what === 'gust') {
    const gap = gate.y - G.y, mid = G.y + gap * GUST.at, half = gap * GUST.len / 2;
    const y0 = Math.max(G.y + 4, mid - half), y1 = mid + half;
    const across = Math.sign(gate.x - G.x) || G.side;
    const dir = -across;
    const k = g.x ? r1(1 + g.x * (EXPERT.push - 1)) : 0;
    S.gusts.push({ y0: r1(y0), y1: r1(y1), pk: r1((mid - y0) / (y1 - y0)), dir, ...(k ? { k } : {}) });
  } else if (what === 'wall') {
    S.walls.push({ y0: r1(G.y), y1: r1(gate.y) });
    if (WALL.width !== 1) gate.w = r1(gate.w * WALL.width);
  } else if (what === 'camber') {
    const k = CAMBER.size;
    gate.w = r1(gate.w * CAMBER.width);
    S.patches.push({ kind: 'camber', x: r1(gate.x + G.side * 2), y: r1(gate.y - 4 * k), rx: r1(15 * k), ry: r1(12 * k), side: G.side });
    slide = [[gate.x + G.side * 4, gate.y + 8, 10], [gate.x + G.side * 7, gate.y + 15, 10]];
  } else if (what === 'bridge') {
    const c = at(0.5), amp = r1(1.2 + 1.6 * hash01(c.y)), ph = r1(6.28 * hash01(c.y + 3));
    const creek = { x: r1(c.x), y: r1(c.y), amp, ph, h: 2.2, bridges: [{ x: r1(c.x), half: BRIDGE.narrow, line: true }] };
    const fits = x => x - BRIDGE.wide > 5 && x + BRIDGE.wide < WIDE - 5;
    const first = hash01(c.y + 7) < 0.5 ? -1 : 1;
    const sides = BRIDGE.count >= 3 ? [first, -first] : BRIDGE.count === 2 ? [first, -first] : [];
    for (const sd of sides) {
      const x = c.x + sd * BRIDGE.off;
      if (!fits(x)) continue;
      creek.bridges.push({ x: r1(x), half: BRIDGE.wide });
      if (BRIDGE.count === 2) break;
    }
    for (const b of creek.bridges) {
      const by = creekY(creek, b.x);
      keep.push([b.x, by - 5, b.half + 5], [b.x, by + 5, b.half + 5]);
      if (!b.line) for (const f of [0.35, 0.7]) keep.push([G.x + (b.x - G.x) * f, G.y + (by - G.y) * f, 6], [b.x + (gate.x - b.x) * f, by + (gate.y - by) * f, 6]);
    }
    S.creeks.push(creek); S.creekCount = (S.creekCount || 0) + 1;
  } else if (what === 'chute') {
    const c = chuteOf(S, G, g, gate);
    (S.chutes || (S.chutes = [])).push(c);
    for (let yy = G.y + 12; yy < gate.y - 7; yy += 6.5) {
      const p = { x: chuteX(c, yy) }, d = chuteHalf(c, yy);
      if (Math.hypot(d, gate.y - yy) < gate.w / 2 + 5) continue;
      if (c.bow) keep.push([p.x, yy, Math.max(4, d - 2)]);
      for (const side of [-1, 1]) {
        const n = Math.round(yy * 3) + side, ix = p.x + side * (d + 1.4 * hash01(n)), ox = p.x + side * (d + 6 + 2.5 * hash01(n + 5));
        S.obs.push({ x: r1(ix), y: r1(yy), r: 3.2, kind: 'tree', lane: 1 });
        if (ox > 2 && ox < WIDE - 2) S.obs.push(hash01(n + 9) < 0.3 ? { x: r1(ox), y: r1(yy + 3.2), r: 1.6, kind: 'birch', lane: 2 } : { x: r1(ox), y: r1(yy + 3.2), r: 3.2, kind: 'tree', lane: 2 });
      }
    }
  }
  if (inPow && S.powders.length) S.powders[S.powders.length - 1].y1 = r1(gate.y + 16);
  if (what === 'fork') {
    const f = ICY.fork, p = at(1 - 0.28 * Math.sqrt(f));
    S.patches.push({ kind: 'ice', x: r1(p.x), y: r1(p.y), rx: r1(5.5 * Math.sqrt(f)), ry: r1(10 * f), at: 'fork' });
  }
  if (sig === 'field' && sn === 3) {
    const len = g.dy * ((st ? st.len : S.count) - 7);
    S.patches.push({ kind: 'moguls', x: WIDE / 2, y: r1(G.y + len / 2 + g.dy * 0.4), rx: 56, ry: r1(len / 2) });
  }
  if (sig === 'lake' && sn === 4) {
    const lake = { kind: 'ice', x: r1(G.c), y: r1(G.y + g.dy * 3), rx: 34, ry: r1(g.dy * 2.7) };
    S.patches.push(lake);
    if (st) S.lakes.push({ y0: r1(lake.y - lake.ry), y: r1(lake.y - lake.ry), y1: r1(lake.y + lake.ry), n0: G.n, n1: G.n + 7 });
  }
  if (sig === 'lift' && sn % 2 === 0) {
    S.obs.push({ kind: 'tower', x: WIDE / 2, y: r1(gate.y), r: 2 });
    if (st) {
      const l = S.lifts[S.lifts.length - 1];
      if (l && l.n === st.id) l.y1 = r1(gate.y + 40);
      else {
        const ty = st.topY != null ? st.topY : r1(gate.y - STATIONS.up), look = st.look || liftLook(S, st.id), work = -(st.pass || -look.up);
        S.lifts.push({ n: st.id, y0: ty, y: ty, y1: r1(gate.y + 40), top: ty, look, work });
        stationBlocks(S, 'top', ty, look.up, work, look);
      }
    }
  }
  if (sig === 'lift' && st && sn === st.len - 1) {
    const l = S.lifts[S.lifts.length - 1];
    if (l && l.n === st.id) { const by = r1(gate.y + STATIONS.down); l.y1 = by; l.bottom = by; stationBlocks(S, 'bottom', by, l.look.up, l.look.up, l.look); }
    G.gapNext = STATIONS.gap; G.keepSide = Math.sign(gate.x - WIDE / 2) || 1;
  }
  if (sig === 'open' && sn === 0) {
    S.obs.push({ kind: 'tree', big: 1, x: r1(gate.x < WIDE / 2 ? 74 : 26), y: st ? r1(gate.y - 22) : 38, r: 4 });
  }
  const clear = gate.w / 2 + 5.5 + Math.max(0, 1 - g.t) * 7 + (sig === 'birch' ? -1.5 : 0);
  const tries = Math.round((3 + 5 * Math.min(1, g.t)) * (sig === 'open' || plain ? 0.3 : den ? 0.6 : sig === 'birch' ? 2.4 : 1) * (1 + climbOf(S, G.n) * ((OPEN_CLIMB.trees || 1) - 1)));
  for (let k = 0; k < tries; k++) {
    const ox = 3 + 94 * rnd(S), oy = G.y + rnd(S) * (gate.y - G.y), rock = rnd(S) < 0.25;
    if (oy < 28) continue;
    if (distToSegment(ox, oy, G.x, G.y, gate.x, gate.y) < clear) continue;
    if (S.lifts && S.lifts.length && inStation(S, ox, oy)) continue;
    if (gate.alt && distToSegment(ox, oy, G.x, G.y, gate.alt.x, gate.y) < clear) continue;
    if (G.alt && distToSegment(ox, oy, G.alt.x, G.y, gate.x, gate.y) < clear) continue;
    if (G.alt || gate.alt) {
      const from = [[G.x, G.y], G.alt && [G.alt.x, G.y], G.alt2 && [G.alt2.x, G.y], G.closed && G.out && [G.out.x, G.out.y]].filter(Boolean), to = [gate.x, gate.alt && gate.alt.x, gate.alt2 && gate.alt2.x].filter(v => v != null);
      if (from.some(a => to.some(b => distToSegment(ox, oy, a[0], a[1], b, gate.y) < clear))) continue;
    }
    if (S.obs.some(o => o.kind !== 'log' && Math.hypot(o.x - ox, o.y - oy) < 8)) continue;
    if ([[G.x, G.y, G.w], [gate.x, gate.y, gate.w]].some(([gx, gy, gw]) => gw > 0 && Math.abs(oy - gy) < 6 && Math.abs(ox - gx) < gw / 2 + 7)) continue;
    if (keep.some(([kx, ky, near]) => Math.hypot(kx - ox, ky - oy) < near)) continue;
    if (G.slide && G.slide.some(([kx, ky, near]) => Math.hypot(kx - ox, ky - oy) < near)) continue;
    if (S.bankClear && S.bankClear.some(([kx, ky, near]) => Math.hypot(kx - ox, ky - oy) < near)) continue;
    if ((S.cornices || []).some(c => oy > c.y - 3 && oy < c.clear + (NATURE.lip))) continue;
    if ((S.ridges || []).some(r => oy > r.y0 - 4 && oy < r.y1 + 4)) continue;
    if ((S.powders || []).some(q => oy > q.y0 - 6 && oy < q.y1 + 8)) { if (!rock && (ox < 9 || ox > 91)) S.obs.push({ x: r1(ox), y: r1(oy), r: 2.6, kind: 'tree', ghost: true }); continue; }
    if ((S.creeks || []).some(c => Math.abs(oy - creekY(c, ox)) < c.h + 4)) continue;
    if ((S.ponds || []).some(w => oy > w.y0 - 5 && oy < w.y1 + 5)) continue;
    if (what && S.patches.length && inPatch({ ...S.patches[S.patches.length - 1], rx: S.patches[S.patches.length - 1].rx + 3, ry: S.patches[S.patches.length - 1].ry + 3 }, ox, oy)) continue;
    if (sig === 'birch' && !rock) S.obs.push({ x: r1(ox), y: r1(oy), r: 1.6, kind: 'birch' });
    else S.obs.push({ x: r1(ox), y: r1(oy), r: rock ? 2.4 : 3.2, kind: rock ? 'rock' : 'tree' });
  }
  if (what || sig === 'lift' || sig === 'open') S.obs.sort((p, q) => p.y - q.y);
  S.gates.push(gate);
  G.px = G.x; G.py = G.y; G.x = gate.x; G.y = gate.y; G.n++;
  G.slide = slide;
  G.w = gate.w; G.single = gate.kind === 'single'; G.flag = G.single ? { pole: gate.pole, pass: gate.pass } : null;
  G.doors = gate.alt ? [gate, gate.alt, gate.alt2].filter(Boolean).map(d => [d.x - d.w / 2, d.x + d.w / 2]) : null; G.closed = gate.kind === 'closed'; G.out = gate.out || null;
  if (!G.pondNext) delete G.setup;
  if (what === 'pond') G.pond = true; else delete G.pond;
  G.alt = gate.alt || null;
  if (!G.alt) delete G.alt;
  G.alt2 = gate.alt2 || null;
  if (!G.alt2) delete G.alt2;
  if (st) st.n++;
}

export function newRun(mode, course, seed, spec = null) {
  const S = {
    mode, course: mode === 'course' ? clamp(course | 0, 1, lastCourse()) : 0, seed, rs: seed | 0,
    x: WIDE / 2, y: 0, vx: 0, speed: 0, tx: WIDE / 2,
    time: 0, made: 0, missed: 0, falls: 0, streak: 0, bestStreak: 0, down: 0, next: 0,
    gates: [], obs: [], finish: null, started: false, ended: false,
    gen: { c: WIDE / 2, side: 1, x: WIDE / 2, y: 0, n: 0 },
  };
  if (rnd(S) < 0.5) S.gen.side = -1;
  if (mode !== 'open') {
    const sp = spec || specOf(S.course);
    Object.assign(S, { t: sp.t, feat: sp.feat, count: sp.gates, patches: [], ramps: [], crests: [], chutes: [], air: 0, jumps: 0, bonus: 0 });
    if (sp.light) S.light = sp.light;
    if (sp.mix) S.mix = true;
    if (sp.day) S.day = sp.day;
    for (const k of ['fast', 'wide', 'p', 'dyx', 'swingx', 'sig', 'gold', 'legs']) if (sp[k] != null) S[k] = sp[k];
    S.powders = []; S.cornices = []; S.ridges = []; S.creeks = []; S.walls = []; S.flats = []; S.slush = []; S.ponds = []; S.gusts = [];
    const plan = planOf(S);
    if (plan) layPlan(S, plan);
    else for (let i = 0; i < sp.gates; i++) addGate(S);
    S.finish = S.gen.y + RUNOUT;
    if (!sp.bare && !S.world) plantEdges(S, { step, steer, follow }, sp.path);
  } else {
    Object.assign(S, { patches: [], powders: [], ramps: [], crests: [], chutes: [], cornices: [], ridges: [], creeks: [], walls: [], flats: [], slush: [], ponds: [], gusts: [], lakes: [], lifts: [], air: 0, jumps: 0, bonus: 0 });
    S.light = 'cycle'; Object.assign(S, lightOf2(S));
    if (spec && spec.free) { S.free = true; S.cap = spec.cap || FREE.cap; spec = { ...spec, from: spec.from || 0 }; }
    const from = spec && spec.from > 0 ? spec.from | 0 : 0;
    if (from) { S.from = from; S.gen.n = from; S.gen.y = START - grade(S, from).dy; }
    if (S.free && FREE_RIDE.clock) { S.dayAt = clockGate(spec.now ? new Date(spec.now) : undefined) - (S.from || 0); Object.assign(S, lightOf2(S)); }
    lookFeed(S);
  }
  return S;
}
export const LOOK = { chunk: 4, lead: 2, tries: 12, back: 3, ahead: 900, steps: 30, catchUp: 0.15, plain: 3, see: 60, rush: 200, room: 220 };
export const setLook = o => Object.assign(LOOK, o);
const WORLD = ['gates', 'obs', 'powders', 'patches', 'ramps', 'crests', 'chutes', 'cornices', 'ridges', 'creeks', 'walls', 'flats', 'slush', 'ponds', 'gusts', 'lakes', 'lifts'];
const startOf = q => (q.y0 != null ? q.y0 : q.y);
const endOf = q => (q.y1 != null ? q.y1 : q.y + (q.ry || 0));
function nextOf(T, H) {
  const at = H.gates[H.next], i = at ? T.gates.findIndex(g => g.n === at.n) : -1;
  return i >= 0 ? i : T.gates.findIndex(g => g.y > T.y - 0.01) >= 0 ? T.gates.findIndex(g => g.y > T.y - 0.01) : T.gates.length;
}
const MARKS = ['state', 'at', 'hit', 'flap', 'used', 'top', 'topNear', 'bend', 'hopped', 'sunk', 'shook', 'spilt', 'burst'];
const keyOf2 = (kk, q) => (kk === 'gates' ? 'n' + q.n : (q.kind || '') + '|' + q.x + '|' + startOf(q));
function lookMerge(kk, old, fresh, cut = -Infinity) {
  const by = new Map((old || []).map(q => [keyOf2(kk, q), q]));
  const seen = new Set();
  const out = fresh.map(q => {
    const k = keyOf2(kk, q), o = by.get(k);
    if (!o) return structuredClone(q);
    seen.add(k);
    for (const f of Object.keys(o)) if (!(f in q) && !MARKS.includes(f) && f !== 'top' && f !== 'topNear') delete o[f];
    for (const [f, v] of Object.entries(q)) {
      if (kk === 'gates' && MARKS.includes(f)) continue;
      if (MARKS.includes(f) && f in o && f !== 'at') continue;
      if (f === 'zone' && o.zone) { const got = o.zone.got; Object.assign(o.zone, structuredClone(v)); if (got !== undefined) o.zone.got = got; continue; }
      o[f] = structuredClone(v);
    }
    return o;
  });
  const behind = (old || []).filter(q => !seen.has(keyOf2(kk, q)) && endOf(q) < cut);
  const all = behind.concat(out);
  return kk === 'gates' ? all.sort((p, q) => p.n - q.n) : all.sort((p, q) => startOf(p) - startOf(q));
}
function lookTrim(T, y) {
  for (const k of WORLD) if (T[k]) T[k] = T[k].filter(q => endOf(q) >= y - 90);
}
function lookTry(S, k) {
  const L = S.look, P0 = L.P, H0 = L.H;
  const P = structuredClone(P0);
  if (S.free) P.free = true; else delete P.free;
  if (k) P.rs = (P.rs + 0x9E3779B1 * k) | 0;
  if (k >= LOOK.tries - LOOK.plain) P.gen.plain = LOOK.chunk;
  for (let i = 0; i < LOOK.chunk; i++) addGate(P);
  const keep = structuredClone(P), last = P.gates[P.gates.length - 1];
  const hold = P.gates[P.gates.length - 2];
  for (let i = 0; i < LOOK.lead; i++) addGate(P);
  const T = structuredClone(H0);
  for (const kk of WORLD) T[kk] = lookMerge(kk, T[kk], P[kk], P.cut);
  T.gen = { ...P.gen, y: 1e9 };
  if (S.free) T.free = true; else delete T.free;
  T.next = nextOf(T, H0);
  forget(T);
  const cap = Math.max(T.y + 0.01, Math.min(passY(hold), last.y - LOOK.see));
  return { k, keep, T, last, cap, H1: null, pre: null, i: 0, bad0: badOf(T) };
}
const badOf = T => 3 * (T.missed + T.falls) + (T.touched || 0) + (T.tally ? T.tally.stumble : 0);
const passY = g => (g.kind === 'closed' ? g.out.y : g.y);
function lookChunk(S, all = false) {
  const L = S.look;
  const W = L.work || (L.work = { k: 0, best: null, cur: null });
  let steps = all ? Infinity : Math.round(LOOK.steps + Math.max(0, LOOK.ahead - (S.gen.y - S.y)) * LOOK.catchUp);
  while (steps > 0) {
    const c = W.cur || (W.cur = lookTry(S, W.k));
    const { T, last } = c;
    for (; steps > 0 && c.i < 60 * 30 && !T.ended && T.y < passY(last) + 1; c.i++, steps--) {
      if (!c.H1 && T.y <= c.cap && T.y >= c.cap - 3) c.pre = structuredClone(T);
      steer(T, follow(T));
      const evs = step(T, 1 / 60);
      if (LOOK.debug) for (const e of evs) if (e.fall || (e.gate && !e.made) || e.pole || e.stumble) (T.fails || (T.fails = [])).push((e.fall ? 'F' + (e.fall.kind || '') : e.pole ? 'touch' : e.stumble ? 'S' + (e.stumble.kind || '') : 'M' + e.gate.n) + '@' + Math.round(T.y));
      if (!c.H1 && T.y > c.cap) c.H1 = c.pre || structuredClone(T);
    }
    if (steps <= 0 && !(c.i >= 60 * 30 || T.ended || T.y >= passY(last) + 1)) return false;
    const bad = badOf(T) - c.bad0;
    if (bad && LOOK.debug) (L.why || (L.why = [])).push({ k: c.k, h0: Math.round(L.H.y), at: Math.round(T.y), fails: (T.fails || []).join(',') });
    if (!W.best || bad < W.best.bad) W.best = { P: c.keep, T: c.H1 || structuredClone(T), bad };
    W.cur = null; W.k++;
    if (!bad || W.k >= LOOK.tries) break;
    if (steps <= 0) return false;
  }
  const P0 = L.P, H0 = L.H, best = W.best;
  L.work = null;
  if (best.bad && L.back && (L.backs || 0) < LOOK.back && S.y + LOOK.room < L.back.H.y) {
    L.backs = (L.backs || 0) + 1;
    L.P = structuredClone(L.back.P); L.P.rs = (L.P.rs + 0x7F4A7C15 * L.backs) | 0;
    L.H = L.back.H; L.back = null;
    S.gen = { ...L.P.gen };
    return true;
  }
  if (!best.bad) L.backs = 0;
  L.back = { P: P0, H: H0, from: P0.gen.y };
  const { P, T } = best;
  const on = { gates: T.gates.slice(), next: T.next };
  P.cut = Math.min(S.y, T.y) - 90; lookTrim(P, Math.min(S.y, T.y)); lookTrim(T, T.y);
  T.next = nextOf(T, on);
  T.missed = T.falls = T.touched = 0; T.ended = false;
  if (best.bad) (L.bads || (L.bads = [])).push([Math.round(H0.y), Math.round(best.P.gates[best.P.gates.length - 1].y), best.bad]);
  L.P = P; L.H = T; L.bad = (L.bad || 0) + best.bad;
  const youOn = S.gates[S.next] && S.gates[S.next].n;
  for (const kk of WORLD) S[kk] = lookMerge(kk, S[kk], P[kk], P.cut);
  if (youOn != null) { const i = S.gates.findIndex(g => g.n === youOn); if (i >= 0) S.next = i; }
  S.gen = { ...P.gen };
  return true;
}
export function lookFeed(S) {
  if (!S.look) {
    const P = structuredClone(S);
    const H = structuredClone(S);
    H.planner = true; H.gen = { ...H.gen, y: 1e9 };
    S.look = { P, H };
  }
  let n = 0;
  if (S.gen.y < S.y + LOOK.ahead) lookChunk(S);
  while (S.gen.y < S.y + LOOK.rush && n++ < 400) lookChunk(S, true);
  if (!S.started) while (S.gen.y < S.y + LOOK.ahead && n++ < 400) lookChunk(S, true);
}
export const REMIX = {
  unlock: 'gold', mirror: true, layout: 'same', chal: false,
  light: { day: 'night', dawn: 'dusk', dusk: 'dawn', night: 'dawn', nightfall: 'dawn' },
  byRun: { Green: 'dusk', Blue: 'night', Black: 'dawn', 'Double black': 'night', Backcountry: 'dusk', Spring: 'dawn' },
  wide: 0.9, fast: 3, by: { Green: 1, Blue: 1, Black: 1, 'Double black': 1, Backcountry: 1, Spring: 1 },
  cap: { 21: 1.25, 24: 2 },
};
export const setRemix = o => Object.assign(REMIX, o);
export const REMIX_AT = { bronze: 1, silver: 2, gold: 3, diamond: 4 };
const runNameOf = n => allRuns()[runOf(n)];
export function remixLight(n) {
  if ((planOf({ mode: 'course', course: n }) || {}).world) return specOf(n).light || null;
  const own = specOf(n).light || null, run = runNameOf(n);
  const v = !own && REMIX.byRun && REMIX.byRun[run] ? REMIX.byRun[run] : (REMIX.light || {})[own || 'day'];
  return v === 'same' || v == null ? own : v === 'day' ? null : v;
}
export function remixHarder(n) {
  const k = REMIX.by && REMIX.by[runNameOf(n)] != null ? REMIX.by[runNameOf(n)] : 1, cap = REMIX.cap && REMIX.cap[n] != null ? REMIX.cap[n] : Infinity;
  return { wide: 1 - (1 - REMIX.wide) * k, fast: Math.min(cap, REMIX.fast * k) };
}
export function remixSpec(n) {
  const sp = specOf(n), h = remixHarder(n), light = remixLight(n);
  return { ...sp, wide: (sp.wide || 1) * h.wide, fast: (sp.fast || 0) + h.fast, light: light || undefined };
}
export const newCourse = (n, remix = false) => {
  const rx = !!remix, fresh = rx && REMIX.layout === 'new';
  const S = fresh ? newRun('course', n, 7919 * n + 101 + 4099, remixSpec(n)) : newRun('course', n, 7919 * n + 101);
  if (rx) {
    S.remix = true;
    if (REMIX.mirror) S.mirror = true;
    if (!fresh) {
      const h = remixHarder(n), light = remixLight(n);
      if (light) S.light = light; else delete S.light;
      if (S.sunup || S.sundown) for (const k of ['sunup', 'sundown', 'dark', 'dawn']) delete S[k];
      S.fast = (S.fast || 0) + h.fast;
      for (const g of S.gates) for (const a of [g, g.alt, g.alt2]) if (a && a.w > 0 && g.kind !== 'single' && g.kind !== 'closed') a.w = Math.round(a.w * h.wide * 100) / 100;
    }
  }
  if (SHAPE_SEEDS[n]) for (const k of ['patches', 'ponds', 'slush', 'flats', 'walls', 'cornices', 'ridges', 'creeks']) for (const p of S[k] || []) p.ns = SHAPE_SEEDS[n];
  return S;
};

const WEEK = [
  { t: 1.25, ...DOUBLE },  { t: 0.2 },  { t: 0.4 },  { t: 0.55 },
  { t: 0.7 },  { t: 0.85, any: true },  { t: 1.08, ...BLACK },
];
const EASY = ['single', 'deep', 'ice', 'tight', 'jump'];
export const DAILY = { v: 3 };
const DECK = [...EASY, 'delay'];
export const DLEN_READ = { secs: [60, 35, 38, 41, 44, 48, 53], things: [4, 2, 2, 3, 3, 3, 4], legs: true, fit: 0.06, grow: 1, ref: 27 };
export const DLEN = structuredClone(DLEN_READ);
export const setDlen = o => Object.assign(DLEN, structuredClone(o));
const PICKED = new Map();
const PER_GATE = [1.0, 1.3, 1.3, 1.3, 1.15, 1.2, 0.95];
const LIKE = [3, 0, 0, 1, 1, 1, 2];
export const weekdayOf = day => new Date(Math.floor(day / 10000), Math.floor(day / 100) % 100 - 1, day % 100).getDay();
const daysOf = day => Math.round(Date.UTC(Math.floor(day / 10000), Math.floor(day / 100) % 100 - 1, day % 100) / 864e5);
export const likeOf = day => LIKE[weekdayOf(day)];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const weekdayName = day => WEEKDAYS[weekdayOf(day)];
export function weekDeck(day) {
  const week = Math.floor((daysOf(day) - 4) / 7), h = { rs: (week * 7919 + 13) | 0 }, deck = DECK.slice();
  rnd(h);
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rnd(h) * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  return deck;
}
const DEALT = wd => wd >= 1 && wd <= 4;
const dealtOf = wd => { let a = 0; for (let d = 1; d < wd; d++) a += DLEN.things[d]; return [a, a + DLEN.things[wd]]; };
const thingsOf = wd => DLEN.things[wd];
export function dailyThings(day, again = 0) {
  const wd = weekdayOf(day);
  if (DEALT(wd)) { const deck = weekDeck(day), [a, b] = dealtOf(wd), out = []; for (let i = a; i < b; i++) if (!out.includes(deck[i % deck.length])) out.push(deck[i % deck.length]); return out; }
  const h = { rs: (day * 13 + 5 + again * 104729) | 0 };
  rnd(h);
  const thu = wd === 5 ? dailyThings(day - 1) : [];
  const pool = thingsNow().filter(f => !thu.includes(f)), feat = [], n = Math.min(thingsOf(wd), pool.length);
  while (feat.length < n) { const f = pool[Math.floor(rnd(h) * pool.length)]; if (!feat.includes(f)) feat.push(f); }
  return feat;
}
export function newDaily(day) {
  const wd = weekdayOf(day), w = WEEK[wd], h = { rs: day | 0 };
  rnd(h);
  const pool = w.any || w.fast ? thingsNow() : EASY.slice();
  const { any, ...dials } = w, n = thingsOf(wd);
  const want = DLEN.secs[wd];
  let gates = Math.round(want / PER_GATE[wd]) - 2 + Math.floor(rnd(h) * 5), fits = 0;
  const tries = 40;
  const make = (k, g, order, bare = false, path = null) => {
    const S = newRun('daily', 0, (day * 31 + 7 + k * 977) | 0, { ...dials, gates: g, feat: order, mix: n > 2, day, ...(DLEN.legs && order.length > 1 ? { legs: order } : {}), ...(bare ? { bare } : {}), ...(path ? { path } : {}) });
    S.day = day;
    return S;
  };
  const key = day + JSON.stringify([DLEN, SETTER]), found = PICKED.get(key);
  if (found) return make(found.k, found.gates, found.order, false, found.path);
  const keep = (k, S, order, path = null) => { PICKED.set(key, { k, gates: S.count, order, path }); if (PICKED.size > 30) PICKED.delete(PICKED.keys().next().value); return S; };
  const ok = T => !T.falls && !T.missed && !T.touched;
  for (let k = 0; ; k++) {
    const dealt = dailyThings(day, k >> 2);
    const feat = dealt.slice();
    while (feat.length < n) { const f = pool[Math.floor(rnd(h) * pool.length)]; if (!feat.includes(f)) feat.push(f); }
    const order = Object.keys(FEATURES).filter(f => feat.includes(f));
    const S = make(k, gates, order, true), woods = laid(S);
    if (k >= tries) return keep(k, woods ? make(k, S.count, order) : S, order);
    const ski = (P = null, R = S) => { const T = structuredClone(R); for (let i = 0; i < 60 * 300 && !T.ended && ok(T); i++) { steer(T, follow(T)); step(T, 1 / 60); if (P) addPath(P, T); } return T; };
    const P = woods ? newPath(S) : null, T = ski(P), clean = ok(T);
    const far = T.ended || T.y > S.finish / 2, secs = T.ended ? T.time : T.time * S.finish / T.y;
    const off = far && Math.abs(secs - want) > want * DLEN.fit;
    if (off) gates = Math.max(8, Math.round(gates * want / secs));
    if (off && clean && fits++ < 6) continue;
    if (!clean) continue;
    if (!woods) return keep(k, S, order);
    const W = make(k, S.count, order, false, P);
    if (ok(ski(null, W))) return keep(k, W, order, P);
  }
}
export const dayOf = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();

export const passed = S => S.made + S.missed;
export const chancesLeft = S => Math.max(0, CHANCES + (S.warm || 0) - S.missed - S.falls);
