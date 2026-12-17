---
id: sy-truncation
title: "Truncation and accuracy"
section: A
type: gaps
skill: systems
stage: guided
marks: 4
hints:
  - "Truncating just cuts off the digits you don't keep. Rounding looks at the next digit first."
text: |
  7 / 3 = 2.3333…
    truncated to 1 decimal place:  [[t1]]
    rounded to 1 decimal place:    [[r1]]

  5 / 3 = 1.6666…
    truncated to 1 decimal place:  [[t2]]
    rounded to 1 decimal place:    [[r2]]
gaps:
  - id: t1
    label: 7 / 3 truncated
    answer: "2.3"
  - id: r1
    label: 7 / 3 rounded
    answer: "2.3"
  - id: t2
    label: 5 / 3 truncated
    answer: "1.6"
    explain: Truncating doesn't look at the next digit. It just cuts it off.
  - id: r2
    label: 5 / 3 rounded
    answer: "1.7"
---
When a program stores a number with fewer decimal places than it has, it can **truncate** it (cut off the extra digits) or **round** it.

Truncation can make a value **too small by up to (nearly) 0.1** when it keeps 1 decimal place: 1.69 becomes 1.6. Done many times, for example adding up readings, these errors build up. A past paper asked for exactly this: an example of truncation, and how inaccurate it could make the result.

Fill in the values.
