---
id: val-presence
title: "Presence check: something must be typed"
section: B
type: code
skill: validation
stage: learn
marks: 1
starter: validation/val_presence.py
hints:
  - 'Two quote marks with nothing between them, `""`, is empty text. Compare with `==`: `name == ""`.'
tests:
  - id: accepts-name
    type: io
    title: Accepts a name
    inputs:
      - Sam Jones
    contains: "Name saved: Sam Jones"
    expected: A name that's been typed in should be accepted.
  - id: rejects-blank
    type: io
    title: Rejects a blank name, then asks again
    inputs:
      - ""
      - Sam Jones
    regex: "Full name: (?!Full name: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Full name: [\\s\\S]*Name saved: Sam Jones"
    expected: Pressing Enter without typing should show "Name cannot be empty." and ask again.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
A **presence check** makes sure something has been typed. If the user just presses Enter, `input()` gives back **empty text**, written `""` (two quote marks with nothing between).

| Check | Makes sure | Python |
| --- | --- | --- |
| Presence | something was typed | `if name == "":` |

**Your turn:** replace the `...` with the condition for a blank name.
