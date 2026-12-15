// Short previews on the home page. The events and showcase pages hold the detail.
import { esc, emphasise } from '../lib.mjs';
import { inline } from '../content.mjs';
import { copy, workshops } from './data.mjs';
import { alsoTiles, arrow, dayMonth, icon, photoImg, runMap, showcase } from './parts.mjs';

// How many came and how many chips were designed, small enough to sit in a row.
const tally = (name, number, words) => number ? `<span class="mk-tally" title="${number} ${words}">${icon(name)}${number}<span class="sr-only"> ${words}</span></span>` : '';

export function workshopsSection(home, supporter) {
  const rows = workshops.map((event, i) => `<li${i ? '' : ' data-on'}><a href="${event.path}"><time datetime="${event.start}">${dayMonth(event.start).replace(/(\d+ \w{3})\w*/, '$1')}</time><span class="mk-where">${esc(event.place)}</span>${tally('people', event.attendees, 'attendees')}${tally('chip', event.designs.length, 'chips designed')}${arrow}</a><i aria-hidden="true"></i></li>`).join('');
  const photos = workshops.map((event, i) => `<a href="${event.path}" tabindex="-1" aria-hidden="true"${i ? '' : ' data-on'}>${event.photos[0] ? photoImg(event.photos[0], { sizes: '(max-width:860px) 92vw, 60vw' }) : runMap(event.run, event.designs)}</a>`).join('');
  return `<section class="block mk mk-home gutter" id="events" aria-labelledby="events-title"><div class="wrap">
    <div class="mk-split"><div><p class="eyebrow">${esc(home.events_eyebrow)}</p><h2 id="events-title">${emphasise(home.events_title, home.events_emphasis)}</h2></div><div><p>${inline(home.events_intro)}</p>${supporter}</div></div>
    <div class="mk-reel" data-reel><div class="mk-reel-photos">${photos}<button type="button" class="mk-toggle" data-reel-toggle data-name="workshop photos" hidden><i aria-hidden="true"></i></button></div><ol>${rows}</ol></div>
    <p class="mk-links"><a class="os-primary" href="/events/">All workshops ${arrow}</a></p>
  </div></section>
  <section class="mk mk-home gutter" id="exhibition" aria-labelledby="exhibition-title"><div class="wrap">
    <div class="mk-row"><h2 id="exhibition-title">${esc(copy.events.also_title)}</h2></div>${alsoTiles()}
  </div></section>`;
}

export const designsSection = home => `<section class="mk mk-home mk-wall gutter" id="designs" aria-labelledby="designs-title"><div class="wrap">
    ${showcase(home.designs_title, 'designs-title')}
  </div></section>`;
