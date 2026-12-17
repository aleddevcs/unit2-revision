---
id: fc-linear-search
title: "Exam-style: a linear search flowchart"
section: A
type: flowchart
skill: flowcharts
stage: independent
marks: 7
cases:
  - id: found
    title: Searching for Dafydd (at position 3)
    set: { names: [Amir, Beth, Cerys, Dafydd, Elin, Ffion, Gareth, Huw] }
    inputs: [Dafydd]
    outputs: ["3"]
    not: [Not Found]
  - id: first
    title: Searching for Amir (the first name)
    set: { names: [Amir, Beth, Cerys, Dafydd, Elin, Ffion, Gareth, Huw] }
    inputs: [Amir]
    outputs: ["0"]
    not: [Not Found]
    explain: The first position is 0.
  - id: last
    title: Searching for Huw (the last name)
    set: { names: [Amir, Beth, Cerys, Dafydd, Elin, Ffion, Gareth, Huw] }
    inputs: [Huw]
    outputs: ["7"]
    not: [Not Found]
    explain: Does the search check position 7 before giving up?
  - id: missing
    title: Searching for Zak (not in the list)
    set: { names: [Amir, Beth, Cerys, Dafydd, Elin, Ffion, Gareth, Huw] }
    inputs: [Zak]
    outputs: [Not Found]
    explain: The search has to stop after position 7, the last one. There's no names[8].
  - id: stops
    title: Searching for Beth when she's in the list twice
    set: { names: [Amir, Beth, Cerys, Dafydd, Elin, Beth, Gareth, Huw] }
    inputs: [Beth]
    outputs: ["1"]
    not: ["5", Not Found]
    explain: Once it's found, the search should stop.
---
A school stores the names of a team in an array called **names**, with 8 names at positions 0 to 7:

| 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Amir | Beth | Cerys | Dafydd | Elin | Ffion | Gareth | Huw |

Draw a flowchart for a **linear search** that:

- inputs a name to search for,
- checks each position in turn, starting from 0,
- outputs the **position** where the name is found, and stops searching,
- outputs **Not Found** if the name isn't in the array.

The array is already set up: you don't need to input the names. Treat it like the exam: no hints. The site runs your chart on five searches, including the first name, the last name and one that isn't there.

**Using the builder:** pick a shape with the **Add** buttons. It goes under the shape you've selected, joined by an arrow. Click a shape (or Tab to it) to write in it and choose where its arrows go. Drag shapes to move them, or use the arrow keys. To draw an arrow with the mouse, drag from the dot under a shape onto another shape.
