export const TIDY_READ = {
  count: 'cut', words: 'auto', goals: 'next', bar: 'hide', tools: 'courses', mapcard: 'start', open: 'short', daily: 'short', fin: 'short',
  title: 'honest', ladder: 'next', marks: 'fresh', practice: 'button', tip: 'cut',
  primary: 'red', second: 'raised', info: 'flat', toolbar: 'tabs', seg: 'knob', sheet: 'solid',
  say: 'plain',
};
export const TIDY = { ...TIDY_READ };

export function tidyClasses() {
  if (typeof document === 'undefined') return;
  const h = document.documentElement;
  for (const c of [...h.classList]) if (c.startsWith('td-')) h.classList.remove(c);
  for (const [k, v] of Object.entries(TIDY)) h.classList.add(`td-${k}-${v}`);
}
export function setTidy(o = {}) {
  for (const k of Object.keys(o)) if (k in TIDY_READ) TIDY[k] = o[k];
  tidyClasses();
}

export const WORDS = {
  paused: ['The skier is waiting.', 'Tap GO when you’re ready.'],
  practiceCard: ['Nothing counts here: no medal, no best time.', 'Practice run: your time won’t count, so try things.'],
  practicePick: ['Pick a part. You start just above it, already moving. No medal, nothing counts.', 'Pick a part to try again. You start just above it, already moving. Practice runs don’t count.'],
  practiceDone: ['Practice done', 'Practice done'],
  practiceMade: [(m, of) => `${m} of ${of} gates made.`, (m, of) => (m === of ? `You made all ${of} gates!` : `You made ${m} of ${of} gates.`)],
  firstHere: ['Your first time here', 'Your first time down this course'],
  firstTitle: [null, 'First run done!'],
  away: [g => `${g} s faster`, g => `${g} s away`],
  fastEnough: ['Fast enough: now every gate', 'Fast enough! Now make every gate'],
  fastEnoughClean: ['Fast enough: now every gate, no falls', 'Fast enough! Now every gate, no falls'],
  fastEnoughSpeed: ['Fast enough: now at full game speed', 'Fast enough! Now at full game speed'],
  challengeNext: [c => `Challenge: ${c}.`, c => `Next: ${c}.`],
  bankCount: [(n, of) => `You rode ${n} of ${of}.`, (n, of) => (n ? `You rode ${n} of ${of}.` : `You rode none of the ${of}.`)],
  allDone: ['Everything here is done. Beat your best.', 'You’ve won everything here. Now beat your best.'],
  nextGates: [(n, s) => `Next: every gate. You missed ${n}${s ? ` (+${s} s)` : ''}.`, (n, s) => `Next: make every gate. You missed ${n}${s ? ` (+${s} s)` : ''}.`],
  nextNoFalls: ['Next: a run with no falls.', 'Next: a run with no falls.'],
  nextGoldClean: ['Next: gold. You were fast enough, so do it again with every gate.', 'You were fast enough for gold! Do it again with every gate to win it.'],
  nextClose: [(m, g) => `Next: ${m.toLowerCase()}, ${g} s faster.`, (m, g) => `So close: ${g} s from ${m === 'Diamond' ? m : m.toLowerCase()}.`],
  runOver: ['Run over', 'Run done'],
  openFirst: ['Your first run here', 'Your first run here'],
  chances: [n => `${n} chances: a missed gate or a fall uses one.`, n => `You get ${n} chances. Each missed gate or fall uses one.`],
  sank: ['Too slow, so you sank.', 'You sank: too slow onto the water.'],
  hintNote: ['The way through the next gates. Hint holds the run and tells you more.', 'Shows you the way through the next gates. Tap Hint to stop and read more.'],
  speedNote: ['Slower, from your next run. Diamond needs 100%.', 'Slow the game down, from your next run. Diamond needs 100%.'],
};
export function say(key, ...args) {
  const w = WORDS[key];
  if (!w) return '';
  const pick = TIDY.say === 'plain' && w[1] != null ? w[1] : w[0];
  return typeof pick === 'function' ? pick(...args) : pick;
}
