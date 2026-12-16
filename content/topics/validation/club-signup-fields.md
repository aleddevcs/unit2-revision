---
id: club-signup-fields
title: "Running club: a length check on each field"
section: B
type: code
skill: validation
stage: partial
marks: 4
starter: club/signup.py
hints:
  - Copy the shape of get_name(). Change the prompt, the variable name, the rules and the messages.
  - "Between 3 and 15 characters: reject `len(team) < 3`, then reject `len(team) > 15`, in that order, each with its own message."
  - "Exactly 11 characters: reject `len(phone) != 11`. Then, in an `elif`, reject it if `not phone.isdigit()`."
  - Keep the phone number as text, so a number starting with 0 keeps its 0. Don't use int().
tests:
  - id: team-accepts
    type: function
    title: get_team() accepts names from 3 to 15 characters
    function: get_team
    cases:
      - inputs: [Fox]
        returns: Fox
        explain: Fox is exactly 3 characters, which is allowed.
      - inputs: [Swansea Hares]
        returns: Swansea Hares
      - inputs: [Llanelli Runner]
        returns: Llanelli Runner
        explain: That's exactly 15 characters, which is allowed.
    expected: Team names from 3 to 15 characters should be accepted first time and returned.
  - id: team-rejects
    type: function
    title: get_team() rejects names that are too short or too long
    function: get_team
    cases:
      - inputs: [Ab, Fox]
        returns: Fox
        explain: Ab is only 2 characters, so it should be rejected and the user asked again.
      - inputs: [Llanelli Runners, Fox]
        returns: Fox
        explain: That's 16 characters, which is too long.
    expected: Team names under 3 or over 15 characters should be rejected, and the loop should ask again.
  - id: phone-length
    type: function
    title: get_phone() only accepts exactly 11 characters
    function: get_phone
    cases:
      - inputs: ["01234567890"]
        returns: "01234567890"
      - inputs: ["0123456789", "01234567890"]
        returns: "01234567890"
        explain: 0123456789 is only 10 characters, so it should be rejected.
      - inputs: ["012345678901", "01234567890"]
        returns: "01234567890"
        explain: That's 12 characters, which is too long.
    expected: Phone numbers must be exactly 11 characters, and they should be returned as text.
  - id: phone-digits
    type: function
    title: get_phone() only accepts digits
    function: get_phone
    cases:
      - inputs: ["0123 456789", "01234567890"]
        returns: "01234567890"
        explain: That's 11 characters, but one of them is a space.
      - inputs: ["0123456789X", "01234567890"]
        returns: "01234567890"
        explain: X isn't a digit.
    expected: A phone number that's the right length but has anything other than digits in it should be rejected.
  - id: loops-course-style
    type: static
    title: Uses three validation loops with if/elif chains
    rule: validation-loop
    count: 3
    if-elif: true
    expected: Each of get_name(), get_team() and get_phone() should have its own loop with valid = False and an if/elif chain.
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the two lines with ... gaps.
---
A running club's sign-up program saves each new member's name, team and phone number to `members.txt`.

`get_name()` already has a **length check**: the name can't be blank or longer than 20 characters. Write the other two functions the same way:

- `get_team()`: the team name must be from **3 to 15** characters.
- `get_phone()`: the phone number must be **exactly 11** characters, and **digits only**.

Each one should keep asking until the value is right, show a helpful message for each kind of mistake, and return the value. Recent exams have asked for a length check on every field of a form, just like this.
