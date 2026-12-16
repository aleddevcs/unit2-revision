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
  - "Plan before you code: list the functions (get_title, get_author, get_rating, save_review, show_reviews), then write and test them one at a time."
  - Each get_ function is a validation loop like the ones in the Validating input topic.
  - "For the rating, check it's a digit before you use int(), then check the range."
  - "show_reviews() opens the file with \"r\", and prints each line in a readable way."
tests:
  - id: title-length
    type: function
    title: get_title() accepts 1 to 30 characters
    function: get_title
    cases:
      - inputs: [Holes]
        returns: Holes
      - inputs: ["", Holes]
        returns: Holes
        explain: A blank title should be rejected.
      - inputs: [The Curious Incident of the Dog in the Night-Time, Holes]
        returns: Holes
        explain: That title is over 30 characters.
    expected: Titles must be from 1 to 30 characters.
  - id: author-length
    type: function
    title: get_author() accepts 1 to 25 characters
    function: get_author
    cases:
      - inputs: [Louis Sachar]
        returns: Louis Sachar
      - inputs: ["", Louis Sachar]
        returns: Louis Sachar
        explain: A blank author should be rejected.
      - inputs: [Someone With A Very Long Name Indeed, Louis Sachar]
        returns: Louis Sachar
        explain: That's over 25 characters.
    expected: Authors must be from 1 to 25 characters.
  - id: rating-check
    type: function
    title: get_rating() accepts a whole number from 1 to 5
    function: get_rating
    cases:
      - inputs: ["5"]
        returns: 5
      - inputs: [five, "3"]
        returns: 3
        explain: five isn't a number, so it should be rejected (a type check).
      - inputs: ["0", "6", "1"]
        returns: 1
        explain: 0 and 6 are out of range.
    expected: Ratings must be a whole number from 1 to 5, returned as a number.
  - id: loops-course-style
    type: static
    title: Each field has its own validation loop
    rule: validation-loop
    count: 3
    expected: Write get_title(), get_author() and get_rating() each with a valid = False loop.
  - id: saves-review
    type: file
    title: Saves the review to the end of reviews.txt
    inputs: [Holes, Louis Sachar, "5"]
    file: reviews.txt
    regex: "^Wonder,R J Palacio,4\\nHoles,Louis Sachar,5$"
    expected: The new review should be added as a new line, Holes,Louis Sachar,5, keeping the review already in the file.
  - id: confirms
    type: io
    title: Tells the user the review is saved
    inputs: [Holes, Louis Sachar, "5"]
    contains: saved
    normalise: [ignore-case]
    expected: After saving, the program should tell the user, with a message that says "saved".
  - id: shows-reviews
    type: io
    title: Shows every review on file
    inputs: [Holes, Louis Sachar, "5"]
    regex: "Wonder[\\s\\S]*Holes"
    expected: At the end it should show all the reviews in the file, including Wonder (already there) and Holes (just added).
---
A book club wants a program to record the reviews its members write. Write the whole program. It should:

1. ask for the book's **title** (1 to 30 characters), its **author** (1 to 25 characters) and a **rating** (a whole number from 1 to 5), checking each one and asking again until it's right,
2. **save** the review to the end of `reviews.txt`, as `title,author,rating` on its own line,
3. **confirm** to the user that the review has been saved,
4. **show** all the reviews in the file.

Use these function names, so the checks can test each part: `get_title()`, `get_author()`, `get_rating()`, `save_review(title, author, rating)` and `show_reviews()`. Ask for the details in the order above.

This is the "create a new program" question that's worth the most marks in Section B. In the exam, a text program like this or a tkinter window can both earn full marks, as long as it's clear to use. One mark here is for that, so use AI feedback or ask your teacher once the checks pass.
