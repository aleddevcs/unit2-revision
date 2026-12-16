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
    inputs: ["1", "12", "x", "3", "+", "4", "5"]
    regex: "Result: 7\\b"
    normalise: [collapse-spaces]
    expected: 'For a first number of 12, then x, then 3, it should reject the first two and work out 3 + 4, showing "Result: 7".'
  - id: second-number
    type: io
    title: The second number must be a digit from 0 to 9
    inputs: ["1", "3", "+", "", "-4", "4", "5"]
    regex: "Result: 7\\b"
    normalise: [collapse-spaces]
    expected: 'For a second number that''s blank, then -4, then 4, it should reject the first two and show "Result: 7".'
  - id: operator-check
    type: function
    title: Only +, - and * are accepted
    function: get_operator
    cases:
      - inputs: ["/", "", "+-", "*"]
        returns: "*"
        explain: /, a blank and +- should all be rejected.
      - inputs: ["-"]
        returns: "-"
    expected: get_operator() should keep asking until +, - or * is typed, then return it.
  - id: adds
    type: function
    title: Adds two numbers
    function: calculate
    cases:
      - args: [3, "+", 4]
        returns: 7
      - args: [9, "+", 9]
        returns: 18
    expected: calculate(3, "+", 4) should return 7.
  - id: subtracts
    type: function
    title: Subtracts two numbers
    function: calculate
    cases:
      - args: [9, "-", 2]
        returns: 7
      - args: [3, "-", 8]
        returns: -5
        explain: The second number is taken away from the first, so the answer can be negative.
    expected: calculate(9, "-", 2) should return 7.
  - id: multiplies
    type: function
    title: Multiplies two numbers
    function: calculate
    cases:
      - args: [6, "*", 7]
        returns: 42
      - args: [0, "*", 9]
        returns: 0
    expected: calculate(6, "*", 7) should return 42.
  - id: menu-operations
    type: io
    title: All three operations can be chosen from the menu
    inputs: ["1", "9", "-", "2", "1", "6", "*", "7", "1", "8", "+", "8", "5"]
    regex: "Result: 7\\b[\\s\\S]*Result: 42\\b[\\s\\S]*Result: 16\\b"
    normalise: [collapse-spaces]
    expected: 'Three calculations in a row, 9 - 2, 6 * 7 and 8 + 8, should show "Result: 7", "Result: 42" and "Result: 16".'
  - id: saves
    type: file
    title: Saves the result in lastResult.txt
    inputs: ["1", "6", "*", "7", "2", "5"]
    file: lastResult.txt
    exact: "42"
    normalise: [trim]
    expected: After working out 6 * 7 and choosing Save, lastResult.txt should hold just 42, replacing what was there.
  - id: confirms
    type: io
    title: Confirms the result was saved
    inputs: ["1", "6", "*", "7", "2", "5"]
    regex: "saved"
    normalise: [ignore-case]
    expected: After saving, the program should say the result has been saved.
  - id: recalls
    type: io
    title: Recalls the last result from the file
    inputs: ["3", "5"]
    regex: "Last result: 23\\b"
    normalise: [collapse-spaces]
    expected: 'lastResult.txt starts with 23 in it, so Recall should show "Last result: 23".'
  - id: clears-screen
    type: io
    title: Clear moves the old results off the screen
    inputs: ["1", "3", "+", "4", "4", "5"]
    regex: "Result: 7\\b[\\s\\S]*(\\n[ \\t]*){20}"
    normalise: [collapse-spaces]
    expected: Choosing Clear after a calculation should print enough blank lines (at least 20) to move the old result off the screen.
  - id: clear-resets
    type: file
    title: Clear also resets the result
    inputs: ["1", "3", "+", "4", "4", "2", "5"]
    file: lastResult.txt
    exact: "0"
    normalise: [trim]
    expected: After Clear, the result should go back to 0, so saving straight after it stores 0.
---
A karate club's staff often need to do quick sums. Write a new program, `KimsCalc.py`, that works as a simple calculator. It should let staff:

- input whole numbers from **0 to 9** (one digit each),
- **add**, **subtract** or **multiply** two numbers,
- see the result on the screen,
- **save** the result in a text file called `lastResult.txt`, replacing what was there, and confirm it's saved,
- **recall** the last result from `lastResult.txt` and show it,
- **clear** the screen of previous results.

In the exam you could build this as a window or as a text program, and both can get full marks. Here, so the checks can drive it, build it as a **text menu** that repeats until 5 is chosen:

```text
1 Calculate   2 Save result   3 Recall last result   4 Clear   5 Quit
Choose 1 to 5:
```

| Choice | What happens |
| --- | --- |
| 1 | ask for the first number, then the operator (`+`, `-` or `*`), then the second number, and show `Result: ` and the answer |
| 2 | save the current result to `lastResult.txt` and confirm it |
| 3 | read `lastResult.txt` and show `Last result: ` and the number |
| 4 | clear the screen (in IDLE, print plenty of blank lines) and set the current result back to 0 |
| 5 | end the program |

Ask again whenever a number or operator isn't allowed. So the checks can test each part, use these functions: `get_digit(prompt)` returns a valid digit as a number, `get_operator()` returns a valid operator, and `calculate(first, operator, second)` returns the answer.

`lastResult.txt` starts with 23 in it.
