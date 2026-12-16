---
id: val-lookup-write
title: "Lookup check: write your own"
section: B
type: code
skill: validation
stage: guided
marks: 2
starter: validation/val_lookup_write.py
hints:
  - 'Start with the list: `sizes = ["Small", "Medium", "Large"]`.'
  - Save the capitalised version, so medium is saved as Medium.
tests:
  - id: accepts-size
    type: io
    title: Accepts a size, saved with a capital
    inputs:
      - medium
    contains: "Size saved: Medium"
    expected: medium should be accepted and saved as "Medium".
  - id: rejects-other
    type: io
    title: Rejects sizes that aren't on the list
    inputs:
      - Huge
      - LARGE
    regex: "Size: (?!Size: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Size: [\\s\\S]*Size saved: Large"
    expected: Huge isn't a size, so it should be rejected. LARGE should then be saved as "Large".
  - id: rejects-blank
    type: io
    title: Rejects a blank size
    inputs:
      - ""
      - small
    regex: "Size: (?!Size: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Size: [\\s\\S]*Size saved: Small"
    expected: A blank size isn't on the list either, so it should be rejected.
  - id: uses-loop
    type: static
    title: Uses a validation loop
    rule: validation-loop
    expected: Use valid = False, then while valid == False:, and set valid = True when the value is right.
---
A pet rescue records each animal's size as **Small**, **Medium** or **Large**.

Write a lookup check for the size: make a list of the three sizes, then a validation loop that rejects anything not on the list. Accept any capitals, but save the size with a capital first letter (`medium` is saved as `Medium`). Use the prompt `"Size: "`.
