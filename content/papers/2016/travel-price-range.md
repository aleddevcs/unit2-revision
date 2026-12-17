---
id: travel-price-range
title: "Travel agency: search a price range"
section: A
type: flowchart
skill: algorithm-design
stage: exam
marks: 8
paper: 2016
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2016, Section A Q6
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
cases:
  - id: some
    title: "Searching from 240 to 285"
    set: {"holidays":[[512,207,318,744,630,155,901,266],[199,245,260,280,299,315,340,365]]}
    inputs: ["240","285"]
    outputs: ["207","245","318","260","744","280"]
    not: ["No Match Found"]
    explain: "Three holidays cost between £240 and £285. Each ID should come with its price."
  - id: ends
    title: "Searching from 199 to 199"
    set: {"holidays":[[512,207,318,744,630,155,901,266],[199,245,260,280,299,315,340,365]]}
    inputs: ["199","199"]
    outputs: ["512","199"]
    not: ["No Match Found"]
    explain: "The prices entered count as in the range."
  - id: last
    title: "Searching from 350 to 400"
    set: {"holidays":[[512,207,318,744,630,155,901,266],[199,245,260,280,299,315,340,365]]}
    inputs: ["350","400"]
    outputs: ["266","365"]
    not: ["No Match Found"]
    explain: "Does the search check the last holiday, at position 7?"
  - id: none
    title: "Searching from 300 to 310"
    set: {"holidays":[[512,207,318,744,630,155,901,266],[199,245,260,280,299,315,340,365]]}
    inputs: ["300","310"]
    outputs: ["No Match Found"]
    explain: "No holiday costs between £300 and £310."
---
**Question 6.** The agency stores its holidays in a two-dimensional array called **holidays**, sorted by price, lowest first. Row 0 holds the holiday IDs and row 1 the prices, so `holidays[0, 3]` is 744 and `holidays[1, 3]` is 280.

| | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **0: Holiday ID** | 512 | 207 | 318 | 744 | 630 | 155 | 901 | 266 |
| **1: Price (£)** | 199 | 245 | 260 | 280 | 299 | 315 | 340 | 365 |

Design an algorithm that inputs a lowest and a highest price, then outputs the ID and price of **every** holiday in that range (including the two prices entered). If no holiday is in the range, output **No Match Found** once.

For example, a range of 240 to 285 outputs:

```text
HolidayID: 207 Price: 245
HolidayID: 318 Price: 260
HolidayID: 744 Price: 280
```

In the real exam you can write pseudocode or draw a flowchart. Here, build a flowchart so the site can test it: pick shapes with the **Add** buttons, click a shape to write in it, and choose where its arrows go. You don't need the £ sign.
