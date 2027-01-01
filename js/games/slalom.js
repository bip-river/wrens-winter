
import { pipeTouch } from './slalompipe.js';
import { el, fmtNum, clamp, randomSeed } from '../core/util.js';
import { switches } from '../core/switches.js';
import { store, stats } from '../core/store.js';
import { endingOf, endWords, Evening } from './slalomlast.js';
import { Lead, leadWanted, growth, wayUp, wayWords, openWords, wayInk, keepNote } from './slalomfirst.js';
import { Hanging, hung, keepWhole, wholeOf, dayWords, lastNight } from './slalomkeep.js';
import { sound } from '../core/sound.js';
import { play as sfx, carveAt, load as sfxLoad, setPanFlip, loopAt } from '../core/sfx.js';
import { actionSound, surfaceOf, placeSound, silkSound, medalSound, mistSound, crowdAfter, plantSound, pastFlagSound } from './slalomsfx.js';
import { countAhead, countSound, lineSound } from './slalomcount.js';
import { playing, singing } from './slalomsong.js';
import { haptics } from '../core/haptics.js';
import { feelOf } from '../core/feel.js';
import { realtime, tapToGo } from '../core/realtime.js';
import { drawScene, sceneMoved, warmCourse, SKIER_AT } from './slalomart.js';
import { FOOT, goWith } from './slalomdepth.js';
import { companyOn, companyStep } from './slalomcompany.js';
import { breathHard, breathOut, stopOf, stopAt, stopCard, setFalling } from './slalomlife.js';
export { LIFE } from './slalomlife.js';
import * as CARD from './slalomcards.js';
import { say as tell } from './slalomwords.js';
import { CUE_RUNS, LEAD, TEACH, cueOf, makeHud, readSecs } from './slalomflow.js';
import { planOf } from './slalomrides.js';
import { PICTURED, REINS, after, ends, keepsThumb, muffled, worldBeside, worldDark, worldFlown, worldInky, worldKeeps, worldKept, worldLate, worldMeets, worldStore, worldTally, worldTape, restAt, worldTold, worldWait, worldWords, bare, wet, green, leafy, skims, dusky, twoWay, worldAboard, worldEnding, worldBehind, worldTakes } from './slalomworlds.js';
import { lookStored, tidyPictures } from './slalompictures.js';
import { Getting } from './slalomgetting.js';
import { whereIs, whereWas } from './slalomwhere.js';
import { surpriseKeeps, surpriseMeets, surpriseRival, surpriseSeen } from './slalomsurprise.js';
import { CNAME_AIR, nameSpot, wordOf as cnameWord } from './slalomnames.js';
import { edgeAt } from './slalomtopo.js';
import { MIST_WAIT, SET, ghostIn, lineShare, nextReady, phaseOf, readyPose, readySounds, settleOf, tracksIn } from './slalomsetoff.js';
import { runMarkSvg } from './slalomclear.js';
import { StartScreen, HOUR, START_WIND } from './slalomstart.js';
import { climb, pickUp, onFrom, offerToday, dayBegins, goingBack, todayNew } from './slalomback.js';
import { BEAT, CLOSE, Clock, closing, coast, finBox, finLight, finOn, fitFin, gliding, mountain, nearWords, slowBy, slowed, SUN, warmFinish, askLine, FIN, placeOf } from './slalomfinish.js';
import { coinFor, Held, strike, threadOf } from './slalomview.js';
import { headOn, sceneOf, warmHead } from './slalomheadshow.js';
import { HillLine, clearStop, endTimes, flagOf, flagSpot, hillEnd, hillLight, hillSun, standBy, turnWords } from './slalomopen.js';
import { weekRow } from './slalomweek.js';
import { Waiting } from './slalomwaits.js';
import { badgeParts, badgesOf, smoothOf, measureOn, measureStep, measureEnd, measureRows, distOf, distText, farText, openBest, keepOpen, skiedAll, skiedAdd } from './slalommeasure.js';
import { pickSheet, pickWords } from './slalompractice.js';
import { opensBy, runMark, trailMap } from './slalommap.js';
import {
  BANKS, BANKS_MORE, CHANCES, DAILY, PENALTY, POND, RUNS, RUN_LINE, SKIM, STEER, WIDE, allRuns, coursesOf, dayOf, freeOn, freePace, FREE_RIDE, inGame, likeOf, newCourse, newDaily, newRun, signOf, onFlat, onSlush, onWall, courseLine,
  openScore, openStarts, passed, runOf, sigOf, timed, weekdayName
} from './slalomhill.js';
import { HINT, clockOf, line, rising, skied, steer, step, total } from './slalomski.js';
import { HILL_NAME, flicked, flicksSoon, fromTheTop, onHill } from './slalomgranshill.js';
import { AHEAD, Ahead } from './slalomahead.js';
import { HillHints, hillBell, hillDue, hillSkied } from './slalomgranshillhints.js';
import { WILD } from './slalomwild.js';
import { afterFrame } from './slalomwork.js';
import { sharpness, frame as sharpFrame, pause as sharpPause, settle as sharpSettle } from './slalomsharp.js';
import { wildLoad, wildSound } from './slalomwildsound.js';
import {
  CLEAN, GAPS, GHOST_STEP, GHOST_TAIL, MAP, MEDALS, PACE_MODES, QUICK, TRIES, VIBE, VIEW, assistSpeed, challengeDone, medalTime, tooWord, courseKey, courseName, dailyStats, dateOf, feelsOf, fmtRun, gapShows, ghostKeyOf, ghostPlace, ghostShown, ghostTimeAt, goalsMet, keyOf, lastOfLine, lockWhy, SLOWER, asksSlower,
  mapSigns, medal, nameOf, nextCourse, nextGoal, openGoalAt, openGoalMet, openGoals, paceGhost, paceMode,
  practiceRun, runKey, runOpen, runWord, before, sameDaily, speedShare, spotsOf, statsOf, clockText, hintLine, missShows, thingY, upgradeSaves, topMedal, valid, warmMedals, laidTimes, remixOpen, remixWords, remixName, weekKept, setSlower, slowed as slowedRun, slowerOn, speedOn, triedAt
} from './slalomscore.js';
import { LINE, beatsLine, lineBeaten, lineOf, lineShows, markBeaten, runStretches, warmLine } from './slalomline.js';

export * from './slalomhill.js';
export * from './slalomski.js';
export * from './slalomscore.js';
export * from './slalomwild.js';
export * from './slalomvisits.js';
export * from './slalomwords.js';
export * from './slalomline.js';
import { COLLECT, attachCollect, laidRibbons, collectFall, collectSum, ribbonsKeep, ribbonsAll, warmCollect } from './slalomcollect.js';
import { iconOf, setCountAt, FLY_UP } from './slalomcollectart.js';
import { LIP, countJumps, flickOf, isUp, trickTouch } from './slalomtricks.js';
import { tapNear, tapTouch } from './slalomtap.js';
import { moodOf, wrenNode, wearNow } from './slalomwren.js';
import { takeSound } from './slalomcollectfx.js';
import { leave, countSpot, whenShut, menuOpen } from './slalommenu.js';
import { earned, settleCards, arriveCard } from './slalomalbum.js';
import { winterPage } from './slalomwinter.js';
export * from './slalomcollect.js';
export * from './slalomcollectplan.js';
export * from './slalomcollectart.js';
export * from './slalomimpact.js';
export * from './slalomreal.js';
export * from './slalompractice.js';

export const EDGE_BITE = { k: 2.5, floor: 120, hold: 0.1, rest: 3, avg: 4, speed: 20, turn: 0.15, vary: 0.06, soft: 0.15 };

export const darkOf = S => !!S && (/^(dusk|night|nightfall)$/.test(S.light || '') || (S.light === 'cycle' && S.dark >= 0.25) || worldDark(S));


export function goButton(node) {
  const i = node && node.querySelector('i');
  if (!i || i.classList.contains('sl-go')) return i;
  i.className = 'sl-go';
  i.setAttribute('aria-label', 'Go');
  i.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4l10 6-10 6z" fill="currentColor"/></svg><span>GO</span>';
  return i;
}

const PRAC_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/></g><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>';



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

const RETRY = 4;
const smooth = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const TAPS = 400;
const SLIDE = 10;
const COUNT_IN = { ran: false };



laidTimes(); laidRibbons();
const worldKind = n => (n >= 1 ? (planOf({ mode: 'course', course: n }) || {}).world : null) || null;
const farOff = s => { if (typeof navigator === 'undefined' || navigator.onLine !== false || !s.open) return false; const kind = worldKind(s.id); return !!kind && !worldKept(kind); };
const opensWith = r => `${lockWhy(r).replace(/ to open$/, '')} opens ${runWord(r)}.`;

export default class Slalom {
  constructor(ctx) {
    this.ctx = ctx;
    this.shell = ctx.shell;
    this.stage = ctx.stage;
    this.S = null;
    this.dead = false;
    setFalling(store.get('opt:slalom:snowfall', true) !== false);
    const mode = store.get('opt:slalom:mode', 'course');
    this.mode = mode === 'open' || (mode === 'daily' && DAILY.on) ? mode : 'course';
    const kept = store.get('opt:slalom:course', 1) | 0; this.course = inGame(kept) ? kept : climb() ?? 1;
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
      onGo: () => { this.isHere(); this.leadOn(); store.set('flow:coached', true); this.banner.hide(); if (this.hud) this.hud.clear(true); this.letGo(); this.wrap.classList.add('sl-going'); this.feelSync();
        if (this.early) { this.drag = this.finger(this.early); this.early = null; } },
    });
    this.getting = new Getting(this.wrap, { name: S => this.nameHere(S), draw: () => this.draw(0), courses: () => this.pickRun(),
      count: () => { this.mist = false; if (!this.startScr) { this.settleAt = performance.now() / 1000; this.countIn(); } else if (this.startScr.outAt != null) this.go(); } });
    lookStored(PICTURED()).then(() => { this.dayKnown(); setTimeout(() => tidyPictures(PICTURED()), 8000); });
    this.banner = tapToGo(this.wrap, () => this.go());
    goButton(this.banner.node);
    this.hud = makeHud(this.wrap);

    const b = el('button', { class: 'sl-pause', type: 'button', 'aria-label': 'Pause', html: '<svg class="sl-pause-bars" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="6.5" y="5" width="3.6" height="14" rx="1.2" fill="currentColor"/><rect x="13.9" y="5" width="3.6" height="14" rx="1.2" fill="currentColor"/></svg><svg class="sl-pause-lines" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 7.5h14M5 12h14M5 16.5h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>' });
    this.slides(b);
    b.addEventListener('click', () => {
      if (this.shell.menu && !this.mapEl) this.shell.menu();
    });
    this.wrap.append(b);
    this.clock = el('div', { class: 'sl-clock', 'aria-hidden': 'true' });
    this.wrap.append(this.clock);
    this.take = el('div', { class: 'sl-take', 'aria-hidden': 'true', hidden: true });
    this.wrap.append(this.take);
    this.retryBtn = el('button', { class: 'sl-retry', type: 'button', 'aria-label': 'Retry', html: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5.5 12a6.5 6.5 0 1 0 2-4.7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M4.6 4.2v4.4H9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Retry</span>' });
    this.slides(this.retryBtn);
    this.retryBtn.addEventListener('click', () => { if (!this.retryBtn.classList.contains('on')) return; const d = this.drag; this.retryHide(); this.newRun(); if (d) this.early = { pointerId: d.id, clientX: d.at, clientY: d.y }; });
    this.wrap.append(this.retryBtn);
    this.resumeBtn = el('button', { class: 'slf-resume', type: 'button', html: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7.5 5.2v13.6a.9.9 0 0 0 1.4.75l10-6.8a.9.9 0 0 0 0-1.5l-10-6.8a.9.9 0 0 0-1.4.75z" fill="currentColor"/></svg><span>Resume</span>' });
    for (const t of ['pointerdown', 'pointermove', 'pointerup', 'touchstart']) this.resumeBtn.addEventListener(t, e => e.stopPropagation(), { passive: true });
    this.resumeBtn.addEventListener('click', () => { if (this.resumeBtn.classList.contains('on')) this.countIn(); });
    this.wrap.append(this.resumeBtn);
    whenShut(() => setTimeout(() => this.backIn(), 0), () => this.resumeSync());
    if (typeof document !== 'undefined') document.documentElement.classList.add('sl-full', 'sl-bare');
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
        if (this.startOn() && this.awayAt && Date.now() - this.awayAt >= HOUR && this.S && !document.querySelector('.scrim:not(.going)')) this.freshStart();
        this.awayAt = null;
        if (this.cutShort()) this.countIn();
      };
      document.addEventListener('visibilitychange', this.onAway);
    }
    this.ro = new ResizeObserver(() => { this.fit(); this.draw(0); });
    this.ro.observe(this.stage);
  }

  start() {
    const joins = store.get('seasons', null), had = wholeOf(localStorage);
    upgradeSaves();
    settleCards(localStorage, this.finishedCourses());
    keepWhole(localStorage, this.coursesLeft());
    const news = [joins && !store.get('seasons', null) ? 'Your seasons are joined together now, with your best medal on every course.' : '', wholeOf(localStorage) && !had ? `${joins ? '' : 'You finished every course. '}Your mountain is in Statistics.` : ''].filter(Boolean).join(' ');
    if (news) store.set('news', news);
    const was = this.startOn() && !this.titled ? whereWas() : null;
    if (was) { this.backAt(was); return; }
    const saved = store.get('save:slalom');
    if (valid(saved) && !saved.ended && (saved.mode !== 'daily' || (DAILY.on && saved.day === dayOf()))) {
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
    if (was.mode === 'daily' && !DAILY.on) was = { ...was, mode: 'course', ended: false };
    if (was.mode === 'course' && !inGame(was.course)) was.course = this.course;
    this.mode = was.mode; this.course = was.course; this.remix = was.remix; this.hillAsked = was.hill;
    if (was.ended) {
      const n = was.mode === 'course' && (statsOf('course', was.course).medal || 0) >= 1 ? nextCourse(was.course) : null;
      if (n != null) { this.course = n; this.remix = false; } else this.goOn();
    }
    this.backOn = this.mode === was.mode && this.course === was.course && !!this.remix === !!was.remix;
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
    if (typeof document !== 'undefined') document.documentElement.classList.remove('sl-full', 'sl-bare', 'sl-fin-day', 'sl-fin-dark');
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
    if (!this.retryBtn || !timed(S) || S.practice || S.mode === 'open') return;
    if (tapNear(S)) { this.retryDue = S; return; }
    this.retryBtn.classList.add('on');
    clearTimeout(this.retryT);
    this.retryT = setTimeout(() => this.retryHide(), RETRY * 1000);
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
    const place = this.hillAsked ? 'hill' : this.remix && remixOpen(this.course) ? this.course + 'r' : this.course;
    if (this.mode === 'course' && !this.wantStart && this.cnameLast !== place) {
      this.cname = { at: null, word: this.hillAsked ? HILL_NAME : cnameWord(this.course), sig: sigOf(this.course) };
      (this.cnamed || (this.cnamed = new Set())).add(place);
      this.cnameLoop();
    }
    const own = this.mode !== 'course' ? (this.mode === 'daily' ? 'daily' : freeOn() ? 'free' : 'open') : null;
    if (own && !this.wantStart && this.cnameLast !== own && !this.practiceAt) { this.cname = { at: null, ...this.ownName(own) }; this.cnameLoop(); }
    this.cnameLast = this.mode === 'course' ? place : own;
    this.mist = !!this.scoreEl && !this.calm;
    this.closeScore(true);
    if (this.finClock) { this.finClock.drop(); this.finClock = null; }
    if (this.zoomed) { this.canvas.style.scale = this.canvas.style.transformOrigin = ''; this.zoomed = false; }
    this.retryHide();
    sharpSettle();
    this.S = this.mode === 'course' ? newCourse(this.course, this.remix && remixOpen(this.course)) : this.mode === 'daily' ? newDaily(dayOf()) : newRun('open', 0, randomSeed(), freeOn() ? { free: true, cap: freePace() } : { from: this.openFrom() });
    if (!this.wantStart) this.isHere();
    if (this.mode === 'course') worldMeets(this.S, statsOf('course', this.course, this.S.remix), statsOf('course', this.course));
    this.came = this.wantStart || (old ? runKey(old) !== runKey(this.S) || (!old.started && !!this.came) : !this.backOn);
    if (this.mode === 'course' && !this.practiceAt) surpriseMeets(this.S, statsOf('course', this.course, this.S.remix), this.came);
    if (this.practiceAt && timed(this.S)) this.S = practiceRun(this.S, this.practiceAt);
    countAhead(this.S);
    attachCollect(this.S);
    countJumps(this.S);
    this.takeKey = null;
    if (this.S.mode === 'open' && freeOn()) this.S.free = true;
    this.S.assist = speedOn(this.S.mode, this.S.course, this.S.remix);
    if (this.mode === 'course' && this.course === 1 && !this.S.remix && !this.S.practice && (this.hillAsked || hillDue(this.finishes(), statsOf('course', 1).played))) fromTheTop(this.S);
    if (this.S.mode === 'open' || (this.S.herds && this.S.herds.length)) wildLoad();
    const firstHere = !COUNT_IN.ran;
    COUNT_IN.ran = true;
    const coachFirst = !store.get('flow:coached', false);
    this.quickNext = !this.S.practice
      ? !firstHere && !coachFirst && !this.S.free
      : !!(old && timed(this.S) && runKey(old) === runKey(this.S));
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
    this.cued = new Set(); this.cueAt = -1; this.teach = null; this.near = null; this.reach = null; this.mark = null; if (this.hud) this.hud.unpin();
    if (this.hud) this.hud.clear();
    this.way = [];
    this.trail = S.started || S.practice ? [] : tracksIn(S, S.gates[0] && S.gates[0].x > S.x ? -1 : 1);
    this.lineTo = 0; this.ahead = null; this.picked = null;
    this.hintSay = null;
    this.prev = { x: S.x, y: S.y };
    this.ghost = null;
    this.wordsWait = S.mode === 'course' && this.finishes() < 2;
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
    this.shell.title(this.nameHere(S));
    this.draw(0);
    this.stopCount();
    this.flag = flagOf(S, openBest()); this.planted = null;
    this.hillHints(S);
    if (this.quickNext) { this.quickNext = false; this.settleAt = performance.now() / 1000; this.countIn(); } else { if (S.free && !this.wantStart) this.settleAt = performance.now() / 1000; this.showBanner(); }
    if (S.free && !this.wantStart) this.rideLoop();
    const pick = this.linePick(S);
    if (!onHill(S) && (this.lineShows(S) || pick !== 'off')) this.showHint(true);
    if (this.wantStart) { this.wantStart = false; this.showStart(); }
  }

  nameHere(S) { return onHill(S) ? HILL_NAME : nameOf(S.mode, S.course, S.remix); }
  lineShows(S) { return S.mode === 'course' && S.course <= 2 && !S.remix && !(statsOf(S.mode, S.course).played > 0); }

  hillHints(S) {
    if (this.guide && this.guide.S !== S) { this.guide.drop(); this.guide = null; }
    const on = onHill(S); document.documentElement.classList.toggle('sl-onhill', on);
    if (!this.guide && S && S.world && S.world.kind === 'open') this.guide = new HillHints(this, S);
  }
  hillMoved(S, d) {
    for (const L of [this.trail, this.way, this.falls]) for (const p of L) p.y += d;
    this.prev.y += d; if (this.eyeAt) this.eyeAt.y += d;
    sceneMoved(S, d);
  }
  hillDone(S) {
    hillSkied(); this.hillAsked = false; this.falls = []; this.missAt = null; this.gap = null; this.gapLast = -1; this.gapWas = null;
    document.documentElement.classList.remove('sl-onhill'); this.retryHide(); this.pickGhost(); hillBell(); this.shell.title(this.nameHere(S));
    if (this.lineShows(S)) this.showHint(true);
    this.refresh();
  }

  startOn() { return typeof document !== 'undefined'; }
  showStart() {
    const S = this.S;
    if (!S || this.dead || this.startScr) return;
    if (!this.loop.held) this.loop.hold();
    this.stopCount();
    this.startScr = new StartScreen(this, { name: this.nameHere(S), night: darkOf(S), courses: this.courseList(), behind: worldBehind(S),
      mark: runMark(S.mode === 'course' ? signOf(S.course) : S.mode === 'daily' ? likeOf(S.day) : S.mode, 15),
      wren: null,
      rest: () => { warmHead(); this.tellNews(); },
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

  showBanner() { this.bannerNow(); this.feelSync(); }
  bannerNow() {
    const S = this.S;
    if (!S || S.ended || !this.loop.held || this.mapEl) { this.banner.hide(); if (!(S && S.ended) || this.mapEl) this.hud.clear(); return; }
    if (!S.started && !S.practice) { this.banner.hide(); this.hudStart(S); return; }
    this.hud.clear();
    if (S.started && this.hintSay) this.banner.show('Hint', this.hintSay);
    else if (S.started) { this.banner.hide(); this.hud.clear(true); this.clockShow(S); return; }
    else this.banner.show('Practice', tell('practiceCard'));
    this.banner.node.classList.toggle('sl-hintcard', !!(S.started && this.hintSay));
  }
  hudStart(S) {
    this.hud.start(!store.get('flow:coached', false) && !S.practice);
    this.draw(0);
  }
  cueCheck(S) {
    if (S.mode !== 'course') return;
    if (S.world && S.world.led === 'light') return;
    if (S.time - (this.cueAt ?? -1) < 0.25 && S.time >= (this.cueAt ?? -1)) return;
    this.cueAt = S.time;
    if (S.mode === 'course' && (statsOf(S.mode, S.course, S.remix).won || 0) >= CUE_RUNS) return;
    const seeTo = this.viewBottom != null && this.unit ? this.viewBottom - (this.h * 0.18) / this.unit : Infinity;
    const taught = store.get('flow:taught', []), again = store.get('flow:again', []);
    const learnt = k => taught.includes(k) && !again.includes(k);
    const said = k => this.cued.has(k) || learnt(k);
    const out = {};
    let c = cueOf(aheadWords(S, out));
    if (c) this.near = { kind: c.split(':')[0], at: S.time };
    if ((!c || said(c.split(':')[0])) && S.speed > 1) {
      const y = Math.max(S.y, Math.min(S.y + S.speed * LEAD, seeTo));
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
    if (!learnt(kind)) {
      if (!taught.includes(kind)) store.set('flow:taught', [...taught, kind]);
      this.teachShow(S, c, out.at);
    } else this.showCue(c, out.at, readSecs(c));
  }
  teachWay(S, n, end, c) {
    const pts = skied(S, clamp(n - S.next + 1, 1, 7)).filter((p, i, a) => i === 0 || a[i - 1].y < end);
    if (/^Flat/.test(c)) pts.forEach(p => { if (onFlat(S, p.y)) p.x += (Math.floor(p.t / 0.33) % 2 ? 1 : -1) * 1.3; });
    return pts;
  }
  teachShow(S, c, at) {
    if (this.ahead) return;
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
  }
  teachSlip(S) {
    if (S.mode !== 'course' || S.practice) return;
    const kind = this.teach ? this.teach.kind : this.near && S.time - this.near.at < 2.5 ? this.near.kind : null;
    if (!kind) return;
    if (this.teach) this.teach.slipped = true;
    const again = store.get('flow:again', []);
    if (!again.includes(kind)) store.set('flow:again', [...again, kind]);
  }
  teachDone(T) {
    this.teach = null;
    if (T.slipped) return;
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
    return { pts, alpha: fade, growing: pts.length < T.pts.length };
  }
  showCue(c, at, secs) {
    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    if (at) { this.mark = { x: at.x, y: at.y, from: now, until: now + secs }; this.hud.pin(c, 'sign', at, secs); }
    else this.hud.cue(c);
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
  setFree(free) {
    store.set('opt:slalom:free', !!free);
    if (this.mode !== 'open') return;
    if (this.S && this.S.started && !this.S.ended && !this.S.free && passed(this.S) >= 3) { this.draw(0); return; }
    this.newRun();
  }

  held() { this.wrap.classList.remove('sl-going'); this.letGo(); this.keys = 0; haptics.dragging(false); this.showBanner(); this.save(); this.draw(0); }

  feelSync() {
    const S = this.S;
    const ready = !this.dead && !!S && !S.ended && !this.mapEl && !this.scoreEl && !this.banner.shown;
    haptics.dragging(ready);
    this.resumeSync();
    if (this.vibe && this.vibe.layer) this.vibe.layer(this.startScr && this.startScr.outAt == null ? 71 : 50);
  }

  resumeSync() { if (!this.resumeBtn) return; const on = this.waiting(); this.resumeBtn.classList.toggle('on', on); if (on) this.retryHide(); }
  waiting() {
    const S = this.S;
    return !this.dead && !!S && S.started && !S.ended && this.loop.held && !this.counting && !this.startScr && !this.mapEl && !this.scoreEl && !this.banner.shown && !menuOpen()
      && !(typeof document !== 'undefined' && document.querySelector('.scrim:not(.going), .set:not(.going)'));
  }
  cutShort() {
    const S = this.S;
    return !this.dead && !!S && this.countCut === S && !S.started && this.loop.held && !this.counting && !this.startScr && !this.mapEl && !menuOpen() && !document.querySelector('.scrim:not(.going), .set:not(.going)');
  }
  backIn() {
    if ((this.waiting() || this.cutShort()) && !document.hidden) this.countIn();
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
    document.documentElement.classList.toggle('sl-setoff', !(S.time > 0));
    this.loop.go();
  }

  leadOn() {
    const S = this.S;
    if (this.lead && this.lead.S !== S) { this.lead.drop(); this.lead = null; }
    if (!this.lead && S && !(S.time > 0) && timed(S) && !S.practice && !this.keys && (onHill(S) || leadWanted(this.finishes()))) this.lead = new Lead(this, S);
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
    c.style.top = under && this.w ? (100 * countSpot(S.gates.slice(S.next, S.next + 4).map(q => { const x = (this.mirrored ? WIDE - q.x : q.x) * this.unit, half = ((q.w || 6) / 2 + 2) * this.unit; return { x0: x - half, x1: x + half, y: SKIER_AT * this.h + (q.y - S.y) * this.unit }; }), this.w, this.h)).toFixed(0) + '%' : '';
    this.banner.hide();
    this.feelSync();
    if (!S.started && !S.practice) this.hudStart(S);
    this.stopCount();
    if (this.getting.holds(S)) return;
    const clock = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
    const { each } = QUICK;
    let k = 3, start = 0;
    this.counting = true; this.resumeSync();
    this.count = null; this.ready = null;
    this.idleLoop();
    const next = () => {
      if (k === 3) {
        start = clock();
        this.count = { at: start / 1000, each };
        if (!under) { const kind = nextReady(this.didReady || (this.didReady = [])); this.didReady = [...this.didReady, kind].slice(-3); this.ready = { kind, side: Math.random() < 0.5 ? -1 : 1, p: 0 }; }
      }
      if (this.dead || this.S !== S || !!S.started !== under || !this.loop.held) { this.stopCount(); return; }
      const away = this.mapEl || (typeof document !== 'undefined' && (document.hidden || document.querySelector('.scrim:not(.going)')));
      if (away) { this.stopCount(); this.countCut = S; this.showBanner(); return; }
      if (k === 0) { this.go(); return; }
      c.style.setProperty('--each', each + 's');
      this.countShow(String(k), false);
      k--;
      this.countT = setTimeout(next, Math.max(0, start + (3 - k) * each * 1000 - clock()));
    };
    if (this.mist) { this.mist = false; this.countT = setTimeout(next, MIST_WAIT * 1000); }
    else if (under) this.countT = setTimeout(next, 180);
    else next();
  }
  countPhase() { return this.counting && this.count && typeof performance !== 'undefined' ? phaseOf(this.count, performance.now() / 1000) : null; }
  readyNow(S) {
    const R = this.ready, p = this.countPhase() ?? (!S.started && this.goAt != null && performance.now() / 1000 - this.goAt < 0.3 && R ? R.p : null);
    if (p == null || !R || this.startScr) return null;
    for (const [, name, o] of readySounds(R.kind, R.p, p)) sfx(name, o);
    if (R.p < SET.from + 0.25 && p >= SET.from + 0.25) sfx('poletick', { gain: 0.34, rate: 0.92 });
    if (R.p < 2.05 && p >= 2.05) breathOut(S);
    R.p = p;
    const g = S.gates[S.next], gx = g ? (g.kind === 'single' ? g.pole + g.pass * 1.5 : g.x) : S.x;
    return readyPose(R.kind, p, R.side, g ? clamp(Math.atan2(-(gx - S.x), Math.max(6, g.y - S.y)), -0.7, 0.7) : 0);
  }
  idleLoop() {
    this.countAt = typeof performance !== 'undefined' ? performance.now() / 1000 : 0;
    if (typeof requestAnimationFrame !== 'function') return;
    const S = this.S;
    const frame = () => {
      if (this.dead || this.S !== S || !this.counting || !this.loop.held) return;
      this.draw(0);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  ownName(own) {
    if (own === 'daily') { const day = dayOf(); return { word: weekdayName(day), sig: 'day', under: { run: likeOf(day), text: dateOf(day).toUpperCase() } }; }
    if (own === 'free') return { word: 'Free ride', sig: 'ride' };
    const best = openBest();
    return { word: 'Open hill', sig: 'hill', under: { chances: CHANCES, ...best != null ? { flag: true, text: distText(best) } : {} } };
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
    pastFlagSound(((this.flag.x ?? 50) - S.x) / 60);
    haptics.run(feelOf('slalom', 'gate'));
    this.say('Past your best!', 'good', { x: this.flag.x ?? S.x, y: this.flag.y });
  }
  hillStop(S, stop) {
    const far = distOf(S), was = openBest(), best = was == null || far > was, T = endTimes(S.down || 0, stop ? stop.T : 0.25, best);
    if (S.down > 0) S.rise = standBy(S);
    mountain(hillLight(S));
    const c = this.clock;
    if (c) {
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
      plantSound(right ? 0.15 : -0.15);
      haptics.run(feelOf('slalom', 'gate'));
    }
  }
  hillScore(S, rec, H) {
    const m = measureEnd(S), far = H.far, k = keepOpen(far), name = nameOf(S.mode, S.course), kind = hillLight(S);
    this.hud.finish();
    const goals = (rec.goals || []).map(g => ({ text: g.text, done: g.done, part: openGoalAt(S, g.id, rec.level ? rec.level - 1 : rec.stats.goalLevel || 0), now: g.done && this.goalsWere.includes(g.id) }));
    this.openScore({
      title: name,
      wren: { mood: k.best && k.was != null ? (m.longest >= 10 && !S.falls ? 'proud' : 'laugh') : S.falls ? 'snowy' : k.was == null ? 'wow' : 'calm', wear: wearNow(darkOf(S)) },
      hill: new HillLine({ far, was: k.was, best: k.best, kind, calm: this.calm, at: BEAT.rung }), kind, sun: hillSun(far, k.was, k.best),
      time: distText(far), under: k.was == null ? 'Your first run here' : k.best ? `${distText(far - k.was)} farther than your best` : `Your best: ${distText(k.was)}`,
      near: turnWords(far),
      stats: [...goals.length ? [] : [['Gates', fmtNum(openScore(S))], ['Clean in a row', fmtNum(S.bestStreak)]]],
      goals: goals,
      next: rec.level ? 'All three goals done. New ones next run.' : '',
      actions: [{ label: '↺ Again', primary: true, onTap: () => this.newRun() }],
    });
  }
  countEl() {
    if (!this.counter) {
      this.counter = el('div', { class: 'sl-count', 'aria-hidden': 'true' });
      this.counter.innerHTML = '<svg viewBox="0 0 100 100"><circle class="slc-track" cx="50" cy="50" r="46"/><circle class="slc-arc" cx="50" cy="50" r="46" pathLength="100"/></svg><b></b>';
      this.counter.classList.add('sl-fine'); this.counter.insertAdjacentHTML('afterbegin', '<i class="slc-glow"></i>'); this.counter.insertAdjacentHTML('beforeend', '<i class="slc-was" data-n=""></i><i class="slc-bead"></i>');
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
    if (this.dead || !S || S.ended) return;
    if (this.startScr && this.startScr.outAt == null && !this.startScr.dead) { this.startScr.touch(e); return; }
    this.early = null;
    if (this.loop.held) { this.go(); if (this.loop.held) { if (this.getting.waits) { this.early = { pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY }; this.catchThumb(e); } return; } }
    const asked = tapTouch(S); if (asked) haptics.run(feelOf('slalom', 'gate'));
    const d = this.finger(e); this.catchThumb(e); if (this.drag) { if (asked) d.tap = performance.now(); return; }
    this.drag = d; S.lifted = null;
    if (asked) this.drag.tx0 = S.tx;
  }
  slides(b) {
    let from = null, slid = false, second = -1e9;
    const at = (t, f) => b.addEventListener(t, f, { passive: true });
    at('touchstart', e => e.stopPropagation());
    at('pointerdown', e => { e.stopPropagation(); if (this.drag && this.drag.id !== e.pointerId && !this.loop.held && tapTouch(this.S)) { from = null; slid = true; haptics.run(feelOf('slalom', 'gate')); return; } slid = false; from = e.pointerType === 'mouse' && e.button !== 0 ? null : { pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY }; });
    at('pointermove', e => {
      const S = this.S;
      if (!slid && from && from.pointerId === e.pointerId && !this.drag && S && S.started && !S.ended && !this.loop.held && Math.hypot(e.clientX - from.clientX, e.clientY - from.clientY) > SLIDE) { this.drag = this.finger(from); S.lifted = null; slid = true; this.catchThumb(e); }
      if (!slid) e.stopPropagation();
    });
    for (const t of ['pointerup', 'pointercancel']) at(t, e => {
      const tap = t === 'pointerup' && !slid && e.isPrimary === false && from && from.pointerId === e.pointerId; from = null; if (!slid) e.stopPropagation(); if (!tap) return;
      const r = b.getBoundingClientRect(); if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) { b.click(); second = e.timeStamp; }
    });
    b.addEventListener('click', e => { if (e.detail && (slid || e.timeStamp - second < 600)) e.stopImmediatePropagation(); slid = false; });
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
      if (this.drag && d.tap && performance.now() - d.tap < TAPS) d.from = [d.at, d.y];
      if (this.drag && Math.hypot(d.at - d.from[0], d.y - d.from[1]) <= SLIDE) { this.went(d, e.timeStamp || performance.now()); return; }
      this.takes(d);
    }
    this.reins(d);
    if (this.lead && this.lead.moved(d, e.clientX) && !(this.S.air > 0) && !flicksSoon(this.S)) return;
    if (this.S) {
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
    if (this.S && this.S.air > 0 && !(this.S.flight && this.S.flight.pipe) && !keepsThumb(this.S)) { d.x0 = e.clientX; d.tx0 = this.S.tx; d.c0 = this.S.carry || 0; d.off = 0; return; }
    const m = this.S && this.S.mirror ? -1 : 1;
    { const was = this.S.tx; steer(this.S, d.tx0 + ((this.S.carry || 0) - d.c0) + m * (e.clientX - d.x0) / this.unit * STEER.ratio); d.sum += this.S.tx - was; if (d.pts.length) d.pts[d.pts.length - 1].s = d.sum; }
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
    if (this.lead) { if (this.keys) this.lead.drop(); this.lead.tick(dt); }
    this.prev = { x: S.x, y: S.y };
    const was = S.down > 0, aloft = S.air > 0 && !(S.flight && S.flight.pipe) && !keepsThumb(S);
    const events = step(S, dt);
    for (const e of events) if (e.moved) this.hillMoved(S, e.moved);
    if (Math.abs(S.y - this.prev.y) > FOOT) this.prev.y = S.y - S.speed * dt;
    measureStep(S, events);
    skiedAdd(S);
    if (S.world && S.world.sur && S.world.came && !S.world.met) { const k = keyOf(S.mode, S.course, S.remix), s = stats.get(k); if (surpriseSeen(S, s)) stats.put(k, s); }
    this.lineAhead(S);
    this.inkShow(S);
    this.takeShow(S);
    if (!S.ended) this.cueCheck(S);
    const flying = S.air > 0;
    if (this.lip && (this.lip.S !== S || S.time - this.lip.at > LIP)) this.lip = null; else if (this.lip && flying) this.flicked(this.lip);
    if (!(S.time - this.flowAt < 0.25 && S.time >= this.flowAt)) { this.flowAt = S.time; sound.awake(); }
    this.edgeBite(S, dt, flying);
    carveAt(S.speed, !flying && !(S.down > 0) && !S.ended && !(wet(S) && !skims(S)), this.turnSm, surfaceOf(S));
    placeSound(S, dt);
    if (aloft && this.drag) this.drag.tx0 += S.x - this.prev.x;
    if (wet(S) || bare(S)) { if (this.trail.length && !this.trail[this.trail.length - 1].gap) this.trail.push({ gap: true, x: S.x, y: S.y }); }
    else if (!was && S.down === 0 && S.speed > 4 && !flying) {
      const last = this.trail[this.trail.length - 1];
      if (!last || last.gap || S.y - last.y > 1.4 || (S.world && Math.abs(S.x - last.x) > 1.8)) this.trail.push(S.flow >= 5 ? { x: S.x, y: S.y, glow: 1 } : S.fl && S.fl.in ? { x: S.x, y: S.y, f: S.float || 0 } : { x: S.x, y: S.y });
    }
    while (this.trail.length && this.trail[0].y < S.y - 60) this.trail.shift();
    { const W = this.way, b = W[W.length - 1]; if (S.down > 0 || (b && (S.y < b.y || Math.hypot(S.x - b.x, S.y - b.y) > 8))) W.length = 0; else if (!b || S.y - b.y > 1.2) { W.push({ x: S.x, y: S.y }); if (W.length > 40) W.shift(); } }
    if (this.tape && !onHill(S)) while (this.tape.x.length * GHOST_STEP <= clockOf(S)) { this.tape.x.push(Math.round(S.x * 10) / 10); this.tape.y.push(Math.round(S.y * 10) / 10); }
    if (this.retryBtn && S.world) {
      if (tapNear(S)) { if (this.retryBtn.classList.contains('on')) { this.retryHide(); this.retryDue = S; } }
      else if (this.retryDue) { const due = this.retryDue === S && !S.ended; this.retryDue = null; if (due) this.retryShow(S); }
    }
    const felt = events.length ? feelsOf(events) : [];
    const met = companyOn(S) && S.started && !S.ended ? companyStep(S, dt).filter(e => FREE_RIDE.ticks.includes(e.tick)) : [];
    if (felt.length) haptics.run(felt[0]);
    else if (met.length) haptics.run(feelOf('slalom', 'animal'));
    for (const e of events) {
      if (e.wide && this.lead) this.lead.gate(false, true);
      if (e.begins) this.hillDone(S);
      if (e.up && this.drag) { this.drag.x0 = this.drag.at; this.drag.y0 = this.drag.yw = this.drag.y; if (S.world) S.ty = 0; this.drag.tx0 = S.x; this.drag.c0 = S.carry || 0; this.drag.off = 0; }
      if (((e.gate && !e.made) || e.up) && !this.ahead && !(S.world && worldAboard(S)) && this.linePick(S) === 'slip') this.showHint(true);
      if (this.ahead && (e.up || e.way)) this.ahead.again();
      if (e.way && this.hintPath && passed(S) < this.lineTo) this.hintPath = skied(S, this.lineTo - passed(S));
      if (((e.gate && !e.made) || e.fall) && S.started && !S.ended && !onHill(S)) { this.retryShow(S); this.teachSlip(S); }
      if (e.tell) this.say(e.tell, 'lost', { x: S.x, y: S.y + 24 });
      if (e.gate) {
        if (this.lead) this.lead.gate(!!e.made);
        if (!e.made) {
          this.missAt = e.caught ? null : S.time;
          if (timed(S)) this.hud.pin(e.caught ? 'Missed: no time lost' : `${e.gate.whose || 'Missed'} +${PENALTY} s`, 'lost', e.gate.stand ? { x: e.gate.stand[0], y: e.gate.stand[1] } : { x: e.gate.x, y: e.gate.y }, 2.4);
        }
        if (this.ghostMode !== 'off' && this.ghost && e.made && !onHill(S) && !surpriseRival(S)) {
          const t = ghostTimeAt(this.ghost, e.gate.y);
          const v = t != null ? Math.round((clockOf(S) - t) * 10) / 10 : null, i = (e.gate.n || S.gates.indexOf(e.gate) + 1) - 1;
          if (v != null && gapShows(i, S.gates.length, v, this.gapLast ?? -1, this.gapWas)) {
            this.gap = { v, at: S.time, vs: this.ghostVs, medal: !!this.ghostMedal }; this.gapLast = i; this.gapWas = v;
          }
        }
      }
      if (e.mark && this.ghostMode !== 'off' && this.ghost && !surpriseRival(S)) {
        const t = ghostTimeAt(this.ghost, e.mark);
        if (t != null) this.gap = { v: Math.round((clockOf(S) - t) * 10) / 10, at: S.time, vs: this.ghostVs, medal: !!this.ghostMedal };
      }
      if (e.off != null) while (this.trail.length && this.trail[this.trail.length - 1].y > e.off) this.trail.pop();
      if (e.jump || e.off != null) this.trail.push({ gap: true, x: S.x, y: S.y });
      if (e.land && !e.soft && !wet(S) && !leafy(S) && !green(S)) { const L = this.trail, q = L[L.length - 1], land = clamp((S.flew - 0.2) / 0.75, 0.12, 1); if (!q || q.gap) L.push({ x: S.x, y: S.y, land }); else if (L.length < 2 || L[L.length - 2].gap) q.land = land; }
      if (e.tricked && e.tricked.word) {
        this.hud.pin(e.tricked.word, 'good', { x: S.x + (S.x > 50 ? -17 : 17), y: S.y + Math.min(48, S.speed * 0.5) }, 1.8);
        takeSound('ribbon', Math.min(8, e.tricked.n || 1), 0, false, true);
        haptics.run(feelOf('slalom', 'gate'));
      }
      if (e.bank && S.goalBanks) {
        const T = S.ticks || (S.ticks = []);
        T.push({ x: S.x, y: S.y, side: e.bank.side, at: S.time });
        if (T.length > 40) T.splice(0, T.length - 10);
      }
      if (e.pin) this.hud.pin(e.pin.text, e.pin.tone, e.pin, e.pin.secs);
      if (e.collect) this.took(S, e);
      if (e.chance) this.takeNote(S, e.bow ? 'A bow of ribbons: a chance back' : 'A chance back');
      if (e.shield) { this.takeNote(S, e.caught ? 'Your ribbons caught the miss' : 'Your ribbons saved a chance'); takeSound('catch'); }
      if (e.fall && S.collect) collectFall(S);
      if (e.fall) { breathHard(S, 1); this.trail.push({ gap: true, fall: true, x: S.x, y: S.y }); this.falls.push({ x: Math.round(S.x * 10) / 10, y: Math.round(S.y * 10) / 10, at: S.time, f: S.fall ? { ...S.fall } : null }); }
      actionSound(e, S, this.sfxCtx || (this.sfxCtx = { side: x => (x < WIDE / 2 ? -1 : 1) }));
      if (e.sink && e.first && POND.help) {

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
    takeSound('ribbon', e.chain || 1, side, !!e.back, true);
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
  takeNote(S, words, tone = 'good') { if (this.wordsWait) return; if (S.started && !S.ended) this.hud.note(words, tone, 3.4); else this.say(words, tone); }
  takeShow(S = this.S) {
    const c = this.take;
    if (!c) return;
    const C = S.collect, own = worldTakes(S), on = (!!C || !!own) && S.started && !S.ended && !this.mapEl;
    const inAir = on && !own && C.ups ? C.ups.filter(f => (S.time || 0) - f.at < FLY_UP).length : 0;
    const open = on && !own && S.mode === 'open' && !S.free, n = Math.max(0, (own ? own.n : open ? C.held : on ? C.got : 0) - inAir);
    const armed = open && C.held >= COLLECT.shield;
    const key = on ? [n, armed, own ? own.key || 'own' : ''].join('|') : '';
    if (key === this.takeKey) return;
    if (on && this.takeN != null && n > this.takeN && !(own && own.row)) this.takePop();
    this.takeN = n;
    this.takeKey = key;
    c.hidden = !on;
    if (typeof document !== 'undefined') document.documentElement.classList.toggle('sl-takes', on);
    if (!on) return;
    const fill = open ? Math.min(1, C.held / COLLECT.open) : 1;
    c.classList.toggle('row', !!(own && own.row));
    c.innerHTML = `<span class="sl-take-ico${armed ? ' armed' : ''}"${own && own.say ? ` role="img" aria-label="${own.say}"` : ''}>${own ? own.icon : iconOf(fill)}</span>${own && own.row ? '' : `<b>${n}</b>`}`;
  }
  inkShow(S = this.S) {
    this.take?.classList.toggle('lit', measureOn(S) && S.started && !S.ended && !this.mapEl && !this.wordsWait && worldInky(S));
  }
  far() { return farText(skiedAll()); }

  refresh() {
    const S = this.S;
    if (S.world && darkOf(S) !== !!this.wasDark) { this.wasDark = darkOf(S); warmFinish(S, nameOf(S.mode, S.course, S.remix)); }
    if (typeof document !== 'undefined') { document.documentElement.classList.toggle('sl-night', darkOf(S)); document.documentElement.dataset.light = S.light || ''; document.documentElement.classList.remove('sl-sea', 'sl-ink', 'sl-rock'); }
    this.shownTenth = Math.round(S.time * 10);
    this.clockShow(S);
  }

  clockShow(S = this.S) {
    const c = this.clock;
    if (!c) return;
    const on = !!S && S.started && !S.ended && !this.mapEl;
    c.hidden = !on;
    if (!on) return;
    const txt = clockText(S, this.missAt);
    const run = (S.mode === 'course' ? signOf(S.course) : S.mode === 'daily' ? likeOf(dayOf()) : null);
    const key = txt + '|' + run;
    if (c._key !== key) {
      c._key = key;
      c.textContent = txt;
      if (run != null) { const m = el('span', { class: 'sl-runmark' + ' sl-truemark' }); m.innerHTML = runMarkSvg(run, 18); c.prepend(m); }
    }
    c.classList.toggle('sl-miss', missShows(S, this.missAt));
  }
  say(text, tone = 'good', at = null) {
    const S = this.S;
    if (at && S && S.started && !S.ended) this.hud.pin(text, tone, { x: at.x, y: at.y }, 2.6);
    else if (S && S.started && !S.ended) this.hud.note(text, tone);
    else this.shell.toast(text);
  }
  practiceLine(S, falls = [], say = null) {
    const first = spotsOf(S, falls)[0], tape = this.tape;
    const words = say || pickWords(S, falls) || (first ? 'Practice ' + first.label.charAt(0).toLowerCase() + first.label.slice(1) : 'Practice a part');
    const b = el('button', { type: 'button', class: 'btn sl-prac-btn', html: PRAC_ICON }, words);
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
    if (this.mapEl) return { level: 'duck' };
    if (this.startScr) return { level: 'hush' };
    if (S.ended) return { level: 'card' };
    if (!this.loop.held) return muffled(S) ? { level: 'deep', moving: true, top: 1500 } : { level: 'full', moving: true };
    if (this.counting) return { level: 'full' };
    return { level: S.started ? 'duck' : 'quiet' };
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
    const hill = hillEnd(S);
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
    const nextRun = S.mode === 'course' && runOf(S.course) < RUNS.length ? runOf(S.course) + 1 : 0;
    const shut = nextRun > 0 && !runOpen(nextRun);
    const before = timed(S) ? statsOf(S.mode, S.course, S.remix).bestTime : null;
    const newHere = timed(S) && !S.remix && !S.practice && !(statsOf(S.mode, S.course).won > 0);
    const remixWas = S.mode === 'course' && !S.remix && !S.practice ? remixOpen(S.course) : true;
    const doneWas = this.finishedCourses();
    const rec = this.record(S);
    if (S.mode === 'course') { const to = worldKind(nextCourse(S.course)); if (to && !worldKept(to)) worldStore(to); }
    const ending = this.ending = S.mode === 'course' && finOn(S) ? endingOf({ course: S.course, first: newHere || !this.coursesLeft(), left: this.coursesLeft(), had: !!wholeOf(localStorage) }) : null;
    if (ending === 'all') keepWhole(localStorage, 0, new Date());
    const remixNew = !remixWas && remixOpen(S.course) ? `Its remix is open: ${remixWords(S.course).replace(/^./, c => c.toLowerCase())}` : '';
    const opened = shut && runOpen(nextRun) ? (nextRun === 2 ? 'Black run, Spring and Far Snow' : runWord(nextRun).replace(/^the /, '')) : null;
    const gap = shut && !opened && S.mode === 'course' && !nextCourse(S.course) ? coursesOf(runOf(S.course)).find(n => n !== S.course && !((statsOf('course', n).medal || 0) >= 1)) : null;
    const stillShut = shut && !opened && (gap != null || coursesOf(runOf(S.course)).at(-1) === S.course || coursesOf(runOf(S.course)).every(n => statsOf('course', n).won > 0)) ? `${lockWhy(nextRun).replace(/ to open$/, '')} opens ${runWord(nextRun)}.` : '';
    this.refresh();
    this.draw(0);
    if (sharpSettle()) this.fit();
    if (S.mode === 'course' && !S.practice) {
      const view = { w: this.w, h: this.h, dpr: this.dpr, unit: this.unit }, scr = this.h / this.unit;
      const plan = n => {
        const make = () => { const T = newCourse(n); T.assist = speedOn('course', n); return T; };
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
      if (!timed(S)) { this.hillScore(S, rec, stop.hill); return; }
      const clean = !S.missed && !S.falls, have = rec.stats.medal || 0, tNow = total(S);
      const after = S.mode === 'course' ? nextCourse(S.course) : null, more = after != null;
      const toOpen = !more && S.mode === 'course' && lastOfLine(S.course);
      const showLine = lineShows(S, have), wasBeaten = showLine && lineBeaten(S), beatNow = showLine && !wasBeaten && beatsLine(S, tNow);
      if (beatNow) markBeaten(S);
      const goal = nextGoal(S, rec.stats, true), nextLine = showLine && !(wasBeaten || beatNow) && /won everything/.test(goal) ? '' : goal;
      if (measureOn(S)) measureEnd(S);
      if (S.mode === 'course' && !S.remix) this.wayDue(rec.medal > 0, opened, nextRun);

      const again = { label: '↺ Again', onTap: () => this.newRun() }, on = n => () => this.setRun('course', n), from = onFrom(S.mode);
      const fwd = ending === 'all' ? { label: 'Your mountain ›', onTap: () => this.frameIt() }
        : more ? { label: `Next: ${courseName(after)} ›`, onTap: () => this.onUp(on(after), after) }
        : gap != null ? { label: `${courseName(gap)} ›`, onTap: on(gap) }
        : toOpen ? { label: 'Open hill ›', onTap: () => this.setRun('open') }
        : from != null ? { label: `Next: ${courseName(from)} ›`, onTap: on(from) } : null;
      const mNow = medal(S, tNow);
      ((beatNow || mNow > 0) && fwd ? fwd : again).primary = true;
      const actions = [again, ...(fwd ? [fwd] : []),
        ...(remixNew ? [{ label: 'Ski its remix ›', quiet: true, news: 'Now open: mirrored, tighter gates, faster', onTap: () => this.setRun('course', S.course, true) }]
          : S.mode === 'course' && !S.practice && remixOpen(S.course) ? [{ label: S.remix ? 'Ski the course ›' : 'Ski the remix ›', quiet: true, onTap: () => this.setRun('course', S.course, !S.remix) }] : []),
        ...(S.mode === 'course' && !ending && offerToday(this.finishes()) ? [{ label: 'Today’s course', quiet: true, stays: true, onTap: () => this.setRun('daily') }] : [])];

      const areOpen = opened && openWords(opened);
      const head = beatNow ? `You beat the ${LINE.name.toLowerCase()}` : rec.medal > 0 ? '' : areOpen || (remixNew ? 'Its remix is open' : rec.challenge ? 'Challenge done' : rec.best && before != null ? 'New best' : before == null ? 'First run done' : clean ? 'Every gate, no falls' : '');
      const d = before == null ? null : Math.round((tNow - before) * 100) / 100;
      const miss = S.missed || 0, caught = Math.min(miss, S.caught || 0), paid = miss - caught;
      const tSub = [worldTold(S), [miss ? `${miss} missed gate${miss > 1 ? 's' : ''}` + (paid ? `, +${paid * PENALTY} s` : '') + (caught ? (paid ? `; ${caught} caught by your ribbons` : ', caught by your ribbons') : '') : '', S.bonus ? `landing bonus −${S.bonus} s` : ''].filter(Boolean).join(' · ')
        || (d == null ? '' : d < 0 ? `${(-d).toFixed(2)} s under your best` : d > 0 ? `${d.toFixed(2)} s off your best` : 'your best, exactly')].filter(Boolean).join(' · ');
      const grown = S.mode === 'course' && !S.remix ? growth(this.finishes(), badgesOf(S).filter(b => b.got).map(b => b.id)) : null, full = !(grown && !grown.stats);
      const ribbons = collectSum(S);
      this.hud.finish();
      this.openScore({
        title: nameOf(S.mode, S.course, S.remix),
        wren: { beat: beatNow, mood: moodOf({ medal: beatNow ? 5 : mNow, falls: S.falls || 0, missed: miss, first: before == null, best: !!rec.best, clean }), wear: wearNow(),
          card: S.mode !== 'course' || S.remix ? null : earned(localStorage, doneWas, this.finishedCourses()) },
        head, grow: grown,
        clear: { m: mNow, fresh: rec.medal > 0 && mNow >= have, have, rungs: Array.from({ length: Math.min(4, topMedal()) }, (_, i) => ({ m: i + 1, time: fmtRun(medalTime(S, i + 1)), too: tooWord(S, i + 1) })) },
        time: fmtRun(tNow), under: tSub,
        stats: [
          ...(full && ribbons && ribbons.all ? [['Ribbons', `${ribbons.got} of ${ribbons.all}`]] : []),
          ...(full && rec.tally ? [[rec.tally.label, rec.tally.text, rec.tally.best]] : []),
          ...(full && measureOn(S) ? measureRows(S).map(r => [r.label, r.text]) : []),
        ],
        ask: ending ? null : this.slowerAsk(S, rec, stillShut),
        next: rec.quick ? [`Won at a slower speed. ${mNow === 3 && clean && tNow <= medalTime(S, 4) ? 'Diamond needs full speed, which is back from here.' : 'Full speed again from here.'}`, stillShut].filter(Boolean).join(' ')
          : [stillShut, ending || (grown && !grown.next) ? '' : nextLine].filter(Boolean).join(' '),
        ending, date: ending === 'all' ? 'Every course finished' : ending ? endWords(ending).join(' ').replace('of The', 'of the') : '',
        actions,
      });
    };
    const wait = S.world && worldWait(S, this.calm) || (fin ? Math.max(900, ((stop ? stop.T : 0.5) + (this.calm ? 0.1 : slowBy() + 0.1)) * 1000)
      : hill ? stop.hill.mist * 1000 : Math.max(900, stopCard(stop) * 1000));
    if (fin && !stop) this.stopLoop({ S, at: performance.now() / 1000, T: 0.5, side: 1, v0: 0, vx0: 0, none: true, hit: S.speed || 30 });
    if (fin && this.stopRun) this.stopRun.mist = wait / 1000;
    if (S.world && this.stopRun) this.stopRun.until = wait / 1000 + 1.4;
    this.endTimer = setTimeout(card, wait);
    this.cardNow = hill || S.world ? () => { clearTimeout(this.endTimer); card(); } : null;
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
    if (!c) return;
    const was = c.hidden; c.hidden = false;
    const r = document.createRange(), txt = [...c.childNodes].find(n => n.nodeType === 3), st = getComputedStyle(c);
    if (txt) {
      r.selectNodeContents(txt); const b = r.getBoundingClientRect(), size = parseFloat(st.fontSize);
      this.finClock = new Clock(this.wrap, fmtRun(total(S)), { x: b.left, y: b.top + (b.height - size) / 2, size }, document.documentElement.classList.contains('sl-night') || dusky(S));
    }
    c.hidden = was;
  }
  stopLoop(stop) {
    if (typeof requestAnimationFrame !== 'function') return;
    if (stop.none) this.stopRun = stop;
    const frame = () => {
      if (this.dead || this.stopRun !== stop || this.S !== stop.S) return;
      const now = performance.now() / 1000;
      if (stop.hill) { this.hillAfter(stop, now - stop.at, Math.min(0.1, now - (stop.last ?? stop.at))); stop.last = now; }
      this.draw(0);
      if (stop.mist != null) crowdAfter(stop.S, now - stop.at, stop.mist);
      if (now - stop.at < (stop.until ?? stop.T + 1.8 + (stop.mist != null ? 0.8 : 0))) requestAnimationFrame(frame);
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
    surpriseKeeps(S, s);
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
    if (this.ghost && this.ghostMode === 'best') return;
    if (won < topMedal()) { this.ghost = paceGhost(S, won + 1); this.ghostMedal = true; this.ghostVs = MEDALS[won + 1] === 'Diamond' ? 'Diamond' : MEDALS[won + 1].toLowerCase(); return; }
    if (lineShows(S, won) && !lineBeaten(S)) { const g = lineOf(S); if (g) { this.ghost = g; this.ghostMedal = true; this.ghostVs = 'the ' + LINE.name.toLowerCase(); } }
  }

  ghostAt(time) {
    if (this.ghostMode === 'off' || (this.S && surpriseRival(this.S))) return null;
    const p = ghostPlace(this.ghost, time);
    if (!p) return null;
    p.show = ghostShown(p, this.S ? this.S.y : p.y);
    const W = worldBeside(this.S, this.ghost, p);
    if (W) Object.assign(p, W);
    else if (this.S && this.S.world && worldFlown(this.S, p.y)) p.show = 0;
    p.show *= ghostIn(time);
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
      const own = S.world ? after(S, t, this.calm) : null; if (own) { if (S.collect) S.collect.goesOn = true; stop.own = own; stop.dx = own.x - x; stop.dy = own.y - y; }
      if (sr.hill && !this.calm) stop.near = closing(real - sr.hill.up * 0.6);
    }
    if (S.ended && !stop) y = this.eyeAt.y + Math.min(3, (S.speed || 0) * Math.max(0, now - this.eyeAt.at));
    const share = S.started && !S.ended && S.down === 0 ? speedShare(S) : 0;
    if (!S.started || this.startScr || (S.world && S.world.steady)) { this.lift = 0; this.liftAt = S.time || 0; } else this.lift = smooth((S.time - this.liftAt) / VIEW.ease);
    { const want = VIEW.streaks && !this.calm && S.started && !S.ended ? VIEW.streaks * clamp((share - 0.88) / 0.12, 0, 1) : 0; this.rush = (this.rush || 0) + (want - (this.rush || 0)) * Math.min(1, dtv / 0.3); if (this.rush < 0.004) this.rush = 0; }
    const B = S.bear, chased = !!B && ['wake', 'run', 'gather', 'lunge', 'miss'].includes(B.phase) && S.y - B.y < 90;
    this.back = (this.back || 0) + ((chased ? 1 : 0) - (this.back || 0)) * Math.min(1, dtv / 0.6);
    const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
    const lift = this.lift * VIEW.ahead - this.back * (WILD.view || 0) - (this.startLift || 0);
    let at = lift;
    if (glide > 0) at = lift - Math.max(0, (restAt(S) ?? CLOSE.at) + CLOSE.past * this.unit / this.h - (SKIER_AT - lift)) * glide;
    if (stop && stop.near > 0 && !glide) at = lift - Math.max(0, CLOSE.hill - (SKIER_AT - lift + (stop.dy * this.unit) / this.h)) * stop.near;
    if (this.settleAt != null && !this.calm && !this.mirrored && this.canvas.clientWidth > this.wrap.clientWidth - 8) {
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
      idle: (this.counting || !S.started && this.goAt != null && performance.now() / 1000 - this.goAt < 0.3) && this.countAt != null && typeof performance !== 'undefined' ? performance.now() / 1000 - this.countAt : this.startScr && this.startScr.idle != null ? this.startScr.idle : this.rideNow(S) ? this.ride.t || 0 : null,
      wait: this.startScr ? this.startScr.wait : this.readyNow(S) || this.rideNow(S),
      flags: this.flagsNow(S, x, y),
      ...this.lineNow(S),
      rush: this.rush,
      tries: TRIES.count && timed(S) ? (this.tries.get(runKey(S)) || []).slice(0, TRIES.count) : null,
      triesAlpha: TRIES.alpha,
      ghost: S.started && !S.ended && !onHill(S) ? this.ghostAt(clockOf(S)) : null,
      gap: this.gap && !this.gap.medal && !S.ended && S.time - this.gap.at < GAPS.hold ? { v: this.gap.v, vs: this.gap.vs, fade: clamp((GAPS.hold - (S.time - this.gap.at)) / 0.3, 0, 1) } : null,
      night: typeof document !== 'undefined' && (document.documentElement.classList.contains('sl-night') || worldInky(S)),
      pins: true,
      cname: this.cnameOf(S),
      fin: finOn(S) ? { joy: stop ? (this.joy || 0) * Math.exp(-stop.t / 1.6) : 0 } : null,
      teach: this.startScr ? null : this.teachNow(S),
      line: S.ended || this.startScr ? null : this.ahead ? this.ahead.points() : !this.teach && passed(S) < this.lineTo && !(S.world && S.world.led && !S.helped) ? (this.hintPath ? this.lineFrom(S) : line(S, Math.max(1, this.lineTo - passed(S)))) : null,
    });
    const top = cam ? cam.top : y - (this.h * (SKIER_AT - at)) / this.unit, z = cam ? cam.z : 1, ox = cam ? cam.ox : 0;
    this.viewBottom = cam && cam.bottom ? cam.bottom : top + this.h / (z * this.unit);
    this.shownZ = z;
    const spot = cam && cam.point ? cam.point : (px, py) => [z * (px * this.unit + ox), z * (py - top) * this.unit];
    this.drawMark(S, spot);
    if (this.hud) {
      const cr = this.canvas.getBoundingClientRect(), hr = this.hud.root.getBoundingClientRect(), mir = !!S.mirror, w = this.w, h = this.h;
      this.hud.place((px, py) => {
        const [sx, sy] = spot(px, py);
        return { x: cr.left - hr.left + (mir ? w - sx : sx), y: cr.top - hr.top + Math.min(sy, h - 70), w: hr.width, below: sy > h - 70 };
      });
    }
    if (!this.loop.held) { const dt = performance.now() - t0; afterFrame(dt); sharpFrame(t0); } else sharpPause();
  }

  lineNow(S) {
    if (S.t0 > 0 && clockOf(S) < 1.2) return { lineIn: clamp(clockOf(S) / 1.2, 0, 1) };
    if (S.time > 2 || !this.unit) return {};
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
    return path.length > 1 && Math.abs(path[0].x - S.x) > 3.5 ? path : [{ x: S.x, y: S.y, t: S.time }, ...path];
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
      C.y = this.h && this.unit ? S.y - (this.h * (SKIER_AT - CNAME_AIR.at)) / this.unit : this.clearBand(S, 40);
    }
    const k = S.world && this.shownZ ? this.shownZ : 1;
    if (!C.spot && this.unit && (!S.world || this.shownZ)) {
      const lane = [-4, 2, 8, 14].map(d => edgeAt(S, C.y + d)).filter(Boolean);
      C.spot = S.world && S.world.named ? S.world.named : lane.length ? nameSpot(C.word, this.w, this.unit * k, [Math.max(...lane.map(e => e[0])), Math.min(...lane.map(e => e[1]))]) : { x: 50 };
    }
    let y = C.y, alpha = 1, blow = null;
    const went = Math.max(0, S.y - C.y0);
    y = C.y0 - (C.y0 - C.y) / k - (S.world ? 3.4 : 0) + went * 0.5;
    alpha = 1 - clamp((went - 6) / 24, 0, 1);
    if (alpha <= 0.01 || S.ended) { this.cname = null; return off(); }
    if (root) root.classList.remove('sl-named');
    return { word: C.word, sig: C.sig, x: C.spot ? C.spot.x : 50, most: C.spot && C.spot.most, y, t: now - C.at, blow, alpha, place: 'air',
      night: C.night, run: S.mode === 'course' && !worldBehind(S) ? signOf(S.course) : null, remix: !!S.remix, under: C.under };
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
    g.lineWidth = 2.5;
    g.strokeStyle = `rgba(255,255,255,${(0.95 * k).toFixed(3)})`;
    g.shadowColor = 'rgba(11,21,36,.45)'; g.shadowBlur = 6;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    g.restore();
  }


  linePick(S) {
    const pick = hintLine();
    if (pick !== 'slip' || !S || S.mode !== 'course' || S.practice) return pick;
    const s = statsOf('course', S.course, S.remix);
    return (s.won || 0) >= 2 && !(s.medal > 0) ? 'always' : pick;
  }
  finishes() { const of = s => Math.max(s.won || 0, s.medal ? 1 : 0); return this.courseNums().reduce((n, c) => n + of(statsOf('course', c)) + of(statsOf('course', c, true)), 0); }

  lineAhead(S, now = false) {
    if (now || !this.picked || S.time - this.picked.at > 0.3 || S.time < this.picked.at) this.picked = { at: S.time, on: this.linePick(S) === 'always' && !onHill(S) && !S.ended };
    if (!this.picked.on) { if (this.ahead) { this.ahead = null; this.lineTo = 0; } return; }
    const reach = clamp((this.viewBottom || 0) - S.y + 10, AHEAD.reach, 320);
    if (!this.ahead || this.ahead.S !== S) { this.ahead = new Ahead(S, reach); this.teach = null; }
    this.ahead.tick(reach);
  }

  showHint(quiet = false) {
    const S = this.S;
    if (this.dead || !S || S.ended) return;
    const pausedHere = S.started && this.loop.held && this.banner.shown && !this.mapEl;
    if (!quiet && !pausedHere && (this.mapEl || this.banner.shown || (typeof document !== 'undefined' && document.querySelector('.scrim:not(.going)')))) return;
    this.lineAhead(S, true);
    const reach = Math.max(HINT.reach, S.started ? 0 : (S.world && S.world.lead) || 0);
    this.lineTo = passed(S) + reach;
    this.hintPath = this.ahead ? null : skied(S, reach, !quiet);
    if (quiet) { if (this.loop.held) this.draw(0); return; }
    if (S.started) S.helped = true;
    sound.play('select');
    let say = aheadWords(S);
    if (S.mirror) say = say.replace(/\b(left|right)\b/g, w => (w === 'left' ? 'right' : 'left'));
    if (S.started) {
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


  showMap(back = null) {
    if (!(this.scoreEl && this.S && this.S.ended)) this.closeScore();
    this.closeMap();
    const signs = mapSigns({ mode: this.mode, course: this.course, hill: onHill(this.S), remix: this.remix });
    for (const s of signs) if (s.id === 'daily') s.fresh = todayNew();
    for (const s of signs) if (farOff(s)) s.far = 'Connect once to get it';
    const map = trailMap(signs, {
      pin: true,
      look: { text: MAP.text },
      note: skiedAll() > 0 ? `${this.far()} skied` : null,
      runs: allRuns().map((name, r) => (r < RUNS.length ? name + ' run' : name)), order: RUN_LINE,
      onPick: s => this.mapPick(s),
      onClose: () => this.closeMap(),
      onBack: back ? () => { this.closeMap(); back(); } : null,
    });
    for (const t of ['pointerdown', 'pointermove', 'pointerup', 'touchstart']) map.addEventListener(t, e => e.stopPropagation(), { passive: true });
    this.mapAt = performance.now();
    this.mapKey = e => { if (e.key === 'Escape') this.closeMap(); };
    window.addEventListener('keydown', this.mapKey);
    this.wrap.append(map);
    this.mapEl = map;
    if (typeof document !== 'undefined') document.body.classList.add('sl-mapped');
    this.banner.hide();
    this.feelSync();
  }

  clearMedal(c) {
    const row = el('div', { class: 'sl-sc-ladder', role: 'img', 'aria-label': c.m ? `${MEDALS[c.m]} medal` : 'No medal' });
    for (const r of c.rungs) {
      const n = el('div', { class: 'sl-sc-rung medal' + (r.m === c.m ? ' won' : r.m < c.m ? ' under' : '') });
      const art = el('span', { class: 'sl-sc-rart medal' });
      art.innerHTML = r.m === 4 ? CARD.diamondSvg(r.m === c.m ? 40 : 28) : CARD.medalSvg(r.m, r.m === c.m ? 40 : 28);
      n.append(art, el('b', { text: MEDALS[r.m] }), el('small', { text: r.time }), ...(r.too ? [el('small', { text: r.too })] : []));
      if (r.m === c.m && c.fresh) { n.classList.add('fresh'); n.prepend(el('i', { class: 'sl-sc-new', text: 'New' })); }
      row.append(n);
    }
    return row;
  }

  openScore(o) {
    this.retryHide();
    this.closeScore();
    this.lastScore = o;
    const acts = o.actions.map(it => {
      const b = el('button', { type: 'button', class: 'sl-sc-act' + (it.primary ? ' primary' : '') + (it.quiet ? ' quiet' : '') + (it.stays ? ' sm-new' : '') + (it.news ? ' news' : ''), text: it.label });
      if (it.news) b.append(el('small', { text: it.news }));
      b.addEventListener('click', e => { e.stopPropagation(); it.onTap(); });
      return b;
    });
    const box = this.finScore(o, acts);
    box.addEventListener('pointerdown', e => { e.stopPropagation(); if (!e.target.closest('.sl-sc-act, .fv-art, .fv-hold')) e.preventDefault(); });
    box.addEventListener('touchstart', e => { if (e.target.closest('.sl-sc-act, .fv-art, .fv-hold')) e.stopPropagation(); }, { passive: true });
    this.wrap.append(box);
    this.scoreEl = box;
    this.wrap.style.setProperty('--pool', box.fin.pool || '');
    document.documentElement.classList.add(box.classList.contains('kind-day') ? 'sl-fin-day' : 'sl-fin-dark');
    requestAnimationFrame(() => box.classList.add('on'));
    this.finShow(box);
  }
  scoreLines(o) {
    const { badges = null, means = '' } = o.grow || {};
    return [...badgeParts(this.S, o.head, badges).map(line => {
      const p = el('p', { class: 'sl-sc-sub faint' });
      line.forEach((b, i) => {
        if (i) p.append(el('span', { class: 'sl-sc-dot', text: ' · ', 'aria-hidden': 'true' }));
        p.append(b.miss ? el('s', { class: 'sl-sc-miss', text: b.text, 'aria-label': `${b.text}: not this time` }) : el('span', { text: b.text }));
      });
      return p;
    }), ...(means ? [el('p', { class: 'slf-means', text: means })] : [])];
  }
  herFace(o, kind, sun = 1) {
    return wrenNode({ ...o.wren, wear: { ...o.wren.wear, poles: false }, crop: 'face', pose: 'lean', face: true, sky: { kind, sun, scene: headOn() ? sceneOf(mountain(kind), sun) : null } }, 'sl-sc-wren face');
  }
  finScore(o, acts) {
    const both = { title: o.title, time: o.time, sub: o.under, stats: o.stats, acts, calm: this.calm };
    if (o.hill) return finBox({ ...both, kind: o.kind, medal: 0, sun: o.sun, near: o.near, hill: o.hill, lines: [], goals: o.goals, next: o.next, wren: this.herFace(o, o.kind, o.sun) });
    const S = this.S, day = S.mode === 'daily' ? S.day : null, kept = day && statsOf('daily');
    const c = o.clear, m = c.m, medalAt = o.wren.beat ? 5 : m, next = m < 4 ? medalTime(S, m + 1) : null;
    const eve = o.ending ? new Evening({ courses: this.courseList(), whole: o.ending === 'all', calm: this.calm, words: endWords(o.ending) }) : null;
    const kind = eve ? eve.kind : finLight(S, o.title);
    const view = eve ? null : placeOf(S), at = view && c.rungs.map(r => medalTime(S, r.m));
    const line = view && threadOf({ m, at, time: total(S), names: MEDALS, texts: c.rungs.map(r => r.time), also: c.rungs.map(r => r.too), fresh: c.fresh, capped: m < 4 && total(S) <= at[m] });
    return finBox({
      ...both, view, line, sky: eve, kind, medal: medalAt, run: view ? this.tape : null, fin: S.finish, mirror: !!S.mirror,
      near: next != null ? nearWords(total(S), m, next, MEDALS[m + 1] === 'Diamond' ? 'Diamond' : MEDALS[m + 1].toLowerCase(), m + 1 >= CLEAN.gates && S.missed ? 'every gate' : m + 1 >= 4 && S.falls ? 'no falls' : '') : '',
      wren: view ? null : this.herFace(o, kind, SUN[medalAt]), ladder: view ? null : this.clearMedal(c),
      lines: [...this.scoreLines(o), ...c.have > m ? [el('p', { class: 'sl-sc-held', text: `Your best here: ${MEDALS[c.have]}` })] : []],
      ask: o.ask,
      next: day ? ((kept.days || 0) <= 3 ? 'A new course every day.' : '') : o.next,
      date: day ? `${weekdayName(day)}, ${dateOf(day)}` : o.date, week: day ? weekRow(kept.week || {}, day, BEAT.rung + 0.5) : null,
    });
  }
  finShow(box) {
    const F = box.fin, again = () => { if (box.isConnected) fitFin(box); else removeEventListener('resize', again); };
    fitFin(box); addEventListener('resize', again);
    if (box.classList.contains('eve')) {
      document.documentElement.classList.add('sl-eve');
      let at = null; box.addEventListener('pointerdown', e => { at = [e.clientX, e.clientY]; }); box.addEventListener('pointerup', e => { if (at && Math.hypot(e.clientX - at[0], e.clientY - at[1]) < 14 && box.classList.contains('eve')) F.sky.hurry(); at = null; });
      const key = e => { if (!box.isConnected || !box.classList.contains('eve')) { removeEventListener('keydown', key, true); return; } if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) F.sky.hurry(); } }; addEventListener('keydown', key, true);
      if (this.finClock) { this.finClock.away(); this.finClock = null; }
      if (!this.calm) mistSound();
      F.sky.start({ then: () => { document.documentElement.classList.remove('sl-eve'); box.classList.remove('eve'); box.classList.add('soon'); setTimeout(() => box.classList.remove('soon'), 1100); this.finFill(box); } });
      return;
    }
    F.sky.start();
    if (!this.calm) mistSound();
    this.finFill(box);
  }
  finFill(box) {
    const F = box.fin, S = this.S; F.t0 = performance.now();
    if (F.sky.v) this.finCoin(box);
    if (F.hill) F.hill.start();
    F.timers = F.landed != null ? [setTimeout(() => medalSound(medal(S, total(S))), (this.calm ? 0.3 : F.landed) * 1000)] : [];
    if (F.hill && F.hill.best) F.timers.push(setTimeout(() => medalSound(2), (this.calm ? 0.3 : F.hill.done) * 1000));
    const C = this.finClock; this.finClock = null;
    if (C && !this.calm) {
      F.time.classList.add('wait');
      if (F.ink) { C.n.style.setProperty('--land', F.ink); C.n.classList.add('own'); }
      F.timers.push(setTimeout(() => { if (box.isConnected) C.to(F.time, BEAT.fly * 1000, () => { F.time.classList.add('here'); F.time.classList.remove('wait'); }, !box.classList.contains('kind-day')); else C.drop(); }, BEAT.clock * 1000));
      F.clock = C;
    } else if (C) C.drop();
    const card = this.lastScore && this.lastScore.wren && this.lastScore.wren.card;
    if (card && F.sky) F.card = arriveCard(box, card, { course: S.course, nameOf: courseName, at: this.calm ? 0.8 : (F.landed || BEAT.rung) + (this.firstHeld(box) ? FIN.stay + 1.6 : 1.6) });
    if (card) F.timers.push(setTimeout(() => this.keepIt(box), this.calm ? 1500 : 6400));
  }
  firstHeld(box) { return !this.calm && box.clientHeight > 500 && !!box.querySelector('.fv-new'); }
  holdRoom(box, over, first) {
    const b = box.getBoundingClientRect(), top = first ? box.querySelector('.fv-top-part').getBoundingClientRect().bottom - b.top : 0, low = first ? box.querySelector('.fin-acts').offsetHeight : 0;
    over.style.paddingTop = first ? top + 'px' : ''; over.style.setProperty('--top', first ? top + 'px' : ''); over.style.bottom = first ? low + 'px' : ''; over.style.setProperty('--room', first ? Math.max(120, b.height - top - low - 74) + 'px' : '');
  }
  async finCoin(box) {
    const F = box.fin, S = this.S, v = F.sky.v, m = medal(S, total(S)), line = box.querySelector('.fv-line'), name = nameOf(S.mode, S.course, S.remix), calm = this.calm;
    const coin = await coinFor({ v, name, m, time: fmtRun(total(S)), medal: MEDALS[m] || '' }); if (!box.isConnected || this.scoreEl !== box) { coin.drop(); return; }
    F.coin = coin; strike(line, coin, m);
    const won = line.querySelector('.won'); if (!coin.ok || !won) return;
    const held = F.held = new Held({ coin, m, calm, label: `${MEDALS[m]} medal. Turn it with a finger` });
    const over = el('div', { class: 'fv-hold' + (m === 4 ? ' diamond' : ''), role: 'dialog', 'aria-label': `${MEDALS[m]} medal` }, held.n, el('p', { text: MEDALS[m] }));
    const art = won.querySelector('.fv-art'); art.setAttribute('role', 'button'); art.tabIndex = 0; art.setAttribute('aria-label', `Hold the ${MEDALS[m].toLowerCase()} medal`);
    let first = this.firstHeld(box), back = 0, still = 0;
    const rest = s => { clearTimeout(back); if (first) F.timers.push(back = setTimeout(() => { if (box.isConnected) down(); }, s * 1000)); };
    const key = e => { if (e.key === 'Escape' && over.isConnected && !first) { e.preventDefault(); e.stopPropagation(); down(); art.focus({ preventScroll: true }); } };
    const turned = () => { if (!over.isConnected) { removeEventListener('resize', turned); return; } if (box.clientHeight > 500) this.holdRoom(box, over, first); else if (first) down(); };
    const up = () => {
      over.classList.remove('away'); over.classList.toggle('first', first); this.holdRoom(box, over, first); box.append(over);
      held.n.getAnimations().forEach(q => q.cancel()); held.n.style.animation = 'none'; const r = art.getBoundingClientRect(), a = held.n.getBoundingClientRect(); held.n.style.animation = ''; over.style.setProperty('--fx', `${(r.left + r.width / 2 - a.left - a.width / 2).toFixed(1)}px`); over.style.setProperty('--fy', `${(r.top + r.height / 2 - a.top - a.height / 2).toFixed(1)}px`); over.style.setProperty('--fs', (art.firstElementChild.offsetWidth / held.n.firstElementChild.offsetWidth || 0.2).toFixed(3));
      still = performance.now() + 350; held.off = held.on = false; held.start(0); addEventListener('resize', turned); addEventListener('keydown', key, true); if (!first) { over.tabIndex = -1; over.focus({ preventScroll: true }); }
    };
    const down = () => {
      if (over.classList.contains('away') || !over.isConnected) return; clearTimeout(back); first = false; over.classList.add('away'); if (!calm) { const s = over.style; held.n.animate([{ transform: 'none' }, { transform: `translate(${s.getPropertyValue('--fx')}, ${s.getPropertyValue('--fy')}) scale(${s.getPropertyValue('--fs')})` }], { duration: 360, easing: 'cubic-bezier(.5, 0, .3, 1)', fill: 'forwards' }); } box.classList.remove('holding'); removeEventListener('keydown', key, true); removeEventListener('resize', turned);
      setTimeout(() => { held.stop(); over.remove(); line.classList.remove('coming'); }, calm ? 160 : 380);
    };
    let press = 0, on = null, lifted = false;
    const lift = e => { clearTimeout(press); press = 0; if (over.isConnected) return; lifted = true; up(); held.land = false; held.yaw = 0; held.grab(e); };
    art.addEventListener('pointerdown', e => { if (over.isConnected || e.button) return; lifted = false; on = e; clearTimeout(press); press = setTimeout(() => on && lift(on), 220); try { art.setPointerCapture(e.pointerId); } catch {  } });
    art.addEventListener('pointermove', e => { if (!on) return; if (lifted) held.turn(e); else if (Math.hypot(e.clientX - on.clientX, e.clientY - on.clientY) > 9) lift(e); });
    for (const n of ['pointerup', 'pointercancel']) art.addEventListener(n, () => { clearTimeout(press); on = null; if (lifted) { held.drop(false); still = performance.now() + 350; } });
    art.addEventListener('contextmenu', e => e.preventDefault());
    art.addEventListener('click', () => { if (lifted) lifted = false; else if (!over.isConnected) up(); }); art.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); up(); } }); over.addEventListener('click', e => { if (!e.target.closest('.fv-coin') && performance.now() > still) down(); });
    if (!first) return;
    line.classList.add('coming'); box.classList.add('holding'); over.addEventListener('pointerdown', () => clearTimeout(back)); for (const n of ['pointerup', 'pointercancel']) over.addEventListener(n, () => rest(FIN.stay + 1));
    F.timers.push(setTimeout(() => { if (box.isConnected) { up(); rest(FIN.stay); } }, Math.max(0, F.landed - 0.25) * 1000 - (performance.now() - F.t0)));
  }
  keepIt(box) {
    if (!box.isConnected || box.classList.contains('way') || !this.shell || !this.shell.iosTab || store.get('tip:slalom:home', false)) return;
    const vw = box.classList.contains('vw'), last = box.querySelector(vw ? '.fv-won .fin-near' : '.sl-sc-next'), rest = box.querySelector('.fin-rest'), low = box.querySelector('.fin-acts'); if (!rest || !low || (vw && (!last || last.textContent))) return;
    const n = keepNote();
    if (last) last.replaceWith(n); else rest.append(n);
    if (n.getBoundingClientRect().bottom > low.getBoundingClientRect().top + 4) { if (last) n.replaceWith(last); else n.remove(); } else this.homeTip();
  }
  wayDue(won, opened, run) {
    if (opened) this.due = { kind: 'run', opened, run };
    else if (won && !store.get('first:way', false) && this.courseList().filter(c => c.medal).length <= 1) this.due = { kind: 'first' };
  }
  onUp(then, after) {
    const D = this.due, box = this.scoreEl; this.due = null;
    if (!D || !box || box.classList.contains('way')) { if (!(box && box.classList.contains('way'))) then(); return; }
    store.set('first:way', true);
    const list = this.courseList(), s = Math.max(box.clientWidth / 920, 0.424), sat = parseFloat(getComputedStyle(box.fin.sky.c).scrollMarginTop) || 0, S = this.S;
    const runs = D.kind === 'run' ? list.map((c, i) => (runOf(c.n) === D.run || (D.run === 2 && runOf(c.n) >= RUNS.length && before(runOf(c.n)) === 1) ? i : -1)).filter(i => i >= 0) : [];
    wayUp(box, { courses: list, kind: box.fin.sky.kind, lit: 1, plant: D.kind === 'first' ? list.findIndex(c => c.medal) : list.findIndex(c => c.n === S.course), stretch: runs, ink: wayInk(D.run), sat, calm: this.calm,
      words: wayWords(D.kind, D.opened, courseName(after)), from: { s, top: Math.max(46, sat + 16) } }).then(() => { if (!this.dead && this.S === S) then(); });
  }

  closeScore(part = false) {
    const b = this.scoreEl;
    if (!b) return;
    this.scoreEl = null;
    const F = b.fin, mist = part && !this.calm;
    F.sky.stop(); if (F.held) F.held.stop(); if (F.coin) { const coin = F.coin; setTimeout(() => coin.drop(), 900); } if (F.hill) F.hill.stop(); for (const t of F.timers || []) clearTimeout(t); if (F.clock) F.clock.drop(); if (F.card) F.card();
    document.documentElement.classList.remove('sl-fin-day', 'sl-fin-dark', 'sl-eve');
    if (mist) mistSound(true);
    b.classList.add(mist ? 'parting' : 'gone'); b.setAttribute('aria-hidden', 'true');
    setTimeout(() => { b.remove(); for (const c of b.querySelectorAll('.fin-sky, .sl-burst, .fv-air, .fv-tracks, .fv-hill')) c.width = c.height = 1; }, mist ? 900 : 260);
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
    if (performance.now() - this.mapAt < 400) return;
    if (s.run === 'hill') { this.closeMap(); this.setRun('course', 1, false, true); return; }
    const mode = s.run === 'daily' ? 'daily' : s.run === 'open' ? 'open' : 'course', n = mode === 'course' ? s.id : this.course;
    if (!s.open) { this.shell.toast(opensWith(s.run)); return; }
    if (s.far && navigator.onLine === false) { this.shell.toast(`Connect once to get ${s.name}. Then it stays, even with no signal.`); return; }
    document.querySelectorAll('.toast').forEach(n => n.remove());
    if (s.remix && !remixOpen(n)) { this.shell.toast(opensBy(s.name)); return; }
    const rx = mode === 'course' && remixOpen(n) && (s.remix != null ? !!s.remix : this.mode === 'course' && this.course === n && this.remix);
    this.closeMap(); this.setRun(mode, n, !!rx);
  }

  closeMapCard() {
    if (!this.mapCard) return;
    this.mapCard.remove();
    this.mapCard = null;
  }

  setPace(k) {
    this.ghostMode = k;
    store.set('opt:slalom:ghost', k === 'off' ? false : k === 'best' ? 'best' : true);
    if (this.S && !this.S.started && k !== 'off') this.pickGhost();
    this.draw(0);
  }

  menu() {
    this.loop.hold();
    return this.tiers();
  }
  tiers() {
    const S = this.S, live = !!S && S.started && !S.ended, nx = this.mode === 'course' ? nextCourse(this.course) : onFrom(this.mode);
    const again = () => (timed(S) ? this.newRun() : this.askNew());
    const kind = this.mode === 'open'
      ? { label: 'Open hill', note: 'Free ride has no score.', seg: [[false, 'Scored'], [true, 'Free ride']].map(([free, name]) => ({ label: name, checked: () => freeOn() === free, onTap: () => this.setFree(free) })) }
      : this.remixRow(S);
    const slips = !!S && S.mode === 'course' && S.ended && !!(S.missed || S.falls || (S.world && S.world.sunk));
    const done = !!S && S.ended, title = !!this.startScr;
    const move = !done ? 'first' : nx != null && timed(S) && medal(S, total(S)) > 0 ? 'next' : 'again';
    const first = done ? { pic: 'flag', label: 'Your score' } : !live ? { pic: 'ski', label: 'Ski' } : { pic: 'play', label: 'Resume' };
    const firstTap = () => {
      if (live) { this.countIn(); }
      else if (title && this.startScr && this.startScr.outAt == null) this.startScr.leave();
      else if (S && !done && !title) this.countIn();
    };
    return [
      { top: true, primary: move === 'first', ...first, onTap: firstTap },
      { top: true, primary: move === 'again', pic: 'restart', label: S && S.ended ? 'Again' : 'Start over', off: !(S && (S.started || S.ended)), onTap: again },
      { top: true, pic: 'courses', label: 'Courses', hint: S ? this.nameHere(S) : nameOf(this.mode, this.course), onTap: () => this.pickRun() },
      { top: true, primary: move === 'next', pic: 'next', label: 'Next course', hint: nx != null ? courseName(nx) : '', off: nx == null, onTap: () => this.setRun('course', nx) },
      { way: true, ...kind },
      { more: true, label: 'Practice a part', note: this.mode !== 'course' ? `Only on the courses, not on ${this.mode === 'open' ? 'the Open hill' : 'Today’s course'}.` : slips ? 'Where you missed a gate or fell, or any other part.' : 'Opens at the finish, after a missed gate or a fall.', off: !slips, onTap: () => { const b = this.practiceLine(S, this.falls); if (b && b.click) b.click(); } },
      { more: true, label: 'Pace ghost', seg: PACE_MODES.map(([k, name]) => ({ label: name, checked: () => this.ghostMode === k, onTap: () => this.setPace(k) })) },
      { more: true, label: 'Statistics', onTap: () => this.showWinter() },
      { end: true, label: 'Settings', onTap: () => this.shell.settings() },
    ];
  }

  remixIs() { return worldKind(this.course) ? 'Mirrored, tighter gates, faster.' : 'Mirrored, in other light, and faster.'; }
  remixRow(S) {
    if (this.mode !== 'course' || onHill(S)) return { label: 'Ski the remix', note: onHill(S) ? 'No medals here, and no remix.' : 'Today’s course has no remix.', off: true, locked: true };
    const open = remixOpen(this.course), on = !!(S && S.remix);
    return { label: on ? 'Ski the course' : 'Ski the remix', note: on ? `Back to ${courseName(this.course)} itself.` : open ? this.remixIs() : 'A gold medal here opens it.', off: !open, locked: !open, onTap: () => this.setRun('course', this.course, !on) };
  }

  tellNews() { const said = store.get('news', ''); if (said) { store.del('news'); this.shell.toast(said); } }

  frameIt() {
    if (this.framedAt === this.S) { if (!document.querySelector('.kp-over, .dialog.page')) this.showMap(); return; }
    this.framedAt = this.S;
    const on = this.scoreEl && [...this.scoreEl.querySelectorAll('.fin-main .sl-sc-act')].pop(), open = () => { if (on) on.textContent = 'Courses ›'; this.showWinter(true); };
    new Hanging({ list: this.courseList(), calm: this.calm, words: ['Your mountain', dayWords((wholeOf(localStorage) || {}).at)], cover: open, place: () => document.querySelector('.kp-one .kp-frame') }).play();
  }
  courseNums() { return courseLine(); }

  courseList() {
    return this.courseNums().map(n => { const s = stats.get(courseKey(n)) || {}; return { n, name: courseName(n), medal: s.medal || 0, time: s.bestTime == null ? '' : fmtRun(s.bestTime), done: s.won > 0 }; });
  }
  coursesLeft() { return this.courseList().filter(c => !c.done).length; }

  finishedCourses() {
    return courseLine().filter(n => stats.get(courseKey(n)).won > 0).length;
  }


  showWinter(framed = false) {
    const st = localStorage, whole = wholeOf(st), open = stats.get('slalom-open'), daily = stats.get('slalom-daily'), nums = courseLine();
    const all = nums.map(n => stats.get(courseKey(n))), sum = f => all.reduce((n, s) => n + f(s), 0), count = m => all.filter(s => (s.medal || 0) >= m).length;
    const finishes = [fmtNum(sum(s => s.won)), 'Finishes'];
    const runs = allRuns(), won = this.finishedCourses(), lines = count(4) > 0 ? nums.filter(n => lineBeaten({ mode: 'course', course: n })).length : 0;
    const row = (name, s) => ({ name, medal: s.medal || 0, time: s.bestTime == null ? '' : fmtRun(s.bestTime), done: s.won > 0 });
    const sat = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0;
    const node = winterPage({
      go: { why: n => (runOpen(runOf(n)) ? '' : opensWith(runOf(n))), ski: n => { const s = mapSigns().find(q => q.id === n); if (!s) return; if (farOff(s)) s.far = true; else document.getElementById('overlay').replaceChildren(); this.mapAt = 0; this.mapPick(s); } },
      st, won, nameOf: courseName, dark: document.documentElement.classList.contains('mn-dark') || darkOf(this.S), top: sat + 96,
      whole: whole ? { node: hung(this.courseList(), { onOpen: () => lastNight(this.courseList(), this.calm) }), day: dayWords(whole.at) } : null,
      courses: nums.map((n, i) => ({ n, ...row(courseName(n), all[i]), group: runOf(n) < RUNS.length ? runs[runOf(n)] + ' run' : runs[runOf(n)] })),
      remixes: nums.filter(n => remixOpen(n)).map(n => row(remixName(n), statsOf('course', n, true))),
      facts: [
        [this.far(), 'Skied'],
        [fmtNum(ribbonsAll()), 'Ribbons'],
        [fmtNum(sum(s => s.clean || 0)), 'Clean runs'],
        [fmtNum(sum(s => s.smooth || 0)), 'Smooth runs'],
        [open.bestScore == null ? '0' : fmtNum(open.bestScore), 'Open hill gates'],
        DAILY.on ? [`${fmtNum(daily.days || 0)} ${(daily.days || 0) === 1 ? 'day' : 'days'}`, 'Today’s course'] : finishes,
      ],
      more: [
        ['Goals met', `${sum(s => goalsMet(s).filter(Boolean).length)} of ${sum(s => goalsMet(s).length)}`],
        ['Medals won', `${count(1)} of ${all.length}`],
        ['Gold or better', `${count(3)} of ${all.length}`],
        ...(count(4) > 0 ? [[LINE.name + 's beaten', `${lines} of ${all.length}`]] : []),
        ...(DAILY.on ? [[finishes[1], finishes[0]]] : []),
        ['Open hill, times skied', fmtNum(open.played)],
        ['Open hill, most in a row', fmtNum(open.bestStreak || 0)],
        ...(DAILY.on ? [['Today’s course, days with a medal', fmtNum(daily.medals || 0)]] : []),
      ],
    });
    this.shell.dialog({ title: 'Statistics', node, nodeFirst: true, actions: [{ label: 'Close', primary: true }] });
    const at = framed && node.querySelector('.kp-one'), short = innerHeight < 560, to = () => (short ? at.previousElementSibling : at).scrollIntoView({ block: short ? 'start' : 'center' });
    if (at) { to(); requestAnimationFrame(() => { to(); requestAnimationFrame(to); }); }
  }

  onKey(e) {
    if (this.mapEl) return;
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
