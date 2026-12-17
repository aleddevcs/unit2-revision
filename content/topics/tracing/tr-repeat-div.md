---
id: tr-repeat-div
title: "repeat … until, and DIV"
section: A
type: grid
skill: tracing
stage: guided
marks: 4
hints:
  - "DIV divides and throws away anything after the decimal point: 7 DIV 2 is 3, not 3.5."
  - "The check happens at the end, after the output. Stop once number is less than 3."
columns: [steps, number, "number < 3?"]
rows:
  - [1, "?20", "?No"]
  - [2, "?10", "?No"]
  - [3, "?5", "?No"]
  - [4, "?2", "?Yes"]
explain:
  number: "DIV gives a whole number: halve it and drop anything after the decimal point."
  "number < 3?": "Compare the new value of number with 3. The loop stops when the answer is Yes."
---
Two more things you'll see in exam algorithms:

- **`repeat` … `until`** runs the lines inside, *then* checks the condition at the end. If it's true, the loop stops. So it always runs at least once.
- **`DIV`** is whole-number division: `17 DIV 5` is 3. (**`MOD`** gives the remainder: `17 MOD 5` is 2.)

```text
1  declare number as integer
2  declare steps as integer
3
4  set number = 40
5  set steps = 0
6  repeat
7      set number = number DIV 2
8      set steps = steps + 1
9      output steps, number
10 until number < 3
```

Complete the trace table: one row each time round the loop. The last column is the check on line 10: write **Yes** or **No**.
