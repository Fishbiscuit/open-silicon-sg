// Short previews on the home page. The events and showcase pages hold the detail.
import { esc, emphasise } from '../lib.mjs';
import { inline } from '../content.mjs';
import { best, copy, workshops } from './data.mjs';
import { arrow, dayMonth, photoImg, runMap, screenCard } from './parts.mjs';

export function workshopsSection(home, supporter) {
  const rows = workshops.map((event, i) => `<li${i ? '' : ' data-on'}><a href="${event.path}"><time datetime="${event.start}">${dayMonth(event.start).replace(/(\d+ \w{3})\w*/, '$1')}</time><span>${esc(event.place)}</span>${arrow}</a><i aria-hidden="true"></i></li>`).join('');
  const photos = workshops.map((event, i) => `<a href="${event.path}" tabindex="-1" aria-hidden="true"${i ? '' : ' data-on'}>${event.photos[0] ? photoImg(event.photos[0], { sizes: '(max-width:860px) 92vw, 60vw' }) : runMap(event.run, event.designs)}</a>`).join('');
  return `<section class="block mk mk-home gutter" id="events" aria-labelledby="events-title"><div class="wrap">
    <div class="mk-split"><h2 id="events-title">${emphasise(home.events_title, home.events_emphasis)}</h2><div><p>${inline(home.events_intro)}</p>${supporter}</div></div>
    <div class="mk-reel" data-reel><div class="mk-reel-photos">${photos}<button type="button" class="mk-toggle" data-reel-toggle data-name="workshop photos" hidden><i aria-hidden="true"></i></button></div><ol>${rows}</ol></div>
    <p class="mk-links"><a class="os-primary" href="/events/">All workshops ${arrow}</a><span><a id="exhibition" href="/events/#also">${esc(copy.events.also_title)}</a> · ${inline(home.events_resources)}</span></p>
  </div></section>`;
}

export const designsSection = home => `<section class="mk mk-home mk-wall gutter" id="designs" aria-labelledby="designs-title"><div class="wrap">
    <div class="mk-row"><h2 id="designs-title">${esc(home.designs_title)}</h2><a class="os-primary" href="/designs/">${esc(copy.designs.best_action)} ${arrow}</a></div>
    <ul class="mk-designs mk-rail">${best.map(d => screenCard(d)).join('')}</ul>
  </div></section>`;
