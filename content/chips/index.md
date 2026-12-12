---
title: Chip gallery
kicker: Open Chip Lab · Tiny Tapeout SKY25b
lede: Three designs share one chip. Pick a circuit, change its inputs and watch the display respond.
levels: [Wafer, Die, Circuit]
scale: View scale
chooser: Select a circuit
wafer: A silicon wafer holds many copies of a chip. Zoom in to see how several projects share each die.
die: One die, many designs. Choose a highlighted tile to try its circuit. Positions are illustrative.
circuit: Each lit path carries a signal to one bar of the display. This model shows the circuit’s behaviour.
step: Step clock
reset: Reset
input: Input
address: Project
readout: Output
dark: Display blank
stored: Stored bits
layout: Inspect chip layout
source: Read Verilog
explore: Open exhibit
run: Explore the SKY25b run
story: How the designs reached silicon
journey: Each designer wired up a circuit in Wokwi. Tiny Tapeout brought the designs together on one piece of silicon. On the exhibit board, a project address selects which circuit gets to drive the display.
noscript: Open an exhibit to explore its circuit or inspect the original design files below. The interactive display on this page uses JavaScript.
archive: https://github.com/TinyTapeout/tinytapeout-sky-25b/blob/3587faf4b3aab468369747597fa1acadb69cb1d2/projects/
projects:
  - id: binary
    file: 01-binary.md
    address: 166
    label: Binary
    prompt: Can you make 5? Each switch adds its value to the digit.
    logic: Decoder
    inputs: [1, 2, 4]
  - id: shift
    file: 02-shift.md
    address: 266
    label: Shift
    prompt: Set the input to 1 and step the clock. Switch it back to 0 and keep stepping to move one light around the six outer bars.
    logic: Six cells
    inputs: [1]
  - id: sums
    file: 03-sums.md
    address: 42
    label: Sums
    prompt: Find two ways to make 6. This single digit goes blank when the sum exceeds 9.
    logic: Adder
    inputs: [1, 2, 3, 4, 5, 6, 7, 8]
---
