---
id: pc-from-python
title: "From Python to pseudocode"
section: A
type: gaps
skill: pseudocode
stage: guided
marks: 5
hints:
  - "Python's while valid == False loop becomes repeat … until valid = TRUE."
  - "elif becomes else if … then."
choices:
  - declare valid is Boolean
  - declare valid is integer
  - repeat
  - while valid = TRUE
  - input age
  - output age
  - else if age > 18 then
  - else if age >= 18 then
  - set valid = TRUE
  - set valid = FALSE
text: |
  1  declare age is integer
  2  [[declare-valid]]
  3  set valid = FALSE
  4  [[loop-start]]
  5      output "Age (11 to 18): "
  6      [[input]]
  7      if age < 11 then
  8          output "Too young"
  9      [[elif]]
  10         output "Too old"
  11     else
  12         [[set-true]]
  13     end if
  14 until valid = TRUE
gaps:
  - id: declare-valid
    label: Line 2
    answer: declare valid is Boolean
    explain: valid only ever holds TRUE or FALSE.
  - id: loop-start
    label: Line 4
    answer: repeat
    explain: Line 14 ends with until, so the loop starts with repeat.
  - id: input
    label: Line 6
    answer: input age
  - id: elif
    label: Line 9
    answer: else if age > 18 then
    explain: 18 is allowed, so only more than 18 is too old.
  - id: set-true
    label: Line 12
    answer: set valid = TRUE
    explain: This is the valid case, so the loop can stop.
---
Here's a validation loop in the style you use in Section B:

```python
valid = False
while valid == False:
    age = int(input("Age (11 to 18): "))
    if age < 11:
        print("Too young")
    elif age > 18:
        print("Too old")
    else:
        valid = True
```

Complete the same algorithm in pseudocode. Being able to go both ways helps in both sections: in Section A you design in pseudocode, and in Section B you turn it into Python.
