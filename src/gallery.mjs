import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { readDoc, check } from "./content.mjs";
import { esc } from "./lib.mjs";
import { wafer, die, circuit, display } from "./gallery/illustrations.mjs";
import { displayState, clockEdge } from "./gallery/model.mjs";

const content = path => readDoc(fileURLToPath(new URL("../content/" + path, import.meta.url))).data;
const asset = name => readFileSync(new URL("./gallery/" + name, import.meta.url), "utf8");
const copy = content("chips/index.md");

export function galleryProjects() {
  const projects = [];
  for (const row of copy.projects) {
    check({file:"chips/index.md",data:row}, {
      id:"binary|shift|sums", file:"string", address:"number", label:"string",
      prompt:"text", logic:"string", inputs:"list"
    });
    const record = content("exhibits/" + row.file);
    if (record.public !== true || record.kind !== "chip") continue;
    const name = new URL(record.source_link).pathname.split("/").pop();
    if (!/^tt_um_wokwi_\d+$/.test(name)) throw new Error("Check Tiny Tapeout archive ID in " + row.file);
    const model = "https://shuttle-assets.tinytapeout.com/ttsky25b/" + name + "/" + name + ".oas";
    projects.push({
      ...row, ...record, href: "/chips/#" + row.id,
      layout: "https://gds-viewer.tinytapeout.com/?model=" + encodeURIComponent(model) + "&pdk=sky130A",
      verilog: copy.archive + name + "/" + name + ".v",
      companion: "/ite3/" + new URL(record.companion).hash
    });
  }
  return projects;
}

function projectCard(p) {
  const switches = p.inputs.map(weight => `<button type="button" data-weight="${weight}" aria-pressed="false">${p.id === "shift" ? esc(copy.input) + " 0" : weight}</button>`).join("");
  return `<article id="${p.id}" data-design="${p.id}" data-logic="${esc(p.logic)}">
    <h2>${esc(p.title)}</h2>
    <p class="cg-maker">${esc(p.makers.join(", "))} · ${esc(copy.address)} ${p.address}</p>
    <p>${esc(p.prompt)}</p>
    <div class="cg-console">
      <div>
        <div class="cg-inputs">${switches}
        ${p.id === "shift" ? `<button type="button" data-next>${esc(copy.step)}</button>` : ""}</div>
        <div class="cg-state"><output aria-live="polite"></output><button type="button" data-reset>${esc(copy.reset)}</button></div>
      </div>
      <svg viewBox="-10 -8 70 110" aria-hidden="true">${display()}</svg>
    </div>
    <div class="cg-links">
      <a href="${esc(p.layout)}">${esc(copy.layout)} ↗</a>
      <a href="${esc(p.verilog)}">${esc(copy.source)} ↗</a>
      <a href="${esc(p.companion)}">${esc(copy.explore)} →</a>
    </div>
  </article>`;
}

export function renderGallery() {
  const projects = galleryProjects();
  if (!projects.length) throw new Error("The chip gallery needs a public Open Chip Lab design");
  const scales = ["wafer","die","circuit"];
  return `<style>${asset("gallery.css")}</style>
  <div class="os-wrap cg" data-input="${esc(copy.input)}" data-output="${esc(copy.readout)}" data-dark="${esc(copy.dark)}" data-stored="${esc(copy.stored)}">
    <header><p class="os-kicker">${esc(copy.kicker)}</p><h1 class="os-title">${esc(copy.title)}</h1>
    <p class="os-lede">${esc(copy.lede)}</p></header>
    <noscript><p>${esc(copy.noscript)}</p><style>.cg .cg-console,.cg .cg-pick,.cg .cg-scale,.cg .cg-pad{display:none}</style></noscript>
    <div class="cg-grid">
      <section aria-label="${esc(copy.scale)}">
        <div class="cg-scale">${scales.map((key,i)=>`<button type="button" data-view="${key}">${esc(copy.levels[i])}</button>`).join("")}</div>
        ${scales.map((key,i)=>`<figure data-plane="${key}" ${i===1?"":"hidden"}><div class="cg-art">${[wafer,die,circuit][i](projects)}</div><figcaption>${esc(copy[key])}</figcaption></figure>`).join("")}
      </section>
      <section aria-label="${esc(copy.chooser)}">
        <nav class="cg-pick">${projects.map(p=>`<a data-pick="${p.id}" href="#${p.id}">${esc(p.label)}</a>`).join("")}</nav>
        ${projects.map(projectCard).join("")}
      </section>
    </div>
    <section class="cg-story"><h2>${esc(copy.story)}</h2><div><p>${esc(copy.journey)}</p>
      <a href="https://tinytapeout.com/chips/ttsky25b/">${esc(copy.run)} ↗</a></div>
    </section>
  </div>
  <script type="module">${displayState.toString()}\n${clockEdge.toString()}\n${asset("play.js")}</script>`;
}
