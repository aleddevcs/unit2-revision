---
id: pet-rescue-pets
title: "Pet rescue: store and find pets"
section: B
type: code
skill: new-programs
stage: exam
marks: 8
paper: 2024
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2024, Section B Q2
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
tests:
  - id: saves-pet
    type: file
    title: Stores the pet as one record in pets.txt
    inputs:
      - "1"
      - P0107
      - Bella Mae
      - Bella
      - Dog
      - 01/03/2022
      - Medium
      - Brown with a white patch
      - "3"
    file: pets.txt
    regex: ^P0107[,\s]*Bella Mae[,\s]*Bella[,\s]*Dog[,\s]*01\/03\/2022[,\s]*Medium[,\s]*Brown with a white patch\s*$
    expected: "pets.txt should have a line with the seven details, in order: either separated by commas, or each padded to a fixed width."
  - id: confirms
    type: io
    title: Confirms the pet has been stored
    inputs:
      - "1"
      - P0107
      - Bella Mae
      - Bella
      - Dog
      - 01/03/2022
      - Medium
      - Brown with a white patch
      - "3"
    regex: saved|stored
    normalise:
      - ignore-case
    expected: After the details are stored, the program should say they've been saved.
  - id: keeps-old
    type: file
    title: Adds each new pet, keeping the ones already stored
    inputs:
      - "1"
      - P0107
      - Bella Mae
      - Bella
      - Dog
      - 01/03/2022
      - Medium
      - Brown with a white patch
      - "1"
      - P0108
      - Major Biscuit
      - Biscuit
      - Dog
      - 03/11/2019
      - Large
      - Black and tan with a short tail
      - "3"
    file: pets.txt
    regex: ^P0107[,\s]*Bella Mae[,\s]*Bella[,\s]*Dog[,\s]*01\/03\/2022[,\s]*Medium[,\s]*Brown with a white patch\s*$\nP0108[,\s]*Major Biscuit[,\s]*Biscuit[,\s]*Dog[,\s]*03\/11\/2019[,\s]*Large[,\s]*Black and tan with a short tail\s*$
    expected: Adding two pets should leave both in pets.txt, one per line, in the order they were added.
  - id: id-name-lengths
    type: file
    title: Checks the length of the pet ID and full name
    inputs:
      - "1"
      - ""
      - Brown and white with a patch over one eye, a long fluffy tail and one floppy ear that never stands up straight
      - P0107
      - ""
      - Brown and white with a patch over one eye, a long fluffy tail and one floppy ear that never stands up straight
      - Bella Mae
      - Bella
      - Dog
      - 01/03/2022
      - Medium
      - Brown with a white patch
      - "3"
    file: pets.txt
    regex: ^P0107[,\s]*Bella Mae[,\s]*Bella[,\s]*Dog[,\s]*01\/03\/2022[,\s]*Medium[,\s]*Brown with a white patch\s*$
    expected: A blank pet ID and full name, and a 110-character ID and name, should each be rejected and asked again.
  - id: other-lengths
    type: file
    title: Checks the length of every other detail
    inputs:
      - "1"
      - P0107
      - Bella Mae
      - Brown and white with a patch over one eye, a long fluffy tail and one floppy ear that never stands up straight
      - Bella
      - Brown and white with a patch over one eye, a long fluffy tail and one floppy ear that never stands up straight
      - Dog
      - Brown and white with a patch over one eye, a long fluffy tail and one floppy ear that never stands up straight
      - 01/03/2022
      - Brown and white with a patch over one eye, a long fluffy tail and one floppy ear that never stands up straight
      - Medium
      - Brown and white with a patch over one eye, a long fluffy tail and one floppy ear that never stands up straight
      - Brown with a white patch
      - "3"
    file: pets.txt
    regex: ^P0107[,\s]*Bella Mae[,\s]*Bella[,\s]*Dog[,\s]*01\/03\/2022[,\s]*Medium[,\s]*Brown with a white patch\s*$
    expected: A 110-character answer is too long for every detail, so the nickname, species, date of birth, size and description should each reject it and ask again.
  - id: length-loop
    type: static
    title: The length checks repeat until the detail is valid
    rule: validation-loop
    expected: Use valid = False, then while valid == False:, so each detail is asked again until its length is right.
  - id: finds-pet
    type: io
    title: Finds a stored pet, and only that pet
    inputs:
      - "1"
      - P0107
      - Bella Mae
      - Bella
      - Dog
      - 01/03/2022
      - Medium
      - Brown with a white patch
      - "1"
      - P0108
      - Major Biscuit
      - Biscuit
      - Dog
      - 03/11/2019
      - Large
      - Black and tan with a short tail
      - "2"
      - P0108
      - "2"
      - P0107
      - "3"
    regex: (?<![\s\S])(?![\s\S]*(not (be )?found|no matching|not on file))[\s\S]*Major Biscuit[\s\S]*Black and tan with a short tail[\s\S]*Bella Mae(?![\s\S]*Major Biscuit)
    normalise:
      - ignore-case
    expected: After adding two pets, finding P0108 should show Major Biscuit's details, then finding P0107 should show Bella Mae's details and not Major Biscuit's. Neither search should say the pet wasn't found.
  - id: not-found
    type: io
    title: Says so if the pet isn't on file
    inputs:
      - "1"
      - P0107
      - Bella Mae
      - Bella
      - Dog
      - 01/03/2022
      - Medium
      - Brown with a white patch
      - "2"
      - P9999
      - "3"
    regex: not (be )?found|not on file|no (matching )?pet|doesn't exist|does not exist
    normalise:
      - ignore-case
    expected: Finding P9999, which isn't on file, should say the pet wasn't found.
---
The pet rescue charity wants to store details of its pets on the computer. Write a new program, `pets.py`, that lets the charity:

- input a pet's details,
- check the **length** of every detail,
- store the details on disk in a text file called `pets.txt`,
- confirm that the details have been stored,
- find a pet on file by its ID and show its details.

Each pet has these details, asked for in this order:

Choose a sensible length limit for each detail. For example:

| Detail | Length allowed | Example |
| --- | --- | --- |
| Pet ID | exactly 5 characters | P0107 |
| Full name | 1 to 30 | Bella Mae |
| Nickname | 1 to 15 | Bella |
| Species | 1 to 15 | Dog |
| Date of birth (estimated) | exactly 10 | 01/03/2022 |
| Size | 1 to 10 | Medium |
| Description | 1 to 50 | Brown with a white patch |

Run the program from a menu: **1** adds a pet, **2** finds a pet by its ID, and **3** exits. Store each pet as one line of `pets.txt`, keeping the pets already stored. You can pad each detail to a fixed width with `ljust`, or separate the details with commas.

Use a validation loop for the length checks, so a wrong length is rejected and asked again. The checks try a blank pet ID and full name, and a very long answer for every detail.
