---
id: chip-shop-binary-search
title: "Chip shop: complete a binary search"
section: A
type: gaps
skill: pseudocode
stage: exam
marks: 8
paper: 2022
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2022, Section A Q4
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
choices:
  - last is integer
  - last is Boolean
  - found is Boolean
  - set found = FALSE
  - set found = TRUE
  - if target = prices[mid] then
  - if target > prices[mid] then
  - set first = mid + 1
  - set first = mid - 1
  - until (found = TRUE) OR (last < first)
  - until found = TRUE
  - if found = FALSE then
text: |
  1  prices[200] is real   {sorted, lowest first}
  2  first is integer
  3  [[declare-last]]
  4  mid is integer
  5  [[declare-found]]
  6  target is real
  7
  8  set first = 0
  9  set last = 199
  10 [[set-found]]
  11 input target
  12
  13 repeat
  14     set mid = (first + last) DIV 2
  15     [[check-equal]]
  16         set found = TRUE
  17         output "Found at position ", mid
  18     end if
  19     [[check-greater]]
  20         [[move-first]]
  21     end if
  22     if target < prices[mid] then
  23         set last = mid - 1
  24     end if
  25 [[until-line]]
  26
  27 [[if-not-found]]
  28     output "Not found"
  29 end if
gaps:
  - id: declare-last
    label: Line 3
    answer: last is integer
    explain: last holds a position in the array, like first.
  - id: declare-found
    label: Line 5
    answer: found is Boolean
  - id: set-found
    label: Line 10
    answer: set found = FALSE
    explain: Nothing has been found before the search starts.
  - id: check-equal
    label: Line 15
    answer: if target = prices[mid] then
  - id: check-greater
    label: Line 19
    answer: if target > prices[mid] then
    explain: Line 22 handles smaller, so this handles bigger.
  - id: move-first
    label: Line 20
    answer: set first = mid + 1
    explain: The target is bigger, so it must be above the middle.
  - id: until-line
    label: Line 25
    answer: until (found = TRUE) OR (last < first)
    explain: Stop when it's found, or when there's nothing left to search.
  - id: if-not-found
    label: Line 27
    answer: if found = FALSE then
---
**Question 4(b).** The shop wants to search a sorted array of prices with a binary search. Some lines are missing.

Complete the algorithm by choosing the right line for each gap.
