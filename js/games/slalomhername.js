export const NAME = { name: 'Wren', title: 'Wren\u2019s Winter', form: 'over' };
export const FORMS = ['over', 'alone'];
export function setName(o = {}) {
  if (typeof o.name === 'string') NAME.name = o.name.trim().slice(0, 16);
  if (typeof o.title === 'string') NAME.title = o.title.trim().replace(/'/g, '\u2019').slice(0, 30);
  if (FORMS.includes(o.form)) NAME.form = o.form;
  return NAME;
}
export function titleLines(n = NAME) {
  if (!n.name) return ['SLALOM', ''];
  if (!n.title) return [n.name.toUpperCase(), n.form === 'over' ? 'SLALOM' : ''];
  const t = n.title.toUpperCase();
  if (n.form === 'alone') return [t, ''];
  const i = t.indexOf(' ');
  return i < 0 ? [t, ''] : [t.slice(0, i), t.slice(i + 1)];
}
try {
  const h = typeof location !== 'undefined' ? decodeURIComponent('') : '';
  if (h.startsWith('#name=')) setName(JSON.parse(h.slice(6)));
} catch {  }

export const hers = (n = NAME.name) => n ? n + (/s$/i.test(n) ? '\u2019' : '\u2019s') : '';
export const finaleSay = (season, n = NAME.name) => `That was ${n ? hers(n) : 'the'} last run of Season ${season}.`;
export const appName = (n = NAME.name, t = NAME.title) => n ? (t || `${n}: Slalom`) : 'Slalom';
