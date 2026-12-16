---
id: rec-record
title: Building a record
section: B
type: code
skill: file-handling
stage: learn
marks: 1
starter: records/rec_record.py
hints:
  - "The first name is 25 characters wide: `first_name.ljust(25)`."
tests:
  - id: builds-record
    type: io
    title: Joins the three fields at their widths
    inputs:
      - "1001"
      - Mrs
      - Ffion
    contains: 1001      Mrs       Ffion                    |
    expected: The ID should take 10 characters, the title 10 and the first name 25, then the | marks the end.
  - id: length-45
    type: io
    title: The record is 45 characters long
    inputs:
      - "1001"
      - Mrs
      - Ffion
    contains: "Record length: 45"
    expected: 10 + 10 + 25 = 45, so the record should always be 45 characters long.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
A **record** is all the details about one thing (one customer), joined into one piece of text with `+`. Each field is padded to its own width:

| Field | Width | Characters |
| --- | --- | --- |
| Customer ID | 10 | 0 to 9 |
| Title | 10 | 10 to 19 |
| First name | 25 | 20 to 44 |

Because every field has a fixed width, **every record is the same length**, and each field always starts in the same place. That's what lets you find them again later.

**Your turn:** replace the `...` to add the first name, 25 characters wide. Run it with different names: the length stays at 45.
