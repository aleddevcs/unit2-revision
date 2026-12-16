---
id: val-lookup
title: "Lookup check: one of a list"
section: B
type: code
skill: validation
stage: learn
marks: 1
starter: validation/val_lookup.py
hints:
  - "`not in` checks something isn't in a list. Capitalise first, so dog matches Dog: `species.capitalize() not in allowed_species`."
tests:
  - id: accepts-listed
    type: io
    title: Accepts a species on the list
    inputs:
      - Cat
    contains: "Species saved: Cat"
    expected: Cat is on the list, so it should be accepted.
  - id: accepts-lowercase
    type: io
    title: Accepts it in small letters too
    inputs:
      - dog
    contains: "Species saved: Dog"
    expected: dog should match Dog, and be saved as "Dog".
  - id: rejects-unlisted
    type: io
    title: Rejects a species that isn't on the list
    inputs:
      - Hamster
      - rabbit
    regex: "Species: (?!Species: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Species: [\\s\\S]*Species saved: Rabbit"
    expected: Hamster isn't on the list, so it should be rejected.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
A **lookup check** makes sure the input is one of a set of allowed values, kept in a **list**. A list is written in square brackets:

```python
allowed_species = ["Dog", "Cat", "Rabbit"]
```

`in` checks whether something is in a list, and `not in` checks it isn't:

```python
"Cat" in allowed_species        # True
"Hamster" in allowed_species    # False
```

Users might type `dog` or `DOG`. `.capitalize()` makes the first letter a capital and the rest small, so they all become `Dog`.

| Check | Makes sure | Python |
| --- | --- | --- |
| Lookup | it's one of the allowed values | `if species.capitalize() not in allowed_species:` |

**Your turn:** replace the `...` with the lookup condition.
