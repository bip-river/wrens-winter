
export const dice = seed => { let a = (seed * 2654435761) >>> 0 || 1; const f = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; for (let i = 0; i < 4; i++) f(); return f; };

export const luckOf = S => (S && S.world && S.world.luck) || 0;
export function draws(S, name) {
  const luck = typeof S === 'number' ? S : luckOf(S); if (!luck) return null;
  let k = 7; for (let i = 0; i < name.length; i++) k = (k * 31 + name.charCodeAt(i)) % 9973;
  const r = dice(luck * 13 + k * 7919);
  return Object.assign(r, {
    near: (v, d) => v + (2 * r() - 1) * d,
    of: L => L[Math.floor(r() * L.length)],
    odds: L => { let s = L.reduce((a, q) => a + q[0], 0) * r(); for (const q of L) if ((s -= q[0]) <= 0) return q[1]; return L[0][1]; },
    mix: L => { const o = L.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; },
  });
}
