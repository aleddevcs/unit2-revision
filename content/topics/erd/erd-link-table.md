---
id: erd-link-table
title: "Fixing many-to-many with a link table"
section: A
type: choice
skill: erd
stage: guided
marks: 5
hints:
  - "A link table sits in the middle. Both original tables have a one-to-many relationship with it."
  - "The link table holds the primary key of each table it links, as foreign keys."
items:
  - id: degree
    ask: What is the relationship between Student and Club?
    options: [One-to-one, One-to-many, Many-to-many]
    answer: Many-to-many
  - id: why
    ask: Why can't a database store this relationship directly?
    options:
      - A student record would need a field for every club they might join
      - Databases can't store names
      - There are too many students
    answer: A student record would need a field for every club they might join
    explain: Think about where the foreign key would go. Neither side is the "one" side.
  - id: name
    ask: Which is the best name for the link table?
    options: [Membership, StudentClub2, Data, Link]
    answer: Membership
    explain: Name it after what one record means. One record = one student's membership of one club.
  - id: keys
    ask: Which fields does the link table need?
    options: [StudentID, ClubID, StudentName, ClubName]
    answer: [StudentID, ClubID]
    explain: It needs the primary key of each table as a foreign key. The names are already stored in their own tables.
  - id: new-degree
    ask: What is the relationship from Student to the link table?
    options: [One-to-one, One-to-many, Many-to-many]
    answer: One-to-many
    explain: One student, many memberships.
---
A college stores students and the clubs they join. A student can join many clubs, and a club has many students.

A **many-to-many** relationship can't be built directly. You **normalise** it by adding a **link table** in the middle:

```text
Student 1 — M Membership M — 1 Club
```

Now there are two one-to-many relationships, and each record in the link table joins one student to one club. A 2025-style question asks for exactly this: a normalised ERD.

Answer the questions about this scenario.
