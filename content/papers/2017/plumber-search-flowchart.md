---
id: plumber-search-flowchart
title: "Plumbers: search flowchart"
section: A
type: flowchart
skill: flowcharts
stage: exam
marks: 8
paper: 2017
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2017, Section A Q3
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
cases:
  - id: found
    title: "Searching for Lloyd (at position 3)"
    set: {"plumbers":["Hughes","Price","Jenkins","Lloyd","Morgan","Owen","Rees","Thomas"]}
    inputs: ["Lloyd"]
    outputs: ["3"]
    not: ["Not Found"]
  - id: first
    title: "Searching for Hughes (the first item)"
    set: {"plumbers":["Hughes","Price","Jenkins","Lloyd","Morgan","Owen","Rees","Thomas"]}
    inputs: ["Hughes"]
    outputs: ["0"]
    not: ["Not Found"]
    explain: "The first position is 0."
  - id: last
    title: "Searching for Thomas (the last item)"
    set: {"plumbers":["Hughes","Price","Jenkins","Lloyd","Morgan","Owen","Rees","Thomas"]}
    inputs: ["Thomas"]
    outputs: ["7"]
    not: ["Not Found"]
    explain: "Does the search check position 7 before giving up?"
  - id: missing
    title: "Searching for Evans (not in the list)"
    set: {"plumbers":["Hughes","Price","Jenkins","Lloyd","Morgan","Owen","Rees","Thomas"]}
    inputs: ["Evans"]
    outputs: ["Not Found"]
    explain: "The search has to stop after position 7. There's no plumbers[8]."
  - id: stops
    title: "Searching for Price when it's in the list twice"
    set: {"plumbers":["Hughes","Price","Jenkins","Lloyd","Morgan","Price","Rees","Thomas"]}
    inputs: ["Price"]
    outputs: ["1"]
    not: ["5","Not Found"]
    explain: "Once it's found, the search should stop."
---
**Question 3.** Draw a flowchart that searches a list for an item. If it's found, output its position in the list. If not, output **Not Found**.

Use the plumbers' surnames, stored in an array called **plumbers** at positions 0 to 7:

| 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Hughes | Price | Jenkins | Lloyd | Morgan | Owen | Rees | Thomas |

Once the item is found, the search should stop.

In the real exam you can write pseudocode or draw a flowchart. Here, build a flowchart so the site can test it: pick shapes with the **Add** buttons, click a shape to write in it, and choose where its arrows go.
