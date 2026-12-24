import { el } from '../core/util.js';
import { likeOf, weekdayName } from './slalomhill.js';
import { runMarkSvg } from './slalomclear.js';
import { weekOf } from './slalomscore.js';
import * as CARD from './slalomcards.js';

const WORD = ['skied', 'bronze', 'silver', 'gold', 'Diamond'];
export function weekRow(week, today, at = 1) {
  const row = el('div', { class: 'fin-week', role: 'img' }), say = [];
  row.style.setProperty('--at', at.toFixed(2) + 's');
  for (const d of weekOf(today)) {
    const m = week[d], n = el('span', { class: 'fin-day' + (d === today ? ' today' : '') + (d > today ? ' ahead' : m == null ? ' none' : m ? ' medal' : ' skied') }), art = el('i');
    if (m) art.innerHTML = m === 4 ? CARD.diamondSvg(26) : CARD.medalSvg(m, 26);
    else if (d > today) art.innerHTML = runMarkSvg(likeOf(d), 17);
    n.append(art, el('small', { text: weekdayName(d)[0] }));
    if (m != null) say.push(`${weekdayName(d)} ${WORD[m]}`);
    row.append(n);
  }
  row.setAttribute('aria-label', 'This week: ' + (say.join(', ') || 'none skied yet'));
  return row;
}
