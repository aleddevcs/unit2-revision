---
id: cafe-stock-window
title: "Records in a window: cafe stock"
section: B
type: code
skill: file-handling
stage: guided
marks: 1
starter: cafe-stock/stock_window.py
files:
  - cafe-stock/stockDetails.txt
hints:
  - This is the same counting job as the counting step earlier in this topic, but the answer goes in a message box instead of being printed.
  - "Inside the `for` loop, add one to `count`: `count = count + 1`"
tests:
  - id: gui-saves-record
    type: file
    title: Save adds the item to stockDetails.txt
    steps:
      - type: C103
        into: Item ID
      - type: Flapjack
        into: Item name
      - type: 20/01/2027
        into: Expiry date
      - click: Save
    file: stockDetails.txt
    regex: "^C103 +Flapjack +20/01/2027 *$"
    expected: There should be a new line for C103, Flapjack, 20/01/2027, with each field padded to 20 characters.
  - id: gui-rejects-blank-id
    type: message
    title: Save with no item ID shows an error
    steps:
      - type: Flapjack
        into: Item name
      - click: Save
    box: error
    contains: ID
    expected: Leaving the item ID blank should show an error message box that mentions the ID.
  - id: gui-shows-count
    type: message
    title: Count shows how many items are on file
    steps:
      - type: C103
        into: Item ID
      - type: Flapjack
        into: Item name
      - type: 20/01/2027
        into: Expiry date
      - click: Save
      - click: Count
    contains: "Items on file: 3"
    expected: 'The file started with 2 items and the check saved 1 more, so Count should say "Items on file: 3".'
    hint: count_items() needs to add 1 to count inside the for loop.
---
Exam starter files often come with a window built with **tkinter**: boxes to type in and buttons to press. Behind the window, it's the same job you've just learned: `save_item()` builds a fixed-width record with `ljust` and appends it to `stockDetails.txt`, and `count_items()` reads the file line by line.

In a window, `input()` is replaced by `.get()`, which reads what's typed in a box, like `txtItemID.get()`. Messages appear in **message boxes** instead of being printed.

Press **Run**. Type an item into the boxes and press **Save**, then press **Count**. Close the window with the **×** when you're done.

One step is missing in `count_items()`, marked with `...`: add one to `count` for each line in the file.
