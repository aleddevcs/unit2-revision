---
id: leisure-bookings
title: Class bookings
section: B
type: code
skill: file-handling
stage: exam
marks: 5
starter: leisure/classes.py
files:
  - leisure/bookings.txt
tests:
  - id: saves-booking
    type: file
    title: Saves the booking to bookings.txt
    inputs: [M200, Yoga]
    file: bookings.txt
    regex: "^M200,Yoga$"
    expected: There should be a new line in bookings.txt reading M200,Yoga.
    hint: Write the member ID, a comma, the class name and a new line ("\n").
  - id: save-uses-with
    type: static
    title: Opens the file with "with open"
    rule: with-open
    in: save_booking
    expected: save_booking() should open bookings.txt using with open(...).
  - id: counts-class
    type: function
    title: Counts only the bookings for the class asked for
    function: count_bookings
    cases:
      - args: [Spin]
        returns: 2
      - args: [Swim]
        returns: 1
      - args: [Pilates]
        returns: 0
        explain: Nobody has booked Pilates, so the count should be 0.
    expected: count_bookings() should return how many lines in the file are for that class.
    hint: The class name is the second field, fields[1].
  - id: shows-count
    type: io
    title: Shows the number of bookings for the class
    inputs: [M200, Spin]
    contains: "Bookings for Spin: 3"
    normalise: [collapse-spaces]
    expected: 'The file has 2 Spin bookings and you added 1, so it should say "Bookings for Spin: 3".'
  - id: keeps-starter
    type: starter-intact
    title: Keeps the lines you were given
    expected: Fill in the gaps without changing or removing the lines you were given.
---
A leisure centre keeps its class bookings in `bookings.txt`. Each line is one booking: the member's ID and the class name, separated by a comma, for example `M101,Spin`.

The program `classes.py` asks for a member ID and a class, saves the booking, and shows how many bookings that class has. Three parts are missing, each marked with `...`. Complete them:

1. In `save_booking()`, add the booking to the end of `bookings.txt`, keeping the records that are already there.
2. In `count_bookings()`, add one to `count` for each booking for `class_name`.
3. On the last line, show the number of bookings for the class.
