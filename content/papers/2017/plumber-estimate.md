---
id: plumber-estimate
title: "Plumbers: estimate a job's price"
section: A
type: flowchart
skill: algorithm-design
stage: exam
marks: 8
paper: 2017
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2017, Section A Q6
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
cases:
  - id: estimate
    title: "Plumber 203, 5 hours, £60 of parts"
    set: {"rates":[[201,202,203,204,205,206,207,208],[28,35,40,42,48,55,60,72]]}
    inputs: ["203","5","60"]
    outputs: ["40","200","260"]
    not: ["Invalid"]
    explain: "Plumber 203 charges £40 an hour: 5 × 40 = 200 for labour, plus 60 for parts."
  - id: first
    title: "Plumber 201, 2 hours, no parts"
    set: {"rates":[[201,202,203,204,205,206,207,208],[28,35,40,42,48,55,60,72]]}
    inputs: ["201","2","0"]
    outputs: ["28","56","56"]
    not: ["Invalid"]
  - id: last
    title: "Plumber 208, 3 hours, £25.50 of parts"
    set: {"rates":[[201,202,203,204,205,206,207,208],[28,35,40,42,48,55,60,72]]}
    inputs: ["208","3","25.5"]
    outputs: ["72","216","241.5"]
    not: ["Invalid"]
    explain: "Does the search reach the last plumber, at position 7?"
  - id: invalid
    title: "Plumber 999 (there isn't one)"
    set: {"rates":[[201,202,203,204,205,206,207,208],[28,35,40,42,48,55,60,72]]}
    inputs: ["999","2","10"]
    outputs: ["Invalid plumber ID"]
    explain: "No plumber has ID 999, so the algorithm should say so."
---
**Question 6.** The firm stores plumbers' hourly rates in a two-dimensional array called **rates**, sorted lowest first. Row 0 holds the plumber IDs and row 1 their hourly rates, so `rates[1, 2]` is 40.

| | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **0: PlumberID** | 201 | 202 | 203 | 204 | 205 | 206 | 207 | 208 |
| **1: Hourly rate (£)** | 28 | 35 | 40 | 42 | 48 | 55 | 60 | 72 |

Design an algorithm that estimates the price of a job. It inputs, in this order:

- the plumber's ID,
- the number of hours the job will take,
- the cost of the parts.

It outputs:

- the plumber's hourly rate,
- the total cost of labour (the hourly rate times the hours),
- the total estimated cost (labour plus parts),
- or **Invalid plumber ID** if there's no plumber with that ID.

For example, plumber 203, 5 hours and £60 of parts outputs an hourly rate of 40, labour of 200 and a total of 260.

In the real exam you can write pseudocode or draw a flowchart. Here, build a flowchart so the site can test it: pick shapes with the **Add** buttons, click a shape to write in it, and choose where its arrows go. You don't need the £ sign.
