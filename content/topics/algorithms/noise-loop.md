---
id: noise-loop
title: "Noise levels 3: loop until the stop value"
section: B
type: code
skill: algorithms
stage: partial
marks: 3
starter: noise/noise_loop.py
hints:
  - "Line 08 becomes `while reading != -1:`. Everything inside the loop is indented under it."
  - "Inside the loop: `band = classify(reading)`, then `print(band)`, then an if/elif/else that adds 1 to the right counter."
  - The last line inside the loop reads the next reading, `reading = get_reading()`. Without it, the loop never ends, because reading never changes.
tests:
  - id: counts-bands
    type: io
    title: Counts each band until -1 is typed
    inputs: ["40", "60", "90", "70", "-1"]
    regex: "Quiet: 1\\s[\\s\\S]*Moderate: 2\\s[\\s\\S]*Loud: 1\\s"
    normalise: [collapse-spaces]
    expected: 'For 40, 60, 90 and 70 it should finish with "Quiet: 1", "Moderate: 2" and "Loud: 1".'
  - id: shows-each-band
    type: io
    title: Shows the band for each reading
    inputs: ["90", "40", "-1"]
    regex: "Loud\\s[\\s\\S]*Quiet\\s[\\s\\S]*Quiet: 1"
    expected: After each reading the program should show its band, so 90 shows Loud and then 40 shows Quiet.
  - id: stop-not-counted
    type: io
    title: Doesn't count the stop value
    inputs: ["70", "-1"]
    regex: "Quiet: 0\\s[\\s\\S]*Moderate: 1\\s[\\s\\S]*Loud: 0"
    normalise: [collapse-spaces]
    expected: '-1 only stops the loop. It isn''t a reading, so it shouldn''t be counted as Quiet.'
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the line with the ... gap.
---
Now for the main part of the algorithm. `classify()` and `get_reading()` from the last two steps are done for you, and so are the counters and the first reading.

Fill in the gap with these lines:

```text
08 while reading <> -1
09     (find the band, as classify() does)
       output the band
11/14/17   add 1 to quiet, moderate or loud
20     input reading
21 end while
```

The loop keeps going until the stop value -1 is typed. Notice line 20: the **next** reading is read at the **end** of the loop, just before it goes round again. That way, the `while` checks every reading before it's used, and -1 is never counted.

Try it with **Run**: type a few readings, then -1.
