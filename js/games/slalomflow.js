import { el } from '../core/util.js';

export const FLOW_V1 = { start: 'card', finish: 'card', after: 'same', cue: 'off', cueRuns: 3, details: 'tap', look: 'hud', teach: 'off', teachIn: 'all', coach: false, chrome: 'bars', lead: 0, point: 'none', pin: 'clock', ui: 'glass', house: 'on', board: 'on', medals: 'on', talk: 'all', season: 'off' };
export const FLOW_HUD = { start: 'hud', finish: 'hud', after: 'none', cue: 'ahead', cueRuns: 3, details: 'score', look: 'race', teach: 'show', teachIn: 'courses', coach: true, chrome: 'full', lead: 1.2, point: 'spot', pin: 'snow', ui: 'bare', house: 'off', board: 'off', medals: 'off', talk: 'special', season: 'stats' };
export const RACE = { start: null, fin: null, open: null };
export const TEACH = { look: 'thread', words: 'none', ring: false, draw: 0.6, past: 12, gates: 2, lead: 0.8, again: true, off: 7 };
export const TEACH_LOOKS = ['thread', 'glow', 'tracks', 'ghost', 'arrows'];
export function setTeach(o = {}) { for (const k of Object.keys(o)) if (k in TEACH) TEACH[k] = o[k]; }
export const readSecs = text => 1.4 + 0.3 * String(text).split(/\s+/).length;
export const FLOW = { ...FLOW_HUD };
export function setFlow(o = {}) { for (const k of Object.keys(o)) if (k in FLOW_V1) FLOW[k] = o[k]; }

const CUES = [
  [/^A snow bridge/, () => 'Snow bridge: cross it in the middle'],
  [/^Two ways over/, () => 'Ramp or ford: the small ramp is quicker'],
  [/^Two ways on/, () => 'Two ways: between the old trees is quicker'],
  [/^Deep needles/, () => 'Deep needles: swing out wide through them'],
  [/^The narrow ramp/, () => 'Eagle: line up, then tap to ride'],
  [/^An old wall/, () => 'Old wall: tap to leap it'],
  [/^(The highest wall|Big, round turns|Deep, soft snow)/, () => null],
  [/^The bull knows/, () => 'Elk: stay in among them, and turn when they turn'],
  [/^The creek, and/, () => 'Creek: tap at the edge to leap it with the elk'],
  [/^Two ways on: the frosted/, () => 'Two ways: after the bull, between the trees, is quicker'],
  [/^Snow that nobody/, () => null],
  [/^The riders knock snow/, () => 'Falling snow: keep close to the inside flags'],
  [/^Between the lanterns/, () => 'Ramp: jump onto the roof, then tap at its end to leap'],
  [/^The snow behind the snowcat/, () => 'Fresh snow: keep to it and you go faster'],
  [/^(A birch, bowed|The leaves hang)/, () => 'Bowed birch: ski through its gold leaves'],
  [/^A fallen birch/, () => 'Fallen birch: tap to jump up on it'],
  [/^Ride high up the bank, along its rim/, () => null],
  [/^Two ways to the shore/, () => 'Two ways: leap the gap, or go round'],
  [/^Snow ghosts/, () => 'Snow ghosts: turn wide just past them'],
  [/^The lip/, () => 'The lip: a tall plume flies you further'],
  [/^The bowl/, () => 'No gates here: three great turns'],
  [/^A pillow/, () => 'Pillow: ease off over its top'],
  [/^The wedge under/, () => 'Red wedge: ski over it, free a log'],
  [/^The blue ice/, () => 'Flume: the blue ice is the fast way'],
  [/^(Come to a rut|Round the mill)/, () => null],
  [/^Lean for the next pillow/, () => 'Pillow: come down on its middle, tap as it springs'],
  [/^The great pillow/, () => 'Great pillow: wait for it, then tap'],
  [/^Follow the marten/, () => 'Two ways: three small pillows, or two big ones'],
  [/^A giant, in a bowl/, () => 'Giant: ride close round it, and off you go faster'],
  [/^A hollow giant/, () => 'Hollow giant: straight through is quicker'],
  [/^A fallen giant/, () => 'Fallen giant: through the door in the middle'],
  [/^A giant lying/, () => 'Giant: tap to jump up on to its back'],
  [/^You’re up on the giant/, () => 'Ride its back, and leap off its roots'],
  [/^The trees are letting/, () => 'Falling snow: go round each dark shadow'],
  [/^A pillar of stone/, () => 'Pillar: go by close and the boulder smashes it'],
  [/^A low arch/, () => 'Low arch: you fit under it, the boulder doesn’t'],
  [/^The canyon narrows/, () => 'The gap: keep to the middle, off the rock'],
  [/^The canyon ends/, () => 'The edge: straight off it, and fly'],
  [/^A smoke hole/, () => 'Smoke hole: over it as it blows, then lean to the landing'],
  [/^The train is coming/, () => 'Train: tap at the edge to drop onto its roof'],
  [/^The snow bank beside/, () => 'Snow bank: ride up it, and tap at its edge'],
  [/^(Tap near the end of the roof|Ice hatches|A stove pipe|Up the coal|Lean towards the spruce|Ski on beside)/, () => null],
  [/^A wall of snow/, () => 'Wall of snow: ride up it, higher is faster'],
  [/^A great wall of snow/, () => 'Great wall: stay high, just under the hay'],
  [/^A roll of snow/, () => 'Roll of snow: fly off it, turning for the gate'],
  [/^Up on this wall/, () => null],
  [/^Ski close by the lamp/, () => 'Lamp: ski close by, and your torch lights it'],
  [/^A wall of rock/, () => 'Two ways: deep snow down one side'],
  [/^The last rise/, () => null],
  [/^The crest narrows and kicks up/, () => 'The cloud: off the very top of the lip, and you fly over it'],
  [/^One ski wide/, () => 'One ski wide: keep to the very top'],
  [/^(The crest runs through|The night side|The morning side)/, () => null],
  [/^Stay on the sunny front/, () => 'Wave: stay on its sunny front'],
  [/^The ice tips to your side/, () => 'It tips to your side: out and back, before the water'],
  [/^Cross each crack head-on/, () => 'Crack: turn to cross it head-on'],
  [/^The flags drift/, () => 'Drifting flags: aim for where they’ll be'],
  [/^The river carries you/, () => 'River: it carries you, so lean against it'],
  [/^Tap at the top of the ramp/, () => 'Ramp: tap at its top, and the kite lifts you'],
  [/^(Your thumb flies the kite|Slide down and the kite|The best wind blows|Tap once more)/, () => null],
  [/^The snow ends here/, () => 'The edge: tap to leap to the next patch'],
  [/^The last patch of snow/, () => 'The last patch: tap to leap on, and hold on'],
  [/^(It’s sliding|Your patch melts)/, () => 'Your patch melts: gather the snow left in the shade'],
  [/^A brook, and a bank/, () => 'Brook: go straight over it'],
  [/^It went without you/, () => 'Your patch is waiting: ski up onto it'],
  [/^The trees knock each other down/, () => 'Tree lit gold: tap to jump it'],
  [/^The river is about to rise/, () => 'River: out to the bank, then cross behind the wave'],
  [/^Blue flags are/, () => 'Blue flags: your friend goes there, so go the other way'],
  [/^One flag of each/, () => null],
  [/^Fly off the wall/, () => 'Halfpipe: up the wall, and out between the flags'],
  [/^Follow the apples/, () => 'Apples: follow the row with your thumb'],
  [/^(The oldest tree of all|An old orchard terrace)/, () => null],
  [/^A halfpipe/, () => 'Halfpipe: swing up a wall and fly off its top'],
  [/^A sideways gate/, () => 'Sideways gate: cross between the flags'],
  [/^Your turn broke the slope/, () => 'It’s coming: clean turns keep you ahead'],
  [/^The slope runs down with you/, () => 'Broken slope: pick your side early'],
  [/^Ski on the blue ice/, () => 'Hot pools: ride the blue ice beside them'],
  [/^Ride low round the side of the bowl/, () => 'Bowl: low and fast, just above the water'],
  [/^Straight over the top/, () => 'Geyser: over the top, then the deep blue'],
  [/^(On the water, keep|Cross its top on the side|Stay over the deep blue)/, () => null],
  [/^Turn on the crests/, () => 'Folds: turn on the crests'],
  [/^Swing wide where/, () => 'Crack: be straight before it closes'],
  [/^The great leap/, () => 'Great leap: tap at the lip'],
  [/^This bend is too steep/, () => 'Slide: throw your thumb right across'],
  [/^Rock on both sides/, () => 'Rock: keep off it, and keep the sled still'],
  [/^(Dark ice|The long blue face|The black stones|Camp is)/, () => null],
  [/^Turn hard on the fat drift/, () => 'Fat drift: turn hard, and it slides away'],
  [/^Turn softly here/, () => 'Rippled snow: turn softly'],
  [/^A squall/, () => 'Gust: the blowing snow pushes you, so aim into it'],
  [/far across the hill/, () => 'Far gate: start turning early'],
  [/^A pond/, s => (/be on your line/.test(s) ? 'Pond: be on your line before the water' : 'Pond: finish turning before the water')],
  [/^Slush/, () => 'Slush: steer smooth and round'],
  [/^A flat/, () => 'Flat: flick left, right, left to skate'],
  [/^The wall/, () => 'Steep wall: turn early'],
  [/off-camber/, () => 'Sidehill: come in high, turn early'],
  [/^A creek/, () => 'Creek: cross on the narrow bridge'],
  [/^Line up with the ramp/, () => 'Ramp: line up before it'],
  [/^A roll/, () => 'Roll: point at the next gate before the top'],
  [/^A cornice/, () => 'Cornice: point at the next gate'],
  [/^A ridge/, () => 'Ridge: stay in the middle'],
  [/three-way fork/, () => 'Fork: the middle way is quickest'],
  [/lift tower/, () => 'Lift tower: swing wide'],
  [/^On the ice/, () => 'Ice: start each turn early'],
  [/^A hut, with snow/, () => 'Roof: up the drift, along the top, and off the front'],
  [/^A herd/, () => 'Elk: stay between them, behind the bull'],
  [/^Deep powder/, () => 'Powder: big, round turns carry you faster'],
  [/ramp is angled/, () => 'Angled ramp: come in the way it points'],
  [/straight at the ramp/, () => 'Ramp: go straight at it'],
  [/crest/, () => 'Crest: drift the way its sign points before the top'],
  [/narrow lane/, () => 'Narrow lane: steer gently'],
  [/^Moguls/, () => 'Moguls: turn in the dips'],
  [/split by trees/, () => 'Split gate: the narrow side is quicker'],
  [/bank/, () => 'Bank: swing wide and ride it'],
  [/^Pass the next flag on its/, () => 'One flag: pass where it points'],
];
export function cueOf(words) {
  if (!words) return null;
  for (const [re, f] of CUES) if (re.test(words)) return f(words);
  return null;
}

export function makeHud(parent) {
  const root = el('div', { class: 'sl-hud', 'aria-live': 'polite' });
  const cue = el('div', { class: 'sl-hud-cue' });
  const mid = el('div', { class: 'sl-hud-mid' });
  const pills = el('div', { class: 'sl-hud-pills' });
  const notes = el('div', { class: 'sl-hud-notes' });
  const pinLayer = el('div', { class: 'sl-hud-pins' });
  root.append(cue, mid, pills, notes, pinLayer);
  let pinned = [];
  parent.append(root);
  let cueT = 0, cueUntil = 0;
  const pill = (p, i) => {
    const b = el('button', { type: 'button', class: 'sl-hud-pill' + (p.primary ? ' primary' : '') + (p.quiet ? ' quiet' : '') }, p.label);
    for (const t of ['pointerdown', 'pointermove', 'pointerup', 'touchstart']) b.addEventListener(t, e => e.stopPropagation(), { passive: true });
    b.addEventListener('click', () => p.onTap());
    b.style.setProperty('--i', i);
    return b;
  };
  return {
    root,
    start({ name, goal, note, how, race, coach }) {
      root.className = 'sl-hud on start' + (race ? ' race' : '');
      const bits = name ? [el('div', { class: 'sl-hud-name', text: name })] : [];
      if (goal) bits.push(el('div', { class: 'sl-hud-goal', text: goal }));
      if (note) bits.push(el('div', { class: 'sl-hud-note', text: note }));
      if (how) bits.push(el('div', { class: 'sl-hud-how', text: how }));
      if (coach) bits.push(coachThumb());
      mid.replaceChildren(...bits);
      pills.replaceChildren();
    },
    finish({ time, vs, vsCls, medal, head, next, how, list, onTime, race }) {
      root.className = 'sl-hud on finish' + (race ? ' race' : '');
      for (const n of notes.children) n.classList.add('out');
      for (const p of pinned) p.until = 0;
      if (race) { mid.replaceChildren(...(how ? [el('div', { class: 'sl-hud-how', text: how })] : [])); pills.replaceChildren(...list.map(pill)); return; }
      const t = el(onTime ? 'button' : 'div', { class: 'sl-hud-time', text: time });
      if (onTime) {
        t.type = 'button';
        t.setAttribute('aria-label', `${time}. Details`);
        for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'touchstart']) t.addEventListener(ev, e => e.stopPropagation(), { passive: true });
        t.addEventListener('click', onTime);
      }
      const bits = [];
      if (medal) bits.push(el('div', { class: 'sl-hud-medal' }, el('span', { class: 'sl-ldisc m' + medal })));
      if (head) bits.push(el('div', { class: 'sl-hud-head', text: head }));
      bits.push(t);
      if (vs) bits.push(el('div', { class: 'sl-hud-vs ' + (vsCls || ''), text: vs }));
      if (next) bits.push(el('div', { class: 'sl-hud-next', text: next }));
      if (how) bits.push(el('div', { class: 'sl-hud-how', text: how }));
      mid.replaceChildren(...bits);
      pills.replaceChildren(...list.map(pill));
    },
    cue(text, secs = 2.8, slow = false) {
      clearTimeout(cueT);
      for (const n of notes.children) n.classList.add('out');
      cueUntil = Date.now() + secs * 1000;
      cue.textContent = text;
      cue.classList.toggle('slow', slow);
      cue.classList.remove('on'); void cue.offsetWidth; cue.classList.add('on');
      cueT = setTimeout(() => cue.classList.remove('on'), secs * 1000);
    },
    clear(keepCue = false) {
      root.className = 'sl-hud';
      mid.replaceChildren();
      pills.replaceChildren();
      if (!keepCue) { clearTimeout(cueT); cue.classList.remove('on'); cueUntil = 0; }
    },
    note(text, tone = 'good', secs = 2.6) {
      const wait = cueUntil - Date.now();
      if (wait > 0) { setTimeout(() => this.note(text, tone, secs), wait + 150); return; }
      const n = el('div', { class: 'sl-ping ' + tone, text });
      notes.append(n);
      while (notes.children.length > 2) notes.firstElementChild.remove();
      setTimeout(() => { n.classList.add('out'); setTimeout(() => n.remove(), 400); }, secs * 1000);
    },
    pin(text, kind, at, secs = 2.4) {
      const n = el('div', { class: 'sl-pin ' + kind }, el('span', { text }));
      pinLayer.append(n);
      const p = { n, at, until: Date.now() + secs * 1000 };
      pinned.push(p);
      if (kind === 'sign') for (const q of pinned) if (q !== p && q.n.classList.contains('sign')) q.until = 0;
      return p;
    },
    place(project) {
      const now = Date.now();
      pinned = pinned.filter(p => {
        const q = project(p.at.x, p.at.y);
        const gone = now > p.until || !q || q.y < -40;
        if (gone) { if (!p.out) { p.out = true; p.n.classList.add('out'); setTimeout(() => p.n.remove(), 400); } return false; }
        p.n.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px)`;
        if (p.sw == null) p.sw = p.n.firstChild.offsetWidth || 160;
        const side = q.x + 40 + p.sw <= q.w - 8 ? '' : q.x - 40 - p.sw >= 8 ? 'left' : 'under';
        if (p.side !== side) { p.n.classList.remove('left', 'under'); if (side) p.n.classList.add(side); p.side = side; }
        return true;
      });
    },
    unpin() { for (const p of pinned) p.n.remove(); pinned = []; },
    get up() { return root.classList.contains('on'); },
  };
}

export function coachThumb() {
  const d = el('div', { class: 'sl-coach', 'aria-label': 'Slide your thumb left and right to steer', role: 'img' });
  d.innerHTML = '<div class="slc-track"></div><i class="slc-chev l"></i><i class="slc-chev r"></i>'
    + '<div class="slc-x"><div class="slc-y"><div class="slc-dot"><span class="slc-ring"></span></div></div></div>';
  return d;
}
