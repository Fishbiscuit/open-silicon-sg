import assert from "node:assert/strict";
import test from "node:test";
import { prepareProgramme, renderProgramme } from "../src/programme.mjs";

const template = `{{title}} {{description}} {{image_alt}} {{url}} {{kind}} {{venue}} {{address}}
{{summary}} {{dates}} {{registrations}} {{schedule}}`;
function fixture() {
  return { file: "example.md", data: {
    start: "2026-12-31", confirmed: true, title: "Demo", venue: "Hall", summary: "A & B",
    programme: {
      label: "Showcase", archive_label: "Archive", signup_label: "RSVP", platform: "Luma",
      programme_link: "Programme", visit: "Walk-ins welcome.",
      days: [
        { id: "opening", signup: "https://example.org/a", sessions: [
          { hours: "12:00–12:15", subject: "Welcome" }, { subject: "Demos" },
        ] },
        { id: "closing", signup: "https://example.org/b", sessions: [
          { hours: "15:00–16:15", subject: "Closing" },
        ] },
      ],
    },
  } };
}

test("the listing and programme share hours, dates and per-day registration status", () => {
  const input = fixture();
  input.data.programme.days[1].sessions[0].hours = "15:00–16:45";
  const first = prepareProgramme(input, "2026-12-31");
  assert.equal(first.data.signup_links.length, 2);
  assert.equal(first.data.end, "2027-01-01");
  assert.match(first.data.time, /16:45/);
  assert.doesNotMatch(first.data.time, /12:15/); // Untimed activities follow the timed welcome.
  const second = prepareProgramme(input, "2027-01-01");
  const page = renderProgramme(template, second);
  assert.match(page, /16:45/);
  assert.match(page, /31 December 2026/);
  assert.match(page, /1 January 2027/);
  assert.match(page, /Walk-ins welcome/);
  assert.deepEqual(second.data.signup_links.map(link => link.href), ["https://example.org/b"]);
  const past = prepareProgramme(input, "2027-01-02");
  assert.deepEqual(past.data.signup_links, []);
  const archive = renderProgramme(template, past);
  assert.doesNotMatch(archive, /RSVP|Walk-ins welcome/);
  for (const day of input.data.programme.days) assert.ok(archive.includes(day.signup));
});

test("the build catches conflicting hours, overlapping sessions and a stale release template", () => {
  const input = fixture();
  const prepared = prepareProgramme(input, "2026-12-01");
  assert.throws(() => renderProgramme("<html></html>", prepared), /template is missing/);
  input.data.end = "2027-01-05";
  assert.throws(() => prepareProgramme(input, "2026-12-01"), /sets the end/);
  delete input.data.end;
  input.data.programme.days[0].sessions[1].hours = "12:10–12:30";
  assert.throws(() => prepareProgramme(input, "2026-12-01"), /overlaps/);
});
