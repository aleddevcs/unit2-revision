---
id: erd-write
title: "Draw an ERD: dog walking"
section: A
type: written
skill: erd
stage: partial
marks: 5
format: text
hints:
  - "Find the nouns the business stores details about: those are your entities."
  - "Ask each relationship both ways, and mark the many side."
---
Paws for a Walk is a dog-walking business. It wants to store details of its **walkers**, the **dogs** it walks and each **walk**.

- A walker does many walks. Each walk is done by one walker.
- Each walk is for one dog. A dog goes on many walks.

Create an entity relationship diagram for this system. There's no need for attributes.

Write it as text, one relationship per line, like this:

```text
Entities: Team, Player
Team 1 — M Player
```

In the exam you'd draw it in Word, with boxes for the entities and a crow's foot on each many side.
