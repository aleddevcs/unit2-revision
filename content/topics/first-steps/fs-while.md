---
id: fs-while
title: "Repeating: while loops"
section: B
type: code
skill: basics
stage: learn
marks: 1
starter: first-steps/fs_while.py
hints:
  - 'Keep going while the answer is **not** "yes": `answer != "yes"`.'
tests:
  - id: repeats
    type: io
    title: Keeps asking until the answer is "yes"
    inputs:
      - no
      - no
      - yes
    regex: (Are we there yet\? [\s\S]*){3}Hooray!
    expected: For no, no, yes it should ask three times, then say "Hooray!".
  - id: stops
    type: io
    title: Stops straight away if the answer is "yes"
    inputs:
      - yes
    contains: Hooray!
    expected: If the first answer is yes, it should say "Hooray!" without asking again.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
A `while` loop repeats the indented lines **while its condition is true**. When the condition is false, the program carries on after the loop.

```python
count = 1
while count <= 3:
    print(count)
    count = count + 1
print("Done")
```

That prints 1, 2, 3, then Done. Each time round, the loop checks the condition again.

**Your turn:** replace the `...` with a condition, so the program keeps asking until the answer is **yes**.

Notice that the question is asked **before** the loop and again **inside** it. That way the loop always has an answer to check.
