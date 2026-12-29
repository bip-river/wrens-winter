import { say } from './slalomtidy.js';
import { IMPACT, feelOfHit } from './slalomimpact.js';
import { REAL, PITCH_SEEDS } from './slalomreal.js';
import { fmtNum, clamp } from '../core/util.js';
import { store, stats } from '../core/store.js';
import {
  BANKS, BANKS_MORE, BERM, CHANCES, REMIX, CTUNE, DAILY, DLEN, FLATS, GHOST_V, ICE, ICY, LANDED, PENALTY, POND, RUNS, SETTER, SIGS,
  SKIM, SLUSH, TIGHT, WALL, WIDE, allRuns, chancesLeft, coursesOf, dayOf, grade, inPatch, lastCourse,
  layoutTag, likeOf, newCourse, newDaily, onFlat, openScore, passed, runOf, sigOf, specOf, timed,
  weekdayName, REMIX_AT, remixLight, remixHarder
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
import { buried } from './slalomgiants.js';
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
import { SHOALS } from './slalomsea.js';
import { LIGHTS, lightsOf } from './slalomglacier.js';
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
const touchy = (text, ok) => ({ text, ok, limits: { said: TOUCHED, slips: (S, T) => spots(T, 'touch') } });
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
const GIANTS = 5, rounded = S => (S.world && S.world.fly ? S.world.fly.n : 0);
const RIDE_EAGLE = {
  text: 'Swing the eagle round all five giants', ok: S => !!S.world && S.world.leap === 'ride' && rounded(S) >= GIANTS,
  limits: { said: S => { const how = S.world && S.world.leap; return how === 'ride' ? (rounded(S) ? `You went round ${rounded(S)} of ${GIANTS}.` : 'Swing it from side to side, round each giant.') : how === 'wing' ? 'You came down on its wing: line up sooner.' : how === 'over' ? (S.world.tap.t == null ? 'You flew past it: tap at the end of the ramp.' : 'It was too far to one side: line up sooner.') : how === 'creek' ? 'You went round the ramp.' : ''; }, slips: S => (S.world && S.world.leap && S.world.leap !== 'ride' ? [{ k: 'eagle', x: 50, y: S.world.lip - 60 }] : []) },
};
const RIDE_WHALE = {
  text: 'Ride the whale through five shoals', ok: S => !!S.world && !!S.world.ride && S.world.ride.whale && S.world.n >= SHOALS,
  limits: { said: S => { const W = S.world; return !W || !W.ride ? '' : !W.ride.whale ? 'It only comes if you stay dry.' : W.n < SHOALS ? `You went through ${W.n} of ${SHOALS}.` : ''; }, slips: S => (S.world ? (S.world.sinks || []).map(([x, y]) => ({ k: 'sea', x, y })) : []) },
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
  text: 'Dodge every load of snow, with no falls', ok: S => !!S.world && !buried(S).length && !S.falls,
  limits: { said: S => { const n = S.world ? buried(S).length : 0; return [n ? `Snow came down on you ${times(n, 'once', '# times')}.` : '', FELL(S)].filter(Boolean).join(' '); }, slips: S => (S.world ? buried(S) : []) },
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
const DRY_FEET = {
  text: 'Keep your feet dry', ok: S => !!S.world && !S.world.dips && !S.world.sunk,
  limits: { said: S => (S.world && (S.world.dips || S.world.sunk) ? `You were in the water ${times(S.world.dips + (S.world.sunk ? 1 : 0), 'once', '# times')}.` : ''), slips: S => (S.world ? S.world.ev.filter(e => e[1] === 'splash' || e[1] === 'hole').map(e => ({ k: 'wet', x: e[2], y: e[3] })) : []) },
};
const EVERY_WAVE = {
  text: 'Catch all seven waves as they draw back', ok: S => !!S.world && rode(S) >= SURGES.length,
  every: { tick: 'wave', count: S => [S.world ? rode(S) : 0, SURGES.length], said: (n, of) => (n ? `You caught ${n} of ${of}. Get into the pale water sooner.` : 'Ski into the pale water as it runs back to the crack.'), slips: S => (S.world ? unridden(S) : []) },
};
export const CHALLENGES = {
  open: LEAP_WALLS,
  birch: FREE_BIRCHES,
  rhythm: BRING_APPLES,
  lift: FRESH_SNOW,
  giant: LIE_FLAT,
  narrowing: CLEAR_OF_ROCK,
  larches: RIDE_EAGLE,
  deep: FREE_LARCHES,
  lake: ONE_FLIGHT,
  tight: EVERY_WATER,
  yard: FREE_LOGS,
  dawn: BRING_HOME,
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
  gust: touchy('Every gate, no flag touched', (S, T) => !S.missed && !T.touch),
  flowers: LAST_PATCH,
  slush: { text: 'Every gate, and the slush never grabs you', ok: (S, T) => !S.missed && !S.falls && !T.grab, limits: { said: (S, T) => (T.grab ? `It grabbed you ${times(T.grab, 'once', '# times')}.` : ''), slips: (S, T) => spots(T, 'grab') } },
  sea: RIDE_WHALE,
  melt: DRY_FEET,
  bridge: EVERY_WAVE,
};
export const challengeOf = S => (S.mode === 'course' && (!S.remix || REMIX.chal) ? CHALLENGES[S.sig] || null : null);
export const BANK_COUNT_BANKS = { tick: 'banks', until: 'always', card: true, practice: true, which: 'banks', cue: ['badge'] };
export const BANK_COUNT_EVERY = { tick: 'every', until: 'won', card: true, practice: true, which: 'all', cue: ['badge'] };
export const BANK_COUNT_READ = { tick: 'banks', until: 'won', card: true, practice: true, which: 'all', cue: ['spray'] };
export const BANK_COUNT = { ...BANK_COUNT_READ, cue: [...BANK_COUNT_READ.cue] };
export const setBankCount = o => Object.assign(BANK_COUNT, o);
const counts = c => !!c && BANK_COUNT.which === 'all';
export function ticksOn(S, k) {
  if (BANK_COUNT.tick === 'off') return false;
  if (S.goalBanks && k === 'bank') return true;
  if (BANK_COUNT.tick === 'banks') return false;
  const c = challengeOf(S);
  if (!c || !c.every || c.every.tick !== k) return false;
  return !(BANK_COUNT.until === 'won' && S.chalWon);
}
export const ticksBanks = S => ticksOn(S, 'bank');
export function challengeSlips(S) {
  if (!BANK_COUNT.practice || S.practice || S.chalWon) return [];
  const c = challengeOf(S), T = S.tally || { berms: [] };
  if (!counts(c) || c.ok(S, T)) return [];
  const part = c.every || c.limits;
  return part ? part.slips(S, T).sort((a, b) => a.y - b.y) : [];
}
const counted = (S, c) => {
  if (!BANK_COUNT.card || !counts(c)) return '';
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
export const remixTag = S => (S && S.remix ? 'r' + JSON.stringify([REMIX.mirror, REMIX.layout, REMIX.wide, REMIX.fast, REMIX.by, REMIX.cap, REMIX.light, REMIX.byRun]) : '');
const parKey = S => S.mode + ':' + (S.mode === 'daily' ? S.day + JSON.stringify(DLEN) : S.course) + remixTag(S) + tryTag(S) + JSON.stringify([CTUNE[S.course] || 0, WALL, FLATS, SLUSH, POND, SETTER, ICE, BANKS, LANDED, BANKS_MORE, BERM, ICY, SKIM, REAL.pitch, REAL.skid, PITCH_SEEDS[S.course] || 0]);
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
const fastKey = S => S.mode + ':' + (S.mode === 'daily' ? S.day + JSON.stringify(DLEN) : S.course) + remixTag(S) + tryTag(S) + JSON.stringify([CTUNE[S.course] || 0, WALL, FLATS, SLUSH, POND, SETTER, TIGHT, STILLS, ICE, BANKS, LANDED, BANKS_MORE, BERM, ICY, SKIM, REAL.pitch, REAL.skid, PITCH_SEEDS[S.course] || 0]);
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
export const missedOut = (S, m) => m >= CLEAN.gates && S.missed > 0;
export const medal = (S, time) => (time == null ? 0 : [4, 3, 2, 1].filter(m => m <= topMedal() && !(m === 4 && (dirty(S) || slowed(S) || helped(S))) && !missedOut(S, m)).find(m => time <= medalTime(S, m)) || 0);

export const progress = S => clamp(timed(S) ? S.y / S.finish : openScore(S) / 40, 0, 1);
export const flowOf = v => clamp((v - 8) / 74, 0, 1);

export function valid(S) {
  return !!S && (S.mode === 'open' || (S.mode === 'daily' && S.day > 0 && S.finish > 0) || (S.mode === 'course' && S.course >= 1 && S.course <= lastCourse() && S.finish > 0)) &&
    Array.isArray(S.gates) && Array.isArray(S.obs) && !!S.gen && Number.isFinite(S.x) && Number.isFinite(S.y) && Number.isFinite(S.time);
}

export const FLASH_FOR = 1.2;
export const MISS_FOR = 1.5;
export function topItems(S, s = {}, missAt = null, best = 0) {
  if (!timed(S) && S.free) {
    const m = Math.floor(S.time / 60), sec = Math.floor(S.time % 60);
    return [['Free ride', ''], ['Time', `${m}:${String(sec).padStart(2, '0')}`], ['Gates', fmtNum(S.made)]];
  }
  if (!timed(S)) {
    const left = chancesLeft(S);
    return [['Gates', fmtNum(openScore(S))], ['Chances', '\u25cf'.repeat(left) + '\u25cb'.repeat(Math.max(0, CHANCES - left))], ['Best', fmtNum(Math.max(openScore(S), best || 0))]];
  }
  const gate = ['Gate', `${Math.min(passed(S) + (S.ended ? 0 : 1), S.gates.length)} of ${S.gates.length}`];
  const t = total(S);
  let time = fmtRun(Math.floor(t * 10) / 10).slice(0, -1);
  const flash = missAt != null && !S.ended && S.time - missAt < FLASH_FOR;
  if (flash) time = `+${PENALTY} s`;
  const clock = flash ? ['Time', time, 'sl-miss'] : ['Time', time];
  if (S.practice) return [gate, clock, ['Practice', 'no medal']];
  const have = (s && s.medal) || 0;
  const goal = have < topMedal() ? [`For ${have + 1 === 4 ? MEDALS[4] : MEDALS[have + 1].toLowerCase()}`, fmtRun(medalTime(S, have + 1)).slice(0, -1)] : ['Best', s && s.bestTime != null ? fmtRun(s.bestTime).slice(0, -1) : '\u2013'];
  return [gate, clock, goal];
}
export function stripOf(S, paceY = null) {
  if (!timed(S) || !(S.finish > 0)) return null;
  return {
    at: clamp(S.y / S.finish, 0, 1), gates: S.gates.map(g => [g.y / S.finish, g.state || 0]), pace: paceY != null ? clamp(paceY / S.finish, 0, 1) : null,
  };
}
export function ladderOf(S, s) {
  const t = total(S), have = s.medal || 0, top = topMedal(), next = have < top ? have + 1 : 0;
  const gap = m => Math.max(0.01, Math.round((t - medalTime(S, m)) * 100) / 100);
  const need = m => {
    const slow = t > medalTime(S, m), clean = m === 4 && dirty(S), gates = m < 4 && missedOut(S, m);
    if (!slow && m === 4 && !clean && slowed(S)) return say('fastEnoughSpeed');
    if (!slow) return clean ? say('fastEnoughClean') : gates ? say('fastEnough') : '';
    return say('away', gap(m).toFixed(2)) + (m === 4 ? ', with every gate and no falls' : m >= CLEAN.gates && S.missed ? ', with every gate' : '');
  };
  const rungs = [];
  for (let m = top; m >= 1; m--) rungs.push({ m, time: medalTime(S, m), held: have >= m, next: m === next, need: m === next ? need(m) : '', note: '' });
  const slips = [S.missed ? `${S.missed} missed` + (S.missed - (S.caught || 0) > 0 ? ` (+${(S.missed - (S.caught || 0)) * PENALTY} s)` : ' (caught by your ribbons)') : '', S.falls ? `${S.falls} fall${S.falls === 1 ? '' : 's'}` : ''].filter(Boolean).join(', ');
  let at = rungs.findIndex(q => q.time >= t);
  if (at < 0) at = rungs.length;
  return { rungs, you: { time: t, note: slips, at } };
}
export const MAP = { text: 13 };
export const CEREMONY_AT = { medal: 0.36, chips: 1.5, gap: 0.3 };
export const atOf = m => {
  if (!m) return CEREMONY_AT;
  return { medal: m === 4 ? 0.95 : [0, 0.36, 0.4, 0.46, 0.5][m], chips: [0, 1.6, 2.2, 2.8, 3.9][m], gap: m >= 3 ? 0.34 : 0.3 };
};
export const VIBE = { wait: 0.15 };
export const setVibe = o => Object.assign(VIBE, o);
export function feelsOf(events) {
  const out = [];
  if (IMPACT.feel === 'scaled') {
    const hits = events.filter(e => e.hit);
    if (hits.length) {
      const rankOf = h => ['fall', 'stumble', 'wobble', 'bend', 'glance'].indexOf(h.outcome);
      const h = hits.map(e => e.hit).sort((a, b) => rankOf(a) - rankOf(b))[0];
      const pattern = feelOfHit(h);
      if (pattern) return [{ feel: h.outcome === 'fall' ? 'heavy' : h.outcome === 'stumble' ? 'rigid' : h.outcome === 'wobble' ? 'medium' : 'light', pattern }];
    }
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
export function goalChips(S, s = {}) {
  if (!timed(S)) return [];
  const met = goalsMet(s), gold = fmtRun(medalTime(S, 3)).slice(0, -1);
  const out = [{ text: 'Every gate', done: met[0] }, { text: 'No falls', done: met[1] }, { text: 'Gold ' + gold, done: met[2] }];
  const c = challengeOf(S);
  if (c) out.push({ text: 'Challenge', done: !!met[3], long: c.text });
  return out;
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
export const dailyStatsOf = dailyStats;
const dayBefore = day => { const d = new Date(Math.floor(day / 10000), Math.floor(day / 100) % 100 - 1, day % 100); d.setDate(d.getDate() - 1); return dayOf(d); };
export function dailyLine(s, day = dayOf()) {
  const y = s.prev && s.prev.day === dayBefore(day) ? `Yesterday: ${fmtRun(s.prev.time).slice(0, -1)}${s.prev.medal ? ', ' + MEDALS[s.prev.medal].toLowerCase() : ''}.` : '';
  const d = (s.days || 0) >= 2 ? `Days skied: ${fmtNum(s.days)}.` : '';
  return [y, d].filter(Boolean).join(' ');
}
export const statsOf = (mode, course, remix = false) => (mode === 'daily' ? dailyStats() : stats.get(keyOf(mode, course, remix)));
export const remixOpen = n => n >= 1 && n <= lastCourse() && (REMIX.unlock === 'open' || (stats.get(courseKey(n)).medal || 0) >= (REMIX_AT[REMIX.unlock] || 3));
const LIGHT_WORDS = { night: 'at night', dusk: 'at dusk', dawn: 'at first light', nightfall: 'into the night' };
export function remixWords(n) {
  const own = specOf(n).light || null, light = remixLight(n), h = remixHarder(n), out = [];
  if (REMIX.mirror) out.push('mirrored');
  if (light !== own) out.push(light ? LIGHT_WORDS[light] || 'in other light' : 'by day');
  if (REMIX.layout === 'new') out.push('new gates');
  if (h.wide < 0.97) out.push('tighter gates'); else if (h.wide > 1.03) out.push('wider gates');
  if (h.fast >= 0.5) out.push('a touch faster');
  const t = listOf(out);
  return t ? t[0].toUpperCase() + t.slice(1) + '.' : 'The same course.';
}
export const goalsMet = s => [!!(s.allGates || s.clean), !!(s.noFalls || s.clean), (s.medal || 0) >= 3, !!s.challenge];
const NEED = [5, 5, 4];
export const before = r => (r >= RUNS.length ? 1 : r - 1);
export const needFor = r => NEED[before(r)];
const doneBy = (s, w) => (s.medal || 0) >= 1 || (w.won || 0) > 0;
const wasOf = n => (courseKey(n) === 'slalom-c' + n ? {} : stats.get('slalom-c' + n));
const seasonKeeps = r => { const k = store.get('season:runs', []); return Array.isArray(k) && k.includes(r); };
export function runOpen(r, get = n => stats.get(courseKey(n)), was = wasOf) {
  if (r <= 0 || seasonKeeps(r)) return true;
  const done = n => doneBy(get(n), was(n));
  return coursesOf(before(r)).filter(done).length >= needFor(r) || coursesOf(r).some(n => (get(n).played || 0) > 0 || (was(n).played || 0) > 0);
}
export const lastOfLine = n => { const r = runOf(n), list = coursesOf(r); if (list[list.length - 1] !== n) return false; for (let q = r + 1; q < allRuns().length; q++) if (coursesOf(q).length) return false; return r >= RUNS.length - 1; };
export function lockWhy(r, get = n => stats.get(courseKey(n)), was = wasOf) {
  const b = before(r), name = RUNS[b];
  const all = coursesOf(b).length, need = needFor(r), left = need - coursesOf(b).filter(n => doneBy(get(n), was(n))).length;
  return left >= need ? (need < all ? `Bronze on any ${need} ${name} courses to open` : `Bronze on every ${name} course to open`) : `Bronze on ${left} more ${name} course${left === 1 ? '' : 's'} to open`;
}
export const runWord = r => (r < RUNS.length ? 'the ' + RUNS[r] + ' run' : allRuns()[r]);
export function nextCourse(n) {
  if (!(n >= 1)) return null;
  const r = runOf(n), list = coursesOf(r), i = list.indexOf(n);
  if (r === 2 && i >= 0 && runOpen(3) && coursesOf(3).every(c => !(statsOf('course', c).played > 0))) return coursesOf(3)[0];
  let after = i < 0 ? null : i < list.length - 1 ? list[i + 1] : r < RUNS.length - 1 ? coursesOf(r + 1)[0] : null;
  if (after == null && r >= RUNS.length - 1) {
    for (let q = r + 1; q < allRuns().length && after == null; q++) if (coursesOf(q).length && runOpen(q)) after = coursesOf(q)[0];
  }
  return after != null && after <= lastCourse() && runOpen(runOf(after)) ? after : null;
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
      out.push({ id: n, run: r, k, n: ns.length, name: courseName(n), runName: r < RUNS.length ? runName + ' run' : runName, open, why,
        medal: s.medal || 0, goals: s.won > 0 ? [met.filter(Boolean).length, met.length] : null, best: s.bestTime != null ? fmtRun(s.bestTime) : '',
        here: here.mode === 'course' && here.course === n && !here.hill,
        ...(x ? { rx: { medal: x.medal || 0, best: x.bestTime != null ? fmtRun(x.bestTime) : '' } } : {}) });
    });
  });
  const d = dailyStats(), o = stats.get('slalom-open');
  const today = dayOf(), like = likeOf(today);
  out.push({ id: 'daily', run: 'daily', name: 'Today’s course', runName: like != null ? `${weekdayName(today)}: like ${RUNS[like]}` : dateOf(today), open: true, medal: d.medal || 0, goals: null,
    best: d.bestTime == null ? (like != null ? `Like ${RUNS[like]}` : dateOf(today)) : fmtRun(d.bestTime), here: here.mode === 'daily', ...(like != null ? { like } : {}) });
  out.push({ id: 'open', run: 'open', name: 'Open hill', runName: 'Never ends', open: true, medal: 0, goals: null,
    best: o.bestScore == null ? 'Never ends' : `${fmtNum(o.bestScore)} gates`, here: here.mode === 'open' });
  return out;
}
export const GHOST_STEP = 0.1;
export const GHOST_NEAR = 20;
const GHOST_FADE = 8;
export const GHOST_TAIL = 0.7;
export const HOME_TIP = 'Tip: add Wren’s Winter to your Home Screen for a bigger slope. Tap Share, then Add to Home Screen.';
export const QUICK = { each: 0.75, least: 0.55, go: 0.28 };

export function countPace(beat) {
  if (!beat || !(beat.eighth > 0)) return { each: QUICK.each, first: QUICK.each };
  const q = beat.eighth * 2;
  let n = Math.max(1, Math.round(QUICK.each / q));
  if (n * q < QUICK.least) n++;
  const into = (((beat.count % 2) + 2) % 2) * beat.eighth + beat.since;
  let wait = q - into;
  if (wait >= q - 0.005 || wait < 0) wait = 0;
  return { each: n * q, first: wait >= QUICK.least ? wait : wait + n * q };
}

export function countBeep(last) {
  const f = last ? 1320 : 880, dur = last ? 0.42 : 0.14;
  return rate => {
    const n = Math.ceil((dur + 0.02) * rate), out = new Float32Array(n), a = 0.008;
    for (let i = 0; i < n; i++) {
      const t = i / rate, ph = (t * f) % 1;
      const tri = 4 * Math.abs(((ph + 0.75) % 1) - 0.5) - 1;
      const env = t < a ? t / a : Math.max(0, Math.exp(Math.log(0.0036) * (t - a) / (dur - a)));
      out[i] = tri * env;
    }
    return out;
  };
}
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
export const HINTS = { line: 'slip', button: 'hold', card: true, diamond: false };
export const setHints = o => Object.assign(HINTS, o);
export const HINT_LINES = ['off', 'slip', 'always'];
export const hintLine = () => { const v = store.get('opt:slalom:hint', HINTS.line); return HINT_LINES.includes(v) ? v : HINTS.line; };
export const helped = S => !!(HINTS.diamond && S && S.helped);
export const VIEW = { ahead: 0.06, ease: 3, streaks: 0.6 };
export const setView = o => Object.assign(VIEW, o);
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
  const key = S.mode + ':' + (S.mode === 'daily' ? S.day + JSON.stringify(DLEN) : S.course) + remixTag(S) + ':' + m + JSON.stringify([CTUNE[S.course] || 0, BANKS_MORE, BERM, ICY, SKIM, REAL.pitch, REAL.skid]);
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
export const setPracticeStart = o => Object.assign(PRACTICE_START, o);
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
export const SPOT_THING = { open: 'last wall', birch: 'fallen birch', rhythm: 'halfpipe', larches: 'eagle', deep: 'open bowl', glacier: 'long crack', dawn: 'herd', lake: 'wall of ice', yard: 'leap', tight: 'last dam', field: 'great pillow', giants: 'giant’s back', fork3: 'gap in the rock', rollers: 'geyser', floe: 'tipping plates', cornice: 'great face', kickers: 'train', moonless: 'narrows', melt: 'great blue hole', ridge: 'leap', delay: 'last lamp', bridge: 'long wave', burn: 'cliff', wall: 'great leap', flowers: 'last patch', slush: 'slush', sea: 'sea', narrows: 'last blocks', gust: 'wind', lift: 'roof', giant: 'Great Bank', narrowing: 'boulder' };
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
export const troubleGate = (S, falls = []) => (spotsOf(S, falls)[0] || { k: clamp(Math.ceil(S.gates.length / 2), 1, S.gates.length) }).k;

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
