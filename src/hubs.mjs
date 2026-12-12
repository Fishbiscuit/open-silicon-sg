import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderPage, renderExplore, renderAbout, renderCommunity } from './shell.mjs';
import { renderLearn, renderWorkshops } from './learning.mjs';
import { renderGallery } from './gallery.mjs';
import { renderReport } from './report.mjs';

export function writeHubs(directory, { publicShowcase, snippet }) {
  const routes = [
    ['/learn/', 'Learn chip design', renderLearn],
    ['/explore/', 'Explore', () => renderExplore({ publicShowcase })],
    ['/chips/', 'Chip gallery', renderGallery],
    ['/workshops/', 'Workshops', renderWorkshops],
    ['/workshops/report/', 'Tiny Tapeout workshop report', renderReport],
    ['/community/', 'Community', renderCommunity],
    ['/about/', 'About', renderAbout],
  ];
  for (const [path, title, render] of routes) {
    const target = join(directory, path);
    const html = renderPage({ title, path, body: render() });
    mkdirSync(target, { recursive: true });
    writeFileSync(join(target, 'index.html'), html.replace('</body>', () => snippet + '</body>'));
  }
}
