---
id: cl-complete
title: "Complete a class diagram"
section: A
type: gaps
skill: classes
stage: partial
marks: 4
hints:
  - "Anything every item has belongs in the superclass, Item."
  - "Attributes are usually private, and methods public."
choices:
  - "+ getTitle() : String"
  - "+ getAuthor() : String"
  - "- runTime : Integer"
  - "+ runTime : Integer"
  - "inherits from Item"
  - "inherits from Book"
text: |
  Item
    # itemID : String
    # title : String
    [[shared-method]]

  Book (inherits from Item)
    - author : String
    [[book-method]]

  DVD ([[dvd-parent]])
    [[dvd-attribute]]
    + getRunTime() : Integer
gaps:
  - id: shared-method
    label: Item's method
    answer: "+ getTitle() : String"
    explain: Every item has a title, so the method to get it goes in the superclass.
  - id: book-method
    label: Book's method
    answer: "+ getAuthor() : String"
  - id: dvd-parent
    label: DVD's superclass
    answer: "inherits from Item"
    explain: A DVD isn't a kind of book.
  - id: dvd-attribute
    label: DVD's attribute
    answer: "- runTime : Integer"
    explain: The spec says the run time is private.
---
A library lends books and DVDs. Here's what the system needs:

- Every item has an ID and a title, and a method that returns the title.
- Books also have an author, and a method that returns it.
- DVDs also have a run time in minutes, kept **private**, and a method that returns it.

Complete the class diagram, written out as text.
