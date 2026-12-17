---
id: pet-rescue-distance
title: "Pet rescue: complete the array"
section: A
type: grid
skill: tracing
stage: exam
marks: 8
paper: 2024
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2024, Section A Q4
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
columns: [i, "distance[i,0]", "distance[i,1]"]
rows:
  - [0, "?1.25", "?2.1"]
  - [1, "?2.5", "?4.2"]
  - [2, "?3.75", "?6.3"]
  - [3, "?5", "?8.4"]
explain:
  "distance[i,0]": "Line 12: (i + 1) times 1.25."
  "distance[i,1]": "Line 13: (i + 1) times 2.1."
---
The charity uses an algorithm to work out how far a lost pet might have travelled before being found. It depends on the pet's species and size, and tells the charity how far away to advertise.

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

**Question 4(a).** Complete the table to show what's in the array `distance` after lines 11 to 14.
