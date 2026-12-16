---
id: noise-reading
title: "Noise levels 2: validate a reading"
section: B
type: code
skill: algorithms
stage: partial
marks: 3
starter: noise/noise_reading.py
hints:
  - Start with `valid = False` and `while valid == False:`, then ask with `input()` inside the loop.
  - "Check for the stop value first: `if text == \"-1\":` then `valid = True`. -1 isn't a digit, so `isdigit()` would reject it."
  - "Then `elif not text.isdigit():` for anything that isn't a whole number, and `elif int(text) > 140:` for readings that are too high. `isdigit()` is False for \"-5\", so negative numbers are already rejected."
  - Return `int(text)` after the loop, so the rest of the program gets a number, not text.
tests:
  - id: accepts
    type: function
    title: Accepts readings from 0 to 140
    function: get_reading
    cases:
      - inputs: ["70"]
        returns: 70
      - inputs: ["0"]
        returns: 0
      - inputs: ["140"]
        returns: 140
        explain: 140 is the highest reading allowed.
    expected: A whole number from 0 to 140 should be accepted and returned as a number.
  - id: accepts-stop
    type: function
    title: Accepts -1, the stop value
    function: get_reading
    cases:
      - inputs: ["-1"]
        returns: -1
        explain: -1 is the stop value, so it must be accepted, or the program could never stop.
    expected: -1 should be accepted and returned as the number -1.
  - id: rejects
    type: function
    title: Rejects anything else, then asks again
    function: get_reading
    cases:
      - inputs: [loud, "30"]
        returns: 30
        explain: loud isn't a number, so it should be rejected.
      - inputs: ["141", "30"]
        returns: 30
        explain: 141 is above 140.
      - inputs: ["-5", "30"]
        returns: 30
        explain: -5 isn't allowed. The only negative number allowed is -1.
      - inputs: ["", "30"]
        returns: 30
        explain: A blank reading should be rejected.
    expected: After a reading that isn't allowed, get_reading() should ask again.
  - id: loop
    type: static
    title: Uses a validation loop
    rule: validation-loop
    in: get_reading
    if-elif: true
    expected: Write get_reading() with valid = False, while valid == False, and an if/elif chain.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the line with the ... gap.
---
The noise program reads a sound level in **decibels** each time. Line 07 of the algorithm says what counts as a valid reading:

```text
07 input reading  (whole number 0 to 140, or -1; ask again until valid)
```

So the reading must be a **whole number from 0 to 140**. There's one exception: **-1** is the **stop value**, which ends the program, so it must be accepted too.

Write `get_reading()`. It should keep asking until a valid reading is typed, say what was wrong each time, and **return** the reading as a number.

This is a validation loop like the ones in the Validating input topic, with one twist: the stop value isn't in the range, but it still has to get through.
