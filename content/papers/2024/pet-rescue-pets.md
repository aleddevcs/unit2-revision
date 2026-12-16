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
files:
  - pet-rescue/pets.txt
tests:
  - id: length-check
    type: function
    title: get_text() checks the length
    function: get_text
    cases:
      - args: ["Name: ", 1, 30]
        inputs: [Bella]
        returns: Bella
      - args: ["Name: ", 1, 30]
        inputs: ["", Bella]
        returns: Bella
        explain: A blank answer is too short, so it should ask again.
      - args: ["Nickname: ", 1, 15]
        inputs: [Sir Wigglesworth III, Wiggles]
        returns: Wiggles
        explain: Sir Wigglesworth III is 20 characters, more than 15, so it should ask again.
      - args: ["Pet ID: ", 5, 5]
        inputs: [P12, P0107]
        returns: P0107
        explain: A pet ID must be exactly 5 characters.
    expected: get_text(prompt, shortest, longest) should keep asking until the answer's length is from shortest to longest, then return it.
  - id: length-loop
    type: static
    title: The length check repeats until the answer is valid
    rule: validation-loop
    in: get_text
    expected: Write get_text() with valid = False, while valid == False, and the checks inside the loop.
  - id: saves-pet
    type: file
    title: Stores the pet as one record in pets.txt
    inputs: [P0107, Bella Mae, Bella, Dog, 01/03/2022, Medium, Brown with a white patch, P0102]
    file: pets.txt
    regex: "^P0107,Bella Mae,Bella,Dog,01/03/2022,Medium,Brown with a white patch$"
    expected: pets.txt should have a new line with the seven details, in order, separated by commas.
  - id: keeps-old
    type: file
    title: Keeps the pets already on file
    inputs: [P0107, Bella Mae, Bella, Dog, 01/03/2022, Medium, Brown with a white patch, P0102]
    file: pets.txt
    regex: "^P0101,Oscar Fluffington,"
    expected: The pets already in pets.txt (like P0101) should still be there after a new one is saved.
  - id: confirms
    type: io
    title: Confirms the pet has been saved
    inputs: [P0107, Bella Mae, Bella, Dog, 01/03/2022, Medium, Brown with a white patch, P0102]
    regex: "saved"
    normalise: [ignore-case]
    expected: After the details are stored, the program should say they've been saved.
  - id: finds-stored-pet
    type: io
    title: Finds a pet that was already on file
    inputs: [P0107, Bella Mae, Bella, Dog, 01/03/2022, Medium, Brown with a white patch, P0102]
    contains: Major Biscuit
    expected: Searching for P0102 should show that pet's details, including its name, Major Biscuit.
  - id: finds-new-pet
    type: io
    title: Finds the pet just saved, and only that pet
    inputs: [P0107, Bella Mae, Bella, Dog, 01/03/2022, Medium, Brown with a white patch, P0107]
    regex: "(?<![\\s\\S])(?![\\s\\S]*(Oscar|Major))[\\s\\S]*Bella Mae"
    expected: Searching for P0107 should show Bella Mae's details, and not the details of other pets.
  - id: not-found
    type: io
    title: Says so if the pet isn't on file
    inputs: [P0107, Bella Mae, Bella, Dog, 01/03/2022, Medium, Brown with a white patch, P9999]
    regex: "not (found|on file)|no pet"
    normalise: [ignore-case]
    expected: Searching for P9999, which isn't on file, should say the pet wasn't found.
---
The pet rescue charity wants to store details of its pets on the computer. Write a new program, `pets.py`, that lets the charity:

- input a pet's details,
- check the **length** of every detail,
- store the details on disk in a text file called `pets.txt`,
- confirm that the details have been stored,
- find a pet on file by its ID and show its details.

Each pet has these details, asked for in this order:

| Detail | Length allowed | Example |
| --- | --- | --- |
| Pet ID | exactly 5 characters | P0107 |
| Full name | 1 to 30 | Bella Mae |
| Nickname | 1 to 15 | Bella |
| Species | 1 to 15 | Dog |
| Date of birth (estimated) | exactly 10 | 01/03/2022 |
| Size | 1 to 10 | Medium |
| Description | 1 to 50 | Brown with a white patch |

Store each pet as one line in `pets.txt`, with the details separated by commas, keeping the pets already on file. After storing a pet, the program should ask for a pet ID to find and show that pet's details (or say it isn't on file).

So the checks can test it, write the length check as a function `get_text(prompt, shortest, longest)`, which keeps asking until the answer is from `shortest` to `longest` characters long, then returns it. Use it for every detail.

`pets.txt` already has two pets in it.
