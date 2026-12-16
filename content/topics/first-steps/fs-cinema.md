---
id: fs-cinema
title: "Put it together: cinema tickets"
section: B
type: code
skill: basics
stage: independent
marks: 5
hints:
  - "Start with `buy_ticket()`: ask for the name, then the age with `int(input(...))`, then an if / elif / else for the price."
  - 'Join the message with `+`, and turn the price into text with `str(price)`: `name + ", your ticket costs £" + str(price)`.'
  - Below the function, use a `while` loop that keeps going while the answer isn't "no". Count each ticket with `sold = sold + 1`.
tests:
  - id: child
    type: io
    title: Under 12 pays £5
    inputs:
      - Ali
      - "8"
      - no
    regex: Ali, your ticket costs £ ?5\b
    normalise:
      - collapse-spaces
    expected: Ali is 8, so it should say "Ali, your ticket costs £5".
  - id: teen
    type: io
    title: 12 to 17 pays £7
    inputs:
      - Jo
      - "12"
      - yes
      - Kai
      - "17"
      - no
    regex: Jo, your ticket costs £ ?7\b[\s\S]*Kai, your ticket costs £ ?7\b
    normalise:
      - collapse-spaces
    expected: 12 and 17 are both in the £7 band, so both tickets should cost £7.
  - id: adult
    type: io
    title: 18 and over pays £9
    inputs:
      - Sam
      - "18"
      - no
    regex: Sam, your ticket costs £ ?9\b
    normalise:
      - collapse-spaces
    expected: Sam is 18, so it should say "Sam, your ticket costs £9".
  - id: keeps-selling
    type: io
    title: Keeps selling until "no", then shows the total
    inputs:
      - Sam
      - "30"
      - yes
      - Ali
      - "8"
      - no
    regex: "Tickets sold: ?2\\b"
    normalise:
      - collapse-spaces
    expected: 'After two tickets and "no", it should say "Tickets sold: 2".'
  - id: has-function
    type: static
    title: Uses a buy_ticket() function
    rule: defines
    names:
      - buy_ticket
    expected: Put the steps for one ticket in a function called buy_ticket().
---
Time to use everything from this topic in one program, written from scratch.

A cinema charges by age:

| Age | Price |
| --- | --- |
| under 12 | £5 |
| 12 to 17 | £7 |
| 18 and over | £9 |

Write a program that:

1. has a function `buy_ticket()`, which asks for the customer's **name** and **age**, then shows the price like this: `Sam, your ticket costs £9`
2. calls `buy_ticket()`, then asks **"Another ticket? (yes/no): "**, and keeps selling tickets until the answer is **no**
3. at the end, shows how many were sold, like this: `Tickets sold: 2`

Plan it before you type: which steps go in the function, and which go in the loop at the bottom? Test it with ages either side of each boundary (11, 12, 17, 18).
