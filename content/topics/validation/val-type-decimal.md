---
id: val-type-decimal
title: "Type check: decimal numbers"
section: B
type: code
skill: validation
stage: learn
marks: 1
starter: validation/val_type_decimal.py
hints:
  - 'Take out one full stop, then check for digits: `not rate.replace(".", "", 1).isdigit()`.'
tests:
  - id: accepts-decimal
    type: io
    title: Accepts a decimal
    inputs:
      - "37.50"
    contains: "Rate saved: 37.5"
    expected: 37.50 is a number, so it should be accepted.
  - id: accepts-whole
    type: io
    title: Accepts a whole number
    inputs:
      - "45"
    contains: "Rate saved: 45.0"
    expected: 45 is a number, so it should be accepted.
  - id: rejects-words
    type: io
    title: Rejects text
    inputs:
      - forty
      - "45"
    regex: "Hourly rate \\(£\\): (?!Hourly rate \\(£\\): )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Hourly rate \\(£\\): [\\s\\S]*Rate saved: 45\\.0"
    expected: forty isn't a number, so it should be rejected.
  - id: rejects-two-points
    type: io
    title: Rejects two decimal points
    inputs:
      - 3.7.5
      - "45"
    regex: "Hourly rate \\(£\\): (?!Hourly rate \\(£\\): )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Hourly rate \\(£\\): [\\s\\S]*Rate saved: 45\\.0"
    expected: 3.7.5 has two decimal points, so it isn't a number.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
`isdigit()` is False for `"37.50"`, because of the full stop. For money and readings you need to allow **one** decimal point.

The trick: take out the first full stop, then check what's left is all digits:

```python
"37.50".replace(".", "", 1)   # "3750"  -> all digits, so it's a number
"3.7.5".replace(".", "", 1)   # "37.5"  -> not all digits, so it isn't
```

The `1` means "replace only the first one".

**Your turn:** replace the `...` so anything that isn't a number (whole or decimal) is rejected.
