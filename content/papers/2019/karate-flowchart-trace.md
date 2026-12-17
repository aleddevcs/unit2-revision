---
id: karate-flowchart-trace
title: "Karate club: trace a flowchart"
section: A
type: grid
skill: tracing
stage: exam
marks: 8
paper: 2019
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2019, Section A Q4
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
columns: [M1, M2, M3, Grade output, Pass or Fail]
rows:
  - [2, 3, 1, "?7", "?Pass"]
  - [4, 1, 2, "?6", "?Fail"]
  - [3, 3, 0, "?9", "?Pass"]
  - [1, 4, 2, "?6", "?Fail"]
explain:
  "Grade output": "Grade = M1 × M2 + M3. Multiply first, then add."
  "Pass or Fail": "Pass only if the grade is 7 or more."
---
**Question 4.** Instructors use this flowchart to decide whether a pupil has passed, from their marks in three tests.

```text
[Start]
   ↓
/ Input M1, M2, M3 /
   ↓
[ Grade = M1 × M2 + M3 ]
   ↓
/ Output Grade /
   ↓
< Is Grade ≥ 7? > —— No ——→ / Output "Fail" / → [End]
   ↓ Yes
/ Output "Pass" /
   ↓
[End]
```

Complete the table to show the outputs for each set of inputs.
