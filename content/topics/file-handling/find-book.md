---
id: find-book
title: "Library loans: search and count"
section: B
type: code
skill: file-handling
stage: partial
marks: 4
starter: library/loans.py
files:
  - library/loans.txt
hints:
  - "Each line is split into a list: `fields[0]` is the book ID, `fields[1]` the title and `fields[2]` the borrower's cypher."
  - "In find_book(), `return` the title as soon as you find a match. Only return \"Not found\" after the loop has checked every line."
  - "count_loans() is like find_book(), but instead of returning at a match, add one to a count. Return the count after the loop."
tests:
  - id: finds-book
    type: function
    title: find_book() returns the title for a book ID
    function: find_book
    cases:
      - args: [B101]
        returns: Frankenstein
      - args: [B103]
        returns: Emma
        explain: B103 is on the third line, so the search has to keep going past the first lines.
    expected: find_book() should look through every line and return the title of the matching book.
  - id: not-found
    type: function
    title: find_book() returns "Not found" for an unknown ID
    function: find_book
    cases:
      - args: [B999]
        returns: Not found
    expected: When no line matches, find_book() should return "Not found", after checking the whole file.
  - id: counts-loans
    type: function
    title: count_loans() counts one borrower's books
    function: count_loans
    cases:
      - args: [AB12]
        returns: 2
      - args: [EF56]
        returns: 1
      - args: [ZZ99]
        returns: 0
        explain: ZZ99 has no books, so the count should be 0.
    expected: count_loans() should return how many lines have that borrower's cypher.
  - id: shows-both
    type: io
    title: Shows the title and the number of books
    inputs: [B102, AB12]
    regex: "Title: Dracula[\\s\\S]*Books on loan: 2"
    expected: 'For B102 and AB12 it should show "Title: Dracula" and "Books on loan: 2".'
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Fill in the gaps without changing the lines you were given.
---
A college library keeps its loans in `loans.txt`. Each line is one loan: the book ID, its title and the borrower's college cypher, like `B101,Frankenstein,AB12`.

Complete the program:

1. `find_book(book_id)` should return the title of the book with that ID, or `"Not found"` if it isn't in the file.
2. `count_loans(cypher)` should return how many books that borrower has.

Searching a file and counting matches both come up often in the exam.
