---
id: rec-count
title: Counting matching records
section: B
type: code
skill: file-handling
stage: learn
marks: 1
starter: records/rec_count.py
files:
  - records/rec-count/customers.txt
hints:
  - "Add one to the count: `count = count + 1`."
tests:
  - id: counts
    type: io
    title: Counts the matching customers
    inputs:
      - Mr
    contains: "Number of matching customers: 2"
    expected: Two customers have the title Mr, so the count should be 2.
  - id: any-case
    type: io
    title: Matches whatever capitals are typed
    inputs:
      - MRS
    contains: "Number of matching customers: 1"
    expected: MRS should match Mrs, so the count should be 1.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
**Counting** is like searching, but instead of a flag you keep a **count**: start at 0, and add 1 for each line that matches. Show it **after** the loop.

`.lower()` turns text into small letters. Using it on **both** sides means `MR`, `mr` and `Mr` all match.

**Your turn:** replace the `...` so each match adds one to the count.
