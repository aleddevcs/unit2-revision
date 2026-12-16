---
id: item-name-reorder
title: "Item names: put the length check in order"
section: B
type: reorder
skill: validation
stage: reorder
marks: 3
lines: |
  def get_name():
      valid = False
      while valid == False:
          name = input("Item name: ")
          if len(name) == 0:
              print("The name can't be blank.")
          elif len(name) > 20:
              print("The name can't be more than 20 characters.")
          else:
              valid = True
      return name

  print("Saved:", get_name())
distractors:
  - "while True:"
  - return valid
hints:
  - "Start with the `def` line. Everything inside the function is indented one step."
  - "`valid = False` goes before the loop, and `return name` goes after it: once the loop ends, the name must be right."
  - "Each `print` belongs to the `if` or `elif` just above it, so it's indented one more step."
tests:
  - id: accepts-good-name
    type: function
    title: Accepts a name from 1 to 20 characters
    function: get_name
    cases:
      - inputs: [Flapjack]
        returns: Flapjack
      - inputs: [Chocolate brownie XL]
        returns: Chocolate brownie XL
        explain: That name is exactly 20 characters, which is allowed.
    expected: A name from 1 to 20 characters should be accepted first time and returned.
  - id: rejects-bad-length
    type: function
    title: Rejects blank and too-long names
    function: get_name
    cases:
      - inputs: ["", Tea]
        returns: Tea
        explain: A blank name should be rejected, and the user asked again.
      - inputs: [Extra large chocolate brownie, Tea]
        returns: Tea
        explain: That name is longer than 20 characters, so it should be rejected.
    expected: Blank names and names over 20 characters should be rejected, and the loop should ask again.
  - id: validation-shape
    type: static
    title: Uses the valid = False loop with an if/elif chain
    rule: validation-loop
    in: get_name
    if-elif: true
    expected: Use valid = False before the loop, while valid == False, and an if/elif chain.
---
The cafe's stock program needs a **length check** on item names: a name can't be blank, and can't be longer than 20 characters.

All the lines you need are on the right, but they're jumbled up, and two of them don't belong. Put them in order, set the indentation, and leave out the two that don't fit.

Press **Run** to try your program, then **Check**.
