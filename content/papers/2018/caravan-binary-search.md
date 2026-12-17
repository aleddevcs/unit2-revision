---
id: caravan-binary-search
title: "Caravan park: binary search"
section: A
type: flowchart
skill: algorithm-design
stage: exam
marks: 8
paper: 2018
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2018, Section A Q6
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
cases:
  - id: middle
    title: "Searching for 30"
    set: {"cArray":[4,9,15,22,30,38,41,57,63,78]}
    inputs: ["30"]
    outputs: ["4"]
    not: ["Item not found"]
    explain: "(0 + 9) DIV 2 = 4, and cArray[4] is 30, so it's found first time."
  - id: first
    title: "Searching for 4 (the first item)"
    set: {"cArray":[4,9,15,22,30,38,41,57,63,78]}
    inputs: ["4"]
    outputs: ["4","1","0"]
    not: ["Item not found"]
    explain: "It checks position 4 (30), then 1 (9), then 0 (4)."
  - id: last
    title: "Searching for 78 (the last item)"
    set: {"cArray":[4,9,15,22,30,38,41,57,63,78]}
    inputs: ["78"]
    outputs: ["4","7","8","9"]
    not: ["Item not found"]
    explain: "It checks positions 4, 7, 8, then 9."
  - id: between
    title: "Searching for 20 (not there)"
    set: {"cArray":[4,9,15,22,30,38,41,57,63,78]}
    inputs: ["20"]
    outputs: ["4","1","2","3","Item not found"]
    explain: "It checks positions 4, 1, 2 and 3. Then low is bigger than high, so it's not there."
  - id: above
    title: "Searching for 99 (bigger than everything)"
    set: {"cArray":[4,9,15,22,30,38,41,57,63,78]}
    inputs: ["99"]
    outputs: ["4","7","8","9","Item not found"]
---
**Question 6.** The park stores caravans' daily charges in an array called **cArray**, sorted lowest first, and wants to search it with a **binary search**.

| 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4 | 9 | 15 | 22 | 30 | 38 | 41 | 57 | 63 | 78 |

Design a binary search that:

- inputs the value to search for, `searchValue`,
- each time round, works out the middle position with `middle = (low + high) DIV 2` and **outputs it**, so you can see the search halving,
- outputs the position where `searchValue` is, or **Item not found** if it isn't in the array.

(The real paper's array is much bigger. Outputting each middle position is added here so the site can check your search really is a binary search.)

In the real exam you can write pseudocode or draw a flowchart. Here, build a flowchart so the site can test it: pick shapes with the **Add** buttons, click a shape to write in it, and choose where its arrows go.
