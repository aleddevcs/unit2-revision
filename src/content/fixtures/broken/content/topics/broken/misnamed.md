---
id: misnamed-question
title: Has the usual mistakes
section: B
type: code
skill: demo-skill
stage: gided
marks: 3
starter: nowhere/missing.py
hint: This should be "hints".
tests:
  - id: one
    type: io
    title: First test
    contains: Hi
  - id: one
    type: output
    title: Second test
    expected: Something
    contains: Hi
  - id: three
    type: io
    title: Third test
    expected: Something
    contains: Hi
    exact: Hi
  - id: four
    type: function
    title: Function test
    expected: Something
    function: get_quantity()
    cases:
      - inputs: ["5"]
        retuns: 5
  - id: five
    type: static
    title: Static test
    expected: Something
    rule: validation-loop
    names: [for]
  - id: six
    type: starter-intact
    title: Starter test
    expected: Something
    contains: Hi
---
The question text.
