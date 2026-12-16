---
id: val-format-letters
title: "Format check: letters only"
section: B
type: code
skill: validation
stage: learn
marks: 1
starter: validation/val_format_letters.py
hints:
  - "`isalpha()` is False if there's a space, so take the spaces out first: `not name.replace(\" \", \"\").isalpha()`."
tests:
  - id: accepts-name
    type: io
    title: Accepts a name with a space
    inputs:
      - Sam Jones
    contains: "Name saved: Sam Jones"
    expected: Sam Jones is letters and a space, so it should be accepted.
  - id: rejects-digits
    type: io
    title: Rejects digits in a name
    inputs:
      - Sam2
      - Sam
    regex: "Customer name: (?!Customer name: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Customer name: [\\s\\S]*Name saved: Sam"
    expected: Sam2 has a digit in it, so it should be rejected.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
A **format check** makes sure the input follows a pattern. One simple pattern: **letters only**.

`.isalpha()` is True if every character is a letter. A space isn't a letter, so take the spaces out before checking:

```python
"Sam".isalpha()                         # True
"Sam Jones".isalpha()                   # False (the space)
"Sam Jones".replace(" ", "").isalpha()  # True
```

| Check | Makes sure | Python |
| --- | --- | --- |
| Format | letters (and spaces) only | `elif not name.replace(" ", "").isalpha():` |

**Your turn:** this loop already has a presence and a length check. Replace the `...` with the format check.
