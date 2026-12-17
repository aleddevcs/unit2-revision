---
id: balloon-constructs
title: "Balloon trips: spot the constructs"
section: A
type: choice
skill: tracing
stage: exam
marks: 8
paper: 2023
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2023, Section A Q4
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
items:
  - id: constant
    ask: Which line declares a constant?
    options: [Line 2, Line 1, Line 18]
    answer: Line 2
  - id: local
    ask: Which line declares a local variable?
    options: [Line 18, Line 1, Line 2]
    answer: Line 18
    explain: passengers only exists inside the main program.
  - id: global
    ask: Which line declares a global variable?
    options: [Line 1, Line 18, Line 19]
    answer: Line 1
    explain: The array is declared outside every subroutine, so the whole algorithm can use it.
  - id: self-documenting
    ask: Which is a self-documenting identifier?
    options: [AVERAGEWEIGHT, i, "load[i,0]"]
    answer: AVERAGEWEIGHT
  - id: annotation
    ask: Which line is annotation?
    options: [Line 3, Line 20, Line 24]
    answer: Line 3
  - id: calling
    ask: Which line calls a subroutine?
    options: [Line 22, Line 5, Line 15]
    answer: Line 22
  - id: parameter
    ask: What is passed to fillLoad as a parameter?
    options: [passengers, done, TRUE]
    answer: passengers
  - id: return
    ask: Which line returns a value?
    options: [Line 11, Line 22, Line 24]
    answer: Line 11
---
**Question 4(b).** Here's the algorithm from question 4(a) again.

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

Find an example of each construct. In the real exam you'd also describe each one's job in the algorithm, so think about that as you go: what does a constant do here, and why is `passengers` local?
