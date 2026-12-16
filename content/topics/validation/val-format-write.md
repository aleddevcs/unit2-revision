---
id: val-format-write
title: "Format check: write your own"
section: B
type: code
skill: validation
stage: guided
marks: 2
starter: validation/val_format_write.py
hints:
  - A space is `" "`. Check it isn't there with `" " not in postcode`.
  - "Three checks: presence, then length, then format, each as part of one if / elif chain."
tests:
  - id: accepts-postcode
    type: io
    title: Accepts a postcode with a space
    inputs:
      - SA1 2BC
    contains: "Postcode saved: SA1 2BC"
    expected: SA1 2BC has a space and is 7 characters.
  - id: rejects-no-space
    type: io
    title: Rejects a postcode without a space
    inputs:
      - SA12BC
      - SA1 2BC
    regex: "Postcode: (?!Postcode: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Postcode: [\\s\\S]*Postcode saved: SA1 2BC"
    expected: SA12BC has no space, so it should be rejected.
  - id: rejects-blank-long
    type: io
    title: Still rejects blank and too-long postcodes
    inputs:
      - ""
      - CF10 1AAA
      - SA1 2BC
    regex: "Postcode: (?!Postcode: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Postcode: [\\s\\S]*Postcode saved: SA1 2BC"
    expected: A blank postcode and a 9-character one should both be rejected.
  - id: uses-loop
    type: static
    title: Uses a validation loop
    rule: validation-loop
    if-elif: true
    expected: Use valid = False, then while valid == False:, with an if/elif chain inside and valid = True in the final else.
---
UK postcodes have a **space** in the middle, like `SA1 2BC`. Write a validation loop for a postcode with three checks:

1. **presence**: not blank,
2. **length**: no more than 8 characters,
3. **format**: it must contain a space.

`in` works on text too: `" " in postcode` is True if there's a space somewhere in it. Use the prompt `"Postcode: "`.
