---
id: tr-constructs
title: "Spot the constructs"
section: A
type: choice
skill: tracing
stage: guided
marks: 6
hints:
  - "Annotation is in curly brackets { } in exam pseudocode."
  - "A constant is declared with const and written in capitals. Its value never changes."
  - "A string literal is text in speech marks, written straight into the code."
items:
  - id: annotation
    ask: Which line is annotation?
    options: [Line 1, Line 2, Line 5, Line 8]
    answer: Line 1
    explain: Annotation explains the code to a person. The computer ignores it.
  - id: constant
    ask: Which line declares a constant?
    options: [Line 2, Line 3, Line 7, Line 8]
    answer: Line 2
    explain: Look for const. A constant is given its value once and never changes.
  - id: self-documenting
    ask: Which identifier is self-documenting?
    options: [i, totalCost]
    answer: totalCost
    explain: A self-documenting identifier says what it holds, so you don't need a comment to explain it.
  - id: string-literal
    ask: Which line contains a string literal?
    options: [Line 2, Line 5, Line 6, Line 11]
    answer: Line 5
    explain: A string literal is text in speech marks.
  - id: repetition
    ask: Which line starts repetition (a loop)?
    options: [Line 6, Line 7, Line 8, Line 11]
    answer: Line 8
    explain: Repetition means the same lines run more than once.
  - id: assignment
    ask: Which lines are assignments?
    options: [Line 3, Line 6, Line 7, Line 9]
    answer: [Line 7, Line 9]
    explain: An assignment puts a value into a variable with set … = …. Declaring a variable isn't an assignment.
---
Exam questions often show an algorithm and ask you to **identify** examples of programming ideas in it. Use this algorithm for every part.

```text
1  {works out the cost of a cinema trip}
2  const TICKETPRICE is real = 6.50
3  seats is integer
4  totalCost is real
5  output "How many seats?"
6  input seats
7  set totalCost = 0
8  for i = 1 to seats
9      set totalCost = totalCost + TICKETPRICE
10 next i
11 output totalCost
```

In the exam, give the line and say what it does, like *"Line 2: TICKETPRICE is a constant, so the price is set in one place and can't be changed by mistake."*
