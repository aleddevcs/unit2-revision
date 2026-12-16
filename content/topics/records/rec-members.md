---
id: rec-members
title: "Put it together: save and find members"
section: B
type: code
skill: file-handling
stage: independent
marks: 6
files:
  - records/rec-members/members.txt
hints:
  - "Write add_member() first: two validation loops, then the record, then append it."
  - "find_member() is like retrieve_customer(): the ID is line[0:6] and the name is line[6:26]."
  - At the bottom, call add_member() and then find_member().
tests:
  - id: saves
    type: file
    title: Saves the new member as a fixed-width record
    inputs:
      - "100003"
      - Tom Price
      - "100003"
    file: members.txt
    regex: |-
      100003Tom Price           
      (?![\s\S])
    expected: "100003 and Tom Price should be added as the last line: the ID in 6 characters and the name in 20."
  - id: keeps
    type: file
    title: Keeps the members already saved
    inputs:
      - "100003"
      - Tom Price
      - "100003"
    file: members.txt
    regex: |
      (?<![\s\S])100001Sam Jones           
      100002Priya Shah          
    expected: The members already in the file should still be there.
  - id: id-checks
    type: io
    title: Validates the member ID
    inputs:
      - ""
      - 12AB
      - "1000003"
      - "100003"
      - Tom Price
      - "100003"
    regex: "Member ID: (?!Member ID: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Member ID: [\\s\\S]*Tom Price"
    expected: A blank ID, 12AB (not digits) and 1000003 (7 digits) should all be rejected.
  - id: name-checks
    type: io
    title: Validates the name
    inputs:
      - "100003"
      - ""
      - Maximilian Bartholomew Jones
      - Tom Price
      - "100003"
    regex: "Name: (?!Name: )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Name: [\\s\\S]*Tom Price"
    expected: A blank name and a name over 20 characters should be rejected.
  - id: finds
    type: io
    title: Finds a member already in the file
    inputs:
      - "100003"
      - Tom Price
      - "100002"
    regex: Priya Shah
    expected: Searching for 100002 should show Priya Shah.
  - id: not-found
    type: io
    title: Says when there's no match
    inputs:
      - "100003"
      - Tom Price
      - "999999"
    contains: No matching member found.
    expected: Searching for 999999 should say "No matching member found."
  - id: functions
    type: static
    title: Uses add_member() and find_member()
    rule: defines
    names:
      - add_member
      - find_member
    expected: Put the two parts in functions called add_member() and find_member().
---
A book club keeps its members in `members.txt`. Each record is the **member ID** (6 characters wide) then the **name** (20 characters wide).

Write a program with two functions:

1. `add_member()` asks for and validates:
   - **Member ID** (prompt `"Member ID: "`): not blank, numbers only, no more than 6 digits
   - **Name** (prompt `"Name: "`): not blank, no more than 20 characters

   then builds the fixed-width record and **appends** it to `members.txt`.
2. `find_member()` asks **"Enter member ID to find: "** and shows the name of the matching member, or **"No matching member found."**

At the bottom, call `add_member()`, then `find_member()`.
