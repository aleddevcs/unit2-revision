---
id: hh-system
title: "Happy Hols: the whole system"
section: B
type: code
skill: new-programs
stage: partial
marks: 6
starter: menus/happy_hols.py
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2016, Section B Q2
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
hints:
  - "Everything you need is in the Records and files steps: the record and append, then the search with a found flag and try / except."
  - "Then main(): copy the menu shape from the start of this topic."
  - "Test it as a user would: add a customer, then retrieve them. Then try a customer ID that isn't there."
tests:
  - id: saves
    type: file
    title: Option 1 saves the customer as a fixed-width record
    inputs:
      - "1"
      - "1005"
      - Mr
      - Huw
      - Evans
      - SA2 8PP
      - "3"
    file: customerdetails.txt
    regex: |-
      (?<![\s\S])1005      Mr        Huw                      Evans                    SA2 8PP 
      (?![\s\S])
    expected: Adding 1005, Mr, Huw, Evans, SA2 8PP should save one 78-character record and a new line.
  - id: appends
    type: file
    title: Each new customer is added to the end
    inputs:
      - "1"
      - "1005"
      - Mr
      - Huw
      - Evans
      - SA2 8PP
      - "1"
      - "1006"
      - Miss
      - Cerys
      - Thomas
      - LL11 3RT
      - "3"
    file: customerdetails.txt
    regex: |-
      (?<![\s\S])1005      Mr        Huw                      Evans                    SA2 8PP 
      1006      Miss      Cerys                    Thomas                   LL11 3RT
      (?![\s\S])
    expected: Adding two customers should save both, in order.
  - id: retrieves
    type: io
    title: Option 2 shows a saved customer's details
    inputs:
      - "1"
      - "1005"
      - Mr
      - Huw
      - Evans
      - SA2 8PP
      - "1"
      - "1006"
      - Miss
      - Cerys
      - Thomas
      - LL11 3RT
      - "2"
      - "1005"
      - "3"
    regex: "First Name: ?Huw\\s*\\n[\\s\\S]*Surname: ?Evans\\s*\\n[\\s\\S]*Postcode: ?SA2 8PP"
    expected: After adding Huw and Cerys, retrieving 1005 should show Huw Evans's details, without the padding spaces.
  - id: not-found
    type: io
    title: Says when no customer matches
    inputs:
      - "1"
      - "1005"
      - Mr
      - Huw
      - Evans
      - SA2 8PP
      - "2"
      - "9999"
      - "3"
    regex: No matching customer found\.
    expected: Retrieving 9999 should say "No matching customer found."
  - id: no-file
    type: io
    title: Copes when no customers have been added yet
    inputs:
      - "2"
      - "1001"
      - "3"
    regex: No customer file exists yet\.
    expected: Retrieving before anyone is added should say "No customer file exists yet." instead of crashing.
  - id: menu
    type: io
    title: The menu repeats, rejects bad choices, and 3 exits
    inputs:
      - "7"
      - "3"
    regex: Invalid option\.[\s\S]*System closed\.
    expected: Choosing 7 should say "Invalid option.", then 3 should close the system.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
Time to put the whole **Happy Hols Customer System** together: everything from the last three topics, in one program. This was a real exam question: input, validate, store and retrieve customer details.

`add_customer()` already validates the five details. Fill in the three gaps:

1. in `add_customer()`: build the fixed-width record and **append** it to `customerdetails.txt`,
2. `retrieve_customer()`: find a customer by ID and show their five details (or a message if there's no match, or no file),
3. `main()`: the menu, `1. Add Customer`, `2. Retrieve Customer`, `3. Exit`.

When it works, try it in **IDLE** too: save it as `happy_hols.py`, press F5, and add a few customers. Then open `customerdetails.txt` in Notepad to see your records.
