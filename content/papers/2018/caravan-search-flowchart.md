---
id: caravan-search-flowchart
title: "Caravan park: search flowchart"
section: A
type: flowchart
skill: flowcharts
stage: exam
marks: 8
paper: 2018
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2018, Section A Q3
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
cases:
  - id: found
    title: "Searching for 8 (at position 3)"
    set: {"caravans":[14,3,27,8,19,31,6,22]}
    inputs: ["8"]
    outputs: ["3"]
    not: ["Not Found"]
  - id: first
    title: "Searching for 14 (the first item)"
    set: {"caravans":[14,3,27,8,19,31,6,22]}
    inputs: ["14"]
    outputs: ["0"]
    not: ["Not Found"]
    explain: "The first position is 0."
  - id: last
    title: "Searching for 22 (the last item)"
    set: {"caravans":[14,3,27,8,19,31,6,22]}
    inputs: ["22"]
    outputs: ["7"]
    not: ["Not Found"]
    explain: "Does the search check position 7 before giving up?"
  - id: missing
    title: "Searching for 40 (not in the list)"
    set: {"caravans":[14,3,27,8,19,31,6,22]}
    inputs: ["40"]
    outputs: ["Not Found"]
    explain: "The search has to stop after position 7. There's no caravans[8]."
  - id: stops
    title: "Searching for 3 when it's in the list twice"
    set: {"caravans":[14,3,27,8,19,3,6,22]}
    inputs: ["3"]
    outputs: ["1"]
    not: ["5","Not Found"]
    explain: "Once it's found, the search should stop."
---
**Question 3.** Draw a flowchart that searches a list for an item. If it's found, output its position in the list. If not, output **Not Found**.

Use the park's caravan numbers, stored in an array called **caravans** at positions 0 to 7:

| 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 14 | 3 | 27 | 8 | 19 | 31 | 6 | 22 |

Once the item is found, the search should stop.

In the real exam you can write pseudocode or draw a flowchart. Here, build a flowchart so the site can test it: pick shapes with the **Add** buttons, click a shape to write in it, and choose where its arrows go.
