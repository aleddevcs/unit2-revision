---
id: fc-symbols
title: "Flowchart shapes"
section: A
type: choice
skill: flowcharts
stage: learn
marks: 6
items:
  - id: terminator
    ask: Which shape shows where a flowchart starts and stops?
    options: [A rounded rectangle, A diamond, A parallelogram]
    answer: A rounded rectangle
  - id: input
    ask: "input searchName goes in…"
    options: [A parallelogram, A rectangle, A diamond]
    answer: A parallelogram
    explain: Inputs and outputs both use the parallelogram.
  - id: output
    ask: 'output "Not Found" goes in…'
    options: [A parallelogram, A rectangle, A rounded rectangle]
    answer: A parallelogram
  - id: process
    ask: "i = i + 1 goes in…"
    options: [A rectangle, A parallelogram, A diamond]
    answer: A rectangle
    explain: Working something out or setting a variable is a process.
  - id: decision
    ask: "names[i] = searchName? goes in a diamond. How many arrows come out of it?"
    options: ["Two, labelled Yes and No", One, As many as you like]
    answer: Two, labelled Yes and No
  - id: loop
    ask: How does a flowchart show a loop?
    options: [An arrow going back to an earlier shape, A circle round the shapes, The word "loop" in a rectangle]
    answer: An arrow going back to an earlier shape
    explain: There's no loop shape. A decision sends the arrow back up until the condition changes.
---
Flowcharts show an algorithm as shapes joined by arrows. The first papers asked for a whole search as a flowchart, and the shapes are worth knowing for any question.

| Shape | Used for | Example |
| --- | --- | --- |
| Rounded rectangle | Start and Stop | Start |
| Parallelogram | Input and output | `input searchName`, `output "Not Found"` |
| Rectangle | A process: setting or working out a value | `i = i + 1` |
| Diamond | A decision: a yes/no question | `names[i] = searchName?` |

Arrows show the order. A decision has two arrows out, labelled **Yes** and **No**. A loop is just an arrow that goes back up to an earlier shape.

In the next steps you'll build flowcharts that the site **runs** like a program, so you can see whether they really work.
