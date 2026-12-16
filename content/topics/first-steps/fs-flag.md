---
id: fs-flag
title: "A loop with a flag: valid = False"
section: B
type: code
skill: basics
stage: learn
marks: 1
starter: first-steps/fs_flag.py
hints:
  - The loop keeps going while `correct == False`. To stop it, set `correct = True`.
tests:
  - id: stops-when-right
    type: io
    title: Asks again until the password is right, then stops
    inputs:
      - abc
      - letmein
    regex: Wrong password[\s\S]*Welcome!
    expected: For abc then letmein, it should say "Wrong password, try again.", then "Welcome!", then stop.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
Another way to control a loop is with a **flag**: a variable that's either `True` or `False`.

```python
correct = False
while correct == False:
    ...
```

The flag starts as `False`, so the loop runs. Inside the loop, when the right answer is typed, you set the flag to `True`. Next time the loop checks, the condition is false, so it stops.

**This is the shape you'll use for every validation check**, with a flag called `valid`.

**Your turn:** at the moment, the loop never ends, even when the password is right. Replace the `...` with the line that stops it.
