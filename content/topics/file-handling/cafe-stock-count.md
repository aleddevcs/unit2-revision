---
id: cafe-stock-count
title: "Cafe stock: count the items on file"
section: B
type: code
skill: file-handling
stage: guided
marks: 2
starter: cafe-stock/stock.py
files:
  - cafe-stock/stockDetails.txt
hints:
  - The `for` loop already visits every line of the file once. What should happen to `count` each time round?
  - "Add one to a variable like this: `count = count + 1`"
  - The last line needs the number of items. `count_items()` works it out and returns it, so call it there.
tests:
  - id: saves-record
    type: file
    title: Saves the new item to stockDetails.txt
    inputs: [C103, Flapjack, 20/01/2027]
    file: stockDetails.txt
    regex: "^C103 +Flapjack +20/01/2027 *$"
    expected: There should be a new line for C103, Flapjack, 20/01/2027, with each field padded to 20 characters.
  - id: shows-count
    type: io
    title: Shows how many items are on file
    inputs: [C103, Flapjack, 20/01/2027]
    contains: "Items on file: 3"
    normalise: [collapse-spaces]
    expected: 'The file started with 2 items and you added 1, so it should say "Items on file: 3".'
    hint: count_items() needs to add 1 to count inside the loop, and the last print needs to call count_items().
---
The college cafe keeps its stock in a text file, `stockDetails.txt`. Each line is one item: its ID, its name and its expiry date, each padded to 20 characters.

The program on the right already asks for a new item and adds it to the file. Two steps are missing, and each is marked with `...`:

1. In `count_items()`, add one to `count` for each line in the file.
2. On the last line, show the number of items on file.

Press **Run** to try it, then **Check** to see how you're doing.
