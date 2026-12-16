---
id: menu-write
title: Write a menu
section: B
type: code
skill: new-programs
stage: guided
marks: 3
starter: menus/menu_write.py
hints:
  - Start with `option = ""`, then `while option != "4":`.
  - 'Inside the loop: the prints, the input, then `if option == "1":` ... `elif` ... `else:`.'
tests:
  - id: all-options
    type: io
    title: Options 1, 2 and 3 call their functions
    inputs:
      - "1"
      - "2"
      - "3"
      - "4"
    regex: Adding a book[\s\S]*Finding a book[\s\S]*Counting books[\s\S]*System closed\.
    expected: For 1, 2, 3 then 4, it should add, find, count, then close.
  - id: shows-menu
    type: io
    title: Shows the menu each time
    inputs:
      - "1"
      - "4"
    regex: (Library System[\s\S]*4\. Exit[\s\S]*){2}
    expected: The menu should be shown before each choice.
  - id: invalid
    type: io
    title: Rejects other choices
    inputs:
      - "9"
      - "4"
    regex: Invalid option\.
    expected: Choosing 9 should say "Invalid option." and show the menu again.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
A library wants a menu for its book system. The three functions are written (they just print a message for now).

**Your turn:** write `main()` so it shows the menu in the comments, calls the right function for options 1 to 3, and keeps going until **4** is chosen.
