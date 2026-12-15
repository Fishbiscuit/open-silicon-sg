// Pieces shared by the home page, the event pages, the designs page and the chip lookup.
import { esc } from '../lib.mjs';
import { also, best, copy, people, runs, designLink, longDate, dayMonth, picture } from './data.mjs';

const icons = {
  people: '<circle cx="8" cy="5" r="3"/><path d="M2 14.5c0-3.6 2.5-5.5 6-5.5s6 1.9 6 5.5"/>',
  chip: '<rect x="3.5" y="3.5" width="9" height="9"/><path d="M6 3.5V1M10 3.5V1M6 15v-2.5M10 15v-2.5M3.5 6H1M3.5 10H1M15 6h-2.5M15 10h-2.5"/>',
};
export const icon = name => `<svg class="mk-icon" viewBox="0 0 16 16" aria-hidden="true">${icons[name]}</svg>`;

// How many came and how many chips were designed, small enough to sit in a row.
export const tally = (name, number, words) => number ? `<span class="mk-tally" title="${number} ${words}">${icon(name)}${number}<span class="sr-only"> ${words}</span></span>` : '';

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

// A running picture with its own play button in the corner.
const loop = ({ src, poster, width, height, label }) => [`<video muted loop playsinline preload="none" poster="${poster}" width="${width}" height="${height}" data-loop aria-label="${esc(label)}"><source src="${src}" type="video/mp4"></video>`,
  `<button type="button" class="mk-toggle" data-loop-toggle data-name="${esc(label)}" hidden><i aria-hidden="true"></i></button>`];

// One event: its picture, its date and where it was.
export const tile = ({ href, media, date, title, detail = '', map = false }) => `<li class="mk-event" data-reveal><a href="${esc(href)}"><div class="mk-photo${map ? ' mk-photo-map' : ''}">${media}</div>
    <div class="mk-event-text">${date}<h3>${esc(title)}</h3>${detail ? `<p>${detail}</p>` : ''}</div></a></li>`;

export const alsoTiles = () => `<ol class="mk-events mk-also">${also.map(item => tile({ href: item.href, media: item.photo ? photoImg(item.photo, { sizes: '(max-width:720px) 92vw, 32vw' }) : '', date: `<span class="mk-when">${esc(item.when)}</span>`, title: item.title })).join('')}</ol>`;

export function screenCard(design, { level = 'h3' } = {}) {
  const [media, toggle] = design.video
    ? loop({ src: design.video, poster: design.still.src, width: 480, height: 360, label: design.title })
    : design.still ? [`<img src="${design.still.src}" width="${design.still.width}" height="${design.still.height}" alt="Layout of ${esc(design.title)}" loading="lazy" decoding="async">`, ''] : ['', ''];
  return `<li class="mk-design"><a href="${designLink(design)}">${media}<span class="mk-cap"><${level}>${esc(design.title)}</${level}><span class="mk-maker">${esc(design.maker)}</span></span></a>${toggle}<p>${esc(design.text)}</p></li>`;
}

// The best designs in a row that moves along by itself.
export const showcase = (title, id = '') => `<div data-drift><div class="mk-row"><h2${id ? ` id="${id}"` : ''}>${esc(title)}</h2><div class="mk-row-end"><button type="button" class="mk-toggle" data-drift-toggle data-name="${esc(title)}" hidden><i aria-hidden="true"></i></button><a class="os-primary" href="/designs/">${esc(copy.designs.best_action)}</a></div></div>
    <ul class="mk-designs mk-rail">${best.map(d => screenCard(d)).join('')}</ul></div>`;

// The people who taught, moving, with a link to every session they led.
export const peopleCards = () => `<ul class="mk-people">${people.map(person => `<li data-reveal>${person.video ? loop({ src: person.video.src, poster: person.video.poster.src, width: person.video.poster.width, height: person.video.poster.height, label: person.video.alt }).join('') : ''}
    <div class="mk-name"><h3>${esc(person.name)}</h3><a href="${esc(person.linkedin)}" aria-label="${esc(person.name)} on LinkedIn">LinkedIn <span aria-hidden="true">↗</span></a></div><p class="mk-when">${esc(person.role)}</p><p>${esc(person.text)}</p>
    <ul>${person.sessions.map(event => `<li><a href="${event.path}" aria-label="${dayMonth(event.start)}, ${esc(event.place)}">${dayMonth(event.start).replace(/(\d+ \w{3})\w*/, '$1')}</a></li>`).join('')}</ul></li>`).join('')}</ul>`;

// Links to the parts of a long page. They stay in reach while it scrolls.
export const jump = items => `<nav class="mk-jump" aria-label="On this page" data-jump><ul>${items.filter(Boolean).map(([id, name]) => `<li><a href="#${id}">${esc(name)}</a></li>`).join('')}</ul></nav>`;

export const when = event => event.dates ?? dayMonth(event.start);
export { longDate, dayMonth };
