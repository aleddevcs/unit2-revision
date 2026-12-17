---
id: fc-total
title: "A loop with a rogue value"
section: A
type: flowchart
skill: flowcharts
stage: partial
marks: 5
hints:
  - "If the number is -1 (Yes), output the total and stop. If not (No), add it to the total."
  - "After adding, input the next number and go back up to the diamond. That arrow back up is the loop."
given:
  - { id: s, kind: start, next: a, x: 70, y: 20 }
  - { id: a, kind: process, text: total = 0, next: b, x: 45, y: 100 }
  - { id: b, kind: io, text: input number, next: c, x: 40, y: 190 }
  - { id: c, kind: decision, text: number = -1?, x: 30, y: 280 }
  - { id: z, kind: stop, x: 70, y: 560 }
cases:
  - id: adds-up
    title: Typing 5, 10, then -1
    inputs: ["5", "10", "-1"]
    outputs: ["15"]
    explain: The -1 only means "stop", so it mustn't be added.
  - id: one-number
    title: Typing 7, then -1
    inputs: ["7", "-1"]
    outputs: ["7"]
  - id: straight-away
    title: Typing -1 straight away
    inputs: ["-1"]
    outputs: ["0"]
    explain: With nothing to add, the total is still 0.
---
A shop's till adds up prices typed in, until **-1** is typed. Then it outputs the total.

The start is done: it sets the total to 0, inputs the first number, and asks whether it's the rogue value -1. Finish it.

This is the same pattern as the heart-rate design: **input once before the loop, and again at the end of it**, so the decision always checks a fresh number before it's added.

**Using the builder:** pick a shape with the **Add** buttons. It goes under the shape you've selected, joined by an arrow. Click a shape (or Tab to it) to write in it and choose where its arrows go. Drag shapes to move them, or use the arrow keys. To draw an arrow with the mouse, drag from the dot under a shape onto another shape.
