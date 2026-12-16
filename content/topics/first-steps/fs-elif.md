---
id: fs-elif
title: "More than two choices: elif"
section: B
type: code
skill: basics
stage: guided
marks: 2
starter: first-steps/fs_elif.py
hints:
  - "Add two `elif` parts in the gap: one for Merit, then one for Pass."
  - Python checks from the top and stops at the first one that's true. So a score of 75 never reaches the Merit test.
tests:
  - id: merit
    type: io
    title: 50 to 69 is a Merit
    inputs:
      - "50"
    contains: Merit
    expected: 50 is the lowest Merit score, so it should say Merit.
  - id: merit-top
    type: io
    title: 69 is a Merit, not a Distinction
    inputs:
      - "69"
    contains: Merit
    expected: 69 is just below a Distinction, so it should say Merit.
  - id: pass
    type: io
    title: 40 to 49 is a Pass
    inputs:
      - "40"
    contains: Pass
    expected: 40 is the lowest Pass score, so it should say Pass.
  - id: fail
    type: io
    title: Below 40 is a Fail
    inputs:
      - "39"
    contains: Fail
    expected: 39 is just below a Pass, so it should say Fail.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
`elif` (short for "else if") adds more choices between the `if` and the `else`. Python checks each condition in turn, from the top, and runs **only the first one that's true**.

```python
if temperature > 25:
    print("Hot")
elif temperature > 15:
    print("Warm")
else:
    print("Cold")
```

You'll use this `if` / `elif` / `else` shape for every validation check later on.

**Your turn:** fill the gap so the program shows:

| Score | Grade |
| --- | --- |
| 70 or more | Distinction |
| 50 to 69 | Merit |
| 40 to 49 | Pass |
| below 40 | Fail |
