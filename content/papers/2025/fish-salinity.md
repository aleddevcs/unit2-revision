---
id: fish-salinity
title: "Tropical fish: control the salt level"
section: A
type: flowchart
skill: algorithm-design
stage: exam
marks: 8
paper: 2025
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2025, Section A Q5
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
cases:
  - id: high
    title: "A reading of 7, then 11"
    inputs: ["7","11"]
    outputs: ["add water","Reading outside acceptable limits"]
    not: ["stop addition"]
    explain: "7 is above 6, so only add water."
  - id: stop
    title: "A reading of 5, then 11"
    inputs: ["5","11"]
    outputs: ["stop addition"]
    not: ["add water"]
  - id: low
    title: "A reading of 1.5, then 11"
    inputs: ["1.5","11"]
    outputs: ["add salt"]
    not: ["double the salt addition"]
  - id: very-low
    title: "A reading of 0.5, then 11"
    inputs: ["0.5","11"]
    outputs: ["double the salt addition"]
    not: ["stop addition","add water"]
    explain: "0.5 is below 1, so only double the salt addition."
  - id: fine
    title: "A reading of 3, then 11"
    inputs: ["3","11"]
    outputs: ["Reading outside acceptable limits"]
    not: ["add water","stop addition","add salt","double the salt addition"]
    explain: "3 is between 2 and 4, so there's nothing to do."
  - id: average
    title: "Readings of 2.5 and 3.5, then 12"
    inputs: ["2.5","3.5","12"]
    outputs: ["3"]
    explain: "The average of 2.5 and 3.5 is 3."
  - id: too-high
    title: "A reading of 11 straight away"
    inputs: ["11"]
    outputs: ["Reading outside acceptable limits"]
    not: ["add water","stop addition","add salt","double the salt addition"]
    explain: "Above 10 is outside the limits: warn the owner and stop."
  - id: too-low
    title: "A reading of -1 straight away"
    inputs: ["-1"]
    outputs: ["Reading outside acceptable limits"]
    not: ["add water","stop addition","add salt","double the salt addition"]
    explain: "Below 0 is outside the limits too."
---
**Question 5.** Design an algorithm to help the shop control the salt level (salinity) in one of its tanks.

The algorithm should repeatedly input `currentLevel`, the tank's salinity (a real number), and try to keep it between 2 and 4. Check these in order, and output only the first message that applies:

| Salinity | Output |
| --- | --- |
| above 6 | add water |
| above 4 | stop addition |
| below 1 | double the salt addition |
| below 2 | add salt |

Each time a reading is taken, it should also output the current salinity and the average of the readings so far.

If a reading is above 10 or below 0, it should output **Reading outside acceptable limits** to warn the owner, and stop.

In the real exam you can write pseudocode or draw a flowchart. Here, build a flowchart so the site can test it: pick shapes with the **Add** buttons, click a shape to write in it, and choose where its arrows go.
