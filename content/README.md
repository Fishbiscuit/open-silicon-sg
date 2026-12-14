# Editing the site

Everything people read is in this folder. Change a file, then run
`node src/build.mjs` from the project root. The build checks every file and
stops with the file name and the problem if something is wrong.

| What you want to change | Edit |
|---|---|
| Site name, short mark (the SG / Si tile), menu, footer | `site.md` |
| Home page: headline, introduction, section titles, the exhibition's dates and area cards, who the hub is for. Optional: `hero_next_label` shows the next event with a sign-up link under the introduction (taken from `events/`), `hero_actions` provides the primary links, and `join` lists the "Get involved" links near the footer. | `home.md` |
| Add or change a workshop or event. A `headline` gives it its own page under `/events/`. `place` is the short name on cards, `track` picks the teaching steps in `events/index.md`, `run` names its shared chip `photos` and `videos` list media from the asset bundle and `people` names who taught, from `events/index.md`. Use summaries suitable for the archive. | `events/` (copy `events/_template.md`) |
| Change what people made, or which designs appear on the home page (`home: true`). | `designs/index.md` |
| Change when chips are due back, the stages or the shared chips. | `runs/index.md` |
| Opening sequence: captions for each object, the open chip, final line. Optional: `floorplan_labels` names the parts of each chip, `open_layers` names the four sheets of the signed project, `scrub_label` adds the slider under the opening, and `flip_hint` is the note shown when a circuit's inputs can be tapped. | `hero.md` |
| "Why open silicon": intro and the nine steps. Each step stays up longer the longer its text is. | `fab.md` |
| Exhibit cards | `exhibits/` (copy `exhibits/_template.md`). These show only if `exhibition_carousel_title` is removed from `home.md`; otherwise the page shows the companion's embedded carousel. |

Rules of thumb:

- Text between `---` lines at the top of a file is settings: `key: value`.
  Long text can go on the lines under `key: >`, indented.
- Below the second `---` is ordinary Markdown: blank line between
  paragraphs, `**bold**`, `*italic*`, `[link](https://…)`, `- ` lists.
- Files whose names start with `_` are templates and are never shown.
- Dates are written `2026-11-23`. An event moves from "Upcoming" to "Past"
  on the first build after its last date in Singapore.
- The [Sanctuary as Care event](events/2026-12-03-care-as-sanctuary.md)
  supplies the homepage and `/showcase/`. Edit the first date in `start`, then
  add each successive day under `programme.days`. Keep the existing day IDs for
  saved links. Put the Luma URL on its day and use 24-hour Singapore times for
  `hours` (for example `12:50–13:00`). Omit `hours` for an untimed activity.
  The last day, homepage hours and registration links come from this schedule.
  Rebuild at Singapore day boundaries to move each expired signup to the
  programme archive. The final build after the event also hides `visit` guidance.
  One confirmed event with `public: true` can supply the public programme.
  The full page uses the private release bundle’s Showcase template.
- `public: false` keeps an entry in the repository but off the site.
- A heading's `_emphasis` field names one whole word in it to highlight,
  for example `about_emphasis: together`.
- Pictures and the font are not in this repository. They come from a
  separately held asset bundle; see the main README.
- `source:` notes where a fact came from. The site never shows it, but this
  repository is public, so cite only public sources there.

## Visitor pages

Edit navigation and resource labels in `site.md`, and the Explore, Community and About introductions in `home.md`. The workshop hub and learning path use `learning/`. Gallery entries in `chips/index.md` reference the existing exhibit files and inherit their publication flags. Keep the archive and project identifiers paired with the original designs. The report uses `report/index.md` for its workshop groups and documented shuttle snapshot.

Use the combined release build for these pages. After assembly, `npm run check:site` checks local destinations, static anchors and compressed size budgets. Run `npm test` for unit tests. Serve the assembled public folder locally, then run `PREVIEW_URL=http://127.0.0.1:8838 npm run test:browser` with Playwright Chromium installed. Optional image comparisons use an external directory supplied as `VISUAL_BASELINE_DIR`. Keep licensed screenshots outside the public repository.
