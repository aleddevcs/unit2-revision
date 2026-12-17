---
id: dst-spot-mistakes
title: "Spot the mistakes"
section: A
type: choice
skill: data-structures
stage: guided
marks: 4
hints:
  - "Look at each example and ask: would it pass the validation in its own row?"
items:
  - id: wrong-type
    ask: Which row has the wrong data type?
    options: [Row 1, Row 2, Row 3, Row 4, Row 5, Row 6]
    answer: Row 2
    explain: Would you do sums with it? Does it start with 0?
  - id: wrong-check
    ask: Which row's validation doesn't suit its field?
    options: [Row 1, Row 2, Row 3, Row 4, Row 5, Row 6]
    answer: Row 4
    explain: A range check is for numbers. How do you limit text?
  - id: bad-example
    ask: Which row's example would fail its own validation?
    options: [Row 1, Row 2, Row 3, Row 4, Row 5, Row 6]
    answer: Row 6
  - id: key
    ask: Which field should be the key field?
    options: [CustomerID, Surname, Phone, Postcode]
    answer: CustomerID
    explain: The key must be different for every customer.
---
A learner wrote this data structure table for a Customers table. It has some mistakes.

| Row | Field name | Data type | Length | Validation | Example |
| --- | --- | --- | --- | --- | --- |
| 1 | CustomerID | Integer | 6 | Presence | 100245 |
| 2 | Phone | Integer | 11 | Length: exactly 11 digits | 01597 822123 |
| 3 | Balance | Real | 7 | Range: 0 to 5000 | 49.99 |
| 4 | Surname | String | 25 | Range: 1 to 25 | Jones |
| 5 | Postcode | String | 8 | Format: LL00 0LL | CF10 3AT |
| 6 | Age | Integer | 2 | Range: 11 to 18 | 21 |

Find the mistakes.
