---
id: fs-decimals
title: "Decimal numbers: float()"
section: B
type: code
skill: basics
stage: learn
marks: 1
starter: first-steps/fs_decimals.py
hints:
  - "`*` means multiply: `price * tickets`."
tests:
  - id: total
    type: io
    title: Works out the total cost
    inputs:
      - "2.5"
      - "3"
    contains: "Total cost: 7.5"
    expected: 'For tickets at 2.5 each and 3 tickets it should say "Total cost: 7.5".'
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
`float()` turns text into a **decimal number** (a real number), like 2.5. Use it for prices, weights and readings. Use `int()` for things you count, like tickets.

Here, `input()` is *inside* `float()`, so the answer is converted straight away.

The maths symbols in Python are `+` add, `-` subtract, `*` multiply and `/` divide.

**Your turn:** replace the `...` so `total` is the price of one ticket times the number of tickets.
