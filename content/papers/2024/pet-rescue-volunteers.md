---
id: pet-rescue-volunteers
title: "Pet rescue: complete the volunteers program"
section: B
type: code
skill: fixing-code
stage: exam
marks: 8
paper: 2024
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2024, Section B Q1
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
starter: pet-rescue/volunteers.py
files:
  - pet-rescue/volunteers.txt
tests:
  - id: saves-record
    type: file
    title: Save stores all four details as one record
    steps:
      - type: V210
        into: Volunteer ID
      - type: Sam
        into: First name
      - type: Jones
        into: Surname
      - type: SA3 5HJ
        into: Postcode
      - click: Save
    file: volunteers.txt
    regex: "^V210,Sam,Jones,SA3 5HJ$"
    expected: After saving, volunteers.txt should have a new line reading V210,Sam,Jones,SA3 5HJ.
  - id: keeps-old
    type: file
    title: Save keeps the volunteers already on file
    steps:
      - type: V210
        into: Volunteer ID
      - type: Sam
        into: First name
      - type: Jones
        into: Surname
      - type: SA3 5HJ
        into: Postcode
      - click: Save
    file: volunteers.txt
    regex: "^V101,Amy,Evans,SA1 2BC$"
    expected: The first volunteer (V101) should still be in the file after saving a new one.
  - id: save-message
    type: message
    title: Save confirms the details were saved
    steps:
      - type: V210
        into: Volunteer ID
      - type: Sam
        into: First name
      - type: Jones
        into: Surname
      - type: SA3 5HJ
        into: Postcode
      - click: Save
    regex: "saved"
    normalise: [ignore-case]
    expected: After saving, a message box should say the volunteer has been saved.
  - id: count-runs
    type: message
    title: The Count button runs the count
    steps:
      - type: Evans
        into: Surname
      - click: Count
    regex: "\\d"
    expected: Pressing Count should show a message box with a number in it.
  - id: counts-one-box
    type: message
    title: Counts the volunteers matching one box
    steps:
      - type: Evans
        into: Surname
      - click: Count
    regex: "(?<!\\d)2(?!\\d)"
    expected: Two volunteers on file have the surname Evans, so Count should show 2.
  - id: counts-two-boxes
    type: message
    title: Counts the volunteers matching two boxes
    steps:
      - type: Evans
        into: Surname
      - type: SA4 9FG
        into: Postcode
      - click: Count
    regex: "(?<!\\d)1(?!\\d)"
    expected: Only one volunteer is called Evans and lives at SA4 9FG, so Count should show 1.
  - id: count-message
    type: message
    title: The count is shown with a message saying what it is
    steps:
      - type: SA1 2BC
        into: Postcode
      - click: Count
    regex: "^[^\\n]*[a-z]{3}[^\\n]*\\b2\\b"
    normalise: [ignore-case]
    expected: 'The count should be shown with words that explain it, like "Volunteers found: 2", not just the number.'
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only fill in the gaps marked with ...; don't change the other lines.
---
A pet rescue charity has a new window program for its volunteers. Each volunteer is stored in `volunteers.txt` as one line: their ID, first name, surname and postcode, separated by commas.

The program is **incomplete**. Every gap is marked `...`. When it's finished:

- **Save** should store the four details typed into the boxes as a new record at the end of `volunteers.txt`, and confirm it's been saved.
- **Count** should show how many volunteers on file match **everything** typed into the boxes. For example, typing Evans as the surname counts every Evans; typing a surname and a postcode counts only the volunteers who match both.

Complete the code. Don't change the lines you were given.
