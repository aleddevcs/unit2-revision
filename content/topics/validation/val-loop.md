---
id: val-loop
title: "Asking again: the validation loop"
section: B
type: code
skill: validation
stage: learn
marks: 1
starter: validation/val_loop.py
hints:
  - The loop runs while `valid == False`. When the answer is right, set `valid = True` so the loop stops.
tests:
  - id: accepts-good
    type: io
    title: Accepts Y straight away
    inputs:
      - Y
    contains: You chose Y
    expected: Typing Y should be accepted first time, then it says "You chose Y".
  - id: asks-again
    type: io
    title: Rejects anything else, then asks again
    inputs:
      - maybe
      - N
    regex: "Continue\\? \\(Y/N\\): (?!Continue\\? \\(Y/N\\): )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Continue\\? \\(Y/N\\): [\\s\\S]*You chose N"
    expected: For maybe then N, it should say "Please type Y or N.", ask again, then accept N.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
**Validation** checks that what the user types is sensible **before** the program uses it. If it isn't, the program says what's wrong and **asks again**.

Every check in this topic uses the same loop, with a flag called `valid`:

```python
valid = False
while valid == False:
    answer = input("Question: ")
    if (something is wrong):
        print("What's wrong, and what to type.")
    else:
        valid = True
```

- `valid = False` before the loop means the question is asked at least once.
- Each `if` / `elif` catches one kind of mistake and shows a message.
- Only the final `else`, when nothing was wrong, sets `valid = True`, which ends the loop.

**Your turn:** this loop never ends, even for a good answer. Replace the `...` so it stops when Y or N is typed. Try it with **Run**: type something wrong first.
