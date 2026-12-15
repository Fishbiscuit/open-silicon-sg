// Motion and lookup for the workshop, design and chip pages. Everything here is
// an addition: the pages read in full without it.
(() => {
  const root = document.documentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const all = (selector, from = document) => [...from.querySelectorAll(selector)];
  root.classList.add("mk-js");

  // Cards, drawings and chip maps play once, when they come into view.
  const seen = new IntersectionObserver((entries) => {
    let order = 0;
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.style.setProperty("--d", order++);
      entry.target.classList.add("seen");
      seen.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  all("[data-reveal],.mk-map").forEach((el) => seen.observe(el));

  // Running designs play only while they are on screen. Each has its own button.
  const label = (button, stopped) => {
    button.hidden = false;
    button.toggleAttribute("data-stopped", stopped);
    button.setAttribute("aria-label", `${stopped ? "Play" : "Pause"}: ${button.dataset.name}`);
  };
  const loops = new Map(all("video[data-loop]").map((video) => [video, { stopped: still.matches, visible: false, button: video.closest("li").querySelector("[data-loop-toggle]") }]));
  const apply = (video) => { const { stopped, visible } = loops.get(video); if (!stopped && visible) video.play().catch(() => {}); else video.pause(); };
  const watch = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) { loops.get(target).visible = isIntersecting; apply(target); }
  }, { threshold: 0.35 });
  for (const [video, loop] of loops) {
    label(loop.button, loop.stopped);
    loop.button.addEventListener("click", () => { loop.stopped = !loop.stopped; label(loop.button, loop.stopped); apply(video); });
    watch.observe(video);
  }

  // Mark the part being read in the page links, and keep that link in view.
  for (const nav of all("[data-jump]")) {
    const head = document.querySelector(".site-head");
    const size = () => root.style.setProperty("--head", (getComputedStyle(head).position === "sticky" ? head.offsetHeight : 0) + "px");
    size(); addEventListener("resize", size);
    const links = all("a", nav), parts = links.map((link) => document.getElementById(link.hash.slice(1)));
    let now = -1, queued = false;
    const mark = () => {
      queued = false;
      const line = innerHeight * .4;
      let at = parts.findLastIndex((part) => part.getBoundingClientRect().top <= line);
      if (at > -1 && innerHeight + scrollY >= root.scrollHeight - 4) at = parts.length - 1;
      if (at === now) return;
      now = at;
      links.forEach((link, i) => i === at ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current"));
      nav.firstElementChild.scrollTo({ left: at > -1 ? links[at].offsetLeft - 60 : 0, behavior: still.matches ? "auto" : "smooth" });
    };
    addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
    mark();
  }

  // One talk at a time.
  const talks = all(".mk-watch video");
  talks.forEach((video) => video.addEventListener("play", () => talks.forEach((other) => { if (other !== video) other.pause(); })));

  // The home page walks through the workshops. Pointing at a date shows its photo.
  for (const reel of all("[data-reel]")) {
    const rows = all("ol>li", reel), photos = all(".mk-reel-photos>a", reel), button = reel.querySelector("[data-reel-toggle]");
    let at = 0, stopped = still.matches, near = false, held = false, left = 5000, since = 0, timer = 0;
    const show = (i) => {
      at = i;
      rows.forEach((row, n) => row.toggleAttribute("data-on", n === i));
      photos.forEach((photo, n) => photo.toggleAttribute("data-on", n === i));
      left = 5000;
    };
    const update = () => {
      clearTimeout(timer);
      if (since) { left = Math.max(300, left - (performance.now() - since)); since = 0; }
      const go = near && !stopped && !held;
      reel.classList.toggle("running", !stopped);
      reel.classList.toggle("held", !go);
      if (go) { since = performance.now(); timer = setTimeout(() => { since = 0; show((at + 1) % rows.length); update(); }, left); }
    };
    rows.forEach((row, i) => {
      const pick = () => { if (i !== at) { since = 0; show(i); } held = true; update(); };
      row.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") pick(); });
      row.addEventListener("focusin", pick);
    });
    const free = () => { held = false; update(); };
    reel.querySelector("ol").addEventListener("pointerleave", free);
    reel.addEventListener("focusout", (event) => { if (!reel.contains(event.relatedTarget)) free(); });
    const draw = () => { label(button, stopped); update(); };
    button.addEventListener("click", () => { stopped = !stopped; held = false; draw(); });
    new IntersectionObserver(([entry]) => { near = entry.isIntersecting; update(); }, { threshold: 0.3 }).observe(reel);
    draw();
  }

  // The showcase moves along by itself and goes round. It waits while someone is
  // pointing at it, swiping it or using the keyboard in it.
  for (const box of all("[data-drift]")) {
    const rail = box.querySelector(".mk-rail"), button = box.querySelector("[data-drift-toggle]");
    let stopped = still.matches, near = false, over = false, inside = false, until = 0, at = 0, last = 0, frame = 0;
    const going = () => !stopped && near && !over && !inside;
    const step = (now) => {
      frame = 0;
      if (!going()) return;
      const passed = Math.min(50, now - last); last = now;
      if (now < until) at = rail.scrollLeft;
      else {
        const width = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
        at += passed * .035;
        if (rail.scrollWidth - rail.clientWidth - at < width) { rail.append(rail.firstElementChild); at -= width; }
        rail.scrollLeft = at;
      }
      frame = requestAnimationFrame(step);
    };
    const update = () => { if (!frame) { last = performance.now(); at = rail.scrollLeft; frame = requestAnimationFrame(step); } };
    const wait = () => { until = performance.now() + 2500; };
    rail.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") { over = true; update(); } });
    rail.addEventListener("pointerleave", () => { over = false; update(); });
    rail.addEventListener("focusin", (event) => { inside = event.target.matches(":focus-visible"); update(); });
    rail.addEventListener("focusout", () => { inside = false; update(); });
    for (const type of ["touchstart", "touchmove", "touchend", "wheel"]) rail.addEventListener(type, wait, { passive: true });
    button.addEventListener("click", () => { stopped = !stopped; label(button, stopped); update(); });
    new IntersectionObserver(([entry]) => { near = entry.isIntersecting; update(); }, { threshold: 0.3 }).observe(rail);
    label(button, stopped);
  }

  // Photos open in place, with arrow keys and swipes to move along.
  for (const viewer of all(".mk-viewer")) {
    const links = all("[data-photo]"), image = viewer.querySelector("img"), caption = viewer.querySelector("p");
    let at = 0, startX = 0;
    const show = (i) => {
      at = (i + links.length) % links.length;
      image.src = links[at].href;
      image.alt = caption.textContent = links[at].querySelector("img").alt;
    };
    links.forEach((link, i) => link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault(); show(i); viewer.showModal();
    }));
    all("[data-step]", viewer).forEach((button) => { button.hidden = links.length < 2; button.addEventListener("click", () => show(at + Number(button.dataset.step))); });
    viewer.querySelector("[data-close]").addEventListener("click", () => viewer.close());
    viewer.addEventListener("click", (event) => { if (event.target === viewer) viewer.close(); });
    viewer.addEventListener("keydown", (event) => { const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key]; if (step) show(at + step); });
    viewer.addEventListener("pointerdown", (event) => { startX = event.clientX; });
    viewer.addEventListener("pointerup", (event) => { const moved = event.clientX - startX; if (event.pointerType !== "mouse" && Math.abs(moved) > 48) show(at - Math.sign(moved)); });
    viewer.addEventListener("close", () => links[at].focus());
  }

  // Chip lookup. Other pages pass the words along in the address after the #.
  const found = document.querySelector(".mk-found");
  for (const form of all("[data-chip-search]")) form.addEventListener("submit", (event) => {
    event.preventDefault();
    const words = form.elements.q.value.trim();
    if (!found) location.href = "/my-chip/#q=" + encodeURIComponent(words);
    else { const next = "#q=" + encodeURIComponent(words); if (location.hash === next) route(); else location.hash = next; }
  });
  let index;
  const load = () => index ??= fetch("/my-chip/designs.json").then((response) => response.json()).then((runs) =>
    runs.flatMap((run) => run.designs.map(([id, title, maker, address, x, y, w, h]) => ({ run, id, title, maker, address, x, y, w, h }))));
  const el = (tag, text, parent, attrs = {}) => { const node = document.createElement(tag); if (text) node.textContent = text; Object.assign(node, attrs); parent?.append(node); return node; };
  const plain = (text) => text.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

  function card(design) {
    found.replaceChildren();
    const box = el("div", "", found, { className: "mk-card" }), words = el("div", "", box);
    el("h3", design.title, words);
    const facts = el("dl", "", words);
    for (const [name, value] of [["Made by", design.maker], ["Shared chip", design.run.name], ["Project number", design.address], ["Now", "Being made"], ["Chips expected", design.run.expected], ["Shipping begins", design.run.shipping]]) { el("dt", name, facts); el("dd", String(value), facts); }
    el("a", "Open this design on Tiny Tapeout", words, { href: `https://tinytapeout.com/chips/${design.run.id}/${design.id}` });
    const source = document.querySelector(`[data-run="${design.run.id}"] .mk-map`);
    if (source) {
      const map = source.cloneNode(true), ns = "http://www.w3.org/2000/svg";
      map.classList.remove("seen");
      map.setAttribute("aria-label", `${design.title}, on the layout of ${design.run.name}`);
      const mask = map.querySelector("mask"); mask.id = "m-found"; map.querySelector(".mk-veil").setAttribute("mask", "url(#m-found)");
      for (const group of all(".mk-holes,.mk-tiles", map)) {
        const rect = document.createElementNS(ns, "rect");
        for (const [name, value] of [["x", design.x * 132], ["y", design.y * 62], ["width", design.w * 132], ["height", design.h * 62]]) rect.setAttribute(name, value);
        rect.style.setProperty("--i", 12); group.replaceChildren(rect);
      }
      box.append(map); map.getBoundingClientRect(); seen.observe(map);
    }
  }
  async function route() {
    if (!found) return;
    const hash = decodeURIComponent(location.hash.slice(1));
    if (!hash) return found.replaceChildren();
    const designs = await load();
    if (!hash.startsWith("q=")) {
      const design = designs.find((d) => `${d.run.id}/${d.id}` === hash);
      if (design) { card(design); found.scrollIntoView({ block: "center", behavior: still.matches ? "auto" : "smooth" }); }
      return;
    }
    const words = hash.slice(2), query = plain(words);
    document.getElementById("q").value = words;
    const matches = query ? designs.filter((d) => plain(`${d.title} ${d.maker}`).includes(query) || plain(d.maker).replaceAll(" ", "").includes(query.replaceAll(" ", ""))) : [];
    if (matches.length === 1) return card(matches[0]);
    found.replaceChildren();
    if (!matches.length) { el("p", found.dataset.empty, found); return; }
    el("p", `${matches.length} designs match. Choose yours.`, found).style.marginBottom = "12px";
    const list = el("ul", "", found);
    for (const design of matches.slice(0, 40)) {
      const button = el("button", "", el("li", "", list), { type: "button" });
      el("b", design.title, button); el("span", design.maker, button); el("span", design.run.name, button);
      button.addEventListener("click", () => { location.hash = `${design.run.id}/${design.id}`; });
    }
    if (matches.length > 40) el("p", "Showing the first 40. Add another word to narrow it down.", found);
  }
  addEventListener("hashchange", route);
  route();
})();
