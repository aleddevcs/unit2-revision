---
id: pet-rescue-erd
title: "Pet rescue: complete the ERD"
section: A
type: written
skill: erd
stage: exam
marks: 5
paper: 2024
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2024, Section A Q1
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
format: text
---
**The scenario.** A small pet rescue charity looks after stray and abandoned pets until new owners are found. It has moved from the owner's house into new premises, taken on more volunteers from the local area, and now needs a computer system.

The system must store details of the volunteers, the pets and people who might adopt them (owners). An owner registers the kinds of pet they could take by talking to a volunteer, and always deals with the same one volunteer. A volunteer can look after many owners. An owner may be matched with many pets, but each pet is matched with just one owner.

For each pet, the charity stores an ID, full name, nickname, species, estimated date of birth, size and a description.

The system must:

- store and search for volunteers' details,
- store and recall pets' details,
- work out how far a lost pet might have travelled before it was found.

The charity has started an ERD with three tables, but hasn't joined them up:

```text
Volunteers        Owners        Pets
```

**Question 1(a).** Complete the entity relationship diagram. Show the relationships, and give each table its primary key, any foreign key, and a few example fields.

Write it as text: list each table's fields (mark the keys), then the relationships, like `Team 1 — M Player`.
