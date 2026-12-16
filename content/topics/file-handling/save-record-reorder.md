---
id: save-record-reorder
title: "Quiz results: put the save in order"
section: B
type: reorder
skill: file-handling
stage: reorder
marks: 2
files:
  - quiz/results.txt
lines: |
  def save_result(name, score):
      with open("results.txt", "a") as results_file:
          results_file.write(name + "," + str(score) + "\n")

  player = input("Player: ")
  points = int(input("Score: "))
  save_result(player, points)
  print("Result saved.")
distractors:
  - 'with open("results.txt", "w") as results_file:'
  - results_file.write(name + score)
hints:
  - The function comes first, then the main program that asks for the details and calls it.
  - '"w" empties the file before writing. "a" adds to the end, keeping what was there.'
  - "A number has to be turned into text with str() before it can be joined to other text with +."
tests:
  - id: saves-result
    type: file
    title: Saves the new result on its own line
    inputs: [Ana, "12"]
    file: results.txt
    regex: "^Ana,12$"
    expected: results.txt should have a new line reading Ana,12.
  - id: keeps-old-results
    type: file
    title: Keeps the results already in the file
    inputs: [Ana, "12"]
    file: results.txt
    regex: "^Ben,9$"
    expected: Ben's result was already in the file, so it should still be there.
---
A quiz program saves each player's score to `results.txt`, one result per line, like `Ben,9`.

Put the lines in order and set the indentation. Two of the lines don't belong: leave them out.
