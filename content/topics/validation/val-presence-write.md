---
id: val-presence-write
title: "Presence check: write your own"
section: B
type: code
skill: validation
stage: guided
marks: 2
starter: validation/val_presence_write.py
hints:
  - "Copy the shape from the last step: `valid = False`, `while valid == False:`, the `input()`, then `if` / `else`."
  - Indent the lines inside the loop by 4 spaces, and the lines inside the `if` and `else` by 8.
tests:
  - id: accepts-town
    type: io
    title: Accepts a town
    inputs:
      - Cardiff
    contains: "Town saved: Cardiff"
    expected: A town that's been typed in should be accepted.
  - id: rejects-blank
    type: io
    title: Rejects a blank town, then asks again
    inputs:
      - ""
      - Cardiff
    regex: "Town: (?!Town: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Town: [\\s\\S]*Town saved: Cardiff"
    expected: A blank town should show "Town cannot be empty." and ask again.
  - id: uses-loop
    type: static
    title: Uses a validation loop
    rule: validation-loop
    expected: Use valid = False, then while valid == False:, and set valid = True when the value is right.
---
Now write the whole presence check yourself, from `valid = False` down to `valid = True`.

Replace the `...` so the program keeps asking for the **town** until something is typed. Use the prompt `"Town: "` and the message `"Town cannot be empty."`.
