---
id: noise-classify
title: "Noise levels 1: classify a reading"
section: B
type: code
skill: algorithms
stage: guided
marks: 2
starter: noise/noise_classify.py
hints:
  - "`if reading < 55:` translates line 09. Line 12, `else if`, becomes `elif reading <= 85:`. Line 15, `else`, stays `else:`."
  - Inside each part, return the band, like `return "Quiet"`. A function gives its answer back with return, not print.
tests:
  - id: bands
    type: function
    title: Puts readings in the right band
    function: classify
    cases:
      - args: [40]
        returns: Quiet
      - args: [70]
        returns: Moderate
      - args: [100]
        returns: Loud
    expected: classify() should return "Quiet", "Moderate" or "Loud".
  - id: boundaries
    type: function
    title: Gets the boundaries right
    function: classify
    cases:
      - args: [54]
        returns: Quiet
      - args: [55]
        returns: Moderate
        explain: 55 is the start of the Moderate band.
      - args: [85]
        returns: Moderate
        explain: 85 is still Moderate, because line 12 says <= 85.
      - args: [86]
        returns: Loud
    expected: Below 55 is Quiet, 55 to 85 is Moderate, and above 85 is Loud.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the line with the ... gap.
---
A college is measuring noise in its corridors. In Section A, someone designed a program for it. Over these four steps, you'll turn that design into Python, one piece at a time.

This step is the part that decides which **band** a reading is in:

| Reading (decibels) | Band |
| --- | --- |
| below 55 | Quiet |
| 55 to 85 | Moderate |
| above 85 | Loud |

These are the lines of the algorithm to write. Turn them into a function `classify(reading)` that **returns** the band:

```text
09     if reading < 55 then
10         output "Quiet"
12     else if reading <= 85 then
13         output "Moderate"
15     else
16         output "Loud"
18     end if
```

(Lines 11, 14 and 17 count the readings. That comes in step 3.)
