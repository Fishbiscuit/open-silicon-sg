// The fabrication line is almost 1 MB of SVG. Keep it off the opening path.
// The nine written steps remain usable if the drawing cannot load.
(() => {
  const stage = document.querySelector("[data-fab] .fab-stage");
  if (!stage) return;
  const near = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    near.disconnect();
    import("./fab-motion.js").catch(error => console.warn("Fabrication drawing unavailable", error));
  }, { rootMargin: "80px 0px" });
  near.observe(stage);
})();
