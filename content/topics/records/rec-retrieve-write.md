---
id: rec-retrieve-write
title: "Retrieve a customer: write your own"
section: B
type: code
skill: file-handling
stage: guided
marks: 3
starter: records/rec_retrieve_write.py
files:
  - records/rec-retrieve-write/customers.txt
hints:
  - "Start like the search step: `search_id = input(...)`, `found = False`, then `try:` and `with open(...)`."
  - "Use the slices from the table in the slicing step: `[0:10]`, `[10:20]`, `[20:45]`, `[45:70]`, `[70:78]`."
  - "`if found == False:` goes after the `for` loop but still inside the `try`."
tests:
  - id: shows-details
    type: io
    title: Shows all five details of the matching customer
    inputs:
      - "1003"
    regex: "Customer ID: ?1003\\s*\\n[\\s\\S]*Title: ?Mr\\s*\\n[\\s\\S]*First Name: ?Bartholomew\\s*\\n[\\s\\S]*Surname: ?Price\\s*\\n[\\s\\S]*Postcode: ?LL57 2DG"
    normalise:
      - ignore-case
    expected: "For 1003 it should show Customer ID: 1003, Title: Mr, First Name: Bartholomew, Surname: Price and Postcode: LL57 2DG, without the padding spaces."
  - id: only-match
    type: io
    title: Shows only the matching customer
    inputs:
      - "1001"
    regex: (?<![\s\S])(?![\s\S]*(Rhys|Bartholomew|No matching))[\s\S]*Ffion
    expected: For 1001 it should show Ffion's details only, and not say there was no match.
  - id: not-found
    type: io
    title: Says when there's no match
    inputs:
      - "1234"
    contains: No matching customer found.
    expected: For 1234 it should say "No matching customer found."
  - id: with-open
    type: static
    title: Opens the file with "with open"
    rule: with-open
    expected: Open the file with with open(...).
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
Now write the whole **retrieve** part of the Happy Hols system yourself, inside a function called `retrieve_customer()`.

It should:

1. ask **"Enter customer ID to find: "**,
2. look through `customers.txt` and show all five details of the matching customer, each on its own line, like `Surname: Morgan`,
3. show **"No matching customer found."** if no line matches,
4. show **"No customer file exists yet."** if the file isn't there.
