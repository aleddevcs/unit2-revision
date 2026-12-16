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
    type: function
    title: Above 6 means add water
    function: salt_message
    cases:
      - args: [8]
        returns: Add water
      - args: [6.5]
        returns: Add water
        explain: 6.5 is above 6.
      - args: [10]
        returns: Add water
        explain: 10 is the highest level that isn't a fault.
    expected: salt_message() should return "Add water" for levels above 6, up to 10.
  - id: stop-addition
    type: function
    title: From 4 to 6 means stop adding salt
    function: salt_message
    cases:
      - args: [4]
        returns: Stop addition
        explain: 4 is the start of this range.
      - args: [5.2]
        returns: Stop addition
      - args: [6]
        returns: Stop addition
        explain: 6 is still in this range, because add water is only for levels above 6.
    expected: salt_message() should return "Stop addition" for levels from 4 to 6.
  - id: level-ok
    type: function
    title: From 2 up to 4 is fine
    function: salt_message
    cases:
      - args: [2]
        returns: Level OK
      - args: [3.9]
        returns: Level OK
    expected: salt_message() should return "Level OK" for levels from 2 up to (but not including) 4.
  - id: add-salt
    type: function
    title: From 1 up to 2 means add salt
    function: salt_message
    cases:
      - args: [1.5]
        returns: Add salt
      - args: [1]
        returns: Add salt
        explain: 1 isn't below 1, so it's add salt, not double.
    expected: salt_message() should return "Add salt" for levels from 1 up to (but not including) 2.
  - id: double-salt
    type: function
    title: Below 1 means double the salt
    function: salt_message
    cases:
      - args: [0.5]
        returns: Double the salt addition
      - args: [0]
        returns: Double the salt addition
        explain: 0 is a real reading (no salt at all), not a fault.
    expected: salt_message() should return "Double the salt addition" for levels from 0 up to (but not including) 1.
  - id: fault
    type: function
    title: Below 0 or above 10 is a fault
    function: salt_message
    cases:
      - args: [10.5]
        returns: Fault detected
      - args: [-0.5]
        returns: Fault detected
    expected: salt_message() should return "Fault detected" for levels below 0 or above 10.
  - id: keeps-reading
    type: io
    title: Takes readings one after another
    inputs: ["5", "1.5", "8", "100"]
    regex: "Stop addition[\\s\\S]*Add salt[\\s\\S]*Add water"
    expected: For 5, 1.5 and 8 the program should show Stop addition, then Add salt, then Add water, one after another.
  - id: terminates
    type: io
    title: 100 ends the program
    inputs: ["100"]
    regex: "program terminated"
    normalise: [ignore-case]
    expected: Typing 100 should show "Program terminated" and end the program, without asking for more readings.
  - id: stores-last
    type: file
    title: Stores the last reading in saltResult.txt
    inputs: ["5", "7.5", "100"]
    file: saltResult.txt
    exact: "7.5"
    normalise: [trim]
    expected: The last reading before 100 was 7.5, so saltResult.txt should hold just 7.5 (100 only ends the program, so it isn't stored).
  - id: confirms
    type: io
    title: Confirms the reading has been stored
    inputs: ["5", "100"]
    regex: "saved|stored"
    normalise: [ignore-case]
    expected: After a reading is stored, the program should say so.
  - id: retrieves
    type: io
    title: Shows the last reading stored on disk
    inputs: ["100"]
    contains: "3.5"
    expected: The program should read saltResult.txt and show the last reading stored there, 3.5.
---
A tropical fish shop has to keep the salt level (**salinity**) of each tank under control. Write a new program, `AZSalt.py`, that checks readings and says what to do.

The program should:

- show the **last reading** stored on disk in `saltResult.txt`, so staff can see where things were,
- keep inputting readings (real numbers, like 4.5),
- show the right message for each reading, from this table,
- store the reading in `saltResult.txt`, replacing the one before, and confirm it's been stored,
- end with the message **Program terminated** when **100** is typed. 100 is just the stop value, so it isn't stored.

| Salinity | Message |
| --- | --- |
| below 0, or above 10 | Fault detected |
| above 6 (up to 10) | Add water |
| 4 to 6 | Stop addition |
| 2 up to 4 | Level OK |
| 1 up to 2 | Add salt |
| 0 up to 1 | Double the salt addition |

"Up to" means up to but not including: 3.9 is Level OK, but 4 is Stop addition.

So the checks can test it, write a function `salt_message(level)` that **returns** the message for a level, exactly as written in the table.

This is the algorithm you design in Section A, turned into a program, with storage added. The real paper asked for the same mix of skills: a loop with a stop value, range checks, and storing and retrieving one value.
