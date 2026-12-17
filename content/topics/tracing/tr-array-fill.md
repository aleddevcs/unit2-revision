---
id: tr-array-fill
title: "Filling a 2D array"
section: A
type: grid
skill: tracing
stage: partial
marks: 8
hints:
  - "When i is 0, i + 2 is 2. The array index starts at 0, but the group size doesn't."
  - "Work out (i + 2) * ticketPrice first, then multiply by 0.9 for the 10% discount."
columns: [i, "group[i,0]", "group[i,1]"]
rows:
  - [0, "?2", "?11.7|11.70"]
  - [1, "?3", "?17.55"]
  - [2, "?4", "?23.4|23.40"]
  - [3, "?5", "?29.25"]
explain:
  "group[i,0]": "This column holds i + 2, not i."
  "group[i,1]": "Multiply the group size by 6.50, then by 0.9."
---
A cinema works out group prices with this algorithm. `group[4,2]` is a **2D array** with 4 rows and 2 columns: `group[i,0]` is column 0 of row `i`, and `group[i,1]` is column 1.

```text
1  group[4,2] is real
2  ticketPrice is real
3
4  input ticketPrice
5
6  for i = 0 to 3
7      group[i,0] = i + 2
8      group[i,1] = (i + 2) * ticketPrice * 0.9
9  next i
```

The input is `ticketPrice = 6.50`.

Complete the table to show what the array holds when the algorithm ends. You can use a calculator, like in the exam.
