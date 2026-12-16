---
id: fix-logic-errors
title: "Test scores: fix the logic errors"
section: B
type: code
skill: fixing-code
stage: partial
marks: 3
starter: fixing/scores.py
hints:
  - Run it with the scores 10, 20, 30 and 45. Work out the right answers on paper first, then compare.
  - "`total = score` replaces the total each time round. You want to add to it."
  - The average divides by 3, but how many scores are there? `len(scores)` works for any number.
  - "`top` should change when a score is **bigger** than the top so far."
tests:
  - id: total-right
    type: function
    title: total_of() adds up all the scores
    function: total_of
    cases:
      - args: [[10, 20, 30, 45]]
        returns: 105
      - args: [[7]]
        returns: 7
    expected: total_of() should add every score to the total, not replace it.
  - id: average-right
    type: function
    title: average_of() divides by the number of scores
    function: average_of
    cases:
      - args: [[10, 20, 30, 45]]
        returns: 26.25
      - args: [[3, 4]]
        returns: 3.5
        explain: There are 2 scores here, so the total should be divided by 2.
    expected: The average is the total divided by how many scores there are.
    hint: If total_of() is still wrong, fix that first, because average_of() uses it.
  - id: top-right
    type: function
    title: top_of() finds the biggest score
    function: top_of
    cases:
      - args: [[10, 45, 20]]
        returns: 45
      - args: [[5, 3]]
        returns: 5
    expected: top_of() should return the biggest score in the list.
  - id: shows-results
    type: io
    title: Shows all three results
    inputs: ["10", "20", "30", "45"]
    regex: "Total: 105\\s+Average: 26\\.25\\s+Top score: 45"
    expected: 'For 10, 20, 30 and 45 it should show "Total: 105", "Average: 26.25" and "Top score: 45".'
---
This program asks for four test scores, then shows the total, the average and the top score.

It runs without an error, but the answers are wrong. That's a **logic error**: the code is written correctly, but it doesn't do what it should. Each of the three functions has one.

Work out the right answers for some scores on paper, run the program with the same scores, and compare. Then fix each function.
