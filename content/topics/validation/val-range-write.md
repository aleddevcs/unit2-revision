---
id: val-range-write
title: "Type and range: write your own"
section: B
type: code
skill: validation
stage: guided
marks: 2
starter: validation/val_range_write.py
hints:
  - Type check first (`not nights.isdigit()`), then the range check as an `elif`.
  - 1 and 28 are both allowed.
tests:
  - id: accepts-1
    type: io
    title: Accepts 1 night
    inputs:
      - "1"
    contains: "Nights booked: 1"
    expected: 1 night is the shortest stay allowed.
  - id: accepts-28
    type: io
    title: Accepts 28 nights
    inputs:
      - "28"
    contains: "Nights booked: 28"
    expected: 28 nights is the longest stay allowed.
  - id: rejects-text
    type: io
    title: Rejects text, without crashing
    inputs:
      - two
      - "3"
    regex: "Number of nights: (?!Number of nights: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Number of nights: [\\s\\S]*Nights booked: 3"
    expected: two isn't a whole number, so it should be rejected.
  - id: rejects-out-of-range
    type: io
    title: Rejects 0 and 29
    inputs:
      - "0"
      - "29"
      - "3"
    regex: "Number of nights: (?!Number of nights: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Number of nights: [\\s\\S]*Nights booked: 3"
    expected: 0 and 29 are outside 1 to 28, so both should be rejected.
  - id: uses-loop
    type: static
    title: Uses a validation loop
    rule: validation-loop
    if-elif: true
    expected: Use valid = False, then while valid == False:, with an if/elif chain inside and valid = True in the final else.
---
A caravan park takes bookings of **1 to 28 nights**. Write a validation loop for the number of nights with:

1. a **type** check: a whole number,
2. a **range** check: from 1 to 28.

Each check needs its own message. Use the prompt `"Number of nights: "`.
