const gallery = document.querySelector(".cg");
const all = selector => [...gallery.querySelectorAll(selector)];
const cards = all("[data-design]");
const wires = gallery.querySelector("[data-traces]");
let card;

function zoom(view) {
  for (const plane of all("[data-plane]")) plane.hidden = plane.dataset.plane !== view;
  for (const control of all("[data-view]")) control.setAttribute("aria-pressed", control.dataset.view === view);
}

function refresh() {
  const kind = card.dataset.design;
  const toggles = [...card.querySelectorAll("[data-weight]")];
  const weights = toggles.map(button => button.getAttribute("aria-pressed") === "true" ? Number(button.dataset.weight) : 0);
  const {mask, value} = displayState(kind, weights, Number(card.dataset.register || 0));
  const labels = gallery.dataset;
  const label = kind === "shift" ? labels.stored : labels.output;
  card.querySelector("output").textContent = label + " " + value + (value > 9 && kind !== "shift" ? " · " + labels.dark : "");
  if (kind === "shift") toggles[0].textContent = labels.input + " " + weights[0];
  for (const node of all("[data-bar],[data-wire]")) {
    const index = Number(node.dataset.bar ?? node.dataset.wire);
    node.classList.toggle("lit", Boolean(mask & (1 << index)));
  }
  gallery.querySelector("[data-logic]").textContent = card.dataset.logic;
  wires.innerHTML = weights.map((v,index) => {
    const y = 180 + (index - (weights.length - 1) / 2) * 29;
    return `<g class="cg-input-wire ${v ? "lit" : ""}">
      <path d="M55 ${y}H140"/><circle cx="50" cy="${y}" r="5"/>
      <text x="20" y="${y+6}" font-size="19">${kind === "shift" ? v : Number(toggles[index].dataset.weight)}</text>
    </g>`;
  }).join("");
}

function choose() {
  card = cards.find(item => item.dataset.design === location.hash.slice(1)) || cards[0];
  for (const item of cards) item.hidden = item !== card;
  for (const link of all("[data-pick],[data-pad]")) {
    const selected = (link.dataset.pick || link.dataset.pad) === card.dataset.design;
    if (selected) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
  refresh();
}

gallery.addEventListener("click", event => {
  const link = event.target.closest("[data-pick],[data-pad]");
  if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    choose();
    if (link.dataset.pad && matchMedia("(max-width: 800px)").matches) {
      gallery.querySelector(".cg-pick").scrollIntoView({block:"start"});
    }
    return;
  }
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.view) return zoom(button.dataset.view);
  const toggles = [...card.querySelectorAll("[data-weight]")];
  if (button.hasAttribute("data-weight")) button.setAttribute("aria-pressed", button.getAttribute("aria-pressed") !== "true");
  if (button.hasAttribute("data-next")) {
    card.dataset.register = clockEdge(Number(card.dataset.register || 0), toggles[0].getAttribute("aria-pressed") === "true");
  }
  if (button.hasAttribute("data-reset")) {
    card.dataset.register = 0;
    for (const toggle of toggles) toggle.setAttribute("aria-pressed", "false");
  }
  refresh();
});

window.addEventListener("hashchange", choose);
zoom("die");
choose();
