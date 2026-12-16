---
id: calc-build
title: "Build a calculator that remembers"
section: B
type: code
skill: calculators
stage: independent
marks: 10
files:
  - calc/lastResult.txt
hints:
  - "Write and test one function at a time: get_digit, get_operator, calculate, save_result, recall_result. Then write the main program that uses them."
  - "A single digit is exactly 1 character and all digits: check `len(text) != 1` and `not text.isdigit()`."
  - "Watch out: `\"\" in \"+-*\"` is True in Python, because an empty string is inside every string. Check for a blank operator first, or compare with each operator in turn."
  - "To keep only the last result, save with `\"w\"`, which replaces what's in the file."
  - "Read the file back with `int(file.readline().strip())`, or `int(file.read().strip())`."
tests:
  - id: digit-check
    type: function
    title: get_digit() only accepts a single digit, 0 to 9
    function: get_digit
    cases:
      - args: ["First number: "]
        inputs: ["7"]
        returns: 7
      - args: ["First number: "]
        inputs: ["12", a, "", "0"]
        returns: 0
        explain: 12 is two digits, a isn't a digit, and a blank isn't either, so all three should be rejected. 0 is a valid digit.
    expected: get_digit(prompt) should keep asking until the user types one digit from 0 to 9, then return it as a number.
  - id: operator-check
    type: function
    title: get_operator() only accepts +, - or *
    function: get_operator
    cases:
      - inputs: ["*"]
        returns: "*"
      - inputs: ["", "/", "plus", "-"]
        returns: "-"
        explain: A blank, / and "plus" aren't allowed operators. Only +, - and * are.
    expected: get_operator() should keep asking until the user types +, - or *, then return it.
  - id: loops-course-style
    type: static
    title: The inputs are checked in validation loops
    rule: validation-loop
    count: 2
    expected: get_digit() and get_operator() should each use a loop with valid = False.
  - id: calculates
    type: function
    title: calculate() works for +, - and *
    function: calculate
    cases:
      - args: [2, "+", 8]
        returns: 10
      - args: [3, "-", 5]
        returns: -2
      - args: [6, "*", 7]
        returns: 42
    expected: calculate(first, operator, second) should return the answer.
  - id: shows-answer
    type: io
    title: Shows the answer
    inputs: ["6", "*", "7"]
    contains: "Answer: 42"
    normalise: [collapse-spaces]
    expected: 'For 6 * 7 the program should show "Answer: 42".'
  - id: saves-last-result
    type: file
    title: Saves only the latest result to lastResult.txt
    inputs: ["6", "*", "7"]
    file: lastResult.txt
    exact: "42"
    normalise: [trim]
    expected: After working out 6 * 7, lastResult.txt should hold just 42, replacing the 15 that was there.
  - id: save-feedback
    type: io
    title: Tells the user the result was saved
    inputs: ["6", "*", "7"]
    contains: saved
    normalise: [ignore-case]
    expected: After saving, the program should tell the user, with a message that says "saved".
  - id: recalls
    type: function
    title: recall_result() reads the stored result as a number
    function: recall_result
    cases:
      - returns: 15
        explain: lastResult.txt holds 15, so recall_result() should return the number 15.
    expected: recall_result() should read lastResult.txt and return the number in it.
  - id: shows-last-first
    type: io
    title: Shows the last result when it starts
    inputs: ["6", "*", "7"]
    contains: "Last result: 15"
    normalise: [collapse-spaces]
    expected: 'Before asking for anything, the program should show the stored result: "Last result: 15".'
---
A youth club wants a simple calculator for its younger members. Write it from scratch. It should:

1. when it starts, **recall** the last result from `lastResult.txt` and show it, like `Last result: 15`,
2. ask for a **single digit** (0 to 9), then an **operator** (`+`, `-` or `*`), then another single digit, rejecting anything else with a helpful message,
3. work out and show the **answer**, like `Answer: 42`,
4. **save** the answer to `lastResult.txt`, replacing the old one, and tell the user it's been saved.

Use these functions so the checks can test each part:

| Function | What it does |
| --- | --- |
| `get_digit(prompt)` | asks with `prompt` until a single digit is typed, and returns it as a number |
| `get_operator()` | asks until +, - or * is typed, and returns it |
| `calculate(first, operator, second)` | returns the answer |
| `save_result(result)` | saves the result to `lastResult.txt` and tells the user |
| `recall_result()` | returns the number stored in `lastResult.txt` |

A calculator like this, built from nothing and worth a lot of marks, has come up in a past paper. That one used a window, with a button for each digit and a Clear button. A text version like this one is marked the same way, as long as it's clear to use. If you want a challenge after this, build the window version in IDLE.
