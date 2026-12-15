// Convert one event into the homepage listing and the two views of its programme.
// Calendar arithmetic uses UTC midnight for date-only strings. The caller supplies
// the same Singapore build date used for every other event.
import { check, ContentError, inline } from "./content.mjs";
import { esc } from "./lib.mjs";

export const programmePath = "/showcase/";

const format = (date, options) => date.toLocaleDateString("en-GB", { timeZone: "UTC", ...options });
const clock = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

function readDay(day, index, event, today) {
  const file = `${event.file}, programme day ${index + 1}`;
  check({ file, data: day ?? {} }, { id: "string", label: "string?", signup: "url?", sessions: "list" });
  if (!/^[a-z][a-z0-9-]*$/.test(day.id)) throw new ContentError(`${file}: invalid day link ID`);
  if (!day.sessions.length) throw new ContentError(`${file}: add at least one session`);
  let first, last;
  for (const [n, session] of day.sessions.entries()) {
    const where = `${file}, session ${n + 1}`;
    check({ file: where, data: session ?? {} }, { subject: "string", hours: "string?", detail: "text?" });
    if (!session.hours) continue;
    const [start, end, extra] = session.hours.split(/\s*[–-]\s*/);
    if (extra !== undefined || !clock.test(start) || !clock.test(end) || start >= end)
      throw new ContentError(`${where}: expected a time range such as 12:00–12:30`);
    if (last && start < last) throw new ContentError(`${where}: overlaps the preceding session`);
    first ??= start;
    last = end;
  }
  const date = new Date(event.data.start);
  date.setUTCDate(date.getUTCDate() + index);
  const iso = date.toISOString().slice(0, 10);
  const weekday = format(date, { weekday: "long" });
  const short = format(date, { weekday: "short", day: "numeric", month: "short" }).replace(",", "");
  const dateText = format(date, { day: "numeric", month: "long" });
  // A trailing untimed demonstration has no advertised finish.
  const hours = day.sessions.at(-1).hours ? `${first}–${last}` : first;
  return { ...day, iso, weekday, dateText, short, hours, past: iso < today };
}

export function prepareProgramme(event, today) {
  const { data, file } = event;
  const p = data.programme;
  check({ file, data: p }, {
    label: "string", archive_label: "string", signup_label: "string", platform: "string",
    programme_link: "string", exhibition_link: "string?", ai_link: "string?",
    location: "string?", visit: "text?", days: "list",
  });
  if (!data.confirmed || !data.venue || !p.days.length)
    throw new ContentError(`${file}: a public programme needs a confirmed date, venue and sessions`);
  if (data.end || data.signup || data.signup_links || data.time)
    throw new ContentError(`${file}: the programme sets the end, times and sign-up links from its days`);
  if (new Date(data.start).toISOString().slice(0, 10) !== data.start)
    throw new ContentError(`${file}: invalid programme start date`);
  const days = p.days.map((day, index) => readDay(day, index, event, today));
  if (new Set(days.map(day => day.id)).size !== days.length)
    throw new ContentError(`${file}: duplicate programme day link ID`);
  const signup_links = days.filter(day => day.signup && !day.past).map(day => ({
    label: `${p.signup_label} for ${day.short}`, href: day.signup,
  }));
  const time = days.filter(day => day.hours).map(day => `${day.weekday} ${day.hours}`).join("\n");
  return { ...event, data: { ...data, programme: { ...p, days }, end: days.at(-1).iso, time, signup_links } };
}

function dateRange(days) {
  const start = days[0], end = days.at(-1);
  const last = `<time datetime="${end.iso}">${end.dateText} ${end.iso.slice(0, 4)}</time>`;
  if (start === end) return last;
  const sameYear = start.iso.slice(0, 4) === end.iso.slice(0, 4);
  const sameMonth = start.iso.slice(0, 7) === end.iso.slice(0, 7);
  const first = sameMonth ? Number(start.iso.slice(-2)) : start.dateText + (sameYear ? "" : " " + start.iso.slice(0, 4));
  return `<time datetime="${start.iso}">${first}</time>–${last}`;
}

function renderSession({ subject, hours, detail }) {
  const time = hours ? `<span class="hours">${esc(hours)}</span>` : '<span class="hours" aria-hidden="true"></span>';
  // "Talk · Speaker" in the content: the speaker goes on its own line under the talk.
  const [talk, ...who] = subject.split(" · ");
  const text = `<p class="subject">${esc(talk)}</p>`, lines = [who.length && esc(who.join(", ")), detail && inline(detail)].filter(Boolean);
  return `<li class="session">${time}${lines.length ? `<div>${text}${lines.map(line => `<p class="detail">${line}</p>`).join("")}</div>` : text}</li>`;
}

function renderDay(day) {
  const heading = [day.weekday, day.label].filter(Boolean).join(", ");
  return `<section class="day" aria-labelledby="${day.id}">
    <h3 id="${day.id}"><span class="date">${esc(heading)}</span> ${day.dateText}</h3>
    <ol>
      ${day.sessions.map(renderSession).join("\n      ")}
    </ol>
  </section>`;
}

// The private bundle supplies artwork and layout. Only the server-side build
// interpolates this template. All dates, session text and links are plain HTML.
export function renderProgramme(template, event) {
  const { title, venue, programme: p, summary } = event.data;
  const { days } = p;
  const templateIds = new Set([...template.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]));
  for (const day of days) {
    if (templateIds.has(day.id)) throw new ContentError(`${event.file}: day ID "${day.id}" is already used by the Showcase template`);
  }
  const archive = days.at(-1).past;
  const dates = dateRange(days);
  const kind = archive ? `${p.label} ${p.archive_label.toLowerCase()}` : p.label;
  const dateText = dates.replace(/<[^>]+>/g, "");
  const links = days.filter(day => day.signup).map(day => {
    const text = day.past ? `${p.platform} ${p.archive_label.toLowerCase()}, ${day.short}` : `${p.signup_label} for ${day.short}`;
    return `<a class="luma-rsvp" href="${esc(day.signup)}">${esc(text)} <span aria-hidden="true">↗</span></a>`;
  });
  const fields = {
    title: esc(title), summary: esc(summary), kind: esc(kind), dates, venue: esc(venue),
    address: esc([venue, p.location].filter(Boolean).join(", ") + "." + (!archive && p.visit ? " " + p.visit : "")),
    description: esc(`${title}, ${kind.toLowerCase()}, ${dateText}, ${venue}. ${summary}`),
    image_alt: esc(`${title}, ${dateText} at ${venue}.`),
    url: new URL(programmePath, "https://opensilicon.sg").href,
    registrations: links.length ? `<div class="luma-links">${links.join("\n        ")}</div>` : "",
    schedule: days.map(renderDay).join("\n  "),
  };
  const used = new Set();
  const html = template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!Object.hasOwn(fields, key)) throw new ContentError(`Unknown Showcase field: ${key}`);
    used.add(key);
    return fields[key];
  });
  for (const key of Object.keys(fields)) {
    if (!used.has(key)) throw new ContentError(`Showcase template is missing {{${key}}}. Check the release asset pin.`);
  }
  return html;
}
