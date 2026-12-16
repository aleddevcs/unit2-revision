---
id: rec-append
title: 'Adding, not replacing: "a" and "w"'
section: B
type: code
skill: file-handling
stage: learn
marks: 1
starter: records/rec_append.py
files:
  - records/rec-append/customers.txt
hints:
  - Use "a" to add to the end. "w" would wipe the three customers already saved.
tests:
  - id: keeps-old
    type: file
    title: Keeps the customers already saved
    inputs: &a1
      - "1004"
      - Ms
      - Ana
      - Lewis
      - NP20 4AA
    file: customers.txt
    regex: |
      (?<![\s\S])1001      Mrs       Ffion                    Davies                   SA1 2BC 
      1002      Mr        Rhys                     Morgan                   CF10 1AA
      1003      Mr        Bartholomew              Price                    LL57 2DG
    expected: The three customers already in the file should still be there.
  - id: adds-new
    type: file
    title: Adds the new customer at the end
    inputs: *a1
    file: customers.txt
    regex: |-
      1004      Ms        Ana                      Lewis                    NP20 4AA
      (?![\s\S])
    expected: The new customer should be the last line of the file.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
This is the full Happy Hols record: five fields, 78 characters, then a new line. Long lines like this can be split over several lines inside round brackets `( )`, which makes them easier to read.

`customers.txt` already has three customers in it. There are two ways to open a file for writing:

| Mode | Means | What happens to what's already there |
| --- | --- | --- |
| `"a"` | append | kept: the new record goes on the end |
| `"w"` | write | **wiped**: the file starts again, empty |

**Your turn:** replace the `...` with the right mode, so the new customer is **added** without losing the others.
