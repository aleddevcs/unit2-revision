---
id: fish-salt-trace
title: "Tropical fish: trace the salt algorithm"
section: A
type: grid
skill: tracing
stage: exam
marks: 8
paper: 2025
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2025, Section A Q4
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
columns: [iteration, time, targetSalt]
rows:
  - [1, "?2", "?3"]
  - [2, "?1", "?4"]
  - [3, "?3", "?7"]
  - [4, "?4", "?11"]
explain:
  time: "Line 13: time is set to a, before a changes."
  targetSalt: "Line 15: a + b. Then a takes b's value and b takes targetSalt's."
---
**Question 4(a).** The shop can only add so much salt to each tank. To model how salt levels might rise, it has this algorithm:

```text
1  Begin Subroutine salt()
2      declare a as integer
3      declare b as integer
4      declare time as integer
5      declare targetSalt as integer
6      declare iteration as integer
7      set time = 0
8      set a = 2
9      set b = 1
10     set iteration = 1
11     repeat
12         output iteration
13         set time = a
14         output time
15         targetSalt = a + b
16         output targetSalt
17         set a = b
18         set b = targetSalt
19         set iteration = iteration + 1
20     until iteration = 5
21 End Subroutine
```

Complete the table to show what the algorithm outputs.
