---
id: erd-relationships
title: "One-to-one, one-to-many, many-to-many"
section: A
type: choice
skill: erd
stage: learn
marks: 5
hints:
  - "Ask the question both ways: how many B for one A? How many A for one B?"
  - "If both answers are \"many\", it's many-to-many."
items:
  - id: form-pupils
    ask: "A pupil is in one form group. A form group has many pupils."
    options: [One-to-one, One-to-many, Many-to-many]
    answer: One-to-many
    explain: One form group, many pupils.
  - id: pupils-clubs
    ask: "A pupil can join many clubs. A club has many pupils."
    options: [One-to-one, One-to-many, Many-to-many]
    answer: Many-to-many
    explain: Many both ways.
  - id: head-school
    ask: "A school has one head teacher. A head teacher runs one school."
    options: [One-to-one, One-to-many, Many-to-many]
    answer: One-to-one
    explain: One both ways.
  - id: customer-orders
    ask: "A customer places many orders. Each order is placed by one customer."
    options: [One-to-one, One-to-many, Many-to-many]
    answer: One-to-many
    explain: One customer, many orders.
  - id: many-side
    ask: "In \"one manager, many teams\", which entity is on the many side?"
    options: [Manager, Team]
    answer: Team
    explain: There are many teams for each manager.
---
An **entity relationship diagram (ERD)** shows the **entities** a system stores data about (each becomes a table, like Customer or Booking) and the **relationships** between them.

Every relationship has a **degree**:

| Degree | Means | Example |
| --- | --- | --- |
| One-to-one (1:1) | one A goes with one B | a country has one capital city |
| One-to-many (1:M) | one A goes with many B, but each B has one A | one team has many players |
| Many-to-many (M:M) | many A go with many B | a student takes many courses, a course has many students |

To work it out, ask the question **both ways**. *How many players does one team have?* Many. *How many teams does one player play for?* One. So team to player is one-to-many.

On a diagram, the many side gets a **crow's foot**. In the exam you draw it in Word. Here, write it like `Team 1 — M Player`.

Pick the degree of each relationship.
