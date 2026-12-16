---
id: leisure-member-id
title: Checking member IDs
section: B
type: code
skill: validation
stage: exam
marks: 5
tests:
  - id: accepts-valid
    type: function
    title: Accepts a valid member ID
    function: get_member_id
    cases:
      - inputs: [M123]
        returns: M123
      - inputs: [M007]
        returns: M007
    expected: A capital M followed by 3 digits should be accepted first time and returned.
  - id: rejects-wrong-length
    type: function
    title: Rejects IDs that aren't 4 characters long
    function: get_member_id
    cases:
      - inputs: [M12, M123]
        returns: M123
        explain: M12 is too short, so it should be rejected and the user asked again.
      - inputs: [M1234, M123]
        returns: M123
        explain: M1234 is too long, so it should be rejected.
      - inputs: ["", M123]
        returns: M123
        explain: A blank ID should be rejected.
    expected: IDs that aren't exactly 4 characters should be rejected, and the user asked again.
  - id: rejects-bad-format
    type: function
    title: Rejects IDs in the wrong format
    function: get_member_id
    cases:
      - inputs: [X123, M123]
        returns: M123
        explain: X123 doesn't start with M, so it should be rejected.
      - inputs: [MABC, M123]
        returns: M123
        explain: MABC doesn't have 3 digits after the M, so it should be rejected.
      - inputs: [M1B3, M123]
        returns: M123
        explain: M1B3 has a letter among the digits, so it should be rejected.
    expected: An ID must start with a capital M and then have 3 digits.
  - id: validation-shape
    type: static
    title: Uses a validation loop with an if/elif chain
    rule: validation-loop
    in: get_member_id
    if-elif: true
    expected: Use valid = False before the loop, while valid == False, and an if/elif chain with one check for each mistake.
---
Every member of the leisure centre has an ID: a capital **M** followed by **3 digits**, like `M042`.

Write a program, saved as `member_id.py`, with a function `get_member_id()` that:

- asks the user to type a member ID,
- keeps asking until the ID is valid: exactly 4 characters, starting with M, then 3 digits,
- shows a suitable message for each kind of mistake,
- returns the valid ID.

Then call `get_member_id()` and show the ID it returns.
