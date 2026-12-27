import { el, clamp, reducedMotion } from '../core/util.js';
import { TUNE, WIDE, sigOf } from './slalomhill.js';
import { SPOTS, SPOT_THING, gateIndexAt, lastStretch, ghostPlace, ghostTimeAt, challengeSlips, missedBanks, spotsOf, thingY } from './slalomscore.js';
import { drawScene, SKIER_AT } from './slalomart.js';

export const PICK_READ = { spots: 'each', pic: 'replay', layout: 'cards', bar: 'scrub', place: 'shown', order: 'course', words: 'slipped' };
export const PICK = { ...PICK_READ };
export const setPick = o => Object.assign(PICK, o);
export const MERGE = { gates: 2, span: 3, most: 5 };
export const PIC = { hold: 0.8, lead: 1.2, after: 1.3, ratio: 0.56 };

const MISSED = { bank: ['a bank', '# banks'], fork: ['a narrow way', '# narrow ways'], crest: ['a crest', '# crests'], wide: ['a narrow bridge', '# narrow bridges'], birch: ['a birch', '# birches'], wall: ['a wall', '# walls'], apple: ['some apples', 'apples at # walls'], log: ['a log', '# logs'], pool: ['a pool', '# pools'], ring: ['a ring', '# rings'], drift: ['a drift', '# drifts'], ripple: ['a rippled stretch', '# rippled stretches'] };
const DID = {
  touch: ['touched a flag', 'touched # flags'], bump: ['hit a bump head on', 'hit # bumps head on'], tree: ['brushed a tree', 'brushed # trees'],
  edge: ['touched the edge', 'touched the edge # times'],
  sea: ['went into the sea', 'went into the sea # times'],
  elk: ['bumped an elk', 'bumped into elk # times'], camel: ['bumped a camel', 'bumped into camels # times'], rock: ['touched the rock', 'touched the rock # times'],
  train: ['fell off the train', 'fell off the train # times'],
  melt: ['ran out of snow', 'ran out of snow # times'],
  pillow: ['broke your row', 'broke your row # times'],
  water: ['let some water go', 'let water go # times'],
  flight: ['came down short', 'came down short # times'],
  trunk: ['clipped a jump', 'clipped # jumps'],
  wet: ['went into the water', 'went into the water # times'],
  fold: ['turned down in a fold', 'turned down in a fold # times'],
  under: ['got swallowed', 'got swallowed # times'], block: ['ran into a block', 'ran into # blocks'],
  glow: ['lost your light', 'lost your light # times'],
  load: ['had snow come down on you', 'had snow come down on you # times'],
  grab: ['got caught in slush', 'got caught in slush # times'], hard: ['came down hard', 'came down hard # times'],
};
const ONLY = {
  bank: 'Practice the banks you missed', fork: 'Practice the narrow ways you missed', crest: 'Practice the crests you missed',
  birch: 'Practice the birches you missed', wall: 'Practice the walls', apple: 'Practice the rows of apples', log: 'Practice the logs you missed', wide: 'Practice the bridges you missed', pool: 'Practice the pools you missed', ring: 'Practice the narrow crest', drift: 'Practice the drifts you left', ripple: 'Practice the rippled snow', touch: 'Practice where you touched flags',
  bump: 'Practice where you hit bumps', tree: 'Practice where you brushed trees', edge: 'Practice where you touched the edge',
  sea: 'Practice the sea', train: 'Practice getting on the train', water: 'Practice where water got away', melt: 'Practice keeping your patch', pillow: 'Practice where your row broke', flight: 'Practice the last leap', trunk: 'Practice the jumps you clipped', fold: 'Practice where you turned down in a fold', under: 'Practice where it swallowed you', block: 'Practice the blocks you hit', glow: 'Practice keeping your light', wet: 'Practice where you got wet', elk: 'Practice where you bumped an elk', camel: 'Practice where you bumped a camel', rock: 'Practice where you touched the rock', load: 'Practice where the snow came down on you', grab: 'Practice where the slush caught you', hard: 'Practice where you came down hard',
};
const say1 = ([one, many], n) => (n === 1 ? one : many.replace('#', n));
export function slipLabel(m, f, c = {}) {
  if (typeof c === 'number') c = c ? { bank: c } : {};
  const what = [m ? (m === 1 ? 'a gate' : `${m} gates`) : '', ...Object.keys(MISSED).filter(k => c[k]).map(k => say1(MISSED[k], c[k]))].filter(Boolean).join(' and ');
  const parts = [what ? 'missed ' + what : '', ...Object.keys(DID).filter(k => c[k]).map(k => say1(DID[k], c[k])), f ? (f === 1 ? 'fell' : f === 2 ? 'fell twice' : `fell ${f} times`) : ''].filter(Boolean);
  const s = parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1] : parts[0] || '';
  return s.charAt(0).toUpperCase() + s.slice(1);
}
export const EVERY_KINDS = Object.keys(MISSED);
export function whereWord(S, y) {
  const a = S.gates.length ? S.gates[0].y : 0, f = clamp((y - a) / Math.max(1, (S.finish || y) - a), 0, 1);
  return f < 0.2 ? 'Near the top' : f < 0.4 ? 'Upper part' : f < 0.62 ? 'Halfway down' : f < 0.82 ? 'Lower part' : 'Near the finish';
}

export function slipSpots(S, falls = []) {
  const n = S.gates.length, ev = [];
  S.gates.forEach((g, i) => { if (g.state === 2) ev.push({ i: i + 1, y: g.y, miss: true }); });
  for (const f of falls) ev.push({ i: gateIndexAt(S, f.y), y: f.y, fall: true });
  for (const q of challengeSlips(S)) ev.push({ i: gateIndexAt(S, q.y), y: q.y, kind: q.k });
  ev.sort((a, b) => a.y - b.y);
  const out = [];
  for (const e of ev) {
    const l = out[out.length - 1];
    if (l && e.i - l.i1 <= MERGE.gates && e.i - l.i0 <= MERGE.span) { l.ev.push(e); l.i1 = Math.max(l.i1, e.i); } else out.push({ i0: e.i, i1: e.i, ev: [e] });
  }
  while (out.length > MERGE.most) {
    let j = 0;
    for (let i = 1; i < out.length - 1; i++) if (out[i + 1].i0 - out[i].i1 < out[j + 1].i0 - out[j].i1) j = i;
    const a = out[j], b = out[j + 1];
    a.ev.push(...b.ev); a.i1 = Math.max(a.i1, b.i1);
    out.splice(j + 1, 1);
  }
  return out.map(q => {
    const m = q.ev.filter(e => e.miss).length, f = q.ev.filter(e => e.fall).length, c = {};
    for (const e of q.ev) if (e.kind) c[e.kind] = (c[e.kind] || 0) + 1;
    const first = q.ev.find(e => e.kind), y = q.ev[0].y, b = c.bank || 0, all = q.ev.length;
    return { label: slipLabel(m, f, c), k: clamp(q.i0 - SPOTS.before, 1, n), why: m ? 'miss' : f ? 'fall' : first.kind, y, y1: q.ev[q.ev.length - 1].y, m, f, b, c, all, where: whereWord(S, y) };
  });
}

export function pickSpots(S, falls = []) {
  const n = S.gates.length, sig = S.mode === 'course' ? sigOf(S.course) : null, ty = sig && SPOT_THING[sig] ? thingY(S) : null;
  if (PICK.spots === 'named') {
    return spotsOf(S, falls).map(q => {
      const miss = S.gates.find(g => g.state === 2);
      const y = q.why === 'miss' && miss ? miss.y : q.why === 'fall' && falls[0] ? falls[0].y : q.why === 'thing' && ty != null ? ty : (S.gates[q.k] || S.gates[n - 1]).y;
      return { ...q, y, y1: y, where: whereWord(S, y) };
    });
  }
  const out = slipSpots(S, falls);
  if (ty != null && !out.some(q => Math.abs(q.y - ty) < 30) && !out.some(q => q.c && Object.keys(q.c).length)) out.push({ label: 'The ' + SPOT_THING[sig], k: clamp(gateIndexAt(S, ty) - SPOTS.before, 1, n), why: 'thing', y: ty, y1: ty, where: whereWord(S, ty) });
  if (!out.some(q => q.why !== 'thing') && lastStretch(S)) {
    const g = S.gates[n - SPOTS.last];
    out.push({ label: 'The last stretch', k: clamp(n - SPOTS.last + 1 - SPOTS.before, 1, n), why: 'last', y: g.y, y1: S.gates[n - 1].y, where: 'Near the finish' });
  }
  out.sort((a, b) => a.y - b.y);
  if (PICK.order === 'worst') out.sort((a, b) => (b.all || (b.m || 0) + (b.f || 0)) - (a.all || (a.m || 0) + (a.f || 0)));
  return out;
}
export function pickWords(S, falls = []) {
  const m = S.gates.some(g => g.state === 2), f = falls.length > 0, kinds = [...new Set(challengeSlips(S).map(q => q.k))], b = kinds.length > 0;
  if (PICK.spots === 'named' || (!m && !f && !b)) return null;
  if (PICK.words === 'tricky') return 'Practice the tricky parts';
  if (PICK.words === 'again') return 'Try those parts again';
  if (b && !m && !f) return kinds.length === 1 ? ONLY[kinds[0]] : 'Practice where you slipped';
  return (m && (f || b)) || (b && f) ? 'Practice where you slipped' : m ? 'Practice where you missed' : 'Practice where you fell';
}

export function spotPicture(S0, tape, falls, opts = {}) {
  const w = opts.w || 300, h = opts.h || Math.round(w * PIC.ratio), small = !!opts.small;
  const box = el('div', { class: 'sl-pic' + (small ? ' sl-pic-small' : '') });
  const c = el('canvas', { class: 'sl-pic-c', 'aria-hidden': 'true' });
  const dpr = Math.min(2, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1);
  c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
  c.style.width = w + 'px'; c.style.height = h + 'px';
  box.append(c);
  const g = c.getContext('2d');
  const scr = (typeof innerWidth === 'number' && innerWidth) || 390;
  const ow = Math.max(w, scr * (small ? 0.7 : 0.85));
  const off = document.createElement('canvas');
  off.width = Math.round(ow * dpr); off.height = Math.round(h * dpr);
  const og = off.getContext('2d');
  const view = { w: ow, h, dpr, unit: ow / WIDE };
  let C;
  try { C = structuredClone(S0); } catch { C = S0; }
  const fin = C.gates.map(q => ({ state: q.state, at: q.at, hit: q.hit, flap: q.flap }));
  const banks = missedBanks(S0);
  const others = challengeSlips(S0).filter(q => q.k !== 'bank');
  const T = tape && tape.y && tape.y.length > 1 ? tape : null;
  const tEnd = T ? (T.y.length - 1) * 0.1 : 0;
  const timeAt = y => (T && y >= T.y[0] - 2 ? ghostTimeAt(T, y) : null);
  const xAtY = y => { const i = C.gates.findIndex(q => q.y >= y); const q = C.gates[Math.max(0, i < 0 ? C.gates.length - 1 : i)]; return q ? q.x : WIDE / 2; };
  const placeAt = t => {
    const p = T ? ghostPlace(T, clamp(t, 0, tEnd - 0.11)) : null;
    if (!p) return null;
    const q = ghostPlace(T, clamp(t + 0.1, 0, tEnd - 0.11)) || p;
    return { x: p.x, y: p.y, vx: (q.x - p.x) * 10, vy: (q.y - p.y) * 10 };
  };
  const setTime = (t, p) => {
    C.time = t; C.started = true; C.ended = false;
    C.gates.forEach((q, i) => { const f = fin[i]; const done = f.at != null && f.at <= t; q.state = done ? f.state : 0; q.at = f.at; q.hit = done ? f.hit : null; q.flap = done ? f.flap : null; });
    const nx = C.gates.findIndex(q => q.y > p.y);
    C.next = nx < 0 ? C.gates.length : nx;
    C.x = p.x; C.y = p.y; C.tx = p.x; C.vx = p.vx; C.speed = Math.hypot(p.vx, p.vy);
    C.air = 0; C.landAt = null; C.grabAt = null; C.slip = 0; C.sling = 0; C.bump = 0; C.stumble = 0; C.flight = null;
    const fl = falls.find(f => f.at != null && f.f && t >= f.at && t < f.at + (f.f.up || TUNE.down) + (f.f.t || 0) + 0.4);
    if (fl) { C.down = Math.max(0.01, fl.at + (fl.f.up || TUNE.down) + (fl.f.t || 0) - t); C.fall = fl.f; C.x = fl.f.x; C.y = fl.f.y; C.vx = 0; C.speed = 0; }
    else { C.down = 0; C.fall = null; }
  };
  const trailOf = (t0, t) => {
    const out = [];
    if (!T) return out;
    for (let i = Math.max(0, Math.floor(t0 * 10)); i * 0.1 <= t && i < T.y.length; i++) {
      const at = i * 0.1;
      if (falls.some(f => f.at != null && Math.abs(f.at - at) < 0.06)) out.push({ gap: true, x: T.x[i], y: T.y[i] });
      out.push({ x: T.x[i], y: T.y[i] });
    }
    return out;
  };
  let camx = null, lift = -0.05;
  let aim = null;
  const paint = (p, trail, still, marks) => {
    const o = { x: p.x, y: p.y, trail, at: lift, calm: true };
    drawScene(og, view, C, o);
    if (marks || (play && (banks.length || others.length))) {
      const u = view.unit, top = p.y - (h * (SKIER_AT - lift)) / u, sy = y => (y - top) * u, sx = x => x * u;
      og.save(); og.setTransform(dpr, 0, 0, dpr, 0, 0);
      og.strokeStyle = '#c8322a'; og.lineWidth = 2.5; og.setLineDash([]);
      if (marks) for (const q of C.gates) if (q.state === 2 && q.y > top - 6 && q.y < top + h / u + 6) { og.beginPath(); og.ellipse(sx(q.x), sy(q.y) - 2 * u, (q.w / 2 + 3) * u, 5.5 * u, 0, 0, 7); og.stroke(); }
      og.setLineDash([5, 4]);
      for (const p of banks) if (p.y > top - p.ry && p.y < top + h / u + p.ry) { og.beginPath(); og.ellipse(sx(p.x + p.side * p.rx * 0.45), sy(p.y), p.rx * 0.7 * u, p.ry * 0.8 * u, 0, 0, 7); og.stroke(); }
      for (const q of others) if (q.y > top - 8 && q.y < top + h / u + 8) { og.beginPath(); og.arc(sx(q.x), sy(q.y), 4.5 * u, 0, 7); og.stroke(); }
      og.setLineDash([]);
      og.restore();
    }
    const want = (aim != null && Math.abs(aim.y - p.y) < 30 ? (p.x + aim.x) / 2 : p.x) * view.unit - w / 2;
    camx = still || camx == null ? want : camx + (want - camx) * 0.12;
    const cx = clamp(camx, 0, ow - w);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, c.width, c.height);
    if (C.mirror) g.setTransform(-1, 0, 0, 1, c.width, 0);
    g.drawImage(off, Math.round(cx * dpr), 0, c.width, c.height, 0, 0, c.width, c.height);
  };
  const stillAt = (y, marks = true) => {
    const t = timeAt(y);
    const p = (t != null && placeAt(t)) || { x: xAtY(y), y, vx: 0, vy: 30 };
    setTime(t != null ? t : 0, p);
    lift = -0.25;
    paint({ x: C.x, y: C.y }, trailOf(Math.max(0, (t || 0) - 3), t || 0), true, marks);
  };
  let raf = 0, play = null;
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; play = null; };
  const frame = ts => {
    raf = 0;
    if (!play || !c.isConnected) { if (play && !c.isConnected && play.seen) stop(); else if (play) raf = requestAnimationFrame(frame); return; }
    play.seen = true;
    const dt = Math.min(0.1, play.last ? (ts - play.last) / 1000 : 0); play.last = ts;
    if (play.hold > 0) { play.hold -= dt; if (play.hold <= 0) { play.t = play.t0; camx = null; } }
    else { play.t += dt; if (play.t >= play.t1) { play.t = play.t1; play.hold = PIC.hold; } }
    const p = placeAt(play.t);
    if (p) { setTime(play.t, p); lift = -0.15; paint({ x: C.x, y: C.y }, trailOf(play.t0, play.t), false, play.hold > 0); }
    raf = requestAnimationFrame(frame);
  };
  const show = (spot, mode = PICK.pic) => {
    stop();
    const mg = C.gates.find((q, i) => fin[i].state === 2 && q.y >= spot.y - 1 && q.y <= (spot.y1 ?? spot.y) + 1);
    const mb = mg ? null : banks.find(p => p.y >= spot.y - 1 && p.y <= (spot.y1 ?? spot.y) + 1);
    const mo = mg || mb ? null : others.find(q => q.y >= spot.y - 1 && q.y <= (spot.y1 ?? spot.y) + 1);
    aim = mg ? { x: mg.x, y: mg.y } : mb ? { x: mb.x + mb.side * mb.rx * 0.45, y: mb.y } : mo ? { x: mo.x, y: mo.y } : null;
    const t0 = timeAt(spot.y), t1 = timeAt(spot.y1 ?? spot.y);
    if (mode !== 'replay' || reducedMotion() || t0 == null) { stillAt(spot.y); return; }
    const fallEnd = falls.filter(f => f.at != null && f.y >= spot.y - 1 && f.y <= (spot.y1 ?? spot.y) + 1).reduce((a, f) => Math.max(a, f.at + TUNE.down + ((f.f && f.f.t) || 0) + 0.6), 0);
    const tb = EVERY_KINDS.includes(spot.why) ? ghostTimeAt(T, (spot.y1 ?? spot.y) + 8) : null;
    play = { t0: Math.max(0, t0 - PIC.lead), t1: Math.min(tEnd - 0.12, tb != null ? Math.max(tb, (t1 ?? t0) + 0.2) : Math.max((t1 ?? t0) + PIC.after, fallEnd)), t: 0, hold: 0, last: 0 };
    play.t = play.t0; camx = null;
    raf = requestAnimationFrame(frame);
  };
  return { node: box, show, at: y => { stop(); aim = null; stillAt(y, false); }, stop, hasTape: !!T };
}

const CHEV = d => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export function pickSheet(S, tape, falls, start) {
  const n = S.gates.length, spots = pickSpots(S, falls);
  const root = el('div', { class: `sl-pick sl-pick-${PICK.layout} sl-pick-${PICK.pic}` });
  const w = Math.round(clamp(((typeof innerWidth === 'number' && innerWidth) || 390) - 84, 240, 320));
  const pics = PICK.pic !== 'none';
  const big = pics && PICK.layout !== 'list' ? spotPicture(S, tape, falls, { w }) : null;
  const say = el('div', { class: 'sl-pick-say' });
  const sayA = el('b'), sayB = el('span');
  say.append(sayA, sayB);
  const sayRow = el('div', { class: 'sl-pick-sayrow' }, say);
  if (PICK.layout === 'cards') root.append(sayRow);
  let cur = 0, from = spots[0] ? spots[0].k : clamp(Math.ceil(n / 2), 1, n);
  const go = el('button', { type: 'button', class: 'btn primary sl-pick-go', text: 'Practice from here' });
  go.addEventListener('click', () => start(from));
  let bar = null;
  const pickSpot = i => {
    cur = (i + spots.length) % spots.length;
    const q = spots[cur];
    from = q.k;
    if (big) big.show(q);
    sayA.textContent = q.label;
    sayB.textContent = q.where + (spots.length > 1 ? ` · ${cur + 1} of ${spots.length}` : '');
    for (const b of root.querySelectorAll('.sl-prac-spot')) b.classList.toggle('on', +b.dataset.i === cur);
    if (bar) bar.set(q.y, true);
  };
  if (PICK.layout === 'cards' && spots.length) {
    const frame = el('div', { class: 'sl-pick-frame' });
    if (big) frame.append(big.node);
    else frame.append(el('div', { class: 'sl-pick-blank' }));
    if (spots.length > 1) {
      const prev = el('button', { type: 'button', class: 'sl-pick-arrow sl-pick-prev', 'aria-label': 'Previous spot', html: CHEV('M15 5l-7 7 7 7') });
      const next = el('button', { type: 'button', class: 'sl-pick-arrow sl-pick-next', 'aria-label': 'Next spot', html: CHEV('M9 5l7 7-7 7') });
      prev.addEventListener('click', () => pickSpot(cur - 1));
      next.addEventListener('click', () => pickSpot(cur + 1));
      say.before(prev); say.after(next);
      let sx0 = null;
      frame.addEventListener('pointerdown', e => { sx0 = e.clientX; });
      frame.addEventListener('pointerup', e => { if (sx0 != null && Math.abs(e.clientX - sx0) > 40) pickSpot(cur + (e.clientX < sx0 ? 1 : -1)); sx0 = null; });
    }
    root.prepend(frame);
  } else if (PICK.layout === 'list') {
    const list = el('div', { class: 'sl-pick-list' });
    spots.forEach(q => {
      const row = el('button', { type: 'button', class: 'sl-pick-row sl-why-' + q.why });
      if (pics) { const p = spotPicture(S, tape, falls, { w: 112, h: 68, small: true }); row.append(p.node); requestAnimationFrame(() => p.show(q, 'still')); }
      row.append(el('span', { class: 'sl-pick-rowtext' }, el('b', { text: q.label }), el('span', { text: q.where })), el('span', { class: 'sl-chev', 'aria-hidden': 'true', text: '›' }));
      row.addEventListener('click', () => start(q.k));
      list.append(row);
    });
    root.append(list);
  } else {
    const row = el('div', { class: 'sl-prac-spots' });
    const name = q => q.label + (spots.filter(r => r.label === q.label).length > 1 ? ' · ' + q.where.toLowerCase() : '');
    const nth = ['', '', ' (2nd)', ' (3rd)', ' (4th)', ' (5th)'];
    spots.forEach((q, i) => {
      const same = spots.slice(0, i + 1).filter(r => name(r) === name(q)).length;
      const b = el('button', { type: 'button', class: 'sl-prac-spot sl-why-' + q.why, text: name(q) + (spots.filter(r => name(r) === name(q)).length > 1 ? nth[same] || '' : '') });
      b.dataset.i = i;
      b.addEventListener('click', () => (big ? pickSpot(i) : start(q.k)));
      row.append(b);
    });
    if (big) root.append(big.node, sayRow);
    root.append(row);
  }
  if (PICK.bar !== 'none') {
    bar = PICK.bar === 'scrub' ? scrubBar(S, falls, y => onBar(y)) : stripBar(S, falls, y => onBar(y));
    if (PICK.place === 'tucked') {
      const more = el('button', { type: 'button', class: 'sl-prac-line sl-pick-more', 'aria-expanded': 'false' }, 'Pick another spot', el('span', { class: 'sl-chev', 'aria-hidden': 'true', text: '›' }));
      bar.node.hidden = true;
      more.addEventListener('click', () => { bar.node.hidden = false; more.remove(); });
      root.append(more);
    }
    root.append(bar.node);
  }
  function onBar(y) {
    from = clamp(gateIndexAt(S, y), 1, n);
    if (big) { big.at(y); sayA.textContent = 'From here'; sayB.textContent = whereWord(S, y); }
    for (const b of root.querySelectorAll('.sl-prac-spot')) b.classList.remove('on');
  }
  if (big || (PICK.layout === 'cards')) root.append(go);
  else if (bar) { go.textContent = 'Go'; go.classList.add('sl-pick-go-quiet'); root.append(go); if (bar.node.hidden) { go.hidden = true; root.querySelector('.sl-pick-more')?.addEventListener('click', () => { go.hidden = false; }); } }
  if (spots.length && (big || PICK.layout === 'cards')) requestAnimationFrame(() => pickSpot(0));
  else if (bar && spots[0]) bar.set(spots[0].y, true);
  return root;
}

const courseF = S => {
  const a = (S.gates[0] ? S.gates[0].y : 0) - 12, b = S.finish || (S.gates.length ? S.gates[S.gates.length - 1].y + 20 : a + 1);
  return { f: y => clamp((y - a) / (b - a), 0, 1), y: f => a + (b - a) * f };
};

function scrubBar(S, falls, onPick) {
  const F = courseF(S);
  const track = el('div', { class: 'sl-scrub-track' });
  const fill = el('div', { class: 'sl-scrub-fill' });
  const knob = el('div', { class: 'sl-scrub-knob' });
  track.append(fill);
  const ys = [...S.gates.filter(g => g.state === 2).map(g => g.y), ...falls.map(f => f.y), ...challengeSlips(S).map(q => q.y)];
  for (const y of ys) track.append(el('i', { class: 'sl-scrub-dot', style: `left:${(F.f(y) * 100).toFixed(1)}%` }));
  track.append(knob);
  const hit = el('div', { class: 'sl-scrub', role: 'slider', tabindex: '0', 'aria-label': 'Where to start', 'aria-valuemin': '0', 'aria-valuemax': '100' }, track);
  const mid = el('span', { class: 'sl-strip-say', text: 'Drag to any spot' });
  const key = el('div', { class: 'sl-strip-key' }, el('span', { text: 'Start' }), mid, el('span', { text: 'Finish' }));
  let drag = false;
  const gateSay = y => `Gate ${clamp(gateIndexAt(S, y), 1, S.gates.length)} of ${S.gates.length}`;
  let f = 0;
  const set = (y, quiet) => {
    if (!quiet && drag) { mid.textContent = gateSay(y); mid.classList.add('sl-strip-gate-on'); } f = F.f(y); knob.style.left = (f * 100).toFixed(2) + '%'; fill.style.width = (f * 100).toFixed(2) + '%'; hit.setAttribute('aria-valuenow', String(Math.round(f * 100))); if (!quiet) onPick(y); };
  const at = e => { const r = track.getBoundingClientRect(); return clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1); };
  hit.addEventListener('pointerdown', e => { drag = true; hit.setPointerCapture?.(e.pointerId); set(F.y(at(e))); e.preventDefault(); });
  hit.addEventListener('pointermove', e => { if (drag) set(F.y(at(e))); });
  const done = () => { drag = false; mid.textContent = 'Drag to any spot'; mid.classList.remove('sl-strip-gate-on'); };
  hit.addEventListener('pointerup', done);
  hit.addEventListener('pointercancel', done);
  hit.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 0.04 : e.key === 'ArrowLeft' ? -0.04 : 0; if (d) { set(F.y(clamp(f + d, 0, 1))); e.preventDefault(); } });
  return { node: el('div', { class: 'sl-scrub-box' }, hit, key), set };
}

function stripBar(S, falls, onPick) {
  const n = S.gates.length, W = 300, H = 34, pad = 14, xAt = f => pad + (W - 2 * pad) * f;
  const fOf = i => (n > 1 ? (i - 1) / (n - 1) : 0);
  const fY = y => { const i = gateIndexAt(S, y); const g = S.gates[i - 1], h = S.gates[i - 2]; if (!g) return 1; if (!h) return 0; return fOf(i - 1) + (fOf(i) - fOf(i - 1)) * clamp((y - h.y) / Math.max(1, g.y - h.y), 0, 1); };
  const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'sl-strip'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('preserveAspectRatio', 'none');
  const draw = (tag, at) => { const e = document.createElementNS(ns, tag); for (const [k, v] of Object.entries(at)) e.setAttribute(k, v); svg.append(e); return e; };
  draw('line', { x1: xAt(0), y1: H / 2, x2: xAt(1), y2: H / 2, class: 'sl-strip-line' });
  S.gates.forEach((g, i) => draw('line', { x1: xAt(fOf(i + 1)), x2: xAt(fOf(i + 1)), y1: H / 2 - 6, y2: H / 2 + 6, class: g.state === 2 ? 'sl-strip-miss' : 'sl-strip-gate' }));
  for (const f of falls) draw('circle', { cx: xAt(fY(f.y)), cy: H / 2, r: 4, class: 'sl-strip-fall' });
  for (const p of challengeSlips(S)) draw('circle', { cx: xAt(fY(p.y)), cy: H / 2, r: 3, class: 'sl-strip-fall' });
  const sig = S.mode === 'course' ? sigOf(S.course) : null, ty = sig && SPOT_THING[sig] ? thingY(S) : null;
  if (ty != null) draw('path', { d: `M${xAt(fY(ty))} ${H / 2 - 13} l5 6 h-10 z`, class: 'sl-strip-thing' });
  const range = el('input', { type: 'range', class: 'sl-strip-pick', min: '1', max: String(n), step: '1', value: '1', 'aria-label': 'Where to start' });
  range.addEventListener('input', () => { const g = S.gates[+range.value - 1]; onPick(g ? g.y - 1 : 0); });
  const key = el('div', { class: 'sl-strip-key' }, el('span', { text: 'Start' }), el('span', { class: 'sl-strip-say', text: 'Or drag to any spot' }), el('span', { text: 'Finish' }));
  const set = y => { range.value = String(clamp(gateIndexAt(S, y), 1, n)); };
  return { node: el('div', { class: 'sl-strip-box sl-pick-strip' }, el('div', { class: 'sl-strip-wrap' }, svg, range), key), set };
}
