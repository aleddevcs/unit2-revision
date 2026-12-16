---
id: menu-call
title: "Starting the program: main()"
section: B
type: code
skill: new-programs
stage: learn
marks: 1
starter: menus/menu_call.py
hints:
  - "Call it by name, with brackets, not indented: `main()`."
tests:
  - id: starts
    type: io
    title: Shows the menu when the program runs
    inputs:
      - "1"
      - "3"
    regex: Happy Hols Customer System[\s\S]*Adding a customer
    expected: Running the program should show the menu straight away.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
The whole program is now made of functions: `add_customer()`, `retrieve_customer()` and `main()`. Press **Run**: nothing happens, because a function only runs when it's **called**.

The last line of the program calls `main()`, which shows the menu. It isn't indented, because it's not part of any function.

**Your turn:** replace the `...` at the bottom so the program starts.
