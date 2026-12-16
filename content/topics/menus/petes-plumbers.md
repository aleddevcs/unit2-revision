---
id: petes-plumbers
title: Pete's Plumbers
section: B
type: code
skill: new-programs
stage: exam
marks: 14
files:
  - menus/petes-plumbers/plumberdetails.txt
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2017, Section B Q2, with a search for one plumber added
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
tests:
  - id: saves
    type: file
    title: Saves a new plumber as a fixed-width record
    inputs:
      - "1"
      - "2004"
      - Lowri
      - Hughes
      - Central Heating
      - "55.50"
      - "35"
      - "4"
    file: plumberdetails.txt
    regex: |-
      2004      Lowri               Hughes              Central Heating               55\.50     35        
      (?![\s\S])
    expected: "Adding 2004, Lowri, Hughes, Central Heating, 55.50, 35 should add one record at the end of plumberdetails.txt: widths 10, 20, 20, 30, 10 and 10, then a new line."
  - id: keeps
    type: file
    title: Keeps the plumbers already saved
    inputs:
      - "1"
      - "2004"
      - Lowri
      - Hughes
      - Central Heating
      - "55.50"
      - "35"
      - "4"
    file: plumberdetails.txt
    regex: |
      (?<![\s\S])2001      Pete                Jones               Bathrooms                     45        30        
      2002      Sian                Evans               Gas Boilers                   60        40\.50     
      2003      Dai                 Rees                Bathrooms                     40        28        
    expected: The three plumbers already in the file should still be there.
  - id: id-checks
    type: file
    title: "Plumber ID: presence, type and length"
    inputs:
      - "1"
      - ""
      - 20A4
      - "12345678901"
      - "2004"
      - Lowri
      - Hughes
      - Central Heating
      - "55.50"
      - "35"
      - "4"
    file: plumberdetails.txt
    regex: |-
      2004      Lowri               Hughes              Central Heating               55\.50     35        
      (?![\s\S])
    expected: A blank ID, 20A4 and an 11-digit ID should all be rejected before 2004 is accepted.
  - id: name-checks
    type: file
    title: "First name and surname: presence and length"
    inputs:
      - "1"
      - "2004"
      - ""
      - Bartholomew Maximilian
      - Lowri
      - ""
      - Hughes
      - Central Heating
      - "55.50"
      - "35"
      - "4"
    file: plumberdetails.txt
    regex: |-
      2004      Lowri               Hughes              Central Heating               55\.50     35        
      (?![\s\S])
    expected: Blank names, and a first name over 20 characters, should be rejected.
  - id: speciality-checks
    type: file
    title: "Speciality: presence and length"
    inputs:
      - "1"
      - "2004"
      - Lowri
      - Hughes
      - ""
      - Central Heating and Underfloor Systems
      - Central Heating
      - "55.50"
      - "35"
      - "4"
    file: plumberdetails.txt
    regex: |-
      2004      Lowri               Hughes              Central Heating               55\.50     35        
      (?![\s\S])
    expected: A blank speciality, and one over 30 characters, should be rejected.
  - id: rate-checks
    type: file
    title: "Rates: must be numbers (decimals allowed)"
    inputs:
      - "1"
      - "2004"
      - Lowri
      - Hughes
      - Central Heating
      - ""
      - fifty
      - 55.5.0
      - "55.50"
      - ""
      - x
      - "35"
      - "4"
    file: plumberdetails.txt
    regex: |-
      2004      Lowri               Hughes              Central Heating               55\.50     35        
      (?![\s\S])
    expected: Blank rates, words and 55.5.0 should be rejected; 55.50 and 35 should be accepted.
  - id: search
    type: io
    title: Search shows one plumber's details
    inputs:
      - "2"
      - "2002"
      - "4"
    regex: (?<![\s\S])(?![\s\S]*(Jones|Rees|no matching))[\s\S]*Sian[\s\S]*Evans[\s\S]*Gas Boilers[\s\S]*60[\s\S]*40\.50
    expected: "Searching for 2002 should show Sian Evans's details only: Gas Boilers, 60 and 40.50."
    normalise:
      - ignore-case
  - id: search-missing
    type: io
    title: Search says when no plumber matches
    inputs:
      - "2"
      - "9999"
      - "4"
    regex: no matching plumber
    expected: Searching for 9999 should say "No matching plumber found."
    normalise:
      - ignore-case
  - id: count
    type: io
    title: Counts plumbers with a speciality
    inputs:
      - "3"
      - Bathrooms
      - "4"
    regex: matching plumbers:? ?2\b
    expected: 'Two plumbers do bathrooms, so it should say "Number of matching plumbers: 2".'
    normalise:
      - ignore-case
      - collapse-spaces
  - id: count-case
    type: io
    title: The count ignores capitals
    inputs:
      - "3"
      - GAS BOILERS
      - "3"
      - roofing
      - "4"
    regex: matching plumbers:? ?1\b[\s\S]*matching plumbers:? ?0\b
    expected: GAS BOILERS should count 1, and roofing should count 0.
    normalise:
      - ignore-case
      - collapse-spaces
  - id: menu
    type: io
    title: The menu repeats until 4, and rejects bad choices
    inputs:
      - "9"
      - "2"
      - "2001"
      - "4"
    regex: invalid option[\s\S]*Pete
    expected: Choosing 9 should say the option is invalid; the menu should then come back for option 2.
    normalise:
      - ignore-case
  - id: with-open
    type: static
    title: Opens the file with "with open"
    rule: with-open
    expected: Open the file with with open(...) each time.
  - id: functions
    type: static
    title: Uses a function for each option
    rule: defines
    names:
      - main
    expected: Put the menu in a function called main(), with a function for each option.
---
**Do this in IDLE**, against the clock, as in the exam. Download `plumberdetails.txt` and save it in the same folder as your program.

Pete's Plumbers keeps its plumbers in `plumberdetails.txt`, one fixed-width record per line:

| Field | Width | Checks |
| --- | --- | --- |
| Plumber ID | 10 | presence; numbers only; no more than 10 digits |
| First name | 20 | presence; no more than 20 characters |
| Surname | 20 | presence; no more than 20 characters |
| Speciality | 30 | presence; no more than 30 characters |
| Call-out rate | 10 | presence; a number (decimals allowed, like 55.50) |
| Hourly rate | 10 | presence; a number (decimals allowed) |

Write a program with this menu, in a `main()` function, that repeats until **4** is chosen:

```text
Pete's Plumbers
1. Add Plumber
2. Search for One Plumber
3. Count Matching Plumbers
4. Exit
```

1. **Add Plumber** asks for the six details, in the order above, validates each one, then appends the record to the file.
2. **Search for One Plumber** asks for a plumber ID and shows that plumber's six details, or **No matching plumber found.**
3. **Count Matching Plumbers** asks for a speciality and shows how many plumbers have it, ignoring capitals, like **Number of matching plumbers: 2**.

Any other choice shows **Invalid option.** If the file doesn't exist, options 2 and 3 should say so instead of crashing.

Save your program as `PetesPlumbers.py`.
