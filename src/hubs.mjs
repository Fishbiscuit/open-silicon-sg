import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderPage, renderExplore, renderAbout, renderCommunity } from './shell.mjs';
import { renderLearn, renderWorkshops } from './learning.mjs';
import { renderGallery } from './gallery.mjs';
import { renderReport } from './report.mjs';
import { chipIndex, eventRoutes, renderDesigns, renderEvents, renderMyChip } from './made/pages.mjs';
import { copy } from './made/data.mjs';

export function writeHubs(directory, { publicShowcase, snippet }) {
  const routes = [
    ['/learn/', 'Learn chip design', renderLearn],
    ['/explore/', 'Explore', () => renderExplore({ publicShowcase })],
    ['/chips/', 'Chip gallery', renderGallery],
    ['/workshops/', 'Workshops', renderWorkshops],
    ['/workshops/report/', 'Tiny Tapeout workshop report', renderReport],
    ['/community/', 'Community', renderCommunity],
    ['/about/', 'About', renderAbout],
    ['/events/', 'Workshops and events', renderEvents, copy.events.intro],
    ['/designs/', 'What people made', renderDesigns, copy.designs.intro],
    ['/my-chip/', 'When is my chip coming back?', renderMyChip, copy.runs.intro],
    ...eventRoutes,
  ];
  for (const [path, title, render, description] of routes) {
    const target = join(directory, path);
    const html = renderPage({ title, path, body: render(), description });
    mkdirSync(target, { recursive: true });
    writeFileSync(join(target, 'index.html'), html.replace('</body>', () => snippet + '</body>'));
  }
  writeFileSync(join(directory, 'my-chip/designs.json'), chipIndex());
}
