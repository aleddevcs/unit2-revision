---
id: book-reviews-program
title: "Book club: write the whole program"
section: B
type: code
skill: new-programs
stage: independent
marks: 8
files:
  - books/reviews.txt
hints:
  - "Plan before you code: which functions do you need? For example add_review(), show_reviews() and main(), like Happy Hols."
  - Each detail gets its own valid = False loop, like the ones in the Validating input topic.
  - For the rating, check it's all digits before you use int(), then check the range.
  - 'show_reviews() opens the file with "r", then slices each line: the title is line[0:30], the author line[30:55] and the rating line[55:56].'
tests:
  - id: title-length
    type: file
    title: The title must be 1 to 30 characters
    inputs:
      - "1"
      - ""
      - The Curious Incident of the Dog in the Night-Time
      - Holes
      - Louis Sachar
      - "5"
      - "3"
    file: reviews.txt
    regex: ^Holes[,\s]*Louis Sachar[,\s]*5\s*$
    expected: A blank title and "The Curious Incident of the Dog in the Night-Time" (over 30 characters) should both be rejected and asked again.
  - id: author-length
    type: file
    title: The author must be 1 to 25 characters
    inputs:
      - "1"
      - Holes
      - ""
      - Someone With A Very Long Name Indeed
      - Louis Sachar
      - "5"
      - "3"
    file: reviews.txt
    regex: ^Holes[,\s]*Louis Sachar[,\s]*5\s*$
    expected: A blank author and "Someone With A Very Long Name Indeed" (over 25 characters) should both be rejected and asked again.
  - id: rating-check
    type: file
    title: The rating must be a whole number from 1 to 5
    inputs:
      - "1"
      - Holes
      - Louis Sachar
      - five
      - "0"
      - "6"
      - "5"
      - "3"
    file: reviews.txt
    regex: ^Holes[,\s]*Louis Sachar[,\s]*5\s*$
    expected: five isn't a number (a type check), and 0 and 6 are out of range, so all three should be rejected before 5 is accepted.
  - id: loops
    type: static
    title: The details are checked in validation loops
    rule: validation-loop
    expected: Use valid = False, then while valid == False:, so each detail is asked again until it's right.
  - id: saves-review
    type: file
    title: Saves the review as a new record, keeping the old ones
    inputs:
      - "1"
      - Holes
      - Louis Sachar
      - "5"
      - "3"
    file: reviews.txt
    regex: ^Wonder[,\s]*R J Palacio[,\s]*4\s*$\nHoles[,\s]*Louis Sachar[,\s]*5\s*$
    expected: "The Wonder review already in reviews.txt should still be there, with a new line for Holes, Louis Sachar, 5 after it: the title in 30 characters, the author in 25 and the rating in 1."
  - id: confirms
    type: io
    title: Tells the user the review is saved
    inputs:
      - "1"
      - Holes
      - Louis Sachar
      - "5"
      - "3"
    regex: saved|stored
    normalise:
      - ignore-case
    expected: After saving, the program should say the review has been saved.
  - id: shows-reviews
    type: io
    title: Option 2 shows every review on file
    inputs:
      - "1"
      - Holes
      - Louis Sachar
      - "5"
      - "2"
      - "3"
    regex: Wonder[\s\S]*Palacio[\s\S]*Holes[\s\S]*Sachar
    expected: "After adding Holes, option 2 should show both reviews: Wonder (already on file) and Holes."
  - id: menu
    type: io
    title: The menu repeats, and rejects other choices
    inputs:
      - "9"
      - "2"
      - "3"
    regex: invalid|not (a )?valid|choose 1|try again[\s\S]*Wonder
    normalise:
      - ignore-case
    expected: Choosing 9 should say it isn't an option, then the menu should come back so option 2 can show the reviews.
---
A book club wants a program to record the reviews its members write. Write the whole program, run from a menu:

```text
Book Club Reviews
1. Add Review
2. Show Reviews
3. Exit
```

**1. Add Review** asks for these, in this order, checking each one and asking again until it's right, then appends the review to `reviews.txt` as a fixed-width record and confirms it's been saved:

| Detail | Checks | Width |
| --- | --- | --- |
| Title | 1 to 30 characters | 30 |
| Author | 1 to 25 characters | 25 |
| Rating | a whole number from 1 to 5 | 1 |

**2. Show Reviews** shows every review in the file, neatly. **3. Exit** ends the program, and any other choice shows **Invalid option.**

`reviews.txt` already has one review in it.

This is the "create a new program" question that's worth the most marks in Section B. In the exam, a text program like this or a tkinter window can both earn full marks, as long as it's clear to use. One mark here is for that, so use AI feedback or ask your teacher once the checks pass.
