---
id: fs-input
title: "Asking a question: input()"
section: B
type: code
skill: basics
stage: learn
marks: 1
starter: first-steps/fs_input.py
hints:
  - 'Copy the shape of the first line: `food = input("What is your favourite food? ")`.'
  - "Then show it: `print(\"You like\", food)`. There are no quotes around `food`, because you want what's inside the variable, not the word \"food\"."
tests:
  - id: asks-food
    type: io
    title: Asks for a favourite food and shows it
    inputs:
      - Sam
      - pizza
    regex: Hello Sam[\s\S]*You like pizza
    expected: If Sam types pizza, it should say "Hello Sam", then "You like pizza".
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the ... gap. Leave the other lines as they are.
---
`input()` shows a question, waits for the user to type an answer and press Enter, then gives you what they typed.

You store the answer in a **variable**: a named box that holds a value. Here the box is called `name`:

```python
name = input("What is your name? ")
print("Hello", name)
```

Press **Run**, and type your name in the output panel. (Use a made-up name or your initials: you don't need to type your real name.)

A comma in `print()` puts a space between the parts.

**Your turn:** add two lines at the bottom. Ask **"What is your favourite food? "**, store the answer in a variable called `food`, then print **You like** followed by the food.
