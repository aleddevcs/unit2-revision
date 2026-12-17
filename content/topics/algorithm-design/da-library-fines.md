---
id: da-library-fines
title: "Exam-style design: library fines"
section: A
type: written
skill: algorithm-design
stage: independent
marks: 8
format: text
---
A school library wants an algorithm to work out fines for late books.

Using a recognised convention, design an algorithm that **repeatedly** accepts the number of **days late** for a book, until the rogue value **-1** is entered. For each book it should output:

- 0 days: *no fine*
- 1 to 7 days: *fine 50p per day*
- 8 to 14 days: *fine £1 per day*
- more than 14 days: *refer to librarian*

Any other value (below -1, or more than 365) should output *input error* and not be counted.

At the end, the algorithm should output how many books were late.

Your algorithm should use **self-documenting identifiers**. Treat it like the exam: no hints, about 10 minutes. Afterwards, try programming it in Python in the Section B topic *From algorithm to code*.
