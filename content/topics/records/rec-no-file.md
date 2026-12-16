---
id: rec-no-file
title: When the file isn't there yet
section: B
type: code
skill: file-handling
stage: learn
marks: 1
starter: records/rec_no_file.py
hints:
  - The error is called `FileNotFoundError`.
tests:
  - id: handles-missing
    type: io
    title: Shows a message instead of crashing
    contains: No customer file exists yet.
    expected: There's no customers.txt yet, so it should say "No customer file exists yet." instead of crashing.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
Before any customer has been added, `customers.txt` doesn't exist. Opening it to read stops the program with a **FileNotFoundError**. Press **Run** to see it.

`try` / `except` catches the error and runs your own lines instead:

```python
try:
    (lines that might go wrong)
except FileNotFoundError:
    (what to do instead)
```

**Your turn:** replace the `...` with the name of the error, so the program shows a helpful message instead of crashing.
