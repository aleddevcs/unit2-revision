---
id: calc-complete
title: "Calculator: complete the operations"
section: B
type: code
skill: calculators
stage: partial
marks: 4
starter: calc/calculator.py
hints:
  - Copy the shape of the + branch. In Python, × is * and ÷ is /.
  - "Dividing by 0 crashes Python, so check `second == 0` first: `if second == 0:` then `result = \"Error\"`, `else:` do the division."
tests:
  - id: subtracts
    type: function
    title: Subtracts
    function: calculate
    cases:
      - args: [10, "-", 4]
        returns: 6
      - args: [3, "-", 5]
        returns: -2
    expected: calculate(10, "-", 4) should return 6.
  - id: multiplies
    type: function
    title: Multiplies
    function: calculate
    cases:
      - args: [6, "*", 7]
        returns: 42
    expected: calculate(6, "*", 7) should return 42.
  - id: divides
    type: function
    title: Divides
    function: calculate
    cases:
      - args: [7, "/", 2]
        returns: 3.5
        explain: 7 divided by 2 is 3.5. Use / for division; // throws away the .5.
    expected: calculate(7, "/", 2) should return 3.5.
  - id: divide-by-zero
    type: function
    title: Dividing by 0 gives "Error" instead of crashing
    function: calculate
    cases:
      - args: [5, "/", 0]
        returns: Error
    expected: Dividing by 0 should return "Error", not crash the program.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the lines with ... gaps.
---
A calculator program asks for two numbers and an operator, and shows the answer. `calculate()` can add, but the other three operations are missing.

Complete `calculate()` so that:

- `-` subtracts, `*` multiplies and `/` divides,
- dividing by 0 gives the result `"Error"` instead of crashing.

Press **Run** to try it with your own numbers, then **Check**.
