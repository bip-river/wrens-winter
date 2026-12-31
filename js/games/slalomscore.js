import { say } from './slalomwords.js';
import { feelOfHit } from './slalomimpact.js';
import { REAL, PITCH_SEEDS } from './slalomreal.js';
import { fmtNum, clamp } from '../core/util.js';
import { store, stats } from '../core/store.js';
import {
  BANKS, BANKS_MORE, BERM, CHANCES, REMIX, DAILY, DLEN, FLATS, GHOST_V, ICE, ICY, LANDED, PENALTY, POND, RUNS, RUN_LINE, SETTER, SIGS,
  SKIM, SLUSH, TIGHT, WALL, WIDE, allRuns, chancesLeft, courseLine, coursesOf, dayOf, grade, inPatch, lastCourse, signOf,
  layoutTag, likeOf, newCourse, newDaily, onFlat, passed, runOf, sigOf, specOf, timed,
  weekdayName, remixLight, remixHarder
} from './slalomhill.js';
import { follow, steer, step, total, under } from './slalomski.js';
import { GREATS, heldRound, footAt } from './slalomrace.js';
import { freed } from './slalombowl.js';
import { FULL, quiet, stored } from './slalombasins.js';
import { WALLS, leaped, unleaped } from './slalomwideopen.js';
import { HILL_NAME } from './slalomgranshill.js';
import { lost } from './slalomdawn.js';
import { MANY } from './slalomelk.js';
import { TURNS, kept, missed } from './slalomliftline.js';
import { OF as BIRCHES, stillBowed, whereBowed } from './slalomglade.js';
import { ALL as APPLES, hanging } from './slalomorchard.js';
import { LOGS, stood } from './slalomyard.js';
import { CRACKS, caught } from './slalomfloe.js';
import { BEDS, disturbed } from './slalommonkeys.js';
import { scraped } from './slalomwhite.js';
import { brushed } from './slalometna.js';
import { grazed } from './slalompolar.js';
import { SLEDS, struck } from './slalomroad.js';
import { buried } from './slalomgiants.js';
import { strayed } from './slalomreindeer.js';
import { broken, whole } from './slalompillows.js';
import { offTrain, wholeTrain } from './slalomtrain.js';
import { FIRES as WOLVES } from './slalomlongway.js';
import { RINGS, ringsOf, unlit } from './slalomridge.js';
import { MOST as WATERS, astray } from './slalombeavers.js';
import { SURGES, rode, unridden } from './slalombraids.js';
import { CREST_ROW, inARow, offCrest } from './slalomcliff.js';
import { FAR, longest, short } from './slalomlake.js';
import { JUMPS, cleared, clipped } from './slalomburn.js';
import { DRIFTS, SHEETS, bumped, slipped } from './slalomdunes.js';
import { NARROWS, keptLit, wentOut } from './slalommoonless.js';
import { lasted } from './slalomflowers.js';
import { worldAfresh, worldFrom, worldSpot, worldTape } from './slalomworlds.js';
import { planOf, tryTag } from './slalomrides.js';
import { BELLS } from './slalomseaboat.js';
import { LIGHTS, lightsOf } from './slalomglacier.js';
import { distOf, distText } from './slalommeasure.js';
import { job, need } from './slalomwork.js';
import { LAID } from './slalomlaid.js';

export function tally(S, ev, dt) {
  const T = S.tally || (S.tally = { touch: 0, wobble: 0, hard: 0, land: 0, zone: 0, hop: 0, edge: 0, stumble: 0, berms: [], forks: 0, narrow: 0, jumps: 0 });
  const at = k => ((T.at || (T.at = {}))[k] || (T.at[k] = [])).push([Math.round(S.x * 10) / 10, Math.round(S.y * 10) / 10]);
  const ticks = [];
  for (const e of ev) {
    if (e.pole) { T.touch++; at('touch'); }
    if (e.wobble) { T.wobble++; if (!e.grab) at('bump'); }
    if (e.grab) { T.grab = (T.grab || 0) + 1; at('grab'); }
    if (e.sink) { T.sink = (T.sink || 0) + 1; if (e.fall && e.fall.y0 != null) (T.sankIn || (T.sankIn = [])).push(e.fall.y0); }
    if (e.stumble) { T.stumble++; at('tree'); }
    if (e.edge) { T.edge++; at('edge'); }
    if (e.bridge) { T.bridges = (T.bridges || 0) + 1; if (e.narrow) { T.narrowBr = (T.narrowBr || 0) + 1; ticks.push('bridge'); } else at('wide'); }
    if (e.jump) { T.jumps++; if (e.crest) { T.hop++; (T.hopY || (T.hopY = [])).push(e.jump.y); ticks.push('crest'); } }
    if (e.land) { T.land++; if (e.zone) { T.zone++; ticks.push('zone'); } if (e.hard) { T.hard++; at('hard'); } }
    if (e.gate && e.made && e.gate.alt) {
      const ways = [e.gate, e.gate.alt, e.gate.alt2].filter(Boolean), nar = ways.reduce((a, b) => (b.w < a.w ? b : a));
      T.forks++; if (Math.abs(S.x - nar.x) <= nar.w / 2) { T.narrow++; ticks.push('fork'); } else at('fork');
    }
  }
  for (const p of S.ponds || []) {
    if (S.y <= p.y1 || (T.ponds || (T.ponds = [])).includes(p.y0)) continue;
    T.ponds.push(p.y0);
    if (!(T.sankIn || []).includes(p.y0)) { T.skim = (T.skim || 0) + 1; ticks.push('pond'); }
  }
  for (const k of ticks) ev.push({ tick: k });
  if (!(S.air > 0) && !S.down) {
    const on = under(S);
    if (on === 'berm') {
      const p = S.patches.find(q => q.kind === 'berm' && inPatch(q, S.x, S.y));
      if (p && !T.berms.includes(p.y)) { T.berms.push(p.y); ev.push({ bank: { x: p.x, y: p.y, side: p.side }, n: T.berms.length }); }
    }
  }
}
export const count = (S, k) => (S[k] || []).length;
const passedBy = (S, y) => y < S.y;
const times = (n, one, many) => (n === 1 ? one : many.replace('#', n));
const spots = (T, k) => ((T.at && T.at[k]) || []).map(([x, y]) => ({ k, x, y }));
const TOUCHED = (S, T) => (T.touch ? `You touched ${times(T.touch, 'a flag', '# flags')}.` : '');
const FELL = (S) => (S.falls ? `You fell ${times(S.falls, 'once', '# times')}.` : '');
const BRING_HOME = {
  text: 'Bring all twelve elk home', ok: S => !!S.world && S.world.n >= MANY,
  limits: { said: S => { const n = S.world ? S.world.n : MANY; return n < MANY ? `You brought ${n} of ${MANY} home. Turn early and round, and swing by any that stray.` : ''; }, slips: S => (S.world ? lost(S) : []) },
};
export const LIE = { most: 0.75 };
const heldFlat = S => (S.world ? GREATS.filter(b => heldRound(S, b.id) >= LIE.most) : []);
const LIE_FLAT = {
  text: 'Lie flat all the way round both great banks', ok: S => heldFlat(S).length === GREATS.length,
  every: { tick: 'great', count: S => [heldFlat(S).length, GREATS.length], said: (n, of) => (n ? `You lay flat round ${n} of ${of}.` : 'Hold her up just under the hay.'),
    slips: S => GREATS.filter(b => S.world && passedBy(S, b.y1) && heldRound(S, b.id) < LIE.most).map(b => ({ k: 'great', x: footAt(b, b.y0), y: b.y0 })) },
};
const rubbed = S => (S.world ? S.world.rubs || 0 : 0);
const CLEAR_OF_ROCK = {
  text: 'Slip through the gap without touching the rock', ok: S => !!S.world && !rubbed(S) && !!S.world.sun && !S.world.past,
  limits: { said: S => (S.world && S.world.past ? 'The boulder got there before you.' : rubbed(S) ? `You touched the rock ${times(rubbed(S), 'once', '# times')}.` : ''), slips: S => (S.world ? S.world.ev.filter(e => e[1] === 'rub').map(e => ({ k: 'rock', x: e[3], y: e[4] })) : []) },
};
export const LARCHES = { free: 36 };
const FREE_LARCHES = {
  text: `Set ${LARCHES.free} larches free`, ok: S => !!S.world && freed(S) >= LARCHES.free,
  limits: { said: S => (S.world && freed(S) ? `You set ${freed(S)} free.` : 'Swing wide beside them.'), slips: () => [] },
};
const LEAP_WALLS = {
  text: 'Leap all three walls', ok: S => !!S.world && leaped(S) >= WALLS.length,
  every: { tick: 'wall', count: S => [S.world ? leaped(S) : 0, WALLS.length], said: (n, of) => (n ? `You leaped ${n} of ${of}.` : 'Tap as you come to a wall.'), slips: unleaped },
};
const FRESH_SNOW = {
  text: 'Ski all four turns on the fresh snow', ok: S => !!S.world && kept(S) >= TURNS,
  every: { tick: 'fresh', count: S => [S.world ? kept(S) : 0, TURNS], said: (n, of) => (n ? `You kept to it for ${n} of ${of}.` : 'Keep to the ribbed snow behind the snowcat.'), slips: S => (S.world ? missed(S).map(e => ({ k: 'wide', x: e[2], y: e[3] })) : []) },
};
const FREE_BIRCHES = {
  text: `Set all ${BIRCHES} birches free`, ok: S => !!S.world && S.world.n >= BIRCHES,
  every: { tick: 'birch', count: S => [S.world ? S.world.n : 0, BIRCHES], said: (n, of, S) => { const at = S && whereBowed(S); return at ? `Still bowed: ${at}.` : `You set ${n} of ${of} free.`; }, slips: stillBowed },
};
const FREE_LOGS = {
  text: `Leap off all ${LOGS} logs`, ok: S => !!S.world && S.world.n >= LOGS && !!S.world.leapt,
  every: { tick: 'log', count: S => [S.world ? S.world.n : 0, LOGS], said: (n, of) => (n >= of ? 'All the logs were there: tap at the red edge to leap.' : n ? `You knocked ${n} of ${of} loose.` : 'Go through the flags in the rut, over the red wedge.'), slips: S => (S.world ? stood(S) : []) },
};
const UNTOUCHED = {
  text: 'Let none of it touch you', ok: S => !!S.world && !S.world.hits && !S.falls,
  limits: { said: S => { const W = S.world, n = k => W.ev.filter(e => e[1] === k).length; return [n('caught') ? `It swallowed you${n('caught') > 1 ? ` ${n('caught')} times` : ''}.` : '', n('block') ? `You ran into ${times(n('block'), 'a block', '# blocks')}.` : '', FELL(S)].filter(Boolean).join(' '); }, slips: S => S.world.ev.filter(e => ['caught', 'block'].includes(e[1])).map(e => ({ k: e[1] === 'block' ? 'block' : 'under', x: e.at(-2), y: e.at(-1) })) },
};
export const APPLES_HOME = 40;
const BRING_APPLES = {
  text: `Bring ${APPLES_HOME} of the ${APPLES} apples home`, ok: S => !!S.world && S.world.with >= APPLES_HOME,
  limits: { said: S => { const n = S.world ? S.world.with : 0; return n ? `You brought ${n}.` : 'Steer with your thumb in the air too, along each row.'; }, slips: S => (S.world ? hanging(S) : []) },
};
const GIANTS = 5, rounded = S => (S.world ? S.world.n || 0 : 0);
const RACE_EAGLE = {
  text: 'Beat the eagle to the finish', ok: S => !!S.world && S.world.row >= GIANTS,
  limits: { said: S => { const n = rounded(S); return !S.world || !S.world.leap ? '' : n >= GIANTS ? 'You fell, and it got away.' : n ? `You skied close by ${n} of the ${GIANTS} giants’ flags.` : 'Ski close by all five giants’ flags.'; }, slips: () => [] },
};
const EVERY_BELL = {
  text: 'Ring all seven bells behind the fishing boats', ok: S => !!S.world && !!S.world.ride && S.world.ride.boat && !S.world.panned && S.world.n >= BELLS.length,
  limits: { said: S => { const W = S.world; return !W || !W.ride ? '' : W.panned || !W.ride.boat ? 'The first one only takes you if you stay dry.' : W.n < BELLS.length ? `You rang ${W.n} of ${BELLS.length}.` : ''; }, slips: S => (S.world ? (S.world.sinks || []).map(([x, y]) => ({ k: 'sea', x, y })) : []) },
};
const WHOLE_EVENING = {
  text: 'Light ten towers and ramps', ok: S => !!S.world && lightsOf(S) >= LIGHTS.all,
  every: { tick: 'light', count: S => [S.world ? lightsOf(S) : 0, LIGHTS.all], said: (n, of) => `You lit ${n} of ${of}.`, slips: () => [] },
};
const WHOLE_TRAIN = {
  text: 'Ride the whole train without falling off', ok: S => !!S.world && wholeTrain(S),
  limits: { said: S => { const W = S.world; return !W || wholeTrain(S) ? '' : !offTrain(S).length ? 'You flew past it: tap at the edge.' : `You fell off ${times(offTrain(S).length, 'once', '# times')}.`; }, slips: S => (S.world ? offTrain(S) : []) },
};
const ON_THE_CRESTS = {
  text: 'Turn on ten crests in a row', ok: S => !!S.world && inARow(S) >= CREST_ROW,
  every: { tick: 'crest', count: S => [S.world ? Math.min(inARow(S), CREST_ROW) : 0, CREST_ROW], said: (n, of) => `Your best was ${n} in a row of ${of}.`, slips: S => (S.world ? offCrest(S) : []) },
};
const EVERY_RING = {
  text: 'Light all three rings on the narrow crest', ok: S => !!S.world && ringsOf(S) >= RINGS,
  every: { tick: 'ring', count: S => [S.world ? ringsOf(S) : 0, RINGS], said: (n, of) => (n ? `You lit ${n} of ${of}.` : 'Keep to the very top of it.'), slips: S => (S.world ? unlit(S) : []) },
};
const POWER_GEYSER = {
  text: 'Power the geyser with twelve pools and land dry', ok: S => !!S.world && stored(S.world) >= FULL && !!S.world.dry,
  limits: { said: S => { const n = S.world ? stored(S.world) : 0; return n < FULL ? `You had ${n || 'none'}.` : S.world.dry ? '' : 'You had them. Then stay over the deep blue.'; }, slips: S => (S.world ? quiet(S) : []) },
};
const ONE_FLIGHT = {
  text: `Fly ${FAR} meters in one leap`, ok: S => !!S.world && longest(S) >= FAR,
  limits: { said: S => { const n = S.world ? longest(S) : FAR; return n >= FAR ? '' : `Your longest was ${n}. Come in low, and up at the lip.`; }, slips: S => (S.world ? short(S) : []) },
};
const EVERY_WATER = {
  text: `Save all ${WATERS} waters`, ok: S => !!S.world && S.world.kept >= WATERS,
  every: { tick: 'water', count: S => [S.world ? S.world.kept : 0, WATERS], said: (n, of) => (n ? `You saved ${n} of ${of}.` : 'Race straight over the ice to break a dam, and cross it in one long turn to stop a leak.'), slips: S => (S.world ? astray(S) : []) },
};
const CLEAR_THE_TREES = {
  text: 'Clear both trees and the cliff cleanly', ok: S => !!S.world && cleared(S) >= JUMPS,
  every: { tick: 'trunk', count: S => [S.world ? cleared(S) : 0, JUMPS], said: (n, of) => (n ? `You cleared ${n} of ${of}. Tap just before it.` : 'Tap just before each one.'), slips: S => (S.world ? clipped(S) : []) },
};
const HARD_AND_SOFT = {
  text: `Wake all ${DRIFTS} drifts, crack no rippled snow through, and touch no camel`, ok: S => !!S.world && S.world.n >= DRIFTS + SHEETS && !bumped(S),
  every: {
    tick: 'dune', count: S => [S.world ? S.world.n + (S.ended && !bumped(S) ? 1 : 0) : 0, DRIFTS + SHEETS + 1], slips: S => (S.world ? slipped(S) : []),
    said: (n, of, S) => {
      if (!S || !S.world) return `${n} of ${of}.`;
      const left = DRIFTS - S.world.woke.filter(t => t != null).length, broke = SHEETS - S.world.slept.filter(Boolean).length, hits = bumped(S);
      const L = [left && `left ${left} ${left > 1 ? 'drifts' : 'drift'} asleep`, broke && `broke ${broke} rippled ${broke > 1 ? 'stretches' : 'stretch'}`, hits && times(hits, 'touched a camel', 'touched camels # times')].filter(Boolean);
      return `You ${L.slice(0, -1).join(', ')}${L.length > 1 ? ' and ' : ''}${L.at(-1)}.`;
    },
  },
};
const KEEP_LIGHT = {
  text: 'Keep your light through all ten sideways gates', ok: S => !!S.world && keptLit(S) >= NARROWS,
  every: { tick: 'glow', count: S => [S.world ? keptLit(S) : 0, NARROWS], said: (n, of) => (n ? `You kept it through ${n} of ${of}.` : 'It was out all the way. Aim early for each one.'), slips: S => (S.world ? wentOut(S) : []) },
};
const LAST_PATCH = {
  text: 'Ride the last patch all the way home', ok: S => !!S.world && lasted(S) === 100,
  limits: { said: S => (!S.world || lasted(S) === 100 ? '' : S.world.melt ? 'It melted on the way: gather the snow left in the shade.' : 'It went without you.'), slips: S => (S.world && S.world.melt ? [{ k: 'melt', x: S.world.p.x, y: S.world.melt }] : []) },
};
const ALL_PILLOWS = {
  text: 'Bounce the whole way, first pillow to last', ok: S => !!S.world && whole(S),
  limits: { said: S => { const W = S.world; return !W || whole(S) ? '' : W.best ? `Your best row was ${times(W.best, 'one pillow', '# pillows')}.` : 'You went round the first one: ski straight on to it.'; }, slips: S => (S.world ? broken(S) : []) },
};
const DODGE = {
  text: 'Ski round every pile of snow, with no falls', ok: S => !!S.world && !buried(S).length && !S.falls,
  limits: { said: S => { const n = S.world ? buried(S).length : 0; return [n ? `You hit ${times(n, 'one pile', '# piles')} of snow.` : '', FELL(S)].filter(Boolean).join(' '); }, slips: S => (S.world ? buried(S) : []) },
};
const WHOLE_PACK = {
  text: 'Call all seven wolves and touch no flag', ok: (S, T) => !!S.world && S.world.n >= WOLVES && !T.touch,
  limits: { said: (S, T) => [S.world && S.world.n < WOLVES ? `${S.world.n || 'None'} of ${WOLVES} wolves came.` : '', TOUCHED(S, T)].filter(Boolean).join(' '), slips: (S, T) => spots(T, 'touch') },
};
const BRING_STONES = {
  text: 'Bring 20 meteorites home', ok: S => !!S.world && S.world.load >= 20,
  limits: { said: S => { const n = S.world ? S.world.load : 0; return n < 20 ? `You brought ${n || 'none'}.` : ''; }, slips: () => [] },
};
const OVER_CRACKS = {
  text: 'Cross every crack clean', ok: S => !!S.world && S.world.crossed >= CRACKS && !S.world.slips,
  every: { tick: 'crack', count: S => [S.world ? S.world.crossed - S.world.slips : 0, CRACKS], said: (n, of) => (n >= of ? '' : `You crossed ${n} of ${of} clean: turn to cross each one head-on.`), slips: S => (S.world ? caught(S) : []) },
};
const LET_SLEEP = {
  text: 'Let every monkey sleep', ok: S => !!S.world && !S.world.woke,
  every: { tick: 'monkey', count: S => [S.world ? BEDS.length - S.world.woke : 0, BEDS.length], said: (n, of) => `They slept on in ${n || 'none'} of ${of} lanes: turn above each one, then keep still.`, slips: S => (S.world ? disturbed(S) : []) },
};
const NEVER_THE_STONES = {
  text: 'Never touch the stones', ok: S => !!S.world && !S.world.touched,
  limits: { said: S => (S.world && S.world.touched ? `You touched them ${times(S.world.touched, 'once', '# times')}.` : ''), slips: S => (S.world ? scraped(S) : []) },
};
const CLEAN_ROOF = {
  text: 'Never touch the edge of a hole', ok: S => !!S.world && !brushed(S).length,
  limits: { said: S => (S.world && brushed(S).length ? `You touched an edge ${times(brushed(S).length, 'once', '# times')}.` : ''), slips: S => (S.world ? brushed(S) : []) },
};
const TOUCH_NOTHING = {
  text: 'Touch no rock, and none of your own snow as it slides', ok: S => !!S.world && !grazed(S).length,
  limits: { said: S => { const n = S.world ? grazed(S) : [], rock = n.filter(q => q.k === 'rock').length, snow = n.length - rock; return [rock ? `You touched the rock ${times(rock, 'once', '# times')}.` : '', snow ? `Your own snow caught you ${times(snow, 'once', '# times')}.` : ''].filter(Boolean).join(' '); }, slips: S => (S.world ? grazed(S) : []) },
};
const ALL_SLEDS = {
  text: `Pass all ${['no', 'one', 'two', 'three', 'four', 'five'][SLEDS.length]} sleds`, ok: S => !!S.world && S.world.passed >= SLEDS.length,
  every: { tick: 'sled', count: S => [S.world ? S.world.passed : 0, SLEDS.length], said: (n, of, S) => `You passed ${n || 'none'} of ${of}${S && S.world && struck(S).length ? '. One you knock over doesn’t count.' : ': go by them on the inside of the bends.'}`, slips: S => (S.world ? struck(S) : []) },
};
const DRY_FEET = {
  text: 'Keep your feet dry', ok: S => !!S.world && !S.world.dips && !S.world.sunk,
  limits: { said: S => (S.world && (S.world.dips || S.world.sunk) ? `You were in the water ${times(S.world.dips + (S.world.sunk ? 1 : 0), 'once', '# times')}.` : ''), slips: S => (S.world ? S.world.ev.filter(e => e[1] === 'splash' || e[1] === 'hole').map(e => ({ k: 'wet', x: e[2], y: e[3] })) : []) },
};
const EVERY_WAVE = {
  text: 'Catch all seven waves as they draw back', ok: S => !!S.world && rode(S) >= SURGES.length,
  every: { tick: 'wave', count: S => [S.world ? rode(S) : 0, SURGES.length], said: (n, of) => (n ? `You caught ${n} of ${of}. Get into the pale water sooner.` : 'Ski into the pale water as it runs back to the crack.'), slips: S => (S.world ? unridden(S) : []) },
};
const WHOLE_HERD = {
  text: 'Bring all 28 reindeer home', ok: S => !!S.world && S.world.n >= 28,
  limits: { said: () => '', slips: S => (S.world ? strayed(S) : []) },
};
export const CHALLENGES = {
  open: LEAP_WALLS,
  birch: FREE_BIRCHES,
  rhythm: BRING_APPLES,
  lift: FRESH_SNOW,
  giant: LIE_FLAT,
  narrowing: CLEAR_OF_ROCK,
  larches: RACE_EAGLE,
  deep: FREE_LARCHES,
  lake: ONE_FLIGHT,
  tight: EVERY_WATER,
  yard: FREE_LOGS,
  dawn: BRING_HOME,
  reindeer: WHOLE_HERD,
  field: ALL_PILLOWS,
  giants: DODGE,
  fork3: BRING_STONES,
  rollers: POWER_GEYSER,
  floe: OVER_CRACKS,
  cornice: HARD_AND_SOFT,
  narrows: UNTOUCHED,
  kickers: WHOLE_TRAIN,
  moonless: KEEP_LIGHT,
  ridge: EVERY_RING,
  glacier: WHOLE_EVENING,
  delay: WHOLE_PACK,
  burn: CLEAR_THE_TREES,
  wall: ON_THE_CRESTS,
  white: NEVER_THE_STONES,
  etna: CLEAN_ROOF,
  polar: TOUCH_NOTHING,
  road: ALL_SLEDS,
  flowers: LAST_PATCH,
  monkeys: LET_SLEEP,
  sea: EVERY_BELL,
  melt: DRY_FEET,
  bridge: EVERY_WAVE,
};
export const challengeOf = S => S.mode === 'course' && !S.remix ? CHALLENGES[S.sig] || null : null;
export function challengeSlips(S) {
  if (S.practice || S.chalWon) return [];
  const c = challengeOf(S), T = S.tally || { berms: [] };
  if (!c || c.ok(S, T)) return [];
  const part = c.every || c.limits;
  return part ? part.slips(S, T).sort((a, b) => a.y - b.y) : [];
}
const counted = (S, c) => {
  if (!c) return '';
  const T = S.tally || { berms: [] };
  if (c.every) { const [n, of] = c.every.count(S, T); return n < of ? ' ' + c.every.said(n, of, S) : ''; }
  if (c.limits) { const w = c.limits.said(S, T); return w ? ' ' + w : ''; }
  return '';
};
export const challengeDone = S => { const c = challengeOf(S); return !!(c && S.ended && c.ok(S, S.tally || {})); };
export function nextGoal(S, s, ladder = false) {
  if (!timed(S)) return '';
  if (ladder) {
    const c = challengeOf(S);
    if (c && !s.challenge && !c.ok(S, S.tally || {})) return say('challengeNext', c.text.toLowerCase()) + counted(S, c);
    return (s.medal || 0) >= topMedal() ? say('allDone') : '';
  }
  const t = total(S), have = s.medal || 0, top = topMedal();
  if (S.missed && have < 3 && missedOut(S, 3) && t <= medalTime(S, 3)) return say('nextGoldClean');
  if (have < top && tooFew(S, have + 1) && t <= medalTime(S, have + 1)) return `Next: ${MEDALS[have + 1].toLowerCase()}. You were fast enough, so bring more of them home.`;
  if (S.missed) return say('nextGates', S.missed, Math.max(0, S.missed - (S.caught || 0)) * PENALTY);
  if (S.falls && !s.noFalls) return say('nextNoFalls');
  if (have === 3 && top === 4 && slowed(S) && !dirty(S) && t <= medalTime(S, 4)) return 'Next: Diamond. You were fast enough: now at full game speed (Settings).';
  if (have === 3 && top === 4 && dirty(S) && t <= medalTime(S, 4)) return 'Next: Diamond. You were fast enough, so do it again with every gate and no falls.';
  if (have < top) {
    const m = have + 1, gap = Math.round((t - medalTime(S, m)) * 10) / 10;
    if (gap > 0 && gap <= 3) return say('nextClose', MEDALS[m], gap.toFixed(1));
  }
  const c = challengeOf(S);
  if (c && !s.challenge && !c.ok(S, S.tally || {})) return `Next: ${c.text.toLowerCase()}.` + counted(S, c);
  if (have < top) return `Next: ${MEDALS[have + 1].toLowerCase()} at ${fmtRun(medalTime(S, have + 1))}.`;
  return say('allDone');
}
const OPEN_GOALS = [
  { id: 'gates', text: L => `Pass ${15 + 10 * L} gates in one run`, at: (S, T, L) => [S.made, 15 + 10 * L] },
  { id: 'row', text: L => `${8 + 4 * L} gates in a row`, at: (S, T, L) => [S.bestStreak, 8 + 4 * L] },
  { id: 'clean', text: L => `${10 + 5 * L} gates before your first miss or fall`, at: (S, T, L) => [S.firstSlip == null ? S.made : S.firstSlip, 10 + 5 * L] },
  { id: 'touch', text: L => `${10 + 5 * L} gates without touching a flag`, at: (S, T, L) => [S.firstTouch == null ? S.made : S.firstTouch, 10 + 5 * L] },
  { id: 'jumps', text: L => `Fly ${1 + L} times in one run`, at: (S, T, L) => [T.jumps || 0, 1 + L], from: 3 },
  { id: 'banks', text: L => `Ride ${1 + L} banks in one run`, at: (S, T, L) => [T.berms.length, 1 + L], from: 2 },
];
export function openGoals(level) {
  const pool = OPEN_GOALS.filter(g => !(g.from > level));
  return [0, 1, 2].map(i => pool[(level + i) % pool.length]).map(g => ({ id: g.id, text: g.text(level) }));
}
export const openGoalAt = (S, id, level) => { const g = OPEN_GOALS.find(q => q.id === id); if (!g) return 0; const [v, n] = g.at(S, S.tally || { berms: [] }, level); return clamp(v / n, 0, 1); };
export const openGoalMet = (S, id, level) => openGoalAt(S, id, level) >= 1;

const pars = new Map();
export const remixTag = S => S && S.remix ? 'r' + JSON.stringify([true, 'same', REMIX.wide, REMIX.fast, REMIX.by, REMIX.cap, REMIX.light, REMIX.byRun]) : '';
const parKey = S => S.mode + ':' + (S.mode === 'daily' ? S.day + JSON.stringify(DLEN) : S.course) + remixTag(S) + tryTag(S) + JSON.stringify([WALL, FLATS, SLUSH, POND, SETTER, ICE, BANKS, LANDED, BANKS_MORE, BERM, ICY, SKIM, REAL.pitch, REAL.skid, PITCH_SEEDS[S.course] || 0]);
const PIECE = 40;
export const again = S => (S.mode === 'daily' ? newDaily(S.day) : newCourse(S.course, !!S.remix));
const freshOf = again;
function* parSteps(S) {
  const key = parKey(S);
  if (pars.has(key)) return pars.get(key);
  const T = freshOf(S);
  for (let i = 0; i < 60 * 300 && !T.ended; i++) { steer(T, follow(T)); step(T, 1 / 60); if (i % PIECE === PIECE - 1) yield; }
  pars.set(key, total(T));
  return pars.get(key);
}
const finish = it => { let r; do r = it.next(); while (!r.done); return r.value; };
export function par(S) {
  const key = parKey(S);
  if (!pars.has(key)) finish(parSteps(S));
  return pars.get(key);
}
export const STILL = { marg: 1.2, lead: 0.55, tau: 0.18 };
export const STILLS = [[1.2, 0.55, 0.18], [1.8, 0.45, 0.25], [1.5, 0.5, 0.22], [1.2, 0.4, 0.3], [1.0, 0.6, 0.15], [0.8, 0.65, 0.12], [0.6, 0.7, 0.1]];
export function stillAim(S) {
  const g = S.gates[S.next], p0 = S.gates[S.next - 1], st = S.still || (S.still = { tx: S.x, at: S.x });
  if (!g || g.kind === 'closed' || (p0 && p0.kind === 'closed') || (S.flats && S.flats.length && onFlat(S, S.y + S.speed * 0.3))) { st.tx = st.at = follow(S); return st.at; }
  const P = S.stillHow || [STILL.marg, STILL.lead, STILL.tau], m = P[0], win = q => q.kind === 'closed' ? null : q.kind === 'single' ? (q.pass > 0 ? [q.pole + 1 + m, WIDE] : [0, q.pole - 1 - m]) : [q.x - q.w / 2 + m, q.x + q.w / 2 - m];
  const [a, b] = win(g), ahead = (g.y - S.y) / Math.max(10, S.speed);
  if ((st.tx < a || st.tx > b) && ahead < P[1] + 0.6) {
    let lo = -1e9, hi = 1e9;
    for (let i = S.next; i < S.gates.length; i++) {
      const w = win(S.gates[i]); if (!w) break;
      const L = Math.max(lo, w[0]), H = Math.min(hi, w[1]); if (L > H) break; lo = L; hi = H;
    }
    st.tx = clamp(st.tx, lo, hi);
  }
  st.at += (st.tx - st.at) * Math.min(1, (1 / 60) / P[2]);
  return st.at;
}
const fasts = new Map();
const fastKey = S => S.mode + ':' + (S.mode === 'daily' ? S.day + JSON.stringify(DLEN) : S.course) + remixTag(S) + tryTag(S) + JSON.stringify([WALL, FLATS, SLUSH, POND, SETTER, TIGHT, STILLS, ICE, BANKS, LANDED, BANKS_MORE, BERM, ICY, SKIM, REAL.pitch, REAL.skid, PITCH_SEEDS[S.course] || 0]);
function* fastSteps(S) {
  const key = fastKey(S);
  if (fasts.has(key)) return fasts.get(key);
  let best = yield* parSteps(S);
  for (const how of ['tight', ...STILLS]) {
    const T = freshOf(S);
    if (how === 'tight') T.tight = true; else T.stillHow = how;
    for (let i = 0; i < 60 * 300 && !T.ended; i++) { steer(T, how === 'tight' ? follow(T) : stillAim(T)); step(T, 1 / 60); if (i % PIECE === PIECE - 1) yield; }
    if (T.ended && !T.missed && !T.falls) best = Math.min(best, total(T));
  }
  for (const way of (planOf(S) || {}).ways || []) {
    const T = freshOf(S); if (!T.world) break;
    T.world.line = way;
    for (let i = 0; i < 60 * 300 && !T.ended; i++) { steer(T, follow(T)); step(T, 1 / 60); if (i % PIECE === PIECE - 1) yield; }
    if (T.ended && !T.missed && !T.falls) best = Math.min(best, total(T));
  }
  fasts.set(key, best);
  return best;
}
export function fastest(S) {
  const key = fastKey(S);
  if (!fasts.has(key)) { need('medals:' + key); if (!fasts.has(key)) finish(fastSteps(S)); }
  return fasts.get(key);
}
export function laidTimes() { for (const [k, q] of Object.entries(LAID)) { const S = { mode: 'course', course: parseInt(k, 10), remix: k.endsWith('r') }; pars.set(parKey(S), q.par); fasts.set(fastKey(S), q.fast); } }
export const forgetMedals = () => { pars.clear(); fasts.clear(); };
export function warmMedals(S, pri = 1e7) {
  if (!S || !((S.mode === 'course' && S.course >= 1 && S.course <= lastCourse()) || (S.mode === 'daily' && S.day > 0))) return;
  const key = fastKey(S);
  if (!fasts.has(key)) { const T = { mode: S.mode, course: S.course, day: S.day, ...(S.remix ? { remix: true } : {}) }; job('medals:' + key, () => fastSteps(T), pri); }
}
export const MEDALS = ['', 'Bronze', 'Silver', 'Gold', 'Diamond'];
const MARGIN = [0, 8, 3.5, 1];
const GENTLE = [0, 14, 7, 2.5];
const own = S => (planOf(S) || {}).over;
const marginOf = (S, m) => {
  if (S.mode === 'course' && S.course <= 2 && !S.remix) return GENTLE[m];
  if (S.mode === 'daily' && DLEN.grow) return dailyMargin(S, m) * Math.max(1, 1 + DLEN.grow * (par(S) / DLEN.ref - 1));
  if (m === 3 && S.mode === 'daily' && S.gold != null) return S.gold;
  if (own(S)?.[m] != null) return own(S)[m];
  return m === 3 && S.mode === 'course' && specOf(S.course).gold != null ? specOf(S.course).gold : MARGIN[m];
};
const dailyMargin = (S, m) => (m === 3 && S.gold != null ? S.gold : MARGIN[m]);
export const topMedal = () => 4;
const diamondAt = S => {
  if (own(S)?.[4] != null) return par(S) + own(S)[4];
  const gold = par(S) + marginOf(S, 3), f = fastest(S), half = gold - SETTER.dpos * (gold - f);
  return Math.max(f + SETTER.dfloor, Math.min(half, f * (1 + SETTER.dshare), gold - SETTER.dunder));
};
export const medalTime = (S, m) => Math.round((m === 4 ? diamondAt(S) : par(S) + marginOf(S, m)) * 100) / 100;
const dirty = S => !!(S.missed || S.falls);
export const CLEAN = { gates: 3 };
export const tooFew = (S, m) => !!(S.world && S.world.need) && S.world.n < S.world.need[m];
export const tooWord = (S, m) => { const n = S.world && S.world.need ? S.world.need[m] : 0; return n ? `${n} home` : ''; };
export const missedOut = (S, m) => (m >= CLEAN.gates && S.missed > 0) || tooFew(S, m);
export const medal = (S, time) => time == null ? 0 : [4, 3, 2, 1].filter(m => m <= topMedal() && !(m === 4 && (dirty(S) || slowed(S))) && !missedOut(S, m)).find(m => time <= medalTime(S, m)) || 0;


export function valid(S) {
  return !!S && (S.mode === 'open' || (S.mode === 'daily' && S.day > 0 && S.finish > 0) || (S.mode === 'course' && S.course >= 1 && S.course <= lastCourse() && S.finish > 0)) &&
    Array.isArray(S.gates) && Array.isArray(S.obs) && !!S.gen && Number.isFinite(S.x) && Number.isFinite(S.y) && Number.isFinite(S.time);
}

export const FLASH_FOR = 1.2;
export const MISS_FOR = 1.5;
export const missShows = (S, missAt) => timed(S) && missAt != null && !S.ended && S.time - missAt < FLASH_FOR;
export function clockText(S, missAt = null) {
  if (timed(S)) return missShows(S, missAt) ? `+${PENALTY} s` : fmtRun(Math.floor(total(S) * 10) / 10).slice(0, -1);
  if (S.free) return `${Math.floor(S.time / 60)}:${String(Math.floor(S.time % 60)).padStart(2, '0')}`;
  const left = chancesLeft(S);
  return distText(distOf(S)) + '  ' + '\u25cf'.repeat(left) + '\u25cb'.repeat(Math.max(0, CHANCES - left));
}
export const MAP = { text: 13 };
export const VIBE = { wait: 0.15 };
export function feelsOf(events) {
  const out = [];
  const hits = events.filter(e => e.hit);
  if (hits.length) {
    const rankOf = h => ['fall', 'stumble', 'wobble', 'bend', 'glance'].indexOf(h.outcome);
    const h = hits.map(e => e.hit).sort((a, b) => rankOf(a) - rankOf(b))[0];
    const pattern = feelOfHit(h);
    if (pattern) return [{ feel: h.outcome === 'fall' ? 'heavy' : h.outcome === 'stumble' ? 'rigid' : h.outcome === 'wobble' ? 'medium' : 'light', pattern }];
  }
  for (const e of events) {
    if (e.gate && e.made) out.push(e.last ? 'success' : e.streak && e.streak % 5 === 0 ? 'medium' : 'light');
    if (e.fall) out.push('heavy');
    else if (e.pole || e.sign) out.push('rigid');
    if (e.land && (e.zone || e.hard)) out.push(e.hard ? 'heavy' : 'medium');
    if (e.thump) out.push(e.thump > 45 ? 'medium' : 'soft');
    if (e.stumble || e.edge) out.push('rigid');
    if (e.skate) out.push('select');
    if (e.ghost) out.push('medium');
    if (e.whoosh > 0.5) out.push('soft');
    if (e.finish) out.push('success');
  }
  const rank = ['heavy', 'success', 'rigid', 'medium', 'warning', 'light', 'soft', 'select'];
  return out.sort((a, b) => rank.indexOf(a.feel || a) - rank.indexOf(b.feel || b));
}
export function thingY(S) {
  if (S.world) return worldSpot(S);
  if ((S.roofs || []).length) return S.roofs[0].y0 - S.roofs[0].drift;
  const ys = [];
  const add = (arr, f) => { for (const q of arr || []) { const y = f(q); if (y != null && y > 20) { ys.push(y); break; } } };
  add(S.patches, p => p.y - p.ry); add(S.ramps, r => r.y - 8); add(S.crests, c => c.y); add(S.cornices, c => c.y);
  add(S.ridges, r => r.y0); add(S.creeks, c => c.y); add(S.walls, w => w.y0); add(S.flats, w => w.y0);
  add(S.slush, w => w.y0); add(S.ponds, w => w.y0); add(S.gusts, b => b.y0); add(S.pipes, p => p.y0); add(S.powders, w => w.y0);
  add(S.gates, g => (g.delay || g.alt || g.kind === 'single' || g.mound ? g.y - 20 : null));
  add(S.obs, o => (o.kind === 'tower' || o.lane ? o.y - 10 : null));
  return ys.length ? Math.min(...ys) : null;
}
export function fmtRun(t) {
  if (t == null) return '–';
  const c = Math.round(t * 100), m = Math.floor(c / 6000), s = Math.floor(c / 100) % 60, h = c % 100;
  return `${m}:${String(s).padStart(2, '0')}.${String(h).padStart(2, '0')}`;
}


export const courseKey = n => 'slalom-c' + n + layoutTag(n);
export const keyOf = (mode, course, remix = false) => (mode === 'course' ? courseKey(course) + (remix ? 'r' : '') : mode === 'daily' ? 'slalom-daily' : 'slalom-open');
export const courseName = course => SIGS[sigOf(course)].name;
export const remixName = course => courseName(course) + ' remix';
export const nameOf = (mode, course, remix = false) => (mode === 'course' ? (remix ? remixName(course) : courseName(course)) : mode === 'daily' ? 'Today’s course' : 'Open hill');
export const listOf = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
export const dateOf = day => new Date(Math.floor(day / 10000), Math.floor(day / 100) % 100 - 1, day % 100).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
const dateAt = day => new Date(Math.floor(day / 10000), Math.floor(day / 100) % 100 - 1, day % 100);
const dayNum = d => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
export function weekOf(day) {
  const d = dateAt(day), mon = (d.getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => dayNum(new Date(d.getFullYear(), d.getMonth(), d.getDate() - mon + i)));
}
export function weekKept(s, day) {
  const days = weekOf(day), was = (s && s.week) || {}, out = {};
  for (const d of days) if (was[d] != null) out[d] = was[d];
  const p = s && s.prev; if (p && days.includes(p.day) && out[p.day] == null) out[p.day] = p.medal || 0;
  return out;
}

export function dailyStats(day = dayOf()) {
  const s = stats.get('slalom-daily');
  if (s.day === day && (s.v || 1) === DAILY.v) return s;
  const same = s.day === day;
  const prev = !same && s.day && s.bestTime != null ? { day: s.day, time: s.bestTime, medal: s.medal || 0 } : s.prev || null;
  const week = weekKept({ week: s.week, prev }, day);
  return { played: 0, won: 0, streak: 0, bestStreak: 0, bestTime: null, bestScore: null, day, v: DAILY.v, days: s.days || 0, medals: s.medals || 0,
    ...(prev ? { prev } : {}), ...(Object.keys(week).length ? { week } : {}), ...(same && s.bestTime != null ? { counted: true } : {}), ...(same && s.medal ? { medaled: true } : {}) };
}
export const statsOf = (mode, course, remix = false) => (mode === 'daily' ? dailyStats() : stats.get(keyOf(mode, course, remix)));
export const remixOpen = n => n >= 1 && n <= lastCourse() && (stats.get(courseKey(n)).medal || 0) >= 3;
const LIGHT_WORDS = { night: 'at night', dusk: 'at dusk', dawn: 'at first light', nightfall: 'into the night' };
export function remixWords(n) {
  const own = specOf(n).light || null, light = remixLight(n), h = remixHarder(n), out = [];
  out.push('mirrored');
  if (light !== own) out.push(light ? LIGHT_WORDS[light] || 'in other light' : 'by day');
  if (h.wide < 0.97) out.push('tighter gates'); else if (h.wide > 1.03) out.push('wider gates');
  if (h.fast >= 0.5) out.push('a touch faster');
  const t = listOf(out);
  return t ? t[0].toUpperCase() + t.slice(1) + '.' : 'The same course.';
}
export const goalsMet = s => [!!(s.allGates || s.clean), !!(s.noFalls || s.clean), (s.medal || 0) >= 3, !!s.challenge];
const NEED = [5, 6, 4, 1];
const WAITS = [null, 0, 1, 2, 3, 1, 1];
export const before = r => WAITS[r] ?? 1;
export const needFor = r => NEED[before(r)];
const doneBy = (s, w) => (s.medal || 0) >= 1 || (w.won || 0) > 0;
const wasOf = n => (courseKey(n) === 'slalom-c' + n ? {} : stats.get('slalom-c' + n));
const staysOpen = r => { const k = store.get('runs:open', []); return Array.isArray(k) && k.includes(r); };
export function runOpen(r, get = n => stats.get(courseKey(n)), was = wasOf) {
  if (r <= 0 || staysOpen(r)) return true;
  const done = n => doneBy(get(n), was(n));
  return coursesOf(before(r)).filter(done).length >= needFor(r) || coursesOf(r).some(n => (get(n).played || 0) > 0 || (was(n).played || 0) > 0);
}
export const lastOfLine = n => courseLine().at(-1) === n;
export function lockWhy(r, get = n => stats.get(courseKey(n)), was = wasOf) {
  const b = before(r), name = RUNS[b];
  const all = coursesOf(b).length, need = needFor(r), left = need - coursesOf(b).filter(n => doneBy(get(n), was(n))).length;
  return left >= need ? (need < all ? `Bronze on any ${need === 1 ? '' : need + ' '}${name} course${need === 1 ? '' : 's'} to open` : `Bronze on every ${name} course to open`) : `Bronze on ${left} more ${name} course${left === 1 ? '' : 's'} to open`;
}
export const runWord = r => (r < RUNS.length ? 'the ' + RUNS[r] + ' run' : allRuns()[r]);
export function nextCourse(n) {
  if (!(n >= 1)) return null;
  const r = runOf(n), list = coursesOf(r), i = list.indexOf(n);
  if (i < 0) return null;
  if (r === 2 && runOpen(3) && coursesOf(3).every(c => !(statsOf('course', c).played > 0))) return coursesOf(3)[0];
  if (i < list.length - 1) return runOpen(r) ? list[i + 1] : null;
  const on = RUN_LINE.slice(RUN_LINE.indexOf(r) + 1), to = r < 3 ? on.slice(0, 1).find(q => runOpen(q)) : on.find(q => runOpen(q));
  return to == null ? null : coursesOf(to)[0];
}
export function mapSigns(here = {}) {
  const out = [{ id: 'hill', run: 'hill', name: HILL_NAME, runName: 'For practice', open: true, medal: 0, goals: null, best: 'For practice', here: !!here.hill }];
  allRuns().forEach((runName, r) => {
    const ns = coursesOf(r);
    if (!ns.length) return;
    const open = runOpen(r), why = open ? '' : lockWhy(r);
    ns.forEach((n, k) => {
      const s = stats.get(courseKey(n)), met = goalsMet(s);
      const x = remixOpen(n) ? stats.get(keyOf('course', n, true)) : null;
      out.push({ id: n, run: r, k, n: ns.length, name: courseName(n), runName: r < RUNS.length ? runName + ' run' : runName, open, why, ...(signOf(n) !== r ? { sign: signOf(n), signName: RUNS[signOf(n)] } : {}),
        medal: s.medal || 0, goals: s.won > 0 ? [met.filter(Boolean).length, met.length] : null, best: s.bestTime != null ? fmtRun(s.bestTime) : '',
        here: here.mode === 'course' && here.course === n && !here.hill, onRemix: !!here.remix,
        ...(x ? { rx: { medal: x.medal || 0, best: x.bestTime != null ? fmtRun(x.bestTime) : '' } } : {}) });
    });
  });
  const o = stats.get('slalom-open'), d = dailyStats(), today = dayOf(), like = likeOf(today);
  if (DAILY.on) out.push({ id: 'daily', run: 'daily', name: 'Today’s course', runName: like != null ? `${weekdayName(today)}: like ${RUNS[like]}` : dateOf(today), open: true, medal: d.medal || 0, goals: null,
    best: d.bestTime == null ? (like != null ? `Like ${RUNS[like]}` : dateOf(today)) : fmtRun(d.bestTime), here: here.mode === 'daily', ...(like != null ? { like } : {}) });
  out.push({ id: 'open', run: 'open', name: 'Open hill', runName: 'Never ends', open: true, medal: 0, goals: null,
    best: o.bestScore == null ? 'Never ends' : `${fmtNum(o.bestScore)} gates`, here: here.mode === 'open' });
  return out;
}
export const GHOST_STEP = 0.1;
export const GHOST_NEAR = 20;
const GHOST_FADE = 8;
export const GHOST_TAIL = 0.7;
export const QUICK = { each: 0.75, go: 0.28 };
export const TRIES = { count: 3, alpha: 0.3 };
export const ASSIST = { speeds: [1, 0.9, 0.8, 0.7] };
export const assistSpeed = () => { const v = +store.get('opt:slalom:speed', 1); return ASSIST.speeds.includes(v) ? v : 1; };
export const slowed = S => (S.assist || 1) < 1;
export const SLOWER = { after: 3, speed: 0.8, part: 1 / 3 };
const saidNo = () => { const k = store.get('opt:slalom:slower', []); return Array.isArray(k) ? k : []; };
export const slowerOn = n => { const s = stats.get(courseKey(n)); return assistSpeed() === 1 && !(s.medal > 0) && s.slower > 0 && s.slower < 1 ? s.slower : 0; };
export function setSlower(n, v) {
  const { slower, ...s } = stats.get(courseKey(n)), no = saidNo().filter(c => c !== n);
  if (v > 0 || slower != null) stats.put(courseKey(n), v > 0 ? { ...s, slower: v } : s);
  store.set('opt:slalom:slower', v === 0 ? [...no, n] : no);
}
export const asksSlower = (S, s) => S.mode === 'course' && !S.remix && !S.practice && !slowed(S) && !(s.medal > 0) && (s.tries || 0) >= SLOWER.after && !saidNo().includes(S.course);
export const triedAt = (S, s) => (S.ended || S.made >= S.gates.length * SLOWER.part ? (s.tries ?? s.won ?? 0) + 1 : s.tries ?? s.won ?? 0);
export const speedOn = (mode, n, remix = false) => (mode === 'course' && !remix && slowerOn(n)) || assistSpeed();
export const HINT_LINES = ['off', 'slip', 'always'];
export const hintLine = () => { const v = store.get('opt:slalom:hint', 'slip'); return HINT_LINES.includes(v) ? v : 'slip'; };
export const VIEW = { ahead: 0.06, ease: 3, streaks: 0.6 };
export const speedShare = S => { const gr = S && S.gates && S.gates.length ? grade(S, S.mode === 'open' ? (S.from || 0) + passed(S) : Math.min(passed(S), S.gates.length - 1)) : null; return gr && gr.speed ? clamp(S.speed / gr.speed, 0, 1.2) : 0; };
export const GAPS = { flip: 3, hold: 2.2 };
export function gapShows(i, n, v, last, was, G = GAPS) {
  if (n < 4) return i === n - 1;
  const marks = [0.25, 0.5, 0.75].map(f => Math.round(f * n) - 1);
  if (marks.includes(i)) return true;
  return G.flip > 0 && last >= 0 && was != null && i - last >= G.flip && Math.abs(v) >= 0.1 && Math.sign(v) !== Math.sign(was) && Math.abs(was) >= 0.1;
}

export const PACE_MODES = [['next', 'Medal'], ['best', 'Best'], ['off', 'Off']];
export const paceMode = () => {
  const v = store.get('opt:slalom:ghost', true);
  if (v === false || v === 'off') return 'off';
  return v === 'best' ? 'best' : 'next';
};
const paces = new Map();
export function paceGhost(S, m = 3) {
  const key = S.mode + ':' + (S.mode === 'daily' ? S.day + JSON.stringify(DLEN) : S.course) + remixTag(S) + ':' + m + JSON.stringify([BANKS_MORE, BERM, ICY, SKIM, REAL.pitch, REAL.skid]);
  if (!paces.has(key)) {
    const T = again(S), xs = [], ys = [];
    for (let i = 0; i < 60 * 300 && !T.ended; i++) { if (i % 3 === 0) { xs.push(T.x); ys.push(T.y); } steer(T, follow(T)); step(T, 1 / 60); }
    xs.push(T.x); ys.push(T.y);
    const time = medalTime(S, m), k = T.time / (time + T.time - total(T)), x = [], y = [];
    for (let i = 0; i * GHOST_STEP * k * 20 < xs.length - 1; i++) {
      const f = i * GHOST_STEP * k * 20, j = Math.floor(f), u = f - j;
      x.push(Math.round((xs[j] + (xs[j + 1] - xs[j]) * u) * 10) / 10); y.push(Math.round((ys[j] + (ys[j + 1] - ys[j]) * u) * 10) / 10);
    }
    paces.set(key, { time, pace: m, day: S.day || 0, x, y, ...(T.world ? { w: worldTape(T) } : {}) });
  }
  return paces.get(key);
}
export const PRACTICE_START = { lead: 1.2, roll: 1 };
export function practiceRun(S0, k) {
  const T = again(S0);
  k = clamp(k | 0, 1, T.gates.length); if (T.world) k = worldFrom(T, k);
  for (let i = 0; i < 60 * 300 && T.next < k - 1 && !T.ended; i++) { steer(T, follow(T)); step(T, 1 / 60); }
  for (let i = 0; i < 120 && T.air > 0 && T.flight && T.flight.pipe; i++) { steer(T, follow(T)); step(T, 1 / 60); }
  for (let i = 0; i < 30 && T.world && !T.world.on && T.air > 0 && T.air < 0.5; i++) { steer(T, follow(T)); step(T, 1 / 60); }
  const t0 = T.time, back = o => {
    if (Array.isArray(o)) { for (const q of o) if (q && typeof q === 'object') back(q); return; }
    for (const [key, v] of Object.entries(o)) {
      if (typeof v === 'number' && (key === 'at' || (o === T ? /At$|^faT$/.test(key) : o === T.sk && (key === 't' || key === 'last')))) o[key] = v - t0;
      else if (v && typeof v === 'object' && key !== 'gen') back(v);
    }
  };
  back(T);
  Object.assign(T, { time: 0, made: k - 1, missed: 0, falls: 0, streak: 0, bestStreak: 0, touched: 0, bonus: 0, flow: 0, started: false, ended: false, practice: k });
  delete T.tally;
  if (T.world) worldAfresh(T, S0);
  if (PRACTICE_START.lead > 0) T.lead = PRACTICE_START.lead;
  if (PRACTICE_START.roll < 1) T.speed *= PRACTICE_START.roll;
  return T;
}
export const SPOT_THING = { road: 'snowplow', open: 'last wall', birch: 'fallen birch', rhythm: 'halfpipe', larches: 'eagle', deep: 'open bowl', glacier: 'long crack', dawn: 'herd', lake: 'wall of ice', yard: 'leap', tight: 'last dam', field: 'great pillow', giants: 'giant’s back', fork3: 'gap in the rock', rollers: 'geyser', floe: 'tipping plates', cornice: 'great face', kickers: 'train', moonless: 'narrows', melt: 'great blue hole', ridge: 'leap', delay: 'last lamp', bridge: 'long wave', burn: 'cliff', wall: 'great leap', flowers: 'last patch', monkeys: 'snowball', reindeer: 'pen', sea: 'sea', narrows: 'last blocks', white: 'bare tops', lift: 'roof', giant: 'Great Bank', narrowing: 'boulder', etna: 'leap', polar: 'gap in the ice' };
export const SPOTS = { before: 1, last: 4, most: 3 };
export const lastStretch = S => { const n = S.gates.length; return n > SPOTS.last + 2 && S.gates[n - 1].y - S.gates[n - 1 - SPOTS.last].y < S.gates[n - 1].y * 0.5; };
export const gateIndexAt = (S, y) => { const i = S.gates.findIndex(g => g.y >= y); return i < 0 ? S.gates.length : i + 1; };
export function spotsOf(S, falls = []) {
  const n = S.gates.length, out = [], from = g => { const k = clamp(g - SPOTS.before, 1, n); return S.world ? worldFrom(S, k) : k; };
  const add = (label, k, why) => { if (!out.some(q => q.k === k)) out.push({ label, k, why }); };
  const miss = S.gates.findIndex(g => g.state === 2);
  if (miss >= 0) add('Where you missed', from(miss + 1), 'miss');
  if (falls.length) add('Where you fell', from(gateIndexAt(S, falls[0].y)), 'fall');
  const sig = S.mode === 'course' ? sigOf(S.course) : null, ty = sig && SPOT_THING[sig] ? thingY(S) : null;
  if (ty != null) add('The ' + SPOT_THING[sig], from(gateIndexAt(S, ty)), 'thing');
  if (lastStretch(S)) add('The last stretch', from(n - SPOTS.last + 1), 'last');
  return out.slice(0, SPOTS.most);
}

export function ghostPlace(G, time) {
  if (!G || !G.x || !G.x.length || time < 0) return null;
  const f = time / GHOST_STEP, i = Math.floor(f), n = G.x.length - 1;
  if (i >= n) return null;
  const u = f - i;
  return { x: G.x[i] + (G.x[i + 1] - G.x[i]) * u, y: G.y[i] + (G.y[i + 1] - G.y[i]) * u, lean: (G.x[i + 1] - G.x[i]) / Math.max(0.5, G.y[i + 1] - G.y[i]) };
}
export const ghostShown = (p, y) => (p ? clamp(1 - (Math.abs(p.y - y) - GHOST_NEAR) / GHOST_FADE, 0, 1) : 0);
export function ghostTimeAt(G, y) {
  if (!G || !G.y) return null;
  for (let i = 1; i < G.y.length; i++) {
    if (G.y[i] >= y) return (i - 1 + clamp((y - G.y[i - 1]) / ((G.y[i] - G.y[i - 1]) || 1), 0, 1)) * GHOST_STEP;
  }
  return null;
}
export const sameDaily = (kept, S) => kept.day === S.day && (kept.v || 1) === DAILY.v;
export const runKey = S => S.mode + ':' + (S.mode === 'daily' ? S.day : S.course) + (S.remix ? 'r' : '');
export const ghostKeyOf = S => 'slalom:ghost:' + (S.mode === 'daily' ? 'daily' : 'c' + S.course + (GHOST_V[S.course] ? 'v' + GHOST_V[S.course] : '') + layoutTag(S.course) + (S.remix ? 'r' : ''));
export function sweepGhosts(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return [];
  const NS = 'slalom:', live = new Set([ghostKeyOf({ mode: 'daily' })]);
  for (let n = 1; n <= lastCourse(); n++) { live.add(ghostKeyOf({ mode: 'course', course: n })); live.add(ghostKeyOf({ mode: 'course', course: n, remix: true })); }
  const gone = [];
  try {
    for (let i = 0; i < storage.length; i++) {
      const k = storage.key(i);
      if (k && k.startsWith(NS + 'slalom:ghost:') && !live.has(k.slice(NS.length))) gone.push(k);
    }
    for (const k of gone) storage.removeItem(k);
  } catch {  }
  return gone;
}

const UPGRADES = [
  st => st.removeItem('slalom:opt:slalom:skier'),
  st => {
    for (let n = 1; n <= 32; n++) if (![3, 4, 14, 30].includes(n)) for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(n) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s && s.bestTime != null) st.setItem(k, JSON.stringify({ ...s, bestTime: null }));
    }
  },
  st => {
    for (const n of [3, 8, 12, 18, 24]) for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(n) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s && s.bestTime != null) st.setItem(k, JSON.stringify({ ...s, bestTime: null }));
    }
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(12) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s && s.bestTime != null) st.setItem(k, JSON.stringify({ ...s, bestTime: null }));
    }
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(4) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s && s.bestTime != null) st.setItem(k, JSON.stringify({ ...s, bestTime: null }));
    }
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(5) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s && s.bestTime != null) st.setItem(k, JSON.stringify({ ...s, bestTime: null }));
    }
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(6) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s && s.bestTime != null) st.setItem(k, JSON.stringify({ ...s, bestTime: null }));
    }
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(7) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c7' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c7');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(14) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c14' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c14');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(19) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c19' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c19');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(8) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c8' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c8');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(31) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c31' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c31');
  },
  st => {
    for (const n of [7, 8, 14, 19, 31]) {
      for (const x of ['', 'r']) {
        const k = 'slalom:stats:' + courseKey(n) + x, s = JSON.parse(st.getItem(k) || 'null');
        if (s && s.bestTime != null) st.setItem(k, JSON.stringify({ ...s, bestTime: null }));
        st.removeItem('slalom:slalom:stretch:c' + n + x + ':4');
      }
      st.removeItem('slalom:slalom:line:c' + n);
    }
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(2) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c2' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c2');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(6) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c6' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c6');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(21) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c21' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c21');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(7) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c7' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c7');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(29) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c29' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c29');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(16) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c16' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c16');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(23) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c23' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c23');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(25) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c25' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c25');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(5) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c5' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c5');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(1) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c1' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c1');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(4) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c4' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c4');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(3) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c3' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c3');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(9) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c9' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c9');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(12) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c12' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c12');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(27) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c27' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c27');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(22) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c22' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c22');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(28) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c28' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c28');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(20) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c20' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c20');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(18) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c18' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c18');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(15) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c15' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c15');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(24) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c24' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c24');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(11) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c11' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c11');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(10) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c10' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c10');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(17) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c17' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c17');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(26) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c26' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c26');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(13) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c13' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c13');
  },
  st => {
    for (const [n, bronze, silver] of [[13, 66.05, 47.55], [17, 50, 38.3], [18, 64.95, 53.95], [21, 52.05, 47.85], [22, 61, 51.3], [23, 56.05, 46.05], [24, 50.13, 43.43]]) {
      const k = 'slalom:stats:' + courseKey(n), s = JSON.parse(st.getItem(k) || 'null'), m = !s || s.bestTime == null ? 0 : s.bestTime <= silver ? 2 : s.bestTime <= bronze ? 1 : 0;
      if (m > ((s && s.medal) || 0)) st.setItem(k, JSON.stringify({ ...s, medal: m }));
    }
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(6) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null }));
      st.removeItem('slalom:slalom:stretch:c6' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c6');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(16) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null }));
      st.removeItem('slalom:slalom:stretch:c16' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c16');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(2) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null }));
      st.removeItem('slalom:slalom:stretch:c2' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c2');
  },
  st => {
    const six = a => [0, 1, 2, 3, 4, 5].map(i => a + i), RK = 'slalom:runs:open';
    const old = [[six(13), six(7), 5, [2, 6]], [six(19), six(13), 4, [3, 4, 6]], [[25, 26, 27, 28, 32], six(7), 5, [2, 4, 5]], [[29, 30, 31], six(7), 5, [5]]];
    const openIn = raw => { const s = n => JSON.parse(raw('slalom:stats:' + courseKey(n)) || 'null') || {};
      return [...new Set(old.flatMap(([own, from, need, now]) => (from.filter(n => s(n).medal >= 1).length >= need || own.some(n => s(n).played > 0) ? now : [])))].sort(); };
    const here = openIn(k => st.getItem(k)); if (here.length) st.setItem(RK, JSON.stringify(here));
    for (const k of Array.from({ length: st.length }, (_, i) => st.key(i)).filter(k => k && k.startsWith('slalom:season:data:'))) {
      try { const q = JSON.parse(st.getItem(k)), open = openIn(n => q.data[n.slice(7)]); if (open.length) { q.data['runs:open'] = JSON.stringify(open); st.setItem(k, JSON.stringify(q)); } } catch {  }
    }
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(7) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c7' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c7');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(11) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null }));
      st.removeItem('slalom:slalom:stretch:c11' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c11');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(14) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c14' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c14');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(23) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null }));
      st.removeItem('slalom:slalom:stretch:c23' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c23');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(30) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c30' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c30');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(1) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null }));
      st.removeItem('slalom:slalom:stretch:c1' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c1');
  },
  st => {
    const NS = 'slalom:', read = raw => { try { return JSON.parse(raw); } catch { return null; } }, get = k => read(st.getItem(NS + k)), obj = v => (v && typeof v === 'object' ? v : {}), most = (...a) => Math.max(0, ...a.map(v => Number(v) || 0));
    const all = Array.from({ length: st.length }, (_, i) => st.key(i)).filter(k => /^slalom:season(s|:data:.*)?$/.test(k)), list = get('seasons'), away = new Map(), now = {}, ghosts = {}, ghostOf = {};
    for (const s of Array.isArray(list) ? list : []) if (s && typeof s === 'object') away.set(String(s.n), { sum: s, data: {} });
    for (const k of all) if (k.startsWith('slalom:season:data:')) { const n = k.slice(19); away.set(n, { sum: {}, ...away.get(n), data: obj(obj(read(st.getItem(k))).data) }); }
    for (let course = 1; course <= lastCourse(); course++) for (const remix of [false, true]) ghostOf['stats:' + courseKey(course) + (remix ? 'r' : '')] = ghostKeyOf({ mode: 'course', course, remix });
    const live = k => (now[k] = now[k] || obj(get(k)));
    for (const { sum, data } of away.values()) {
      const had = {}; for (const [k, v] of Object.entries(data)) { const o = read(v); if (o != null) had[k] = o; }
      for (const [n, c] of Object.entries(obj(sum.courses))) { const k = 'stats:' + courseKey(+n); if (Array.isArray(c) && !had[k]) had[k] = { medal: c[1] || 0, played: c[2] || 0, won: c[0] != null || c[1] ? 1 : 0 }; }
      if (sum.open && !had['stats:slalom-open']) had['stats:slalom-open'] = { bestScore: sum.open, goalLevel: sum.level || 0 };
      for (const [k, v] of Object.entries(had)) {
        if (k.startsWith('stats:slalom-c')) {
          const a = live(k), { bestTime, tally, challenge, slower, ...b } = obj(v), g = ghostOf[k], fits = bestTime != null && had[g] && had[g].time > 0 ? had[g].time : 0, time = fits && (a.bestTime == null || fits < a.bestTime), o = now[k] = { ...b, ...a };
          for (const f of Object.keys(b)) if (typeof a[f] === 'number' && typeof b[f] === 'number') o[f] = Math.max(a[f], b[f]);
          for (const f of ['played', 'won', 'gates', 'clean', 'smooth', 'herd']) if (a[f] || b[f]) o[f] = most(a[f]) + most(b[f]);
          for (const f of ['allGates', 'noFalls']) if (a[f] || b[f]) o[f] = true;
          o.medal = most(a.medal, b.medal); if (fits && tally) o.tally = most(a.tally, tally); if (fits && challenge) o.challenge = true; if (o.medal) delete o.slower;
          if (time) { o.bestTime = fits; ghosts[g] = data[g]; }
        } else if (k === 'stats:slalom-open') {
          const a = live(k), b = obj(v), up = most(b.goalLevel) > most(a.goalLevel) ? b : a;
          now[k] = { ...b, ...a, played: most(a.played) + most(b.played), bestScore: a.bestScore == null && b.bestScore == null ? null : most(a.bestScore, b.bestScore), bestStreak: most(a.bestStreak, b.bestStreak), goalLevel: most(up.goalLevel), goalDone: up.goalDone || [] };
        } else if (k === 'measure:skied' || k === 'measure:ribbons') now[k] = (typeof now[k] === 'number' ? now[k] : most(get(k))) + most(v);
        else if (k === 'runs:open' && Array.isArray(v)) now[k] = [...new Set([...(now[k] || get(k) || []), ...v])].sort();
        else if (k === 'measure:open:best') now[k] = Math.max(typeof now[k] === 'number' ? now[k] : most(get(k)), most(v));
      }
    }
    for (const k of all) st.removeItem(k);
    for (const [k, v] of Object.entries(now)) st.setItem(NS + k, JSON.stringify(v));
    for (const [k, v] of Object.entries(ghosts)) try { st.setItem(NS + k, v); } catch {  }
    if (away.size) UPGRADES[39](st);
  },
  st => {
    for (const n of [4, 29]) {
      for (const x of ['', 'r']) {
        const k = 'slalom:stats:' + courseKey(n) + x, s = JSON.parse(st.getItem(k) || 'null');
        if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null }));
        st.removeItem('slalom:slalom:stretch:c' + n + x + ':4');
      }
      st.removeItem('slalom:slalom:line:c' + n);
    }
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(32) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}) }));
      st.removeItem('slalom:slalom:stretch:c32' + x + ':4');
    }
    st.removeItem('slalom:slalom:line:c32');
  },
  st => {
    for (const x of ['', 'r']) {
      const k = 'slalom:stats:' + courseKey(31) + x, s = JSON.parse(st.getItem(k) || 'null');
      if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null, ...(s.challenge ? { challenge: false } : {}), ...(s.tally ? { tally: 0 } : {}) }));
      st.removeItem('slalom:slalom:stretch:c31' + x + ':4'); st.removeItem('slalom:world:sea:last' + (x && ':r'));
    }
    st.removeItem('slalom:slalom:line:c31');
  },
  st => {
    for (const c of [19, 23]) {
      for (const x of ['', 'r']) {
        const k = 'slalom:stats:' + courseKey(c) + x, s = JSON.parse(st.getItem(k) || 'null');
        if (s) st.setItem(k, JSON.stringify({ ...s, bestTime: null }));
        st.removeItem('slalom:slalom:stretch:c' + c + x + ':4');
      }
      st.removeItem('slalom:slalom:line:c' + c);
    }
    st.removeItem('slalom:world:glacier:tracks');
  },
  st => {
    const read = k => { try { return JSON.parse(st.getItem('slalom:' + k)); } catch { return null; } }, s = n => ({ ...read('stats:slalom-c' + n), ...read('stats:' + courseKey(n)) }), won = n => s(n).medal >= 1 || (read('stats:slalom-c' + n) || {}).won > 0;
    const had = read('runs:open'), open = new Set(Array.isArray(had) ? had : []);
    if (s(25).played > 0) open.add(2);
    if ([16, 14, 28, 26, 23, 15, 25].filter(won).length >= 4) open.add(3);
    if (open.size) st.setItem('slalom:runs:open', JSON.stringify([...open].sort()));
  },
];
export const SAVES_V = UPGRADES.length;
export function upgradeSaves(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return 0;
  try {
    const was = Math.max(0, +storage.getItem('slalom:saves') || 0);
    for (let v = was; v < SAVES_V; v++) UPGRADES[v](storage);
    if (was !== SAVES_V) storage.setItem('slalom:saves', String(SAVES_V));
    sweepGhosts(storage);
    return was;
  } catch { return 0;  }
}
