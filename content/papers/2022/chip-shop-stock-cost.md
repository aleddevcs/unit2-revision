---
id: chip-shop-stock-cost
title: "Chip shop: complete the array"
section: A
type: grid
skill: tracing
stage: exam
marks: 8
paper: 2022
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2022, Section A Q4
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
columns: [i, "stockCost[i,0]", "stockCost[i,1]"]
rows:
  - [0, "?1", "?5.75"]
  - [1, "?2", "?11.5"]
  - [2, "?3", "?17.25"]
  - [3, "?4", "?23"]
explain:
  "stockCost[i,0]": "Line 5: i + 1."
  "stockCost[i,1]": "Line 6: 5.0 × ((i + 1) × 1.15)."
---
**Question 4(a).** The shop uses this algorithm to work out stock costs from the purchase cost.

```text
1  stockCost[4,2] is real   {the array}
2  costOfPurchase is real
3  input costOfPurchase
4  for i = 0 to 3
5      stockCost[i,0] = i + 1
6      stockCost[i,1] = costOfPurchase * ((i + 1) * 1.15)
7  next i
```

Complete the table to show what's in `stockCost` when **5.0** is input.
