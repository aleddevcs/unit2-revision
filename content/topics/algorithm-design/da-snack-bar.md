---
id: da-snack-bar
title: "Design: snack bar prices"
section: A
type: written
skill: algorithm-design
stage: partial
marks: 7
format: text
hints:
  - "Loop through the array comparing column 0 with the code typed in. Use a found flag."
  - "Only work out the total if the code was found. Otherwise output the error."
---
A cinema snack bar stores its items in a sorted 2D array. Column 0 is the item code and column 1 is the price in pence:

| | 0 | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- | --- |
| **code** | 11 | 12 | 13 | 14 | 15 |
| **price** | 250 | 180 | 320 | 150 | 400 |

Using a recognised convention, design an algorithm that:

- accepts an **item code** and a **quantity**,
- finds the item's **price** in the array and outputs it,
- works out and outputs the **total** (price × quantity),
- outputs an **error** if the item code isn't in the array.

For example, code 13 and quantity 2 should output *Price: 320* and *Total: 640*.

Start like this, and carry on:

```text
1  snacks[2,5] is integer   {row 0: codes, row 1: prices}
2  declare itemCode is integer
3  declare quantity is integer
```

When you're happy with it, tick off the self-check, then get AI feedback.
