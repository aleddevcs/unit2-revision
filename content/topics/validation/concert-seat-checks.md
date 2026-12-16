---
id: concert-seat-checks
title: "Concert seats: four kinds of check"
section: B
type: code
skill: validation
stage: independent
marks: 6
hints:
  - "Plan the checks in order: is it blank? Is it the right length? Is it the right format? Is the number in range? Each one is an `if` or `elif` with its own message."
  - "`seat[0]` is the row letter, and `seat[1:]` is everything after it. `\"ABCDEFGHIJ\"` lists the rows."
  - "`seat[1:].isdigit()` is True only when the rest is all digits. Check that before you use `int(seat[1:])`, or int() will crash."
  - The checks run in order, so a later check can rely on the earlier ones having passed.
tests:
  - id: accepts-valid
    type: function
    title: Accepts valid seats
    function: get_seat
    cases:
      - inputs: [C7]
        returns: C7
      - inputs: [J30]
        returns: J30
        explain: J is the last row and 30 is the last seat, so J30 is allowed.
      - inputs: [A1]
        returns: A1
    expected: A row letter from A to J, then a seat number from 1 to 30, should be accepted first time and returned.
  - id: presence-and-length
    type: function
    title: Rejects blank seats and the wrong length
    function: get_seat
    cases:
      - inputs: ["", C7]
        returns: C7
        explain: A blank seat should be rejected (a presence check).
      - inputs: [C, C7]
        returns: C7
        explain: C is only 1 character.
      - inputs: [C123, C7]
        returns: C7
        explain: C123 is 4 characters, which is too long.
    expected: Blank seats, and seats that aren't 2 or 3 characters, should be rejected.
  - id: format-check
    type: function
    title: Rejects seats in the wrong format
    function: get_seat
    cases:
      - inputs: [K5, C7]
        returns: C7
        explain: "There's no row K: rows go from A to J."
      - inputs: [7C, C7]
        returns: C7
        explain: The letter should come first.
      - inputs: [CX, C7]
        returns: C7
        explain: After the row letter there should be digits.
    expected: A seat must be a row letter from A to J followed by digits.
  - id: range-check
    type: function
    title: Rejects seat numbers outside 1 to 30
    function: get_seat
    cases:
      - inputs: [C0, C7]
        returns: C7
        explain: There's no seat 0.
      - inputs: [C31, C7]
        returns: C7
        explain: Seats only go up to 30.
    expected: The seat number must be from 1 to 30.
  - id: validation-shape
    type: static
    title: One validation loop with an if/elif chain
    rule: validation-loop
    in: get_seat
    if-elif: true
    expected: Use valid = False before the loop, while valid == False, and an if/elif chain with a check for each rule.
---
A concert hall has rows **A to J**, and each row has seats **1 to 30**. A seat is written as the row letter then the number, like `C7` or `J30`.

Write a function `get_seat()` that asks for a seat and keeps asking until it's valid, then returns it. Use **four kinds of check**, each with its own helpful message:

1. **Presence check**: the seat isn't blank.
2. **Length check**: it's 2 or 3 characters long.
3. **Format check**: the first character is a row letter from A to J, and the rest are digits.
4. **Range check**: the seat number is from 1 to 30.

Then call `get_seat()` and show the seat it returns. Exams sometimes ask you to name and use several kinds of validation in one program, so be ready to say which check is which.
