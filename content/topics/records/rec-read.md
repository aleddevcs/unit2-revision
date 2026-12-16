---
id: rec-read
title: Reading a file, line by line
section: B
type: code
skill: file-handling
stage: learn
marks: 1
starter: records/rec_read.py
files:
  - records/rec-read/customers.txt
hints:
  - "`for line in file:` goes through the file one line at a time."
tests:
  - id: shows-all
    type: io
    title: Shows every line of the file
    regex: 1001\s+Mrs\s+Ffion[\s\S]*1002\s+Mr\s+Rhys[\s\S]*1003\s+Mr\s+Bartholomew
    expected: All three customers should be shown, in the order they're in the file.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
To read a file, open it with `"r"` (**read**). Then a `for` loop goes through it **one line at a time**:

```python
with open("customers.txt", "r") as file:
    for line in file:
        print(line.strip())
```

Each time round the loop, `line` holds the next line of the file. `.strip()` takes the spaces and the new line off both ends, so there are no gaps between the lines when they're printed.

**Your turn:** replace the `...` with the `for` line, so every customer in `customers.txt` is shown.
