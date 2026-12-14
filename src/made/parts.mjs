// Pieces shared by the home page, the event pages, the designs page and the chip lookup.
import { esc } from '../lib.mjs';
import { copy, people, runs, designLink, longDate, dayMonth, picture } from './data.mjs';

export const arrow = '<span class="os-arrow" aria-hidden="true">→</span>';

export function photoImg(photo, { sizes = '(max-width:720px) 100vw, 50vw', eager = false, name = '' } = {}) {
  return `<img src="${photo.small.src}" srcset="${photo.small.src} 800w, ${photo.large.src} 1600w" sizes="${sizes}" width="${photo.large.width}" height="${photo.large.height}" alt="${esc(photo.alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}${name || photo.focus ? ` style="${name ? `view-transition-name:${name};` : ''}${photo.focus ? `object-position:50% ${photo.focus}` : ''}"` : ''}>`;
}

// The shared chip, drawn from its real layout. Chosen designs stay lit and the rest fade back.
export function runMap(runId, chosen = [], { label = '', eager = false } = {}) {
  const run = runs.get(runId), image = picture(`runs/${runId}.webp`);
  if (!image) return '';
  const seen = new Set();
  const tiles = chosen.filter(d => { const key = d.x + ',' + d.y; return !seen.has(key) && seen.add(key); });
  const rect = (d, i, extra) => `<rect x="${d.x * 132}" y="${d.y * 62}" width="${d.w * 132}" height="${d.h * 62}" style="--i:${i}"${extra}/>`;
  return `<div class="mk-map" role="img" aria-label="${esc(label || `Layout of the shared chip ${run.name}`)}">
    <img src="${image.src}" srcset="${image.src} 1x, /media/runs/${runId}-2x.webp 2x" width="${image.width}" height="${image.height}" alt=""${eager ? '' : ' loading="lazy"'} decoding="async">
    <svg viewBox="0 0 1056 1240" aria-hidden="true"><defs><mask id="m-${runId}"><rect width="1056" height="1240" fill="#fff"/><g fill="#000" class="mk-holes">${tiles.map((d, i) => rect(d, i, '')).join('')}</g></mask></defs>
    <rect class="mk-veil" width="1056" height="1240" mask="url(#m-${runId})"/><g class="mk-tiles">${tiles.map((d, i) => rect(d, i, '')).join('')}</g></svg></div>`;
}

export function stageLine() {
  return `<ol class="mk-stages">${copy.runs.stages.map(({ name, when, state }) =>
    `<li data-state="${state}"${state === 'now' ? ' aria-current="step"' : ''}><strong>${esc(name)}</strong><span>${esc(when)}</span></li>`).join('')}</ol>`;
}

export function chipSearch(id) {
  const c = copy.runs;
  return `<form class="mk-search" action="/my-chip/" data-chip-search><label for="${id}">${esc(c.search_label)}</label>
    <div><input id="${id}" name="q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><button type="submit">Find my chip</button></div></form>`;
}

export const loopToggle = () => `<button type="button" class="mk-toggle" data-loop-toggle data-pause="${esc(copy.designs.pause)}" data-play="${esc(copy.designs.play)}" hidden><i aria-hidden="true"></i><span>${esc(copy.designs.pause)}</span></button>`;

export function screenCard(design, { level = 'h3' } = {}) {
  const media = design.video
    ? `<video muted loop playsinline preload="none" poster="${design.still.src}" width="480" height="360" data-loop aria-label="${esc(design.title)} running"><source src="${design.video}" type="video/mp4"></video>`
    : design.still ? `<img src="${design.still.src}" width="${design.still.width}" height="${design.still.height}" alt="Layout of ${esc(design.title)}" loading="lazy" decoding="async">` : '';
  return `<li class="mk-design"><a href="${designLink(design)}">${media}<span class="mk-cap"><${level}>${esc(design.title)}</${level}><span class="mk-maker">${esc(design.maker)}</span></span></a><p>${esc(design.text)}</p></li>`;
}

// The people who taught, moving, with a link to every session they led.
export const peopleCards = () => `<ul class="mk-people">${people.map(person => `<li data-reveal>${person.video ? `<video muted loop playsinline preload="none" poster="${person.video.poster.src}" width="${person.video.poster.width}" height="${person.video.poster.height}" data-loop aria-label="${esc(person.video.alt)}"><source src="${person.video.src}" type="video/mp4"></video>` : ''}
    <h3>${esc(person.name)}</h3><p class="mk-when">${esc(person.role)}</p><p>${esc(person.text)}</p>
    <ul>${person.sessions.map(event => `<li><a href="${event.path}" aria-label="${dayMonth(event.start)}, ${esc(event.place)}">${dayMonth(event.start).replace(/(\d+ \w{3})\w*/, '$1')}</a></li>`).join('')}</ul></li>`).join('')}</ul>`;

export const when = event => event.dates ?? dayMonth(event.start);
export { longDate, dayMonth };
