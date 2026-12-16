---
id: val-length-write
title: "Presence and length: write your own"
section: B
type: code
skill: validation
stage: guided
marks: 2
starter: validation/val_length_write.py
hints:
  - 'Two checks: `if postcode == "":` then `elif len(postcode) > 8:`, each with its own message.'
  - Finish with `else:` and `valid = True`.
tests:
  - id: accepts-8
    type: io
    title: Accepts a postcode of 8 characters
    inputs:
      - CF10 1AA
    contains: "Postcode saved: CF10 1AA"
    expected: CF10 1AA is 8 characters, which is allowed.
  - id: rejects-blank
    type: io
    title: Rejects a blank postcode
    inputs:
      - ""
      - SA1 2BC
    regex: "Postcode: (?!Postcode: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Postcode: [\\s\\S]*Postcode saved: SA1 2BC"
    expected: A blank postcode should be rejected with a message, and the user asked again.
  - id: rejects-long
    type: io
    title: Rejects a postcode over 8 characters
    inputs:
      - CF10 1AAA
      - SA1 2BC
    regex: "Postcode: (?!Postcode: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Postcode: [\\s\\S]*Postcode saved: SA1 2BC"
    expected: CF10 1AAA is 9 characters, so it should be rejected.
  - id: uses-loop
    type: static
    title: Uses a validation loop
    rule: validation-loop
    if-elif: true
    expected: Use valid = False, then while valid == False:, with an if/elif chain inside and valid = True in the final else.
---
Write a validation loop with **two** checks for a postcode:

1. a **presence** check: it can't be blank,
2. a **length** check: no more than **8** characters.

Each check gets its own message. Use the prompt `"Postcode: "`.
