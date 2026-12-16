---
id: val-type
title: "Type check: whole numbers only"
section: B
type: code
skill: validation
stage: learn
marks: 1
starter: validation/val_type.py
hints:
  - "`age.isdigit()` is True when every character is a digit. You want the opposite: `not age.isdigit()`."
tests:
  - id: accepts-number
    type: io
    title: Accepts a whole number
    inputs:
      - "16"
    contains: Next year you will be 17
    expected: For 16 it should say "Next year you will be 17".
  - id: rejects-words
    type: io
    title: Rejects words, without crashing
    inputs:
      - sixteen
      - "16"
    regex: "Age: (?!Age: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Age: [\\s\\S]*Next year you will be 17"
    expected: sixteen isn't a number, so it should say "Enter numbers only." and ask again.
  - id: rejects-decimal
    type: io
    title: Rejects a decimal
    inputs:
      - "16.5"
      - "16"
    regex: "Age: (?!Age: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Age: [\\s\\S]*Next year you will be 17"
    expected: 16.5 isn't a whole number, so it should be rejected.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
A **type check** makes sure the input is the right kind of data, like a whole number. It must come **before** you use `int()`, because `int("sixteen")` stops the program with an error.

`.isdigit()` asks a piece of text "are all your characters digits?":

```python
"16".isdigit()        # True
"sixteen".isdigit()   # False
"16.5".isdigit()      # False (the . isn't a digit)
"".isdigit()          # False
```

| Check | Makes sure | Python |
| --- | --- | --- |
| Type | it's a whole number | `if not age.isdigit():` |

`not` flips True and False, so `not age.isdigit()` is True when the age **isn't** all digits: that's the mistake to catch.

**Your turn:** replace the `...` so anything that isn't a whole number is rejected.
