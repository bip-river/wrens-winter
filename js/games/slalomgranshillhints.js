import { el } from '../core/util.js';
import { store } from '../core/store.js';
import { tapClock } from './slalomtap.js';
import { bell } from './slalomsong.js';
import { cameDown, lipAt, onHill } from './slalomgranshill.js';

export const HILL = { on: 'new' };
try { const m = typeof location !== 'undefined' && ('').match(/[#&]hill=(new|off|always)/); if (m) HILL.on = m[1]; } catch {  }

const BEGUN = 'hill:begun', SKIED = 'hill:skied';
export const hillDue = (finished = 0, played = 0) => HILL.on === 'always' || (HILL.on === 'new' && !(finished > 0) && !(played > 0) && !store.get(SKIED, false) && (store.get(BEGUN, false) || !store.get('flow:coached', false)));
export const hillBegun = () => { if (!store.get(BEGUN, false)) store.set(BEGUN, true); };
export const hillSkied = () => store.set(SKIED, true);
export const hillBell = () => { try { [0, 4, 7, 11].forEach((s, i) => bell(s, { vel: 0.36 - 0.03 * i, after: 0.1 * i, pan: 0.12 * i - 0.18 })); } catch {  } };

export const WANTS = { tap: [1.05, 1.3], flick: [0.55, 0.85] };
export function hintAt(S) {
  if (!cameDown(S) || !S.started || S.ended || S.down > 0) return null;
  const W = S.world, H = W.hill, q = W.tap, T = S.tr, up = onHill(S);
  if (q && q.quiet && q.t == null && !(S.air > 0)) { const t = tapClock(S, q); if (t > -(up ? WANTS.tap[H.missed ? 1 : 0] : q.early) && t <= q.late) return 'tap'; }
  if (!up) return null;
  const e = H.drift ? S.time - H.drift : (S.y - lipAt(S.x)) / Math.max(30, S.speed);
  if ((T && (T.cur || T.flight.length)) || H.early != null) return null;
  return e > -WANTS.flick[0] && e < WANTS.flick[1] ? 'flick' : null;
}

export class HillHints {
  constructor(game, S) {
    this.game = game; this.S = S; this.kind = null; hillBegun();
    const dot = (...in_) => el('div', { class: 'slh-dot' }, ...in_);
    this.tap = el('div', { class: 'slh slh-tap', role: 'img', 'aria-label': 'Tap to leap' }, el('i', { class: 'slh-ring' }), el('i', { class: 'slh-ring b' }), dot());
    this.flick = el('div', { class: 'slh slh-flick', role: 'img', 'aria-label': 'Flick up to spin' }, el('i', { class: 'slh-up' }), el('i', { class: 'slh-up b' }), el('i', { class: 'slh-up c' }), el('div', { class: 'slh-go' }, el('i', { class: 'slh-tail' }), dot()));
    game.wrap.append(this.tap, this.flick);
  }
  show(lead) {
    const S = this.S, kind = this.game.loop.held ? this.kind : hintAt(S), h = this.game.h, d = this.game.drag;
    if (lead && lead.n) lead.n.classList.toggle('under', !!kind);
    if (kind === this.kind) return; this.kind = kind;
    if (kind) { const base = Math.round(h * 0.75), y = d && d.y != null && Math.abs(d.y - base) < 92 ? Math.min(base, d.y) - 104 : base; this[kind].style.top = y + 'px'; }
    this.tap.classList.toggle('on', kind === 'tap'); this.tap.classList.toggle('again', onHill(S) && S.world.hill.missed > 0 && kind === 'tap'); this.flick.classList.toggle('on', kind === 'flick');
  }
  drop() { this.show(null); for (const n of [this.tap, this.flick]) { n.classList.remove('on'); setTimeout(() => n.remove(), 400); } }
}
