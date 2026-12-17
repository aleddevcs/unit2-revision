---
id: tr-loop-total
title: "Your first trace table"
section: A
type: grid
skill: tracing
stage: learn
marks: 4
hints:
  - "Each time round the loop, use the total from the row above, not 0."
  - "Row 2: count is 2, so total = 2 + 2 * 2 = 6. Do the multiplication first."
columns: [count, total, output]
rows:
  - [1, "?2", "?2"]
  - [2, "?6", "?6"]
  - [3, "?12", "?12"]
  - [4, "?20", "?20"]
explain:
  total: "total keeps its value between loops: add count * 2 to the total from the row above."
---
A **trace table** shows what each variable holds as an algorithm runs. You work through it one line at a time, like the computer would. Exam algorithms are written in **pseudocode**: a kind of code that isn't any real language, so anyone can read it.

```text
1  declare total as integer
2  declare count as integer
3
4  set total = 0
5  for count = 1 to 4
6      set total = total + count * 2
7      output total
8  next count
```

How to read it:

- `declare total as integer` makes a variable called `total` that holds whole numbers.
- `set total = 0` puts 0 in it. This is **assignment**.
- `for count = 1 to 4` … `next count` repeats the indented lines with `count` as 1, then 2, 3 and 4.

Fill in one row for each time round the loop. The first row has been worked out for you below so you can see how: `count` is 1, so `total = 0 + 1 * 2 = 2`, and line 7 outputs 2.

Fill in all the blank cells, including row 1, then press **Check**.
