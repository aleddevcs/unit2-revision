---
id: val-length-range
title: "Length check: between two lengths"
section: B
type: code
skill: validation
stage: learn
marks: 1
starter: validation/val_length_range.py
hints:
  - "Python lets you write both limits at once: `1 <= len(pet_id) <= 10`."
tests:
  - id: accepts-10
    type: io
    title: Accepts an ID of exactly 10 characters
    inputs:
      - PET0000001
    contains: "Pet ID saved: PET0000001"
    expected: PET0000001 is 10 characters, which is allowed.
  - id: rejects-blank
    type: io
    title: Rejects a blank ID
    inputs:
      - ""
      - P7
    regex: "Pet ID \\(1-10 characters\\): (?!Pet ID \\(1-10 characters\\): )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Pet ID \\(1-10 characters\\): [\\s\\S]*Pet ID saved: P7"
    expected: A blank ID has 0 characters, which is fewer than 1, so it should be rejected.
  - id: rejects-long
    type: io
    title: Rejects an ID over 10 characters
    inputs:
      - PET00000001
      - P7
    regex: "Pet ID \\(1-10 characters\\): (?!Pet ID \\(1-10 characters\\): )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Pet ID \\(1-10 characters\\): [\\s\\S]*Pet ID saved: P7"
    expected: PET00000001 is 11 characters, so it should be rejected.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
Sometimes there's a **smallest and a largest** length. You can check both in one condition:

```python
if 1 <= len(pet_id) <= 10:
```

Read it as "1 is less than or equal to the length, and the length is less than or equal to 10".

This loop is written the other way round from the last step: the `if` checks that the value is **right** and sets `valid = True`, and the `else` shows the message. Both ways work. Use whichever you find clearer, as long as every mistake gets a message.

A minimum length of 1 does the job of a presence check too.

**Your turn:** replace the `...` so IDs of 1 to 10 characters are accepted.
