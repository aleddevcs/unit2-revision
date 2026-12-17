---
id: pc-range-search
title: "Search between two values"
section: A
type: gaps
skill: pseudocode
stage: partial
marks: 5
hints:
  - "The price is in column 1. Column 0 is the event ID."
  - "A price is in the range only if it's at least the lowest AND at most the highest."
choices:
  - for i = 0 to 19
  - for i = 1 to 20
  - if events[i,1] >= lowest AND events[i,1] <= highest then
  - if events[i,1] >= lowest OR events[i,1] <= highest then
  - if events[i,0] >= lowest AND events[i,0] <= highest then
  - set found = TRUE
  - set found = FALSE
  - if found = FALSE then
  - if found = TRUE then
text: |
  1  events[20,2] is integer   {column 0: event ID, column 1: price}
  2  declare lowest is integer
  3  declare highest is integer
  4  declare found is Boolean
  5
  6  set found = FALSE
  7  output "Lowest price?"
  8  input lowest
  9  output "Highest price?"
  10 input highest
  11
  12 [[loop]]
  13     [[condition]]
  14         [[set-found]]
  15         output "Event: ", events[i,0]
  16         output "Price £", events[i,1]
  17     end if
  18 next i
  19
  20 [[check]]
  21     output "No events found"
  22 end if
gaps:
  - id: loop
    label: Line 12
    answer: for i = 0 to 19
    explain: 20 rows, numbered from 0.
  - id: condition
    label: Line 13
    answer: if events[i,1] >= lowest AND events[i,1] <= highest then
    explain: Use the price column, and both limits must be true.
  - id: set-found
    label: Line 14
    answer: set found = TRUE
  - id: check
    label: Line 20
    answer: if found = FALSE then
    explain: Only say none were found if found never became TRUE.
---
A theatre stores its events in a 2D array: the event ID in column 0 and the ticket price in column 1. A customer enters the lowest and highest price they'll pay.

The algorithm should output **every** event in that price range, or **No events found** if there aren't any. This kind of "search between two values" came up in the first paper.

Complete it. The condition (line 13) is worth 2 marks: one for the right column, one for combining the two limits properly.
