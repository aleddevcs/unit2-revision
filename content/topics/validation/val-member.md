---
id: val-member
title: "Put it together: a new member"
section: B
type: code
skill: validation
stage: independent
marks: 8
hints:
  - "Plan first: for each field, which checks does it need, and in what order?"
  - Write one loop, run it, test it with good and bad values, then write the next.
  - For the membership type, use a list and `capitalize()`, and save the capitalised version.
tests:
  - id: all-good
    type: io
    title: Accepts a full set of good details
    inputs:
      - "1001"
      - Sam Jones
      - gold
      - "17"
      - SA1 2BC
    regex: Member accepted[\s\S]*1001[\s\S]*Sam Jones[\s\S]*Gold[\s\S]*17[\s\S]*SA1 2BC
    expected: For good details it should say "Member accepted." and show them, with the membership saved as Gold.
  - id: id-checks
    type: io
    title: "Member ID: presence, type and length"
    inputs:
      - ""
      - 10A1
      - "1234567"
      - "1001"
      - Sam Jones
      - gold
      - "17"
      - SA1 2BC
    regex: Member accepted[\s\S]*1001
    expected: A blank ID, 10A1 (not all digits) and 1234567 (7 digits) should all be rejected before 1001 is accepted.
  - id: name-checks
    type: io
    title: "Name: presence, length and letters only"
    inputs:
      - "1001"
      - ""
      - Alexandra Catherine Montgomery Jones
      - Sam 2
      - Sam Jones
      - gold
      - "17"
      - SA1 2BC
    regex: Member accepted[\s\S]*Sam Jones
    expected: A blank name, a name over 30 characters and Sam 2 (has a digit) should all be rejected.
  - id: type-lookup
    type: io
    title: "Membership type: lookup check"
    inputs:
      - "1001"
      - Sam Jones
      - Platinum
      - ""
      - SILVER
      - "17"
      - SA1 2BC
    regex: Member accepted[\s\S]*Silver
    expected: Platinum and a blank aren't membership types, so they should be rejected. SILVER should be saved as Silver.
  - id: age-checks
    type: io
    title: "Age: type and range"
    inputs:
      - "1001"
      - Sam Jones
      - gold
      - seventeen
      - "15"
      - "100"
      - "16"
      - SA1 2BC
    regex: Member accepted[\s\S]*16
    expected: seventeen (not a number), 15 and 100 (outside 16 to 99) should be rejected; 16 is the youngest allowed.
  - id: postcode-checks
    type: io
    title: "Postcode: presence, length and format"
    inputs:
      - "1001"
      - Sam Jones
      - gold
      - "17"
      - ""
      - CF10 1AAA
      - SA12BC
      - SA1 2BC
    regex: Member accepted[\s\S]*SA1 2BC
    expected: A blank postcode, CF10 1AAA (9 characters) and SA12BC (no space) should all be rejected.
  - id: five-loops
    type: static
    title: Uses one validation loop per field
    rule: validation-loop
    count: 5
    expected: Use valid = False, then while valid == False:, and set valid = True when the value is right.
  - id: has-function
    type: static
    title: Puts it in an add_member() function
    rule: defines
    names:
      - add_member
    expected: Put the validation loops in a function called add_member(), and call it at the bottom.
---
Time to bring it all together, written from scratch, the way you'll do it in the exam.

A leisure centre is adding new members. Write a function `add_member()` that asks for each detail below, in this order, and validates it with the checks given. When every detail is valid, it shows **Member accepted.** and the details.

| Field | Checks |
| --- | --- |
| Member ID | presence; numbers only; no more than 6 digits |
| Name | presence; no more than 30 characters; letters and spaces only |
| Membership type | lookup: Gold, Silver or Bronze (any capitals, saved with a capital first letter) |
| Age | numbers only; from 16 to 99 |
| Postcode | presence; no more than 8 characters; must include a space |

Call `add_member()` at the bottom of your program.

Use one validation loop per field, each with an `if` / `elif` chain and a clear message for each mistake. Test every check with a value that should fail, and the boundaries with values that should pass (16 and 99).
