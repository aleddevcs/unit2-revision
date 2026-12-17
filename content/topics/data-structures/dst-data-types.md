---
id: dst-data-types
title: "Choosing data types"
section: A
type: choice
skill: data-structures
stage: learn
marks: 6
hints:
  - "Would you ever do sums with it? If not, and it can start with 0, it's a string."
  - "Boolean is for things that can only be true or false (yes or no)."
items:
  - id: phone
    ask: A phone number, like 01597 822123
    options: [Integer, Real, String, Boolean, Date, Character]
    answer: String
    explain: An integer would lose the 0 at the start, and you never add phone numbers.
  - id: price
    ask: The price of a ticket, like 6.50
    options: [Integer, Real, String, Boolean, Date, Character]
    answer: Real
    explain: Money has a decimal part.
  - id: tickets
    ask: How many tickets were bought
    options: [Integer, Real, String, Boolean, Date, Character]
    answer: Integer
    explain: You can only buy whole tickets.
  - id: paid
    ask: Whether a booking has been paid for
    options: [Integer, Real, String, Boolean, Date, Character]
    answer: Boolean
    explain: It's only ever yes or no.
  - id: dob
    ask: A date of birth
    options: [Integer, Real, String, Boolean, Date, Character]
    answer: Date
  - id: grade
    ask: A grade from A to E
    options: [Integer, Real, String, Boolean, Date, Character]
    answer: Character
    explain: It's always exactly one letter.
---
Every field in a table has a **data type**, which says what kind of value it holds:

| Data type | Holds | Example |
| --- | --- | --- |
| Integer | whole numbers | 42 |
| Real | numbers with a decimal part | 6.50 |
| String | text, including numbers you don't do sums with | "Jones", "SA1 2AB" |
| Boolean | true or false | True |
| Date | a date | 21/05/2027 |
| Character | exactly one letter or symbol | "B" |

Exam mark schemes also accept *autonumber* for a key field that the database counts up by itself.

Pick the best data type for each field.
