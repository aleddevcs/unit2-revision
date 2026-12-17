---
id: pc-linear-search
title: "Complete a linear search"
section: A
type: gaps
skill: pseudocode
stage: partial
marks: 5
hints:
  - "A linear search checks every item in turn, from position 0."
  - "There are 50 names, at positions 0 to 49. Stop when it's found, or when you've gone past the last one."
choices:
  - set found = FALSE
  - set found = TRUE
  - if names[position] = searchName then
  - if names[position] <> searchName then
  - set position = position + 1
  - set position = position - 1
  - until (found = TRUE) OR (position > 49)
  - until (found = TRUE) OR (position > 50)
  - until found = TRUE
  - output "Not Found"
  - output position
text: |
  1  names[50] is string
  2  declare searchName is string
  3  declare position is integer
  4  declare found is Boolean
  5
  6  set position = 0
  7  [[init-found]]
  8  input searchName
  9
  10 repeat
  11     [[compare]]
  12         set found = TRUE
  13         output "Found at position ", position
  14     else
  15         [[next]]
  16     end if
  17 [[stop]]
  18
  19 if found = FALSE then
  20     [[not-found]]
  21 end if
gaps:
  - id: init-found
    label: Line 7
    answer: set found = FALSE
    explain: Nothing has been found before the search starts.
  - id: compare
    label: Line 11
    answer: if names[position] = searchName then
  - id: next
    label: Line 15
    answer: set position = position + 1
    explain: Move on to the next item.
  - id: stop
    label: Line 17
    answer: until (found = TRUE) OR (position > 49)
    explain: The last position is 49. And what if the name isn't there at all?
  - id: not-found
    label: Line 20
    answer: output "Not Found"
---
A **linear search** checks each item in a list in turn until it finds the one it wants. The first papers asked for this as a flowchart (you'll build one later). Here it's in pseudocode.

The algorithm should output the position where the name was found, or **Not Found** if it isn't in the list. Complete it.
