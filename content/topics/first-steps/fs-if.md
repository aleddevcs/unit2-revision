---
id: fs-if
title: "Making a decision: if and else"
section: B
type: code
skill: basics
stage: learn
marks: 1
starter: first-steps/fs_if.py
hints:
  - "17 is old enough, so use `>=` (greater than or equal to): `age >= 17`."
tests:
  - id: old-enough
    type: io
    title: 17 can learn to drive
    inputs:
      - "17"
    contains: You can learn to drive.
    expected: 17 is old enough, so it should say "You can learn to drive."
  - id: too-young
    type: io
    title: 16 can't yet
    inputs:
      - "16"
    contains: Not yet.
    expected: 16 is too young, so it should say "Not yet."
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
`if` runs some lines only when a **condition** is true. `else` runs when it isn't. The lines inside are **indented** (moved in 4 spaces), and the `if` and `else` lines end with a colon `:`.

| Symbol | Means |
| --- | --- |
| `==` | equal to (two = signs) |
| `!=` | not equal to |
| `<` `>` | less than, greater than |
| `<=` `>=` | less than or equal to, greater than or equal to |

**Your turn:** you can learn to drive at **17 or over**. Replace the `...` with the condition.

Test the **boundary**: try 16 and 17. Boundaries are where mistakes hide.
