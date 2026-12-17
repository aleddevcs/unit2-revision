---
id: mos-parts
title: "The parts of a method of solution"
section: A
type: choice
skill: method-of-solution
stage: learn
marks: 6
items:
  - id: interface
    ask: Which interface suits receptionists with little IT training?
    options: [A GUI, A command line interface]
    answer: A GUI
  - id: structure
    ask: The program holds today's 40 appointments while it runs. What's the best way to store them?
    options:
      - An array (a 2D array, or an array of records)
      - 40 separate variables
      - One long string
    answer: An array (a 2D array, or an array of records)
  - id: file
    ask: How will appointments be kept after the program closes?
    options: [Saved in a file, Kept in a variable, They can't be]
    answer: Saved in a file
  - id: access
    ask: The surgery wants to jump straight to one patient's record in a big file. Which file access suits that?
    options: [Random (direct) access, Serial access]
    answer: Random (direct) access
    explain: Serial access reads every record from the start until it reaches the one it wants.
  - id: validation
    ask: An appointment must be between 9:00 and 17:00. Which validation check?
    options: [Range check, Presence check, Length check]
    answer: Range check
  - id: scope
    ask: A counter used only inside one subroutine should be…
    options: [A local variable, A global variable]
    answer: A local variable
    explain: Local variables can't be changed by mistake elsewhere in the program.
---
A **method of solution** question gives you a scenario and asks how you'd build the program, with reasons. Every paper from 2016 to 2024 had one, worth about 6 marks.

Cover these, **each with a reason that fits the scenario**:

| Part | You choose | For example |
| --- | --- | --- |
| Interface | GUI or command line | A GUI, because the receptionists aren't IT specialists |
| Data structures | arrays, records, files | A 2D array of today's appointments |
| File handling | serial or random access | Serial, because the file is small and read from start to end |
| Validation | range, presence, length, format | A format check on the postcode |
| Variables | local or global | Local in each subroutine, so they can't be changed by mistake |
| Data types | string, integer, real, Boolean | Phone number as a string, because it starts with 0 |

The scenario we'll use: **a dentist's surgery** wants a booking program for its receptionists.
