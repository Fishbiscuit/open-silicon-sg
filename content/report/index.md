---
label: Tiny Tapeout · Singapore 2026
title: From first circuit to tapeout
intro: Singapore’s Make Your Own Chip workshops took learners from drawing a transistor to seeing where their digital designs could fit on a shared chip.
map_title: How a chip is shared
map_intro: Tiny Tapeout combines many designs on a single chip. Each design gets a patch of silicon called a tile, or several tiles joined together.
map_label: Tiny Tapeout GF 26f
map_caption: This diagram shows the full international run. It groups tile positions by design footprint. The index also lists 37 micro projects that share space in the layout.
map_link: Explore the official chip map
map_url: https://tinytapeout.com/chips/ttgf26f/
source: https://tinytapeout.github.io/tinytapeout-gf-26f/shuttle_index.json
# Full-size positions from the public 2aa60344f28903f48a1f7f0868c7b4f7e189725d layout.
# Full rectangles are normalized to their minimum x and y, independent of mux orientation.
blocks:
  - [0, 0, 2, 1]
  - [0, 5, 2, 2]
  - [2, 5, 2, 2]
  - [4, 5, 1, 2]
  - [5, 5, 1, 2]
  - [6, 5, 1, 2]
  - [7, 5, 1, 2]
  - [0, 9, 3, 2]
  - [4, 9, 4, 2]
system:
  - [3, 8]
  - [3, 9]
filters:
  - name: All tiles
    description: The entire run uses 160 full-size tile positions. Two are reserved for system functions.
  - name: Single
    description: 126 projects use one full tile each.
  - name: Multiple
    description: Nine larger projects occupy 32 tiles in total. The largest uses four by two.
  - name: System
    description: Two tiles hold the chip’s identification memory and the factory test circuit.
timeline: The workshop series
unit: workshops
opening: On 2 October, visitors also tried chip design at the Open Chip Lab opening at ArtScience Museum.
# The September and museum groups reuse the public event calendar. Campus dates
# come from the programme report and the corresponding NUS public listing.
groups:
  - title: First workshops
    sessions: [2026-09-28-chip-design-workshop, 2026-09-30-chip-design-workshop]
    place: Midland House and Singapore University of Technology and Design (SUTD)
    note: Learners used open design tools to build and test their first circuits.
  - title: Make Your Own Chip
    sessions: [2026-11-24-make-your-own-chip, 2026-11-26-make-your-own-chip, 2026-11-28-make-your-own-chip, 2026-11-29-make-your-own-chip, 2026-12-05-make-your-own-chip, 2026-12-06-make-your-own-chip]
    place: ArtScience Museum
    note: Participants drew transistors in SiliWiz, tested digital logic in Wokwi and prepared designs for fabrication. Local facilitators led the last session.
  - title: Campus workshops
    dates: [2026-12-07, 2026-12-08]
    place: SUTD
    note: Chip design became part of a university class, with time to work through individual designs.
  - title: Advanced digital design
    dates: [2026-12-10]
    place: National University of Singapore (NUS)
    note: Learners described circuits in code, tested them in simulation and prepared layouts for a shared chip.
    source: https://luma.com/h4ek2fpc
learning: What does a design become?
learning_intro: A circuit begins with a rule. A half adder, for example, takes two bits and produces a sum and a carry. Set both inputs to one and the result is binary 10.
learning_next: After simulation, the design tools turn those rules into a physical layout of cells and wires. Tapeout is the handoff of that layout for manufacturing. A submitted design still has to pass checks before it can be made.
examples: Try the Open Chip Lab circuits
examples_note: These working examples come from an earlier Tiny Tapeout run, SKY 25b.
exercise: Draw a transistor
exercise_link: /workshops/chipdesign/reader/#ex1
---
