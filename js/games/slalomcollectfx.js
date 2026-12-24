import { sound } from '../core/sound.js';
import { switches } from '../core/switches.js';
import { playing, singing } from './slalomsong.js';

export const COLLECT_FX = { level: 1, root: 74 };
const SCALE = [0, 2, 4, 7, 9];
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
let noiseBuf = null;

function out() { return switches.sounds ? sound.toyOut() : null; }
function tone(ac, dst, f, at, len, gain, type = 'sine') {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  o.connect(g); g.connect(dst); o.start(at); o.stop(at + len + 0.05);
}
function noise(ac, dst, at, len, gain, f0, f1) {
  if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.4, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; bp.type = 'bandpass'; bp.Q.value = 1.4;
  bp.frequency.setValueAtTime(f0, at); bp.frequency.exponentialRampToValueAtTime(f1, at + len);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  s.connect(bp); bp.connect(g); g.connect(dst); s.start(at); s.stop(at + len + 0.05);
}
function chime(ac, dst, m, at, gain) {
  const f = hz(m);
  tone(ac, dst, f, at, 1.4, gain);
  tone(ac, dst, f * 2.76, at, 0.5, gain * 0.35);
  tone(ac, dst, f * 5.4, at, 0.18, gain * 0.15);
}
export function takeSound(kind, chain = 1, pan = 0, quiet = false, climb = false) {
  const song = singing() ? playing() : null;
  if (song && (climb || kind === 'catch')) song.take(kind, chain, pan);
  const o = out();
  if (!o) return;
  try {
    const { ac } = o, at = ac.currentTime + 0.005, L = COLLECT_FX.level * (quiet ? 0.6 : 1);
    let dst = o.out;
    if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan * 0.6)); p.connect(o.out); dst = p; }
    const i = Math.max(0, chain - 1), step = Math.min(COLLECT_FX.root + SCALE[i % 5] + 12 * Math.floor(i / 5), COLLECT_FX.root + 24);
    if (climb && kind === 'ribbon' && !song) { const f = hz(step); tone(ac, dst, f, at, 0.45, 0.04 * L, 'triangle'); tone(ac, dst, f * 2, at, 0.2, 0.012 * L); }
    if (kind === 'ribbon') { noise(ac, dst, at, 0.16, 0.05 * L, 1800, 5200); if (!climb) tone(ac, dst, 2400 + Math.min(chain, 8) * 90, at + 0.02, 0.09, 0.025 * L); }
    else if (kind === 'catch' && !song) { [0, 4, 7].forEach((d, i) => chime(ac, dst, COLLECT_FX.root + d, at + i * 0.07, 0.04 * L)); }
  } catch {  }
}
