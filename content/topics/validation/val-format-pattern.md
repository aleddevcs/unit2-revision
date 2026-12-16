---
id: val-format-pattern
title: "Format check: a letter then digits"
section: B
type: code
skill: validation
stage: learn
marks: 1
starter: validation/val_format_pattern.py
hints:
  - "`member_id[0]` is the first character and `member_id[1:]` is the rest."
  - "Wrong if the first isn't a letter **or** the rest aren't digits: `not member_id[0].isalpha() or not member_id[1:].isdigit()`."
tests:
  - id: accepts-id
    type: io
    title: Accepts a letter then 4 digits
    inputs:
      - C1234
    contains: "Member ID saved: C1234"
    expected: C1234 is a letter followed by 4 digits.
  - id: rejects-digit-first
    type: io
    title: Rejects an ID that starts with a digit
    inputs:
      - "12345"
      - C1234
    regex: "Member ID \\(like C1234\\): (?!Member ID \\(like C1234\\): )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Member ID \\(like C1234\\): [\\s\\S]*Member ID saved: C1234"
    expected: 12345 doesn't start with a letter, so it should be rejected.
  - id: rejects-letter-later
    type: io
    title: Rejects letters after the first character
    inputs:
      - CA234
      - C1234
    regex: "Member ID \\(like C1234\\): (?!Member ID \\(like C1234\\): )[^\\n]*\\S[^\\n]*\\n[\\s\\S]*Member ID \\(like C1234\\): [\\s\\S]*Member ID saved: C1234"
    expected: CA234 has a letter where a digit should be.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
Codes often have a set pattern, like a **letter followed by 4 digits** (`C1234`). You can look at parts of a piece of text by their position, counting from **0**:

```python
code = "C1234"
code[0]      # "C"     the first character
code[1:]     # "1234"  from position 1 to the end
```

So the format check is: the first character must be a letter, **and** the rest must be digits. It's wrong if either part is wrong:

```python
elif not member_id[0].isalpha() or not member_id[1:].isdigit():
```

The length check comes first, so `member_id[0]` always exists.

**Your turn:** replace the `...` with the format check. You'll use positions like `[0:10]` again when you read records back from a file.
