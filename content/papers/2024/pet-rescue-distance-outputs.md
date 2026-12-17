---
id: pet-rescue-distance-outputs
title: "Pet rescue: the outputs"
section: A
type: gaps
skill: tracing
stage: exam
marks: 4
paper: 2024
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2024, Section A Q4
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
text: |
  (i)   species = 0, sizeOfPet = 1    Expected distance (km): [[out-1]]
  (ii)  species = 0, sizeOfPet = 3    Expected distance (km): [[out-2]]
  (iii) species = 1, sizeOfPet = 0    Expected distance (km): [[out-3]]
  (iv)  species = 1, sizeOfPet = 2    Expected distance (km): [[out-4]]
gaps:
  - id: out-1
    label: "(i)"
    answer: "2.5"
    explain: "Line 16 looks up distance[sizeOfPet, species]: row 1, column 0."
  - id: out-2
    label: "(ii)"
    answer: "5"
  - id: out-3
    label: "(iii)"
    answer: "2.1"
    explain: "Row 0, column 1."
  - id: out-4
    label: "(iv)"
    answer: "6.3"
---
**Question 4(b).** Using your table from 4(a), give the output of the algorithm for each of these inputs.

```text
1  distance[4,2] is real
2  species is integer
3  sizeOfPet is integer
4  expectedDistance is real
5
6  output "Species code (0 = cat, 1 = dog)?"
7  input species
8  output "Size code (0 to 3)?"
9  input sizeOfPet
10
11 for i = 0 to 3
12     distance[i,0] = (i + 1) * 1.25
13     distance[i,1] = (i + 1) * 2.1
14 next i
15
16 expectedDistance = distance[sizeOfPet, species]
17 output "Expected distance (km): ", expectedDistance
```
