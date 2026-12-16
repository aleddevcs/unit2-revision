---
id: karate-calculator
title: "Karate club: build a calculator"
section: B
type: code
skill: calculators
stage: exam
marks: 16
paper: 2019
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2019, Section B Q2
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
files:
  - karate/lastResult.txt
tests:
  - id: first-number
    type: io
    title: The first number must be a digit from 0 to 9
    inputs:
      - "1"
      - "12"
      - x
      - "3"
      - "4"
      - "6"
    regex: result[^\n\d-]*7(?![\d.])
    normalise:
      - ignore-case
    expected: For a first number of 12, then x, then 3, it should reject the first two, then add 3 and 4 and show the result, 7.
  - id: second-number
    type: io
    title: The second number must be a digit from 0 to 9
    inputs:
      - "1"
      - "3"
      - ""
      - "-4"
      - "12"
      - "4"
      - "6"
    regex: result[^\n\d-]*7(?![\d.])
    normalise:
      - ignore-case
    expected: For a second number that's blank, then -4, then 12, then 4, it should reject the first three and show the result, 7.
  - id: adds
    type: io
    title: Adds two numbers
    inputs:
      - "1"
      - "3"
      - "4"
      - "1"
      - "9"
      - "9"
      - "6"
    regex: result[^\n\d-]*7(?![\d.])[\s\S]*result[^\n\d-]*18(?![\d.])
    normalise:
      - ignore-case
    expected: "Option 1 should add: 3 + 4 shows 7, and 9 + 9 shows 18."
  - id: subtracts
    type: io
    title: Subtracts two numbers
    inputs:
      - "2"
      - "9"
      - "2"
      - "2"
      - "3"
      - "8"
      - "6"
    regex: result[^\n\d-]*7(?![\d.])[\s\S]*result[^\n\d-]*\-5(?![\d.])
    normalise:
      - ignore-case
    expected: "Option 2 should take the second number from the first: 9 - 2 shows 7, and 3 - 8 shows -5."
  - id: multiplies
    type: io
    title: Multiplies two numbers
    inputs:
      - "3"
      - "6"
      - "7"
      - "3"
      - "0"
      - "9"
      - "6"
    regex: result[^\n\d-]*42(?![\d.])[\s\S]*result[^\n\d-]*0(?![\d.])
    normalise:
      - ignore-case
    expected: "Option 3 should multiply: 6 x 7 shows 42, and 0 x 9 shows 0."
  - id: menu-operations
    type: io
    title: All three operations can be used, one after another
    inputs:
      - "2"
      - "9"
      - "2"
      - "3"
      - "6"
      - "7"
      - "1"
      - "8"
      - "8"
      - "6"
    regex: result[^\n\d-]*7(?![\d.])[\s\S]*result[^\n\d-]*42(?![\d.])[\s\S]*result[^\n\d-]*16(?![\d.])
    normalise:
      - ignore-case
    expected: 9 - 2, then 6 x 7, then 8 + 8 should show 7, 42 and 16, with the menu shown again each time.
  - id: menu-invalid
    type: io
    title: Other menu choices are rejected
    inputs:
      - "9"
      - "6"
    regex: invalid|not (a )?valid|choose 1|1 (to|-) ?7|try again
    normalise:
      - ignore-case
    expected: Choosing 9 should say it isn't a valid option, then show the menu again.
  - id: saves
    type: file
    title: Saves the result in lastResult.txt, replacing what was there
    inputs:
      - "3"
      - "6"
      - "7"
      - "4"
      - "6"
    file: lastResult.txt
    exact: "42"
    normalise:
      - trim
    expected: After working out 6 x 7 and choosing Save, lastResult.txt should hold just 42, replacing the 23 that was there.
  - id: confirms
    type: io
    title: Confirms the result was saved
    inputs:
      - "3"
      - "6"
      - "7"
      - "4"
      - "6"
    regex: saved|stored
    normalise:
      - ignore-case
    expected: After saving, the program should say the result has been saved.
  - id: recalls
    type: io
    title: Recalls the last result from the file
    inputs:
      - "5"
      - "6"
    regex: result[^\n\d-]*23(?![\d.])
    normalise:
      - ignore-case
    expected: lastResult.txt starts with 23 in it, so Recall should show 23.
  - id: recalls-new
    type: io
    title: Recalls a result that was just saved
    inputs:
      - "1"
      - "3"
      - "4"
      - "4"
      - "5"
      - "6"
    regex: (?<![\s\S])(?![\s\S]*\b23\b)[\s\S]*result[^\n\d-]*7(?![\d.])[\s\S]*result[^\n\d-]*7(?![\d.])
    normalise:
      - ignore-case
    expected: After working out 3 + 4 and saving it, Recall should show 7, not the 23 that was there before.
  - id: clears-screen
    type: io
    title: Clear moves the old results off the screen
    inputs:
      - "1"
      - "3"
      - "4"
      - "7"
      - "6"
    regex: result[^\n\d-]*7(?![\d.])[\s\S]*(\n[ \t]*){10}
    normalise:
      - ignore-case
    expected: Choosing Clear Screen after a calculation should print enough blank lines (at least 10) to move the old result up out of sight.
---
A karate club's staff often need to do quick sums. Write a new program, `KimsCalc.py`, that works as a simple calculator. It should let staff:

- input whole numbers from **0 to 9** (one digit each),
- **add**, **subtract** or **multiply** two numbers,
- see the result on the screen,
- **save** the result in a text file called `lastResult.txt`, replacing what was there, and confirm it's saved,
- **recall** the last result from `lastResult.txt` and show it,
- **clear** the screen of previous results.

In the exam you could build this as a window or as a text program, and both can get full marks. Here, so the checks can drive it, build it as a **text menu** in a `main()` function, which repeats until 6 is chosen:

```text
KimsCalc
1. Add
2. Subtract
3. Multiply
4. Save Result
5. Recall Last Result
6. Exit
7. Clear Screen
```

| Choice | What happens |
| --- | --- |
| 1, 2 or 3 | ask for the first number, then the second number, and show the result, like `Result: 7` |
| 4 | save the last result to `lastResult.txt` (replacing what was there) and confirm it |
| 5 | read `lastResult.txt` and show it, like `Last result: 23` |
| 6 | end the program |
| 7 | clear the screen: in IDLE, print plenty of blank lines |

Use a validation loop so a number that isn't a digit from 0 to 9 is rejected and asked again, and say so if the menu choice isn't one of the options.

`lastResult.txt` starts with 23 in it.
