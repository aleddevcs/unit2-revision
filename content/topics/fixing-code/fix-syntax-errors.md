---
id: fix-syntax-errors
title: "Cinema tickets: fix the syntax errors"
section: B
type: code
skill: fixing-code
stage: guided
marks: 2
starter: fixing/ticket_price.py
hints:
  - Read the error message from the bottom up. The last line says what's wrong, and the line number says where.
  - "`if`, `elif` and `else` lines end with a colon (`:`), and the lines they control are indented underneath."
  - Check the spelling of every function name. Python only knows `print`, not anything close to it.
tests:
  - id: prices-right
    type: function
    title: Works out the right price for each age
    function: ticket_price
    cases:
      - args: [10]
        returns: 5
      - args: [70]
        returns: 4
      - args: [30]
        returns: 8
      - args: [16]
        returns: 8
        explain: 16 isn't under 16, so it's the adult price.
    expected: Under 16 pays £5, 65 and over pays £4, everyone else pays £8.
  - id: shows-price
    type: io
    title: Shows the ticket price
    inputs: ["30"]
    contains: "Ticket price: £8"
    expected: 'For age 30, the program should show "Ticket price: £8".'
---
A cinema charges **£5** for under-16s, **£4** for people aged 65 and over, and **£8** for everyone else.

The program on the right should ask for an age and show the ticket price, but it has **three syntax errors**: mistakes in the way it's written, so Python can't run it at all.

Press **Run** and read the error. Fix it, then run again to find the next one. In the exam, IDLE shows syntax errors the same way, so this is good practice at reading them.
