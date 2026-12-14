// Workshops, shared chip runs and the designs on them, read once for the home
// page and the event pages. Photos and design pictures live in the asset bundle.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { check, collection, readDoc, ContentError } from '../content.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const content = path => join(ROOT, 'content', path);
const doc = path => readDoc(content(path)).data;
const MEDIA = join(process.env.RELEASE_ASSET_ROOT ?? join(ROOT, 'assets'), 'events');

export const EVENT_SCHEMA = {
  title: 'string', kind: 'workshop|talk|symposium|showcase|milestone', start: 'date', end: 'date?', confirmed: 'boolean', window: 'string?', time: 'string?', venue: 'string?', with: 'list?', audience: 'list?', level: 'beginner|intermediate|advanced|all?', signup: 'url?', signup_links: 'list?', programme: 'map?', summary: 'text', public: 'boolean?', source: 'string?',
  // The event's own page: its heading, how many came, short place name, teaching track, shared chip run, photos, videos and who taught.
  headline: 'string?', attendees: 'string?', place: 'string?', dates: 'string?', track: 'string?', run: 'string?', photos: 'list?', videos: 'list?', people: 'list?',
};

const DAY = { timeZone: 'UTC' };
export const longDate = iso => new Date(iso).toLocaleDateString('en-GB', { ...DAY, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(',', '');
export const dayMonth = iso => new Date(iso).toLocaleDateString('en-GB', { ...DAY, day: 'numeric', month: 'long' });

// Lossy WebP keeps its size in bytes 26–29, which lets the page reserve space.
export function picture(path) {
  const file = join(MEDIA, path);
  if (!existsSync(file)) return null;
  const head = readFileSync(file).subarray(0, 30);
  if (head.toString('latin1', 12, 16) !== 'VP8 ') throw new ContentError(path + ': use a lossy WebP');
  return { src: '/media/' + path, width: head.readUInt16LE(26) & 0x3fff, height: head.readUInt16LE(28) & 0x3fff };
}
const photo = ({ src, alt, focus }) => {
  const large = picture(`photos/${src}.webp`), small = picture(`photos/${src}-800.webp`);
  return large && small ? { alt, large, small, focus } : null;
};

// Each video has a poster of the same name and size beside it.
const video = ({ src, alt }) => {
  const poster = picture(`videos/${src}.webp`);
  return poster && existsSync(join(MEDIA, `videos/${src}.mp4`)) ? { alt, poster, src: `/media/videos/${src}.mp4` } : null;
};

export const copy = {
  events: doc('events/index.md'), runs: doc('runs/index.md'), designs: doc('designs/index.md'),
};

const FIELDS = ['id', 'address', 'tiles', 'x', 'y', 'w', 'h', 'title', 'repo', 'created'];
export const runs = new Map(copy.runs.runs.map(run => {
  check({ file: 'content/runs/index.md', data: run }, { id: 'string', name: 'string', closed: 'string', sessions: 'string' });
  const designs = JSON.parse(readFileSync(content(`runs/${run.id}.json`), 'utf8'))
    .map(row => ({ ...Object.fromEntries(FIELDS.map((name, i) => [name, row[i]])), run: run.id, maker: row[8].split('/')[0] }));
  return [run.id, { ...run, designs }];
}));
export const designLink = design => `https://tinytapeout.com/chips/${design.run}/${design.id}`;
export const lookupLink = design => `/my-chip/#${design.run}/${design.id}`;

// Tiny Tapeout's own sample designs are on these runs too. They were not made at a workshop.
const SAMPLES = new Set(['TinyTapeout', 'urish', 'rejunity', 'algofoogle', 'htfab', 'mattvenn']);
export const designsFrom = event => (runs.get(event.run)?.designs ?? [])
  .filter(design => design.created === event.start && !SAMPLES.has(design.maker));

function featured(list) {
  return list.map(item => {
    const file = 'content/designs/index.md, ' + item.id;
    check({ file, data: item }, { run: 'string', id: 'string', title: 'string?', text: 'text', home: 'boolean?' });
    const design = runs.get(item.run)?.designs.find(d => d.id === item.id);
    if (!design) throw new ContentError(file + ': not on that run');
    const still = picture(`designs/${item.id}.webp`);
    const video = existsSync(join(MEDIA, `designs/${item.id}.mp4`)) ? `/media/designs/${item.id}.mp4` : '';
    return { ...design, ...item, title: item.title ?? design.title, still, video };
  });
}
export const designs = { screen: featured(copy.designs.screen), metal: featured(copy.designs.metal), more: featured(copy.designs.more) };

const described = new Map(Object.values(designs).flat().map(d => [d.id, d]));
export const best = copy.designs.best.map(id => {
  if (!described.has(id)) throw new ContentError('content/designs/index.md: describe ' + id + ' before listing it as a highlight');
  return described.get(id);
});

const all = collection(content('events'), EVENT_SCHEMA).filter(({ data }) => data.public !== false && data.headline);
export const pages = all.map(({ data, slug, file }) => {
  if (data.track && !copy.events.tracks[data.track]) throw new ContentError(`${file}: unknown track "${data.track}"`);
  if (data.run && !runs.has(data.run)) throw new ContentError(`${file}: unknown run "${data.run}"`);
  for (const id of data.people ?? []) if (!copy.events.people[id]) throw new ContentError(`${file}: unknown person "${id}"`);
  return { ...data, slug, path: `/events/${slug}/`, people: (data.people ?? []).map(id => copy.events.people[id].name), videos: (data.videos ?? []).map(video).filter(Boolean), photos: (data.photos ?? []).map(photo).filter(Boolean) };
}).sort((a, b) => a.start.localeCompare(b.start));
export const workshops = pages.filter(event => event.kind === 'workshop');
workshops.forEach((event, i) => { event.number = i + 1; event.designs = designsFrom(event); });
const wafer = all.flatMap(({ data }) => data.photos ?? []).find(item => item.src === copy.events.lead_photo);
export const leadPhoto = wafer ? photo(wafer) : null;
export const also = copy.events.also.map(item => ({ ...item, photo: photo({ src: item.photo, alt: item.alt }) }));
export const people = Object.values(copy.events.people).map(person => ({ ...person, video: video({ src: person.video, alt: person.alt }), sessions: workshops.filter(event => event.people.includes(person.name)) }));
