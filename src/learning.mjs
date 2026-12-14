import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readDoc, check } from './content.mjs';
import { esc } from './lib.mjs';

const asset = file => readFileSync(new URL('./learning/' + file, import.meta.url), 'utf8');
const copy = page => readDoc(fileURLToPath(new URL('../content/learning/' + page + '.md', import.meta.url)));

function page(body) {
  return `<style>${asset('learning.css')}</style><div class="os-wrap lessons">${body}</div>`;
}

function introduction(data, actions, image) {
  return `<div class="lesson-opening">
    <div><p class="os-kicker">${esc(data.kicker)}</p><h1 class="os-title">${esc(data.title)}</h1>
    <p class="os-lede">${esc(data.intro)}</p><div class="lesson-actions">${actions}</div></div>
    ${image}
  </div>`;
}

function rows(doc, items, progress = false) {
  return items.map(item => {
    check({ file: doc.file, data: item }, { title: 'string', text: 'text', href: 'route', check: 'string?' });
    const attrs = progress ? ` data-tick="${esc(item.check)}"` : '';
    return `<li><a href="${esc(item.href)}"${attrs}><strong>${esc(item.title)}</strong>
      <span>${esc(item.text)}</span><span class="lesson-state">${progress ? `<span hidden>${esc(doc.data.done)}</span>` : ''}<span aria-hidden="true">↗</span></span></a></li>`;
  }).join('');
}

export function renderWorkshops() {
  const doc = copy('workshops');
  const d = doc.data;
  const actions = `<a class="os-primary" href="${esc(d.resources[0].href)}">${esc(d.primary)} →</a>
    <a class="os-link" href="/events/">${esc(d.secondary)}</a>`;
  const board = `<figure class="lesson-board"><a href="/workshops/chipdesign/present/#/board-magnifier">
    <img src="/workshops/chipdesign/assets/workshop-board/whole.webp" width="900" height="620" alt="${esc(d.alt)}">
    <span>${esc(d.caption)} →</span></a></figure>`;
  return page(`${introduction(d, actions, board)}
    <section><h2>${esc(d.materials)}</h2><ul class="lesson-rows">${rows(doc, d.resources)}</ul></section>
    <section class="lesson-end"><div><h2>${esc(d.access)}</h2><p>${esc(d.offline)}</p>
    <a href="/learn/">${esc(d.path)} →</a></div><div><h2>${esc(d.archive)}</h2>
    <a href="/workshops/report/">${esc(d.report)} →</a><a href="/events/">${esc(d.events)} →</a></div></section>`);
}

function lab(d) {
  const operator = (name, label) => `<select required name="${name}" aria-label="${esc(label)}">
    <option value="">${esc(d.select)}</option><option value="&amp;">&amp; AND</option>
    <option value="|">| OR</option><option value="^">^ XOR</option></select>`;
  const tests = ['00','01','10','11'].map((pair, n) =>
    `<tr><td>${pair[0]}</td><td>${pair[1]}</td><td>${['00','01','01','10'][n]}</td><td>–</td></tr>`).join('');
  return `<section id="verilog"><p class="os-kicker">${esc(d.lab)}</p><h2>${esc(d.challenge)}</h2>
    <p>${esc(d.instructions)}</p><noscript><p>${esc(d.fallback)}</p></noscript>
    <form hidden class="lesson-lab">
      <div><div class="lesson-code">
        <div>assign sum = a ${operator('sum', d.sum)} b;</div>
        <div>assign carry = a ${operator('carry', d.carry)} b;</div>
      </div><button class="os-primary" type="submit">${esc(d.test)}</button>
      <p role="status" data-success="${esc(d.success)}" data-retry="${esc(d.retry)}"></p></div>
      <table><caption>${esc(d.output)}</caption><thead><tr><th>A</th><th>B</th>
        <th>${esc(d.expected)}</th><th>${esc(d.result)}</th></tr></thead><tbody>${tests}</tbody></table>
    </form></section>`;
}

export function renderLearn() {
  const doc = copy('learn');
  const d = doc.data;
  const actions = `<a class="os-primary" data-continue data-resume="${esc(d.resume)}" data-finish="${esc(d.complete)}"
    href="${esc(d.steps[0].href)}">${esc(d.start)} →</a>`;
  const diagram = `<figure class="lesson-chip">${asset('chip.svg')}
    <figcaption hidden><span data-count></span> ${esc(d.progress)}</figcaption></figure>`;
  return page(`${introduction(d, actions, diagram)}
    <section><h2>${esc(d.path)}</h2><p hidden data-unavailable="${esc(d.unavailable)}">${esc(d.storage)}</p>
    <ol class="lesson-rows">${rows(doc, d.steps, true)}</ol></section>
    ${lab(d)}
    <section class="lesson-end" id="advanced-hdl"><div><p class="os-kicker">${esc(d.advanced)}</p>
    <h2>${esc(d.extension)}</h2></div><div><p>${esc(d.brief)}</p><p>${esc(d.build)}</p>
    <a href="${esc(d.template_url)}">${esc(d.template)} ↗</a></div></section>
    <section class="lesson-end"><h2>${esc(d.next)}</h2><div>
    <a href="/workshops/chipdesign/reader/#layout-example">${esc(d.layout)} →</a>
    <a href="/ite3/#workbench">${esc(d.exhibit)} →</a>
    <a href="/#why">${esc(d.manufacture)} →</a></div></section>
    <script>${asset('progress.js')}</script>`);
}
