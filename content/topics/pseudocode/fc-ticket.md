---
id: fc-ticket
title: "Your first flowchart: ticket type"
section: A
type: flowchart
skill: flowcharts
stage: guided
marks: 4
hints:
  - "Select the diamond, then Add an Input/Output shape: it joins to the Yes arrow. Write output \"Child\" in it."
  - "Select the diamond again and Add another Input/Output shape for the No arrow. Then join both outputs to Stop."
given:
  - { id: s, kind: start, next: a, x: 70, y: 20 }
  - { id: a, kind: io, text: input age, next: b, x: 40, y: 100 }
  - { id: b, kind: decision, text: age < 16?, x: 30, y: 190 }
  - { id: z, kind: stop, x: 70, y: 470 }
cases:
  - id: child
    title: A 12-year-old
    inputs: ["12"]
    outputs: [Child]
    not: [Adult]
    explain: 12 is less than 16, so follow the Yes arrow.
  - id: adult
    title: A 40-year-old
    inputs: ["40"]
    outputs: [Adult]
    not: [Child]
  - id: boundary
    title: Someone who is exactly 16
    inputs: ["16"]
    outputs: [Adult]
    not: [Child]
    explain: 16 isn't less than 16.
---
A cinema charges child prices for anyone under 16. The flowchart should input the customer's age and output **Child** or **Adult**.

The start is done for you. Finish it: add the two outputs, and join everything up so both routes reach Stop. Then use **Try your chart** to run it, and **Check**.

**Using the builder:** pick a shape with the **Add** buttons. It goes under the shape you've selected, joined by an arrow. Click a shape (or Tab to it) to write in it and choose where its arrows go. Drag shapes to move them, or use the arrow keys. To draw an arrow with the mouse, drag from the dot under a shape onto another shape.
