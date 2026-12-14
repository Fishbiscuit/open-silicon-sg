import { readFileSync } from 'node:fs';
import { esc } from '../lib.mjs';
import { inline, ContentError } from '../content.mjs';
import { best, copy, designs, leadPhoto, lookupLink, pages, runs, workshops } from './data.mjs';
import { alsoTiles, arrow, chipSearch, dayMonth, jump, longDate, peopleCards, photoImg, runMap, screenCard, stageLine, tile, when } from './parts.mjs';
import { figures } from './figures.mjs';

export const madeCss = readFileSync(new URL('./made.css', import.meta.url), 'utf8');
const page = body => `<style>${madeCss}</style>${body}<script type="module" src="/made.js"></script>`;
const vt = event => 'event-' + event.start;
const count = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;

const total = size => workshops.reduce((sum, event) => sum + size(event), 0);
const turnout = event => event.attendees && `${event.attendees} attendees`;
const inside = event => [turnout(event), event.designs?.length && count(event.designs.length, 'design')].filter(Boolean).join(' · ');

function eventCard(event, i) {
  const media = event.photos[0]
    ? photoImg(event.photos[0], { sizes: i ? '(max-width:720px) 46vw, 24vw' : '(max-width:720px) 92vw, 48vw', eager: i === 0, name: vt(event) })
    : runMap(event.run, event.designs);
  return tile({ href: event.path, media, date: `<time datetime="${event.start}">${when(event)}</time>`, title: event.place, detail: inside(event), map: !event.photos[0] });
}

export function renderEvents() {
  const c = copy.events;
  return page(`<div class="os-wrap mk">
    <header class="mk-head mk-head-photo"><div><h1 class="os-title">${esc(c.title)}</h1><p class="os-lede">${esc(c.intro)}</p></div>${leadPhoto ? photoImg(leadPhoto, { eager: true, sizes: '(max-width:720px) 92vw, 40vw' }) : ''}</header>
    ${jump([['people', 'Instructors'], ['workshops', c.workshops_title], ['also', c.also_title], ['made', copy.designs.title]])}
    <section class="mk-section" id="people"><h2>${esc(c.people_title)}</h2>${peopleCards()}</section>
    <section class="mk-section" id="workshops"><div class="mk-row mk-totals"><h2>${esc(c.workshops_title)}</h2><p><strong>${total(event => Number(event.attendees ?? 0))}</strong> attendees</p><p><strong>${total(event => event.designs.length)}</strong> chips designed</p><a class="os-primary" href="/designs/">${esc(copy.designs.best_action)} ${arrow}</a></div><ol class="mk-events">${workshops.map(eventCard).join('')}</ol></section>
    <section class="mk-section" id="also"><h2>${esc(c.also_title)}</h2>${alsoTiles()}</section>
    <section class="mk-section" id="made"><div class="mk-row"><h2>${esc(copy.designs.title)}</h2><a class="os-primary" href="/designs/">${esc(copy.designs.best_action)} ${arrow}</a></div><ul class="mk-designs mk-rail">${best.map(d => screenCard(d)).join('')}</ul></section>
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
  return `<section class="mk-section mk-results" id="designs"><div class="mk-results-top"><div><h2>${count(event.designs.length, 'design')} from that day</h2>
      <p class="mk-lead">Lit up on the shared chip, ${esc(run.name)}. ${inline(copy.runs.answer)}</p>
      <a class="os-primary" href="/my-chip/">Find my chip ${arrow}</a></div>${runMap(event.run, event.designs)}</div>
    ${picks.length ? `<ul class="mk-designs">${picks.slice(0, 9).map(d => screenCard(d)).join('')}</ul>` : ''}
    ${rest.length ? `<details class="mk-more"><summary>${picks.length ? count(rest.length, 'more design') : 'All ' + count(rest.length, 'design')}</summary><ul>${rest.map(d => `<li><a href="${lookupLink(d)}">${esc(d.title)}</a></li>`).join('')}</ul></details>` : ''}</section>`;
}

export function renderEvent(event) {
  const c = copy.events, i = workshops.indexOf(event), hero = event.photos[0];
  const next = workshops[i + 1], previous = workshops[i - 1];
  const step = (other, label) => other ? `<a href="${other.path}"><span>${label}</span><strong>${esc(other.place)}</strong><time datetime="${other.start}">${dayMonth(other.start)}</time></a>` : '<span></span>';
  const facts = [event.dates ? event.dates + ' ' + event.start.slice(0, 4) : longDate(event.start), event.time, event.venue, event.people.length && 'With ' + event.people.join(' and '), turnout(event)].filter(Boolean);
  return page(`<article class="os-wrap mk mk-page${hero && hero.large.height > hero.large.width ? ' mk-page-tall' : ''}">
    <header class="mk-event-head">
      <a class="mk-back" href="/events/">All events</a>
      <h1 class="os-title">${esc(event.headline)}</h1>
      <div class="mk-facts"><p>${facts.map(esc).join('<br>')}</p><p>${esc(event.summary)}</p></div>
    </header>
    <div class="mk-hero${hero ? '' : ' mk-hero-map'}">${hero ? photoImg(hero, { sizes: '(max-width:1296px) 100vw, 1200px', eager: true, name: vt(event) }) : runMap(event.run, event.designs, { eager: true })}</div>
    ${jump([event.videos.length && ['watch', c.watch_title], event.track && ['learned', c.learned_title], event.photos.length > 1 && ['photos', c.gallery_title], event.designs?.length && ['designs', 'Designs'], event.programme && ['programme', 'Programme']])}
    ${watch(event.videos)}${lessons(event)}${gallery(event.photos.slice(hero ? 1 : 0))}${results(event)}
    ${event.programme ? `<section class="mk-section" id="programme"><h2>Programme</h2><a class="os-primary" href="/showcase/">Talks and exhibitors ${arrow}</a></section>` : ''}
    ${i >= 0 ? `<nav class="mk-next" aria-label="Other workshops">${step(previous, 'Previous workshop')}${step(next, 'Next workshop')}</nav>` : ''}
  </article>`);
}

export function renderDesigns() {
  const c = copy.designs, rest = list => list.filter(d => !best.includes(d));
  const section = (id, cls, list) => `<section class="mk-section" id="${id}"><div class="mk-row"><h2>${esc(c[id + '_title'])}</h2><p>${esc(c[id + '_text'])}</p></div><ul class="mk-designs ${cls}">${list.map(d => screenCard(d)).join('')}</ul></section>`;
  return page(`<div class="os-wrap mk"><header class="mk-head"><h1 class="os-title">${esc(c.title)}</h1><p class="os-lede">${esc(c.intro)}</p></header>
    ${jump([['best', 'Highlights'], ['screen', c.screen_title], ['metal', c.metal_title], ['more', c.more_title], ['return', 'Find my chip']])}
    <section class="mk-section" id="best" aria-label="Highlights"><ul class="mk-designs mk-best">${best.map(d => screenCard(d)).join('')}</ul></section>${section('screen', 'mk-screens', rest(designs.screen))}${section('metal', 'mk-metal', rest(designs.metal))}${section('more', 'mk-more-designs', rest(designs.more))}
    <section class="mk-section mk-return" id="return"><h2>${esc(copy.runs.title)}</h2>${chipSearch('q-designs')}</section></div>`);
}

export function renderMyChip() {
  const c = copy.runs;
  const maps = [...runs.values()].map(run => `<figure data-run="${run.id}">${runMap(run.id)}<figcaption><strong>${esc(run.name)}</strong><span>${esc(run.sessions)}</span><a href="https://tinytapeout.com/chips/${run.id}/">View on Tiny Tapeout</a></figcaption></figure>`).join('');
  return page(`<div class="os-wrap mk"><header class="mk-head mk-chip-head"><h1 class="os-title">${esc(c.title)}</h1>
      <p class="mk-answer">${inline(c.answer)}</p></header>
    ${stageLine()}
    <section class="mk-find"><p class="mk-lead">${esc(c.intro)}</p>${chipSearch('q')}<p class="mk-hint">${esc(c.search_hint)}</p>
      <div class="mk-found" aria-live="polite" data-empty="${esc(c.empty)}"></div></section>
    <section class="mk-section"><h2>The three shared chips</h2><div class="mk-maps">${maps}</div>
      <p class="mk-note">${esc(c.estimate)} <a href="${esc(c.source)}">Tiny Tapeout’s schedule</a> checked ${dayMonth(c.checked)}.</p></section></div>`);
}

export const eventRoutes = pages.map(event => [event.path, event.headline + ', ' + dayMonth(event.start), () => renderEvent(event), event.summary]);
// The lookup needs only names, places and runs.
export const chipIndex = () => JSON.stringify([...runs.values()].map(run => ({ id: run.id, name: run.name, expected: copy.runs.expected, shipping: copy.runs.shipping, designs: run.designs.map(d => [d.id, d.title, d.maker, d.address, d.x, d.y, d.w, d.h]) })));
