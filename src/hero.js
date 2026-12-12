// Hero player: each object opens, its chip lifts out, the die's floorplan
// untilts into plan view, and one cell's schematic is drawn over its layout.
// After the last object the dive keeps going into the silicon crystal, one
// atom becomes the hub's tile, and the sequence rests on that end card.
(() => {
  const root = document.querySelector("[data-hero]");
  if (!root) return;
  const DATA = JSON.parse(root.querySelector("#hero-data").textContent);
  const stage = root.querySelector(".stage");
  const capEl = root.querySelector(".caption");
  const figEl = root.querySelector('[data-corner="fig"]');
  const titleEl = root.querySelector('[data-corner="title"]');
  const bar = root.querySelector(".scalebar i");
  const barLabel = root.querySelector(".scalebar span");
  const chips = [...root.querySelectorAll("[data-jump]")];
  const replay = root.querySelector("[data-replay]");
  const pauseBtn = root.querySelector("[data-pause]");
  const motes = root.querySelector("canvas.motes");
  const scrub = root.querySelector("[data-scrub]");
  const hint = root.querySelector("[data-flip-hint]");
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  // Source choreography is mapped to a 15-second slot for each everyday object.
  const OBJECT_SPEED = 0.8;
  const SEG = Object.fromEntries(Object.entries({ in: [0, 0.9], explode: [1.7, 3.5], zoom: [4.3, 6.4], join: [5.7, 6.1], x1: [6.0, 6.7], die: [6.0, 7.8], morph: [7.7, 9.0], plan: [8.9, 10.9], x2: [10.4, 11.0], cell: [10.6, 12.4], sch: [12.2, 13.8], out: [14.8, 15.4] }).map(([name, times]) => [name, times.map(t => t / OBJECT_SPEED)]));
  const SOURCE_BEAT = 15.4 / OBJECT_SPEED;
  const BEAT = 15;
  // The end card starts once the last object's schematic has been drawn.
  const E = { cellOut: [0, 1.5], latIn: [0.5, 1.5], latZoom: [0.8, 4.2], pick: [3.6, 4.4], morph: [4.3, 5.7], cells: [5.4, 6.8], label: [6.5, 7.1], slide: [7.0, 8.4], trace: [7.3, 9.1], name: [8.1, 9.3] };
  const END_LEN = 10.4;
  // Between the last object and the end card: an open chip, signed in its metal.
  // After the zoom the signed project's sheets lift apart, hold, and settle again.
  const O = { cellOut: [0, 1.2], in: [0.4, 1.4], spot: [1.2, 3.4], zoom: [3.2, 5.4], peel: [5.7, 6.9], settle: [8.7, 9.6] };
  const OPEN_LEN = DATA.open ? 10 : 0;
  // What each circuit does once it's drawn: seconds after the schematic finishes,
  // each input listing [when, new value]. Everything else follows 0.3 s behind.
  const RUNS = {
    inv: { end: 4.8, inputs: { a: [[1.1, 1], [3.1, 0]] }, nodes: ({ a }) => ({ y: 1 - a, down: a }) },
    nand2: { end: 5.8, inputs: { a: [[1.1, 1], [4.0, 0]], b: [[2.4, 1]] }, nodes: ({ a, b }) => ({ pa: 1 - a, pb: 1 - b, y: 1 - a * b, down: a * b }) },
    sram: { end: 5.4, inputs: { drive: [[1.0, 1], [3.9, 0]], wl: [[1.7, 1], [3.4, 0]], q: [[2.3, 1]] }, nodes: ({ q, drive, wl }) => ({ nq: 1 - q, bl: drive, acc: wl * drive, one: 1, zero: 0 }) },
  };
  const CLOSER = [-0.6, 1.0]; // the camera leans in while a circuit runs
  const HOLD = DATA.beats.map((b) => (RUNS[b.flip] ? RUNS[b.flip].end - (SEG.out[0] - SEG.sch[1]) : 0));
  // What an object does before the camera moves in: the scene waits at ACT_AT while it plays.
  const ACT_AT = 5.2;
  const ACTS = { card: { len: 1.5, lit: 1.15 }, cooker: { len: 2.1, lit: 0.8 } };
  const ACT = DATA.beats.map((b) => ACTS[b.id]?.len ?? 0);
  const LAST = DATA.beats.length - 1;
  const SOURCE_END = HOLD.map((h, i) => ACT[i] + (i === LAST ? (h ? SEG.out[0] + h : SEG.sch[1] + 0.6) : SOURCE_BEAT + h));
  const AT = DATA.beats.map((_, i) => i * BEAT);
  const OPEN_AT = DATA.beats.length * BEAT;
  // Start the first object assembled; keep its full fifteen seconds of screen time.
  const objectTime = (i, seconds) => {
    const start = i === 0 ? 1.3 : 0;
    return start + Math.min(1, Math.max(0, seconds / BEAT)) * (SOURCE_END[i] - start);
  };
  const warp = (i, t) => (t < ACT_AT ? t : Math.max(ACT_AT, t - ACT[i]));
  const END_AT = OPEN_AT + OPEN_LEN;
  const TOTAL = END_AT + END_LEN;
  // Each button covers its part of the sequence: one object, or the open chip through to the end card.
  const starts = chips.map((c) => (c.dataset.jump === "open" ? OPEN_AT : AT[Number(c.dataset.jump)]));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (t, [a, b]) => clamp((t - a) / (b - a));
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const lift = (x) => ease(Math.pow(x, 0.72)); // parts weigh less than the camera: they leave sooner and settle longer
  const lerp = (a, b, t) => a + (b - a) * t;
  const fx = (v) => Math.round(v * 1000) / 1000;
  // Zoom keeps more digits than position: the scenes sit far from the origin, so a rounded zoom jolts the whole view.
  const fine = (v) => Math.round(v * 1e6) / 1e6;

  const beats = DATA.beats.map((b, i) => {
    const q = (sel) => stage.querySelector(sel);
    const obj = q(`[data-layer="${b.id}"]`);
    const die = q(`[data-layer="${b.id}-die"]`);
    const cells = q(`[data-layer="${b.id}-cells"]`);
    return {
      ...b,
      hold: HOLD[i],
      i,
      act: ACTS[b.id],
      field: obj.querySelector(".field"),
      flows: [...obj.querySelectorAll(".flow")].map((el) => ({ el, at: el.dataset.at.split(" ").map(Number) })),
      fades: [...obj.querySelectorAll(".ck-heat")].map((el) => ({ el, at: el.dataset.at.split(" ").map(Number) })),
      obj,
      die,
      cells,
      objCam: obj.querySelector(".cam"),
      parts: [...obj.querySelectorAll("[data-part]")].map((el) => ({ el, ex: el.dataset.ex.split(" ").map(Number), order: Number(el.dataset.order || 0), reveal: el.hasAttribute("data-reveal") })),
      dims: [...obj.querySelector(".cam").children].filter((el) => !el.matches("[data-keep],.chip-glow,defs") && !el.querySelector("[data-keep]")),
      dieCam: die.querySelector(".cam"),
      layout: die.querySelector(".layout"),
      iso: die.querySelector(".layout").dataset.iso.split(" ").map(Number),
      plan: die.querySelector(".layout").dataset.plan.split(" ").map(Number),
      pkgBits: [...die.querySelectorAll(".pkg > *:not(.layout)")],
      lid: die.querySelector('[data-part="lid"]'),
      mark: die.querySelector(".focus-mark"),
      fpLabs: die.querySelector(".fp-labs"),
      cellCam: cells.querySelector(".cam"),
      cellBody: cells.querySelector(".cells"),
      cellHalo: cells.querySelector(".cell-halo"),
      sch: [...cells.querySelectorAll(".sch")],
      schDots: [...cells.querySelectorAll(".sch-n,.sch-b,.sch-t")],
      run: RUNS[b.flip] && {
        ...RUNS[b.flip],
        paths: [...cells.querySelectorAll(".flip")],
        bits: [...cells.querySelectorAll(".bit")].map((el) => ({ el, face: el.querySelector(".bit-face"), one: el.querySelector(".bit-1"), zero: el.querySelector(".bit-0") })),
        manual: null,
      },
    };
  });

  const openLayer = stage.querySelector('[data-layer="open"]');
  const OP = openLayer && { D: DATA.open, cam: openLayer.querySelector(".cam"), die: openLayer.querySelector(".open-die"), ring: openLayer.querySelector(".art-ring"), scrim: openLayer.querySelector(".art-scrim"), sheets: [...openLayer.querySelectorAll(".art-l")].map((el) => ({ el, i: Number(el.dataset.l), ink: el.querySelector(".art-ink"), back: el.querySelector(".art-back"), edge: el.querySelector(".art-edge") })), labels: [...openLayer.querySelectorAll(".art-lab")] };
  const endLayer = stage.querySelector('[data-layer="end"]');
  const EN = endLayer && {
    D: DATA.end,
    latCam: endLayer.querySelector(".lat-cam"),
    lattice: endLayer.querySelector(".lattice"),
    rest: [endLayer.querySelector(".bonds"), ...endLayer.querySelectorAll(".atoms circle:not(.pick)")],
    pick: endLayer.querySelector(".pick"),
    tile: endLayer.querySelector(".end-tile"),
    frame: endLayer.querySelector(".end-tile .frame"),
    core: endLayer.querySelector(".end-core"),
    rows: [0, 1, 2, 3, 4].map((r) => [...endLayer.querySelectorAll(`.end-tile [data-r="${r}"]`)]),
    label: endLayer.querySelector(".end-tile .g"),
    tracks: [...endLayer.querySelectorAll(".end-trace .tr")],
    sig: endLayer.querySelector(".end-trace .sig"),
    bits: [...endLayer.querySelectorAll(".end-trace .node,.end-trace .pad,.end-trace .pad-slot")],
    name: endLayer.querySelector(".end-name"),
  };

  const camAt = (el, s, p, q) => el.setAttribute("transform", `translate(${fx(q[0] - s * p[0])} ${fx(q[1] - s * p[1])}) scale(${fine(s)})`);
  // Focus pulls: a blur that only touches the style when it changes.
  const blur = (el, px) => {
    const v = px < 0.15 ? "none" : `blur(${(Math.round(px * 4) / 4).toFixed(2)}px)`;
    if (el._f !== v) { el.style.filter = v; el._f = v; }
  };
  const show = (el, o) => {
    const v = o < 0.002 ? 0 : o > 0.998 ? 1 : fx(o);
    if (el._o !== v) { el.style.opacity = v; el.style.visibility = v ? "visible" : "hidden"; el._o = v; }
  };

  // Scale bar: the 1-2-5 length nearest 100 px on screen.
  function scaleBar(pxPerUm) {
    if (!(pxPerUm > 0)) return;
    let best = null;
    for (let e = -5; e <= 6; e++) for (const m of [1, 2, 5]) {
      const um = m * Math.pow(10, e);
      const px = um * pxPerUm;
      if (px >= 40 && px <= 180 && (!best || Math.abs(Math.log(px / 100)) < Math.abs(Math.log(best.px / 100)))) best = { um, px };
    }
    if (!best) return;
    bar.parentElement.style.opacity = "";
    const label = best.um >= 1000 ? `${best.um / 1000} mm` : best.um >= 1 ? `${best.um} µm` : `${Number((best.um * 1000).toPrecision(2))} nm`;
    bar.style.width = `${best.px.toFixed(1)}px`;
    if (barLabel.textContent !== label) barLabel.textContent = label;
  }

  let capIndex = null;
  function caption(key, text) {
    if (capIndex === key) return;
    capIndex = key;
    capEl.classList.remove("on");
    clearTimeout(caption.timer);
    if (text) caption.timer = setTimeout(() => { capEl.textContent = text; capEl.classList.add("on"); }, 220);
  }

  // One input easing through its changes.
  const level = (s, changes) => changes.reduce((v, [at, to]) => lerp(v, to, ease(seg(s, [at, at + 0.4]))), 0);
  function drawRun(run, s) {
    const read = (at) => Object.fromEntries(Object.entries(run.inputs).map(([k, changes]) => [k, level(at, changes)]));
    // Once someone taps an input the circuit follows their values instead of the script.
    const vals = run.manual ? { ...run.manual, ...run.nodes(run.manual) } : { ...read(s), ...run.nodes(read(s - 0.3)) };
    const ready = run.manual ? 1 : ease(seg(s, [0, 0.4]));
    for (const el of run.paths) el.style.strokeDashoffset = fx(1 - vals[el.dataset.on] * ready);
    // Each bit turns over like a tile, showing its new value on the way back.
    for (const { el, face, one, zero } of run.bits) {
      const v = vals[el.dataset.bit];
      if (el.dataset.name) { const label = `${el.dataset.name}: ${v > 0.5 ? 1 : 0}`; if (el._l !== label) { el.setAttribute("aria-label", label); el._l = label; } }
      el.style.opacity = fx(ready * (el.dataset.show ? vals[el.dataset.show] : 1));
      face.setAttribute("transform", `scale(1 ${fx(Math.abs(2 * v - 1))})`);
      one.style.opacity = v > 0.5 ? 1 : 0;
      zero.style.opacity = v > 0.5 ? 0 : 1;
    }
  }

  const stageNow = (b, t) => (t < SEG.x1[0] + 0.35 ? 0 : t < SEG.x2[0] + 0.3 ? 1 : 2);
  function drawBeat(b, raw, cssScale) {
    const t = warp(b.i, raw), s = raw - ACT_AT;
    const W = b.W, H = b.H, C = [W / 2, H / 2];
    // Object stage.
    const oIn = ease(seg(t, SEG.in));
    const z = ease(seg(t, SEG.zoom));
    const eE = ease(seg(t, [SEG.explode[0] - 0.2, SEG.explode[1] + 0.4]));
    const push = 1 + 0.035 * ease(seg(t, [0, SEG.zoom[0]])); // a slow dolly-in while we look
    const sObj = lerp(b.restZ, 1, eE) * push * Math.exp(Math.log(b.objZoom) * z);
    const pA = [lerp(b.restC[0], C[0], eE), lerp(b.restC[1], C[1], eE)];
    const pObj = [lerp(pA[0], b.objFocus[0], z), lerp(pA[1], b.objFocus[1], z)];
    camAt(b.objCam, sObj, pObj, [C[0], C[1] + (1 - oIn) * 14]);
    // The tap: the card dips to the reader just before it comes apart, and the field wakes.
    const press = b.tap ? ease(seg(t, [1.4, 1.8])) * (1 - ease(seg(t, [2.0, 2.45]))) : 0;
    const px = b.tap ? b.tap[0] * press : 0, py = b.tap ? b.tap[1] * press : 0;
    for (const p of b.parts) {
      const e = lift(clamp((t - SEG.explode[0] - p.order * 0.16) / (SEG.explode[1] - SEG.explode[0])));
      p.el.setAttribute("transform", `translate(${fx(p.ex[0] * e + px)} ${fx(p.ex[1] * e + py)})`);
      if (p.reveal) p.el.style.opacity = fx(clamp(e * 2.5));
    }
    for (const f of b.flows) f.el.style.strokeDashoffset = fx(1 - ease(seg(s, f.at)));
    for (const f of b.fades) f.el.style.opacity = fx(ease(seg(s, f.at)));
    for (const el of b.dims) { el.style.opacity = fx(1 - 0.82 * z); if (!still.matches) blur(el, z * 3); }
    if (b.field) b.field.style.opacity = fx(ease(seg(t, [1.5, 1.9])) * (1 - 0.82 * z)); // silent until the tap
    b.obj.classList.toggle("lit", b.act ? s > b.act.lit : t > SEG.explode[0] + 0.6);
    show(b.obj, oIn * (1 - seg(t, SEG.x1)));
    if (!still.matches) blur(b.obj, 9 * ease(seg(t, SEG.x1)));

    // Die stage.
    const xd = seg(t, SEG.join);
    const d1 = ease(seg(t, SEG.die));
    const m = ease(seg(t, SEG.morph));
    const pz = seg(t, SEG.plan);
    const pe = ease(pz);
    // The package lands on the chip at the same size and place, then takes over the camera.
    const sDie0 = lerp(b.dieFit * sObj, 1.9, d1);
    const sDie = sDie0 * Math.exp(Math.log(b.planZoom) * pe);
    const v = ease(clamp(pz * 1.7));
    const pStart = [lerp(b.dieAnchor[0], b.dieCentre[0], d1), lerp(b.dieAnchor[1], b.dieCentre[1], d1)];
    const pDie = [lerp(pStart[0], b.dieFocus[0], v), lerp(pStart[1], b.dieFocus[1], v)];
    camAt(b.dieCam, sDie, pDie, [C[0] + sObj * (b.objFocus[0] - pObj[0]), C[1] + sObj * (b.objFocus[1] - pObj[1])]);
    const M = b.iso.map((a, i) => lerp(a, b.plan[i], m));
    b.layout.setAttribute("transform", `matrix(${M.map(fine).join(" ")})`);
    const pkgO = 1 - clamp(m * 1.4);
    for (const el of b.pkgBits) el.style.opacity = fx(pkgO);
    if (b.lid) b.lid.setAttribute("transform", `translate(0 ${fx(-60 * d1)})`), (b.lid.style.opacity = fx((1 - d1) * pkgO));
    if (b.mark) b.mark.style.opacity = fx(clamp(pz * 3) * (1 - clamp((pz - 0.7) * 4)));
    // The parts are named once the floorplan lies flat, and the names go as the camera dives.
    if (b.fpLabs) b.fpLabs.style.opacity = fx(clamp(m * 3 - 1.6) * (1 - clamp((pz - 0.14) * 5)));
    show(b.die, xd * (1 - seg(t, SEG.x2)));
    if (!still.matches) blur(b.die, 9 * ease(seg(t, SEG.x2)));

    // Cell stage.
    const xc = seg(t, SEG.x2);
    const c = ease(seg(t, SEG.cell));
    const settle = 1 + 0.045 * ease(seg(t, [SEG.cell[1], SOURCE_BEAT + b.hold])); // keep drifting in while the schematic draws
    const closer = b.run ? ease(seg(t - SEG.sch[1], CLOSER)) : 0;
    const sCell = b.cellFit * Math.exp(Math.log(b.cellZoom) * c) * settle * (1 + 0.3 * closer);
    const p0 = [(C[0] - b.cellOrigin[0]) / b.cellFit, (C[1] - b.cellOrigin[1]) / b.cellFit];
    const vc = ease(clamp(seg(t, SEG.cell) * 1.4));
    const pc = [lerp(p0[0], b.cellFocus[0], vc), lerp(p0[1], b.cellFocus[1], vc)];
    camAt(b.cellCam, sCell, pc, C);
    const d = ease(seg(t, SEG.sch));
    b.cellBody.style.opacity = fx(1 - 0.5 * d - 0.26 * closer);
    b.cellHalo.style.opacity = fx(clamp(c * 2));
    b.sch.forEach((el, i) => { el.style.strokeDashoffset = fx(1 - clamp(d * 1.3 - i * 0.02)); });
    b.schDots.forEach((el) => (el.style.opacity = fx(clamp(d * 2 - 0.8))));
    if (b.run) drawRun(b.run, t - SEG.sch[1]);
    if (hint) hint.classList.toggle("on", !!b.run && t > SEG.sch[1] + 0.4 && stageNow(b, t) === 2);
    const outAt = SEG.out.map((v) => v + b.hold);
    const out = b.n === beats.length ? 0 : seg(t, outAt); // the last object hands over to the end card instead
    if (b.n === beats.length && raw >= SOURCE_END[LAST]) return; // drawOpen owns the cell layer from here
    show(b.cells, xc * (1 - out));
    if (!still.matches) blur(b.cells, 9 * (1 - ease(xc)) + 6 * ease(out));

    // Corners, caption and scale bar follow the stage that is in front.
    const stageIndex = stageNow(b, t);
    figEl.textContent = `Fig ${b.n}.${"abc"[stageIndex]}`;
    titleEl.textContent = b.titles[stageIndex];
    const capKey = t < 1.2 || (t >= outAt[0] && b.n < beats.length) ? "" : t < SEG.x1[0] ? 0 : t < SEG.x2[0] ? 1 : 2;
    if (capKey === "") caption("");
    else caption(`${b.id}${capKey}`, b.copy[capKey]);
    const pxObj = (b.objPx * sObj * cssScale) / b.objUm;
    const pxDie = m < 0.5 ? (b.diePx * sDie * cssScale) / b.dieUmPerWorld : (b.planPx * sDie * cssScale) / (b.dieUm / 1000);
    // The object's chip is drawn larger than life, so the scale glides across the first join.
    const glide = seg(t, [SEG.join[0], SEG.x1[1]]);
    scaleBar(stageIndex === 2 ? (sCell * cssScale) / 0.01 : Math.exp(lerp(Math.log(pxObj), Math.log(pxDie), glide)));
  }

  // The end card: crystal, one atom, the tile, the trace, the name.
  function drawEnd(te, cssScale) {
    if (!EN) return;
    const D = EN.D, C = [DATA.beats[0].W / 2, DATA.beats[0].H / 2];
    const from = openLayer || beats[beats.length - 1].cells; // the view we dive out of
    const co = ease(seg(te, E.cellOut));
    from.style.transform = co > 0.001 ? `scale(${fine(1 + 2.2 * co)})` : "";
    show(from, 1 - co);
    if (!still.matches) blur(from, 10 * co);
    const li = ease(seg(te, E.latIn));
    show(endLayer, li);
    if (!still.matches) blur(endLayer, 8 * (1 - li));
    const z = ease(seg(te, E.latZoom));
    const s = Math.exp(lerp(Math.log(D.s0), Math.log(D.s1), z));
    camAt(EN.latCam, s, [lerp(D.centre[0], D.pick[0], z), lerp(D.centre[1], D.pick[1], z)], C);
    const pk = ease(seg(te, E.pick));
    const m = ease(seg(te, E.morph));
    for (const el of EN.rest) el.style.opacity = fx(1 - 0.88 * pk);
    EN.pick.style.fill = pk > 0.25 ? "var(--accent)" : "";
    EN.lattice.style.opacity = fx(1 - m);
    // the picked atom becomes the tile: a circle that squares off and grows
    const k0 = (D.s1 * D.R) / 19, k1 = D.T / 40;
    const sl = ease(seg(te, E.slide));
    const pos = [lerp(C[0], D.tile.x, sl), lerp(C[1], D.tile.y, sl)];
    EN.tile.style.opacity = te >= E.morph[0] ? 1 : 0;
    EN.tile.setAttribute("transform", `translate(${fx(pos[0])} ${fx(pos[1])}) scale(${fine(lerp(k0, k1, m))})`);
    EN.frame.setAttribute("rx", fx(lerp(19, 1.5, m)));
    EN.core.style.opacity = fx(1 - m);
    const ce = seg(te, E.cells);
    EN.rows.forEach((row, r) => row.forEach((el) => (el.style.opacity = fx(clamp(ce * 5 - r)))));
    if (EN.label) EN.label.style.opacity = fx(seg(te, E.label));
    const tr = seg(te, E.trace);
    EN.tracks.forEach((el, i) => (el.style.strokeDashoffset = fx(1 - ease(clamp(tr * 1.4 - i * 0.15)))));
    EN.sig.style.strokeDashoffset = fx(1 - ease(clamp(tr * 1.5 - 0.5)));
    EN.bits.forEach((el) => (el.style.opacity = fx(clamp(tr * 2 - 0.4))));
    const nm = ease(seg(te, E.name));
    EN.name.style.opacity = fx(nm);
    EN.name.setAttribute("transform", `translate(${fx(12 * (1 - nm))} 0)`);
    // corners, caption, scale bar
    if (te < E.morph[0]) {
      figEl.textContent = `Fig ${beats.length}.d`;
      titleEl.textContent = DATA.crystalTitle;
      scaleBar(s * cssScale * 1e6);
    } else {
      figEl.textContent = "Si";
      titleEl.textContent = DATA.finaleTitle;
      bar.parentElement.style.opacity = "0";
    }
    if (te >= 0.8 && te < E.slide[0] && DATA.crystal) caption("crystal", DATA.crystal);
    else if (te >= E.slide[0]) caption("end", DATA.finale);
  }

  // Open on the assembled card rather than a fade from black, so the first
  // still frame (and any link preview) already shows the object.
  let t = 0, playing = !still.matches, visible = true, last = null, frame = 0, done = false;
  // The card waits until someone is looking: a first scroll, its caption in view, or six seconds.
  let waiting = !still.matches;
  const begin = () => { if (waiting) { waiting = false; run(); } };
  addEventListener("scroll", begin, { once: true, passive: true });
  setTimeout(begin, 6000);
  new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) begin(); }, { threshold: 0.9 }).observe(capEl);

  const cssScaleNow = () => stage.querySelector("svg").getBoundingClientRect().width / DATA.beats[0].W;
  // The open chip: the whole shared die, its many projects, then the signed one.
  function drawOpen(to, cssScale) {
    if (!OP) return;
    const D = OP.D, C = [DATA.beats[0].W / 2, DATA.beats[0].H / 2];
    const cells = beats[beats.length - 1].cells;
    const co = ease(seg(to, O.cellOut));
    cells.style.transform = co > 0.001 ? `scale(${fine(1 + 0.8 * co)})` : "";
    show(cells, 1 - co);
    if (!still.matches) blur(cells, 10 * co);
    const oi = ease(seg(to, O.in));
    show(openLayer, oi);
    if (!still.matches) blur(openLayer, 8 * (1 - oi));
    openLayer.style.transform = "";
    OP.die.classList.toggle("spot", to > O.spot[0] && to < O.zoom[1]);
    const z = ease(seg(to, O.zoom));
    const art = [D.origin[0] + D.fit * D.artC[0], D.origin[1] + D.fit * D.artC[1]];
    // The sheets: each tilts back about the project's centre and moves to its own height.
    const K = D.peel, pe = lift(seg(to, O.peel)) * (1 - ease(seg(to, O.settle)));
    const s = Math.exp(Math.log(D.zoom) * z) * (1 + 0.03 * ease(seg(to, [0, O.zoom[0]]))) * (1 - K.back * pe);
    camAt(OP.cam, s, [lerp(C[0], art[0], z), lerp(C[1], art[1], z)], C);
    const cy = D.artC[1], sh = K.shear * pe, sq = 1 - (1 - K.squash) * pe;
    const mid = (OP.sheets.length - 1) / 2;
    for (const L of OP.sheets) {
      const off = (mid - L.i) * K.gap * pe;
      L.el.setAttribute("transform", `matrix(1 0 ${fine(sh)} ${fine(sq)} ${fx(-sh * cy)} ${fx(cy - sq * cy + off)})`);
      L.ink.style.opacity = fx(lerp(K.rest[L.i] ?? 1, 1, pe));
      if (L.back) L.back.style.opacity = fx(0.9 * pe);
      L.edge.style.opacity = fx(pe);
    }
    OP.labels.forEach((el) => {
      el.setAttribute("transform", `translate(0 ${fx((mid - Number(el.dataset.l)) * K.gap * pe)})`);
      el.style.opacity = fx(clamp(pe * 2.2 - 1.2));
    });
    OP.ring.style.strokeWidth = fx(1 + 2 * z) + "px";
    OP.ring.style.opacity = fx(1 - pe);
    OP.scrim.style.opacity = fx(0.8 * pe); // the neighbours step back while the sheets are apart
    figEl.textContent = `Fig ${beats.length + 1}`;
    titleEl.textContent = DATA.openTitle;
    scaleBar((D.fit * s * cssScale) / D.umPerUnit);
    if (to >= 0.6 && DATA.openCopy) caption("open", DATA.openCopy);
  }
  function resetOpen() {
    if (!OP) return;
    show(openLayer, 0);
    openLayer.style.transform = "";
    beats[beats.length - 1].cells.style.transform = "";
  }

  function resetEnd() {
    if (!EN) return;
    show(endLayer, 0);
  }

  function finale(on) {
    stage.classList.toggle("finale", on);
    done = on;
    replay.classList.toggle("prime", on);
    if (on) {
      setPlaying(false);
      beats.forEach((b) => { show(b.obj, 0); show(b.die, 0); show(b.cells, 0); blur(b.obj, 0); blur(b.die, 0); blur(b.cells, 0); });
      if (OP) { show(openLayer, 0); blur(openLayer, 0); }
      if (EN) { drawEnd(END_LEN, cssScaleNow()); blur(endLayer, 0); }
      chips.forEach((c) => c.style.setProperty("--p", 1));
    } else { resetOpen(); resetEnd(); }
  }

  function render() {
    const cssScale = cssScaleNow();
    let i = LAST;
    while (i > 0 && t < AT[i]) i--;
    const local = objectTime(i, t - AT[i]);
    beats.forEach((b, j) => {
      if (j === i) drawBeat(b, local, cssScale);
      else { show(b.obj, 0); show(b.die, 0); show(b.cells, 0); }
    });
    if (hint && (t >= OPEN_AT || done)) hint.classList.remove("on");
    if (t >= OPEN_AT) drawOpen(t - OPEN_AT, cssScale);
    else resetOpen();
    if (t >= END_AT) drawEnd(t - END_AT, cssScale);
    else resetEnd();
    // Dust belongs to the room: it thins as the camera dives and returns with the end card.
    const inScene = warp(i, local);
    show(motes, t >= END_AT ? ease(seg(t - END_AT, E.name)) : ease(seg(inScene, SEG.in)) * (1 - ease(seg(inScene, SEG.zoom))));
    if (scrub && !scrubbing) scrub.value = String(Math.round((t / TOTAL) * 1000));
    if (scrub) {
      const label = `${figEl.textContent.replace(/^Fig \S+\s*/, "")}${titleEl.textContent}`.trim();
      if (scrub._v !== label) { scrub.setAttribute("aria-valuetext", label); scrub._v = label; }
    }
    chips.forEach((c, j) => {
      const a = starts[j], b = starts[j + 1] ?? TOTAL;
      c.style.setProperty("--p", fx(clamp((t - a) / (b - a))));
      c.toggleAttribute("aria-current", t >= a && (t < b || j === chips.length - 1));
    });
  }

  function tick(now) {
    frame = 0;
    if (!playing || !visible || document.hidden || done) { last = null; return; }
    const dt = last === null ? 0 : Math.min((now - last) / 1000, 0.25);
    last = now;
    if (playing && !done && !waiting) {
      t += dt;
      if (t >= TOTAL) { t = TOTAL; finale(true); }
      else render();
    }
    frame = playing && visible && !done ? requestAnimationFrame(tick) : 0;
  }
  const run = () => {
    const active = playing && visible && !waiting && !document.hidden && !done;
    stage.classList.toggle("paused", !active);
    if (!active) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0; last = null;
    } else if (!frame) {
      last = null; frame = requestAnimationFrame(tick);
    }
  };
  const setPlaying = (on) => {
    playing = on;
    if (on) begin();
    stage.classList.toggle("paused", !on);
    pauseBtn.setAttribute("aria-pressed", String(!on));
    pauseBtn.querySelector("span").textContent = on ? "Pause" : "Play";
    pauseBtn.querySelector("path").setAttribute("d", on ? "M5 3v10M11 3v10" : "M5 3l8 5-8 5Z");
    run();
  };

  const clearManual = () => beats.forEach((b) => { if (b.run) b.run.manual = null; });
  replay.addEventListener("click", () => { finale(false); clearManual(); t = 0; caption(""); render(); setPlaying(true); });
  pauseBtn.addEventListener("click", () => { if (done) { replay.click(); return; } setPlaying(!playing); });
  chips.forEach((c, j) => c.addEventListener("click", () => { finale(false); clearManual(); t = starts[j] + 0.001; caption(""); render(); setPlaying(true); }));

  // The slider: dragging holds the sequence at that moment; letting go leaves it paused there.
  let scrubbing = false;
  if (scrub) {
    const to = () => {
      const at = (Number(scrub.value) / 1000) * TOTAL;
      if (at >= TOTAL - 0.01) { t = TOTAL; finale(true); return; }
      if (done) finale(false);
      t = at; capIndex = null; render();
    };
    scrub.addEventListener("pointerdown", () => { scrubbing = true; setPlaying(false); });
    scrub.addEventListener("input", () => { if (playing) setPlaying(false); clearManual(); to(); });
    const release = () => { scrubbing = false; };
    scrub.addEventListener("pointerup", release);
    scrub.addEventListener("pointercancel", release);
    scrub.addEventListener("change", release);
  }

  // Tapping an input flips it; the circuit settles over half a second.
  function flip(el) {
    const b = beats.find((x) => x.cells.contains(el));
    if (!b?.run) return;
    const key = el.dataset.bit;
    const run = b.run;
    if (!run.manual) {
      const s = warp(b.i, objectTime(b.i, t - AT[b.i])) - SEG.sch[1];
      run.manual = Object.fromEntries(Object.entries(run.inputs).map(([k, changes]) => [k, Math.round(level(s, changes))]));
    }
    setPlaying(false);
    const from = run.manual[key], target = from > 0.5 ? 0 : 1, t0 = performance.now();
    const step = (now) => {
      const p = still.matches ? 1 : clamp((now - t0) / 500);
      run.manual = { ...run.manual, [key]: lerp(from, target, ease(p)) };
      render();
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  stage.querySelectorAll(".bit.tap").forEach((el) => {
    el.addEventListener("click", () => flip(el));
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(el); } });
  });
  new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; run(); }, { threshold: 0.15 }).observe(stage);
  document.addEventListener("visibilitychange", run);

  window.__hero = { seek: (s) => { finale(false); clearManual(); t = s; capIndex = null; render(); }, pause: () => setPlaying(false), finale: () => finale(true), BEAT, AT, SEG, END_AT, TOTAL };
  still.addEventListener("change", () => { if (still.matches) setPlaying(false); });
  render();
  if (still.matches) setPlaying(false);
  else run();
  root.querySelector(".stage-wrap").removeAttribute("data-unplayed");
})();
