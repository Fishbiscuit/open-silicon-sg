// The home page's look back at the programme: workshops, what people made, and when it returns.
import { esc, emphasise } from '../lib.mjs';
import { inline } from '../content.mjs';
import { copy, designs, workshops } from './data.mjs';
import { alsoTiles, arrow, chipSearch, dayMonth, peopleCards, photoImg, runMap, screenCard, stageLine } from './parts.mjs';

export function workshopsSection(home, supporter) {
  const rows = workshops.map((event, i) => `<li${i ? '' : ' data-on'}><a href="${event.path}"><time datetime="${event.start}">${dayMonth(event.start).replace(/(\d+ \w{3})\w*/, '$1')}</time><span>${esc(event.place)}</span>${arrow}</a><i aria-hidden="true"></i></li>`).join('');
  const photos = workshops.map((event, i) => `<a href="${event.path}" tabindex="-1" aria-hidden="true"${i ? '' : ' data-on'}>${event.photos[0] ? photoImg(event.photos[0], { sizes: '(max-width:860px) 92vw, 60vw' }) : runMap(event.run, event.designs)}</a>`).join('');
  return `<section class="block mk mk-home gutter" id="events" aria-labelledby="events-title"><div class="wrap">
    <div class="mk-split"><h2 id="events-title">${emphasise(home.events_title, home.events_emphasis)}</h2><div><p>${inline(home.events_intro)}</p>${supporter}</div></div>
    <div class="mk-reel" data-reel><div class="mk-reel-photos">${photos}<button type="button" class="mk-toggle" data-reel-toggle data-name="workshop photos" hidden><i aria-hidden="true"></i></button></div><ol>${rows}</ol></div>
    <p class="mk-links"><a class="os-primary" href="/events/">All workshops ${arrow}</a><span>${inline(home.events_resources)}</span></p>
    <div class="mk-taught"><h3 class="mk-h">${esc(copy.events.people_title)}</h3>${peopleCards()}</div>
    <div class="mk-taught" id="exhibition"><h3 class="mk-h">${esc(copy.events.also_title)}</h3>${alsoTiles()}</div>
  </div></section>`;
}

export function designsSection(home) {
  const list = [...designs.metal, ...designs.screen].filter(d => d.home);
  const screens = list.filter(d => d.video), metal = list.filter(d => !d.video);
  return `<section class="mk mk-home mk-wall gutter" id="designs" aria-labelledby="designs-title"><div class="wrap">
    <div class="mk-split"><h2 id="designs-title">${esc(home.designs_title)}</h2><div><p>${esc(home.designs_intro)}</p></div></div>
    <ul class="mk-designs mk-mosaic">${[screens[0], ...metal, ...screens.slice(1)].map(d => screenCard(d)).join('')}</ul>
    <p class="mk-links"><a class="os-primary" href="/designs/">All designs ${arrow}</a></p>
  </div></section>`;
}

export function returnSection() {
  return `<section class="block mk mk-home gutter" id="my-chip" aria-labelledby="my-chip-title"><div class="wrap mk-home-chip">
    <div><h2 id="my-chip-title">${esc(copy.runs.title)}</h2><p class="mk-answer">${inline(copy.runs.answer)}</p>${chipSearch('q-home')}</div>
    ${runMap('ttgf26g', [])}
    ${stageLine()}
  </div></section>`;
}
