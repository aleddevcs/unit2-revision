---
id: rec-save-write
title: "Saving a record: write your own"
section: B
type: code
skill: file-handling
stage: guided
marks: 2
starter: records/rec_save_write.py
hints:
  - '`record = pet_id.ljust(6) + name.ljust(20) + species.ljust(10) + "\n"`'
  - Then `with open("pets.txt", "a") as file:` and, indented, `file.write(record)`.
tests:
  - id: record-widths
    type: file
    title: Saves the record with the right widths
    inputs:
      - P0001
      - Bella
      - Dog
    file: pets.txt
    regex: ^P0001 Bella               Dog       $
    expected: The record should be the ID in 6 characters, the name in 20 and the species in 10.
  - id: appends
    type: file
    title: Adds each pet on its own line
    inputs:
      - P0001
      - Bella
      - Dog
    file: pets.txt
    regex: |-
      (?<![\s\S])P0001 Bella               Dog       
      (?![\s\S])
    expected: Each record should end with a new line, so the next pet starts on a new line.
  - id: with-open
    type: static
    title: Opens the file with "with open"
    rule: with-open
    expected: Open the file with with open(...), so it's always closed.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
A pet rescue saves each pet as a fixed-width record in `pets.txt`:

| Field | Width |
| --- | --- |
| Pet ID | 6 |
| Name | 20 |
| Species | 10 |

**Your turn:** replace the `...` with two parts:

1. build the record with `ljust`, ending with `"\n"`,
2. append it to `pets.txt` using `with open(...)`.
