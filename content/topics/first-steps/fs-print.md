---
id: fs-print
title: "Your first program: print()"
section: B
type: code
skill: basics
stage: learn
marks: 1
starter: first-steps/fs_print.py
hints:
  - 'Each `print()` shows one line. Put the text inside quotes: `print("Hello, world!")`.'
tests:
  - id: two-lines
    type: io
    title: Prints the two lines, in order
    regex: Hello, world!\s*\nI am learning Python\.
    expected: It should print "Hello, world!" on the first line and "I am learning Python." on the second.
---
A program is a list of instructions that run **one at a time, from the top down**.

`print()` shows something on the screen. The text goes inside **quotes**, so Python knows it's text and not an instruction:

```python
print("Hello")
```

Press **Run** to see what it does.

**Your turn:** change the program so it prints these two lines:

```text
Hello, world!
I am learning Python.
```

You'll need two `print()` lines. Then press **Check**.
