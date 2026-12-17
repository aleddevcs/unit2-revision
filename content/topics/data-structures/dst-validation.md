---
id: dst-validation
title: "Choosing validation checks"
section: A
type: choice
skill: data-structures
stage: guided
marks: 6
hints:
  - "Range is for numbers (and dates) between two limits. Length is for how many characters."
  - "Lookup means the value must be one from a fixed list."
items:
  - id: age
    ask: A junior member's age must be from 8 to 17
    options: [Range check, Format check, Lookup check, Presence check, Length check, Type check]
    answer: Range check
  - id: postcode
    ask: A postcode must follow the pattern of letters and digits, like CF10 3AT
    options: [Range check, Format check, Lookup check, Presence check, Length check, Type check]
    answer: Format check
  - id: membership
    ask: Membership type must be junior, adult or family
    options: [Range check, Format check, Lookup check, Presence check, Length check, Type check]
    answer: Lookup check
  - id: surname
    ask: A surname must be filled in
    options: [Range check, Format check, Lookup check, Presence check, Length check, Type check]
    answer: Presence check
  - id: password
    ask: A password must be at least 8 characters
    options: [Range check, Format check, Lookup check, Presence check, Length check, Type check]
    answer: Length check
  - id: quantity
    ask: A quantity must be a whole number
    options: [Range check, Format check, Lookup check, Presence check, Length check, Type check]
    answer: Type check
---
**Validation** checks that data is sensible before it's stored. The ones the exam expects:

| Check | Makes sure | Example |
| --- | --- | --- |
| Presence | something has been entered | Surname isn't blank |
| Length | the number of characters is allowed | ID is exactly 5 characters |
| Range | a number or date is between limits | 1 to 100 |
| Format | it matches a pattern | LL00 0LL for a postcode |
| Lookup | it's one from a list | Small, Medium or Large |
| Type | it's the right kind of data | a whole number |

These are the same checks you write in Python in the Section B validation topic. In a data structure table, say exactly what the check is, like *Range: 1 to 100*, not just *Range*.

Pick the best check for each rule.
