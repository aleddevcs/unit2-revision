---
id: val-length
title: "Length check: not too long"
section: B
type: code
skill: validation
stage: learn
marks: 1
starter: validation/val_length.py
hints:
  - "`len(name)` is the number of characters. More than 30 is `len(name) > 30`."
  - Is 30 itself allowed? "No more than 30" means 30 is fine.
tests:
  - id: accepts-30
    type: io
    title: Accepts a name of exactly 30 characters
    inputs:
      - Alexandra Catherine Montgomery
    contains: "Name saved: Alexandra Catherine Montgomery"
    expected: '"Alexandra Catherine Montgomery" is exactly 30 characters, which is allowed.'
  - id: rejects-long
    type: io
    title: Rejects a name over 30 characters
    inputs:
      - Alexandra Catherine Montgomery-Jones
      - Sam Jones
    regex: "Full name: (?!Full name: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Full name: [\\s\\S]*Name saved: Sam Jones"
    expected: '"Alexandra Catherine Montgomery-Jones" is 36 characters, so it should be rejected and the user asked again.'
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
A **length check** makes sure the right number of characters was typed. `len()` counts them:

```python
len("Sam")          # 3
len("Sam Jones")    # 9  (the space counts too)
```

| Check | Makes sure | Python |
| --- | --- | --- |
| Length | not too many (or too few) characters | `elif len(name) > 30:` |

Length checks matter because each field will be stored in a fixed amount of space in the file (you'll see this in the files topic).

Notice the order: the presence check comes first, then the length check, as an `elif`.

**Your turn:** replace the `...` so names over 30 characters are rejected. 30 itself is allowed.
