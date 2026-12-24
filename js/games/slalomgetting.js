import { el } from '../core/util.js';
import { worldBring, worldReady, worldRest, worldShare } from './slalomworlds.js';

export const GETTING = {
  say: 700,
  line: 'Getting the course',
  none: 'This course isn’t on your phone yet. Connect once and it stays, even with no signal.',
};
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const own = n => { for (const t of ['pointerdown', 'pointermove', 'pointerup', 'touchstart']) n.addEventListener(t, e => e.stopPropagation(), { passive: true }); return n; };

export class Getting {
  constructor(wrap, on) {
    this.on = on; this.S = null; this.then = false; this.box = null; this.wrap = wrap;
    this.back = () => { if (this.lost) this.ask(); };
    if (typeof window !== 'undefined') window.addEventListener('online', this.back);
  }
  drop() { if (typeof window !== 'undefined') window.removeEventListener('online', this.back); this.clear(true); worldRest(null); }
  open(S) {
    this.clear(true);
    worldRest(S);
    if (!S.world) return;
    if (worldReady(S)) { worldBring(S); return; }
    this.S = S; this.then = false;
    this.cover();
    this.ask();
  }
  holds(S) { if (!this.S || this.S !== S) return false; this.then = true; return true; }
  get waits() { return !!this.S; }

  ask() {
    const S = this.S, at = now(); if (!S) return;
    this.lost = false;
    if (this.box) { this.box.classList.remove('none'); this.box.classList.toggle('say', false); }
    const tick = () => {
      if (this.S !== S || this.lost || !this.box) return;
      this.box.classList.toggle('say', now() - at > GETTING.say);
      this.bar.style.transform = `scaleX(${worldShare(S).toFixed(3)})`;
      this.timer = setTimeout(tick, 120);
    };
    clearTimeout(this.timer); tick();
    worldBring(S).then(ok => {
      if (this.S !== S) return;
      if (!ok) { this.lost = true; if (this.box) { this.box.classList.remove('say'); this.box.classList.add('none'); this.box.querySelector('.sl-getting-none').hidden = false; } return; }
      const go = this.then;
      this.on.draw();
      this.clear();
      if (go) this.on.count();
    });
  }
  cover() {
    const S = this.S;
    this.bar = el('b');
    const again = el('button', { type: 'button', class: 'sl-getting-again', text: 'Try again' }), list = el('button', { type: 'button', text: 'Courses' });
    again.addEventListener('click', () => this.ask()); list.addEventListener('click', () => this.on.courses());
    this.box = el('div', { class: 'sl-getting' },
      el('div', { class: 'sl-getting-say', role: 'status' }, el('span', { text: GETTING.line }), el('i', {}, this.bar)),
      el('div', { class: 'sl-getting-none', hidden: true }, el('h2', { text: this.on.name(S) }), el('p', { text: GETTING.none }), el('div', {}, own(list), own(again))));
    this.wrap.append(this.box);
  }
  clear(now = false) {
    clearTimeout(this.timer);
    const box = this.box; this.box = null; this.S = null; this.lost = false;
    if (!box) return;
    if (now) { box.remove(); return; }
    box.classList.remove('say', 'none'); box.classList.add('gone');
    setTimeout(() => box.remove(), 700);
  }
}
