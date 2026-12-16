---
id: save-and-load-scores
title: "Arcade scores: save, then find the best"
section: B
type: code
skill: file-handling
stage: independent
marks: 5
files:
  - arcade/scores.txt
hints:
  - "Write two functions first: `save_score(name, score)` and `best_score()`. Then the main program asks for the details, calls them, and shows the result."
  - "To save, open the file with `\"a\"` and write `name + \",\" + str(score) + \"\\n\"`."
  - "To find the best, start with `best = 0`, then for each line split it and compare `int(fields[1])` with `best`."
  - Compare numbers, not text. As text, "9" comes after "87", because 9 is bigger than 8.
tests:
  - id: saves-score
    type: file
    title: Saves the new score on its own line
    inputs: [Ana, "40"]
    file: scores.txt
    regex: "^Ana,40$"
    expected: scores.txt should have a new line reading Ana,40.
  - id: keeps-scores
    type: file
    title: Keeps the scores already in the file
    inputs: [Ana, "40"]
    file: scores.txt
    regex: "^Ben,62\\nCai,9\\nDee,87\\nEli,45\\n"
    expected: The four scores already in the file should still be there, in order.
  - id: with-open
    type: static
    title: Opens the file with "with open"
    rule: with-open
    expected: Every open() should be in a with statement, so the file is always closed.
  - id: best-is-number
    type: function
    title: best_score() finds the highest score
    function: best_score
    cases:
      - returns: 87
        explain: The scores are 62, 9, 87 and 45, so the best is 87, as a number.
    expected: best_score() should read every line and return the highest score as a number.
  - id: shows-best
    type: io
    title: Shows the best score after saving
    inputs: [Ana, "99"]
    contains: "Best score: 99"
    normalise: [collapse-spaces]
    expected: 'After saving 99, the best score is 99, so it should say "Best score: 99".'
---
An arcade game keeps its scores in `scores.txt`, one per line: the player's name and score, like `Dee,87`.

Write a program that:

1. asks for a player's name and their score,
2. saves them to the end of `scores.txt` with a function `save_score(name, score)`,
3. finds the highest score in the file with a function `best_score()`, which returns it as a number,
4. shows it, like `Best score: 87`.

Use `with open(...)` each time you open the file. This "store, then retrieve" pattern is part of most new-program questions.
