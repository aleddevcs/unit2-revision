---
id: da-heart-rate
title: "Complete the heart-rate design"
section: A
type: gaps
skill: algorithm-design
stage: guided
marks: 6
hints:
  - "The first input is before the loop, and the next one is at the end of the loop. So the while check always sees a fresh input."
  - "Below 100 means < 100. From 100 to 160 means up to and including 160."
choices:
  - while heartRate <> -1
  - repeat
  - if heartRate < 100 then
  - if heartRate <= 100 then
  - else if heartRate <= 160 then
  - else if heartRate < 160 then
  - set count = count + 1
  - set count = 0
  - 'output "Average: ", total / count'
  - 'output "Average: ", count / total'
text: |
  1  declare heartRate is integer
  2  declare total is integer
  3  declare count is integer
  4
  5  set total = 0
  6  set count = 0
  7  output "Heart rate (-1 to stop): "
  8  input heartRate
  9
  10 [[loop]]
  11     [[too-low]]
  12         output "speed up"
  13     [[in-range]]
  14         output "keep going"
  15     else
  16         output "slow down"
  17     end if
  18     set total = total + heartRate
  19     [[count]]
  20     output "Heart rate (-1 to stop): "
  21     input heartRate
  22 end while
  23
  24 if count > 0 then
  25     [[average]]
  26 end if
gaps:
  - id: loop
    label: Line 10
    answer: while heartRate <> -1
    explain: The loop ends with end while, and must stop at the rogue value.
  - id: too-low
    label: Line 11
    answer: if heartRate < 100 then
    explain: 100 itself is "keep going".
  - id: in-range
    label: Line 13
    answer: else if heartRate <= 160 then
    explain: 160 is still "keep going".
  - id: count
    label: Line 19
    answer: set count = count + 1
  - id: average
    label: Line 25
    answer: 'output "Average: ", total / count'
---
Here's a design for the heart-rate monitor from the last step:

> Repeatedly accept a heart rate until **-1** is entered. Below 100: *speed up*. From 100 to 160: *keep going*. Above 160: *slow down*. At the end, output the average heart rate.

Complete it. Notice the pattern: **input once before the loop, and again at the end of the loop**. That way the rogue value is checked by the `while` before it's ever used. It's worth learning: it works for almost every "until a rogue value" question.

Line 24 stops a divide-by-zero if -1 is typed straight away.
