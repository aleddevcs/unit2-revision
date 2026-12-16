---
id: rec-slice
title: "Getting fields back: slicing"
section: B
type: code
skill: file-handling
stage: learn
marks: 1
starter: records/rec_slice.py
files:
  - records/rec-slice/customers.txt
hints:
  - "The first name starts at 20 and is 25 wide, so it ends at 45: `line[20:45].strip()`."
tests:
  - id: first-names
    type: io
    title: Gets each customer's first name
    regex: ^1001 Mrs Ffion$[\s\S]*^1003 Mr Bartholomew$
    expected: It should show "1001 Mrs Ffion" and "1003 Mr Bartholomew", with no spaces after the names.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
Every record has its fields in the same places, so you can cut each one out by its position. This is called **slicing**:

```python
line[0:10]      # characters 0 to 9: the customer ID
line[10:20]     # characters 10 to 19: the title
```

The first number is where to **start**, and the second is where to **stop** (it isn't included). Add each width to get the next start:

| Field | Width | Slice |
| --- | --- | --- |
| Customer ID | 10 | `line[0:10]` |
| Title | 10 | `line[10:20]` |
| First name | 25 | `line[20:45]` |
| Surname | 25 | `line[45:70]` |
| Postcode | 8 | `line[70:78]` |

`.strip()` removes the padding spaces that `ljust` added.

**Your turn:** replace the `...` to get the first name.
