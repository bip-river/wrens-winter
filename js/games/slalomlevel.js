export const LEVELS = {
  green: { back: 1, carve: 1, from: 0.6, skid: 1, pole: 0.04, land: 0, sunk: null },
  blue: { back: 0.35, carve: 0.8, from: 0.6, skid: 1.5, pole: 0.07, land: 0.08, sunk: null },
  black: { back: 0.12, carve: 0.5, from: 0.6, skid: 2.6, pole: 0.14, land: 0.2, crash: true, sunk: 0.6 },
  double: { back: 0.1, carve: 0.45, from: 0.6, skid: 3.2, pole: 0.18, land: 0.26, crash: true, sunk: 0.55 },
  back: { back: 0.2, carve: 0.6, from: 0.6, skid: 2, pole: 0.14, land: 0.2, crash: true, sunk: 0.55 },
};
export const CARVE = { lo: 40, hi: 120 };
export const setLevel = (id, o) => Object.assign(LEVELS[id], o);
export const levelOf = S => LEVELS[S.level] || null;

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export function levelPush(S, top) {
  const D = levelOf(S);
  if (!D || S.speed < D.from * top) return 1;
  const k = clamp(((S.turnA || 0) - CARVE.lo) / (CARVE.hi - CARVE.lo), 0, 1) * (1 - clamp((S.pivot || 0) / 0.25, 0, 1));
  return D.back + (D.carve - D.back) * k;
}
export const levelSkid = S => (levelOf(S) || { skid: 1 }).skid;
export const levelLand = S => (levelOf(S) || { land: 0 }).land;
export const NEAR = 1.4, SHORT = 12;
export const levelCrash = S => !!(levelOf(S) || {}).crash;
export const levelSunk = S => (levelOf(S) || { sunk: null }).sunk;
