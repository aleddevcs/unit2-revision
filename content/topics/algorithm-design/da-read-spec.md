---
id: da-read-spec
title: "Reading the spec"
section: A
type: choice
skill: algorithm-design
stage: learn
marks: 6
hints:
  - "A rogue value isn't a real reading: it only means \"stop\". So it must never be counted or compared."
items:
  - id: loop
    ask: Which loop suits "repeatedly accept readings until -1 is entered"?
    options: [A loop that stops when the reading is -1, "for i = 1 to 10", No loop is needed]
    answer: A loop that stops when the reading is -1
    explain: You don't know how many readings there will be, so a for loop won't do.
  - id: rogue-first
    ask: When should the algorithm check for the rogue value -1?
    options:
      - Straight after each input, before using it
      - After adding it to the total
      - Only at the very end
    answer: Straight after each input, before using it
    explain: "-1 isn't a heart rate. If it's added to the total, the average is wrong."
  - id: boundary
    ask: '"Between 100 and 160" (including both) is…'
    options: [heartRate >= 100 AND heartRate <= 160, heartRate > 100 AND heartRate < 160, heartRate >= 100 OR heartRate <= 160]
    answer: heartRate >= 100 AND heartRate <= 160
    explain: Including both ends needs >= and <=, and both must be true.
  - id: identifier
    ask: Which identifier is best?
    options: [heartRate, h, x1]
    answer: heartRate
    explain: Questions often ask for self-documenting identifiers, and they're worth it anyway.
  - id: average
    ask: How do you work out the average reading?
    options: [total / count, count / total, total / 100]
    answer: total / count
  - id: marks
    ask: "In an 8-mark design question, what earns the marks?"
    options:
      - One mark for each part done (inputs, the loop, each comparison, outputs…), in any recognised convention
      - Only an exact copy of the examiner's algorithm
      - Neat line numbers and indentation
    answer: One mark for each part done (inputs, the loop, each comparison, outputs…), in any recognised convention
    explain: Different designs that give the same results get the marks too.
---
A design question gives you a **spec** in words, and you write the algorithm. Before you write anything, pick the spec apart:

1. **Inputs:** what's typed in, and how often?
2. **Loop:** does it repeat? Until what? A **rogue value** (like -1) is a special input that means "stop".
3. **Decisions:** list every range and its output. Watch the words *above*, *below*, *between* and *including*.
4. **Outputs:** messages, totals, averages. Are they shown each time, or at the end?
5. **Errors:** what happens to impossible values?

Try it on this spec:

> A gym's heart-rate monitor repeatedly accepts a heart rate until **-1** is entered. Below 100, it outputs *speed up*. From 100 to 160, it outputs *keep going*. Above 160, it outputs *slow down*. At the end it outputs the average heart rate.
