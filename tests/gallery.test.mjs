import test from "node:test";
import assert from "node:assert/strict";
import { clockEdge, displayState } from "../src/gallery/model.mjs";
import { galleryProjects, renderGallery } from "../src/gallery.mjs";

test("binary and sums switches drive the seven bars and blank on overflow", () => {
  const bars = ["abcdef","bc","abdeg","abcdg","bcfg","acdfg","acdefg","abc","abcdefg","abcdfg"];
  for (const project of galleryProjects().filter(item => item.id !== "shift")) {
    for (let word = 0; word < 2 ** project.inputs.length; word++) {
      const inputs = project.inputs.filter((_, n) => word & (1 << n));
      const expected = project.id === "binary" ? word : inputs.reduce((a,b) => a + b, 0);
      const { mask, value } = displayState(project.id, inputs, 0);
      assert.equal(value, expected);
      const lit = [..."abcdefg"].filter((_, n) => mask & (1 << n)).join("");
      assert.equal(lit, bars[value] ?? "");
    }
  }
});

test("a light advances one bar per clock edge then leaves the six cells", () => {
  let register = 0;
  for (const mask of [1,2,4,8,16,32,0]) {
    register = clockEdge(register, mask === 1);
    assert.equal(displayState("shift", [], register).mask, mask);
  }
});

test("published gallery references resolve to the approved design throughout", () => {
  const gallery = renderGallery();
  for (const project of galleryProjects()) {
    const design = new URL(project.source_link).pathname.split("/").pop();
    assert.equal(project.public, true);
    assert.equal(project.companion, "/ite3/#" + project.id);
    assert.ok(gallery.includes('id="' + project.id + '"'));
    assert.ok(new URL(project.layout).searchParams.get("model").endsWith("/" + design + ".oas"));
    assert.ok(project.verilog.endsWith("/" + design + ".v"));
  }
});
