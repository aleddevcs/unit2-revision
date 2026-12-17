---
id: tr-array-outputs
title: "Outputs from a 2D array"
section: A
type: gaps
skill: tracing
stage: partial
marks: 4
hints:
  - "First work out the whole array, like the last step. Then look up cost[zone, size]: the first index is the row (i), the second is the column."
  - "Row i = 2: cost[2,0] = 3 * 2.5 = 7.5 and cost[2,1] = 3 * 4 = 12."
text: |
  zone = 0, size = 1    Delivery cost: [[a]]
  zone = 2, size = 0    Delivery cost: [[b]]
  zone = 1, size = 1    Delivery cost: [[c]]
  zone = 2, size = 1    Delivery cost: [[d]]
gaps:
  - id: a
    label: zone 0, size 1
    answer: "4"
    explain: "Row 0, column 1: (0 + 1) * 4."
  - id: b
    label: zone 2, size 0
    answer: "7.5"
    explain: "Row 2, column 0. The row comes first."
  - id: c
    label: zone 1, size 1
    answer: "8"
  - id: d
    label: zone 2, size 1
    answer: "12"
---
A courier works out delivery costs with this algorithm.

```text
1  cost[3,2] is real
2  zone is integer
3  size is integer
4
5  for i = 0 to 2
6      cost[i,0] = (i + 1) * 2.5
7      cost[i,1] = (i + 1) * 4
8  next i
9
10 input zone
11 input size
12 output "Delivery cost: ", cost[zone, size]
```

Exam questions often ask what the algorithm outputs for some inputs. Write down the whole array first (it isn't marked here, but it's how you'll get these right), then give the output for each pair of inputs.
