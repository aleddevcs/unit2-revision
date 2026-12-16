---
id: calc-build
title: Build a calculator that remembers
section: B
type: code
skill: calculators
stage: independent
marks: 10
files:
  - calc/lastResult.txt
hints:
  - "Plan the functions first, like KimsCalc: get_number(prompt) with a validation loop, save_result(result), recall_result(), then main() with the menu."
  - One digit means all digits (isdigit) and from 0 to 9 (a range check). That also rejects 12 and 10.
  - Before dividing, check whether the second number is 0. If it is, show a message instead.
  - To keep only the last result, save with "w", which replaces what's in the file.
tests:
  - id: shows-last-first
    type: io
    title: Shows the last result when it starts
    inputs:
      - "7"
    regex: "15"
    normalise:
      - ignore-case
    expected: "lastResult.txt holds 15, so the program should show it straight away, like Last result: 15."
  - id: first-digit
    type: io
    title: The first number must be one digit
    inputs:
      - "1"
      - "12"
      - a
      - ""
      - "3"
      - "4"
      - "7"
    regex: result[^\n\d-]*7(?![\d.])
    normalise:
      - ignore-case
    expected: 12 (two digits), a and a blank should all be rejected before 3 is accepted, then 3 + 4 shows 7.
  - id: second-digit
    type: io
    title: The second number must be one digit
    inputs:
      - "1"
      - "3"
      - x
      - "10"
      - "4"
      - "7"
    regex: result[^\n\d-]*7(?![\d.])
    normalise:
      - ignore-case
    expected: x and 10 should be rejected before 4 is accepted, then 3 + 4 shows 7.
  - id: add-subtract
    type: io
    title: Adds and subtracts
    inputs:
      - "1"
      - "2"
      - "8"
      - "2"
      - "3"
      - "5"
      - "7"
    regex: result[^\n\d-]*10(?![\d.])[\s\S]*result[^\n\d-]*\-2(?![\d.])
    normalise:
      - ignore-case
    expected: 2 + 8 should show 10, and 3 - 5 should show -2.
  - id: multiply-divide
    type: io
    title: Multiplies and divides
    inputs:
      - "3"
      - "6"
      - "7"
      - "4"
      - "7"
      - "2"
      - "7"
    regex: result[^\n\d-]*42(?![\d.])[\s\S]*result[^\n\d-]*3\.5(?![\d.])
    normalise:
      - ignore-case
    expected: 6 x 7 should show 42, and 7 / 2 should show 3.5.
  - id: divide-zero
    type: io
    title: Dividing by 0 gives a message, not a crash
    inputs:
      - "4"
      - "5"
      - "0"
      - "7"
    regex: (?<![\s\S])(?![\s\S]*(traceback|zerodivision))[\s\S]*(zero|by 0|error|cannot|can't|not allowed)
    normalise:
      - ignore-case
    expected: 5 / 0 can't be worked out, so the program should say so instead of crashing.
  - id: saves
    type: file
    title: Saves only the latest result to lastResult.txt
    inputs:
      - "3"
      - "6"
      - "7"
      - "5"
      - "7"
    file: lastResult.txt
    exact: "42"
    normalise:
      - trim
    expected: After 6 x 7 and Save, lastResult.txt should hold just 42, replacing the 15 that was there.
  - id: confirms
    type: io
    title: Tells the user the result was saved
    inputs:
      - "3"
      - "6"
      - "7"
      - "5"
      - "7"
    regex: saved|stored
    normalise:
      - ignore-case
    expected: After saving, the program should say the result has been saved.
  - id: recalls
    type: io
    title: Recall shows the result that was just saved
    inputs:
      - "1"
      - "3"
      - "4"
      - "5"
      - "6"
      - "7"
    regex: 15[\s\S]*result[^\n\d-]*7(?![\d.])[\s\S]*result[^\n\d-]*7(?![\d.])
    normalise:
      - ignore-case
    expected: "After 3 + 4 and Save, Recall should show 7 (the new result), like Last result: 7."
  - id: menu
    type: io
    title: The menu repeats, and rejects other choices
    inputs:
      - "9"
      - "1"
      - "2"
      - "2"
      - "7"
    regex: (invalid|not (a )?valid|choose 1|try again)[\s\S]*result[^\n\d-]*4(?![\d.])
    normalise:
      - ignore-case
    expected: Choosing 9 should say it isn't an option, then the menu should come back so 2 + 2 can show 4.
---
A youth club wants a simple calculator for its younger members. Write it from scratch, run from a menu that repeats until 7 is chosen:

```text
YouthCalc
1. Add
2. Subtract
3. Multiply
4. Divide
5. Save Result
6. Recall Last Result
7. Exit
```

- **When it starts**, before the menu, it shows the last result stored in `lastResult.txt`, like `Last result: 15`.
- **Options 1 to 4** ask for the first number, then the second. Each must be a **single digit** (0 to 9): anything else is rejected with a message and asked again. Then show the answer, like `Result: 42`.
- **Dividing by 0** can't be done, so show a message instead of crashing.
- **Save Result** stores the last answer in `lastResult.txt`, replacing the old one, and says it's been saved.
- **Recall Last Result** reads `lastResult.txt` and shows it, like `Last result: 42`.
- Any other choice shows **Invalid option.**

It's like KimsCalc, with two new parts: Divide (and dividing by 0), and showing the stored result as soon as it starts. If you want a challenge after this, build it as a window in IDLE, with a button for each option.
