---
id: rec-search
title: Searching for one record
section: B
type: code
skill: file-handling
stage: learn
marks: 1
starter: records/rec_search.py
files:
  - records/rec-search/customers.txt
hints:
  - "When a match is found, set the flag: `found = True`."
tests:
  - id: finds
    type: io
    title: Shows the customer that matches
    inputs:
      - "1002"
    regex: "(?<![\\s\\S])(?![\\s\\S]*No matching)[\\s\\S]*First Name: Rhys[\\s\\S]*Surname: Morgan"
    expected: For 1002 it should show Rhys Morgan, and not say "No matching customer found."
  - id: not-found
    type: io
    title: Says when there's no match
    inputs:
      - "9999"
    contains: No matching customer found.
    expected: For 9999 it should say "No matching customer found."
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
To **search**, loop through every line and compare one field with what the user typed. A **flag** remembers whether you found it:

- `found = False` before the loop: nothing found yet.
- `found = True` inside the `if`, when a line matches.
- **After** the loop has checked every line, `if found == False:` means there was no match.

The "not found" message must go **after** the loop. Inside it, it would print once for every line that didn't match.

**Your turn:** replace the `...` so the flag is set when the customer is found.
