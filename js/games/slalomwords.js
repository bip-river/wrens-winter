export const WORDS = {
  practiceCard: 'Practice run: your time won’t count, so try things.',
  practicePick: 'Pick a part to try again. You start just above it, already moving. Practice runs don’t count.',
  practiceDone: 'Practice done',
  practiceMade: (m, of) => (m === of ? `You made all ${of} gates!` : `You made ${m} of ${of} gates.`),
  away: g => `${g} s away`,
  fastEnough: 'Fast enough! Now make every gate',
  fastEnoughClean: 'Fast enough! Now every gate, no falls',
  fastEnoughSpeed: 'Fast enough! Now at full game speed',
  challengeNext: c => `Next: ${c}.`,
  allDone: 'You’ve won everything here. Now beat your best.',
  nextGates: (n, s) => `Next: make every gate. You missed ${n}${s ? ` (+${s} s)` : ''}.`,
  nextNoFalls: 'Next: a run with no falls.',
  nextGoldClean: 'You were fast enough for gold! Do it again with every gate to win it.',
  nextClose: (m, g) => `So close: ${g} s from ${m === 'Diamond' ? m : m.toLowerCase()}.`,
};
export function say(key, ...args) {
  const w = WORDS[key];
  return typeof w === 'function' ? w(...args) : w;
}
