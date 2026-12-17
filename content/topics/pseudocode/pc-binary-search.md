---
id: pc-binary-search
title: "Complete a binary search"
section: A
type: gaps
skill: pseudocode
stage: partial
marks: 6
hints:
  - "A binary search looks at the middle item, then throws away the half that can't contain the target."
  - "If the target is smaller than the middle item, it must be in the lower half, so move high down."
  - "The loop must stop when the item is found, or when low and high cross over (it isn't there)."
choices:
  - found is Boolean
  - found is integer
  - if target = scores[middle] then
  - if target > scores[middle] then
  - set high = middle - 1
  - set high = middle + 1
  - set low = middle + 1
  - set low = middle - 1
  - until (found = TRUE) OR (low > high)
  - until found = TRUE
  - if found = FALSE then
text: |
  1  scores[100] is integer   {sorted, lowest first}
  2  low is integer
  3  high is integer
  4  middle is integer
  5  [[declare-found]]
  6  target is integer
  7
  8  set low = 0
  9  set high = 99
  10 set found = FALSE
  11 input target
  12
  13 repeat
  14     set middle = (low + high) DIV 2
  15     [[check-equal]]
  16         set found = TRUE
  17         output "Found at position ", middle
  18     else if target < scores[middle] then
  19         [[move-high]]
  20     else
  21         [[move-low]]
  22     end if
  23 [[until-line]]
  24
  25 [[if-not-found]]
  26     output "Not found"
  27 end if
gaps:
  - id: declare-found
    label: Line 5
    answer: found is Boolean
    explain: found only ever holds TRUE or FALSE.
  - id: check-equal
    label: Line 15
    answer: if target = scores[middle] then
    explain: Line 16 says it's been found, so this line checks for a match.
  - id: move-high
    label: Line 19
    answer: set high = middle - 1
    explain: The target is smaller, so it's below the middle. The middle item has been checked already.
  - id: move-low
    label: Line 21
    answer: set low = middle + 1
    explain: The target is bigger, so it's above the middle.
  - id: until-line
    label: Line 23
    answer: until (found = TRUE) OR (low > high)
    explain: What happens if the target isn't in the array? The loop still has to stop.
  - id: if-not-found
    label: Line 25
    answer: if found = FALSE then
    explain: Only say "Not found" if the search didn't find it.
---
A **binary search** finds an item in a **sorted** array by checking the middle item and halving the part left to search each time. It comes up often, and you may be asked to complete one from a list of lines.

Pick the right line for each gap. Some lines in the list are there to catch you out.
