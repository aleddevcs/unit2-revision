---
id: erd-normalise
title: "Normalise an ERD: music lessons"
section: A
type: written
skill: erd
stage: independent
marks: 8
format: text
hints:
  - "Pupils and instruments are many-to-many, so they need a link table."
  - "Mark the primary key of each table with *, and list the link table's two foreign keys."
---
Harmony Music School teaches pupils to play instruments.

- A pupil can learn many instruments.
- An instrument is learnt by many pupils.

The school's first idea was `Pupil M — M Instrument`. That won't work in a database.

Create a **normalised** entity relationship diagram for the school, with the key fields for each table.

Write it as text, like:

```text
Pupil (*PupilID, ...)
Pupil 1 — M ...
```
