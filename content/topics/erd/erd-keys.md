---
id: erd-keys
title: "Primary keys and foreign keys"
section: A
type: gaps
skill: erd
stage: learn
marks: 4
hints:
  - "A primary key is different for every record in its own table."
  - "The foreign key goes on the many side: each dog stores which one owner it belongs to."
choices: [OwnerID, DogID, Name, primary, foreign, one, many]
text: |
  Owners table:  [[owner-pk]], FirstName, Surname, Phone
  Dogs table:    DogID, Name, Breed, [[dog-fk]]

  OwnerID in the Dogs table is a [[fk-word]] key.
  The foreign key goes in the table on the [[side]] side of the relationship.
gaps:
  - id: owner-pk
    label: Owners table key
    answer: OwnerID
    explain: Each owner needs a value that no other owner has.
  - id: dog-fk
    label: Dogs table link
    answer: OwnerID
    explain: Each dog needs to say which owner it belongs to.
  - id: fk-word
    label: Type of key
    answer: foreign
    explain: It's the primary key of another table, copied in to make the link.
  - id: side
    label: Which side
    answer: many
    explain: One owner has many dogs. Each dog stores its one owner, not the other way round.
---
Tables are linked by **keys**:

- A **primary key** is a field whose value is different for every record, like `OwnerID`. Names aren't good keys: two people can have the same name.
- A **foreign key** is the primary key of *another* table, stored here to link the two. It always goes on the **many** side.

A dog-walking business stores owners and dogs. One owner can have many dogs, and each dog has one owner: `Owner 1 — M Dog`.

Fill the gaps. In the exam, show the primary key with a `*` or by underlining it.
