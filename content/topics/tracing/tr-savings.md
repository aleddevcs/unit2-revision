---
id: tr-savings
title: "Exam-style: trace a subroutine"
section: A
type: grid
skill: tracing
stage: independent
marks: 6
columns: [week, saved, "saved >= target?"]
rows:
  - [1, "?8", "?No"]
  - [2, "?14", "?No"]
  - [3, "?23", "?No"]
  - [4, "?35", "?No"]
  - [5, "?50", "?Yes"]
---
Inside a savings app, this subroutine models how money builds up when you save a little more each week.

```text
1  Begin Subroutine savings()
2      declare week as integer
3      declare saved as integer
4      declare target as integer
5
6      set week = 0
7      set saved = 5
8      set target = 50
9
10     repeat
11         set week = week + 1
12         set saved = saved + week * 3
13         output week, saved
14     until saved >= target
15
16     output "Target reached in week ", week
17 End Subroutine
```

Complete the trace table to show the outputs, one row for each time round the loop. The last column is the check on line 14.

No hints for this one: treat it like the exam.
