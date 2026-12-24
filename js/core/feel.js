const tap = f => [f, 'tap'];
const app = f => [f, 'app'];

const ENDS = { win: app('success'), over: app('error'), invalid: app('warning') };

export const FEEL = {
  slalom: { ...ENDS, gate: app('light'), skijump: app('medium'), spill: app('heavy'), count: app('light'), countgo: app('medium'),
    animal: app('light') },
};

export const tapped = game => Object.keys(FEEL[game] || {}).filter(k => FEEL[game][k][1] === 'tap');
export const feelOf = (game, name) => ((FEEL[game] || {})[name] || [''])[0];
