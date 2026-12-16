---
id: fs-numbers
title: "Whole numbers: int()"
section: B
type: code
skill: basics
stage: learn
marks: 1
starter: first-steps/fs_numbers.py
hints:
  - "`int(age)` turns the text into a number. Then add 1: `int(age) + 1`."
tests:
  - id: adds-one
    type: io
    title: Works out next year's age
    inputs:
      - "16"
    contains: Next year you will be 17
    expected: For 16 it should say "Next year you will be 17".
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
`input()` always gives you **text**, even if the user types digits. Text and numbers behave differently:

```python
print("16" + "1")        # 161  (two pieces of text joined)
print(16 + 1)            # 17   (two numbers added)
```

`int()` turns text into a **whole number** (an integer), so you can do maths with it:

```python
age = int("16")
```

**Your turn:** replace the `...` so `next_year` is the age plus 1.
