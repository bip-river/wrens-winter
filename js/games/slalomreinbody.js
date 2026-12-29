import { build } from './slalomhorsebody.js';
import { SHE } from './slalomelkbody.js';

const whole = more => ({ ...Object.fromEntries('pelvis loin chest neck neck2 head jaw t sc hu ra ca ho fe ti mt ft'.split(' ').map(b => [b, [1, 1, 1]])), ...more });
const PARTS = { pelvis: [0.90, 0.92, 1.04], loin: [0.90, 0.94, 1.06], chest: [0.90, 0.94, 1.02], neck: [0.84, 0.92, 1.0], neck2: [0.80, 0.88, 1.0], head: [0.80, 0.84, 0.98], jaw: [0.80, 0.84, 0.98], ear: [0.62, 0.55, 0.9], t: [0.8, 0.8, 0.9],
  sc: [0.86, 0.90, 0.98], hu: [0.86, 0.86, 1.0], ra: [0.90, 0.80, 1.12], ca: [1.0, 0.74, 1.2], ho: [1.25, 0.84, 1.45], fe: [0.88, 0.88, 1.0], ti: [0.88, 0.82, 1.05], mt: [0.96, 0.78, 1.15], ft: [1.2, 0.84, 1.45] };
const OF = { at: SHE, tall: 1.34, low: 1.6, poise: [-0.42, 0.20], nose: [0.985, 1.11, 0], lift: 1.2, stream: 0.4, splay: 0.6 };
export const REIN = build({ ...OF, size: 0.80, hip: 0.735, reach: 0.80, stands: [0.27, 0.095, -0.30, 0.13], parts: whole(PARTS) });
const YOUNG = 0.74, LEGS = new Set('ra ca mt ti'.split(' '));
export const YEARLING = build({ ...OF, size: 0.80 * YOUNG, hip: 0.735 * (YOUNG + 0.035), reach: 0.80 * (YOUNG + 0.03), stands: [0.27, 0.095, -0.30, 0.13].map(v => v * YOUNG), parts: whole(Object.fromEntries(Object.entries(PARTS).map(([b, v]) => [b, v.map((q, e) => q * (b === 'head' || b === 'jaw' || b === 'ear' ? YOUNG + 0.08 : LEGS.has(b) && e === 1 ? YOUNG + 0.06 : YOUNG))]))) });
