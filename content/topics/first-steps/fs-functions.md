---
id: fs-functions
title: "Grouping steps: functions"
section: B
type: code
skill: basics
stage: learn
marks: 1
starter: first-steps/fs_functions.py
hints:
  - "Call a function by writing its name and brackets: `greet()`. Write it twice, on two lines."
tests:
  - id: called-twice
    type: io
    title: Runs greet() twice
    inputs:
      - Sam
      - Ali
    regex: Hello Sam[\s\S]*Hello Ali
    expected: For Sam then Ali, it should say "Hello Sam" then "Hello Ali".
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
A **function** is a named group of steps. `def` defines it, and the indented lines are its steps:

```python
def greet():
    name = input("Name: ")
    print("Hello", name)
```

Defining a function **doesn't run it**. Press **Run** now: nothing happens! To run it, you **call** it by name, with brackets: `greet()`.

Exam programs are built from functions, like `add_customer()` and `retrieve_customer()`, each doing one job.

**Your turn:** replace the `...` so `greet()` runs **twice**.
