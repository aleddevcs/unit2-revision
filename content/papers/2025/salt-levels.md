---
id: salt-levels
title: "Tropical fish: the salt level program"
section: B
type: code
skill: algorithms
stage: exam
marks: 12
paper: 2025
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2025, Section B Q2
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
files:
  - aquatic/saltResult.txt
tests:
  - id: add-water
    type: io
    title: Above 6 means add water
    inputs:
      - "1"
      - "8"
      - "1"
      - "6.5"
      - "1"
      - "10"
      - "3"
    regex: (add water[\s\S]*){3}
    normalise:
      - ignore-case
    expected: 8, 6.5 and 10 are all above 6 (and 10 isn't a fault), so each should say add water.
  - id: stop-addition
    type: io
    title: From 4 to 6 means stop addition
    inputs:
      - "1"
      - "4"
      - "1"
      - "5.2"
      - "1"
      - "6"
      - "3"
    regex: (stop addition[\s\S]*){3}
    normalise:
      - ignore-case
    expected: 4, 5.2 and 6 are all from 4 to 6, so each should say stop addition.
  - id: add-salt
    type: io
    title: From 2 up to 4 means add salt
    inputs:
      - "1"
      - "2"
      - "1"
      - "3.9"
      - "3"
    regex: (add salt[\s\S]*){2}
    normalise:
      - ignore-case
    expected: 2 and 3.9 are from 2 up to 4, so each should say add salt.
  - id: double-salt
    type: io
    title: From 0 up to 2 means double the salt addition
    inputs:
      - "1"
      - "1.5"
      - "1"
      - "0"
      - "1"
      - "0.5"
      - "3"
    regex: (double the salt addition[\s\S]*){3}
    normalise:
      - ignore-case
    expected: 1.5, 0 and 0.5 are from 0 up to 2, so each should say double the salt addition. (0 is a real reading, not a fault.)
  - id: fault
    type: io
    title: Below 0 or above 10 is a fault
    inputs:
      - "1"
      - "10.5"
      - "1"
      - "-0.5"
      - "3"
    regex: (fault detected[\s\S]*){2}
    normalise:
      - ignore-case
    expected: 10.5 is above 10 and -0.5 is below 0, so both should say fault detected.
  - id: keeps-reading
    type: io
    title: Readings can be input one after another
    inputs:
      - "1"
      - "5"
      - "1"
      - "1.5"
      - "1"
      - "8"
      - "3"
    regex: stop addition[\s\S]*double the salt addition[\s\S]*add water
    normalise:
      - ignore-case
    expected: 5, then 1.5, then 8 should say stop addition, then double the salt addition, then add water.
  - id: terminates
    type: io
    title: 100 ends the program
    inputs:
      - "1"
      - "100"
    regex: program terminated
    normalise:
      - ignore-case
    expected: Typing 100 as a reading should show program terminated and end the program, without asking for anything else.
  - id: stores-last
    type: file
    title: Stores the last reading in saltResult.txt
    inputs:
      - "1"
      - "5"
      - "1"
      - "7.5"
      - "1"
      - "100"
    file: saltResult.txt
    exact: "7.5"
    normalise:
      - trim
    expected: The last reading before 100 was 7.5, so saltResult.txt should hold just 7.5 (100 only ends the program, so it isn't stored).
  - id: confirms
    type: io
    title: Confirms the reading has been stored
    inputs:
      - "1"
      - "5"
      - "3"
    regex: saved|stored
    normalise:
      - ignore-case
    expected: After a reading is stored, the program should say so.
  - id: retrieves
    type: io
    title: Option 2 shows the last reading stored on disk
    inputs:
      - "2"
      - "3"
    regex: 3\.5
    normalise:
      - ignore-case
    expected: saltResult.txt starts with 3.5 in it, so option 2 should show 3.5.
  - id: retrieves-new
    type: io
    title: Option 2 shows a reading that was just stored
    inputs:
      - "1"
      - "7.5"
      - "2"
      - "3"
    regex: (?<![\s\S])(?![\s\S]*3\.5)[\s\S]*7\.5
    normalise:
      - ignore-case
    expected: After storing 7.5, option 2 should show 7.5, not the 3.5 that was there before.
---
A tropical fish shop has to keep the salt level (**salinity**) of each tank under control. Write a new program, `AZSalt.py`, that checks readings and says what to do. It should:

- input a reading (a real number, like 4.5),
- end with the message **program terminated** if the reading is **100** (100 is just the stop value, so it isn't stored),
- otherwise show the right message for the reading, from the table,
- store the reading in `saltResult.txt`, replacing the one before, and confirm it's been stored,
- retrieve the last reading from `saltResult.txt` and show it.

| Salinity | Message |
| --- | --- |
| below 0, or above 10 | fault detected |
| above 6 (up to 10) | add water |
| 4 to 6 | stop addition |
| 2 up to 4 | add salt |
| 0 up to 2 | double the salt addition |

"Up to" means up to but not including: 3.9 is add salt, but 4 is stop addition.

So the checks can drive it, run it from a menu in a `main()` function that repeats until 3 is chosen:

```text
AZ Salt Monitor
1. Input Reading
2. Recall Last Reading
3. Exit
```

Option 1 asks for one reading. Option 2 shows the last reading stored on disk.

`saltResult.txt` starts with 3.5 in it. This is the algorithm you design in Section A, turned into a program, with storage added.
