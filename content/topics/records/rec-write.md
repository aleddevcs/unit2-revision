---
id: rec-write
title: Saving a record to a file
section: B
type: code
skill: file-handling
stage: learn
marks: 1
starter: records/rec_write.py
hints:
  - "`file.write(record)` writes the record into the file."
tests:
  - id: saves-record
    type: file
    title: Saves the record in customers.txt
    inputs:
      - "1001"
      - Mrs
      - Ffion
    file: customers.txt
    regex: |-
      (?<![\s\S])1001      Mrs       Ffion                    
      (?![\s\S])
    expected: customers.txt should hold the record, with its spaces, on one line.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
To save the record, you **open** the file, **write** to it, then close it. `with open(...)` closes the file for you at the end of the indented lines:

```python
with open("customers.txt", "a") as file:
    file.write(record)
```

- `"customers.txt"` is the file's name.
- `"a"` means **append**: add to the end of the file. If the file doesn't exist yet, it's made.
- `file` is the name you use for the open file inside the `with`.

The record ends with `"\n"`, which means "new line". Without it, the next record would carry on along the same line.

**Your turn:** replace the `...` so the record is written to the file. After you press **Run**, the check looks inside `customers.txt`.
