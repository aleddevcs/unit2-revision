---
id: dst-members
title: "A table for climbing centre members"
section: A
type: written
skill: data-structures
stage: guided
marks: 6
format: table
columns: [Field name, Data type, Length, Validation, Example]
rows: 6
hints:
  - "Start with a key field that's different for every member, like MemberID."
  - "Phone numbers are stored as text (string), not integer: they can start with 0, and you never do sums with them."
  - "Make each validation check fit its field: a range check for a number, a length check or format check for text, a presence check for anything that must be filled in."
---
Peak Climbing Centre wants to store details of its members: their name, date of birth, phone number, membership type (junior, adult or family) and whether they have passed the safety induction.

Design a **data structure table** for the Members table. One row per field:

- **Field name:** one word, saying what it holds (like `MemberID`).
- **Data type:** integer, real, string, Boolean, date or character.
- **Length:** how many characters (or a sensible size).
- **Validation:** a check that suits the field, such as presence, length, range, type, format or lookup.
- **Example:** a value that would pass the validation.

Then tick off the self-check below, and get AI feedback if you want a second opinion.
