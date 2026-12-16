---
id: rec-ljust
title: "Fixed widths: ljust()"
section: B
type: code
skill: file-handling
stage: learn
marks: 1
starter: records/rec_ljust.py
hints:
  - "Copy the shape of line 2, with `town` and 15: `town.ljust(15)`."
tests:
  - id: pads-15
    type: io
    title: Pads the town to 15 characters
    inputs:
      - Cardiff
    contains: "[Cardiff        ]"
    expected: 'Cardiff is 7 letters, so ljust(15) adds 8 spaces: "[Cardiff        ]".'
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
To save a customer, all their details are stored on **one line** of a text file. To be able to read the details back, each one is given a **fixed width**: a set number of characters.

`.ljust(10)` ("left justify") adds spaces to the right of some text until it's 10 characters long:

```python
"Sam".ljust(10)       # "Sam       "  (3 letters + 7 spaces)
"Ffion".ljust(10)     # "Ffion     "  (5 letters + 5 spaces)
```

Press **Run**: the square brackets show where the spaces end.

This is why you did **length checks**: if a name were longer than its width, it wouldn't fit.

**Your turn:** replace the `...` so the town is padded to **15** characters.
