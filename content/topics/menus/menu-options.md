---
id: menu-options
title: Menu choices are text
section: B
type: code
skill: new-programs
stage: learn
marks: 1
starter: menus/menu_options.py
hints:
  - '`input()` gives text, so compare with `"2"` in quotes: `elif option == "2":`.'
tests:
  - id: option-2
    type: io
    title: Option 2 finds a customer
    inputs:
      - "2"
      - "3"
    regex: Finding a customer
    expected: Choosing 2 should call retrieve_customer(), which shows "(Finding a customer)".
  - id: invalid
    type: io
    title: Anything else is an invalid option
    inputs:
      - "7"
      - "3"
    regex: Invalid option\.
    expected: Choosing 7 should say "Invalid option." and show the menu again.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
Option 2 is missing from the `if` / `elif` chain, so choosing it says "Invalid option."

Remember that `input()` always gives **text**. The user's choice is `"2"`, not the number `2`, so compare it with `"2"` **in quotes**. (`"2" == 2` is False in Python.)

The final `else` catches anything that isn't an option, like `7` or `hello`, so the program never crashes on a bad choice.

**Your turn:** replace the `...` with the `elif` line for option 2.
