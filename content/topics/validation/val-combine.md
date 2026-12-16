---
id: val-combine
title: "Putting checks together: customer ID"
section: B
type: code
skill: validation
stage: partial
marks: 3
starter: validation/val_combine.py
hints:
  - Which check must come before the others? A blank ID isn't digits either, so do presence first, then type, then length.
  - One loop, one if / elif / elif / else chain, three messages.
tests:
  - id: accepts-id
    type: io
    title: Accepts a valid ID
    inputs:
      - "1001"
    contains: "Customer ID saved: 1001"
    expected: 1001 is a number of 4 digits.
  - id: rejects-blank
    type: io
    title: "Presence check: rejects a blank ID"
    inputs:
      - ""
      - "1001"
    regex: "Customer ID: (?!Customer ID: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Customer ID: [\\s\\S]*Customer ID saved: 1001"
    expected: A blank ID should be rejected.
  - id: rejects-letters
    type: io
    title: "Type check: rejects letters"
    inputs:
      - 10A1
      - "1001"
    regex: "Customer ID: (?!Customer ID: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Customer ID: [\\s\\S]*Customer ID saved: 1001"
    expected: 10A1 isn't all digits, so it should be rejected.
  - id: rejects-long
    type: io
    title: "Length check: rejects more than 10 digits"
    inputs:
      - "12345678901"
      - "1001"
    regex: "Customer ID: (?!Customer ID: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Customer ID: [\\s\\S]*Customer ID saved: 1001"
    expected: 12345678901 is 11 digits, so it should be rejected.
  - id: uses-loop
    type: static
    title: Uses a validation loop
    rule: validation-loop
    if-elif: true
    expected: Use valid = False, then while valid == False:, with an if/elif chain inside and valid = True in the final else.
---
Real fields usually need **more than one** check. Here's a quick reminder of all of them:

| Check | Makes sure | Example |
| --- | --- | --- |
| Presence | something was typed | `if x == "":` |
| Length | not too many characters | `elif len(x) > 10:` |
| Type | it's a number | `elif not x.isdigit():` |
| Range | the number is within limits | `elif int(x) < 1 or int(x) > 28:` |
| Lookup | it's one of a list | `elif x.capitalize() not in sizes:` |
| Format | it follows a pattern | `elif " " not in x:` |

The **order matters**: put checks that make later ones safe first (type before range, length before looking at `x[0]`).

**Your turn:** write the validation loop for a **customer ID**, with a presence check, a type check and a length check.
