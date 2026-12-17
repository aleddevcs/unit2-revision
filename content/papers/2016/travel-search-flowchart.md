---
id: travel-search-flowchart
title: "Travel agency: search flowchart"
section: A
type: flowchart
skill: flowcharts
stage: exam
marks: 6
paper: 2016
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2016, Section A Q3
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
cases:
  - id: found
    title: "Searching for Cruise (at position 3)"
    set: {"types":["Beach","Ski","Family","Cruise","Luxury","City","Camping","Safari"]}
    inputs: ["Cruise"]
    outputs: ["3"]
    not: ["Not Found"]
  - id: first
    title: "Searching for Beach (the first item)"
    set: {"types":["Beach","Ski","Family","Cruise","Luxury","City","Camping","Safari"]}
    inputs: ["Beach"]
    outputs: ["0"]
    not: ["Not Found"]
    explain: "The first position is 0."
  - id: last
    title: "Searching for Safari (the last item)"
    set: {"types":["Beach","Ski","Family","Cruise","Luxury","City","Camping","Safari"]}
    inputs: ["Safari"]
    outputs: ["7"]
    not: ["Not Found"]
    explain: "Does the search check position 7 before giving up?"
  - id: missing
    title: "Searching for Golf (not in the list)"
    set: {"types":["Beach","Ski","Family","Cruise","Luxury","City","Camping","Safari"]}
    inputs: ["Golf"]
    outputs: ["Not Found"]
    explain: "The search has to stop after position 7. There's no types[8]."
---
**Question 3.** Draw a flowchart that searches for a particular kind of holiday, for example a cruise.

The kinds of holiday are in an array called **types**, at positions 0 to 7:

| 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Beach | Ski | Family | Cruise | Luxury | City | Camping | Safari |

Input the kind of holiday to search for. If it's found, output its position in the array. If not, output **Not Found**.

In the real exam you can write pseudocode or draw a flowchart. Here, build a flowchart so the site can test it: pick shapes with the **Add** buttons, click a shape to write in it, and choose where its arrows go.
