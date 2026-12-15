---
open_title: An open chip, shared run
open_label: Open chip
open: >
  Many designs can share a chip. When a design is published, anyone can
  inspect its layers. Designers can sign their work in the metal.
# Names for the parts of each chip's floorplan, by kind of block. Leave a
# kind out to leave it unnamed. The floorplans are illustrative.
floorplan_labels:
  std: Logic
  sram: Memory
  flash: Flash memory
  analog: Analog
  phy: Input and output
# The slider under the opening (its accessible name), and the note shown
# when a circuit can be changed by tapping its inputs. Leave out to hide.
scrub_label: Move through the opening
flip_hint: Tap an input to change it
# The signed project's sheets, from the bottom up. Leave out for no labels.
open_layers: [Silicon, Gates, Wiring, Top metal]
crystal_title: Silicon crystal, element 14
crystal: >
  Silicon atoms form a crystal. In this view, neighbouring atoms sit
  0.235 nanometres apart.
finale_title: Open Silicon SG
end_line: Singapore's open silicon hub
finale: >
  Someone designed every one of these chips, and most of those designs are
  kept private. Open silicon makes chip design something anybody can learn,
  and what is inside a chip something anybody can check.
summary: >
  The study opens three everyday objects in turn: a transit card, a rice
  cooker and a phone. Each comes apart until its chip lifts out. The view then
  dives into the chip: its package, the floorplan of the silicon die, and
  finally one tiny circuit, with the schematic of its transistors drawn over
  the layout. After the three objects, a shared-run open chip appears with
  one project signed by the hub's tile. The view dives into silicon's crystal,
  and one atom becomes the tile on the final card.
# Card power: NXP PN5190 antenna design guide, section 2.1.
# Rice-cooker control: Zojirushi rice cooker FAQ, questions 23–24.
# Phone process: Apple iPhone 15 Pro press release, A17 Pro section.
objects:
  - figure: card
    label: Transit card
    titles: [Transit card, Its chip opened, Inverter in an open 130 nm cell]
    object: >
      A transit card has no battery. When you tap, the reader powers its chip
      through a loop of copper wire.
    chip: >
      The chip handles wireless signals and stores data on a sliver of silicon
      smaller than a grain of rice.
    cell: >
      Two transistors turn a 1 into a 0, or a 0 into a 1. This circuit is
      called an inverter.
  - figure: cooker
    label: Rice cooker
    titles: [Rice cooker, Its microcontroller opened, NAND gate in an open 130 nm cell]
    object: >
      A programmable rice cooker reads a temperature sensor under the pot. A
      small computer controls the heat and cooking time.
    chip: >
      That computer is a microcontroller: a chip with a processor, memory and
      circuits that read the sensor.
    cell: >
      Four transistors make a NAND gate. It outputs 0 only when both inputs
      are 1.
  - figure: phone
    label: Phone
    titles: [Phone, Its main processor opened, Memory cell in open 130 nm style]
    object: >
      A phone can contain dozens of chips for processing, memory, storage,
      wireless signals, power and sensors.
    chip: >
      The main processor can hold billions of transistors for computing,
      graphics and fast memory.
    cell: >
      Six transistors store one bit: a 0 or a 1. This open design is much
      larger than a memory cell in a phone processor.
---
