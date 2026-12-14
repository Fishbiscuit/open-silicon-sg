import { readFileSync } from 'node:fs';
import { esc } from '../lib.mjs';
import { inline, ContentError } from '../content.mjs';
import { also, copy, designs, leadPhoto, lookupLink, pages, runs, workshops } from './data.mjs';
import { arrow, chipSearch, dayMonth, longDate, loopToggle, peopleCards, photoImg, runMap, screenCard, stageLine, when } from './parts.mjs';
import { figures } from './figures.mjs';

export const madeCss = readFileSync(new URL('./made.css', import.meta.url), 'utf8');
const page = body => `<style>${madeCss}</style>${body}<script type="module" src="/made.js"></script>`;
const vt = event => 'event-' + event.start;
const count = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;

function eventCard(event, i) {
  const media = event.photos[0]
    ? photoImg(event.photos[0], { sizes: '(max-width:720px) 92vw, 46vw', eager: i === 0, name: vt(event) })
    : runMap(event.run, event.designs);
  return `<li class="mk-event" data-reveal><a href="${event.path}"><div class="mk-photo${event.photos[0] ? '' : ' mk-photo-map'}">${media}</div>
    <div class="mk-event-text"><time datetime="${event.start}">${when(event)}</time><h3>${esc(event.place)}</h3><p>${esc(event.summary)}</p>${event.people.length ? `<p>With ${event.people.map(esc).join(' and ')}</p>` : ''}${event.designs.length ? `<p>${count(event.designs.length, 'design')} created that day</p>` : ''}</div></a></li>`;
}

export function renderEvents() {
  const c = copy.events;
  const months = new Map();
  for (const event of workshops) {
    const month = new Date(event.start).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    months.set(month, [...months.get(month) ?? [], event]);
  }
  let i = 0;
  const blocks = [...months].map(([month, events]) => `<section class="mk-month" aria-label="${month}"><h2>${month.split(' ')[0]}<span>${count(events.length, 'workshop')}</span></h2>
    <ol class="mk-events">${events.map(event => eventCard(event, i++)).join('')}</ol></section>`).join('');
  const others = also.map(item => `<li class="mk-event" data-reveal><a href="${esc(item.href)}"><div class="mk-photo">${item.photo ? photoImg(item.photo, { name: item.href.startsWith('/events/') ? 'event-' + item.href.slice(8, 18) : '' }) : ''}</div>
    <div class="mk-event-text"><span class="mk-when">${esc(item.kind)} · ${esc(item.when)}</span><h3>${esc(item.title)}</h3><p>${esc(item.text)}</p><span class="mk-go">${esc(item.action)} ${arrow}</span></div></a></li>`).join('');
  return page(`<div class="os-wrap mk">
    <header class="mk-head mk-head-photo"><div><h1 class="os-title">${esc(c.title)}</h1><p class="os-lede">${esc(c.intro)}</p></div>${leadPhoto ? photoImg(leadPhoto, { eager: true, sizes: '(max-width:720px) 92vw, 40vw' }) : ''}</header>
    <section class="mk-section mk-taught" id="people"><div class="mk-split"><h2>${esc(c.people_title)}</h2><div>${loopToggle()}</div></div>${peopleCards()}</section>
    <div class="mk-timeline"><i class="mk-trace" aria-hidden="true"></i>${blocks}
    <section class="mk-month" id="also"><h2>${esc(c.also_title)}</h2><ol class="mk-events mk-also">${others}</ol></section>
    <section class="mk-month mk-return" id="chips"><h2>${esc(c.return_title)}</h2>${stageLine()}<a class="os-primary" href="/my-chip/">Find my chip ${arrow}</a></section></div>
  </div>`);
}

function gallery(photos) {
  if (!photos.length) return '';
  return `<section class="mk-section" id="photos"><h2>${esc(copy.events.gallery_title)}</h2>
    <ul class="mk-gallery" data-count="${Math.min(photos.length, 3)}">${photos.map((photo, i) => `<li style="--r:${(photo.large.width / photo.large.height).toFixed(3)}"><a href="${photo.large.src}" data-photo="${i}">${photoImg(photo, { sizes: '(max-width:720px) 92vw, 45vw' })}</a></li>`).join('')}</ul>
    <dialog class="mk-viewer" aria-label="Photo"><img alt=""><p></p><div><button type="button" data-step="-1" aria-label="Previous photo">←</button><button type="button" data-step="1" aria-label="Next photo">→</button><button type="button" data-close>Close</button></div></dialog></section>`;
}

function watch(videos) {
  if (!videos.length) return '';
  return `<section class="mk-section" id="watch"><h2>${esc(copy.events.watch_title)}</h2><ul class="mk-watch" data-count="${videos.length}">${videos.map(({ src, alt, poster }) =>
    `<li style="--r:${(poster.width / poster.height).toFixed(3)}"><video controls playsinline preload="none" poster="${poster.src}" width="${poster.width}" height="${poster.height}" aria-label="${esc(alt)}"><source src="${src}" type="video/mp4"></video><p>${esc(alt)}</p></li>`).join('')}</ul></section>`;
}

function lessons(event) {
  const track = copy.events.tracks[event.track];
  if (!track) return '';
  const steps = track.steps.map(({ name, text, figure, href }) => {
    if (!figures[figure]) throw new ContentError('content/events/index.md: unknown figure ' + figure);
    const body = `${figures[figure]}<h3>${esc(name)}</h3><p>${esc(text)}</p>`;
    return `<li data-reveal>${href ? `<a href="${esc(href)}">${body}<span class="mk-go">${href.startsWith('/workshops/') ? 'Try it' : href === '/designs/' ? 'See examples' : 'Find a chip'} ${arrow}</span></a>` : body}</li>`;
  }).join('');
  return `<section class="mk-section" id="learned"><h2>${esc(copy.events.learned_title)}</h2><ol class="mk-steps">${steps}</ol></section>`;
}

function results(event) {
  if (!event.designs?.length) return '';
  const run = runs.get(event.run);
  const pool = [...designs.screen, ...designs.metal, ...designs.more];
  const ids = new Set(event.designs.map(d => d.id));
  const picks = pool.filter(d => d.run === event.run && ids.has(d.id));
  const picked = new Set(picks.map(d => d.id));
  const rest = event.designs.filter(d => !picked.has(d.id));
  return `<section class="mk-section mk-results" id="designs"><div class="mk-results-top"><div><h2>${esc(copy.events.designs_title)}</h2>
      <p class="mk-lead">${count(event.designs.length, 'design')} created on ${dayMonth(event.start)} ${event.designs.length === 1 ? 'is' : 'are'} on the shared chip ${esc(run.name)}. Each lit rectangle is one of them.</p>
      <p>${inline(copy.runs.answer)}</p>
      <a class="os-primary" href="/my-chip/">Find my chip ${arrow}</a></div>${runMap(event.run, event.designs)}</div>
    ${picks.length ? `${picks.some(d => d.video) ? loopToggle() : ''}<ul class="mk-designs">${picks.slice(0, 9).map(d => screenCard(d)).join('')}</ul>` : ''}
    ${rest.length ? `<details class="mk-more"><summary>${picks.length ? 'See the other' : 'See all'} ${count(rest.length, 'design')}</summary><ul>${rest.map(d => `<li><a href="${lookupLink(d)}">${esc(d.title)}</a></li>`).join('')}</ul></details>` : ''}</section>`;
}

export function renderEvent(event) {
  const i = workshops.indexOf(event), hero = event.photos[0];
  const next = workshops[i + 1], previous = workshops[i - 1];
  const step = (other, label) => other ? `<a href="${other.path}"><span>${label}</span><strong>${esc(other.place)}</strong><time datetime="${other.start}">${dayMonth(other.start)}</time></a>` : '<span></span>';
  const facts = [event.dates ? event.dates + ' ' + event.start.slice(0, 4) : longDate(event.start), event.time, event.venue, event.people.length && 'With ' + event.people.join(' and ')].filter(Boolean);
  return page(`<article class="os-wrap mk mk-page${hero && hero.large.height > hero.large.width ? ' mk-page-tall' : ''}">
    <header class="mk-event-head">
      <a class="mk-back" href="/events/">All workshops and events</a>
      <h1 class="os-title">${esc(event.headline)}</h1>
      <div class="mk-facts"><p>${facts.map(esc).join('<br>')}</p><p>${esc(event.summary)}</p></div>
    </header>
    <div class="mk-hero${hero ? '' : ' mk-hero-map'}">${hero ? photoImg(hero, { sizes: '(max-width:1296px) 100vw, 1200px', eager: true, name: vt(event) }) : runMap(event.run, event.designs, { eager: true })}</div>
    ${watch(event.videos)}${lessons(event)}${gallery(event.photos.slice(hero ? 1 : 0))}${results(event)}
    ${event.programme ? `<section class="mk-section"><h2>Programme</h2><p class="mk-lead">Read the talks and meet the exhibitors.</p><a class="os-primary" href="/showcase/">See the programme ${arrow}</a></section>` : ''}
    ${i >= 0 ? `<nav class="mk-next" aria-label="Other workshops">${step(previous, 'Previous workshop')}${step(next, 'Next workshop')}</nav>` : ''}
  </article>`);
}

export function renderDesigns() {
  const c = copy.designs;
  const section = (id, cls, list, toggle = '') => `<section class="mk-section" id="${id}"><div class="mk-split"><h2>${esc(c[id + '_title'])}</h2><div><p>${esc(c[id + '_text'])}</p>${toggle}</div></div><ul class="mk-designs ${cls}">${list.map(d => screenCard(d)).join('')}</ul></section>`;
  return page(`<div class="os-wrap mk"><header class="mk-head"><h1 class="os-title">${esc(c.title)}</h1><p class="os-lede">${esc(c.intro)}</p></header>
    ${section('screen', 'mk-screens', designs.screen, loopToggle())}${section('metal', 'mk-metal', designs.metal)}${section('more', 'mk-more-designs', designs.more)}
    <section class="mk-section mk-return"><h2>${esc(copy.runs.title)}</h2>${chipSearch('q-designs')}</section></div>`);
}

export function renderMyChip() {
  const c = copy.runs;
  const maps = [...runs.values()].map(run => `<figure data-run="${run.id}">${runMap(run.id)}<figcaption><strong>${esc(run.name)}</strong><span>${esc(run.sessions)}</span><a href="https://tinytapeout.com/chips/${run.id}/">See this chip on Tiny Tapeout</a></figcaption></figure>`).join('');
  return page(`<div class="os-wrap mk"><header class="mk-head mk-chip-head"><h1 class="os-title">${esc(c.title)}</h1>
      <p class="mk-answer">${inline(c.answer)}</p></header>
    ${stageLine()}
    <section class="mk-find"><p class="mk-lead">${esc(c.intro)}</p>${chipSearch('q')}<p class="mk-hint">${esc(c.search_hint)}</p>
      <div class="mk-found" aria-live="polite" data-empty="${esc(c.empty)}"></div></section>
    <section class="mk-section"><h2>The three shared chips</h2><div class="mk-maps">${maps}</div>
      <p class="mk-note">${esc(c.estimate)} <a href="${esc(c.source)}">Tiny Tapeout’s schedule</a> was last checked on ${longDate(c.checked)}.</p></section></div>`);
}

export const eventRoutes = pages.map(event => [event.path, event.headline + ', ' + dayMonth(event.start), () => renderEvent(event), event.summary]);
// The lookup needs only names, places and runs.
export const chipIndex = () => JSON.stringify([...runs.values()].map(run => ({ id: run.id, name: run.name, expected: copy.runs.expected, shipping: copy.runs.shipping, designs: run.designs.map(d => [d.id, d.title, d.maker, d.address, d.x, d.y, d.w, d.h]) })));
