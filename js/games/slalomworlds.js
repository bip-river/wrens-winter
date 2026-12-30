import { draws } from './slalomluck.js';
import * as larches from './slalomlarches.js';
import * as bowl from './slalombowl.js';
import * as bowlArt from './slalombowlart.js';
import * as glacier from './slalomglacier.js';
import * as sea from './slalomsea.js';
import { tapStep } from './slalomtap.js';
import * as giants from './slalomgiants.js';
import * as giantsArt from './slalomgiantsart.js';
import * as glade from './slalomglade.js';
import * as gladeArt from './slalomgladeart.js';
import * as funnel from './slalomfunnel.js';
import * as funnelArt from './slalomfunnelart.js';
import * as train from './slalomtrain.js';
import * as trainArt from './slalomtrainart.js';
import * as race from './slalomrace.js';
import * as raceArt from './slalomraceart.js';
import * as longway from './slalomlongway.js';
import * as longwayArt from './slalomlongwayart.js';
import * as ridge from './slalomridge.js';
import * as ridgeArt from './slalomridgeart.js';
import * as basins from './slalombasins.js';
import * as basinsArt from './slalombasinsart.js';
import * as flowers from './slalomflowers.js';
import * as flowersArt from './slalomflowersart.js';
import * as pillows from './slalompillows.js';
import * as pillowsArt from './slalompillowsart.js';
import * as open from './slalomwideopen.js';
import * as openArt from './slalomwideopenart.js';
import * as dawn from './slalomdawn.js';
import * as dawnArt from './slalomdawnart.js';
import * as lake from './slalomlake.js';
import * as lakeArt from './slalomlakeart.js';
import * as lift from './slalomliftline.js';
import * as liftArt from './slalomliftlineart.js';
import * as beavers from './slalombeavers.js';
import * as beaversArt from './slalombeaversart.js';
import * as orchard from './slalomorchard.js';
import * as orchardArt from './slalomorchardart.js';
import * as forks from './slalomforks.js';
import * as forksArt from './slalomforksart.js';
import * as burn from './slalomburn.js';
import * as burnArt from './slalomburnart.js';
import * as dunes from './slalomdunes.js';
import * as dunesArt from './slalomdunesart.js';
import * as moonless from './slalommoonless.js';
import * as moonlessArt from './slalommoonlessart.js';
import * as cliff from './slalomcliff.js';
import * as cliffArt from './slalomcliffart.js';
import { groundUp } from './slalomrise.js';
import { feel, feltUp, feltOff, feltKnees, feltMoved } from './slalomfeel.js';
import * as yard from './slalomyard.js';
import * as yardArt from './slalomyardart.js';
import { raises, relief, unraised } from './slalomlens.js';
import * as avalanche from './slalomavalanche.js';
import * as avalancheArt from './slalomavalancheart.js';
import * as braids from './slalombraids.js';
import * as braidsArt from './slalombraidsart.js';
import * as melt from './slalommelt.js';
import * as meltArt from './slalommeltart.js';
import * as etna from './slalometna.js';
import * as etnaArt from './slalometnaart.js';
import * as monkeys from './slalommonkeys.js';
import * as monkeysArt from './slalommonkeysart.js';
import * as floe from './slalomfloe.js';
import * as floeArt from './slalomfloeart.js';
import * as reindeer from './slalomreindeer.js';
import * as reindeerArt from './slalomreinart.js';
import * as white from './slalomwhite.js';
import * as whiteArt from './slalomwhiteart.js';
import * as road from './slalomroad.js';
import * as roadArt from './slalomroadart.js';
import * as polar from './slalompolar.js';
import * as polarArt from './slalompolarart.js';
import { restBut } from './slalomrest.js';
import { openPictures, bringPictures, storePictures, picturesReady, shareHere, nearPictures, restPictures, hasPictures } from './slalompictures.js';

export const WORLDS = { larches, road: { ...road, ...roadArt }, polar: { ...polar, ...polarArt }, etna: { ...etna, ...etnaArt }, reindeer: { ...reindeer, ...reindeerArt }, monkeys: { ...monkeys, ...monkeysArt }, braids: { ...braids, ...braidsArt }, beavers: { ...beavers, ...beaversArt }, glade: { ...glade, ...gladeArt }, bowl: { ...bowl, ...bowlArt }, giants: { ...giants, ...giantsArt }, glacier, sea, funnel: { ...funnel, ...funnelArt }, train: { ...train, ...trainArt }, race: { ...race, ...raceArt }, longway: { ...longway, ...longwayArt }, ridge: { ...ridge, ...ridgeArt }, flowers: { ...flowers, ...flowersArt }, pillows: { ...pillows, ...pillowsArt }, open: { ...open, ...openArt }, lift: { ...lift, ...liftArt }, orchard: { ...orchard, ...orchardArt }, lake: { ...lake, ...lakeArt }, dawn: { ...dawn, ...dawnArt }, burn: { ...burn, ...burnArt }, cliff: { ...cliff, ...cliffArt }, dunes: { ...dunes, ...dunesArt }, moonless: { ...moonless, ...moonlessArt }, yard: { ...yard, ...yardArt }, avalanche: { ...avalanche, ...avalancheArt }, basins: { ...basins, ...basinsArt }, melt: { ...melt, ...meltArt }, forks: { ...forks, ...forksArt }, floe: { ...floe, ...floeArt }, white: { ...white, ...whiteArt } };
export const PICTURED = () => Object.values(WORLDS).flatMap(W => [W.PICS, ...(W.SKIES || []), ...(W.LEADS_IN || [])]);
const of = S => WORLDS[S.world.kind], pics = S => (of(S).picsFor ? of(S).picsFor(S) : of(S).PICS);

export const layWorld = (S, P, L) => WORLDS[P.world].lay(S, P, L);
export const worldStep = (S, dt, ev, down) => { tapStep(S); of(S).step(S, dt, ev, down); };
export const worldPath = S => (of(S).path ? of(S).path(S) : null);
export const taped = S => !(S.world && of(S).untied);
export const finish = S => (S.world && of(S).finish ? of(S).finish(S) : null);
export const restAt = S => (S.world ? of(S).restAt : null);
export const worldWait = (S, calm) => { const W = of(S), w = calm ? W.WAIT_CALM || 0 : W.WAIT || 2600; return typeof w === 'function' ? w(S) : w; };
export const worldWords = (S, g) => (of(S).words ? of(S).words(S, g) : null);
export const worldFlown = (S, y) => !!(of(S).flown && of(S).flown(S, y));
export const worldLed = (S, y) => !!(of(S).led && of(S).led(S, y));
export const worldLine = (S, pts) => (of(S).line ? of(S).line(S, pts) : pts);
export const worldStrings = S => (S.world && of(S).strings ? of(S).strings(S) : null);
export const worldGaps = (S, y0, y1) => (of(S).gaps ? of(S).gaps(S, y0, y1) : worldFlown(S, y0) || worldFlown(S, y1));
export const worldJudge = (S, gate) => (of(S).judge ? of(S).judge(S, gate) : null);
export const worldEnding = S => (S && S.world && S.world.lost != null && of(S).ending ? of(S).ending(S) : null);
export const worldTold = S => (S && S.world && of(S).told ? of(S).told(S) : '');
export const worldRiding = S => !!(of(S).riding && of(S).riding(S));
export const worldSolid = S => { const q = S.world && (of(S).solid || of(S).SOLID); return (typeof q === 'function' ? q(S) : q) || []; };
export const worldEdges = S => { const e = S.world && of(S).edges; return e ? y => e(y, S) : null; };
export const worldAboard = S => !!(of(S).aboard && of(S).aboard(S));
export const worldHole = (S, x, y) => !!(of(S).hole && of(S).hole(S, x, y));
export const worldHoles = S => !!of(S).hole;
export const unseen = (S, gate) => !!(S.world && of(S).unseen && of(S).unseen(S, gate));
export const within = (S, x, y) => (S.world && of(S).within ? of(S).within(S, x, y) : x), walled = S => !!S.world && !!of(S).within;
export const scuffs = (g, S, sx, sy, u, top, bottom) => !!(S.world && of(S).scuffs && of(S).scuffs(g, S, sx, sy, u, top, bottom));
export const worldTape = S => (S.world && of(S).tape ? of(S).tape(S) : null);
export const worldBeside = (S, G, p) => (S && S.world && of(S).beside ? of(S).beside(S, G, p) : null);
export const worldSpot = S => (of(S).spot ? of(S).spot(S) : null);
export const worldFrom = (S, k) => (of(S).from ? of(S).from(S, k) : k);
export function worldAfresh(S, was) { if (S.world.ev) S.world.ev = []; if (of(S).afresh) of(S).afresh(S, was); }
export const worldTakes = S => (S && S.world && of(S).takes ? of(S).takes(S) : null);
export const worldMoved = (S, d) => { if (S.world && of(S).moved) of(S).moved(S, d); feltMoved(S, d); };
export const worldTally = (S, most) => (S.world && of(S).tally ? of(S).tally(S, most) : null);
export const worldMeets = (S, s, own) => { if (!S.world) return; if (of(S).meets) of(S).meets(S, s, own); S.world.luck ??= 1 + Math.floor(Math.random() * 99990); mixed(S); };
export const mixed = S => { const r = S.remix && of(S).mixes && draws(S, 'remix'); if (r) of(S).mixes(S, r); };
export const worldLate = (S, own) => !!(S && S.world && of(S).late && of(S).late(S, own));
export const worldKeeps = (S, s) => { if (S.world && of(S).keeps) of(S).keeps(S, s); };
export const REINS = { most: 21, rest: 7, settle: 700 }, twoWay = S => !!(S && S.world && of(S).twoWay);
export const keepsThumb = S => !!(S.world && of(S).keepsThumb && of(S).keepsThumb(S));

export const worldPics = S => pics(S);
export const worldBring = S => bringPictures(pics(S), S.y, S.world.sur);
export const worldReady = S => picturesReady(pics(S), S.y);
export const worldShare = S => shareHere(pics(S), S.y);
const placeOf = S => (!S ? null : [S.world ? pics(S).dir : S.mode, S.course, S.remix ? 'remix' : ''].join());
export const worldRest = S => { restPictures(S && S.world ? pics(S) : null); restBut(placeOf(S)); };
export const worldStore = kind => storePictures(WORLDS[kind].PICS);
export const worldKept = kind => hasPictures(WORLDS[kind].PICS);

export const castOf = S => { const W = of(S); return W.castFor ? W.castFor(S) : W.cast || null; };
export function gateArt(S) {
  const W = S.world && of(S), s = W && W.GATES && openPictures(pics(S)).s;
  if (W && W.gate) return { draw: W.gate };
  return s && s.gates ? { ...W.GATES, im: s.gates.im, sunIm: s.gatesun && s.gatesun.im, bare: W.bare, caught: W.CAUGHT, onto: W.onto, lies: W.lies, posts: W.posts, air: (W.flagLight || W.light || (() => null))(S), shade: W.shade ? W.shade(S) : null, cast: castOf(S), slant: W.SLANT || null, mix: W.MIX || null } : null;
}

export function ground(g, S, o, top, bottom, sx, sy, u, see = null) {
  const W = of(S), A = openPictures(pics(S)), M = A.M, SNOW = W.snowAt ? W.snowAt(M.y0, S) : W.SNOW || '#f6f5f3';
  if (see && W.land) { nearPictures(A, ...see.reach, S.world.sur, !!o.aside); W.land(g, S, o, A, see, top, bottom, u); W.ground(g, S, o, ...see.reach, sx, sy, u, see); return; }
  nearPictures(A, top, bottom, S.world.sur, !!o.aside); if (o.live !== false) feel(W, S, A);
  if (W.inRelief) { const L = W.inRelief(S, o, top, bottom), m = raises() && g.getTransform(); if (m && relief(g, M, A.g, L, m.a * u, m.e, W.sheen ? W.sheen(S, o) : null)) { W.ground(g, S, o, top, bottom, sx, sy, u); return; } }
  if (groundUp(g, W, pics(S), A, S, o, top, bottom, sx, sy, u)) { W.ground(g, S, o, top, bottom, sx, sy, u); return; }
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  if (top < M.y0) { g.fillStyle = SNOW; g.fillRect(sx(M.x0), sy(top) - 2, sx(M.x1) - sx(M.x0), sy(M.y0) - sy(top) + 4); }
  if (W.beneath) W.beneath(g, S, o, top, bottom, sx, sy, u);
  const tall = M.strip * M.p;
  const own = !!W.paint && W.paint(g, S, o, A, M, top, bottom, sx, sy, u);
  for (let i = Math.max(0, Math.floor((top - M.y0) / M.strip)); i < M.n && !own; i++) {
    const y = M.y0 + i * M.strip; if (y > bottom) break;
    const im = W.strip ? W.strip(i) : A.g[i], x = sx(M.x0), w = (M.x1 - M.x0) * u;
    const h = W.beneath && im ? (im.height - W.GAP) / 2 : 0;
    if (h >= tall) g.drawImage(im, 0, 0, im.width, h, x, sy(y), w, h / M.p * u);
    else if (im && W.inRelief) { const q = unraised(im, M); g.drawImage(q, x, sy(y), w, q.height / M.p * u); }
    else if (im) g.drawImage(im, x, sy(y), w, im.height / M.p * u + 0.8);
    else { g.fillStyle = W.snowAt ? W.snowAt(y, S) : SNOW; g.fillRect(x, sy(y), w, M.strip * u + 0.8); }
  }
  if (top < M.y0) {
    const f = g.createLinearGradient(0, sy(M.y0), 0, sy(M.y0 + 18)); f.addColorStop(0, SNOW); f.addColorStop(1, SNOW + '00');
    g.fillStyle = f; g.fillRect(sx(M.x0), sy(top) - 2, sx(M.x1) - sx(M.x0), sy(M.y0 + 18) - sy(top) + 2);
  }
  g.restore();
  W.ground(g, S, o, top, bottom, sx, sy, u);
}
export const seats = (S, o, top, bottom) => (of(S).seats ? of(S).seats(S, o, top, bottom) : null);
export const things = (S, ...q) => of(S).things(S, ...q);
export const air = (g, S, ...q) => of(S).air(g, S, ...q);
export const front = (g, S, ...q) => { const f = S.world && of(S).front; return !!(f && f(g, S, ...q)); };
const STILL = { z: 1, at: 0 };
export const camera = (S, o) => (S.world && of(S).camera ? of(S).camera(S, o) : STILL);
export const muffled = S => !!S.world && !!of(S).muffled && of(S).muffled(S);
export const ownPowder = S => !!S.world && !!of(S).ownPowder, ownWind = S => { const w = S.world && of(S).ownWind; return typeof w === 'function' ? w(S) : !!w; }, housed = S => !!S.world && !!of(S).housed, crowd = S => (S.world && of(S).crowd ? of(S).crowd(S) : 0);
const part = (name, none = 0) => S => { const f = S.world && of(S)[name]; return f ? f(S) : none; };
export const under = part('under', 60), over = part('over'), height = part('height'), aloft = part('aloft'), carried = S => (S.world && of(S).carried ? of(S).carried(S) : 0) || feltUp(S), stance = part('stance', null), sheer = part('sheer'), nearer = S => { const f = S.world && of(S).nearer; return f ? f(S) : feltUp(S) > 0 ? 0.6 * feltUp(S) : null; }, wall = part('wall', null), knees = S => (S.world && of(S).knees ? of(S).knees(S) : feltKnees(S));
export const lost = (S, x, y) => !!(S.world && of(S).lost) && of(S).lost(S, x, y);
export const holed = (S, x, y) => !!(S.world && of(S).holed) && of(S).holed(S, x, y);
export const after = (S, e, calm) => (S.world && of(S).after ? of(S).after(S, e, calm) : null), taken = (S, y, e) => (S.world && of(S).taken ? of(S).taken(S, y, e) : 0), sweeps = (g, S, ...a) => { if (S.world && of(S).sweeps) of(S).sweeps(g, S, ...a); };
export const apiece = part('apiece', false);
export const ends = part('ends', false);
export const cut = part('cut', null);
export const deep = part('deep');
export const crumbs = part('crumbs', '255,255,255');
export const green = part('green', false);
export const shadeIn = part('shadeIn', null);
export const underfoot = part('underfoot', null);
export const ownSnow = part('ownSnow', false);
export const pool = part('pool', null);
export const surf = (S, x, y) => (S.world && of(S).surf ? of(S).surf(S, x, y) : null);
export const wet = S => !!(S.world && of(S).wet && of(S).wet(S)) || feltOff(S), bare = part('bare', false), leafy = part('leafy', false), skims = part('skims', false), dusky = part('dusky', false), byLamps = part('byLamps', false);
export const worldInky = part('inky', false);
export const bends = (S, q, i) => (of(S).bends ? of(S).bends(S, q, i) : null);
export const passers = S => (of(S).passers ? of(S).passers(S) : null);
export const wisp = (S, p) => (of(S).wisp ? of(S).wisp(S, p) : null);
export const dress = (g, u, S) => { const f = of(S).dress; if (f) f(g, u, S); };
export const shown = (g, u, S, draw, st) => { const f = S.world && of(S).shown; if (f) f(g, u, S, draw, st); else draw(g); };
export const below = (g, S, o, y, sx, sy, draw) => { const f = S.world && of(S).below; if (f) f(g, S, o, y, sx, sy, draw); else draw(); };
export const dimmed = (g, S, box, draw, sx, sy, u) => { const f = S.world && of(S).dimmed; if (f) f(g, S, box, draw, sx, sy, u); else draw(g); };
export const torch = part('torch'), bar = part('bar', null), haze = part('haze', null);
export const cine = (S, o) => (of(S).cine ? of(S).cine(S, o) : null);
export const worldView = (S, o, tall) => (of(S).view ? of(S).view(S, o, tall) : null);
export const up = S => (S.world && of(S).up ? of(S).up(S) : height(S));
export const worldDark = S => !!(S && S.world && of(S).dark && of(S).dark(S));
export const sunk = (S, X) => (S.world && of(S).sunk ? of(S).sunk(S, X) : null);
export const rests = (S, x, y) => (S.world && of(S).rests ? of(S).rests(S, x, y) : 0), base = part('base');
export const worldBehind = S => (S.world && of(S).BEHIND) || 0;
export const lifts = S => !!S.world && !!of(S).lifted, lifted = (S, x, y) => (lifts(S) ? of(S).lifted(S, x, y) : 0);
export const sunOn = (S, x, y) => (S.world && of(S).sunOn ? of(S).sunOn(S, x, y) : null);
export const shadow = part('shadow', undefined), falls = part('falls', null), floor = part('floor'), stands = part('stands', false), lookUp = (S, o) => (of(S).lookUp ? of(S).lookUp(S, o) : height(S) * 1.28);
