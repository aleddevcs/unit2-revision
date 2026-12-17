---
id: mos-justify
title: "Which reason earns the mark?"
section: A
type: choice
skill: method-of-solution
stage: guided
marks: 5
hints:
  - "Look for the reason that mentions the dentist's surgery: its staff, its data, or what it needs."
items:
  - id: gui
    ask: Why use a GUI?
    options:
      - The receptionists aren't IT specialists, so buttons and menus let them book an appointment quickly while the patient is on the phone.
      - A GUI is easy to use.
      - A GUI has windows, icons, menus and pointers.
    answer: The receptionists aren't IT specialists, so buttons and menus let them book an appointment quickly while the patient is on the phone.
  - id: file
    ask: Why store appointments in a file?
    options:
      - Files keep data.
      - So the week's appointments are still there when the receptionist's computer is switched off at night.
      - Files are better than arrays.
    answer: So the week's appointments are still there when the receptionist's computer is switched off at night.
  - id: validation
    ask: Why use a range check on the appointment time?
    options:
      - Range checks stop mistakes.
      - Validation is important.
      - So no appointment can be booked outside the surgery's opening hours of 9:00 to 17:00.
    answer: So no appointment can be booked outside the surgery's opening hours of 9:00 to 17:00.
  - id: data-type
    ask: Why store the patient's phone number as a string?
    options:
      - It starts with 0, which an integer would lose, and it's never used in a calculation.
      - Strings are better.
      - Phone numbers are text.
    answer: It starts with 0, which an integer would lose, and it's never used in a calculation.
  - id: scope
    ask: Why use local variables in the subroutine that works out the bill?
    options:
      - Local variables are good practice.
      - The bill's running total can't be changed by mistake by the booking code, and the subroutine can be tested on its own.
      - Global variables are bad.
    answer: The bill's running total can't be changed by mistake by the booking code, and the subroutine can be tested on its own.
---
In a method of solution answer, the mark is for the **justification**, and it has to fit the **scenario**. "A GUI is easy to use" could be said about any program, so it earns little. Top-band answers make five or six detailed points, each justified for the scenario.

The scenario is still the dentist's booking program. For each choice, pick the reason an examiner would reward.
