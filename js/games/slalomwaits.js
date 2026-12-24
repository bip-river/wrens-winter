const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const hump = (e, a, b, c, d) => ease((e - a) / (b - a)) * (1 - ease((e - c) / (d - c)));
const S = Math.sin, PI = Math.PI;
export const WAITS = {
  shift: [2.6, (e, d) => { const k = hump(e, 0, 0.6, 0.9, 1.5) - 0.8 * hump(e, 1.1, 1.7, 1.9, 2.6); return { x: 0.55 * k * d, turn: 0.09 * k * d, look: -0.12 * k * d }; }],
  slide: [2.4, e => { const k = hump(e, 0, 0.3, 1.8, 2.4), w = S(e * PI * 2 * 0.95); return { skis: [0.75 * w * k, -0.75 * w * k], x: 0.12 * w * k, look: 0.12 * k }; }],
  plant: [2.1, (e, d) => { const up = hump(e, 0, 0.28, 0.42, 0.6) + hump(e, 0.75, 1, 1.12, 1.3); return { look: -0.32 * d * hump(e, 0, 0.3, 1.4, 2), turn: -0.05 * d * up, hand: { side: d, k: hump(e, 0, 0.2, 1.5, 2.1), x: 2.15, y: 1.6 - 0.55 * up, px: 3, py: 3.4 - 1.5 * up }, tap: [0.6, 1.3].map(t => (e - t) / 0.5), tapSide: d }; }],
  brush: [2.7, (e, d) => { const k = hump(e, 0, 0.5, 1.9, 2.5), w = S((e - 0.5) * PI * 2 * 1.5) * hump(e, 0.45, 0.6, 1.7, 1.9); return { look: 0.75 * d * k, turn: 0.1 * d * k, hand: { side: d, k, x: -1.05 + 0.4 * w, y: 0.75 + 0.35 * w, px: 1.7, py: 4.2 }, dust: (e - 0.55) / 1.7, dustSide: -d }; }],
  goggles: [2.2, (e, d) => { const k = hump(e, 0, 0.45, 1.3, 1.9), w = S(e * PI * 2 * 2) * hump(e, 0.5, 0.65, 0.95, 1.1); return { look: 0.1 * w - 0.06 * d * k, bob: 0.3 * k, hand: { side: d, k, x: 0.62 + 0.08 * w, y: 1.95, px: 2.5, py: 4.6 } }; }],
  around: [3.6, (e, d) => { const a = hump(e, 0, 0.6, 1.1, 1.7), b = hump(e, 1.4, 2.1, 2.6, 3.4); return { look: (1.15 * a - 0.95 * b) * d, turn: (0.2 * a - 0.16 * b) * d }; }],
  ready: [2, e => { const k = hump(e, 0, 0.45, 0.7, 1.1) + 0.6 * hump(e, 1, 1.3, 1.45, 1.9); return { bob: 0.9 * k, look: 0 }; }],
};
const NAMES = Object.keys(WAITS);
export const WAIT_LOOK = { rest: 1 };

export class Waiting {
  constructor(seed = Math.random()) { this.seed = Math.floor(seed * 1e6) + 1; this.next = null; this.now = null; this.last = []; }
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return (this.seed - 1) / 2147483646; }
  at(t, from) {
    if (t < from) return null;
    if (this.next == null) this.next = from + 0.5;
    if (!this.now && t >= this.next) {
      const pool = NAMES.filter(n => !this.last.includes(n)), kind = pool[Math.floor(this.rnd() * pool.length)];
      this.last = [...this.last, kind].slice(-3);
      this.now = { kind, at: t, side: this.rnd() < 0.5 ? -1 : 1 };
    }
    if (!this.now) return null;
    const [long, pose] = WAITS[this.now.kind], e = t - this.now.at;
    if (e >= long) { this.now = null; this.next = t + (1.3 + this.rnd() * 2.2) * WAIT_LOOK.rest; return null; }
    return pose(e, this.now.side);
  }
}
