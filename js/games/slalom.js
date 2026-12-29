
import { pipeTouch } from './slalompipe.js';
import { powderAt } from './slalomfloat.js';
import { el, fmtNum, clamp, randomSeed } from '../core/util.js';
import { switches } from '../core/switches.js';
import { store, stats } from '../core/store.js';
import { lastOn, endingOf, endWords, Evening } from './slalomlast.js';
import { FIRST, firstOn, Lead, leadWanted, growth, wayUp, wayWords, wayInk, keepNote } from './slalomfirst.js';
import { KEEP, keepOn, Between, gallery, askNode, framed, lightOf, markFresh, letGo } from './slalomkeep.js';
import { mapped } from './slalompalette.js';
import { HEART, heartEnd, heartFrame, finaleOf, finaleLift, finaleLine } from './slalomheart.js';
import { sound } from '../core/sound.js';
import { music } from '../core/music.js';
import { play as sfx, carveAt, load as sfxLoad, setPanFlip, loopAt } from '../core/sfx.js';
import { actionSound, surfaceOf, placeSound, silkSound, medalSound, mistSound, crowdAfter, plantSound, pastFlagSound } from './slalomsfx.js';
import { trackFor } from './slalommusic.js';
import { countAhead, countSound, lineSound } from './slalomcount.js';
import { playing, singing } from './slalomsong.js';
import { haptics } from '../core/haptics.js';
import { feelOf } from '../core/feel.js';
import { realtime, tapToGo } from '../core/realtime.js';
import { drawScene, sceneMoved, warmCourse, SKIER_AT } from './slalomart.js';
import { FOOT, goWith } from './slalomdepth.js';
import { companyOn, companyStep } from './slalomcompany.js';
export { NIGHT_SEE, setNightSee, GUST_LOOK, setGustLook, BANK_LOOK, setBankLook } from './slalomart.js';
export { VARIETY, setVariety } from './slalomtrees.js';
export { GROUND, setGround } from './slalomsnow.js';
import { LIFE, breathHard, breathOut, stopOf, stopAt, stopCard, setFalling } from './slalomlife.js';
export { LIFE, LIFE_READ, LIFE_PICK, setLife, WEATHERS, WEATHER_OF, weatherOf, snowKind, snowAmount, gustNow, snowCount, breathPuffs, FALLING, setFalling, stopOf, stopAt, stopCard } from './slalomlife.js';
import * as CARD from './slalomcards.js';
import { TIDY, say as tell, tidyClasses } from './slalomtidy.js';
import { FLOW, FLOW_V1, RACE, TEACH, cueOf, makeHud, readSecs, setFlow } from './slalomflow.js';
import { planOf } from './slalomrides.js';
import { PICTURED, REINS, ends, keepsThumb, muffled, worldBeside, worldDark, worldFlown, worldInky, worldKeeps, worldKept, worldLate, worldMeets, worldRow, worldStore, worldTally, worldTape, worldWait, worldWords, bare, wet, green, leafy, skims, dusky, twoWay, worldAboard, worldEnding, worldBehind, worldTakes } from './slalomworlds.js';
import { lookStored, tidyPictures } from './slalompictures.js';
import { Getting } from './slalomgetting.js';
import { whereIs, whereWas } from './slalomwhere.js';
import { CNAME, CNAME_AIR, nameSpot, wordOf as cnameWord } from './slalomnames.js';
import { edgeAt } from './slalomtopo.js';
import { LINE_IN, MIST_WAIT, SETOFF, SET, ghostIn, lineShare, nextReady, phaseOf, readyPose, readySounds, setoffOn, settleOf, tracksIn } from './slalomsetoff.js';
import { CLEAR, runMarkSvg } from './slalomclear.js';
import { START, StartScreen, HOUR, START_WIND } from './slalomstart.js';
import { backOn, pickUp, onFrom, offerToday, dayBegins, goingBack, todayNew } from './slalomback.js';
import { FIN, BEAT, CLOSE, Clock, askLine, closing, coast, finBox, finOn, fitFin, gliding, mountain, nearWords, slowBy, slowed, SUN, warmFinish } from './slalomfinish.js';
import { headOn, sceneOf, warmHead } from './slalomheadshow.js';
import { HillLine, OPENS, clearStop, endTimes, flagOf, flagSpot, hillEnd, hillLight, hillSun, opensOn, standBy, turnWords } from './slalomopen.js';
import { weekRow } from './slalomweek.js';
import { Waiting } from './slalomwaits.js';
import { lightFor, LIGHTS } from './slalomsummit.js';
import { BADGES, badgeLine, badgeParts, badgesOf, smoothOf, measureOn, measureStep, measureEnd, measureRows, chainOf, distOf, distText, farText, openBest, keepOpen, seasonSkied, skiedAdd, skiedLive } from './slalommeasure.js';
import { pickSheet, pickWords } from './slalompractice.js';
import { runMark, trailMap } from './slalommap.js';
import {
  BANKS, BANKS_MORE, CHANCES, DAILY, FEATURES, PENALTY, POND, RUNS, SIGS, SKIM, STEER, WIDE, allRuns, courseLine, coursesOf,
  dayOf, freeOn, freeKey, freePace, FREE, FREE_RIDE, REMIX, lastCourse, likeOf, newCourse, newDaily, newRun, onFlat, onSlush, onWall,
  openScore, openStarts, passed, runOf, sigOf, timed, weekdayName
} from './slalomhill.js';
import { HINT, clockOf, line, rising, skied, steer, step, total } from './slalomski.js';
import { HILL_NAME, flicked, flicksSoon, fromTheTop, onHill } from './slalomgranshill.js';
import { HillHints, hillBell, hillDue, hillSkied } from './slalomgranshillhints.js';
import { WILD } from './slalomwild.js';
import { afterFrame } from './slalomwork.js';
import { sharpness, frame as sharpFrame, pause as sharpPause, settle as sharpSettle } from './slalomsharp.js';
import { wildLoad, wildSound } from './slalomwildsound.js';
import {
  CLEAN, GAPS, GHOST_STEP, GHOST_TAIL, HINTS, HOME_TIP, MAP, MEDALS, PACE_MODES, QUICK, TRIES,
  SLOWER, VIBE, VIEW, asksSlower, assistSpeed, atOf, challengeDone, challengeOf, medalTime, countPace, courseKey, courseName, dailyLine,
  dailyStats, dateOf, feelsOf, flowOf, fmtRun, gapShows, ghostKeyOf, ghostPlace,
  ghostShown, ghostTimeAt, goalChips, goalsMet, keyOf, ladderOf, lastOfLine, listOf, lockWhy,
  mapSigns, medal, nameOf, nextCourse, nextGoal, openGoalAt, openGoalMet, openGoals, paceGhost, paceMode,
  practiceRun, runKey, runOpen, runWord, sameDaily, setSlower, slowed as slowedRun, slowerOn, speedOn, triedAt, speedShare, spotsOf, statsOf,
  hintLine, stripOf, thingY, upgradeSaves, topItems, topMedal, valid, warmMedals,
  BANK_COUNT, challengeSlips, laidTimes, ticksOn, remixOpen, remixWords, remixName, weekKept
} from './slalomscore.js';
import { LINE, SPLITS, beatsLine, closeWords, keepStretches, lineBeaten, lineOf, lineShows, lineTime, markBeaten, runStretches, splitsOf, stretchGate, stretchTimes, warmLine } from './slalomline.js';
import { shelf, startSeason, switchSeason, canPlay, question as seasonQuestion, questionLines, switchQuestion, switchLines, summary, seasonName, seasonDates, seasonSpan, seasonRows, lastGhost, past as pastSeasons, current as seasonNow, top as topSeason } from './slalomseason.js';

export * from './slalomhill.js';
export * from './slalomski.js';
export * from './slalomscore.js';
export * from './slalomwild.js';
export * from './slalomvisits.js';
export * from './slalomtidy.js';
export * from './slalomline.js';
import { QLINE, attachQuick, markFound, quickFound, quickTotal } from './slalomquick.js';
export * from './slalomquick.js';
import { COLLECT, attachCollect, laidRibbons, collectFall, collectSum, ribbonsKeep, seasonRibbons, warmCollect } from './slalomcollect.js';
import { iconOf, COLLECT_LOOK, setCountAt, FLY_UP } from './slalomcollectart.js';
import { LIP, TRICKS, countJumps, flickOf, isUp, trickTouch } from './slalomtricks.js';
import { tapNear, tapTouch } from './slalomtap.js';
import { WREN_SHOW, moodOf, wrenNode, wearNow, wrenBoard, nextPose, coverMood, wrenFlowOf, postcardAt, postcardNode } from './slalomwren.js';
import { takeSound } from './slalomcollectfx.js';
import { MENUS, menusOn, leave, countSpot, whenShut, menuOpen } from './slalommenu.js';
import { ALBUM, albumOn, setAlbum, earned, settleCards, arriveCard } from './slalomalbum.js';
import { winterPage } from './slalomwinter.js';
export * from './slalomcollect.js';
export * from './slalomcollectplan.js';
export * from './slalomcollectart.js';
export * from './slalomimpact.js';
export * from './slalomreal.js';
export { BEND_LOOK } from './slalomart.js';
export * from './slalompractice.js';

export const EDGE_BITE = { k: 2.5, floor: 120, hold: 0.1, rest: 3, avg: 4, speed: 20, turn: 0.15, vary: 0.06, soft: 0.15 };

export const darkOf = S => !!S && (/^(dusk|night|nightfall)$/.test(S.light || '') || (S.light === 'cycle' && S.dark >= 0.25) || worldDark(S));
const X_ICON = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';

function fitTitle(node) {
  const h = node && node.closest && node.closest('.dialog') && node.closest('.dialog').querySelector('h2');
  if (!h) return;
  for (let px = parseFloat(getComputedStyle(h).fontSize); h.scrollWidth > h.clientWidth && px > 12; px -= 0.5) h.style.fontSize = px - 0.5 + 'px';
}

export function goButton(node) {
  const i = node && node.querySelector('i');
  if (!i || i.classList.contains('sl-go')) return i;
  i.className = 'sl-go';
  i.setAttribute('aria-label', 'Go');
  i.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4l10 6-10 6z" fill="currentColor"/></svg><span>GO</span>';
  return i;
}

function withLine(S, L, have, beaten) {
  const t = L.you.time, lt = lineTime(S), next = have >= topMedal() && !beaten;
  const need = !next ? '' : (S.missed || S.falls) && t <= lt ? 'The same, with every gate and no falls' : t > lt ? `${(Math.max(0.01, Math.round((t - lt) * 100) / 100)).toFixed(2)} s faster` : '';
  L.rungs.unshift({ m: 5, name: LINE.name, time: lt, held: beaten, next, need, note: '' });
  let at = L.rungs.findIndex(q => q.time >= t);
  L.you.at = at < 0 ? L.rungs.length : at;
}
function nextRungs(L) {
  let k = L.rungs.findIndex(q => q.next);
  if (k < 0) k = 0;
  const one = [L.rungs[k]];
  return [one, { ...L.you, at: L.you.at <= k ? 0 : 1 }];
}
const TOOL_FACE = {
  retry: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12a7 7 0 1 0 2.1-5"/><path d="M5 4.5V8h3.5"/></g></svg>',
  hint: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><circle cx="7" cy="5" r="1.6"/><circle cx="9.5" cy="9" r="1.6"/><circle cx="13" cy="12.5" r="1.6"/><circle cx="15" cy="16.5" r="1.6"/><circle cx="14" cy="20.5" r="1.6"/></g></svg>',
  courses: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M2.5 19.5 9 8l3.5 6 2.5-3.5 6.5 9z"/><path d="M7.4 10.8 9 12l1.6-1.4"/></g></svg>',
};
const PRAC_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/></g><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>';

const RACE_DOWN = 72;
const REMIX_ROOM = 46;

const OPEN_MODES = [
  [false, 'Scored', n => `Make as many gates as you can. ${n === 3 ? 'Three' : n} misses or falls end your run.`],
  [true, 'Free ride', () => 'No score. Ski as long as you like.'],
];
const OPEN_SHORT = { false: n => `${n === 3 ? 'Three' : n} misses or falls end it.`, true: () => 'No score, no end.' };

export function aheadWords(S, out = null) {
  const g = S.gates[S.next], after = S.gates[S.next + 1];
  const between = o => o.y > S.y && g && o.y < g.y;
  const patch = (S.patches || []).find(p => p.kind !== 'berm' && !p.lip && (between(p) || between({ y: p.y - p.ry })));
  const edge = p => ({ x: p.x, y: Math.max(p.y - p.ry + Math.min(4, p.ry * 0.3), S.y) });
  let say, at = g ? { x: g.x, y: g.y } : null;
  const own = S.world && g && !(S.gusts || []).some(b => b.y1 > S.y && b.y0 < g.y) ? worldWords(S, g) : null;
  const band = o => { const y = Math.max(S.y, o.y0), p = S.gates[S.next - 1] || { x: S.x, y: S.y }, k = g && g.y > p.y ? clamp((y - p.y) / (g.y - p.y), 0, 1) : 1; return { x: g ? p.x + (g.x - p.x) * k : S.x, y }; }, pt = o => ({ x: o.x != null ? o.x : o.x0 != null ? (o.x0 + o.x1) / 2 : g.x, y: o.y != null ? o.y : o.y0 != null ? (o.y0 + o.y1) / 2 : g.y });
  if (own) [say, at] = own;
  else if (!g) say = 'Straight to the finish. Don’t turn and you won’t lose speed.';
  else if (g.pipe) { const p = S.pipes.find(q => g.y < q.y1); at = { x: p.x, y: Math.max(S.y + 4, p.y0) }; say = `A halfpipe: swing to the ${g.pipe < 0 ? 'left' : 'right'} wall and she flies off its top. While she’s in the air, swing to the other wall.`; }
  else if (g.kind === 'closed') say = `A sideways gate: its flags stand one above the other. Cross between them from ${g.in.x < g.x ? 'left to right' : 'right to left'}, then swing back for the next.`;
  else if ((S.gusts || []).some(b => b.y1 > S.y && b.y0 < g.y)) { const b = S.gusts.find(q => q.y1 > S.y && q.y0 < g.y); at = band(b); say = `A squall: the blowing snow ahead is a gust that pushes you ${b.dir > 0 ? 'right' : 'left'}. Aim into the wind, a little ${b.dir > 0 ? 'left' : 'right'} of the gate, and keep steering until it passes.`; }
  else if (g.delay) say = 'The next gate is far across the hill. Start your turn early and make one big round arc.';
  else if ((S.ponds || []).some(w => w.y0 > S.y - 2 && w.y0 < g.y)) { at = band(S.ponds.find(w => w.y0 > S.y - 2 && w.y0 < g.y)); say = SKIM.grip < 1 ? 'A pond: on the water your skis keep going the way they were, so be on your line to the gate before you reach it. Come in slow and you sink.' : 'A pond: finish your turn before the water, then hold your thumb still until you’re across. Turning on the water slows you, and too slow, you sink.'; }
  else if (onSlush(S, g.y - 1)) say = 'Slush: heavy wet snow. Steer smoothly: a sudden yank of your thumb makes it grab your skis. Start the turn early and keep it round.';
  else if (onFlat(S, g.y - 1)) say = 'A flat: it stops you. Skate: flick your thumb a little one way, then the other, about three times a second.';
  else if (onWall(S, g.y - 1)) say = 'The wall: a steep drop. You speed up fast and the gates sit far across, so start each turn early and make it round.';
  else if ((S.patches || []).some(p => p.kind === 'camber' && Math.abs(p.y - g.y) < 14)) say = 'An off-camber turn: the slope tilts away and your skis slide out. Come in high and turn early.';
  else if ((S.herds || []).some(h => h.come < g.y && h.y1 > S.y)) { const h = S.herds.find(q => q.come < g.y && q.y1 > S.y); at = { x: S.x, y: Math.max(S.y + 30, h.y0) }; say = h.band ? 'A few elk, running with you. Ski your gates and leave them room: they’re as solid as they look.' : 'A herd of elk: run with them. Stay between them, behind the big bull, and they carry you along, faster. Don’t ski into one: they’re as solid as they look.'; }
  else if ((S.creeks || []).some(c => !c.used && c.y > S.y && c.y < g.y)) { at = { x: g.x, y: S.creeks.find(c => !c.used && c.y > S.y && c.y < g.y).y }; say = 'A creek: cross on a snow bridge. The narrow one is on the line; the wide one is safer but longer. Ski straight across it.'; }
  else if ((S.powders || []).some(w => !w.lip && w.y0 > S.y - 2 && w.y0 < g.y)) { at = band(S.powders.find(w => !w.lip && w.y0 > S.y - 2 && w.y0 < g.y)); say = 'Deep powder: big, round turns float you up on it, faster and faster. Go straight and you sink and slow.'; }
  else if ((S.ramps || []).some(r => r.roll && !r.used && between(r))) { const r = S.ramps.find(q => q.roll && !q.used && between(q)); at = band({ y0: r.y }); say = 'A roll: a wave of snow right across the hill, and she hops off it wherever you cross. Point at the next gate before the top.'; }
  else if ((S.roofs || []).some(r => between({ y: r.y1 }))) { const r = S.roofs.find(q => between({ y: q.y1 })); at = { x: r.x, y: Math.max(S.y + 4, r.y0 - r.drift * 0.5) }; say = 'A hut, with snow drifted right up to its roof. Ski up the drift and along the top, and she flies off the front, over everybody on the deck. Or go round it: the clock doesn’t mind.'; }
  else if ((S.ramps || []).some(r => !r.used && !r.zone && !r.side && between(r))) { at = pt(S.ramps.find(r => !r.used && !r.zone && !r.side && between(r))); say = 'Line up with the ramp before you reach it. It carries you over the log, and you can’t steer in the air.'; }
  else if ((S.cornices || []).some(c => !c.used && between(c))) { at = band({ y0: S.cornices.find(c => !c.used && between(c)).y }); say = 'A cornice is coming. You fly wherever you cross it, so point at the next gate before the edge.'; }
  else if ((S.ridges || []).some(r => r.y1 > S.y && r.y0 < g.y)) { const r = S.ridges.find(q => q.y1 > S.y && q.y0 < g.y); at = { x: r.y0 > S.y ? r.x0 : (r.x0 + r.x1) / 2, y: Math.max(S.y + 4, r.y0) }; say = 'A ridge: keep to the middle of the raised lane, and steer gently. Off the edge is a fall.'; }
  else if (g.alt2) say = 'A three-way fork. The narrow middle way is quickest; the wider ones are safer.';
  else if (S.obs.some(o => o.kind === 'tower' && between(o))) { at = pt(S.obs.find(o => o.kind === 'tower' && between(o))); say = 'Swing wide round the lift tower, then cut back for the gate.'; }
  else if (patch && patch.kind === 'ice') { at = edge(patch); say = 'On the ice your skis slide wide after each turn. Start each turn early and steer back against the slide.'; }
  else if ((S.ramps || []).some(r => !r.used && r.zone && r.tan && r.y > S.y && r.y < g.y + 80)) { at = pt(S.ramps.find(r => !r.used && r.zone && r.tan && r.y > S.y && r.y < g.y + 80)); say = 'This ramp is angled. Come out of the gate above already going the way it points, and hold that line off the lip. You land the way it points.'; }
  else if ((S.ramps || []).some(r => !r.used && r.zone && r.y > S.y && r.y < g.y + 80)) { at = pt(S.ramps.find(r => !r.used && r.zone && r.y > S.y && r.y < g.y + 80)); say = 'Go straight at the ramp without turning, so you keep your speed and land in the zone.'; }
  else if ((S.crests || []).some(c => c.y > S.y && c.y < g.y)) { at = pt(S.crests.find(c => c.y > S.y && c.y < g.y)); const c = S.crests.find(q => q.y > S.y && q.y < g.y); say = `There’s a crest before the next gate. Its sign points ${c.side < 0 ? 'left' : 'right'}, to the gate, so drift that way before the top. Your skis go light over it.`; }
  else if (S.obs.some(o => o.lane && between(o))) say = 'A narrow lane through the trees. Stay in the middle and steer gently.';
  else if (patch && patch.kind === 'moguls') { at = edge(patch); say = 'Moguls ahead. Turn in the dips, not on the bumps, and start your turn early.'; }
  else if (g.alt) say = `The next gate is split by trees. The narrow side is quicker; the wide side on the ${g.alt.x < g.x ? 'left' : 'right'} is safer.`;
  else if ((S.patches || []).some(p => p.kind === 'berm' && Math.abs(p.y - g.y) < 8)) say = BANKS_MORE.chop < 1 ? 'Swing wide onto the smooth band of the bank round the next gate. It turns you and speeds you out. Cut inside it and you skid through chopped snow.' : BANKS.band ? 'Swing wide onto the smooth band of the bank round the next gate. It turns you and speeds you out. Too low does nothing, and over the top slows you.' : 'Swing a little wide onto the banked snow round the next gate. The higher you ride it, the faster you come out.';
  else if (after && after.y - g.y < 22) say = 'Gates stacked straight down. Keep your turns small and quick, close to the middle.';
  else if (g.kind === 'single') say = `Pass the next flag on its ${g.pass < 0 ? 'left' : 'right'}, the side its flag points to. Stay close to it.`;
  else if (after && after.y - g.y < 40) say = 'Two gates close together. Go through the first already heading for the second.';
  else if (after && Math.abs(after.x - g.x) > 6) say = `Pass the next gate near its ${after.x < g.x ? 'left' : 'right'} flag. The gate after it is on that side, so your turn starts sooner.`;
  else say = 'The next two gates line up. Go through the middle and keep your speed.';
  if (out) out.at = at;
  return say;
}

const MEDAL_ART = { 1: ['#e0a66f', '#a8683a', '#7a4824'], 2: ['#eef2f5', '#b4bfc9', '#7d8a96'], 3: ['#ffe08a', '#e1ad32', '#a57414'], 4: ['#e8f8ff', '#8fd3f0', '#3f8fb8'], 5: ['#ff8a7c', '#c8322a', '#83160f'] };
export const SCORE_ACTS = { at: 'under', look: 'tint' };
export const RETRY = { on: true, show: 4, at: 'pause' };
const smooth = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const SLIDE = 10;
export const COUNT_IN = { at: 'every', ran: false };
const seasonShown = () => FLOW.season === 'score' || FLOW.season === 'play';

function medalArt(m) {
  const [hi, mid, lo] = MEDAL_ART[m] || MEDAL_ART[3], id = 'slm' + m;
  const flake = '<g stroke="' + lo + '" stroke-width="1.3" stroke-linecap="round" opacity=".75">' + [0, 60, 120].map(a => `<path d="M24 31.5v13" transform="rotate(${a} 24 38)"/>`).join('') + '</g>';
  const face = m === 4
    ? `<path d="M15 33l9-6 9 6-9 15z" fill="url(#${id})" stroke="${lo}" stroke-width="1.2" stroke-linejoin="round"/><path d="M15 33h18M24 27l-4 6 4 15 4-15z" fill="none" stroke="${lo}" stroke-width=".9" opacity=".7"/>`
    : m === 5
      ? `<circle cx="24" cy="38" r="10.5" fill="url(#${id})" stroke="${lo}" stroke-width="1.2"/><path d="M24 31.6l1.9 4 4.3.4-3.3 2.8 1 4.2-3.9-2.3-3.9 2.3 1-4.2-3.3-2.8 4.3-.4z" fill="#fff" opacity=".9"/>`
      : `<circle cx="24" cy="38" r="10.5" fill="url(#${id})" stroke="${lo}" stroke-width="1.2"/><circle cx="24" cy="38" r="8" fill="none" stroke="${hi}" stroke-width=".9" opacity=".8"/>${flake}`;
  const n = el('span', { class: 'sl-sc-medal', role: 'img', 'aria-label': m === 5 ? 'Fastest line beaten' : MEDALS[m] + ' medal' });
  n.innerHTML = `<svg viewBox="0 0 48 52" width="42" height="46" aria-hidden="true"><defs><radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${hi}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${lo}"/></radialGradient></defs>`
    + `<path d="M14 2h8l5 22h-8z" fill="#2d4a6e"/><path d="M26 2h8l-5 22h-8z" fill="#c8322a"/><path d="M22 2h4l-1 6h-2z" fill="#16263a" opacity=".25"/>${face}</svg>`;
  return n;
}

const SCORE_ICONS = {
  gates: '<path d="M5 17V4l5 2.5L5 9"/><path d="M15 17V4l-5 2.5L15 9"/>',
  air: '<path d="M3 15c3-7 11-7 14 0"/><path d="M2 17h16"/>',
  bank: '<path d="M4 17c0-7 5-12 12-12"/><path d="M8 17c0-4.5 3.5-8 8-8"/>',
  speed: '<path d="M4 5l5 5-5 5"/><path d="M11 5l5 5-5 5"/>',
  trick: '<path d="M15.5 8.5A6 6 0 1 0 16 12"/><path d="M13 8.5h3v-3"/>',
  clean: '<path d="M5 10.5l3.2 3.2L15 6.5"/>',
  smooth: '<path d="M3 11c2.3-4 4.7-4 7 0s4.7 4 7 0"/>',
};

laidTimes(); laidRibbons();
const worldKind = n => (n >= 1 ? (planOf({ mode: 'course', course: n }) || {}).world : null) || null;

export default class Slalom {
  constructor(ctx) {
    this.ctx = ctx;
    this.shell = ctx.shell;
    this.stage = ctx.stage;
    this.S = null;
    this.dead = false;
    setFalling(store.get('opt:slalom:snowfall', true) !== false);
    const mode = store.get('opt:slalom:mode', 'course');
    this.mode = mode === 'open' || mode === 'daily' ? mode : 'course';
    this.course = clamp(store.get('opt:slalom:course', 1) | 0, 1, lastCourse());
    this.remix = store.get('opt:slalom:remix', false) === true;
    this.ghostMode = paceMode();
    this.practiceAt = 0;
    this.trail = []; this.way = [];
    this.lineTo = 0;
    this.keys = 0;
    this.drag = null;
    this.fingers = new Map();
    this.prev = { x: WIDE / 2, y: 0 };
    this.ghost = null;
    this.tape = null;
    this.seen = new Set();
    this.tries = new Map();
    this.falls = [];
    this.lift = 0; this.liftAt = 0;

    settleCards(localStorage, this.finishedCourses());
    this.wrap = el('div', { class: 'sl-wrap' });
    this.canvas = el('canvas', { class: 'sl-canvas', role: 'img', 'aria-label': 'The slope' });
    this.onCalm = () => { this.calm = switches.calm; }; this.onCalm(); this.offCalm = switches.watch(this.onCalm);
    if (typeof matchMedia === 'function') { this.calmQ = matchMedia('(prefers-reduced-motion: reduce)'); this.calmQ.addEventListener && this.calmQ.addEventListener('change', this.onCalm); }
    this.wrap.append(this.canvas);
    this.stage.append(this.wrap);
    this.g = this.canvas.getContext('2d');

    this.loop = realtime({
      tick: dt => this.tick(dt),
      draw: alpha => this.draw(alpha),
      onHold: () => this.held(),
      onGo: () => { this.isHere(); this.leadOn(); if (FLOW.coach) store.set('flow:coached', true); this.banner.hide(); if (this.hud) this.hud.clear(true); this.carded(false); this.hintState(); this.letGo(); this.wrap.classList.add('sl-going'); this.feelSync();
        if (this.early) { this.drag = this.finger(this.early); this.early = null; } },
    });
    this.getting = new Getting(this.wrap, { name: S => this.nameHere(S), draw: () => this.draw(0), courses: () => this.pickRun(),
      count: () => { if (setoffOn() && !this.startScr) this.settleAt = performance.now() / 1000; this.mist = false; if (!this.startScr) this.countIn(); } });
    lookStored(PICTURED()).then(() => { this.dayKnown(); setTimeout(() => tidyPictures(PICTURED()), 8000); });
    this.banner = tapToGo(this.wrap, () => this.go());
    goButton(this.banner.node);
    this.hud = makeHud(this.wrap);
    if (store.get('dev:flow') === 'cards') setFlow(FLOW_V1);
    this.finTap = null;
    tidyClasses();

    const b = el('button', { class: 'sl-pause', type: 'button', 'aria-label': 'Pause', html: '<svg class="sl-pause-bars" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="6.5" y="5" width="3.6" height="14" rx="1.2" fill="currentColor"/><rect x="13.9" y="5" width="3.6" height="14" rx="1.2" fill="currentColor"/></svg><svg class="sl-pause-lines" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 7.5h14M5 12h14M5 16.5h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>' });
    this.slides(b);
    b.addEventListener('click', () => {
      if (FLOW.chrome === 'full') { if (this.shell.menu && !this.mapEl) this.shell.menu(); return; }
      if (!this.loop.held) this.loop.hold();
    });
    this.wrap.append(b);
    this.clock = el('div', { class: 'sl-clock', 'aria-hidden': 'true' });
    this.wrap.append(this.clock);
    this.combo = el('div', { class: 'sl-combo', 'aria-hidden': 'true' });
    this.wrap.append(this.combo);
    this.take = el('div', { class: 'sl-take', 'aria-hidden': 'true', hidden: true });
    this.wrap.append(this.take);
    this.retryBtn = el('button', { class: 'sl-retry', type: 'button', 'aria-label': 'Retry', html: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5.5 12a6.5 6.5 0 1 0 2-4.7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M4.6 4.2v4.4H9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Retry</span>' });
    this.slides(this.retryBtn);
    this.retryBtn.addEventListener('click', () => { if (!this.retryBtn.classList.contains('on')) return; this.retryHide(); this.newRun(); });
    this.wrap.append(this.retryBtn);
    this.resumeBtn = el('button', { class: 'slf-resume', type: 'button', html: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7.5 5.2v13.6a.9.9 0 0 0 1.4.75l10-6.8a.9.9 0 0 0 0-1.5l-10-6.8a.9.9 0 0 0-1.4.75z" fill="currentColor"/></svg><span>Resume</span>' });
    for (const t of ['pointerdown', 'pointermove', 'pointerup', 'touchstart']) this.resumeBtn.addEventListener(t, e => e.stopPropagation(), { passive: true });
    this.resumeBtn.addEventListener('click', () => { if (this.resumeBtn.classList.contains('on')) this.countIn(); });
    this.wrap.append(this.resumeBtn);
    whenShut(() => setTimeout(() => this.backIn(), 0), () => this.resumeSync());
    if (typeof document !== 'undefined') document.documentElement.classList.toggle('sl-full', FLOW.chrome === 'full');
    if (typeof document !== 'undefined') document.documentElement.classList.toggle('sl-bare', FLOW.chrome === 'full' && FLOW.ui === 'bare');
    if (typeof document !== 'undefined' && FLOW.chrome === 'full' && music.set !== 'snowpop' && music.setSet) music.setSet('snowpop');
    this.wrap.addEventListener('pointerdown', e => this.down(e));
    this.wrap.addEventListener('pointermove', e => { if (this.startScr) this.startScr.moved(e); this.move(e); });
    const up = e => { if (this.startScr) this.startScr.lifted(e); this.leaves(e); if (this.early && this.early.pointerId === e.pointerId) this.early = null; };
    this.wrap.addEventListener('pointerup', up);
    this.wrap.addEventListener('pointercancel', up);
    this.wrap.addEventListener('touchstart', e => { haptics.hold(e); if (e.touches && e.touches.length === 1) this.alone(); }, { passive: false });
    this.vibe = haptics.drag(this.wrap, { wait: VIBE.wait });
    if (this.vibe) this.vibe.show(false);
    this.keyUp = e => { if (e.key === 'ArrowLeft' && this.keys < 0) this.keys = 0; else if (e.key === 'ArrowRight' && this.keys > 0) this.keys = 0; else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && twoWay(this.S)) this.S.ty = 0; };
    window.addEventListener('keyup', this.keyUp);

    if (typeof document !== 'undefined') {
      this.onAway = () => {
        if (document.hidden) { this.awayAt = Date.now(); return; }
        if (START.when === 'hour' && this.startOn() && this.awayAt && Date.now() - this.awayAt >= HOUR && this.S && (!this.S.ended || backOn('left')) && !document.querySelector('.scrim:not(.going)')) this.freshStart();
        this.awayAt = null;
      };
      document.addEventListener('visibilitychange', this.onAway);
    }
    this.ro = new ResizeObserver(() => { this.fit(); this.draw(0); });
    this.ro.observe(this.stage);
  }

  start() {
    this.shell.tools([
      { id: 'new', label: 'Retry', face: TOOL_FACE.retry, onTap: () => (timed(this.S) ? this.newRun() : this.askNew()) },
      { id: 'hint', label: 'Hint', face: TOOL_FACE.hint, onTap: () => this.showHint() },
      { id: 'runs', label: 'Courses', face: TOOL_FACE.courses, onTap: () => this.pickRun() },
    ]);
    upgradeSaves();
    const was = this.startOn() && !this.titled ? whereWas() : null;
    if (was) { this.backAt(was); return; }
    const saved = store.get('save:slalom');
    if (valid(saved) && !saved.ended && (saved.mode !== 'daily' || saved.day === dayOf())) {
      this.S = saved; countAhead(saved);
      this.mode = saved.mode;
      if (saved.mode === 'course') { this.course = saved.course; this.remix = !!saved.remix; }
      this.tape = null;
      if (this.startOn() && !this.titled) { this.newRun(); return; }
      COUNT_IN.ran = true;
      this.titled = true;
      this.build();
    } else { if (this.startOn() && !this.titled) this.goOn(); this.newRun(); }
  }
  backAt(was) {
    this.titled = true; COUNT_IN.ran = !was.left;
    if (was.mode === 'course' && !(was.course >= 1 && was.course <= lastCourse())) was.course = this.course;
    this.mode = was.mode; this.course = was.course; this.remix = was.remix; this.hillAsked = was.hill;
    if (was.ended) {
      const n = was.mode === 'course' && (statsOf('course', was.course).medal || 0) >= 1 ? nextCourse(was.course) : null;
      if (n != null) { this.course = n; this.remix = false; } else this.goOn();
    }
    const cl = document.documentElement.classList; cl.add('sl-short', 'sl-lit');
    this.newRun();
  }
  isHere() { whereIs({ mode: this.mode, course: this.course, remix: this.remix, hill: this.hillAsked }); }
  goOn() {
    dayBegins(this.finishes());
    const to = pickUp({ mode: this.mode, course: this.course, remix: this.remix });
    if (to.mode === this.mode && to.course === this.course && !!to.remix === !!this.remix) return;
    this.mode = to.mode; this.course = to.course; this.remix = to.remix;
    store.set('opt:slalom:mode', this.mode); store.set('opt:slalom:course', this.course); store.set('opt:slalom:remix', this.remix);
  }

  destroy() {
    if (this.calmQ && this.calmQ.removeEventListener) this.calmQ.removeEventListener('change', this.onCalm);
    this.offCalm();
    this.dead = true;
    this.stopCount();
    if (this.vibe) this.vibe.remove();
    if (this.startScr) { this.startScr.remove(); this.startScr = null; }
    if (this.onAway) document.removeEventListener('visibilitychange', this.onAway);
    this.save();
    this.loop.stop();
    this.getting.drop();
    clearTimeout(this.endTimer);
    this.ro.disconnect();
    window.removeEventListener('keyup', this.keyUp);
    if (this.mapKey) window.removeEventListener('keydown', this.mapKey);
    if (typeof document !== 'undefined') document.documentElement.classList.remove('sl-full', 'sl-bare', 'sl-scoring', 'sl-fin-day', 'sl-fin-dark');
    this.wrap.remove();
  }

  save() {
    const S = this.S;
    if (!S) return;
    if (S.ended || !S.started) store.del('save:slalom');
    else store.set('save:slalom', S);
  }
  pause() { this.loop.hold('away'); this.save(); }
  retryShow(S) {
    if (!RETRY.on || !this.retryBtn || FLOW.chrome !== 'full' || !timed(S) || S.practice || S.mode === 'open') return;
    if (tapNear(S)) { this.retryDue = S; return; }
    if (typeof document !== 'undefined') for (const k of ['right', 'pause', 'top']) document.documentElement.classList.toggle('sl-retry-' + k, RETRY.at === k);
    this.retryBtn.classList.add('on');
    clearTimeout(this.retryT);
    this.retryT = setTimeout(() => this.retryHide(), RETRY.show * 1000);
  }
  retryHide() { clearTimeout(this.retryT); if (this.retryBtn) this.retryBtn.classList.remove('on'); }
  homeTip() {
    if (!this.shell || !this.shell.iosTab || store.get('tip:slalom:home', false)) return false;
    store.set('tip:slalom:home', true);
    return true;
  }
  resume() { this.showBanner(); }


  newRun() {
    const old = this.S;
    if (old) { skiedAdd(old, true); ribbonsKeep(old); }
    if (old && old.started && !old.ended && !onHill(old)) this.record(old);
    clearTimeout(this.endTimer);
    if (TRIES.count && old && old.started && timed(old) && !old.practice && this.tape && this.tape.x.length > 4) {
      const k = runKey(old), list = this.tries.get(k) || [];
      list.unshift({ x: this.tape.x, y: this.tape.y, falls: this.falls.slice() });
      this.tries.set(k, list.slice(0, TRIES.count));
    }
    this.loop.hold();
    if (this.startScr) { this.startScr.remove(); this.startScr = null; }
    this.wantStart = this.startOn() && !this.titled;
    if (!this.wantStart) goingBack(this.mode, this.course);
    this.titled = true;
    this.cname = null;
    const place = this.hillAsked ? 'hill' : this.course;
    if (CNAME.on && FLOW.chrome === 'full' && this.mode === 'course' && !this.wantStart && this.cnameLast !== place
      && !(CNAME.when === 'first' && (this.cnamed || (this.cnamed = new Set())).has(place))) {
      this.cname = { at: null, word: this.hillAsked ? HILL_NAME : cnameWord(this.course), sig: sigOf(this.course) };
      (this.cnamed || (this.cnamed = new Set())).add(place);
      this.cnameLoop();
    }
    const own = opensOn() && this.mode !== 'course' ? (this.mode === 'daily' ? 'daily' : freeOn() ? 'free' : 'open') : null;
    if (own && CNAME.on && FLOW.chrome === 'full' && !this.wantStart && this.cnameLast !== own && !this.practiceAt) { this.cname = { at: null, ...this.ownName(own) }; this.cnameLoop(); }
    this.cnameLast = this.mode === 'course' ? place : own;
    this.mist = setoffOn() && !!this.scoreEl && !!this.scoreEl.fin && !this.calm;
    this.closeScore(true);
    if (this.finClock) { this.finClock.drop(); this.finClock = null; }
    if (this.zoomed) { this.canvas.style.scale = this.canvas.style.transformOrigin = ''; this.zoomed = false; }
    this.retryHide();
    sharpSettle();
    this.S = this.mode === 'course' ? newCourse(this.course, this.remix && remixOpen(this.course)) : this.mode === 'daily' ? newDaily(dayOf()) : newRun('open', 0, randomSeed(), freeOn() ? { free: true, cap: freePace() } : { from: this.openFrom() });
    if (!this.wantStart) this.isHere();
    if (this.mode === 'course') worldMeets(this.S, statsOf('course', this.course, this.S.remix), statsOf('course', this.course));
    if (this.practiceAt && timed(this.S)) this.S = practiceRun(this.S, this.practiceAt);
    countAhead(this.S);
    attachQuick(this.S);
    attachCollect(this.S);
    countJumps(this.S);
    this.takeKey = null;
    if (this.S.mode === 'open' && freeOn()) this.S.free = true;
    this.S.assist = speedOn(this.S.mode, this.S.course, this.S.remix);
    if (this.mode === 'course' && this.course === 1 && !this.S.remix && !this.S.practice && (this.hillAsked || hillDue(this.finishes(), statsOf('course', 1).played))) fromTheTop(this.S);
    if (this.S.mode === 'open' || (this.S.herds && this.S.herds.length)) wildLoad();
    const firstHere = !COUNT_IN.ran;
    COUNT_IN.ran = true;
    const coachFirst = FLOW.coach && !store.get('flow:coached', false);
    this.quickNext = COUNT_IN.at === 'every' && FLOW.start === 'hud' && !this.S.practice
      ? !firstHere && !coachFirst && !this.S.free
      : !!(old && timed(this.S) && runKey(old) === runKey(this.S) && (this.seen.has(runKey(this.S)) || this.S.practice));
    this.tape = timed(this.S) ? { x: [], y: [] } : null;
    store.del('save:slalom');
    this.build();
    warmMedals(this.S);
    if (this.S.mode === 'course' && nextCourse(this.S.course) != null) { warmMedals({ mode: 'course', course: nextCourse(this.S.course) }, 2e7); warmCollect(nextCourse(this.S.course)); }
    if (this.S.mode === 'course' && !this.S.remix && remixOpen(this.S.course)) warmMedals({ mode: 'course', course: this.S.course, remix: true }, 3e7);
  }

  dayKnown() {
    const S = this.S;
    if (this.dead || !this.startScr || !S || S.started || S.mode !== 'course' || S.practice || !worldLate(S, statsOf('course', this.course))) return;
    this.titled = false; COUNT_IN.ran = false;
    this.newRun();
  }

  build() {
    const S = this.S;
    this.finTap = null; this.cued = new Set(); this.cueAt = -1; this.teach = null; this.near = null; this.reach = null; this.mark = null; if (this.hud) this.hud.unpin();
    if (this.hud) this.hud.clear();
    const race = FLOW.start === 'hud' && FLOW.look === 'race' && !S.practice;
    RACE.start = race && S.mode !== 'open' ? (({ goal, note }) => ({ name: this.nameHere(S), lines: [goal, note].filter(Boolean) }))(this.startWords(S)) : null;
    RACE.open = race && S.mode === 'open' && !opensOn() ? (({ goal, note }) => this.trailhead(S, goal, note))(this.startWords(S)) : null;
    this.finDetails = null;
    RACE.fin = FLOW.finish === 'hud' && FLOW.look === 'race' && FLOW.board !== 'off' && timed(S) && !S.practice ? FLOW.chrome === 'full' ? { down: RACE_DOWN, timer: true, lines: [
      { kind: 'label', text: nameOf(S.mode, S.course, S.remix).toUpperCase() + (statsOf(S.mode, S.course, S.remix).bestTime != null ? ' · BEST' : '') },
      { kind: 'time', text: statsOf(S.mode, S.course, S.remix).bestTime != null ? fmtRun(statsOf(S.mode, S.course, S.remix).bestTime) : '–:––.––', color: statsOf(S.mode, S.course, S.remix).bestTime != null ? '#ffffff' : '#5d7493' },
    ] } : { down: RACE_DOWN, lines: [
      { text: nameOf(S.mode, S.course, S.remix).toUpperCase(), size: 2.6, color: '#ffd54a' },
      { text: statsOf(S.mode, S.course, S.remix).bestTime != null ? `BEST ${fmtRun(statsOf(S.mode, S.course, S.remix).bestTime)}` : 'NO TIME YET', size: 3.4, color: '#ffffff' },
    ] } : null;
    this.way = [];
    this.trail = S.started || S.practice || (S.mode === 'open' && !opensOn()) ? [] : tracksIn(S, S.gates[0] && S.gates[0].x > S.x ? -1 : 1);
    this.lineTo = 0;
    this.hintSay = null;
    this.prev = { x: S.x, y: S.y };
    this.ghost = null;
    this.wordsWait = firstOn('words') && S.mode === 'course' && this.finishes() < 2;
    if (this.lead && this.lead.S !== S) { this.lead.drop(); this.lead = null; }
    this.gap = null;
    this.gapLast = -1; this.gapWas = null;
    this.missAt = null;
    this.falls = [];
    this.lift = 0; this.liftAt = 0; this.viewBottom = null;
    const os = S.mode === 'open' && !S.free ? stats.get('slalom-open') : null;
    this.goalsLeft = os ? openGoals(os.goalLevel || 0).filter(g => !(os.goalDone || []).includes(g.id)) : null;
    this.goalsWere = (this.goalsLeft || []).map(g => g.id);
    S.goalBanks = !!(this.goalsLeft && this.goalsLeft.some(g => g.id === 'banks'));
    S.chalWon = S.mode === 'course' && !!statsOf(S.mode, S.course, S.remix).challenge;
    this.pickGhost();
    this.getting.open(S);
    this.fit();
    if (hillEnd(S)) mountain(hillLight(S)); else warmFinish(S, nameOf(S.mode, S.course, S.remix));
    if (!this.wantStart && !this.startScr) warmHead();
    this.refresh();
    if (this.shell.title) this.shell.title(this.nameHere(S), runMark(S.mode === 'course' ? runOf(S.course) : S.mode === 'daily' ? likeOf(S.day) : S.mode));
    this.draw(0);
    this.stopCount();
    this.flag = flagOf(S, openBest()); this.planted = null;
    this.hillHints(S);
    if (this.quickNext) { this.quickNext = false; if (setoffOn()) this.settleAt = performance.now() / 1000; this.countIn(); } else { if (opensOn() && setoffOn() && S.free && !this.wantStart) this.settleAt = performance.now() / 1000; this.showBanner(); }
    if (opensOn() && OPENS.wait && S.free && !this.wantStart) this.rideLoop();
    const pick = this.linePick(S);
    if (!onHill(S) && (this.lineShows(S) || (HINTS.card && pick !== 'off') || pick === 'always')) this.showHint(true);
    if (hintLine() === 'always') S.helped = true;
    if (this.wantStart) { this.wantStart = false; this.showStart(); }
  }

  nameHere(S) { return onHill(S) ? HILL_NAME : nameOf(S.mode, S.course, S.remix); }
  lineShows(S) { return S.mode === 'course' && S.course <= 2 && !S.remix && !(statsOf(S.mode, S.course).played > 0); }

  hillHints(S) {
    if (this.guide && this.guide.S !== S) { this.guide.drop(); this.guide = null; }
    const on = onHill(S); document.documentElement.classList.toggle('sl-onhill', on);
    if (on && !this.guide) this.guide = new HillHints(this, S);
  }
  hillMoved(S, d) {
    for (const L of [this.trail, this.way, this.falls]) for (const p of L) p.y += d;
    this.prev.y += d; if (this.eyeAt) this.eyeAt.y += d;
    sceneMoved(S, d);
  }
  hillDone(S) {
    hillSkied(); this.hillAsked = false; this.falls = []; this.missAt = null; this.gap = null; this.gapLast = -1; this.gapWas = null;
    document.documentElement.classList.remove('sl-onhill'); this.retryHide(); this.pickGhost(); hillBell(); if (this.shell.title) this.shell.title(this.nameHere(S), runMark(runOf(S.course)));
    if (this.lineShows(S)) this.showHint(true);
    this.refresh();
  }

  startOn() { return FLOW.chrome === 'full' && typeof document !== 'undefined'; }
  showStart() {
    const S = this.S;
    if (!S || this.dead || this.startScr) return;
    if (!this.loop.held) this.loop.hold();
    this.stopCount();
    this.startScr = new StartScreen(this, { name: this.nameHere(S), night: darkOf(S), courses: this.courseList(), behind: worldBehind(S),
      mark: runMark(S.mode === 'course' ? runOf(S.course) : S.mode === 'daily' ? likeOf(S.day) : S.mode, 15),
      wren: WREN_SHOW.start === 'cover' ? (pose => wrenNode({ wear: wearNow(darkOf(S)), pose, mood: coverMood(pose), flow: wrenFlowOf(pose) }, 'sl-start-wren'))(nextPose()) : null,
      rest: warmHead,
      wind: (k, lp) => { try { loopAt('rush', k * START_WIND.gain, lp || START_WIND.lp, START_WIND.tau); } catch {  } } });
    this.feelSync();
  }

  freshStart() {
    const S = this.S;
    if (!S || this.dead || this.startScr) return;
    if (!S.started && !(S.mode === 'daily' && S.day !== dayOf())) { this.showStart(); return; }
    this.titled = false;
    if (S.ended || S.mode === 'daily') this.goOn();
    this.newRun();
  }

  askNew() {
    const S = this.S;
    if (S && S.started && !S.ended && passed(S) >= 3 && !S.free) {
      this.loop.hold();
      this.shell.dialog({
        title: 'Start over?',
        text: S.mode === 'open' ? 'Your gates so far still count toward your best.' : 'This run won’t count.',
        center: true,
        actions: [{ label: 'Keep going' }, { label: 'Start over', primary: true, onTap: () => this.newRun() }],
      });
    } else this.newRun();
  }

  intro(S = this.S) {
    const s = statsOf(S.mode, S.course, S.remix);
    if (S.mode === 'open') {
      return '';
    }
    const best = s.bestTime == null ? '' : ` Best ${fmtRun(s.bestTime)}.`;
    const feat = S.feat || [];
    if (S.mode === 'daily') {
      const things = feat.length ? `, with ${listOf(feat.map(f => FEATURES[f].name))}` : '';
      if (TIDY.daily === 'short') return `Plays like ${RUNS[likeOf(S.day)]}${things}.${best}`;
      const more = dailyLine(s, S.day);
      return `${weekdayName(S.day)}, ${dateOf(S.day)}. Plays like ${RUNS[likeOf(S.day)]}: ${S.gates.length} gates, with ${listOf(feat.map(f => FEATURES[f].name))}.${best}${more ? ' ' + more : ''}`;
    }
    if (S.remix) return `${remixWords(S.course)}${best}`.trim();
    const key = sigOf(S.course), sig = SIGS[key], shot = CARD.SHOTS[key];
    const count = TIDY.count === 'cut' ? '' : `${S.gates.length} gates. `;
    const words = TIDY.words === 'cut' || (TIDY.words === 'auto' && shot && (shot.words || shot.steps)) ? '' : sig.how;
    return `${count}${words}${best}`.trim();
  }

  showBanner() { this.bannerNow(); this.feelSync(); }
  bannerNow() {
    const S = this.S;
    if (!S || S.ended || !this.loop.held || this.mapEl) { this.banner.hide(); if (!(S && S.ended) || this.mapEl) this.hud.clear(); this.carded(false); this.hintState(); return; }
    if (!S.started && !S.practice && FLOW.start === 'hud') { this.banner.hide(); this.carded(false); this.hudStart(S); this.hintState(); return; }
    this.hud.clear();
    if (S.started && this.hintSay) this.banner.show('Hint', this.hintSay);
    else if (S.started && FLOW.chrome === 'full') { this.banner.hide(); this.carded(false); this.hud.clear(true); this.clockShow(S); this.hintState(); return; }
    else if (S.started) this.banner.show('Paused', tell('paused'));
    else if (S.practice) this.banner.show('Practice', tell('practiceCard'));
    else this.banner.show(nameOf(S.mode, S.course, S.remix), this.intro(), this.introMore());
    this.banner.node.classList.toggle('sl-hintcard', !!(S.started && this.hintSay));
    this.carded(!S.started);
    this.hintState();
  }
  hudStart(S) {
    const { goal, note } = this.startWords(S);
    const how = '', coach = FLOW.coach && !store.get('flow:coached', false) && !S.practice;
    if (FLOW.look === 'race') {
      if (S.mode === 'open') RACE.open = opensOn() ? null : this.trailhead(S, goal, note);
      else RACE.start = { name: this.nameHere(S), lines: [goal, note].filter(Boolean) };
      this.hud.start({ name: '', goal: '', note: '', how, race: true, coach });
      this.draw(0);
      return;
    }
    this.hud.start({ name: this.nameHere(S), goal, note, how, coach });
  }
  trailhead(S, goal, note) {
    return { lines: [
      { text: 'OPEN HILL', size: 3, color: '#fbe9c8' },
      ...(note ? [{ text: note, size: 2.5, color: '#f3dfbd', weight: 500 }] : []),
      ...(goal ? [{ text: goal, size: 2.2, color: '#ffd54a' }] : []),
    ] };
  }
  startWords(S) {
    const s = statsOf(S.mode, S.course, S.remix);
    let note = '';
    if (S.mode === 'daily') note = this.intro(S).replace(/ Best [^.]*\.?$/, '');
    else if (S.remix) note = remixWords(S.course);
    else if (S.mode === 'open') note = S.free ? 'Free ride: no score, no end' : `Scored: ${OPEN_SHORT.false(CHANCES).toLowerCase().replace(/\.$/, '')}`;
    const goal = S.mode === 'open' ? (openBest() != null ? `Your best: ${distText(openBest())}` : '') : this.goalLine(S, s);
    return { goal, note, first: !(s.played > 0) };
  }
  cueCheck(S) {
    if (FLOW.teachIn === 'courses' && S.mode !== 'course') return;
    if (S.world && S.world.led === 'light') return;
    if (S.time - (this.cueAt ?? -1) < 0.25 && S.time >= (this.cueAt ?? -1)) return;
    this.cueAt = S.time;
    if (S.mode === 'course' && (statsOf(S.mode, S.course, S.remix).won || 0) >= FLOW.cueRuns) return;
    const seeTo = this.viewBottom != null && this.unit ? this.viewBottom - (this.h * 0.18) / this.unit : Infinity;
    const taught = store.get('flow:taught', []), again = TEACH.again ? store.get('flow:again', []) : [];
    const learnt = k => taught.includes(k) && !again.includes(k);
    const said = k => this.cued.has(k) || (FLOW.talk === 'special' && (FLOW.teach === 'off' || learnt(k)));
    const out = {};
    let c = cueOf(aheadWords(S, out));
    if (c) this.near = { kind: c.split(':')[0], at: S.time };
    if ((!c || said(c.split(':')[0])) && FLOW.lead > 0 && S.speed > 1) {
      const y = Math.max(S.y, Math.min(S.y + S.speed * FLOW.lead, seeTo));
      let n = S.next;
      while (n < S.gates.length && (S.gates[n].kind === 'closed' ? S.gates[n].y + S.gates[n].h / 2 : S.gates[n].y) <= y) n++;
      const far = n > S.next ? cueOf(aheadWords({ ...S, y, next: n }, out)) : null;
      c = far && !said(far.split(':')[0]) ? far : null;
    }
    if (!c || said(c.split(':')[0])) return;
    if (out.at && out.at.y > seeTo) return;
    if (S.mirror) c = c.replace(/\b(left|right)\b/g, w => (w === 'left' ? 'right' : 'left'));
    const kind = c.split(':')[0];
    this.cued.add(kind);
    if (FLOW.teach === 'show' && !learnt(kind)) {
      if (!taught.includes(kind)) store.set('flow:taught', [...taught, kind]);
      this.teachShow(S, c, out.at);
    } else this.showCue(c, out.at, readSecs(c), false);
  }
  teachWay(S, n, end, c) {
    const pts = skied(S, clamp(n - S.next + 1, 1, 7)).filter((p, i, a) => i === 0 || a[i - 1].y < end);
    if (/^Flat/.test(c)) pts.forEach(p => { if (onFlat(S, p.y)) p.x += (Math.floor(p.t / 0.33) % 2 ? 1 : -1) * 1.3; });
    return pts;
  }
  teachShow(S, c, at) {
    if (/^Elk/.test(c)) return;
    const y = (at ? at.y : S.y) + TEACH.past;
    let n = S.next;
    while (n < S.gates.length && S.gates[n].y < y) n++;
    n = Math.min(S.gates.length, n + TEACH.gates - 1);
    const g = S.gates[n], end = g ? g.y + (g.kind === 'closed' ? g.h / 2 : 0) + 2 : S.finish != null ? S.finish : y;
    const pts = this.teachWay(S, n, end, c);
    if (pts.length < 2) return;
    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    const was = this.teach && this.teach.seen > S.y ? this.teach : null;
    this.teach = { pts, at, t0: S.time, end: pts[pts.length - 1].y, from: now, kind: c.split(':')[0], had: was ? { y: was.seen, a: was.alpha } : null };
    if (TEACH.ring && at) this.mark = { x: at.x, y: at.y, from: now, until: now + 2.4, spot: false };
    const words = TEACH.words === 'word' ? this.teach.kind : TEACH.words === 'short' ? c : '';
    if (words && at && FLOW.pin === 'snow' && FLOW.chrome === 'full') this.hud.pin(words, 'sign', at, readSecs(words));
    else if (words && this.hud) this.hud.cue(words, readSecs(words), false);
  }
  teachSlip(S) {
    if (!TEACH.again || FLOW.teach !== 'show' || (FLOW.teachIn === 'courses' && S.mode !== 'course') || S.practice) return;
    const kind = this.teach ? this.teach.kind : this.near && S.time - this.near.at < 2.5 ? this.near.kind : null;
    if (!kind) return;
    if (this.teach) this.teach.slipped = true;
    const again = store.get('flow:again', []);
    if (!again.includes(kind)) store.set('flow:again', [...again, kind]);
  }
  teachDone(T) {
    this.teach = null;
    if (T.slipped || !TEACH.again) return;
    const again = store.get('flow:again', []);
    if (again.includes(T.kind)) store.set('flow:again', again.filter(k => k !== T.kind));
  }
  teachNow(S) {
    const T = this.teach;
    if (!T || S.ended) return null;
    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000, t = now - T.from;
    if (S.y > T.end || t > 12) { this.teachDone(T); return null; }
    const left = T.end - S.y, fade = Math.max(T.had ? T.had.a : 0, Math.min(1, t / 0.2)) * Math.min(1, left / 6);
    if (TEACH.off > 0 && !(S.air > 0) && !(S.down > 0) && Math.abs(S.time - (T.laid ?? T.t0)) > 0.5) {
      const by = T.pts.find(p => p.y > S.y + 0.5);
      if (by && Math.abs(S.x - by.x) > TEACH.off) {
        let n = S.next; while (n < S.gates.length && S.gates[n].y < T.end - 2.5) n++;
        const pts = this.teachWay(S, Math.min(S.gates.length, n), T.end, T.kind);
        T.laid = S.time; if (pts.length > 1) { T.had = { y: T.seen || 0, a: T.alpha || 0 }; T.pts = pts; }
      }
    }
    const grow = TEACH.draw > 0 ? Math.min(1, t / TEACH.draw) : 1, tEnd = T.pts[0].t + (T.pts[T.pts.length - 1].t - T.pts[0].t) * grow;
    const way = T.pts.filter(p => p.y > S.y + 0.5 && (p.t <= tEnd || (T.had && p.y <= T.had.y))), near = way[0], off = near ? S.x - near.x : 0, reach = Math.min(40, 2.2 * Math.abs(off));
    const pts = [{ x: S.x, y: S.y, t: S.time }, ...way.map(p => {
      const f = reach > 1 ? Math.min(1, (p.y - S.y) / reach) : 1;
      return f < 1 ? { ...p, x: p.x + off * (1 - f * f * (3 - 2 * f)) } : p;
    })];
    T.seen = way.length ? way[way.length - 1].y : 0; T.alpha = fade;
    let ghost = null;
    if (TEACH.look === 'ghost') {
      const gt = S.time + TEACH.lead, i = T.pts.findIndex(p => p.t >= gt);
      if (i > 0) { const a = T.pts[i - 1], b = T.pts[i], f = (gt - a.t) / ((b.t - a.t) || 1); ghost = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, i }; }
    }
    return { look: TEACH.look, pts, all: T.pts, at: T.at, alpha: fade, ghost, end: T.end };
  }
  showCue(c, at, secs, slow) {
    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    if (at && FLOW.point !== 'none') this.mark = { x: at.x, y: at.y, from: now, until: now + secs, spot: FLOW.point === 'spot' && slow };
    if (at && FLOW.pin === 'snow' && FLOW.chrome === 'full') this.hud.pin(c, 'sign' + (slow ? ' slow' : ''), at, secs);
    else this.hud.cue(c, slow ? secs : 2.8, slow);
  }
  carded(on) {
    if (typeof document !== 'undefined') document.documentElement.classList.toggle('sl-carded', !!on);
  }
  goalLine(S, s) {
    const have = s.medal || 0, top = topMedal(), c = S.mode === 'course' ? challengeOf(S) : null;
    if (have < top) {
      const m = have + 1, clean = m === 4 ? ', every gate and no falls' : m >= CLEAN.gates ? ', every gate' : '';
      return `${MEDALS[m]}: ${fmtRun(medalTime(S, m))}${clean}`;
    }
    if (c && !s.challenge) return 'Challenge: ' + c.text.charAt(0).toLowerCase() + c.text.slice(1);
    return s.bestTime != null ? `Beat your best: ${fmtRun(s.bestTime)}` : '';
  }
  introMore(S = this.S, pickRemix = null) {
    if (S.mode === 'open') return this.openCard();
    if (!timed(S)) return null;
    const box = el('div', { class: 'sl-start' });
    const rx = S.mode === 'course' && remixOpen(S.course);
    if (rx) box.append(this.remixSwitch(S, pickRemix || undefined));
    const fresh = structuredClone(S), done = S.mode === 'course' && statsOf(S.mode, S.course, S.remix).won > 0;
    delete fresh.quick;
    const h = Math.round(clamp((typeof innerHeight === 'number' ? innerHeight : 800) * 0.25, 140, 200)) - (rx ? REMIX_ROOM : 0);
    box.append(CARD.vignette(() => structuredClone(fresh), { h, sig: S.mode === 'course' ? sigOf(S.course) : null, short: done }));
    const s = statsOf(S.mode, S.course, S.remix);
    if (TIDY.goals === 'four') box.append(CARD.chips(goalChips(S, s)));
    else if (TIDY.goals === 'next') {
      const g = this.goalLine(S, s);
      if (g) box.append(el('p', { class: 'sl-goal' }, el('span', { class: 'sl-goal-k', text: 'Your goal' }), el('span', { class: 'sl-goal-v', text: g })));
    }
    return box;
  }
  openFrom() {
    const want = store.get('opt:slalom:openFrom', 0) | 0, best = stats.get('slalom-open').bestScore || 0;
    return openStarts(best).some(([n]) => n === want) ? want : 0;
  }
  setStart(n) {
    store.set('opt:slalom:openFrom', n | 0);
    if (this.mode !== 'open' || (this.S && this.S.started && !this.S.ended)) { this.draw(0); return; }
    this.newRun();
  }
  segRow(cls, label, opts, pick) {
    const row = el('div', { class: cls + ' set-speed', role: 'radiogroup', 'aria-label': label });
    for (const [val, name, on] of opts) {
      const b = Array.isArray(name)
        ? el('button', { type: 'button', role: 'radio', 'aria-checked': String(!!on) }, el('b', { text: name[0] }), el('small', { text: name[1] }))
        : el('button', { type: 'button', role: 'radio', 'aria-checked': String(!!on), text: name });
      b.addEventListener('click', e => { e.stopPropagation(); pick(val); });
      row.append(b);
    }
    for (const t of ['pointerdown', 'pointerup', 'touchstart']) row.addEventListener(t, e => e.stopPropagation());
    return row;
  }
  openCard(v = null, act = null) {
    const S = this.S, box = el('div', { class: 'sl-start sl-opencard' });
    v = v || { free: !!S.free, from: S.from || 0, cap: S.cap || FREE.cap };
    act = act || { free: f => this.setFree(f), start: n => this.setStart(n), pace: n => this.setFreePace(n) };
    const st = stats.get('slalom-open');
    box.append(this.modeTiles(v.free, act.free));
    if (v.free) {
      box.append(this.setting('Gets harder until', 'Then it stays that hard.',
        this.segRow('sl-free sl-from', 'Gets harder until', FREE.paces.map(([n, name]) => [n, name, v.cap === n]), act.pace)));
      return box;
    }
    if (st.bestScore) box.append(el('p', { class: 'sl-open-best', text: `Your best: ${fmtNum(st.bestScore)} gates` }));
    const starts = openStarts(st.bestScore);
    if (starts.length > 1) {
      box.append(this.setting('Start from', 'The gates you skip still count.',
        this.segRow('sl-free sl-from', 'Start from', starts.map(([n, name]) => [n, n ? [`Gate ${n}`, name] : 'Top', v.from === n]), act.start)));
    }
    const L = st.goalLevel || 0, done = st.goalDone || [];
    if (TIDY.open === 'short') {
      const g = openGoals(L).find(q => !done.includes(q.id));
      if (g) box.append(el('p', { class: 'sl-goal' }, el('span', { class: 'sl-goal-k', text: 'Your goal' }), el('span', { class: 'sl-goal-v', text: g.text })));
      return box;
    }
    const list = el('ul', { class: 'sl-goallist' });
    for (const g of openGoals(L)) {
      const on = done.includes(g.id);
      list.append(el('li', { class: on ? 'done' : '' }, el('span', { class: 'sl-box', 'aria-hidden': 'true', text: on ? '✓' : '' }), el('span', { text: g.text }), on ? el('span', { class: 'sl-vh', text: ' (done)' }) : ''));
    }
    box.append(el('div', { class: 'sl-setting sl-goals' }, el('div', { class: 'sl-from-label', text: 'Goals' }), list));
    return box;
  }
  setting(label, note, row) {
    return el('div', { class: 'sl-setting' }, el('div', { class: 'sl-from-label', text: label }), row, note ? el('p', { class: 'sl-setting-note', text: note }) : '');
  }
  mapOpenBox() {
    const box = el('div', { class: 'sl-start sl-mapcard sl-mapopen' });
    const show = () => {
      box.replaceChildren(...this.openCard(
        { free: freeOn(), from: this.openFrom(), cap: freePace() },
        {
          free: f => { store.set('opt:slalom:free', !!f); show(); },
          start: n => { store.set('opt:slalom:openFrom', n | 0); show(); },
          pace: n => { store.set(freeKey(), n | 0); show(); },
        }).childNodes);
    };
    show();
    return box;
  }
  modeTiles(on, pick) {
    const row = el('div', { class: 'sl-modes', role: 'radiogroup', 'aria-label': 'How to ski the Open hill' });
    for (const [free, name, what] of OPEN_MODES) {
      const b = el('button', { type: 'button', role: 'radio', 'aria-checked': String(on === free) },
        el('b', { text: name }), el('span', { text: (TIDY.open === 'short' ? OPEN_SHORT[free] : what)(CHANCES) }));
      b.addEventListener('click', e => { e.stopPropagation(); pick(free); });
      row.append(b);
    }
    for (const t of ['pointerdown', 'pointerup', 'touchstart']) row.addEventListener(t, e => e.stopPropagation());
    return row;
  }
  setFreePace(n) {
    store.set(freeKey(), n | 0);
    if (this.mode !== 'open' || (this.S && this.S.started && !this.S.ended)) { this.draw(0); return; }
    this.newRun();
  }
  setFree(free) {
    store.set('opt:slalom:free', !!free);
    if (this.mode !== 'open') return;
    if (this.S && this.S.started && !this.S.ended && !this.S.free && passed(this.S) >= 3) { this.draw(0); return; }
    this.newRun();
  }

  remixSwitch(S, pick = rx => this.setRemix(rx)) {
    const row = this.segRow('sl-free sl-remix', 'Course or its remix', [[false, 'Course', !S.remix], [true, 'Remix', !!S.remix]], pick);
    return row;
  }
  setRemix(rx) {
    this.remix = !!rx;
    store.set('opt:slalom:remix', this.remix);
    if (this.mode !== 'course' || !!(this.S && this.S.remix) === this.remix) return;
    if (this.S && this.S.started && !this.S.ended && passed(this.S) >= 3) { this.draw(0); return; }
    this.practiceAt = 0;
    this.newRun();
  }

  held() { this.wrap.classList.remove('sl-going'); this.letGo(); this.keys = 0; haptics.dragging(false); this.showBanner(); this.save(); this.draw(0); }

  feelSync() {
    const S = this.S;
    const ready = !this.dead && !!S && !S.ended && !this.mapEl && !this.scoreEl && !this.banner.shown;
    haptics.dragging(ready);
    this.resumeSync();
    if (this.vibe && this.vibe.layer) this.vibe.layer(this.startScr ? 71 : 50);
  }

  resumeSync() { if (!this.resumeBtn) return; const on = firstOn('pause') && this.waiting(); this.resumeBtn.classList.toggle('on', on); if (on) this.retryHide(); }
  waiting() {
    const S = this.S;
    return !this.dead && !!S && S.started && !S.ended && this.loop.held && !this.counting && !this.startScr && !this.mapEl && !this.scoreEl && !this.banner.shown && !menuOpen()
      && FLOW.chrome === 'full' && !(typeof document !== 'undefined' && document.querySelector('.scrim:not(.going), .set:not(.going)'));
  }
  backIn() {
    if (firstOn('back') && menusOn() && MENUS.resume === 'count' && this.waiting() && !document.hidden) this.countIn();
    else this.feelSync();
  }

  go() {
    sfxLoad();
    const S = this.S;
    if (this.dead || !S || S.ended || this.getting.holds(S)) return;
    haptics.tick();
    if (timed(S)) this.seen.add(runKey(S));
    this.hintSay = null;
    const counted = this.counting;
    this.stopCount();
    if (counted) this.countGo();
    if (setoffOn()) document.documentElement.classList.toggle('sl-setoff', !(S.time > 0));
    this.loop.go();
  }

  leadOn() {
    const S = this.S;
    if (this.lead && this.lead.S !== S) { this.lead.drop(); this.lead = null; }
    if (!this.lead && S && !(S.time > 0) && timed(S) && !S.practice && FLOW.chrome === 'full' && !this.keys && (onHill(S) || leadWanted(this.finishes()))) this.lead = new Lead(this, S);
  }

  edgeBite(S, dt, flying) {
    const B = EDGE_BITE, r = Math.abs(S.vx - (this.vx0 ?? S.vx)) / Math.max(dt, 1e-3);
    this.vx0 = S.vx;
    if (this.biteRun !== S) { this.biteRun = S; this.biteAvg = 20; this.biteHot = 0; this.biteRest = 0; this.turnSm = 0; }
    this.turnSm += (r - this.turnSm) * Math.min(1, dt / B.turn);
    this.biteRest -= dt;
    if (S.speed < B.speed || flying || S.down > 0) { this.biteHot = 0; return; }
    this.biteAvg += (r - this.biteAvg) * dt / B.avg;
    this.biteHot = r > B.k * this.biteAvg && r > B.floor ? this.biteHot + dt : 0;
    if (this.biteHot >= B.hold && this.biteRest <= 0) { this.biteHot = 0; this.biteRest = B.rest; sfx('edge', { pan: Math.sign(S.vx) * 0.3, rate: 1 + (Math.random() * 2 - 1) * B.vary, gain: 1 - Math.random() * B.soft }); }
  }

  countIn() {
    const S = this.S, under = !!S.started;
    sfxLoad();
    const c = this.countEl();
    c.style.top = under && menusOn() && this.w ? (100 * countSpot(S.gates.slice(S.next, S.next + 4).map(q => { const x = (this.mirrored ? WIDE - q.x : q.x) * this.unit, half = ((q.w || 6) / 2 + 2) * this.unit; return { x0: x - half, x1: x + half, y: SKIER_AT * this.h + (q.y - S.y) * this.unit }; }), this.w, this.h)).toFixed(0) + '%' : '';
    this.banner.hide();
    this.feelSync();
    if (FLOW.start === 'hud' && !S.started && !S.practice) this.hudStart(S);
    this.hintState();
    this.stopCount();
    if (this.getting.holds(S)) return;
    const clock = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
    let k = 3, each = 0, first = 0, start = 0;
    this.counting = true; this.resumeSync();
    this.count = null; this.ready = null;
    this.idleLoop();
    const next = () => {
      if (k === 3) {
        ({ each, first } = countPace(music.beat)); start = clock();
        this.count = { at: start / 1000, first, each };
        if (setoffOn() && SETOFF.ready && !under) { const kind = nextReady(this.didReady || (this.didReady = [])); this.didReady = [...this.didReady, kind].slice(-3); this.ready = { kind, side: Math.random() < 0.5 ? -1 : 1, p: 0 }; }
      }
      if (this.dead || this.S !== S || !!S.started !== under || !this.loop.held) { this.stopCount(); return; }
      const away = this.mapEl || (typeof document !== 'undefined' && (document.hidden || document.querySelector('.scrim:not(.going)')));
      if (away) { this.stopCount(); this.showBanner(); return; }
      if (k === 0) { this.go(); return; }
      c.style.setProperty('--each', (k === 3 ? first : each) + 's');
      this.countShow(String(k), false);
      k--;
      this.countT = setTimeout(next, Math.max(0, start + (first + (2 - k) * each) * 1000 - clock()));
    };
    if (this.mist) { this.mist = false; this.countT = setTimeout(next, MIST_WAIT * 1000); }
    else if (under && menusOn()) this.countT = setTimeout(next, 180);
    else next();
  }
  countPhase() { return this.counting && this.count && typeof performance !== 'undefined' ? phaseOf(this.count, performance.now() / 1000) : null; }
  readyNow(S) {
    const R = this.ready, p = this.countPhase() ?? (!S.started && this.goAt != null && performance.now() / 1000 - this.goAt < 0.3 && R ? R.p : null);
    if (p == null || !R || this.startScr) return null;
    if (SETOFF.sound) for (const [, name, o] of readySounds(R.kind, R.p, p)) sfx(name, o);
    if (SETOFF.sound && R.p < SET.from + 0.25 && p >= SET.from + 0.25) sfx('poletick', { gain: 0.34, rate: 0.92 });
    if (R.p < 2.05 && p >= 2.05) breathOut(S);
    R.p = p;
    const g = S.gates[S.next], gx = g ? (g.kind === 'single' ? g.pole + g.pass * 1.5 : g.x) : S.x;
    return readyPose(R.kind, p, R.side, g ? clamp(Math.atan2(-(gx - S.x), Math.max(6, g.y - S.y)), -0.7, 0.7) : 0);
  }
  idleLoop() {
    this.countAt = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
    if (!(LIFE.act.wait || LIFE.breath.show || LIFE.snow.weather !== 'off') || typeof requestAnimationFrame !== 'function') return;
    const S = this.S;
    const frame = () => {
      if (this.dead || this.S !== S || !this.counting || !this.loop.held || (S.started && !menusOn())) return;
      this.draw(0);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  ownName(own) {
    if (own === 'daily') { const day = dayOf(); return { word: OPENS.day === 'today' ? 'Today' : weekdayName(day), sig: 'day', under: { run: likeOf(day), text: dateOf(day).toUpperCase() } }; }
    if (own === 'free') return { word: 'Free ride', sig: 'ride' };
    const best = openBest();
    return { word: 'Open hill', sig: 'hill', under: { chances: CHANCES, ...(best != null ? { flag: OPENS.flag, text: distText(best) } : {}) } };
  }
  rideLoop() {
    if (typeof requestAnimationFrame !== 'function') return;
    const S = this.S, R = this.ride = { S, at: performance.now() / 1000, waits: new Waiting(), wait: null };
    const frame = () => {
      if (this.dead || this.S !== S || this.ride !== R || S.started) return;
      const t = performance.now() / 1000 - R.at;
      R.t = t; R.wait = R.waits.at(t, 1.6);
      if (this.loop.held && !this.counting && !this.mapEl) this.draw(0);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  rideNow(S) { const R = this.ride; return R && R.S === S && !S.started && !this.startScr ? R.wait || { look: 0 } : null; }
  flagsNow(S) {
    if (!this.flag && !this.planted) return null;
    const now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0, t = this.calm ? 0.4 : now, F = this.flag, P = this.planted, out = [];
    if (F) {
      if (F.x == null && F.y < S.y + this.h / this.unit + 60) flagSpot(S, F);
      const gone = P ? clamp((now - P.at) / 0.35, 0, 1) : 0;
      if (F.x != null && gone < 1) out.push({ x: F.x, y: F.y, t, whip: F.by == null || this.calm ? 0 : Math.exp(-(now - F.by) * 1.5), a: 1 - gone });
    }
    if (P) out.push({ x: P.x, y: P.y, t, e: this.calm ? null : now - P.at });
    return out;
  }
  flagPast(S) {
    this.flag.by = performance.now() / 1000;
    if (OPENS.sound) pastFlagSound(((this.flag.x ?? 50) - S.x) / 60);
    haptics.run(feelOf('slalom', 'gate'));
    this.say('Past your best!', 'good', { x: this.flag.x ?? S.x, y: this.flag.y });
  }
  hillStop(S, stop) {
    const far = distOf(S), was = openBest(), best = was == null || far > was, T = endTimes(S.down || 0, stop ? stop.T : 0.25, best);
    if (S.down > 0) S.rise = standBy(S);
    mountain(hillLight(S));
    const c = this.clock;
    if (c && FLOW.chrome === 'full') {
      const hid = c.hidden; c.hidden = false;
      const txt = [...c.childNodes].find(n => n.nodeType === 3), say = distText(far), st = getComputedStyle(c);
      if (txt) {
        txt.data = say + '  ' + '○'.repeat(CHANCES); c._key = null;
        const r = document.createRange(), size = parseFloat(st.fontSize), night = document.documentElement.classList.contains('sl-night');
        r.setStart(txt, 0); r.setEnd(txt, say.length); const b = r.getBoundingClientRect();
        this.finClock = new Clock(this.wrap, say, { x: b.left, y: b.top + (b.height - size) / 2, size }, night);
        r.setStart(txt, say.length + 2); r.setEnd(txt, txt.data.length); const d = r.getBoundingClientRect(), w = this.wrap.getBoundingClientRect();
        const dots = el('div', { class: 'fin-dots' + (night ? ' night' : ''), 'aria-hidden': 'true', style: `left:${d.left - w.left}px;top:${d.top - w.top}px;font-size:${size}px;line-height:${d.height}px` }, '○'.repeat(CHANCES - 1), el('i', { text: '○' }));
        this.wrap.append(dots); setTimeout(() => dots.remove(), 1500);
      }
      c.hidden = hid;
    }
    const run = stop || { none: true, stand: true, side: 1, v0: 0, vx0: 0, T: 0.25 };
    return Object.assign(run, { S, at: performance.now() / 1000, hill: { ...T, was, far, best, x: S.x, y: S.y }, until: T.mist + 1 });
  }
  hillAfter(sr, t, dt) {
    const S = sr.S, H = sr.hill;
    if (S.down > 0) { S.time += dt; rising(S, dt); }
    if (H.plant != null && !this.planted && t >= H.plant) {
      const p = sr.none ? { x: 0, y: 0 } : stopAt(sr, sr.T), x = S.x + p.x, right = x < 84;
      this.planted = { x: x + (right ? 7.6 : -14), y: S.y + p.y + 0.9, at: sr.at + H.plant };
      if (OPENS.sound) plantSound(right ? 0.15 : -0.15);
      haptics.run(feelOf('slalom', 'gate'));
    }
  }
  hillScore(S, rec, H) {
    const m = measureEnd(S), far = H.far, k = keepOpen(far), name = nameOf(S.mode, S.course), kind = hillLight(S);
    this.finTap = () => {}; this.finDetails = null;
    this.hud.finish({ race: true, how: '', list: [] });
    const goals = (rec.goals || []).map(g => ({ text: g.text, done: g.done, part: openGoalAt(S, g.id, rec.level ? rec.level - 1 : rec.stats.goalLevel || 0), now: g.done && this.goalsWere.includes(g.id) }));
    this.openScore({
      stay: true, title: name,
      wren: { mood: k.best && k.was != null ? (m.longest >= 10 && !S.falls ? 'proud' : 'laugh') : S.falls ? 'snowy' : k.was == null ? 'wow' : 'calm', wear: wearNow(darkOf(S)) },
      hill: new HillLine({ far, was: k.was, best: k.best, kind, calm: this.calm, at: BEAT.rung }), kind, sun: hillSun(far, k.was, k.best), won: k.best,
      time: distText(far), under: k.was == null ? 'Your first run here' : k.best ? `${distText(far - k.was)} farther than your best` : `Your best: ${distText(k.was)}`,
      near: turnWords(far),
      stats: [...(OPENS.goals === 'all' && goals.length ? [] : [['Gates', fmtNum(openScore(S))], ['Clean in a row', fmtNum(S.bestStreak)]]), ...(seasonShown() ? [['Season', this.seasonFar()]] : [])],
      goals: OPENS.goals === 'all' ? goals : OPENS.goals === 'done' ? goals.filter(g => g.now) : [],
      next: rec.level ? 'All three goals done. New ones next run.' : '',
      actions: [{ label: '↺ Again', primary: true, onTap: () => this.newRun() }],
    });
  }
  countEl() {
    if (!this.counter) {
      this.counter = el('div', { class: 'sl-count', 'aria-hidden': 'true' });
      this.counter.innerHTML = '<svg viewBox="0 0 100 100"><circle class="slc-track" cx="50" cy="50" r="46"/><circle class="slc-arc" cx="50" cy="50" r="46" pathLength="100"/></svg><b></b>';
      if (setoffOn()) { this.counter.classList.add('sl-fine'); this.counter.insertAdjacentHTML('afterbegin', '<i class="slc-glow"></i>'); this.counter.insertAdjacentHTML('beforeend', '<i class="slc-was" data-n=""></i><i class="slc-bead"></i>'); }
      this.counter.hidden = true;
      this.wrap.append(this.counter);
    }
    return this.counter;
  }
  countShow(text, last) {
    const c = this.countEl();
    clearTimeout(this.countGoT);
    const b = c.querySelector('b'), was = c.querySelector('.slc-was');
    if (was) was.dataset.n = c.hidden || last ? '' : b.textContent;
    b.textContent = text;
    c.hidden = false;
    c.classList.remove('sl-tick', 'sl-go');
    void c.offsetWidth;
    c.classList.add(last ? 'sl-go' : 'sl-tick');
    countSound(this.S, last ? 0 : Number(text));
    haptics.run(feelOf('slalom', last ? 'countgo' : 'count'));
  }
  countGo() {
    this.goAt = typeof performance !== 'undefined' ? performance.now() / 1000 : null;
    this.countShow('GO', true);
    this.countGoT = setTimeout(() => { if (this.counter) { this.counter.hidden = true; this.counter.classList.remove('sl-go'); } }, (QUICK.go + 0.4) * 1000);
  }
  stopCount() {
    this.counting = false;
    clearTimeout(this.countT);
    clearTimeout(this.countGoT);
    if (this.counter) { this.counter.hidden = true; this.counter.classList.remove('sl-tick', 'sl-go'); }
  }


  down(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const S = this.S;
    if (S && S.ended && this.cardNow) { this.cardNow(); return; }
    if (S && S.ended && this.finTap && !this.dead) {
      const r = RACE.fin && RACE.fin.rect, c = this.canvas.getBoundingClientRect(), x = e.clientX - c.left, y = e.clientY - c.top;
      if (this.finDetails && r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) { this.finDetails(); return; }
      this.finTap(); return;
    }
    if (this.dead || !S || S.ended) return;
    if (this.startScr && this.startScr.outAt == null && !this.startScr.dead) { this.startScr.touch(e); return; }
    this.early = null;
    if (this.loop.held) { this.go(); if (this.loop.held) { if (this.getting.waits) { this.early = { pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY }; this.catchThumb(e); } return; } }
    const asked = tapTouch(S); if (asked) haptics.run(feelOf('slalom', 'gate'));
    const d = this.finger(e); this.catchThumb(e); if (this.drag) return;
    this.drag = d; S.lifted = null;
    if (asked) this.drag.tx0 = S.tx;
    if (STEER.mode === 'point') this.move(e);
  }
  slides(b) {
    let from = null, slid = false;
    const at = (t, f) => b.addEventListener(t, f, { passive: true });
    at('touchstart', e => e.stopPropagation());
    at('pointerdown', e => { e.stopPropagation(); slid = false; from = e.pointerType === 'mouse' && e.button !== 0 ? null : { pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY }; });
    at('pointermove', e => {
      const S = this.S;
      if (!slid && from && from.pointerId === e.pointerId && !this.drag && S && S.started && !S.ended && !this.loop.held && Math.hypot(e.clientX - from.clientX, e.clientY - from.clientY) > SLIDE) { this.drag = this.finger(from); S.lifted = null; slid = true; this.catchThumb(e); }
      if (!slid) e.stopPropagation();
    });
    for (const t of ['pointerup', 'pointercancel']) at(t, e => { from = null; if (!slid) e.stopPropagation(); });
    b.addEventListener('click', e => { if (slid && e.detail) e.stopImmediatePropagation(); slid = false; });
  }
  finger(e) {
    const S = this.S; if (!this.drag) S.ty = 0; this.fingers.delete(e.pointerId);
    const d = { id: e.pointerId, x0: e.clientX, y0: e.clientY, tx0: pipeTouch(S), at: e.clientX, y: e.clientY, from: [e.clientX, e.clientY], off: 0, c0: S.carry || 0, pts: [{ x: e.clientX, y: e.clientY, t: e.timeStamp || performance.now(), s: 0 }], sum: 0, flickAt: -1e9, flung: null };
    this.fingers.set(e.pointerId, d); return d;
  }
  takes(d) {
    if (this.drag) this.drag.from = [this.drag.at, this.drag.y]; this.drag = d; this.thumbHere(d, d.at);
    d.y0 = d.y - (this.S.ty || 0) * this.unit; d.yw = d.y; d.yt = performance.now();
  }
  leaves(e) {
    const d = this.fingers.get(e.pointerId), S = this.S; if (!d) return; this.fingers.delete(e.pointerId); if (d !== this.drag) return;
    const next = [...this.fingers.values()].pop(); this.drag = null; if (next) this.takes(next); else if (S && S.world) { S.lifted = S.time; S.ty = 0; }
  }
  letGo() { this.drag = null; this.fingers.clear(); }
  alone() {
    if (this.fingers.size < 2) return; const d = [...this.fingers.values()].pop();
    this.fingers.clear(); this.fingers.set(d.id, d); if (this.drag !== d) this.takes(d);
  }
  thumbHere(d, x) { d.x0 = x; d.tx0 = this.S.tx; d.c0 = this.S.carry || 0; d.off = 0; }
  reins(d) {
    if (!twoWay(this.S)) return; const now = performance.now(), most = REINS.most * this.unit, was = d.yw ?? d.y0;
    if (Math.abs(was - d.y0) < REINS.rest * this.unit) d.y0 += (was - d.y0) * (1 - Math.exp(-(now - (d.yt ?? now)) / REINS.settle));
    d.yt = now; d.yw = d.y; d.y0 = Math.max(d.y - most, Math.min(d.y + most, d.y0)); this.S.ty = (d.y - d.y0) / this.unit;
  }
  catchThumb(e) { if (this.wrap.setPointerCapture) try { this.wrap.setPointerCapture(e.pointerId); } catch {  } }
  move(e) {
    const d = this.fingers.get(e.pointerId), q = this.early;
    if (q && q.pointerId === e.pointerId) { q.clientX = e.clientX; q.clientY = e.clientY; }
    if (!d || this.loop.held) return;
    d.at = e.clientX; d.y = e.clientY;
    if (d !== this.drag) {
      if (this.drag && Math.hypot(d.at - d.from[0], d.y - d.from[1]) <= SLIDE) { this.went(d, e.timeStamp || performance.now()); return; }
      this.takes(d);
    }
    this.reins(d);
    if (this.lead && this.lead.moved(d, e.clientX) && !(this.S.air > 0) && !flicksSoon(this.S)) return;
    if (TRICKS.on && this.S) {
      const S = this.S, now = e.timeStamp || performance.now(), w = d.flung;
      if (w) { const on = now - d.flickAt < 250 && (e.clientX - w.x) * w.dx + (e.clientY - w.y) * w.dy > 0; if (on) { w.x = e.clientX; w.y = e.clientY; this.thumbHere(d, e.clientX); return; } d.flung = null; }
      this.went(d, now);
      const f = now - d.flickAt > 150 ? flickOf(d.pts, now) : null;
      if (isUp(f) && !(S.world && S.world.hands)) {
        const a = d.pts[f.from], b = d.pts[f.from - 1], q = { S, f, d, now, s: (b && a.t - b.t > 60 ? b : a).s, at: S.time };
        if (S.air > 0 || flicksSoon(S)) { this.flicked(q); return; }
        this.lip = q;
      }
    }
    if (this.S && this.S.air > 0 && STEER.mode !== 'point' && !(this.S.flight && this.S.flight.pipe) && !keepsThumb(this.S)) { d.x0 = e.clientX; d.tx0 = this.S.tx; d.c0 = this.S.carry || 0; d.off = 0; return; }
    const m = this.S && this.S.mirror ? -1 : 1;
    if (STEER.mode === 'point') { const r = this.canvas.getBoundingClientRect(); steer(this.S, (m > 0 ? e.clientX - r.left : r.right - e.clientX) / this.unit); }
    else if (STEER.mode === 'hold') d.off = m * (e.clientX - d.x0) / this.unit;
    else { const was = this.S.tx; steer(this.S, d.tx0 + ((this.S.carry || 0) - d.c0) + m * (e.clientX - d.x0) / this.unit * STEER.ratio); d.sum += this.S.tx - was; if (d.pts.length) d.pts[d.pts.length - 1].s = d.sum; }
  }
  went(d, t) { d.pts.push({ x: d.at, y: d.y, t, s: d.sum }); while (d.pts.length > 12) d.pts.shift(); }
  flicked({ S, f, d, now, s }) {
    this.lip = null; if (!trickTouch(S, f)) flicked(S, f); if (d.sum !== s) steer(S, S.tx - (d.sum - s));
    this.thumbHere(d, d.at); d.sum = 0; d.pts = []; d.flickAt = now; d.flung = { x: d.at, y: d.y, dx: f.dx, dy: f.dy };
  }


  tick(dt) {
    const S = this.S;
    dt *= S.assist || 1;
    if (S.world) S.hand = true;
    if (this.keys && !(S.air > 0)) steer(S, S.tx + (S.mirror ? -1 : 1) * this.keys * 95 * dt);
    else if (this.drag && STEER.mode === 'hold' && !S.hold) steer(S, S.x + this.drag.off * STEER.gain);
    if (this.lead) { if (this.keys) this.lead.drop(); this.lead.tick(dt); }
    this.prev = { x: S.x, y: S.y };
    const was = S.down > 0, aloft = S.air > 0 && !(S.flight && S.flight.pipe) && !keepsThumb(S);
    const events = step(S, dt);
    for (const e of events) if (e.moved) this.hillMoved(S, e.moved);
    if (Math.abs(S.y - this.prev.y) > FOOT) this.prev.y = S.y - S.speed * dt;
    measureStep(S, events);
    skiedAdd(S);
    this.comboShow(S);
    this.takeShow(S);
    if (FLOW.cue === 'ahead' && !S.ended) this.cueCheck(S);
    const flying = S.air > 0;
    if (this.lip && (this.lip.S !== S || S.time - this.lip.at > LIP)) this.lip = null; else if (this.lip && flying) this.flicked(this.lip);
    if (!(S.time - this.flowAt < 0.25 && S.time >= this.flowAt)) { this.flowAt = S.time; sound.flow(flowOf(S.speed)); music.speed(S.down > 0 ? 0 : S.speed); }
    this.edgeBite(S, dt, flying);
    carveAt(S.speed, !flying && !(S.down > 0) && !S.ended && !(wet(S) && !skims(S)), this.turnSm, surfaceOf(S));
    placeSound(S, dt);
    if (aloft && this.drag) this.drag.tx0 += S.x - this.prev.x;
    if (wet(S) || bare(S)) { if (this.trail.length && !this.trail[this.trail.length - 1].gap) this.trail.push({ gap: true, x: S.x, y: S.y }); }
    else if (!was && S.down === 0 && S.speed > 4 && !flying) {
      const last = this.trail[this.trail.length - 1];
      if (!last || last.gap || S.y - last.y > 1.4) this.trail.push(S.flow >= 5 ? { x: S.x, y: S.y, glow: 1 } : S.fl && S.fl.in ? { x: S.x, y: S.y, f: S.float || 0 } : { x: S.x, y: S.y });
    }
    while (this.trail.length && this.trail[0].y < S.y - 60) this.trail.shift();
    { const W = this.way, b = W[W.length - 1]; if (S.down > 0 || (b && (S.y < b.y || Math.hypot(S.x - b.x, S.y - b.y) > 8))) W.length = 0; else if (!b || S.y - b.y > 1.2) { W.push({ x: S.x, y: S.y }); if (W.length > 40) W.shift(); } }
    if (this.tape && !onHill(S)) while (this.tape.x.length * GHOST_STEP <= clockOf(S)) { this.tape.x.push(Math.round(S.x * 10) / 10); this.tape.y.push(Math.round(S.y * 10) / 10); }
    if (this.retryBtn && S.world) {
      if (tapNear(S)) { if (this.retryBtn.classList.contains('on')) { this.retryHide(); this.retryDue = S; } }
      else if (this.retryDue) { const due = this.retryDue === S && !S.ended; this.retryDue = null; if (due) this.retryShow(S); }
    }
    const felt = events.length ? feelsOf(events) : [];
    const met = companyOn(S) && S.started && !S.ended ? companyStep(S, dt).filter(e => (FREE_RIDE.ticks || []).includes(e.tick)) : [];
    if (felt.length) haptics.run(felt[0]);
    else if (met.length) haptics.run(feelOf('slalom', 'animal'));
    for (const e of events) {
      if (e.wide && this.lead) this.lead.gate(false, true);
      if (e.begins) this.hillDone(S);
      if (e.up && this.drag) { this.drag.x0 = this.drag.at; this.drag.y0 = this.drag.yw = this.drag.y; if (S.world) S.ty = 0; this.drag.tx0 = S.x; this.drag.c0 = S.carry || 0; this.drag.off = 0; }
      { const pick = S.world && worldAboard(S) ? null : this.linePick(S);
        if (pick === 'slip' && ((e.gate && !e.made) || e.up)) this.showHint(true);
        else if (pick === 'always' && (e.up || (e.gate && this.lineTo - passed(S) < 2))) this.showHint(true); }
      if (((e.gate && !e.made) || e.fall) && S.started && !S.ended && !onHill(S)) { this.retryShow(S); this.teachSlip(S); }
      if (e.gate) {
        if (this.lead) this.lead.gate(!!e.made);
        if (!e.made) {
          this.missAt = e.caught ? null : S.time;
          if (timed(S) && FLOW.pin === 'snow' && FLOW.chrome === 'full') this.hud.pin(e.caught ? 'Missed: no time lost' : `Missed +${PENALTY} s`, 'lost', e.gate.stand ? { x: e.gate.stand[0], y: e.gate.stand[1] } : { x: e.gate.x, y: e.gate.y }, 2.4);
        }
        if (this.ghostMode !== 'off' && this.ghost && e.made && !onHill(S)) {
          const t = ghostTimeAt(this.ghost, e.gate.y);
          const v = t != null ? Math.round((clockOf(S) - t) * 10) / 10 : null, i = (e.gate.n || S.gates.indexOf(e.gate) + 1) - 1;
          if (v != null && gapShows(i, S.gates.length, v, this.gapLast ?? -1, this.gapWas)) {
            this.gap = { v, at: S.time, vs: this.ghostVs, medal: !!this.ghostMedal }; this.gapLast = i; this.gapWas = v;
          }
        }
      }
      if (e.mark && this.ghostMode !== 'off' && this.ghost) {
        const t = ghostTimeAt(this.ghost, e.mark);
        if (t != null) this.gap = { v: Math.round((clockOf(S) - t) * 10) / 10, at: S.time, vs: this.ghostVs, medal: !!this.ghostMedal };
      }
      if (e.off != null) while (this.trail.length && this.trail[this.trail.length - 1].y > e.off) this.trail.pop();
      if (e.jump || e.off != null) this.trail.push({ gap: true, x: S.x, y: S.y });
      if (e.land && !e.soft && !wet(S) && !leafy(S) && !green(S)) { const L = this.trail, q = L[L.length - 1], land = clamp((S.flew - 0.2) / 0.75, 0.12, 1); if (!q || q.gap) L.push({ x: S.x, y: S.y, land }); else if (L.length < 2 || L[L.length - 2].gap) q.land = land; }
      if (e.tricked && e.tricked.word) {
        if (TRICKS.names) this.hud.pin(e.tricked.word, 'good', { x: S.x, y: S.y }, 1.8);
        takeSound('ribbon', Math.min(8, e.tricked.n || 1), 0, false, true);
        haptics.run(feelOf('slalom', 'gate'));
      }
      if ((e.bank && ticksOn(S, 'bank')) || (e.tick && ticksOn(S, e.tick))) {
        const T = S.ticks || (S.ticks = []);
        T.push({ x: S.x, y: S.y, side: e.bank ? e.bank.side : 0, at: S.time });
        if (T.length > 40) T.splice(0, T.length - 10);
      }
      if (e.quick) {
        const T = S.ticks || (S.ticks = []);
        T.push({ x: S.x, y: S.y, side: 0, at: S.time });
        if (QLINE.found && !S.practice && markFound(S.course, e.quick.i)) this.say('You found a quick line!', 'good', S);
      }
      if (e.collect) this.took(S, e);
      if (e.chance) this.takeNote(S, e.bow ? 'A bow of ribbons: a chance back' : 'A chance back');
      if (e.shield) { this.takeNote(S, e.caught ? 'Your ribbons caught the miss' : 'Your ribbons saved a chance'); takeSound('catch'); }
      if (e.fall && S.collect) collectFall(S);
      if (e.fall) { breathHard(S, 1); this.trail.push({ gap: true, fall: true, x: S.x, y: S.y }); this.falls.push({ x: Math.round(S.x * 10) / 10, y: Math.round(S.y * 10) / 10, at: S.time, f: S.fall ? { ...S.fall } : null }); }
      actionSound(e, S, this.sfxCtx || (this.sfxCtx = { side: x => (x < WIDE / 2 ? -1 : 1) }));
      if (e.sink && e.first && POND.help) {
        if (FLOW.chrome === 'full') { if (FLOW.talk !== 'special') this.say(tell('sank'), 'lost', S); }
        else this.shell.toast(SKIM.grip < 1 ? tell('sank') + ' Finish your turn early and come onto the water fast, already on your line.' : tell('sank') + ' Finish your turn before the water, then hold your thumb still until you’re across.');
        this.showHint(true);
      }
      if (e.den) wildSound('burst');
      if (e.bear) {
        if (e.bear === 'roar') wildSound('roar');
        else if (e.bear === 'gather') wildSound('growl');
        else if (e.bear === 'lunge' || e.bear === 'knock' || e.bear === 'miss') wildSound(e.bear);
      }
      if (e.herdCall) wildSound('elk');
      if (e.visit) {
        wildSound(e.visit === 'moose' && e.elk ? 'elk' : e.visit);
        if (e.visit === 'warm') this.say('A warm-up at the hut: one chance back!', 'good', S);
        if (e.visit === 'bonus') this.say('Bonus gate!', 'good', S);
      }
      if (e.finish || e.out) this.end();
    }
    if (S.mode === 'open' && !S.ended) this.wildNear(S);
    if (this.flag && this.flag.by == null && S.y >= this.flag.y && !S.ended) this.flagPast(S);
    if (events.length && this.goalsLeft && this.goalsLeft.length) this.goalCheck();
    if (events.length || Math.round(S.time * 10) !== this.shownTenth) this.refresh();
  }

  wildNear(S) {
    const heard = this.heard || (this.heard = new WeakSet());
    for (const it of (S.visits && S.visits.items) || []) {
      if (it.kind === 'cat' && !heard.has(it) && it.y - S.y < 90 && it.y - S.y > -10) { heard.add(it); wildSound('cat'); }
    }
    const ends = this.liftsHeard || (this.liftsHeard = new WeakMap());
    for (const l of S.lifts || []) for (const end of ['top', 'bottom']) {
      const got = ends.get(l) || '';
      if (l[end] == null || got.includes(end) || Math.abs(l[end] - S.y) > 25) continue;
      ends.set(l, got + end); wildSound('lift');
    }
  }

  goalCheck() {
    const S = this.S, L = stats.get('slalom-open').goalLevel || 0;
    for (const g of this.goalsLeft.slice()) {
      if (!openGoalMet(S, g.id, L)) continue;
      this.goalsLeft = this.goalsLeft.filter(q => q !== g);
      this.say(`Goal done: ${g.text.replace(/^./, c => c.toLowerCase())}!`);
    }
  }

  took(S, e) {
    const it = e.collect, side = (it.x - WIDE / 2) / (WIDE / 2);
    takeSound('ribbon', e.chain || 1, side, !!e.back, COLLECT.climb);
    haptics.run(feelOf('slalom', 'gate'));
    if (e.whole) setTimeout(() => haptics.run(feelOf('slalom', 'gate')), 110);
    if (!e.back) { this.takeAim(); return; }
    this.takePop();
  }
  takePop() { if (this.take) { const c = this.take; c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); } }
  takeAim() {
    const c = this.take, cv = this.canvas || (this.g && this.g.canvas);
    if (!c || !cv || typeof c.getBoundingClientRect !== 'function') return;
    const i = c.querySelector('.sl-take-ico') || c, a = i.getBoundingClientRect(), b = cv.getBoundingClientRect();
    if (a.width) setCountAt({ x: a.left + a.width / 2 - b.left, y: a.top + a.height / 2 - b.top });
  }
  takeNote(S, words, tone = 'good') { if (this.wordsWait) return; if (FLOW.chrome === 'full' && S.started && !S.ended) this.hud.note(words, tone, 3.4); else this.say(words, tone); }
  takeShow(S = this.S) {
    const c = this.take;
    if (!c) return;
    const C = S.collect, own = worldTakes(S), on = (!!C || !!own) && S.started && !S.ended && !this.mapEl;
    const inAir = on && !own && C.ups ? C.ups.filter(f => (S.time || 0) - f.at < FLY_UP).length : 0;
    const open = on && !own && S.mode === 'open' && !S.free && COLLECT.open > 0, n = Math.max(0, (own ? own.n : open ? C.held : on ? C.got : 0) - inAir);
    const armed = open && COLLECT.shield > 0 && C.held >= COLLECT.shield;
    const key = on ? [n, armed].join('|') : '';
    if (key === this.takeKey) return;
    if (on && this.takeN != null && n > this.takeN) this.takePop();
    this.takeN = n;
    this.takeKey = key;
    c.hidden = !on;
    if (typeof document !== 'undefined') document.documentElement.classList.toggle('sl-takes', on);
    if (!on) return;
    const fill = open ? Math.min(1, C.held / COLLECT.open) : 1, ringed = open && COLLECT_LOOK.look === 'one';
    const ring = ringed ? `<i class="sl-take-ring${armed ? ' armed' : ''}" style="--fill:${(fill * 100).toFixed(0)}%"></i>` : '';
    c.innerHTML = `<span class="sl-take-ico${open && !ringed && armed ? ' armed' : ''}">${ring}${own ? own.icon : iconOf(ringed ? 1 : fill)}</span><b>${n}</b>`;
  }
  comboShow(S = this.S) {
    const c = this.combo;
    if (!c) return;
    const on = FLOW.chrome === 'full' && measureOn(S) && S.started && !S.ended && !this.mapEl && !this.wordsWait;
    c.classList.toggle('by', on && (S.mirror ? 100 - S.x : S.x) > (c.classList.contains('by') ? 64 : 68));
    for (const n of [c, this.take]) if (n) n.classList.toggle('lit', on && worldInky(S));
    let st = on ? chainOf(S) : null; const row = on ? worldRow(S) : 0;
    if (row && typeof row === 'object') st = { kind: 'big', lines: [row.text, ...(row.sub ? [row.sub] : [])] };
    else if (row) st = { kind: 'grow', lines: [...(st && st.kind === 'grow' ? st.lines : []).slice(-2), typeof row === 'string' ? row : `${row} in a row`] };
    const sea = on && FLOW.season === 'play' ? farText(skiedLive(S)) : null;
    const key = on ? JSON.stringify([st, sea]) : '';
    if (key === this.comboKey) return;
    this.comboKey = key;
    c.hidden = !on;
    if (!on) { c.replaceChildren(); return; }
    const bits = [];
    if (sea != null) bits.push(el('div', { class: 'slx-season', text: sea }));
    if (st) {
      const box = el('div', { class: 'slx-stack ' + st.kind });
      for (const t of st.lines) box.append(el('div', { class: 'slx-line', text: t }));
      bits.push(box);
    }
    c.replaceChildren(...bits);
  }
  seasonFar() { return farText(seasonSkied()); }
  status() {
    const S = this.S;
    return topItems(S, timed(S) ? statsOf(S.mode, S.course, S.remix) : {}, this.missAt, timed(S) ? 0 : stats.get('slalom-open').bestScore || 0);
  }

  refresh() {
    const S = this.S;
    if (S.world && darkOf(S) !== !!this.wasDark) { this.wasDark = darkOf(S); warmFinish(S, nameOf(S.mode, S.course, S.remix)); }
    if (typeof document !== 'undefined') { document.documentElement.classList.toggle('sl-night', darkOf(S)); document.documentElement.dataset.light = S.light || ''; document.documentElement.classList.remove('sl-sea'); }
    this.shownTenth = Math.round(S.time * 10);
    this.shell.status(this.status());
    this.clockShow(S);
    this.hintState();
  }

  clockShow(S = this.S) {
    const c = this.clock;
    if (!c) return;
    const on = FLOW.chrome === 'full' && !!S && S.started && !S.ended && !this.mapEl;
    c.hidden = !on;
    if (!on) return;
    const items = this.status();
    const pick = timed(S) ? [items[1]] : S.free ? [items[1]] : [items[0], items[1]];
    let txt = pick.map(i => i[1]).join('  ');
    if (!timed(S) && !S.free) txt = [distText(distOf(S)), pick[1][1]].join('  ');
    const run = CLEAR.keep === 'on' ? (S.mode === 'course' ? runOf(S.course) : S.mode === 'daily' ? likeOf(dayOf()) : null) : null;
    const key = txt + '|' + run;
    if (c._key !== key) {
      c._key = key;
      c.textContent = txt;
      if (run != null) { const m = el('span', { class: 'sl-runmark' + (CLEAR.trail === 'true' ? ' sl-truemark' : '') }); m.innerHTML = runMarkSvg(run, 18); c.prepend(m); }
    }
    c.classList.toggle('sl-miss', pick.some(i => i[2] === 'sl-miss'));
    this.reachCheck(S);
  }
  say(text, tone = 'good', at = null) {
    const S = this.S;
    if (at && FLOW.pin === 'snow' && FLOW.chrome === 'full' && S && S.started && !S.ended) this.hud.pin(text, tone, { x: at.x, y: at.y }, 2.6);
    else if (FLOW.chrome === 'full' && S && S.started && !S.ended) this.hud.note(text, tone);
    else this.shell.toast(text);
  }
  reachCheck(S) {
    if (FLOW.chrome !== 'full' || FLOW.medals === 'off' || !timed(S) || S.practice || !S.started || S.ended) return;
    const have = statsOf(S.mode, S.course, S.remix).medal || 0, top = Math.min(topMedal(), 4);
    const ok = m => total(S) <= medalTime(S, m) && (m < CLEAN.gates || !S.missed) && (m < 4 || !S.falls);
    if (this.reach == null) this.reach = have < top ? have + 1 : 0;
    if (!this.reach || ok(this.reach)) return;
    const lost = this.reach;
    let alt = lost - 1;
    while (alt > have && !ok(alt)) alt--;
    this.reach = alt > have ? alt : 0;
    this.hud.note(`${MEDALS[lost]} is out of reach` + (this.reach ? `. ${MEDALS[this.reach]} is still on.` : ''), 'lost');
  }

  hintState() {
    const S = this.S;
    const pausedOk = HINTS.button === 'hold' && !!S && S.started && this.loop.held;
    this.shell.tool('hint', { disabled: !S || !!S.ended || !!this.mapEl || (this.banner.shown && !pausedOk) });
  }

  practiceLine(S, falls = [], say = null) {
    const first = spotsOf(S, falls)[0], tape = this.tape;
    const words = say || pickWords(S, falls) || (first ? 'Practice ' + first.label.charAt(0).toLowerCase() + first.label.slice(1) : 'Practice a part');
    const b = TIDY.practice === 'button'
      ? el('button', { type: 'button', class: 'btn sl-prac-btn', html: PRAC_ICON }, words)
      : el('button', { type: 'button', class: 'sl-prac-line' }, words, el('span', { class: 'sl-chev', 'aria-hidden': 'true', text: '›' }));
    b.addEventListener('click', () => {
      const start = k => { for (const sc of document.querySelectorAll('.scrim')) sc.remove(); this.practiceAt = k; this.newRun(); };
      this.shell.dialog({ title: 'Practice', text: tell('practicePick'), node: pickSheet(S, tape, falls, start), center: true, shut: true, actions: [] });
    });
    return b;
  }

  practiceCard(S) {
    const from = S.practice, n = S.gates.length, of = n - from + 1, made = S.made - (from - 1);
    const clean = !S.missed && !S.falls;
    this.shell.dialog({
      title: clean ? 'Every gate, no falls!' : tell('practiceDone'),
      text: tell('practiceMade', made, of),
      node: this.practiceLine(S, this.falls, 'Practice another part'), nodeFirst: false,
      center: true,
      rows: [
        ['Time', fmtRun(total(S))],
        ...(S.missed ? [['Missed gates', S.missed]] : []),
        ...(S.falls ? [['Falls', S.falls]] : []),
      ],
      shut: true, stick: true,
      actions: [
        { label: 'Full run', onTap: () => { this.practiceAt = 0; this.newRun(); } },
        { label: 'Again', primary: true, onTap: () => this.newRun() },
      ],
    });
  }

  musicScene() {
    const S = this.S;
    if (!S) return null;
    const track = trackFor(S);
    if (this.mapEl) return { track, level: 'duck' };
    if (this.startScr) return { track, level: 'hush' };
    if (S.ended) return { track, level: 'card' };
    if (!this.loop.held) return muffled(S) ? { track, level: 'deep', moving: true, top: 1500 } : { track, level: 'full', moving: true };
    if (this.counting) return { track, level: 'full' };
    return { track, level: S.started ? 'duck' : 'quiet' };
  }
  earned() { const S = this.S; return !S || !timed(S) || S.practice ? null : medal(S, total(S)); }
  end() {
    const S = this.S;
    if (worldEnding(S)) { this.endThere(S); return; }
    this.retryHide();
    if (this.lead) this.lead.drop();
    skiedAdd(S, true);
    ribbonsKeep(S);
    haptics.dragging(false);
    this.loop.hold('ended');
    if (timed(S) && !S.practice && !(singing() && playing())) lineSound(S);
    const fin = finOn(S);
    if (fin) this.finishLine(S);
    const hill = FLOW.finish === 'hud' && hillEnd(S);
    let stop = this.stopRun = stopOf(S);
    if (hill) stop = this.stopRun = this.hillStop(S, stop && clearStop(S, stop, stopAt));
    if (stop && stop.none) this.stopLoop(stop);
    else if (stop) {
      stop.S = S; stop.at = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
      breathHard(S, 0.85);
      sfx('skid', { gain: 0.35 + 0.45 * Math.min(1, stop.v0 / 60), pan: stop.side * 0.2, delay: fin && !this.calm ? 0.12 : 0 });
      this.stopLoop(stop);
    }
    this.banner.hide();
    store.del('save:slalom');
    whereIs({ ended: true });
    const nextRun = S.mode === 'course' && S.course <= 24 ? runOf(S.course) + 1 : 0;
    const shut = nextRun > 0 && nextRun < RUNS.length && !runOpen(nextRun);
    const before = timed(S) ? statsOf(S.mode, S.course, S.remix).bestTime : null;
    const newHere = timed(S) && !S.remix && !S.practice && !(statsOf(S.mode, S.course).won > 0);
    const finale = this.finale = lastOn() ? null : heartEnd(S, newHere);
    const metBefore = timed(S) ? goalsMet(statsOf(S.mode, S.course, S.remix)) : [];
    const bestTape = S.mode === 'course' && !S.practice ? store.get(ghostKeyOf(S)) : null;
    const remixWas = S.mode === 'course' && !S.remix && !S.practice ? remixOpen(S.course) : true;
    const doneWas = this.finishedCourses();
    const rec = this.record(S);
    if (S.mode === 'course') { const to = worldKind(nextCourse(S.course)); if (to && !worldKept(to)) worldStore(to); }
    const ending = this.ending = S.mode === 'course' && finOn(S) && FLOW.details === 'score' ? endingOf({ course: S.course, first: newHere, left: this.coursesLeft() }) : null, year = seasonNow(localStorage).n;
    const remixNew = !remixWas && remixOpen(S.course) ? `Its remix is open: ${remixWords(S.course).replace(/^./, c => c.toLowerCase())}` : '';
    const opened = shut && runOpen(nextRun) ? (nextRun === 2 ? 'Black run, Backcountry and Spring' : RUNS[nextRun] + ' run') : null;
    const gap = shut && !opened && S.mode === 'course' && !nextCourse(S.course) ? coursesOf(runOf(S.course)).find(n => n !== S.course && !((statsOf('course', n).medal || 0) >= 1)) : null;
    const stillShut = shut && !opened && (gap != null || coursesOf(runOf(S.course)).every(n => statsOf('course', n).won > 0)) ? `${lockWhy(nextRun).replace(/ to open$/, '')} opens the ${RUNS[nextRun]} run.` : '';
    this.refresh();
    this.draw(0);
    if (sharpSettle()) this.fit();
    if (S.mode === 'course' && !S.practice) {
      const view = { w: this.w, h: this.h, dpr: this.dpr, unit: this.unit }, scr = this.h / this.unit;
      const plan = n => {
        const make = () => { const T = newCourse(n); T.assist = speedOn('course', n); return T; };
        CARD.planAhead(make, sigOf(n), (statsOf('course', n).won || 0) > 0);
        const T = make(), at = thingY(T);
        warmCourse(T, view, [[0, scr * 1.5], ...(at != null ? [[at - scr, at + scr]] : [])]);
      };
      const after = nextCourse(S.course);
      plan(S.course);
      warmLine(S);
      if (after != null) { warmMedals({ mode: 'course', course: after }, 1e7); warmCollect(after); plan(after); if ((statsOf('course', after).medal || 0) >= 3) warmLine({ mode: 'course', course: after }); }
    }
    const card = () => {
      if (this.dead || this.S !== S) return;
      this.cardNow = null;
      if (S.practice) { this.practiceCard(S); return; }
      if (timed(S)) {
        const clean = !S.missed && !S.falls;
        const after = S.mode === 'course' ? nextCourse(S.course) : null, more = after != null;
        const toOpen = !more && S.mode === 'course' && lastOfLine(S.course);

        const have = rec.stats.medal || 0;
        const bits = [];
        const goals = S.mode === 'course' ? goalChips(S, rec.stats) : [];
        const fresh = goals.map((q, i) => q.done && !metBefore[i]);
        bits.push(CARD.bigTime(total(S), before, have, rec.medal > 0, fmtRun, TIDY.fin === 'short'));
        const tNow = total(S), showLine = lineShows(S, have), wasBeaten = showLine && lineBeaten(S);
        const beatNow = showLine && !wasBeaten && beatsLine(S, tNow);
        if (beatNow) markBeaten(S);
        { const L = ladderOf(S, rec.stats); if (showLine) withLine(S, L, have, wasBeaten || beatNow); bits.push(TIDY.ladder === 'next' ? CARD.ladder(...nextRungs(L), fmtRun) : CARD.ladder(L.rungs, L.you, fmtRun)); }
        { const w = closeWords(S, tNow, have); if (w) bits.push(el('p', { class: 'sl-close', text: w })); }
        if (S.mode === 'course' && this.tape && this.tape.x.length) {
          const mine = runStretches(S, this.tape), best = keepStretches(S, mine);
          const vs = SPLITS.vs === 'line' && showLine ? lineOf(S) : bestTape && Array.isArray(bestTape.x) ? bestTape : null;
          const theirs = vs ? (Array.isArray(vs.st) && vs.st.length === mine.length ? vs.st : vs.line ? stretchTimes(S, vs) : null) : null;
          const sp = theirs ? splitsOf(S, mine, theirs, SPLITS.sum ? best : null) : null;
          if (sp) {
            const startAt = i => { for (const sc of document.querySelectorAll('.scrim')) sc.remove(); this.practiceAt = Math.max(1, stretchGate(S, i) - 1); this.newRun(); };
            bits.push(CARD.splits(sp, vs.line ? LINE.name.toLowerCase() : 'your best', fmtRun, SPLITS.tap ? startAt : null));
          }
        }
        const at = atOf(rec.medal > 0 ? have : 0);
        const marks = TIDY.marks === 'fresh' ? goals.map((q, i) => (fresh[i] ? i : -1)).filter(i => i >= 0) : goals.map((q, i) => i);
        if (S.mode === 'course' && marks.length) { const c = CARD.chips(marks.map(i => (/^Gold /.test(goals[i].text) ? { ...goals[i], text: 'Gold' } : goals[i])), false, marks.map(i => fresh[i]), at); c.classList.add('sl-marks'); bits.push(c); }
        const nextLine = showLine && !(wasBeaten || beatNow) && /won everything|Everything here/.test(nextGoal(S, rec.stats, true)) ? '' : nextGoal(S, rec.stats, true), countUp = BANK_COUNT.card && nextLine && !rec.challenge && /\d/.test(nextLine) && /^Next: /.test(nextLine);
        if (countUp) bits.push(el('p', { class: 'sl-next', text: nextLine }));
        const prac = TIDY.practice !== 'button' || S.missed || S.falls || (challengeSlips(S).length && !rec.stats.challenge) ? this.practiceLine(S, this.falls) : null;
        if (prac) bits.push(prac);
        const node = el('div', { class: 'sl-finish' }, ...bits);
        const card = {
          title: beatNow ? `You beat the ${LINE.name.toLowerCase()}!` : (rec.best && !(TIDY.title === 'honest' && before == null)) ? 'New best!' : clean ? 'Every gate, no falls!' : before == null && tell('firstTitle') ? tell('firstTitle') : `${nameOf(S.mode, S.course, S.remix)} finished`,
          node, nodeFirst: true,
          text: [finale && HEART.finale.line ? finaleLine(seasonNow(localStorage).n) : '', rec.challenge && TIDY.fin !== 'short' ? 'Challenge done!' : '', opened ? `The ${opened} ${opened.includes(',') ? 'are' : 'is'} open!` : '', remixNew, stillShut, countUp ? '' : nextLine].filter(Boolean).join(' '),
          center: true,
          rows: [
            ...(S.bonus ? [['Landing bonus', `−${S.bonus} s`]] : []),
          ],
          shut: true, stick: true,
          ...(TIDY.tip !== 'cut' && this.homeTip() ? { fine: HOME_TIP } : {}),
          actions: [
            { label: 'Retry', primary: !more && !toOpen && gap == null, onTap: () => this.newRun() },
            ...(remixNew ? [{ label: 'Remix', onTap: () => this.setRun('course', S.course, true) }] : []),
            ...(more ? [{ label: 'Next', primary: true, onTap: () => this.setRun('course', after) }] : []),
            ...(gap != null ? [{ label: courseName(gap), primary: true, onTap: () => this.setRun('course', gap) }] : []),
            ...(toOpen ? [{ label: 'Open hill', primary: true, onTap: () => this.setRun('open') }] : []),
          ],
        };
        if (measureOn(S)) measureEnd(S);
        if (FLOW.finish === 'hud') {
          const d = before == null ? null : Math.round((tNow - before) * 100) / 100;
          const won = rec.medal > 0 ? (MEDALS[have] === 'Diamond' ? 'Diamond' : MEDALS[have].toLowerCase()) : '';
          const head = beatNow ? `You beat the ${LINE.name.toLowerCase()}!` : won ? `You won ${won}!` : opened ? `The ${opened} ${opened.includes(',') ? 'are' : 'is'} open!` : remixNew ? 'Its remix is open!' : rec.challenge ? 'Challenge done!' : rec.best && before != null ? 'New best!' : before == null ? 'First run done!' : clean ? 'Every gate, no falls!' : '';
          const news = opened && !/open!$/.test(head) ? `The ${opened} ${opened.includes(',') ? 'are' : 'is'} open!` : '';
          const again = { label: '↺ Again', onTap: () => this.newRun() };
          const fwd = ending === 'all' ? { label: `Season ${topSeason(localStorage) + 1} ›`, onTap: () => this.askSeason() } : more ? { label: `Next: ${courseName(after)} ›`, onTap: () => this.onUp(() => this.setRun('course', after), after) } : gap != null ? { label: `${courseName(gap)} ›`, onTap: () => this.setRun('course', gap) } : toOpen ? { label: 'Open hill ›', onTap: () => this.setRun('open') } : onFrom(S.mode) != null ? { label: `Next: ${courseName(onFrom(S.mode))} ›`, onTap: () => this.setRun('course', onFrom(S.mode)) } : null;
          if (S.mode === 'course' && !S.remix) this.wayDue(rec.medal > 0, opened, nextRun);
          const wonNew = rec.medal > 0 || beatNow || before == null || !!opened;
          const ahead = fwd && (FLOW.after === 'next' || (FLOW.after !== 'same' && (wonNew || gap != null || toOpen)));
          const medalNow = beatNow || medal(S, tNow) > 0;
          const main = SCORE_ACTS.at === 'under' && FLOW.look === 'race' && FLOW.board === 'off' && !S.practice ? (medalNow && fwd ? fwd : again) : ahead ? fwd : again;
          main.primary = true;
          const list = [again, ...(fwd ? [fwd] : []), ...(remixNew ? [{ label: 'Remix', quiet: true, onTap: () => this.setRun('course', S.course, true) }] : []),
            ...(S.mode === 'course' && !ending && offerToday(this.finishes()) ? [{ label: 'Today’s course', quiet: true, stays: true, onTap: () => this.setRun('daily') }] : []),
            ...((S.missed || S.falls) && S.mode === 'course' ? [{ label: 'Practice', quiet: true, onTap: () => { const b = this.practiceLine(S, this.falls); if (b && b.click) b.click(); } }] : [])];
          this.finTap = FLOW.after === 'none' ? () => {} : () => { this.finTap = null; main.onTap(); };
          const vsText = d == null ? tell('firstHere') : d < 0 ? `${(-d).toFixed(2)} s faster than your best` : d > 0 ? `${d.toFixed(2)} s slower than your best` : 'Exactly your best';
          let lean = null;
          const leanCard = () => {
            if (!lean) {
              const keep = bits.slice(1).filter(n => n !== prac && !n.classList.contains('sl-marks') && !n.classList.contains('sl-next') && !(FLOW.details === 'ladder' && (n.classList.contains('sl-splits') || n.classList.contains('sl-close'))));
              const what = [stillShut, nextLine].filter(Boolean).join(' ');
              const ptsLines = [];
              if (seasonShown() && S.mode === 'course') ptsLines.push(el('p', { class: 'sl-next', text: `${this.seasonFar()} skied this season.` }));
              lean = {
                title: nameOf(S.mode, S.course, S.remix),
                node: el('div', { class: 'sl-finish sl-lean' }, ...keep, ...ptsLines, ...(what ? [el('p', { class: 'sl-next', text: what })] : [])), nodeFirst: true,
                center: true, rows: card.rows, shut: true, actions: [],
              };
            }
            return lean;
          };
          let grown;
          const scoreOf = () => {
            const mNow = medal(S, tNow), fresh = rec.medal > 0 && mNow >= have;
            const firstAt = medalTime(S, 1), top4 = Math.min(4, topMedal());
            const plainHead = head && !/^You won /.test(head) ? head.replace(/!$/, '') : '';
            grown = grown !== undefined ? grown : S.mode === 'course' && !S.remix ? growth(this.finishes(), badgesOf(S).filter(b => b.got).map(b => b.id)) : null;
            const clearHead = CLEAR.fin === 'word'
              ? [mNow ? (fresh ? `You won ${MEDALS[mNow] === 'Diamond' ? 'Diamond' : MEDALS[mNow].toLowerCase()}` : MEDALS[mNow]) : CLEAR.none === 'next' ? `${MEDALS[1]} at ${fmtRun(firstAt)}` : '', plainHead].filter(Boolean).join(' · ')
              : plainHead;
            const lineHead = CLEAR.fin === 'icon' ? (head ? head.replace(/!$/, '') : '') : clearHead;
            const miss = S.missed || 0, caught = Math.min(miss, S.caught || 0), paid = miss - caught;
            const tSub = [miss ? `${miss} missed gate${miss > 1 ? 's' : ''}` + (paid ? `, +${paid * PENALTY} s` : '') + (caught ? (paid ? `; ${caught} caught by your ribbons` : ', caught by your ribbons') : '') : '', S.bonus ? `landing bonus −${S.bonus} s` : ''].filter(Boolean).join(' · ')
              || (d == null ? '' : d < 0 ? `${(-d).toFixed(2)} s under your best` : d > 0 ? `${d.toFixed(2)} s off your best` : 'your best, exactly');
            return {
              title: nameOf(S.mode, S.course, S.remix),
              wren: { beat: beatNow, mood: moodOf({ medal: beatNow ? 5 : medal(S, tNow), falls: S.falls || 0, missed: miss, first: before == null, best: !!rec.best, clean }), wear: wearNow(),
                card: S.mode !== 'course' || S.remix || S.practice ? null : albumOn() ? earned(localStorage, doneWas, this.finishedCourses()) : postcardAt(doneWas, this.finishedCourses()) },
              sub: badgeLine(S, lineHead),
              head: lineHead,
              clear: { m: mNow, fresh, have, firstAt: fmtRun(firstAt), rungs: Array.from({ length: top4 }, (_, i) => ({ m: i + 1, time: fmtRun(medalTime(S, i + 1)) })) },
              badges: BADGES.look === 'boxes' ? badgesOf(S) : [], grow: grown,
              rows: measureOn(S) && !(grown && !grown.stats) ? measureRows(S) : [],
              totals: [
                { label: 'Time', sub: tSub, text: fmtRun(tNow), medal: CLEAR.fin !== 'icon' ? 0 : beatNow ? 5 : medal(S, tNow) },
                ...(seasonShown() ? [{ label: 'Season', cls: 'sea', sub: `skied, ${distText(distOf(S))} this run`, text: this.seasonFar() }] : []),
                ...((sum => sum && sum.all && !(grown && !grown.stats) ? [{ label: 'Ribbons', cls: 'take', text: `${sum.got} of ${sum.all}` }] : [])(collectSum(S))),
                ...((q => q && !(grown && !grown.stats) ? [{ ...q, cls: 'take', sub: q.best }] : [])(rec.tally)),
              ],
              ask: ending ? null : this.slowerAsk(S, rec, stillShut),
              next: rec.quick ? [`Won at a slower speed. ${mNow === 3 && clean && tNow <= medalTime(S, 4) ? 'Diamond needs full speed, which is back from here.' : 'Full speed again from here.'}`, stillShut].filter(Boolean).join(' ') : [finale && HEART.finale.line ? finaleLine(year) : '', opened && FIRST.look === 'led' && FIRST.way !== 'once' ? `The ${opened} ${opened.includes(',') ? 'are' : 'is'} open!` : '', stillShut, ending || (grown && !grown.next) ? '' : nextLine].filter(Boolean).join(' '),
              ending, date: ending ? endWords(ending, year).join(' ') : '',
            };
          };
          const showCard = () => {
            if (FLOW.details === 'score') { this.openScore(scoreOf()); return; }
            if (FLOW.details === 'lean' || FLOW.details === 'ladder') { this.shell.dialog(leanCard()); return; } this.shell.dialog(card); if (TIDY.fin === 'short') fitTitle(node); };
          if (FLOW.look === 'race' && FLOW.board === 'off' && FLOW.details === 'score' && !S.practice) {
            this.finDetails = null;
            const under = SCORE_ACTS.at === 'under';
            this.hud.finish({ race: true, how: '', list: under ? [] : list });
            this.openScore({ ...scoreOf(), stay: true, ...(under ? { actions: list.filter(it => !it.quiet || it.label === 'Remix' || it.stays) } : {}) });
            return;
          }
          if (FLOW.look === 'race' && RACE.fin) {
            const full = FLOW.chrome === 'full';
            const over = head ? { kind: 'label', text: head.replace(/!$/, '').toUpperCase() }
              : d != null ? { kind: 'label', text: (d < 0 ? `${(-d).toFixed(2)} S UNDER YOUR BEST` : d > 0 ? `${d.toFixed(2)} S OFF YOUR BEST` : 'YOUR BEST, EXACTLY'), color: d < 0 ? '#86e2ad' : '#b9cde3' } : null;
            RACE.fin = { down: RACE_DOWN, timer: full, medal: rec.medal > 0 ? have : beatNow ? 5 : 0, at: rec.medal > 0 || beatNow ? performance.now() : 0, lines: full ? [
              ...(over ? [over] : []),
              { kind: 'time', text: fmtRun(tNow) },
            ] : [
              { text: (head || nameOf(S.mode, S.course, S.remix)).toUpperCase(), size: 3.2, color: '#ffd54a' },
              { text: fmtRun(tNow), size: 8.4, color: '#ffffff' },
              { text: vsText, size: 2.9, color: d != null && d < 0 ? '#7fe0a5' : '#cfe0f2', weight: 600 },
              ...((news || stillShut || nextLine) ? [{ text: news || stillShut || nextLine, size: 2.6, color: '#cfe0f2', weight: 500 }] : []),
              ...(FLOW.details === 'tap' ? [{ text: 'Tap the board for details', size: 1.9, color: '#8fa6bf', weight: 500 }] : []),
            ] };
            this.finDetails = ['tap', 'lean', 'ladder', 'score'].includes(FLOW.details) ? showCard : null;
            this.medalPop();
            this.hud.finish({ race: true, how: '',
              list });
            return;
          }
          this.hud.finish({
            time: fmtRun(tNow), medal: rec.medal > 0 ? have : 0, head,
            vs: vsText,
            vsCls: d == null ? '' : d < 0 ? 'up' : d > 0 ? 'down' : '',
            next: news || stillShut || nextLine,
            how: '',
            list,
            onTime: ['tap', 'lean', 'ladder', 'score'].includes(FLOW.details) ? showCard : null,
          });
          return;
        }
        this.shell.dialog(card);
        if (TIDY.fin === 'short') fitTitle(node);
        return;
      } else {
        if (hill) { this.hillScore(S, rec, stop.hill); return; }
        const score = openScore(S), was = rec.was;
        const big = el('div', { class: 'sl-big' }, el('div', { class: 'sl-time', text: `${fmtNum(score)} gates` }),
          el('div', { class: 'sl-vs' + (rec.best ? ' up' : ''), text: was == null ? tell('openFirst') : rec.best ? `${fmtNum(score - was)} more than your best` : `Your best: ${fmtNum(was)} gates` }));
        const bits = [big];
        if (rec.goals && rec.goals.length) { const c = CARD.chips(rec.goals.map(g => ({ text: g.text, done: g.done }))); c.classList.add('sl-marks'); bits.push(c); }
        if (FLOW.finish === 'hud') {
          const again = { label: '↺ Again', primary: true, onTap: () => this.newRun() };
          this.finTap = FLOW.after === 'none' ? () => {} : () => { this.finTap = null; this.newRun(); };
          if (!S.free) {
            const m = measureEnd(S), far = distOf(S), k = keepOpen(far);
            const vs = k.was == null ? 'Your first run here' : k.best ? `${distText(far - k.was)} farther than your best` : `Your best: ${distText(k.was)}`;
            this.hud.finish({
              time: distText(far), head: k.best && k.was != null ? 'New best!' : '',
              vs, vsCls: k.best ? 'up' : '',
              next: `${fmtNum(score)} gates · ${fmtNum(S.bestStreak)} clean in a row`,
              how: '', list: [again],
              onTime: FLOW.details === 'score' ? () => this.openScore({
                title: nameOf(S.mode, S.course), sub: k.best && k.was != null ? 'New best' : '',
                rows: [{ id: 'gates', label: 'Gates made', text: fmtNum(score), sub: m.longest > 1 ? `longest chain ${m.longest}` : '' }, ...measureRows(S)],
                totals: [{ label: 'Distance', cls: 'pts', sub: k.was == null ? '' : k.best ? `${distText(far - k.was)} farther than your best` : `your best ${distText(k.was)}`, text: distText(far) },
                  ...(seasonShown() ? [{ label: 'Season', cls: 'sea', sub: 'skied', text: this.seasonFar() }] : [])],
              }) : null,
            });
            return;
          }
          this.hud.finish({
            time: `${fmtNum(score)} gates`, head: rec.best && was != null ? 'New best!' : '',
            vs: was == null ? tell('openFirst') : rec.best ? `${fmtNum(score - was)} more than your best` : `Your best: ${fmtNum(was)} gates`, vsCls: rec.best ? 'up' : '',
            next: rec.level ? 'All three goals done! New goals are set.' : `Most in a row: ${fmtNum(S.bestStreak)}`,
            how: '', list: [again],
          });
          return;
        }
        this.shell.dialog({
          title: rec.best ? 'New best!' : tell('runOver'),
          node: el('div', { class: 'sl-finish' }, ...bits), nodeFirst: true,
          text: rec.level ? `All three goals done! New goals are on the start card.` : '',
          center: true,
          rows: [['Most in a row', fmtNum(S.bestStreak)]],
          shut: true, stick: true,
          actions: [{ label: 'Retry', primary: true, onTap: () => this.newRun() }],
        });
      }
    };
    const wait = S.world && !this.calm ? worldWait(S) : fin && !finale ? Math.max(900, ((stop ? stop.T : 0.5) + (this.calm ? 0.1 : slowBy() + 0.1)) * 1000)
      : hill ? stop.hill.mist * 1000 : Math.max(900, stopCard(stop) * 1000, finale ? finale.hold * 1000 : 0);
    if (fin && !finale && !stop) this.stopLoop({ S, at: performance.now() / 1000, T: 0.5, side: 1, v0: 0, vx0: 0, none: true, hit: S.speed || 30 });
    if (fin && this.stopRun) this.stopRun.mist = wait / 1000;
    if (S.world && this.stopRun) this.stopRun.until = wait / 1000 + 1.4;
    this.endTimer = setTimeout(card, wait);
    this.cardNow = finale || hill || S.world ? () => { clearTimeout(this.endTimer); card(); } : null;
    if (finale && !stop) this.stopLoop({ S, at: performance.now() / 1000, T: 0, side: 1, v0: 0, vx0: 0, none: true });
  }
  endThere(S) {
    this.retryHide(); if (this.lead) this.lead.drop();
    skiedAdd(S, true); ribbonsKeep(S); haptics.dragging(false);
    this.loop.hold('ended'); this.banner.hide(); store.del('save:slalom');
    const rec = this.record(S); this.refresh(); this.draw(0);
    const wait = this.calm ? 1200 : 4300, again = { label: 'Again', primary: true, onTap: () => this.newRun() };
    this.stopLoop({ S, at: performance.now() / 1000, T: 0, side: 1, v0: 0, vx0: 0, none: true, stand: true, until: wait / 1000 + 6 });
    const card = () => {
      if (this.dead || this.S !== S) return;
      this.cardNow = null; const w = worldEnding(S);
      const ask = this.slowerAsk(S, rec);
      this.shell.dialog({ title: w.title, text: w.text, node: el('div', {}, el('dl', {}, el('dt', { text: 'Flags made' }), el('dd', { text: `${S.made} of ${S.gates.length}` })), ...(ask ? [askLine(ask)] : [])), center: true, dismissable: false, stick: true,
        actions: S.practice ? [{ label: 'Full run', onTap: () => { this.practiceAt = 0; this.newRun(); } }, again] : [again] });
    };
    this.endTimer = setTimeout(card, wait);
    let last = performance.now(); this.cardNow = () => { const now = performance.now(), rest = now - last; last = now; if (rest > 900) { clearTimeout(this.endTimer); card(); } };
  }
  finishLine(S) {
    const m = medal(S, total(S)), c = this.clock;
    silkSound(clamp((S.x - 50) / 90, -0.4, 0.4));
    this.joy = [0.45, 0.7, 0.85, 1, 1][Math.min(4, m)] ?? 1;
    if (this.finClock) { this.finClock.drop(); this.finClock = null; }
    if (!c || FLOW.chrome !== 'full') return;
    const was = c.hidden; c.hidden = false;
    const r = document.createRange(), txt = [...c.childNodes].find(n => n.nodeType === 3), st = getComputedStyle(c);
    if (txt) {
      r.selectNodeContents(txt); const b = r.getBoundingClientRect(), size = parseFloat(st.fontSize);
      this.finClock = new Clock(this.wrap, fmtRun(total(S)), { x: b.left, y: b.top + (b.height - size) / 2, size }, document.documentElement.classList.contains('sl-night') || dusky(S));
    }
    c.hidden = was;
  }
  medalPop() {
    if (typeof requestAnimationFrame !== 'function' || !RACE.fin || !RACE.fin.at) return;
    const S = this.S, end = RACE.fin.at + 900;
    const frame = () => { if (this.dead || this.S !== S) return; this.draw(0); if (performance.now() < end) requestAnimationFrame(frame); };
    requestAnimationFrame(frame);
  }
  stopLoop(stop) {
    if (typeof requestAnimationFrame !== 'function') return;
    if (stop.none) this.stopRun = stop;
    const frame = () => {
      if (this.dead || this.stopRun !== stop || this.S !== stop.S) return;
      const now = performance.now() / 1000, F = finaleOf(stop.S);
      if (stop.hill) { this.hillAfter(stop, now - stop.at, Math.min(0.1, now - (stop.last ?? stop.at))); stop.last = now; }
      this.draw(0);
      if (stop.mist != null) crowdAfter(stop.S, now - stop.at, stop.mist);
      if (now - stop.at < (stop.until ?? stop.T + 1.8 + (stop.mist != null ? 0.8 : 0)) || (F && now - stop.at < F.hold + 0.5)) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  slowerAsk(S, rec, also = '') {
    if (S.mode !== 'course' || S.remix || S.practice || rec.medal > 0) return null;
    const n = S.course, go = v => { setSlower(n, v); for (const s of document.querySelectorAll('.scrim')) s.remove(); this.newRun(); };
    if (asksSlower(S, rec.stats)) return { text: 'Try it slower?', also, acts: [{ label: 'Yes', onTap: () => go(SLOWER.speed) }, { label: 'No', done: true, onTap: () => setSlower(n, 0) }] };
    return slowerOn(n) ? { text: 'Slower until you win a medal.', also, acts: [{ label: 'Back to full speed', onTap: () => go(0) }] } : null;
  }

  record(S) {
    const key = keyOf(S.mode, S.course, S.remix);
    const s = S.mode === 'daily' ? dailyStats(S.day) : stats.get(key);
    if (S.recorded || S.practice || S.free) { S.recorded = true; return { best: false, medal: 0, stats: s }; }
    S.recorded = true;
    if (S.mode === 'course' && !S.remix && !s.medal) s.tries = triedAt(S, s);
    s.played++;
    s.gates = (s.gates || 0) + S.made;
    let best = false, earned = 0, quick = false, challenge = false, goals = null, level = 0, was = null, tally = null;
    if (timed(S) && S.ended && !worldEnding(S)) {
      s.won++;
      if (challengeDone(S) && !s.challenge) { s.challenge = true; challenge = true; }
      if (!S.missed && !S.falls) s.clean = (s.clean || 0) + 1;
      if (S.meas && smoothOf(S.meas).got) s.smooth = (s.smooth || 0) + 1;
      if (!S.missed) s.allGates = true;
      if (!S.falls) s.noFalls = true;
      tally = worldTally(S, s.tally);
      if (tally) s.tally = Math.max(s.tally || 0, tally.n);
      worldKeeps(S, s);
      const t = total(S);
      if (S.mode === 'daily' && s.bestTime == null && !s.counted) s.days = (s.days || 0) + 1;
      if (S.mode === 'daily') { const w = weekKept(s, S.day); w[S.day] = Math.max(w[S.day] || 0, medal(S, t)); s.week = w; }
      if (s.bestTime == null || t < s.bestTime) { s.bestTime = t; best = true; }
      const m = medal(S, t);
      if (m > (s.medal || 0)) {
        if (S.mode === 'daily' && !s.medal && !s.medaled) s.medals = (s.medals || 0) + 1;
        s.medal = m; earned = m;
        if (s.slower != null) { quick = slowedRun(S) && assistSpeed() === 1; delete s.slower; }
      }
      if (this.tape && this.tape.x.length) {
        const kept = store.get(ghostKeyOf(S));
        if (!kept || !Array.isArray(kept.x) || (S.mode === 'daily' && !sameDaily(kept, S)) || t <= kept.time) {
          const run = { time: t, day: S.day || 0, ...(S.mode === 'daily' ? { v: DAILY.v } : {}), st: runStretches(S, this.tape), x: this.tape.x, y: this.tape.y, ...(S.world && worldTape(S) ? { w: worldTape(S) } : {}) };
          store.set(ghostKeyOf(S), run);
          if (!this.ghost || (!this.ghost.pace && !this.ghost.line)) this.ghost = run;
        }
      }
    } else if (S.mode === 'open') {
      was = s.bestScore;
      s.bestStreak = Math.max(s.bestStreak || 0, S.bestStreak);
      if (openScore(S) > 0 && stats.better(openScore(S), s.bestScore, false)) { s.bestScore = openScore(S); best = S.ended; }
      const L = s.goalLevel || 0, done = new Set(s.goalDone || []);
      goals = openGoals(L).map(g => { if (openGoalMet(S, g.id, L)) done.add(g.id); return { ...g, done: done.has(g.id) }; });
      if (goals.every(g => g.done)) { s.goalLevel = L + 1; s.goalDone = []; level = L + 1; } else s.goalDone = [...done];
    }
    stats.put(key, s);
    return { best, medal: earned, stats: s, challenge, goals, level, was, tally, quick };
  }


  fit() {
    const W = this.stage.clientWidth, H = this.stage.clientHeight;
    if (!W || !H) return;
    const dpr = sharpness();
    this.w = Math.min(W, 540);
    this.h = H;
    this.unit = this.w / WIDE;
    this.canvas.style.width = this.w + 'px';
    this.canvas.style.height = H + 'px';
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(H * dpr);
    this.dpr = dpr;
  }

  pickGhost() {
    const S = this.S;
    this.ghost = null;
    if (!S || !timed(S) || S.practice) return;
    const kept = store.get(ghostKeyOf(S));
    if (kept && Array.isArray(kept.x) && Array.isArray(kept.y) && kept.x.length === kept.y.length && (S.mode !== 'daily' || sameDaily(kept, S))) this.ghost = kept;
    const won = statsOf(S.mode, S.course, S.remix).medal || 0;
    this.ghostVs = 'your best'; this.ghostMedal = false;
    const last = S.mode === 'course' ? lastGhost(localStorage, ghostKeyOf(S)) : null, mine = statsOf(S.mode, S.course, S.remix).bestTime;
    if (last && (mine == null || mine > last.time)) { this.ghost = last; this.ghostVs = last.vs; return; }
    if (this.ghost && this.ghostMode === 'best') return;
    if (won < topMedal()) { this.ghost = paceGhost(S, won + 1); this.ghostMedal = true; this.ghostVs = MEDALS[won + 1] === 'Diamond' ? 'Diamond' : MEDALS[won + 1].toLowerCase(); return; }
    if (LINE.pace && lineShows(S, won) && !lineBeaten(S)) { const g = lineOf(S); if (g) { this.ghost = g; this.ghostMedal = true; this.ghostVs = 'the ' + LINE.name.toLowerCase(); } }
  }

  ghostAt(time) {
    if (this.ghostMode === 'off') return null;
    const p = ghostPlace(this.ghost, time);
    if (!p) return null;
    p.show = ghostShown(p, this.S ? this.S.y : p.y);
    const W = worldBeside(this.S, this.ghost, p);
    if (W) Object.assign(p, W);
    else if (this.S && this.S.world && worldFlown(this.S, p.y)) p.show = 0;
    if (setoffOn()) p.show *= ghostIn(time);
    p.tail = [];
    for (let d = GHOST_TAIL; d > 0.001; d -= 0.05) { const q = ghostPlace(this.ghost, Math.max(0, time - d)); if (q) p.tail.push(W ? { ...q, up: worldBeside(this.S, this.ghost, q).up } : q); }
    return p;
  }

  draw(alpha) {
    const S = this.S;
    if (this.dead || !S || !this.w) return;
    if (this.lead) this.lead.show(this.unit, this.w, this.h, this.mirrored);
    if (this.guide) this.guide.show(this.lead);
    if (!!S.mirror !== !!this.mirrored) { this.mirrored = !!S.mirror; this.canvas.classList.toggle('sl-mirror', this.mirrored); setPanFlip(this.mirrored); }
    const moving = !this.loop.held && S.down === 0;
    let x = moving ? this.prev.x + (S.x - this.prev.x) * alpha : S.x;
    let y = moving ? this.prev.y + (S.y - this.prev.y) * alpha : S.y;
    const now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0, dtv = Math.min(0.1, Math.max(0, now - (this.viewT || now)));
    this.viewT = now; if (!S.ended || !this.eyeAt || this.eyeAt.S !== S) this.eyeAt = { S, y, at: now };
    let stop = null;
    const sr = this.stopRun;
    const glide = finOn(S) && !this.calm && !(S.world && ends(S)) ? gliding(S.finish - y) : 0;
    if (S.ended && sr && sr.S === S) {
      const real = typeof performance !== 'undefined' ? performance.now() / 1000 - sr.at : sr.T + 1.8;
      const t = finOn(S) && !this.calm ? slowed(real) : real;
      const p = sr.none ? { x: 0, y: 0 } : stopAt(sr, Math.min(t, sr.T + 1.8));
      const far = sr.none ? 0 : stopAt(sr, sr.T).y, v = this.eyeAt, on = v.y - y + coast(now - v.at, sr.v0 || 0, y + (glide ? far + CLOSE.past : far * 0.35) - v.y);
      stop = { ...p, t, T: sr.T, stand: sr.stand, side: sr.side, v0: sr.v0, vx0: sr.vx0, hit: sr.hit, dx: p.x * 0.65, dy: p.y - on };
      x += p.x * 0.35; y += on;
      if (sr.hill && !this.calm) stop.near = closing(real - sr.hill.up * 0.6);
      heartFrame(S, { x: S.x + p.x, y: S.y + p.y }, t);
    }
    if (S.ended && !stop) y = this.eyeAt.y + Math.min(3, (S.speed || 0) * Math.max(0, now - this.eyeAt.at));
    const lifted = stop ? finaleLift(S, stop.t) : 0;
    const share = S.started && !S.ended && S.down === 0 ? speedShare(S) : 0;
    if (!S.started || this.startScr || (S.world && S.world.steady)) { this.lift = 0; this.liftAt = S.time || 0; } else this.lift = smooth((S.time - this.liftAt) / VIEW.ease);
    { const want = VIEW.streaks && !this.calm && S.started && !S.ended ? VIEW.streaks * clamp((share - 0.88) / 0.12, 0, 1) : 0; this.rush = (this.rush || 0) + (want - (this.rush || 0)) * Math.min(1, dtv / 0.3); if (this.rush < 0.004) this.rush = 0; }
    const B = S.bear, chased = !!B && ['wake', 'run', 'gather', 'lunge', 'miss'].includes(B.phase) && S.y - B.y < 90;
    this.back = (this.back || 0) + ((chased ? 1 : 0) - (this.back || 0)) * Math.min(1, dtv / 0.6);
    const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
    const lift = this.lift * VIEW.ahead - this.back * (WILD.view || 0) - lifted - (this.startLift || 0);
    let at = lift;
    if (glide > 0) at = lift - Math.max(0, CLOSE.at + CLOSE.past * this.unit / this.h - (SKIER_AT - lift - lifted)) * glide;
    if (stop && stop.near > 0 && !glide) at = lift - Math.max(0, CLOSE.hill - (SKIER_AT - lift + (stop.dy * this.unit) / this.h)) * stop.near;
    if (setoffOn() && this.settleAt != null && !this.calm && !this.mirrored && this.canvas.clientWidth > this.wrap.clientWidth - 8) {
      const e = now - this.settleAt, k = settleOf(e);
      if (k > 1.0005) { this.canvas.style.transformOrigin = `50% ${(SKIER_AT * 100).toFixed(1)}%`; this.canvas.style.scale = k.toFixed(4); this.zoomed = true; }
      else { this.settleAt = null; if (!stop) { this.canvas.style.scale = this.canvas.style.transformOrigin = ''; this.zoomed = false; } }
    }
    at += (goWith(S, y) - y) * this.unit / this.h;
    const cam = drawScene(this.g, { w: this.w, h: this.h, dpr: this.dpr, unit: this.unit }, S, {
      x, y, trail: this.trail, way: this.way, stop,
      back: moving && !stop ? Math.max(0, 1 - alpha) / 60 : 0,
      at,
      calm: this.calm, live: true,
      idle: (this.counting || (setoffOn() && !S.started && this.goAt != null && performance.now() / 1000 - this.goAt < 0.3)) && this.countAt != null && typeof performance !== 'undefined' ? performance.now() / 1000 - this.countAt : this.startScr && this.startScr.idle != null ? this.startScr.idle : this.rideNow(S) ? this.ride.t || 0 : null,
      wait: this.startScr ? this.startScr.wait : this.readyNow(S) || this.rideNow(S),
      flags: this.flagsNow(S, x, y),
      ...this.lineNow(S),
      rush: this.rush,
      tries: TRIES.count && timed(S) ? (this.tries.get(runKey(S)) || []).slice(0, TRIES.count) : null,
      triesAlpha: TRIES.alpha,
      ghost: S.started && !S.ended && !onHill(S) ? this.ghostAt(clockOf(S)) : null,
      gap: this.gap && !(FLOW.medals === 'off' && this.gap.medal) && !S.ended && S.time - this.gap.at < GAPS.hold ? { v: this.gap.v, vs: this.gap.vs, fade: clamp((GAPS.hold - (S.time - this.gap.at)) / 0.3, 0, 1) } : null,
      glass: FLOW.chrome === 'full', bare: FLOW.chrome === 'full' && FLOW.ui === 'bare', night: typeof document !== 'undefined' && (document.documentElement.classList.contains('sl-night') || worldInky(S)),
      pins: FLOW.pin === 'snow' && FLOW.chrome === 'full',
      cname: this.cnameOf(S),
      fin: finOn(S) ? { joy: stop ? (this.joy || 0) * Math.exp(-stop.t / 1.6) : 0 } : null,
      house: FLOW.house !== 'off',
      strip: FLOW.chrome === 'full' ? null : stripOf(
        S, this.ghost && this.ghost.pace && S.started && !S.ended ? (ghostPlace(this.ghost, clockOf(S)) || {}).y : null),
      teach: this.startScr ? null : this.teachNow(S),
      line: !S.ended && !this.startScr && !this.teach && passed(S) < this.lineTo && !(S.world && S.world.led && !S.helped && this.linePick(S) !== 'always') ? (this.hintPath ? this.lineFrom(S) : line(S, Math.max(1, this.lineTo - passed(S)))) : null,
    });
    const top = cam ? cam.top : y - (this.h * (SKIER_AT - at)) / this.unit, z = cam ? cam.z : 1, ox = cam ? cam.ox : 0;
    this.viewBottom = cam && cam.bottom ? cam.bottom : top + this.h / (z * this.unit);
    this.shownZ = z;
    const spot = cam && cam.point ? cam.point : (px, py) => [z * (px * this.unit + ox), z * (py - top) * this.unit];
    this.drawMark(S, spot);
    if (this.hud) {
      const cr = this.canvas.getBoundingClientRect(), hr = this.hud.root.getBoundingClientRect(), mir = !!S.mirror, u = this.unit, w = this.w, h = this.h;
      this.hud.place((px, py) => {
        const [sx, sy] = spot(px, py);
        return { x: cr.left - hr.left + (mir ? w - sx : sx), y: cr.top - hr.top + Math.min(sy, h - 70), w: hr.width, below: sy > h - 70 };
      });
    }
    if (!this.loop.held) { const dt = performance.now() - t0; afterFrame(dt); sharpFrame(t0, dt); } else sharpPause();
  }

  lineNow(S) {
    if (S.t0 > 0 && clockOf(S) < 1.2) return { lineIn: clamp(clockOf(S) / 1.2, 0, 1) };
    if (!setoffOn() || !SETOFF.line || S.time > 2 || !this.unit) return {};
    const p = this.countPhase(), c = this.counter, now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
    const share = S.started ? Math.max(this.lineWas ?? 1, clamp((this.lineWas ?? 1) + S.time * 2.5, 0, 1)) : p != null ? lineShare(p) : this.counting ? 0 : this.goAt != null && now - this.goAt < 0.3 ? this.lineWas ?? 1 : this.rideNow(S) && !this.calm ? lineShare((this.ride.t || 0) * 1.25) : 1;
    if (!S.started) this.lineWas = share;
    let gapAt = null;
    if (c && !c.hidden) {
      const r = c.getBoundingClientRect(), w = this.canvas.getBoundingClientRect(), k = c.classList.contains('sl-go') && this.goAt != null ? 1 - clamp((now - this.goAt - 0.3) / 0.3, 0, 1) : 1;
      gapAt = { x: (r.left + r.width / 2 - w.left) * this.w / w.width, y: (r.top + r.height / 2 - w.top) * this.h / w.height, r: r.width * 0.5 * k };
    }
    return { lineIn: share, gapAt };
  }
  lineFrom(S) {
    const path = this.hintPath.filter(p => p.y > S.y + 0.5);
    return setoffOn() && path.length > 1 && Math.abs(path[0].x - S.x) > 3.5 ? path : [{ x: S.x, y: S.y, t: S.time }, ...path];
  }
  cnameLoop() {
    if (typeof requestAnimationFrame === 'undefined') return;
    const step = () => { if (!this.cname || this.dead) return; if (this.loop.held && !this.counting && !this.getting.waits) this.draw(0); requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  clearBand(S, half) {
    const g0 = S.gates && S.gates[0] ? S.gates[0].y : 70, want = Math.max(18, g0 * 0.46);
    let best = want, score = Infinity;
    for (let c = 14; c <= Math.max(15, g0 - 10); c += 1) {
      const n = (S.obs || []).filter(o => o.y - c > -5 && o.y - c < 13 && Math.abs(o.x - 50) < half).length + Math.abs(c - want) / 40;
      if (n < score) { score = n; best = c; }
    }
    return best;
  }
  cnameOf(S) {
    const C = this.cname, root = typeof document !== 'undefined' ? document.documentElement : null;
    const off = () => { if (root) root.classList.remove('sl-named'); return null; };
    if (!C || !S || this.getting.waits) return off();
    const now = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
    if (C.at == null) {
      C.at = now + (this.mist ? MIST_WAIT * 0.8 : 0); C.y0 = S.y;
      C.night = !!root && root.classList.contains('sl-night');
      C.y = CNAME.place === 'air' && this.h && this.unit ? S.y - (this.h * (SKIER_AT - CNAME_AIR.at)) / this.unit : this.clearBand(S, 40);
    }
    const k = S.world && this.shownZ ? this.shownZ : 1;
    if (!C.spot && this.unit && (!S.world || this.shownZ)) {
      const lane = setoffOn() && CNAME.place === 'air' ? [-4, 2, 8, 14].map(d => edgeAt(S, C.y + d)).filter(Boolean) : [];
      C.spot = S.world && S.world.named ? S.world.named : lane.length ? nameSpot(C.word, this.w, this.unit * k, [Math.max(...lane.map(e => e[0])), Math.min(...lane.map(e => e[1]))]) : { x: 50 };
    }
    let y = C.y, alpha = 1, blow = null;
    if (CNAME.place === 'air') {
      const went = Math.max(0, S.y - C.y0);
      y = C.y0 - (C.y0 - C.y) / k - (S.world ? 3.4 : 0) + went * 0.5;
      alpha = 1 - clamp((went - 6) / 24, 0, 1);
      if (alpha <= 0.01 || S.ended) { this.cname = null; return off(); }
    } else {
      if (C.blowAt == null && S.started && S.y >= y - 4) { C.blowAt = now; C.blowX = S.x; }
      blow = C.blowAt != null ? { t: now - C.blowAt, hx: C.blowX } : null;
      if ((blow && blow.t > 3) || S.y > y + 60 || S.ended) { this.cname = null; return off(); }
    }
    if (root) root.classList.toggle('sl-named', CNAME.count === 'below' && (!S.started || (S.time || 0) < 0.9));
    return { word: C.word, sig: C.sig, x: C.spot ? C.spot.x : 50, most: C.spot && C.spot.most, y, t: now - C.at, blow, alpha, place: CNAME.place,
      night: C.night, run: S.mode === 'course' && !worldBehind(S) ? runOf(S.course) : null, under: C.under };
  }

  drawMark(S, spot) {
    const m = this.mark;
    if (!m || S.ended) return;
    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    if (now > m.until + 0.4) { this.mark = null; return; }
    const k = Math.min(1, (now - m.from) / 0.25) * Math.min(1, (m.until + 0.4 - now) / 0.4);
    const g = this.g, u = this.unit, [X, cy] = spot(m.x, m.y), cx = S.mirror ? this.w - X : X;
    const r = Math.max(30, 7.5 * u) * (1 + 0.06 * Math.sin((now - m.from) * 5));
    g.save();
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (m.spot) {
      const sh = g.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 2.4);
      sh.addColorStop(0, 'rgba(11,21,36,0)');
      sh.addColorStop(1, `rgba(11,21,36,${(0.42 * k).toFixed(3)})`);
      g.fillStyle = sh;
      g.fillRect(0, 0, this.w, this.h);
    }
    g.lineWidth = 2.5;
    g.strokeStyle = `rgba(255,255,255,${(0.95 * k).toFixed(3)})`;
    g.shadowColor = 'rgba(11,21,36,.45)'; g.shadowBlur = 6;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    g.restore();
  }


  linePick(S) {
    const pick = hintLine();
    if (pick !== 'slip' || !S || S.mode !== 'course' || S.practice || !firstOn('help')) return pick;
    const s = statsOf('course', S.course, S.remix);
    return (s.won || 0) >= 2 && !(s.medal > 0) ? 'always' : pick;
  }
  finishes() { const of = s => Math.max(s.won || 0, s.medal ? 1 : 0); return pastSeasons(localStorage).length ? 99 : this.courseNums().reduce((n, c) => n + of(statsOf('course', c)) + of(statsOf('course', c, true)), 0); }

  showHint(quiet = false) {
    const S = this.S;
    if (this.dead || !S || S.ended) return;
    const hold = HINTS.button === 'hold';
    const pausedHere = hold && S.started && this.loop.held && this.banner.shown && !this.mapEl;
    if (!quiet && !pausedHere && (this.mapEl || this.banner.shown || (typeof document !== 'undefined' && document.querySelector('.scrim:not(.going)')))) return;
    const reach = Math.max(this.linePick(S) === 'always' ? HINT.reach + 2 : HINT.reach, S.started ? 0 : (S.world && S.world.lead) || 0);
    this.lineTo = passed(S) + reach;
    this.hintPath = skied(S, reach);
    if (quiet) { if (this.loop.held) this.draw(0); return; }
    if (S.started) S.helped = true;
    sound.play('select');
    let say = aheadWords(S);
    if (S.mirror) say = say.replace(/\b(left|right)\b/g, w => (w === 'left' ? 'right' : 'left'));
    if (hold && S.started) {
      this.hintSay = say;
      if (!this.loop.held) this.loop.hold(); else this.showBanner();
      this.draw(0);
      return;
    }
    this.shell.toast(say);
    if (this.loop.held) this.draw(0);
  }

  setRun(mode, course = this.course, remix = false, hill = false) {
    this.hillAsked = hill;
    this.practiceAt = 0;
    this.remix = !!remix;
    store.set('opt:slalom:remix', this.remix);
    this.mode = mode;
    this.course = course;
    store.set('opt:slalom:mode', mode);
    store.set('opt:slalom:course', course);
    this.newRun();
  }

  pickRun() {
    const back = this.shell.back ? this.shell.back() : null;
    this.loop.hold();
    this.showMap(back);
  }

  onTitle() { if (!this.mapEl && !this.dead) this.pickRun(); }

  showMap(back = null) {
    if (!(firstOn('back') && this.scoreEl && this.S && this.S.ended)) this.closeScore();
    this.closeMap();
    const signs = mapSigns({ mode: this.mode, course: this.course, hill: onHill(this.S) });
    if (backOn('tell')) for (const s of signs) if (s.id === 'daily') s.fresh = todayNew();
    if (typeof navigator !== 'undefined' && navigator.onLine === false) for (const s of signs) { const kind = worldKind(s.id); if (s.open && kind && !worldKept(kind)) s.far = 'Connect once to get it'; }
    const map = trailMap(signs, {
      pin: backOn('list'),
      look: { text: MAP.text },
      season: [pastSeasons(localStorage).length ? seasonName(seasonNow(localStorage)) : '', FLOW.season !== 'off' && seasonSkied() > 0 ? `${this.seasonFar()} skied` : ''].filter(Boolean).join(' · ') || null,
      runs: allRuns().map((name, r) => (r < RUNS.length ? name + ' run' : name)),
      onPick: s => this.mapPick(s),
      onClose: () => this.closeMap(),
      onBack: back ? () => { this.closeMap(); back(); } : null,
    });
    for (const t of ['pointerdown', 'pointermove', 'pointerup', 'touchstart']) map.addEventListener(t, e => e.stopPropagation(), { passive: true });
    this.mapKey = e => { if (e.key === 'Escape') this.closeMap(); };
    window.addEventListener('keydown', this.mapKey);
    this.wrap.append(map);
    this.mapEl = map;
    if (typeof document !== 'undefined') document.body.classList.add('sl-mapped');
    this.banner.hide();
    this.feelSync();
    this.shell.tool('hint', { disabled: true });
  }

  clearMedal(c) {
    if (!c) return [];
    if (CLEAR.fin === 'hero') {
      if (c.m) return [el('div', { class: 'sl-sc-hero' }, CARD.medalHero(c.m, c.fresh, false))];
      if (CLEAR.none !== 'next') return [];
      return [el('div', { class: 'sl-sc-hero none' }, el('i', { class: 'sl-sc-empty', 'aria-hidden': 'true' }), el('b', { text: 'No medal' }), el('small', { text: `${MEDALS[1]} at ${c.firstAt}` }))];
    }
    const row = el('div', { class: 'sl-sc-ladder', role: 'img', 'aria-label': c.m ? `${MEDALS[c.m]} medal` : 'No medal' });
    for (const r of c.rungs) {
      const n = el('div', { class: 'sl-sc-rung medal' + (r.m === c.m ? ' won' : r.m < c.m ? ' under' : '') });
      const art = el('span', { class: 'sl-sc-rart medal' });
      art.innerHTML = r.m === 4 ? CARD.diamondSvg(r.m === c.m ? 40 : 28) : CARD.medalSvg(r.m, r.m === c.m ? 40 : 28);
      n.append(art, el('b', { text: MEDALS[r.m] }), el('small', { text: r.time }));
      if (r.m === c.m && c.fresh) { n.classList.add('fresh'); n.prepend(el('i', { class: 'sl-sc-new', text: 'New' })); }
      row.append(n);
    }
    return [row];
  }

  openScore(o) {
    this.retryHide();
    this.closeScore();
    const icon = id => {
      const d = SCORE_ICONS[id];
      if (!d) return el('span', { class: 'sl-sc-ic' });
      const n = el('span', { class: 'sl-sc-ic' });
      n.innerHTML = `<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
      return n;
    };
    const nb = (o.badges || []).length;
    const rows = (o.rows || []).map((r, i) => el('div', { class: 'sl-sc-row', style: `--i:${nb + i}` }, icon(r.id),
      el('span', { class: 'sl-sc-lab' }, r.label, ...(r.sub ? [el('small', { text: r.sub })] : [])),
      el('span', { class: 'sl-sc-val', text: r.text != null ? r.text : r.each ? `${fmtNum(r.count)} × ${fmtNum(r.each)}` : fmtNum(r.value) })));
    const bdg = (o.badges || []).map((b, i) => el('div', { class: 'sl-sc-badge' + (b.got ? ' got' : ''), style: `--i:${i}`, 'aria-label': b.got ? b.label : `${b.label}: not this time, ${b.why}` },
      icon(b.id), el('b', { text: b.label }), ...(b.got ? [] : [el('small', { text: b.why })])));
    const n0 = rows.length + bdg.length;
    const tots = (o.totals || []).map((t, i) => el('div', { class: 'sl-sc-tot' + (t.cls ? ' ' + t.cls : ''), style: `--i:${n0 + i}` },
      el('span', { class: 'sl-sc-lab' }, t.label, ...(t.sub ? [el('small', { text: t.sub })] : [])),
      el('span', { class: 'sl-sc-num' }, t.text, ...(t.medal ? [medalArt(t.medal)] : []))));
    const subLines = o => {
      if (o.head == null || BADGES.look !== 'line') return o.sub ? [el('p', { class: 'sl-sc-sub', text: o.sub })] : [];
      return [...badgeParts(this.S, o.head, o.grow ? o.grow.badges : null).map(line => {
        const p = el('p', { class: 'sl-sc-sub' + (BADGES.miss === 'faint' ? ' faint' : '') });
        line.forEach((b, i) => {
          if (i) p.append(el('span', { class: 'sl-sc-dot', text: ' · ', 'aria-hidden': 'true' }));
          p.append(b.miss ? el('s', { class: 'sl-sc-miss', text: b.text, 'aria-label': `${b.text}: not this time` }) : el('span', { text: b.text }));
        });
        return p;
      }), ...(o.grow && o.grow.means ? [el('p', { class: 'slf-means', text: o.grow.means })] : [])];
    };
    this.lastScore = o;
    const acts = (o.actions || []).map(it => {
      const b = el('button', { type: 'button', class: 'sl-sc-act' + (it.primary ? ' primary' : '') + (it.quiet ? ' quiet' : '') + (it.stays ? ' sm-new' : ''), text: it.label });
      b.addEventListener('click', e => { e.stopPropagation(); it.onTap(); });
      return b;
    });
    const fin = o.stay && (finOn(this.S) || !!o.hill);
    const box = fin ? this.finScore(o, subLines, acts) : el('div', { class: 'sl-score', role: 'dialog', 'aria-label': o.title },
      el('div', { class: 'sl-sc-in' },
        ...(o.wren && WREN_SHOW.finish !== 'none' ? [o.wren.card ? postcardNode(o.wren.card, 'sl-sc-wren card')
          : WREN_SHOW.finish === 'face' ? wrenNode({ ...o.wren, wear: { ...o.wren.wear, poles: false }, crop: 'face', pose: 'lean', face: true }, 'sl-sc-wren face')
          : wrenNode({ ...o.wren, crop: WREN_SHOW.finish === 'full' || WREN_SHOW.finish === 'react' ? 'full' : 'bust', flow: 'finish' }, 'sl-sc-wren ' + WREN_SHOW.finish)] : []),
        el('h2', { class: 'sl-sc-title', text: o.title }),
        ...(CLEAR.fin === 'hero' || CLEAR.fin === 'ladder' ? this.clearMedal(o.clear) : []),
        ...subLines(o),
        ...(o.clear && CLEAR.fin !== 'icon' && CLEAR.best === 'on' && o.clear.have > o.clear.m ? [el('p', { class: 'sl-sc-held', text: `Your best here: ${MEDALS[o.clear.have]}` })] : []),
        ...(bdg.length ? [el('div', { class: 'sl-sc-badges' }, ...bdg)] : []),
        ...(rows.length ? [el('div', { class: 'sl-sc-rows' }, ...rows)] : []),
        el('div', { class: 'sl-sc-tots' }, ...tots),
        ...(acts.length ? [el('div', { class: 'sl-sc-acts look-' + SCORE_ACTS.look, style: `--i:${n0 + tots.length}` }, ...acts)] : []),
        ...(o.next ? [el('p', { class: 'sl-sc-next', style: `--i:${n0 + tots.length + 1}`, text: o.next })] : [])));
    box.addEventListener('pointerdown', e => { e.stopPropagation(); if (e.target.closest('.sl-sc-act')) return; e.preventDefault(); if (!o.stay) this.closeScore(); });
    box.addEventListener('touchstart', e => { if (e.target.closest('.sl-sc-act')) e.stopPropagation(); }, { passive: true });
    if (o.stay) box.classList.add('stay');
    if (acts.length) box.classList.add('acts');
    this.wrap.append(box);
    this.scoreEl = box;
    if (RACE.fin) { RACE.fin.hide = true; this.draw(0); }
    document.documentElement.classList.add(!fin ? 'sl-scoring' : box.classList.contains('kind-day') ? 'sl-fin-day' : 'sl-fin-dark');
    requestAnimationFrame(() => box.classList.add('on'));
    if (fin) this.finShow(box);
  }
  herSky(kind, sun = 1) { return { kind, sun, scene: headOn() ? sceneOf(mountain(kind), sun) : null }; }
  finScore(o, subLines, acts) {
    if (o.hill) {
      return finBox({ title: o.title, kind: o.kind, medal: 0, sun: o.sun, time: o.time, sub: o.under, near: o.near, hill: o.hill, lines: [], stats: o.stats, goals: o.goals, next: o.next, acts, calm: this.calm,
        wren: WREN_SHOW.finish === 'none' ? null : wrenNode({ ...o.wren, wear: { ...o.wren.wear, poles: false }, crop: 'face', pose: 'lean', face: true, sky: this.herSky(o.kind, o.sun) }, 'sl-sc-wren face') });
    }
    const day = opensOn() && this.S.mode === 'daily' ? this.S.day : null, kept = day && statsOf('daily');
    const S = this.S, c = o.clear || {}, time = (o.totals || []).find(t => t.label === 'Time') || {}, m = c.m || 0, beat = o.wren && o.wren.beat;
    const next = m < 4 ? medalTime(S, m + 1) : null;
    const eve = o.ending ? new Evening({ courses: this.courseList(), whole: o.ending === 'all', calm: this.calm, words: endWords(o.ending, seasonNow(localStorage).n) }) : null;
    const wren = !o.wren || WREN_SHOW.finish === 'none' ? null : o.wren.card && !albumOn() ? postcardNode(o.wren.card, 'sl-sc-wren card')
      : wrenNode({ ...o.wren, wear: { ...o.wren.wear, poles: false }, crop: 'face', pose: 'lean', face: true, sky: this.herSky(eve ? eve.kind : lightFor(S, o.title), SUN[beat ? 5 : m]) }, 'sl-sc-wren face');
    return finBox({
      title: o.title, sky: eve, kind: eve ? eve.kind : lightFor(S, o.title), medal: beat ? 5 : m, time: time.text || '', sub: time.sub || '',
      near: next != null ? nearWords(total(S), m, next, MEDALS[m + 1] === 'Diamond' ? 'Diamond' : MEDALS[m + 1].toLowerCase(), m + 1 >= CLEAN.gates && S.missed ? 'every gate' : m + 1 >= 4 && S.falls ? 'no falls' : '') : '',
      wren, ladder: c.rungs && CLEAR.fin === 'ladder' ? this.clearMedal(c)[0] : null,
      lines: [...subLines(o), ...(CLEAR.best === 'on' && c.have > m ? [el('p', { class: 'sl-sc-held', text: `Your best here: ${MEDALS[c.have]}` })] : [])],
      stats: [...(o.totals || []).filter(t => t.label !== 'Time'), ...(o.rows || [])].map(r => [r.label, r.text != null ? r.text : fmtNum(r.value), r.best]),
      ask: o.ask,
      next: day ? [OPENS.week === 'line' ? dailyLine(kept, day) : '', (kept.days || 0) <= 3 || OPENS.week !== 'row' ? 'A new course every day.' : ''].filter(Boolean).join(' ') : o.next, acts, calm: this.calm,
      date: day ? `${weekdayName(day)}, ${dateOf(day)}` : o.date || '', week: day && OPENS.week === 'row' ? weekRow(kept.week || {}, day, BEAT.rung + 0.5) : null,
    });
  }
  finShow(box) {
    const F = box.fin, S = this.S, again = () => { if (box.isConnected) fitFin(box); else removeEventListener('resize', again); };
    fitFin(box); addEventListener('resize', again);
    if (box.classList.contains('eve')) {
      document.documentElement.classList.add('sl-eve');
      box.addEventListener('pointerdown', () => { if (box.classList.contains('eve')) F.sky.hurry(); });
      if (this.finClock) { this.finClock.away(); this.finClock = null; }
      if (!this.calm) mistSound();
      F.sky.start({ then: () => { document.documentElement.classList.remove('sl-eve'); box.classList.remove('eve'); this.finFill(box); } });
      return;
    }
    F.sky.start();
    if (!this.calm) mistSound();
    this.finFill(box);
  }
  finFill(box) {
    const F = box.fin, S = this.S;
    if (F.hill) F.hill.start();
    F.timers = F.landed != null ? [setTimeout(() => medalSound(medal(S, total(S))), (this.calm ? 0.3 : F.landed) * 1000)] : [];
    if (F.hill && F.hill.best) F.timers.push(setTimeout(() => medalSound(2), (this.calm ? 0.3 : F.hill.done) * 1000));
    const C = this.finClock; this.finClock = null;
    if (C && !this.calm) {
      F.time.classList.add('wait');
      F.timers.push(setTimeout(() => { if (box.isConnected) C.to(F.time, BEAT.fly * 1000, () => { F.time.classList.add('here'); F.time.classList.remove('wait'); }); else C.drop(); }, BEAT.clock * 1000));
      F.clock = C;
    } else if (C) C.drop();
    const card = this.lastScore && this.lastScore.wren && this.lastScore.wren.card;
    if (card && albumOn() && F.sky) F.card = arriveCard(box, card, { course: S.course, nameOf: courseName, at: this.calm ? 0.8 : (F.landed || BEAT.rung) + 1.6 });
    if (card && firstOn('keep')) F.timers.push(setTimeout(() => this.keepIt(box), this.calm ? 1500 : 6400));
  }
  keepIt(box) {
    if (!box.isConnected || box.classList.contains('way') || !this.shell || !this.shell.iosTab || store.get('tip:slalom:home', false)) return;
    const n = keepNote(), last = box.querySelector('.sl-sc-next'), rest = box.querySelector('.fin-rest'), low = box.querySelector('.fin-acts'); if (!rest || !low) return;
    if (last) last.replaceWith(n); else rest.append(n);
    if (n.getBoundingClientRect().bottom > low.getBoundingClientRect().top + 4) { if (last) n.replaceWith(last); else n.remove(); } else this.homeTip();
  }
  wayDue(won, opened, run) {
    if (!firstOn('way')) return;
    if (opened) this.due = FIRST.way === 'first' ? null : { kind: 'run', opened, run };
    else if (won && !store.get('first:way', false) && !pastSeasons(localStorage).length && this.courseList().filter(c => c.medal).length <= 1) this.due = { kind: 'first' };
  }
  onUp(then, after) {
    const D = this.due, box = this.scoreEl; this.due = null;
    if (!D || !box || !box.fin || box.classList.contains('way')) { if (!(box && box.classList.contains('way'))) then(); return; }
    store.set('first:way', true);
    const list = this.courseList(), s = Math.max(box.clientWidth / 920, 0.424), sat = parseFloat(getComputedStyle(box.fin.sky.c).scrollMarginTop) || 0, S = this.S;
    const runs = D.kind === 'run' ? list.map((c, i) => (runOf(c.n) === D.run || (D.run === 2 && runOf(c.n) >= RUNS.length) ? i : -1)).filter(i => i >= 0) : [];
    wayUp(box, { courses: list, kind: box.fin.sky.kind, lit: 1, plant: D.kind === 'first' ? list.findIndex(c => c.medal) : list.findIndex(c => c.n === S.course), stretch: runs, ink: wayInk(D.run), sat, calm: this.calm,
      words: wayWords(D.kind, D.opened, courseName(after)), from: { s, top: Math.max(46, sat + 16) } }).then(() => { if (!this.dead && this.S === S) then(); });
  }

  closeScore(part = false) {
    const b = this.scoreEl;
    if (!b) return;
    this.scoreEl = null;
    if (b.fin) {
      b.fin.sky.stop(); if (b.fin.hill) b.fin.hill.stop(); for (const t of b.fin.timers || []) clearTimeout(t); if (b.fin.clock) b.fin.clock.drop(); if (b.fin.card) b.fin.card();
      document.documentElement.classList.remove('sl-fin-day', 'sl-fin-dark', 'sl-eve');
      if (part && !this.calm) mistSound(true);
      b.classList.add(part && !this.calm ? 'parting' : 'gone'); b.setAttribute('aria-hidden', 'true');
      setTimeout(() => { b.remove(); for (const c of b.querySelectorAll('.fin-sky, .sl-burst')) c.width = c.height = 1; }, part && !this.calm ? 900 : 260);
      return;
    }
    if (RACE.fin && RACE.fin.hide) { RACE.fin.hide = false; if (this.S) this.draw(0); }
    document.documentElement.classList.remove('sl-scoring');
    b.classList.remove('on');
    setTimeout(() => b.remove(), 220);
  }
  closeMap() {
    this.closeMapCard();
    if (!this.mapEl) return;
    leave(this.mapEl);
    this.mapEl = null;
    if (typeof document !== 'undefined') document.body.classList.remove('sl-mapped');
    window.removeEventListener('keydown', this.mapKey);
    if (!this.dead) { this.refresh(); this.showBanner(); }
  }

  mapPick(s) {
    if (s.run === 'hill') { this.closeMap(); this.setRun('course', 1, false, true); return; }
    const mode = s.run === 'daily' ? 'daily' : s.run === 'open' ? 'open' : 'course', n = mode === 'course' ? s.id : this.course;
    if (!s.open) { this.shell.toast(`${lockWhy(s.run).replace(/ to open$/, '')} opens ${runWord(s.run)}.`); return; }
    if (s.far && navigator.onLine === false) { this.shell.toast(`Connect once to get ${s.name}. Then it stays, even with no signal.`); return; }
    const rx = mode === 'course' && remixOpen(n) && (s.remix != null ? !!s.remix : this.mode === 'course' && this.course === n && this.remix);
    const go = remix => { this.closeMap(); this.setRun(mode, n, !!remix); };
    if (FLOW.chrome === 'full') { go(rx); return; }
    if (TIDY.mapcard === 'start') { this.mapStart(mode, n, s.name, go, rx); return; }
    const S = mode === 'course' ? newCourse(n) : mode === 'daily' ? newDaily(dayOf()) : null;
    const st = mode === 'open' ? stats.get('slalom-open') : statsOf(mode, n);
    const box = mode === 'open' ? this.mapOpenBox() : el('div', { class: 'sl-start sl-mapcard' });
    if (S) {
      const fresh = structuredClone(S), h = Math.round(clamp((typeof innerHeight === 'number' ? innerHeight : 800) * 0.25, 140, 200));
      box.append(CARD.vignette(() => structuredClone(fresh), { h, sig: mode === 'course' ? sigOf(n) : null, short: (st.won || 0) > 0 }));
    }
    if (S) box.append(CARD.chips(goalChips(S, st)));
    const best = mode === 'open' ? (st.bestScore == null ? '' : `${fmtNum(st.bestScore)} gates`) : st.bestTime == null ? '' : fmtRun(st.bestTime) + (st.medal ? ' · ' + MEDALS[st.medal] : '');
    this.shell.dialog({
      title: s.name,
      node: box, nodeFirst: true,
      text: mode === 'course' ? SIGS[sigOf(n)].how : mode === 'daily' ? `A new course every day, shortest and easiest on Monday, longest and hardest on Sunday. ${weekdayName(dayOf())}’s plays like ${RUNS[likeOf(dayOf())]}.` : null,
      center: true,
      rows: mode === 'open' ? null : [['Best', best || 'Not yet skied']],
      actions: [
        { label: 'Close' },
        { label: 'Go', primary: true, onTap: () => { go(false); if (this.S && !this.S.started) this.go(); } },
      ],
    });
  }

  mapStart(mode, n, name, go, remix = false) {
    this.closeMapCard();
    const S = mode === 'course' ? newCourse(n, remix) : mode === 'daily' ? newDaily(dayOf()) : null;
    const card = el('div', { class: 'rt-banner sl-mapstart' + (darkOf(S) ? ' sl-dark' : ''), role: 'button' });
    const text = S ? this.intro(S) : '', more = S ? this.introMore(S, rx => { if (!!rx !== !!remix) this.mapStart(mode, n, name, go, !!rx); }) : this.mapOpenBox();
    card.append(el('b', { text: mode === 'course' ? (remix ? remixName(n) : name) : nameOf(mode, n) }));
    if (text) card.append(el('span', { text }));
    if (more) card.append(el('div', { class: 'rt-more' }, more));
    card.append(el('i', { text: 'Tap to go' }));
    goButton(card);
    const x = el('button', { class: 'sl-mapstart-x', type: 'button', 'aria-label': 'Close', html: X_ICON });
    x.addEventListener('click', e => { e.stopPropagation(); this.closeMapCard(); });
    card.append(x);
    card.addEventListener('click', () => { this.closeMapCard(); go(remix); if (this.S && !this.S.started) this.go(); });
    const scrim = el('div', { class: 'sl-mapscrim' }, card);
    scrim.addEventListener('click', e => { if (e.target === scrim) this.closeMapCard(); });
    for (const t of ['pointerdown', 'pointermove', 'pointerup', 'touchstart']) scrim.addEventListener(t, e => e.stopPropagation(), { passive: true });
    this.mapCardKey = e => { if (e.key === 'Escape') { e.stopImmediatePropagation(); this.closeMapCard(); } };
    window.addEventListener('keydown', this.mapCardKey, true);
    (this.mapEl || this.wrap).append(scrim);
    this.mapCard = scrim;
  }
  closeMapCard() {
    if (!this.mapCard) return;
    this.mapCard.remove();
    this.mapCard = null;
    window.removeEventListener('keydown', this.mapCardKey, true);
  }

  setPace(k) {
    this.ghostMode = k;
    store.set('opt:slalom:ghost', k === 'off' ? false : k === 'best' ? 'best' : true);
    if (this.S && !this.S.started && k !== 'off') this.pickGhost();
    this.draw(0);
  }

  menu() {
    this.loop.hold();
    if (FLOW.chrome === 'full') return this.tiers();
    return [
      { label: 'Courses', hint: this.S ? this.nameHere(this.S) : nameOf(this.mode, this.course), onTap: () => this.pickRun() },
      ...(this.mode === 'course' && nextCourse(this.course) != null ? [{ label: 'Next course', hint: courseName(nextCourse(this.course)), onTap: () => this.setRun('course', nextCourse(this.course)) }] : []),
      { label: 'Start over', onTap: () => this.askNew() },
      ...(this.mode === 'course' && remixOpen(this.course) ? [{ label: courseName(this.course), seg: [[false, 'Course'], [true, 'Remix']].map(([rx, name]) => ({ label: name, checked: () => !!(this.S && this.S.remix) === rx, onTap: () => this.setRemix(rx) })) }] : []),
      ...(this.mode === 'open' ? [{ label: 'Open hill', seg: [[false, 'Scored'], [true, 'Free ride']].map(([free, name]) => ({ label: name, checked: () => freeOn() === free, onTap: () => this.setFree(free) })) }] : []),
      { label: 'Pace ghost', seg: PACE_MODES.map(([k, name]) => ({ label: name, checked: () => this.ghostMode === k, onTap: () => this.setPace(k) })) },
      { label: 'Statistics', onTap: () => this.showStats() },
    ];
  }
  tiers() {
    const S = this.S, live = !!S && S.started && !S.ended, nx = this.mode === 'course' ? nextCourse(this.course) : onFrom(this.mode);
    const again = () => (timed(S) ? this.newRun() : this.askNew());
    const kind = this.mode === 'open'
      ? { label: 'Open hill', note: 'Free ride has no score.', seg: [[false, 'Scored'], [true, 'Free ride']].map(([free, name]) => ({ label: name, checked: () => freeOn() === free, onTap: () => this.setFree(free) })) }
      : this.mode === 'course'
        ? { label: courseName(this.course), note: remixOpen(this.course) ? (worldKind(this.course) ? 'Mirrored, with tighter gates, and faster.' : 'Mirrored, in other light, and faster.') : `A ${REMIX.unlock} medal here opens its remix.`,
          seg: [[false, 'Course'], [true, 'Remix']].map(([rx, name]) => ({ label: name, off: !remixOpen(this.course), checked: () => !!(this.S && this.S.remix) === rx, onTap: () => this.setRemix(rx) })) }
        : { label: nameOf(this.mode, this.course), note: 'Today’s course has no remix.', seg: [{ label: 'Course', off: true, checked: true }, { label: 'Remix', off: true, checked: false }] };
    const slips = !!S && S.mode === 'course' && S.ended && !!(S.missed || S.falls || (S.world && S.world.sunk));
    const glass = menusOn(), says = glass && MENUS.first === 'says', done = !!S && S.ended, title = !!this.startScr;
    const move = !says || !done ? 'first' : nx != null && timed(S) && medal(S, total(S)) > 0 ? 'next' : 'again';
    const first = says && done ? { pic: 'flag', label: 'Your score' } : says && !live ? { pic: 'ski', label: 'Ski' } : { pic: 'play', label: 'Resume' };
    const firstTap = () => {
      if (live) { if (glass && MENUS.resume === 'count') this.countIn(); else this.showBanner(); }
      else if (says && title && this.startScr && this.startScr.outAt == null) this.startScr.leave();
      else if (says && S && !done && !title) this.countIn();
    };
    return [
      { top: true, primary: move === 'first', ...first, onTap: firstTap },
      { top: true, primary: move === 'again', pic: 'restart', label: S && S.ended ? 'Again' : 'Start over', off: !(S && (S.started || S.ended)), onTap: again },
      { top: true, pic: 'courses', label: 'Courses', hint: S ? this.nameHere(S) : nameOf(this.mode, this.course), onTap: () => this.pickRun() },
      { top: true, primary: move === 'next', pic: 'next', label: 'Next course', hint: nx != null ? courseName(nx) : '', off: nx == null, onTap: () => this.setRun('course', nx) },
      { more: true, ...kind },
      { more: true, label: 'Practice a part', off: !slips, onTap: () => { const b = this.practiceLine(S, this.falls); if (b && b.click) b.click(); } },
      { more: true, label: 'Pace ghost', seg: PACE_MODES.map(([k, name]) => ({ label: name, checked: () => this.ghostMode === k, onTap: () => this.setPace(k) })) },
      { more: true, label: 'Statistics', onTap: () => this.showStats() },
      { end: true, label: 'Settings', onTap: () => this.shell.settings() },
    ];
  }

  askSeason() {
    const [title, text, go] = seasonQuestion(localStorage), s = summary(localStorage), say = keepOn() && KEEP.ask === 'lines';
    this.shell.dialog({ title, ...(say ? { node: askNode(s, this.courseNums(), questionLines(localStorage)), nodeFirst: true } : { text }), actions: [{ label: 'Cancel' }, { label: go, primary: true, onTap: () =>
      this.newSeason(() => startSeason(localStorage), n => `Season ${n} starts now. Every course is fresh.`, { s, large: seasonName({ n: topSeason(localStorage) + 1 }, 'number'), full: true }) }] });
  }

  askSwitch(s) {
    const [title, text, go] = switchQuestion(localStorage, s), say = keepOn() && KEEP.ask === 'lines';
    this.shell.dialog({ title: say ? title.replace(/^Go back/, 'Back') : title, ...(say ? { node: askNode(s, this.courseNums(), switchLines(localStorage, s)), nodeFirst: true } : { text }), actions: [{ label: 'Cancel' }, { label: go, primary: true, onTap: () =>
      this.newSeason(() => switchSeason(localStorage, s.n), () => `Back in ${seasonName(s)}. Everything is as you left it.`, { s, large: seasonName(s, 'number'), come: true }) }] });
  }

  newSeason(change, note, show = null) {
    if (show && keepOn() && KEEP.begin === 'snow') { this.between(change, note, show); return; }
    this.destroy();
    this.S = null;
    const n = change();
    try { sessionStorage.setItem('slalom:note', n == null ? 'There isn’t room on this phone to keep this season. Nothing changed.' : note(n)); } catch {  }
    location.replace(location.pathname + location.search);
  }
  between(change, note, { s, large, full = false, come = false }) {
    const nums = this.courseNums(), older = pastSeasons(localStorage).filter(p => p.n !== s.n).sort((a, b) => b.n - a.n)[0] || null, calm = this.calm;
    const go = () => location.replace(location.pathname + location.search);
    const B = new Between({ s, nums, name: seasonName(s), dates: seasonSpan(s), before: come ? null : older, words: ['', large], come, calm });
    B.cover = () => {
      this.destroy(); this.S = null;
      const n = change();
      if (n == null) { try { sessionStorage.setItem('slalom:note', note(null) && 'There isn’t room on this phone to keep this season. Nothing changed.'); } catch {  } go(); return false; }
      const at = clamp(store.get('opt:slalom:course', 1) | 0, 1, lastCourse()), light = LIGHTS[lightFor(newCourse(at), courseName(at))] || LIGHTS.day;
      B.veil = mapped(light.veil); markFresh(large, B.veil, full);
      return true;
    };
    B.play().then(go);
  }

  seasonOpen(s) {
    const back = canPlay(localStorage, s.n);
    if (keepOn() && KEEP.shelf === 'pictures' && albumOn()) { this.seasonPage(s, back); return; }
    this.shell.dialog({ title: seasonName(s), text: seasonDates(s), rows: seasonRows(s),
      actions: back ? [{ label: 'Close' }, { label: `Play ${seasonName(s)}`, primary: true, onTap: () => this.askSwitch(s) }] : [{ label: 'Close', primary: true }] });
  }

  seasonPage(s, back) {
    const runs = allRuns(), nums = this.courseNums(), sat = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0, light = lightOf(s.n);
    const courses = nums.map(n => { const c = s.courses && s.courses[n]; return { name: courseName(n), medal: c ? c[1] || 0 : 0, time: c && c[0] != null ? fmtRun(c[0]) : '', done: !!c && c[0] != null, group: runOf(n) < RUNS.length ? runs[runOf(n)] + ' run' : runs[runOf(n)] }; });
    const b = back ? el('button', { class: 'btn kp-back', type: 'button', text: `Go back to ${seasonName(s)}` }) : null;
    if (b) b.addEventListener('click', () => this.askSwitch(s));
    const node = winterPage({ courses, remixes: [], kind: light, lit: light === 'dusk' ? 0.34 : 1, dark: document.documentElement.classList.contains('mn-dark') || darkOf(this.S), top: sat + 96, kept: [seasonName(s), seasonSpan(s)],
      facts: [[`${s.goals || 0}`, 'Goals met'], [fmtNum(s.open || 0), 'Open hill gates'], [`${courses.filter(c => c.done).length}`, 'Courses finished']], more: [], foot: b });
    this.shell.dialog({ title: seasonName(s), node, nodeFirst: true, actions: [{ label: 'Close' }], back: Object.assign(() => {}, { label: 'Statistics' }) });
  }
  courseNums() { return courseLine(); }

  courseList() {
    return this.courseNums().map(n => { const s = stats.get(courseKey(n)) || {}; return { n, name: courseName(n), medal: s.medal || 0, time: s.bestTime == null ? '' : fmtRun(s.bestTime), done: s.won > 0 }; });
  }
  coursesLeft() { return this.courseList().filter(c => !c.done).length; }

  finishedCourses() {
    return courseLine().filter(n => stats.get(courseKey(n)).won > 0).length;
  }

  showStats() {
    if (albumOn() && ALBUM.stats === 'winter') { this.showWinter(); return; }
    const open = stats.get('slalom-open'), daily = stats.get('slalom-daily');
    const node = shelf(localStorage, {
      onOpen: s => this.seasonOpen(s),
      onStart: () => this.askSeason(),
    });
    const nums = courseLine(), courses = nums.map(n => stats.get(courseKey(n)));
    const count = m => courses.filter(s => (s.medal || 0) >= m).length;
    const remixes = nums.filter(n => remixOpen(n));
    const now = pastSeasons(localStorage).length ? ' this season' : '';
    this.shell.dialog({
      title: 'Statistics',
      node, nodeFirst: true,
      groups: [
        ...(WREN_SHOW.card === 'stats' ? [{ name: 'Wren', node: wrenBoard(this.finishedCourses()), rows: [] }]
          : WREN_SHOW.card === 'postcards' ? [{ name: 'Postcards', node: wrenBoard(this.finishedCourses(), { her: false }), rows: [] }] : []),
        { name: 'Best times' + now, rows: courses.map((s, i) => [courseName(nums[i]), fmtRun(s.bestTime) + (s.medal ? ' · ' + MEDALS[s.medal] : '')]) },
        { name: 'Courses' + now, rows: [
          ['Gold medals', `${count(3)} of ${courses.length}`],
          ['Goals met', `${courses.reduce((n, s) => n + goalsMet(s).filter(Boolean).length, 0)} of ${courses.reduce((n, s) => n + goalsMet(s).length, 0)}`],
          ['Any medal', `${count(1)} of ${courses.length}`],
          ...(quickFound(courses.length) > 0 ? [['Quick lines found', `${quickFound(courses.length)} of ${quickTotal(courses.length)}`]] : []),
          ...(count(4) > 0 ? [[LINE.name + 's beaten', `${nums.filter(n => lineBeaten({ mode: 'course', course: n })).length} of ${courses.length}`]] : []),
          ['Finishes', fmtNum(courses.reduce((n, s) => n + s.won, 0))],
          ['Clean runs', fmtNum(courses.reduce((n, s) => n + (s.clean || 0), 0))],
          ['Smooth runs', fmtNum(courses.reduce((n, s) => n + (s.smooth || 0), 0))],
          ...(FLOW.season !== 'off' ? [['Skied', this.seasonFar()]] : []),
          ...(COLLECT.on || seasonRibbons() ? [['Ribbons', fmtNum(seasonRibbons())]] : []),
        ] },
        ...(remixes.length ? [{ name: 'Remixes' + now, rows: remixes.map(n => { const r = statsOf('course', n, true); return [remixName(n), fmtRun(r.bestTime) + (r.medal ? ' · ' + MEDALS[r.medal] : '')]; }) }] : []),
        { name: 'Today’s course', rows: [
          ['Days skied', fmtNum(daily.days || 0)],
          ['Days with a medal', fmtNum(daily.medals || 0)],
        ] },
        { name: 'Open hill', rows: [
          ['Times played', fmtNum(open.played)],
          ['Most gates', open.bestScore == null ? '–' : fmtNum(open.bestScore)],
          ['Most in a row', fmtNum(open.bestStreak || 0)],
        ] },
      ],
      actions: [{ label: 'Close', primary: true }],
    });
  }

  showWinter() {
    const st = localStorage, open = stats.get('slalom-open'), daily = stats.get('slalom-daily'), nums = courseLine();
    const all = nums.map(n => stats.get(courseKey(n))), sum = f => all.reduce((n, s) => n + f(s), 0), count = m => all.filter(s => (s.medal || 0) >= m).length;
    const runs = allRuns(), won = this.finishedCourses(), quick = quickFound(all.length), lines = count(4) > 0 ? nums.filter(n => lineBeaten({ mode: 'course', course: n })).length : 0;
    const row = (name, s) => ({ name, medal: s.medal || 0, time: s.bestTime == null ? '' : fmtRun(s.bestTime), done: s.won > 0 });
    const played = won > 0 || open.played > 0 || (daily.days || 0) > 0 || pastSeasons(st).length > 0;
    const sat = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0;
    const node = winterPage({
      st, won, nameOf: courseName, dark: document.documentElement.classList.contains('mn-dark') || darkOf(this.S), top: sat + 96,
      season: pastSeasons(st).length ? seasonName(seasonNow(st)) : '', seasonNote: `${seasonName(seasonNow(st))} now`,
      courses: nums.map((n, i) => ({ ...row(courseName(n), all[i]), group: runOf(n) < RUNS.length ? runs[runOf(n)] + ' run' : runs[runOf(n)] })),
      remixes: nums.filter(n => remixOpen(n)).map(n => row(remixName(n), statsOf('course', n, true))),
      facts: [
        ...(FLOW.season !== 'off' ? [[this.seasonFar(), 'Skied']] : []),
        ...(COLLECT.on || seasonRibbons() ? [[fmtNum(seasonRibbons()), 'Ribbons']] : []),
        [fmtNum(sum(s => s.clean || 0)), 'Clean runs'],
        [fmtNum(sum(s => s.smooth || 0)), 'Smooth runs'],
        [open.bestScore == null ? '0' : fmtNum(open.bestScore), 'Open hill gates'],
        [`${fmtNum(daily.days || 0)} ${(daily.days || 0) === 1 ? 'day' : 'days'}`, 'Today’s course'],
      ],
      more: [
        ['Goals met', `${sum(s => goalsMet(s).filter(Boolean).length)} of ${sum(s => goalsMet(s).length)}`],
        ['Medals won', `${count(1)} of ${all.length}`],
        ['Gold or better', `${count(3)} of ${all.length}`],
        ...(quick > 0 ? [['Quick lines found', `${quick} of ${quickTotal(all.length)}`]] : []),
        ...(count(4) > 0 ? [[LINE.name + 's beaten', `${lines} of ${all.length}`]] : []),
        ['Finishes', fmtNum(sum(s => s.won))],
        ['Open hill, times skied', fmtNum(open.played)],
        ['Open hill, most in a row', fmtNum(open.bestStreak || 0)],
        ['Today’s course, days with a medal', fmtNum(daily.medals || 0)],
      ],
      shelf: shelf(st, { onOpen: s => this.seasonOpen(s), onStart: () => this.askSeason(), rest: !played, lean: true, pictures: keepOn() && KEEP.shelf === 'pictures' ? list => gallery(list, nums, { onOpen: s => this.seasonOpen(s), nameOf: s => seasonName(s), datesOf: s => seasonSpan(s) }) : null }),
    });
    this.shell.dialog({ title: 'Statistics', node, nodeFirst: true, actions: [{ label: 'Close', primary: true }] });
  }

  onKey(e) {
    const k = e.key.toLowerCase();
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      if (this.loop.held) this.go();
      this.keys = e.key === 'ArrowLeft' ? -1 : 1;
    } else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && twoWay(this.S) && !this.loop.held) { e.preventDefault(); this.S.ty = e.key === 'ArrowUp' ? -REINS.most : REINS.most; }
    else if ((k === ' ' || e.key === 'ArrowUp') && !this.loop.held && tapTouch(this.S)) e.preventDefault();
    else if (k === 'n') this.askNew();
    else if (k === 'h') this.showHint();
    else if (k === ' ' && this.loop.held) { e.preventDefault(); this.go(); }
    else if ((k === 'p' || k === ' ' || e.key === 'Escape') && !this.loop.held) { e.preventDefault(); this.loop.hold(); }
  }
}
