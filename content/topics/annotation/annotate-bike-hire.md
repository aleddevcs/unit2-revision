---
id: annotate-bike-hire
title: "Bike hire: annotate the program"
section: B
type: code
skill: annotation
stage: guided
marks: 4
starter: bikes/hire.py
hints:
  - "A good comment says **why** a part is there, not just what the line says. `# loop` earns nothing; `# keep asking until the hours are a whole number from 1 to 8` does."
  - "Put a comment just above each function saying what it's for, what it's given and what it gives back."
  - "Explain the less obvious parts too: why `isdigit()` is checked before `int()`, and why the file is opened with `\"a\"`."
  - When you've finished, use Get AI feedback to see how well your comments explain the code.
tests:
  - id: every-function
    type: static
    title: Every function has a comment
    rule: comments
    min: 4
    every-function: true
    expected: Add at least 4 comments of your own, including one on each function (just above it or inside it).
  - id: code-unchanged
    type: starter-intact
    title: The code itself hasn't changed
    expected: Only add comments. Don't change or remove any of the code.
---
A bike hire shop uses this program to work out what a hire costs and save it to `hires.txt`.

Add **comments** (lines starting with `#`) to explain the program to someone who's never seen it. Explain:

1. what `get_hours()` does, including how the validation works,
2. how `hire_cost()` works out the price,
3. what `save_hire()` does with the file, and why it uses `"a"`,
4. what the main program at the bottom does.

The checks can only tell that your comments are there. Whether they explain the code well is for your teacher or AI feedback, which you'll be offered after you press **Check**. In the exam, annotation marks go to comments that explain the **purpose** of each part.
