import { esc } from "../lib.mjs";

const segments = [
  "M8 2H42L46 6L42 10H8L4 6Z",
  "M47 8L51 12V41L47 45L43 41V12Z",
  "M47 49L51 53V82L47 86L43 82V53Z",
  "M8 84H42L46 88L42 92H8L4 88Z",
  "M3 49L7 53V82L3 86L-1 82V53Z",
  "M3 8L7 12V41L3 45L-1 41V12Z",
  "M8 43H42L46 47L42 51H8L4 47Z"
];

export const display = () => segments.map((d, index) =>
  `<path d="${d}" class="cg-seg" data-bar="${index}"/>`).join("");

const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join("");

// Repeated cells and reticles keep the diagram light enough to serve inline.
export function wafer() {
  return `<svg viewBox="0 0 540 360" aria-hidden="true">
    <defs>
      <linearGradient id="cg-disc" x1="0" x2="1" y1="0" y2=".6">
        ${["--energy","--accent","--m-gold-top","--m-silicon-side","--accent","--energy"].map(
          (colour, i) => `<stop offset="${i/5}" stop-color="var(${colour})"/>`).join("")}
      </linearGradient>
      <pattern id="cg-wafers" patternUnits="userSpaceOnUse" width="24" height="24" x="18">
        <path d="M1 1H23V23H1Z M5 2V22M16 2V22M6 13H23M6 17H23" fill="none" stroke="var(--bg)" stroke-width=".8"/>
        <path d="M7 3H14V11H7Z" fill="var(--energy)" opacity=".4"/>
      </pattern>
    </defs>
    <circle cx="270" cy="184" r="161" fill="var(--energy)"/>
    <circle cx="270" cy="179" r="160" fill="url(#cg-disc)"/>
    <circle cx="270" cy="179" r="156" fill="url(#cg-wafers)"/>
    <rect x="258" y="168" width="24" height="24" fill="var(--accent)" stroke="var(--surface)" stroke-width="3"/>
    <path d="M230 180H250M290 180H310M270 140V160M270 200V220" stroke="var(--surface)" stroke-width="3"/>
  </svg>`;
}

export function die(projects) {
  const pads = repeat(4, side => `<g transform="rotate(${90*side} 270 180)">${repeat(20, n =>
    `<rect x="${121+n*15}" y="16" width="11" height="14" rx="1"/>`)}</g>`);
  return `<svg viewBox="0 0 540 360" aria-hidden="true">
    <defs>
      <pattern id="cg-cells" patternUnits="userSpaceOnUse" width="36" height="36">
        <rect x="1" y="1" width="34" height="34" fill="var(--lay-cell)" stroke="var(--lay-outline)" stroke-opacity=".45"/>
        <path d="M4 6H10V29H29V15H14V6H22M5 21H24V12H32M4 17H18V25M28 4V11" fill="none" stroke="var(--energy)" opacity=".7" stroke-width="1.5"/>
        <path d="M5 10H20M5 24H12M24 3V29M15 4V31" stroke="var(--m-gold-top)" stroke-width="2"/>
      </pattern>
    </defs>
    <rect x="98" y="10" width="344" height="344" fill="var(--m-silicon-edge)"/>
    <rect x="98" y="6" width="344" height="344" fill="var(--energy)"/>
    <g fill="var(--m-gold-top)">${pads}</g>
    <rect x="126" y="36" width="288" height="288" fill="url(#cg-cells)"/>
    <path d="M125 179H417 M270 36V325" stroke="var(--m-gold-top)" stroke-width="5"/>
  </svg>${projects.map((project, i) => `<a class="cg-pad cg-pad-${i}" data-pad="${project.id}" href="#${project.id}" aria-label="${esc(project.title)}">${project.address}</a>`).join("")}`;
}

export function circuit() {
  return `<svg viewBox="0 0 540 360" aria-hidden="true">
    <g data-traces></g>
    ${repeat(7, i => `<path class="cg-trace" data-wire="${i}" d="M275 ${105+i*25}H${315+i*7}V${90+i*30}H389"/>`)}
    <rect x="140" y="63" width="135" height="234" rx="5" fill="var(--energy)"/>
    <text x="207.5" y="187" font-size="21" fill="var(--surface)" text-anchor="middle" data-logic></text>
    <rect x="389" y="65" width="133" height="230" rx="6" fill="var(--text-strong)"/>
    <g transform="translate(405 86) scale(2)">${display()}</g>
  </svg>`;
}
