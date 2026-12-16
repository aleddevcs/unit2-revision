---
id: fs-joining
title: Joining text together
section: B
type: code
skill: basics
stage: learn
marks: 1
starter: first-steps/fs_joining.py
hints:
  - 'Remember the spaces: `name + " lives in " + town + "."`'
tests:
  - id: joined
    type: io
    title: Prints one joined-up sentence
    inputs:
      - Sam
      - Swansea
    contains: Sam lives in Swansea.
    expected: For Sam and Swansea it should print "Sam lives in Swansea." with one space between the words and the full stop straight after the town.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
You can **join** pieces of text with `+`. This is called concatenation. Unlike a comma, `+` doesn't add spaces, so you add them yourself:

```python
first = "Sam"
print("Hello " + first + "!")     # Hello Sam!
```

You'll use `+` a lot later, to join a customer's details into one record before saving it.

**Your turn:** replace the `...` with one `print()` that uses `+` to show, for example:

```text
Sam lives in Swansea.
```
