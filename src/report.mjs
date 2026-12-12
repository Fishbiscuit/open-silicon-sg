import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { check, readDoc, ContentError } from './content.mjs';
import { esc } from './lib.mjs';
import { galleryProjects } from './gallery.mjs';

const contentFile = relative => fileURLToPath(new URL('../content/' + relative, import.meta.url));
const asset = name => readFileSync(new URL('./report/' + name, import.meta.url), 'utf8');

function programmeGroup(group, file) {
  check({ data: group, file }, {
    title: 'string', sessions: 'list?', dates: 'list?', place: 'string', note: 'string', source: 'url?'
  });
  if (Boolean(group.sessions) === Boolean(group.dates)) throw new ContentError(file + ': choose event files or dates');
  const dates = group.dates ?? group.sessions.flatMap(slug => {
    if (!/^[a-z0-9-]+$/.test(slug)) throw new ContentError(file + ': invalid event file');
    const event = readDoc(contentFile('events/' + slug + '.md')).data;
    return event.public && event.confirmed && event.kind === 'workshop' ? [event.start] : [];
  });
  for (const date of dates) {
    check({ data: { date }, file }, { date: 'date' });
  }
  return { ...group, dates };
}

// The shuttle is shown sideways, with the 20 rows along the horizontal axis.
// Each larger design spans its full footprint. Individual tiles fill the gaps.
function tileMap(report) {
  const occupied = new Set();
  const shapes = [];
  function place(x, y, width, height, group) {
    if (![x, y, width, height].every(Number.isInteger) || x < 0 || y < 0 ||
        width < 1 || height < 1 || x + width > 8 || y + height > 20) {
      throw new ContentError('Invalid chip footprint');
    }
    for (let row = y; row < y + height; row++) {
      for (let column = x; column < x + width; column++) {
        const key = row * 8 + column;
        if (occupied.has(key)) throw new ContentError('Overlapping chip footprints');
        occupied.add(key);
      }
    }
    shapes.push(`<i data-footprint="${group}" style="grid-column:${y+1}/span ${height};grid-row:${x+1}/span ${width}"></i>`);
  }
  for (const block of report.blocks) place(...block, 2);
  for (const [x, y] of report.system) place(x, y, 1, 1, 3);
  for (let key = 0; key < 160; key++) {
    if (!occupied.has(key)) place(key % 8, Math.floor(key / 8), 1, 1, 1);
  }
  const controls = report.filters.map(({ name }, index) =>
    `<button type="button" aria-pressed="${index === 0}" data-select="${index}">${esc(name)}</button>`).join('');
  const labels = report.filters.map(({ description }) => `<p>${esc(description)}</p>`).join('');
  return `<figure class="run-map">
    <figcaption class="os-kicker">${esc(report.map_label)}</figcaption>
    <div class="run-grid" aria-hidden="true">${shapes.join('')}</div>
    <div class="run-filters" role="group" aria-label="${esc(report.map_title)}" hidden>${controls}</div>
    <div class="run-message" aria-live="polite" aria-atomic="true">${labels}</div>
  </figure>`;
}

const formatDay = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
function eventRow(group) {
  const dates = group.dates.map(date => `<time datetime="${date}">${formatDay.format(new Date(date))}</time>`).join(' · ');
  return `<li>
    <div><h3>${esc(group.title)}</h3><p>${esc(group.place)}</p></div>
    <div><p class="run-dates">${dates}</p><p>${esc(group.note)}</p></div>
  </li>`;
}

export function renderReport() {
  const doc = readDoc(contentFile('report/index.md'));
  const report = check(doc, {
    label: 'string', title: 'string', intro: 'text', map_title: 'string', map_intro: 'text',
    map_label: 'string', map_caption: 'text', map_link: 'string', map_url: 'url', source: 'url',
    blocks: 'list', system: 'list', filters: 'list', timeline: 'string', unit: 'string', opening: 'text',
    groups: 'list', learning: 'string', learning_intro: 'text', learning_next: 'text',
    examples: 'string', examples_note: 'text', exercise: 'string', exercise_link: 'route'
  }).data;
  const groups = report.groups.map(group => programmeGroup(group, doc.file)).filter(group => group.dates.length);
  const total = groups.reduce((sum, group) => sum + group.dates.length, 0);
  const examples = galleryProjects().map(project =>
    `<a class="os-link" href="${esc(project.href)}">${esc(project.title)} <span aria-hidden="true">↗</span></a>`).join('');
  return `<style>${asset('report.css')}</style>
  <article class="os-wrap tt-story">
    <header class="run-lead">
      <div>
        <p class="os-kicker">${esc(report.label)}</p>
        <h1 class="os-title">${esc(report.title)}</h1>
        <p class="os-lede">${esc(report.intro)}</p>
        <a class="os-link" href="#series">${total} ${esc(report.unit)} ↓</a>
      </div>
      ${tileMap(report)}
    </header>
    <section class="run-note">
      <h2>${esc(report.map_title)}</h2>
      <div><p>${esc(report.map_intro)}</p><p>${esc(report.map_caption)}</p>
      <a class="os-link" href="${esc(report.map_url)}">${esc(report.map_link)} ↗</a></div>
    </section>
    <section id="series">
      <h2>${esc(report.timeline)}</h2>
      <ol>${groups.map(eventRow).join('')}</ol>
      <p class="run-opening">${esc(report.opening)}</p>
    </section>
    <section class="run-note">
      <h2>${esc(report.learning)}</h2>
      <div><p>${esc(report.learning_intro)}</p><p>${esc(report.learning_next)}</p>
      <a class="os-primary" href="${esc(report.exercise_link)}">${esc(report.exercise)} →</a></div>
    </section>
    <section class="run-note">
      <h2>${esc(report.examples)}</h2>
      <div><p>${esc(report.examples_note)}</p><div class="run-links">${examples}</div></div>
    </section>
  </article>
  <script>${asset('report.js')}</script>`;
}
