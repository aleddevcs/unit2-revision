---
id: karate-pupils-annotate
title: "Karate club: annotate the pupils program"
section: B
type: code
skill: annotation
stage: exam
marks: 8
paper: 2019
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2019, Section B Q1
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
starter: karate/pupils.py
files:
  - karate/pupils.txt
tests:
  - id: annotated
    type: static
    title: Every routine has comments
    rule: comments
    min: 8
    new-only: true
    every-function: true
    expected: Add at least 8 comments of your own, including at least one on every routine (just above it or inside it).
  - id: code-unchanged
    type: starter-intact
    title: The code itself hasn't changed
    expected: Only add comments. Don't change or remove any of the code.
---
A karate club uses this window program to save its pupils and count how many have each belt. Each pupil is stored as one line of `pupils.txt`: first name, surname and belt, separated by commas.

Read the code until you understand it, and press **Run** to try it. Then **annotate** it with comments (`#`) that explain its design to another developer. Make sure you explain:

- the data structures (the list of belts, the record built from the boxes, and the list of pupils),
- how the blank file is created, and why `"a"` is used for that,
- how data is copied from the boxes, checked, and written to the file,
- how data is read back from the file and split into fields,
- how the pupils with a belt are counted.

Only add comments: don't change the code. The checks can see that your comments are there; how well they explain the program is for your teacher or AI feedback.
