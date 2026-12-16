---
id: noise-levels-algorithm
title: "Noise levels 4: the whole program"
section: B
type: code
skill: algorithms
stage: independent
marks: 10
files:
  - noise/lastReading.txt
hints:
  - "Translate one line of the algorithm at a time. `set` becomes `=`, `output` becomes `print()`, and `while ... end while` becomes a `while` loop with the lines inside indented."
  - "classify() is the if / else if / else part: `if reading < 55`, then `elif reading <= 85`, then `else`."
  - "get_reading() is the validation loop from step 2: check for -1 first, then isdigit(), then the range."
  - "Only save the last reading if at least one reading was typed. If the first thing typed is -1, the file should keep its old value."
tests:
  - id: classifies
    type: function
    title: classify() puts readings in the right band
    function: classify
    cases:
      - args: [40]
        returns: Quiet
      - args: [54]
        returns: Quiet
      - args: [55]
        returns: Moderate
        explain: 55 is the start of the Moderate band.
      - args: [85]
        returns: Moderate
        explain: 85 is still Moderate.
      - args: [86]
        returns: Loud
    expected: Below 55 is Quiet, 55 to 85 is Moderate, above 85 is Loud.
  - id: reading-check
    type: function
    title: get_reading() accepts 0 to 140, or -1 to stop
    function: get_reading
    cases:
      - inputs: ["70"]
        returns: 70
      - inputs: ["-1"]
        returns: -1
        explain: -1 is the stop value, so it must be accepted.
      - inputs: [loud, "150", "-5", "30"]
        returns: 30
        explain: loud isn't a number, 150 is above 140, and -5 isn't allowed (only -1 is), so all three should be rejected.
    expected: Readings must be a whole number from 0 to 140, or -1 to stop.
  - id: reading-loop
    type: static
    title: get_reading() uses a validation loop
    rule: validation-loop
    in: get_reading
    if-elif: true
    expected: Write get_reading() with valid = False, while valid == False, and an if/elif chain.
  - id: counts-bands
    type: io
    title: Counts each band until -1 is typed
    inputs: ["40", "60", "90", "70", "-1"]
    regex: "Quiet: 1\\s[\\s\\S]*Moderate: 2\\s[\\s\\S]*Loud: 1\\s"
    normalise: [collapse-spaces]
    expected: 'For 40, 60, 90 and 70 it should finish with "Quiet: 1", "Moderate: 2" and "Loud: 1", in that order.'
  - id: shows-each-band
    type: io
    title: Shows the band for each reading
    inputs: ["90", "-1"]
    contains: Loud
    expected: After a reading is typed, the program should show its band, so 90 shows Loud.
  - id: saves-last
    type: file
    title: Saves the last reading before -1
    inputs: ["40", "60", "90", "70", "-1"]
    file: lastReading.txt
    exact: "70"
    normalise: [trim]
    expected: The last reading typed before -1 was 70, so lastReading.txt should hold just 70.
  - id: keeps-last-if-none
    type: file
    title: Keeps the old value if no readings are typed
    inputs: ["-1"]
    file: lastReading.txt
    exact: "62"
    normalise: [trim]
    expected: If -1 is typed straight away there's no new reading, so lastReading.txt should still hold 62.
  - id: shows-last-first
    type: io
    title: Shows the last reading from the file when it starts
    inputs: ["-1"]
    contains: "Last reading: 62"
    normalise: [collapse-spaces]
    expected: 'When it starts, the program should read lastReading.txt and show "Last reading: 62".'
---
**This time you write the whole program, from an empty editor.** The algorithm below is given to you. Your job is to turn all of it into Python, including the parts you did in steps 1 to 3. The new part is the file: storing the last reading, and showing it next time.

In the exam, a question like this is worth around 10 marks. Plan which functions you need before you start typing.

### What the program does

It shows the last reading saved from the previous session. Then it takes readings in **decibels** until the stop value **-1** is typed, and shows the band for each one:

| Reading | Band |
| --- | --- |
| below 55 | Quiet |
| 55 to 85 | Moderate |
| above 85 | Loud |

At the end it shows how many readings were in each band, and saves the **last reading** to `lastReading.txt` for next time. A reading must be a whole number from 0 to 140 (or -1 to stop).

### The algorithm (given)

```text
01 declare quiet, moderate, loud, reading, last are integer
02 set quiet = 0
03 set moderate = 0
04 set loud = 0
05 set last = -1
06 output "Last reading: ", the reading stored in lastReading.txt
07 input reading  (whole number 0 to 140, or -1; ask again until valid)
08 while reading <> -1
09     if reading < 55 then
10         output "Quiet"
11         set quiet = quiet + 1
12     else if reading <= 85 then
13         output "Moderate"
14         set moderate = moderate + 1
15     else
16         output "Loud"
17         set loud = loud + 1
18     end if
19     set last = reading
20     input reading  (as line 07)
21 end while
22 output "Quiet: ", quiet, "Moderate: ", moderate, "Loud: ", loud
23 if last <> -1 then
24     store last in lastReading.txt, replacing the old value
25 end if
```

### What to write

| Write this | It does | From the algorithm |
| --- | --- | --- |
| `classify(reading)` | returns `"Quiet"`, `"Moderate"` or `"Loud"` | lines 09 to 18 (step 1) |
| `get_reading()` | asks until a valid reading is typed, and returns it as a number | line 07 (step 2) |
| `load_last()` | reads `lastReading.txt` and returns the number in it | line 06 |
| `save_last(reading)` | writes the reading to `lastReading.txt`, replacing what was there | line 24 |
| the main program | calls them in the order the algorithm gives | lines 01 to 25 (step 3, plus `last`) |

Use those function names, so the checks can test each part. Show the counts on separate lines, like `Quiet: 1`. The checks start with 62 stored in `lastReading.txt`.
