---
id: val-range
title: "Range check: between two values"
section: B
type: code
skill: validation
stage: learn
marks: 1
starter: validation/val_range.py
hints:
  - "Too small **or** too big: `int(age) < 1 or int(age) > 20`."
  - Are 1 and 20 allowed? "Between 1 and 20" here includes both.
tests:
  - id: accepts-lowest
    type: io
    title: Accepts 1
    inputs:
      - "1"
    contains: "Age saved: 1"
    expected: 1 is the lowest age allowed.
  - id: accepts-highest
    type: io
    title: Accepts 20
    inputs:
      - "20"
    contains: "Age saved: 20"
    expected: 20 is the highest age allowed.
  - id: rejects-low
    type: io
    title: Rejects 0
    inputs:
      - "0"
      - "5"
    regex: "Enter age: (?!Enter age: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Enter age: [\\s\\S]*Age saved: 5"
    expected: 0 is below 1, so it should be rejected.
  - id: rejects-high
    type: io
    title: Rejects 21
    inputs:
      - "21"
      - "5"
    regex: "Enter age: (?!Enter age: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Enter age: [\\s\\S]*Age saved: 5"
    expected: 21 is above 20, so it should be rejected.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
A **range check** makes sure a number is between a lowest and a highest value.

| Check | Makes sure | Python |
| --- | --- | --- |
| Range | the number is from 1 to 20 | `elif int(age) < 1 or int(age) > 20:` |

The range check comes **after** the type check, as an `elif`. The `elif` only runs if the type check passed, so `int(age)` is safe there.

`or` means "either one is enough": too small **or** too big is a mistake.

**Your turn:** replace the `...` so ages below 1 or above 20 are rejected. Test the boundaries: 0, 1, 20 and 21.
