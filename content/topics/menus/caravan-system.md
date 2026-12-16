---
id: caravan-system
title: "Caravan park: on your own"
section: B
type: code
skill: new-programs
stage: independent
marks: 8
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2018, Section B Q2
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
hints:
  - "Plan first: write down each field, its checks and its width. Then the slice positions: 0 to 10, 10 to 40, 40 to 48, 48 to 52."
  - "Build it in the same order as Happy Hols: add_customer(), then recall_customer(), then main(). Run and test each part before moving on."
tests:
  - id: saves
    type: file
    title: Saves the customer as a fixed-width record
    inputs:
      - "1"
      - "3001"
      - Sam Jones
      - SA1 2BC
      - "7"
      - "3"
    file: customerDetails.txt
    regex: |-
      (?<![\s\S])3001      Sam Jones                     SA1 2BC 7   
      (?![\s\S])
    expected: "Adding 3001, Sam Jones, SA1 2BC, 7 should save one record: widths 10, 30, 8 and 4, then a new line."
  - id: id-checks
    type: file
    title: "Customer ID: presence, type and length"
    inputs:
      - "1"
      - ""
      - 30A1
      - "12345678901"
      - "3001"
      - Sam Jones
      - SA1 2BC
      - "7"
      - "3"
    file: customerDetails.txt
    regex: |-
      (?<![\s\S])3001      Sam Jones                     SA1 2BC 7   
      (?![\s\S])
    expected: A blank ID, 30A1 and an 11-digit ID should all be rejected before 3001 is accepted.
  - id: name-checks
    type: file
    title: "Name: presence, length and letters only"
    inputs:
      - "1"
      - "3001"
      - ""
      - Sam 2
      - Alexandra Catherine Montgomery Jones
      - Sam Jones
      - SA1 2BC
      - "7"
      - "3"
    file: customerDetails.txt
    regex: |-
      (?<![\s\S])3001      Sam Jones                     SA1 2BC 7   
      (?![\s\S])
    expected: A blank name, Sam 2 and a name over 30 characters should all be rejected.
  - id: postcode-checks
    type: file
    title: "Postcode: presence, length and a space"
    inputs:
      - "1"
      - "3001"
      - Sam Jones
      - ""
      - SA12BC
      - CF10 1AAA
      - SA1 2BC
      - "7"
      - "3"
    file: customerDetails.txt
    regex: |-
      (?<![\s\S])3001      Sam Jones                     SA1 2BC 7   
      (?![\s\S])
    expected: A blank postcode, SA12BC (no space) and CF10 1AAA (too long) should all be rejected.
  - id: nights-checks
    type: file
    title: "Nights: a whole number from 1 to 28"
    inputs:
      - "1"
      - "3001"
      - Sam Jones
      - SA1 2BC
      - seven
      - "0"
      - "29"
      - "7"
      - "3"
    file: customerDetails.txt
    regex: |-
      (?<![\s\S])3001      Sam Jones                     SA1 2BC 7   
      (?![\s\S])
    expected: seven, 0 and 29 should all be rejected before 7 is accepted.
  - id: recalls
    type: io
    title: Recalls a customer by ID
    inputs:
      - "1"
      - "3001"
      - Sam Jones
      - SA1 2BC
      - "7"
      - "2"
      - "3001"
      - "3"
    regex: "Name: ?Sam Jones\\s*\\n[\\s\\S]*Postcode: ?SA1 2BC\\s*\\n[\\s\\S]*Nights: ?7\\b"
    expected: "Recalling 3001 should show Name: Sam Jones, Postcode: SA1 2BC and Nights: 7."
    normalise:
      - ignore-case
  - id: no-match
    type: io
    title: Copes with no file, and with no match
    inputs:
      - "2"
      - "3001"
      - "1"
      - "3001"
      - Sam Jones
      - SA1 2BC
      - "7"
      - "2"
      - "9999"
      - "3"
    regex: No customer file exists yet\.[\s\S]*No matching customer found\.
    expected: Before anyone is added it should say there's no file; after, 9999 should say there's no match.
  - id: menu
    type: io
    title: The menu repeats, rejects bad choices, and 3 exits
    inputs:
      - "5"
      - "3"
    regex: Invalid option\.[\s\S]*System closed\.
    expected: Choosing 5 should say "Invalid option.", then 3 should close the system.
---
Now build a whole system **on your own**, the way you will in the exam. This was a real exam question too: validate the details using four different kinds of check, store them, and recall them.

A caravan park wants a **Caravan Customer System** with this menu:

```text
1. Add Customer
2. Recall Customer
3. Exit
```

**1. Add Customer** asks for these details, in this order, validates each one, then appends a fixed-width record to `customerDetails.txt`:

| Field | Checks | Width |
| --- | --- | --- |
| Customer ID | presence; numbers only; no more than 10 digits | 10 |
| Customer name | presence; no more than 30 characters; letters and spaces only | 30 |
| Postcode | presence; no more than 8 characters; must include a space | 8 |
| Number of nights | numbers only; from 1 to 28 | 4 |

**2. Recall Customer** asks for a customer ID and shows that customer's details like this:

```text
Customer ID: 3001
Name: Sam Jones
Postcode: SA1 2BC
Nights: 7
```

It shows **No matching customer found.** if there's no match, and **No customer file exists yet.** if there's no file.

**3. Exit** shows **System closed.** Any other choice shows **Invalid option.**

Write it here or in IDLE (then paste it in to check it).
