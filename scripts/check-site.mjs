// Inspect only built public output. Dynamic exhibit and deck anchors are
// resolved by their routers and exercised by browser tests instead.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { gzipSync } from 'node:zlib';

const origin = 'https://opensilicon.sg';
const root = resolve('public');
const failures = [];
const budgets = new Map([
  ['/', 215000], ['/chips/', 95000], ['/ite3/', 20000],
  ['/learn/', 45000], ['/explore/', 45000], ['/community/', 45000],
  ['/about/', 45000], ['/workshops/', 45000], ['/workshops/report/', 95000],
  ['/events/', 45000], ['/designs/', 45000], ['/my-chip/', 45000],
]);
if (existsSync('public/showcase/index.html')) budgets.set('/showcase/', 30000);

for (const entry of readdirSync('public/events', { withFileTypes: true })) {
  if (entry.isDirectory()) budgets.set(`/events/${entry.name}/`, 45000);
}

let checked = 0;
for (const [path, limit] of budgets) {
  const html = readFileSync(resolve(root, '.' + path, 'index.html'), 'utf8');
  let size = gzipSync(html).length;
  if (path === '/') size += gzipSync(readFileSync(resolve(root, 'home-motion.js'))).length;
  console.log(path, size, 'gzip bytes');
  if (size > limit) failures.push(path + ' exceeds its gzip budget of ' + limit);
  const markup = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  for (const match of markup.matchAll(/<(?:a|img|iframe|source|video)\b[^>]*?\s(?:href|src)=["']([^"']+)["']/gi)) {
    const url = new URL(match[1].replaceAll('&amp;', '&'), origin + path);
    if (url.origin !== origin) continue;
    let file = resolve(root, '.' + decodeURIComponent(url.pathname));
    if (!file.startsWith(root + sep) && file !== root) throw new Error('Invalid asset path');
    if (existsSync(file) && statSync(file).isDirectory()) file = resolve(file, 'index.html');
    checked++;
    if (!existsSync(file)) {
      failures.push(path + ' links to missing ' + url.pathname);
    } else if (url.hash && url.pathname === '/my-chip/' && url.hash.includes('/')) {
      // The lookup opens a design from its name after the #.
      if (!readFileSync('public/my-chip/designs.json', 'utf8').includes('"' + url.hash.split('/')[1] + '"')) {
        failures.push(path + ' links to a design missing from the lookup ' + url.hash);
      }
    } else if (url.hash && !url.pathname.startsWith('/ite3/') && !url.hash.startsWith('#/')) {
      const target = readFileSync(file, 'utf8');
      const id = decodeURIComponent(url.hash.slice(1));
      if (!target.includes('id="' + id + '"') && !target.includes("id='" + id + "'")) {
        failures.push(path + ' links to missing anchor ' + url.pathname + url.hash);
      }
    }
  }
}
console.log(checked, 'internal links and assets checked');
if (failures.length) throw new Error([...new Set(failures)].join('\n'));
