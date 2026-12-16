---
id: fs-return
title: "Functions that give back an answer: return"
section: B
type: code
skill: basics
stage: learn
marks: 1
starter: first-steps/fs_return.py
hints:
  - "`return age` sends the value back to where the function was called."
tests:
  - id: returns-age
    type: function
    title: get_age() gives back the age as a number
    function: get_age
    cases:
      - inputs:
          - "16"
        returns: 16
    expected: get_age() should return the number typed in, so for 16 it returns 16.
  - id: uses-it
    type: io
    title: The program uses the age that's returned
    inputs:
      - "16"
    contains: Next year you will be 17
    expected: For 16 it should say "Next year you will be 17".
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
A function can **give back** a value with `return`. The value goes back to the line that called the function, so you can store it:

```python
def get_town():
    town = input("Town: ")
    return town

home = get_town()
```

Variables made inside a function stay inside it. `return` is how you get a value out.

**Your turn:** replace the `...` so `get_age()` returns the age.
