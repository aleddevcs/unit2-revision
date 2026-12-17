---
id: balloon-trace
title: "Balloon trips: complete the array"
section: A
type: grid
skill: tracing
stage: exam
marks: 8
paper: 2023
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2023, Section A Q4
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
columns: [i, "load[i,0]", "load[i,1]"]
rows:
  - [0, "?1", "?85"]
  - [1, "?2", "?170"]
  - [2, "?3", "?255"]
  - [3, "?4", "?340"]
explain:
  "load[i,0]": "Line 7: i + 1, so the first row holds 1, not 0."
  "load[i,1]": "Line 8: (i + 1) times 85."
---
**Question 4(a).** The balloon company uses this algorithm to work out the weight of the passengers on the next trip.

```text
1  declare load[4,2] is integer
2  declare constant AVERAGEWEIGHT = 85
3  {average weight of a passenger, in kg}
4
5  subroutine fillLoad(passengers)
6      for i = 0 to passengers - 1
7          load[i,0] = i + 1
8          load[i,1] = (i + 1) * AVERAGEWEIGHT
9      next i
10     if passengers > 0 then
11         return TRUE
12     else
13         return FALSE
14     end if
15 end subroutine
16
17 startMainProg
18     declare passengers is integer
19     declare done is Boolean
20     output "How many passengers?"
21     input passengers
22     done = fillLoad(passengers)
23     if done = TRUE then
24         output "Load worked out"
25     end if
26 endMainProg
```

Complete the table to show what's in the array `load` when **4** is input for the number of passengers.
