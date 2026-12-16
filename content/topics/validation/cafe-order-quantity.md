---
id: cafe-order-quantity
title: "Cafe orders: check the quantity"
section: B
type: code
skill: validation
stage: guided
marks: 5
starter: cafe-order/order.py
hints:
  - Check one rule at a time with `if` and `elif`, and only set `valid = True` in the final `else`.
  - "Check it's a whole number first, with `quantity.isdigit()`. Otherwise `int(quantity)` stops with an error when someone types a word."
  - "The range check needs two rules: `int(quantity) < 1` and `int(quantity) > 20`. Is 20 allowed?"
tests:
  - id: accepts-valid
    type: function
    title: Accepts quantities from 1 to 20
    function: get_quantity
    cases:
      - inputs: ["5"]
        returns: 5
      - inputs: ["1"]
        returns: 1
        explain: 1 is the smallest quantity allowed, so it should be accepted.
      - inputs: ["20"]
        returns: 20
        explain: 20 is the largest quantity allowed, so it should be accepted.
    expected: Any whole number from 1 to 20 should be accepted first time.
  - id: rejects-out-of-range
    type: function
    title: Rejects quantities below 1 or above 20
    function: get_quantity
    cases:
      - inputs: ["0", "3"]
        returns: 3
        explain: 0 is too small, so it should be rejected and the user asked again.
      - inputs: ["21", "4"]
        returns: 4
        explain: 21 is too big, so it should be rejected and the user asked again.
    expected: Out-of-range quantities should be rejected, and the loop should ask again.
  - id: rejects-non-numbers
    type: function
    title: Rejects anything that isn't a whole number
    function: get_quantity
    cases:
      - inputs: ["two", "2"]
        returns: 2
        explain: '"two" isn''t a number, so it should be rejected without an error.'
      - inputs: ["", "7"]
        returns: 7
        explain: Pressing Enter without typing anything should be rejected too.
      - inputs: ["2.5", "6"]
        returns: 6
        explain: 2.5 isn't a whole number.
    expected: Words, blanks and decimals should be rejected, and the loop should ask again.
    hint: Check quantity.isdigit() before you use int(quantity).
  - id: if-elif-chain
    type: static
    title: Uses one validation loop with an if/elif chain
    rule: validation-loop
    in: get_quantity
    if-elif: true
    expected: Check each rule in turn with if and elif, and set valid = True in the final else.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the line with the ... gap.
---
The college cafe takes orders at the counter. Each order needs a quantity, and the cafe only allows **1 to 20** of one item.

`get_quantity()` already has a validation loop, but it doesn't check anything yet. Replace the `...` line with an `if`/`elif` chain that:

1. rejects anything that isn't a whole number,
2. rejects quantities below 1 or above 20,
3. shows a helpful message for each kind of mistake,
4. sets `valid = True` when the quantity is right.

Press **Run** to try it with good and bad values, then **Check**.
