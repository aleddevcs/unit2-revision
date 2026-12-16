---
id: pet-rescue-annotate
title: "Pet rescue: annotate the pets program"
section: B
type: code
skill: annotation
stage: exam
marks: 4
paper: 2024
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2024, Section B Q3
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
files:
  - pet-rescue/pets.txt
tests:
  - id: annotated
    type: static
    title: Every routine has comments
    rule: comments
    min: 6
    every-function: true
    expected: Add at least 6 comments, including one on each function, explaining what each part is for.
  - id: still-works
    type: file
    title: The program still stores a pet
    inputs: [P0107, Bella Mae, Bella, Dog, 01/03/2022, Medium, Brown with a white patch, P0102]
    file: pets.txt
    regex: "^P0107,Bella Mae,Bella,Dog,01/03/2022,Medium,Brown with a white patch$"
    expected: Annotating shouldn't change what the program does. It should still store a pet the same way as in the last question.
---
Add **annotation** to your pets program from the last question, using comments (`#`), so that another developer could understand how it's designed.

Explain each routine and the steps inside it, such as:

- the length check, and why it repeats,
- creating or opening the file, and the mode you use,
- putting the details together into a record and writing it to the file,
- reading the file back, splitting each line into its fields, and looking for the pet asked for.

Upload your annotated program as `pets_annotated.py` (save a copy of `pets.py` under that name, then add the comments).

The checks can only see that your comments are there and that the program still works. The other marks depend on how well the comments explain the design, so your teacher or AI feedback will judge those.
