---
id: pc-conventions
title: "Reading exam pseudocode"
section: A
type: choice
skill: pseudocode
stage: learn
marks: 6
hints:
  - "Use the table: each pseudocode line has a Python line that does the same job."
items:
  - id: not-equal
    ask: "In pseudocode, what does <> mean?"
    options: [Not equal to, Less than or greater than a range, Assignment]
    answer: Not equal to
    explain: "It's Python's !=."
  - id: for-count
    ask: "How many times does the loop run? for i = 1 to 5 … next i"
    options: ["4", "5", "6"]
    answer: "5"
    explain: "The end value is included: 1, 2, 3, 4, 5. (Python's range(1, 5) would stop at 4.)"
  - id: repeat-runs
    ask: "A repeat … until loop always runs at least…"
    options: [Zero times, Once, Twice]
    answer: Once
    explain: The check is at the end.
  - id: div
    ask: "What is 14 DIV 4?"
    options: ["3", "3.5", "2"]
    answer: "3"
    explain: "DIV is whole-number division, like Python's //."
  - id: mod
    ask: "What is 14 MOD 4?"
    options: ["3", "3.5", "2"]
    answer: "2"
    explain: "MOD is the remainder, like Python's %."
  - id: annotation
    ask: "Which of these is annotation in exam pseudocode?"
    options: ["{check the stock level}", "# check the stock level", "output \"check the stock level\""]
    answer: "{check the stock level}"
    explain: "In the exam's pseudocode, comments go in curly brackets."
---
Exam algorithms are written in **pseudocode**: not a real language, but close to one. Here's how it lines up with the Python you know.

| Pseudocode | Python |
| --- | --- |
| `declare total is integer` | (no need in Python) |
| `set total = 0` | `total = 0` |
| `input name` | `name = input()` |
| `output "Hello ", name` | `print("Hello", name)` |
| `if mark >= 50 then` … `else` … `end if` | `if mark >= 50:` … `else:` |
| `else if` | `elif` |
| `=` and `<>` in a condition | `==` and `!=` |
| `for i = 1 to 10` … `next i` | `for i in range(1, 11):` |
| `while x < 10` … `end while` | `while x < 10:` |
| `repeat` … `until x >= 10` | (no repeat in Python) |
| `AND`, `OR`, `NOT` | `and`, `or`, `not` |
| `DIV`, `MOD` | `//`, `%` |
| `{a comment}` | `# a comment` |
| `names[10] is string` | a list of 10 names |

You don't have to copy it exactly: the exam accepts any "recognised convention" that's clear. But using this style is safest, and indentation makes it far easier to follow.
