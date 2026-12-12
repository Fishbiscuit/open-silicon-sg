---
kicker: Learn
title: Build a circuit that adds.
intro: Start with a single switch. Connect gates to add two bits, then describe the same circuit in Verilog.
start: Draw a transistor
resume: Continue learning
complete: Explore chip designs
path: Your learning path
progress: checkpoints
storage: Tick the checkpoints in the guide to save progress in this browser.
unavailable: This browser can’t keep your progress between visits.
steps:
  - title: Draw a transistor
    text: Use SiliWiz to draw the layers of a transistor. Change the voltage at its gate and watch current start to flow.
    href: /workshops/chipdesign/reader/#ex1
    check: ex1:cp1
  - title: Simulate a logic gate
    text: Connect two switches to an AND gate in Wokwi. Test all four combinations and find the one that lights the output.
    href: /workshops/chipdesign/reader/#ex2
    check: ex2:cp1
  - title: Wire a half adder
    text: Split the two inputs between two gates. One gives the sum bit and the other tells you when to carry.
    href: /workshops/chipdesign/reader/#half-adder
    check: half-adder:4
  - title: Write the logic in Verilog
    text: Choose the operators for both outputs and test your design against a truth table.
    href: /learn/#verilog
    check: verilog:cp1
done: Complete
lab: Verilog lab
challenge: Can you add two bits?
instructions: Verilog is a hardware description language (HDL). Each assign statement represents a wire driven by logic. Choose an operator for each wire so that the carry and sum bits together read 10 when both inputs are 1.
sum: Operator for sum
carry: Operator for carry
select: Gate
test: Test all four inputs
success: All four sums match. Your half adder works.
retry: Check the highlighted rows. Which gate switches off when both inputs are 1?
expected: Expected
result: Your result
output: Outputs show carry first, then sum.
fallback: The sum bit uses XOR (a ^ b). The carry bit uses AND (a & b).
advanced: Advanced HDL
extension: Add a carry input
brief: Chain two half adders to make a full adder. Feed the first sum and an incoming carry into the second half adder. Combine the two carry outputs with OR. Test all eight input combinations, including 1 + 1 + 1, which should give binary 11.
build: For a GF180 project, put your Verilog in the template’s src folder. List the source files and top module in info.yaml, then turn your eight test cases into a testbench. Run the tests before inspecting the generated chip layout.
template: Open Tiny Tapeout’s GF180 Verilog template
template_url: https://github.com/TinyTapeout/ttgf-verilog-template
next: From code to silicon
layout: Find both gates in a finished layout
exhibit: Try the chip workbench
manufacture: Follow a chip through fabrication
source: /workshops/chipdesign/reader/#half-adder
---
