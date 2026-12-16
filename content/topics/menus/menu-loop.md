---
id: menu-loop
title: A menu that keeps coming back
section: B
type: code
skill: new-programs
stage: learn
marks: 1
starter: menus/menu_loop.py
hints:
  - "Keep showing the menu while the option isn't \"3\": `while option != \"3\":`"
tests:
  - id: repeats
    type: io
    title: Shows the menu again after each choice
    inputs:
      - "1"
      - "2"
      - "3"
    regex: Adding a customer[\s\S]*Finding a customer[\s\S]*System closed\.
    expected: For 1, 2 then 3, it should add, then find, then close.
  - id: stops
    type: io
    title: Stops when 3 is chosen
    inputs:
      - "3"
    regex: System closed\.
    expected: Choosing 3 straight away should say "System closed." and end the program.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
Exam programs are run from a **menu**: a list of numbered options. The user picks one, the program does it, then the menu comes back, until they choose **Exit**.

This is the shape you've been taught, in a function called `main()`:

- `option = ""` before the loop, so the loop runs the first time.
- A `while` loop that keeps going **while the option isn't the Exit number**.
- Inside: print the menu, ask for the option, then an `if` / `elif` chain that **calls** the function for each option.

Each option's work is done in its own function. Here they only print a message, so you can see which one ran.

**Your turn:** replace the `...` with the `while` line. Then **Run** it and try each option.
