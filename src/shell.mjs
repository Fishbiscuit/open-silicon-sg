import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { schemeCss } from "../design/schemes.mjs";
import { check, readDoc, inline, ContentError } from "./content.mjs";
import { esc } from "./lib.mjs";
import { markSvg, faviconLink } from "./mark.mjs";
import { programmePath } from "./programme.mjs";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const content = name => readDoc(fileURLToPath(new URL("../content/" + name + ".md", import.meta.url))).data;
const site = content("site");
const home = content("home");
export const shellCss = read("shell/shell.css");
const pageCss = [schemeCss({ lightOnly: true }), read("shell/hubs.css"), shellCss, read("vensa-credit.css")].join("\n");

function wordmark(site, path) {
  const suffix = site.wordmark_suffix ? ` <b>${esc(site.wordmark_suffix)}</b>` : "";
  return `<a class="wordmark" href="${path === "/" ? "#top" : "/"}" aria-label="${esc(site.name)}">${markSvg(site)}<span>${esc(site.wordmark)}${suffix}</span></a>`;
}

const sectionIcons = {
  "/events/": '<rect x="3.5" y="5.5" width="17" height="15" rx="2"/><path d="M7.5 3.5v4m9-4v4m-13 3h17m-12 5h2m3 0h2"/>',
  "/designs/": '<rect x="3.5" y="4.5" width="17" height="12" rx="1.5"/><path d="M8 20h8m-9.500-6.500 3.500-4 3 3 2-2 2.500 3"/>',
  "/my-chip/": '<rect x="6.5" y="6.5" width="11" height="11" rx="1"/><path d="M9.500 6.500v-3m5 3v-3m-5 17v-3m5 3v-3m-8-8h-3m3 5h-3m17-5h-3m3 5h-3M10.500 12l1.200 1.200 2-2.400"/>',
};

function navigationLinks(items, path, icons = {}) {
  return items.map(item => {
    check({ file: "content/site.md", data: item }, { href: "route", label: "string" });
    const icon = icons[item.href];
    const href = path === "/" && item.href.startsWith("/#") ? item.href.slice(1) : item.href;
    const current = item.href === path ? "page" : path.startsWith(item.href) ? "location" : "";
    const label = esc(item.label);
    const body = icon ? `<svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg><span aria-hidden="true">${label}</span>` : label;
    return `<a href="${esc(href)}"${icon ? ` aria-label="${label}"` : ""}${current ? ` aria-current="${current}"` : ""}>${body}</a>`;
  }).join("");
}

export function siteHeader(site, path = "/") {
  return `<a class="os-skip" href="#main">${esc(site.skip_label ?? "Skip to content")}</a>
  <header id="top" class="site-head">
    <div class="head-row">${wordmark(site, path)}<nav class="site-nav" aria-label="Sections">${navigationLinks(site.nav, path, sectionIcons)}</nav></div>
    <svg class="site-signal" viewBox="0 0 1200 14" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" vector-effect="non-scaling-stroke" d="M0 7H192L198 1H325L331 7H764L770 13H936L942 7H1200"/></svg>
  </header>`;
}

export function siteFooter(site, credit, path = "/") {
  const github = site.github ? `<a href="${esc(site.github)}">GitHub <span aria-hidden="true">↗</span></a>` : "";
  return `<footer class="site-foot"><div class="wrap">
    <div>${wordmark(site, path)}${site.footer ? `<p>${inline(site.footer)}</p>` : ""}</div>
    <nav aria-label="Resources">${navigationLinks(site.footer_links ?? [], path)}${github}</nav>
    ${credit}
  </div></footer>`;
}

export function renderPage({ title, path, body, description }) {
  const address = esc(new URL(path, "https://opensilicon.sg/").href);
  const label = esc(title + " · " + site.name);
  const summary = esc(description ?? home.hubs?.[path.split("/")[1]]?.intro ?? site.social_description ?? title);
  const credit = site.footer_support_label
    ? `<a class="vensa-credit" href="https://vensa.si/"><span>${esc(site.footer_support_label)}</span><img src="/vensa-wordmark.svg" width="1522" height="339" alt="Vensa"></a>` : "";
  return `<!doctype html><html lang="en"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${label}</title>${faviconLink(site)}
  <link rel="canonical" href="${address}">
  <meta name="description" content="${summary}">
  <meta property="og:url" content="${address}"><meta property="og:title" content="${label}">
  <meta property="og:description" content="${summary}">
  <meta property="og:image" content="https://opensilicon.sg/social-card.png">
  <style>@font-face{font-family:"ABC Areal";src:url(/ABC-Areal.woff2) format("woff2");font-weight:100 900;font-display:swap}
  ${pageCss}</style></head><body>
  ${siteHeader(site, path)}<main id="main" tabindex="-1">${body}</main>${siteFooter(site, credit, path)}
  </body></html>`;
}

function network() {
  const paths = [28, 78, 158, 208].map((y, i) => {
    const x = i % 2 ? 58 : 0;
    const end = 90 + i * 19;
    return `<circle cx="${x + 8}" cy="${y}" r="5"/><path pathLength="1" d="M${x + 13} ${y}H${109 + x / 2}L${109 + x / 2 + Math.abs(y - end)} ${end}H205"/>`;
  }).join("");
  return `<svg class="os-map" viewBox="0 0 480 240" aria-hidden="true">
    <g>${paths}</g><g transform="translate(480 240) rotate(180)">${paths}</g>
    <path class="os-pulse" pathLength="1" d="M13 28H109L171 90H211M269 150H309L371 212H467"/>
    <g transform="translate(195 75)">${markSvg(site, 90)}</g></svg>`;
}

function artwork(name) {
  if (name === "network") return network();
  const file = name === "wafer" ? "04-wafer" : "05-shed";
  const exhibit = content("exhibits/" + file);
  if (exhibit.public !== true) return network();
  return `<figure><img src="/ite3/editorial-root-${name}-cutout.webp" alt="${esc(exhibit.title)}" decoding="async">
    <figcaption>${esc(exhibit.title)} · ${esc(exhibit.makers.join(", "))}</figcaption></figure>`;
}

function hub(name, publicShowcase = false) {
  const data = home.hubs?.[name];
  const file = "content/home.md, " + name;
  if (!data) throw new ContentError(file + ": missing hub");
  check({ file, data }, { title: "string", intro: "text", action: "string", href: "route", artwork: "shed|wafer|network", links: "list" });
  const nav = site.footer_links?.find(item => item.href === "/" + name + "/");
  const links = data.links.filter(link => publicShowcase || link.href !== programmePath).map(link => {
    check({ file, data: link }, { label: "string", text: "text", href: "string" });
    if (!/^(?:https:\/\/|\/(?![\/\\])|mailto:)/.test(link.href)) throw new ContentError(file + ": invalid link");
    return `<li><a href="${esc(link.href)}"><strong>${esc(link.label)}</strong><span class="os-description">${esc(link.text)}</span><span class="os-arrow" aria-hidden="true">${link.href.startsWith("/") ? "→" : "↗"}</span></a></li>`;
  }).join("");
  return `<div class="os-wrap"><section class="os-feature">
    <div><p class="os-kicker">${esc(nav?.label ?? site.name)}</p>
    <h1 class="os-title">${esc(data.title)}</h1>
    <p class="os-lede">${esc(data.intro)}</p>
    <a class="os-primary" href="${esc(data.href)}">${esc(data.action)}<span class="os-arrow" aria-hidden="true">→</span></a></div>
    ${artwork(data.artwork)}
  </section>
  <ul class="os-directory">${links}</ul>
  ${name === "about" && site.credits_label ? `<details class="os-notes"><summary>${esc(site.credits_label)}</summary><p>${inline(site.credits)}</p></details>` : ""}
  </div>`;
}

export const renderCommunity = () => hub("community");
export const renderExplore = ({ publicShowcase = false } = {}) => hub("explore", publicShowcase);
export const renderAbout = () => hub("about");
