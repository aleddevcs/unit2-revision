---
id: annotate-lost-property
title: "Lost property: annotate the window routines"
section: B
type: code
skill: annotation
stage: partial
marks: 4
starter: lostproperty/lost_window.py
files:
  - lostproperty/lostItems.txt
hints:
  - Run it first. Save an item, then type part of a description (like "umbrella") and press Search.
  - "Explain the purpose of each block: the presence check, what's written to the file, how the search matches part of a description, and what happens when nothing is found."
  - "Things worth explaining: why `.strip()` and `.lower()` are used, what `in` does with two strings, and what `\"\\n\".join(found)` makes."
tests:
  - id: routines-commented
    type: static
    title: Both routines are explained
    rule: comments
    min: 4
    every-function: true
    expected: Add at least 4 comments of your own, including comments in or just above save_item() and search_items().
  - id: code-unchanged
    type: starter-intact
    title: The code itself hasn't changed
    expected: Only add comments. Don't change or remove any of the code.
---
A college office records lost property in `lostItems.txt`: a description of each item and the room it was found in.

Add comments to explain the two routines that the buttons run:

- `save_item()`, which runs when **Save** is pressed,
- `search_items()`, which runs when **Search** is pressed.

Recent exams have asked for exactly this: annotate the routines of a window program you've been given. Aim for one comment for each step of each routine, saying what it's for.
