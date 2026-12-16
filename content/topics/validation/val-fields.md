---
id: val-fields
title: One loop per field, in a function
section: B
type: code
skill: validation
stage: partial
marks: 3
starter: validation/val_fields.py
hints:
  - "Each field gets its own loop. Start each one with `valid = False` again: it's still True from the loop before."
  - Everything is inside the function, so indent each loop by 4 spaces more than before.
tests:
  - id: accepts-all
    type: io
    title: Accepts a full set of good details
    inputs:
      - "1001"
      - Mrs
      - Ffion
    contains: "Customer details accepted: 1001 Mrs Ffion"
    expected: 'For 1001, Mrs and Ffion it should say "Customer details accepted: 1001 Mrs Ffion".'
  - id: title-checks
    type: io
    title: Checks the title
    inputs:
      - "1001"
      - ""
      - Professor Doctor
      - Dr
      - Ffion
    regex: "Title: (?!Title: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Title: [\\s\\S]*Customer details accepted: 1001 Dr Ffion"
    expected: A blank title and a title over 10 characters (Professor Doctor) should both be rejected.
  - id: first-name-checks
    type: io
    title: Checks the first name
    inputs:
      - "1001"
      - Mr
      - ""
      - Bartholomew Maximilian Alexander
      - Rhys
    regex: "First name: (?!First name: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*First name: [\\s\\S]*Customer details accepted: 1001 Mr Rhys"
    expected: A blank first name and one over 25 characters should both be rejected.
  - id: three-loops
    type: static
    title: Uses one validation loop per field
    rule: validation-loop
    count: 3
    if-elif: true
    expected: Use valid = False, then while valid == False:, with an if/elif chain inside and valid = True in the final else.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
Exam programs ask for several details, and **each field gets its own validation loop**, one after another, inside a function such as `add_customer()`.

The customer ID loop is done. Notice it's inside the function, so everything is indented one extra step.

**Your turn:** replace each `...` with a validation loop:

- **Title**: presence check, and no more than **10** characters.
- **First name**: presence check, and no more than **25** characters.

Start each loop with `valid = False`. Without it, `valid` would still be True from the loop before, and the new loop would never run.
