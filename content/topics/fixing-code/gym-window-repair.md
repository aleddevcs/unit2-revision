---
id: gym-window-repair
title: "Gym bookings: repair the window program"
section: B
type: code
skill: fixing-code
stage: partial
marks: 5
starter: gym/classes_window.py
files:
  - gym/classBookings.txt
hints:
  - Try each button first, and compare what happens with what the comments say should happen. Look in "Files after the run" to see the file.
  - "Part 1: `\"w\"` wipes the file each time. `\"a\"` adds to the end. Each record also needs `\"\\n\"` at the end so the next one starts on a new line."
  - "Part 2: `fields[1]` is the class name. Only add one when it matches `class_name`."
  - "Part 3: to finish with the last line, set `last` every time round the loop, not just the first time."
tests:
  - id: keeps-old-bookings
    type: file
    title: Saving keeps the bookings already in the file
    steps:
      - type: G200
        into: Member ID
      - type: Yoga
        into: Class
      - click: Save
    file: classBookings.txt
    regex: "^G101,Spin$"
    expected: After saving, the first booking (G101,Spin) should still be in the file.
  - id: saves-on-own-line
    type: file
    title: Each booking is saved on its own line
    steps:
      - type: G200
        into: Member ID
      - type: Yoga
        into: Class
      - click: Save
      - type: G201
        into: Member ID
      - type: Swim
        into: Class
      - click: Save
    file: classBookings.txt
    regex: "^G200,Yoga\\nG201,Swim\\n"
    expected: Two bookings saved one after the other should be on separate lines, G200,Yoga then G201,Swim, each ending with a new line.
  - id: counts-one-class
    type: message
    title: Count only counts the class typed in
    steps:
      - type: Spin
        into: Class
      - click: Count
    contains: "Spin: 2 booked"
    expected: 'The file has 2 Spin bookings, so Count should say "Spin: 2 booked".'
  - id: recalls-last
    type: message
    title: Recall last shows the newest booking
    steps:
      - click: Recall last
    contains: G103,Spin
    expected: The last line of the file is G103,Spin, so Recall last should show it.
---
A gym keeps its class bookings in `classBookings.txt`, one booking per line: the member ID and the class, separated by a comma.

The window program on the right has three buttons, and **each one is broken**. The broken parts are marked with `# BROKEN` comments that say what should happen.

1. **Save** should add the booking to the end of the file, on its own line, keeping the bookings already there.
2. **Count** should show how many bookings there are for the class typed in.
3. **Recall last** should show the newest booking: the last line of the file.

Press **Run** and try each button before you change anything. This is the kind of question that has come up in recent exams: read the code carefully, and change only what you need to.
