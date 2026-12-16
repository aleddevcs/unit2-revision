---
id: fish-stock-window
title: "Tropical fish: complete and annotate the stock program"
section: B
type: code
skill: fixing-code
stage: exam
marks: 4
paper: 2025
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2025, Section B Q1
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
starter: aquatic/fish_stock.py
files:
  - aquatic/stockDetails.txt
tests:
  - id: save-button
    type: file
    title: The Save button stores a stock record
    steps:
      - type: B04
        into: Breed ID
      - type: Angelfish
        into: Breed name
      - type: T2
        into: Tank
      - click: Save
    file: stockDetails.txt
    regex: "^B01,Neon tetra,T1\\n[\\s\\S]*^B04,Angelfish,T2$"
    expected: After pressing Save, stockDetails.txt should keep its records and end with a new one, B04,Angelfish,T2.
  - id: count-button
    type: message
    title: The Count button counts the records on file
    steps:
      - type: T1
        into: Tank
      - click: Count
    regex: "found"
    normalise: [ignore-case]
    expected: Pressing Count should read stockDetails.txt and show how many records were found.
  - id: count-shown
    type: message
    title: The right number of records appears
    steps:
      - type: Neon tetra
        into: Breed name
      - type: T3
        into: Tank
      - click: Count
    regex: "found: 1$"
    normalise: [ignore-case]
    expected: Only one record is a Neon tetra in tank T3, so Count should show 1.
  - id: annotated
    type: static
    title: The code is annotated
    rule: comments
    min: 4
    new-only: true
    every-function: true
    expected: Add at least 4 comments of your own, including one on each routine, explaining how the program is designed.
---
A tropical fish shop has a window program for its stock. Each stock record is one line of `stockDetails.txt`: the breed ID, the breed name and the tank it's in, separated by commas.

The program should:

- store the details typed into the boxes as a new record in `stockDetails.txt` when **Save** is pressed,
- count the records that match everything typed into the boxes when **Count** is pressed, and show the number.

The program has **missing and broken parts**. The gaps are marked `...`, but at least one broken part isn't marked: press **Run** and try the buttons to find it.

1. **(a)** Complete the code so both buttons work.
2. **(b)** Add annotation (comments) that explains the design of the program to another developer.
