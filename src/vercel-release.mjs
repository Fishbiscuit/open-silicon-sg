import { writeHubs } from './hubs.mjs';
import { readFileSync, rmSync, mkdirSync, writeFileSync, cpSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const raw = process.env.VERCEL_OBSERVABILITY_CLIENT_CONFIG;
if (!raw) throw new Error('Vercel observability configuration was not provided');
const config = JSON.parse(raw);
if (!config.analytics?.scriptSrc || !config.speedInsights?.scriptSrc) throw new Error('Vercel measurement paths are missing');
const attr = s => String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const absolute = value => /^(?:https?:)?\/\//.test(value) || value.startsWith('/') ? value : `/${value}`;
const a = config.analytics, s = config.speedInsights;
const snippet = `<script data-vercel-measurement>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};window.si=window.si||function(){(window.siq=window.siq||[]).push(arguments)};</script><script defer src="${attr(absolute(a.scriptSrc))}"${a.viewEndpoint ? ` data-view-endpoint="${attr(absolute(a.viewEndpoint))}"` : ''}${a.eventEndpoint ? ` data-event-endpoint="${attr(absolute(a.eventEndpoint))}"` : ''}></script><script defer src="${attr(absolute(s.scriptSrc))}"${s.endpoint ? ` data-endpoint="${attr(absolute(s.endpoint))}"` : ''}></script>`;
const html = readFileSync('out/site-preview.html','utf8');
mkdirSync('public',{recursive:true});writeFileSync('public/index.html',html);
cpSync('out/home-motion.js', 'public/home-motion.js');
cpSync('out/fab-motion.js', 'public/fab-motion.js');
cpSync('src/made/made.js', 'public/made.js');
cpSync(join(process.env.RELEASE_ASSET_ROOT, 'events'), 'public/media', { recursive: true });
cpSync(join(process.env.RELEASE_ASSET_ROOT, 'assets', 'ABC-Areal.woff2'), 'public/ABC-Areal.woff2');
cpSync('assets/social-card.png', 'public/social-card.png');
cpSync('src/vensa-credit.css', 'public/vensa-credit.css');
cpSync(join(process.env.RELEASE_ASSET_ROOT, 'assets', 'vensa-wordmark.svg'), 'public/vensa-wordmark.svg');
const showcase = readFileSync('out/showcase.html', 'utf8');
const companion = join(process.env.RELEASE_ASSET_ROOT || '', 'ite3');
if (!process.env.RELEASE_ASSET_ROOT || !existsSync(join(companion, 'index.html')) || !existsSync(join(companion, 'aerolamp/index.html'))) throw new Error('Pinned companion bundle is missing');
{
  cpSync(companion, 'public/ite3', { recursive: true });
  const catalogue = pathToFileURL(join(companion, '..', 'catalogue', 'build.mjs'));
  const { buildCatalogue } = await import(catalogue);
  buildCatalogue('public/ite3', { showProgramme: Boolean(showcase) });

}

// Publish only the guest-facing invitation, sharing image and icons.
mkdirSync('public/symposium', { recursive: true });
for (const name of ['index.html', 'og-image.png', 'favicon.svg', 'favicon-32.png', 'apple-touch-icon.png']) {
  cpSync(join(process.env.RELEASE_ASSET_ROOT, 'symposium', name), join('public/symposium', name));
}

// build.mjs renders the public programme in the same pass as the homepage.
if (showcase) {
  mkdirSync('public/showcase', { recursive: true });
  writeFileSync('public/showcase/index.html', showcase);
  for (const name of ['threshold.png', 'share.jpg']) {
    cpSync(join(process.env.RELEASE_ASSET_ROOT, 'showcase', name), join('public/showcase', name));
  }
  for (const name of ['favicon.svg', 'apple-touch-icon.png']) {
    cpSync(join('public/symposium', name), join('public/showcase', name));
  }
} else {
  // A local incremental rebuild must also withdraw a previously public programme.
  rmSync('public/showcase/index.html', { force: true });
}

mkdirSync('public/tinytapeout-TA', { recursive: true });
cpSync('out/tinytapeout-TA/index.html', 'public/tinytapeout-TA/index.html');
cpSync('out/tinytapeout-TA/screenshots', 'public/tinytapeout-TA/screenshots', { recursive: true });

// Make Your Own Chip workshop: slides and participant guide, and the instructor notes that drive the slides.
for (const name of ['chipdesign', 'chipdesign-instructor']) {
  const dir = join(process.env.RELEASE_ASSET_ROOT, 'workshops', name);
  if (!existsSync(join(dir, 'index.html'))) throw new Error(`Pinned workshop pages are missing: workshops/${name}`);
  cpSync(dir, join('public', 'workshops', name), { recursive: true });
}

writeHubs('public', { publicShowcase: Boolean(showcase) });

// Apply measurement after all generated and bundled HTML has been published.
// The embedded carousel is measured with its host page. The direct page still counts.
const configText = JSON.stringify({analytics:a,speedInsights:s}).replaceAll('<','\\u003c');
const companionSnippet = `<script data-vercel-measurement>if(new URLSearchParams(location.search).get('embed')!=='carousel'){const c=${configText};window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};window.si=window.si||function(){(window.siq=window.siq||[]).push(arguments)};for(const [x,attrs] of [[c.analytics,['viewEndpoint','eventEndpoint']],[c.speedInsights,['endpoint']]]){const el=document.createElement('script');el.src=/^(?:https?:)?\\/\\//.test(x.scriptSrc)||x.scriptSrc.startsWith('/')?x.scriptSrc:'/'+x.scriptSrc;el.defer=true;for(const key of attrs)if(x[key])el.setAttribute('data-'+key.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),/^(?:https?:)?\\/\\//.test(x[key])||x[key].startsWith('/')?x[key]:'/'+x[key]);document.body.appendChild(el)}}</script>`;
const carouselPages = new Set(['public/ite3/index.html', 'public/ite3/aerolamp/index.html']);
function instrumentPages(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) {
      instrumentPages(file);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      const page = readFileSync(file, 'utf8');
      const closeBody = /<\/body\s*>/gi;
      const closingTags = [...page.matchAll(closeBody)];
      if (closingTags.length !== 1) throw new Error(`Expected one closing body tag in ${file}`);
      const script = carouselPages.has(file) ? companionSnippet : snippet;
      const offset = closingTags[0].index;
      writeFileSync(file, page.slice(0, offset) + script + page.slice(offset));
    }
  }
}
instrumentPages('public');
