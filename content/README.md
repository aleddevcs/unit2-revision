# Adding questions to the site

Everything learners see comes from the files in this folder. You can add or change questions without touching any code.

## The folders

| Folder | What goes in it |
| --- | --- |
| `topics/` | One `.yaml` file per topic, listing its steps in order. Each step's question file goes in a sub-folder with the topic's name. |
| `papers/` | Past-paper questions, in a folder per year, e.g. `papers/2023/`. They're listed under **Past papers** on the home page. |
| `starters/` | Starter `.py` files and data files (e.g. `stockDetails.txt`) that questions use. |
| `mark-schemes/` | Marking points for each question, written in our own words. One file per question, named after its id. |
| `solutions/` | A model answer and at least one wrong answer per code question. Only the automatic checks use these. They are never put on the site. |
| `prompts/` | AI feedback prompt templates (coming later). |

There's a worked example to copy: the **Reading and writing files** topic (`topics/file-handling.yaml` and `topics/file-handling/`).

## A question file

A question is a `.md` file. Its settings go at the top, between two lines of `---`, and the question itself goes underneath in plain text. Use `**bold**` and `` `code` `` for formatting. The file name must match the id, e.g. `cafe-stock-count.md`.

```yaml
---
id: cafe-stock-count            # lower-case words joined by hyphens, used in the web address
title: "Cafe stock: count the items on file"
section: B                      # A or B
type: code
skill: file-handling
stage: guided                   # guided, reorder, partial, independent, past-paper or exam
marks: 2
starter: cafe-stock/stock.py    # from starters/
files:                          # data files the program can open, from starters/
  - cafe-stock/stockDetails.txt
hints:                          # shown one at a time when the learner asks
  - The loop already visits every line once. What should happen to count each time?
tests:
  - ...                         # see below
---
The question goes here.
```

For a past-paper question, also add the year and an attribution with a link to the official paper:

```yaml
paper: 2023
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2023, Q4
  url: https://...
```

Always rewrite past-paper questions in our own words, keeping the scenario, structure and marks. Never paste from the paper.

**Watch out for colons.** If some text contains a colon (`:`) or a `#`, put the whole text in quotes:
`expected: 'It should say "Items on file: 3".'`

## Tests

Each test runs the learner's code and checks one thing. Every test needs an `id`, a `type`, a `title` (learners see it), what to look for, and `expected`: what should happen, in plain words, shown when the test fails.

**What the program prints** (`type: io`):

```yaml
  - id: shows-count
    type: io
    title: Shows how many items are on file
    inputs: [C103, Flapjack, 20/01/2027]     # typed in, one per input()
    contains: "Items on file: 3"
    normalise: [collapse-spaces]             # optional: trim, collapse-spaces, ignore-case
    expected: 'It should say "Items on file: 3".'
    hint: count_items() needs to add 1 inside the loop.   # optional, shown when it fails
```

Use `contains:` (the text appears somewhere), `exact:` (the whole output matches) or `regex:` (a pattern).

**What's in a file afterwards** (`type: file`): add `file: stockDetails.txt`.

**A message box** (`type: message`): checks a tkinter message box. Add `box: error` to only count error boxes (or `info`, `warning`, `question`).

**Using a window.** For tkinter programs, `steps` says what to do in the window, in order. Boxes are found by the label next to them, and buttons by their text:

```yaml
    steps:
      - type: C103
        into: Item ID
      - click: Save
      - answer: "Yes"        # clicks a button in a message box
```

## Mark schemes

`mark-schemes/<id>.yaml` lists the marking points, in our own words. `tests` says which tests show each point has been met. A point with no tests is left for you or AI feedback to mark. The marks must add up to the question's `marks`.

```yaml
points:
  - text: Adds one to the count for each line in the file.
    marks: 1
    tests: [shows-count]
```

## Model and wrong answers

Put a working answer in `solutions/<id>/model.py`, and at least one realistic wrong answer as `solutions/<id>/wrong-<what's wrong>.py`. Start a wrong answer with a comment naming the test it should fail:

```python
# should fail: shows-count
```

The automatic checks make sure the model answer passes every test and each wrong answer is caught. That way you know the tests are right before learners see the question. Make sure wrong answers still finish: an endless loop would hold up the checks.

## Embargoed questions (e.g. the 2026 mock paper)

The repository is public, so embargoed questions **must not go in this folder**. Put them in `content-private/` on your PC instead, using the same folders (e.g. `content-private/papers/2026/`), with `embargoed: true` in their settings. That folder is never uploaded to GitHub, and the site build always leaves embargoed questions out.

To see them on your own PC, run `npm run preview-embargoed`. The site opens with a red "Embargoed preview" banner. When you're ready to release a question after the mock, set `embargoed: false` and move its files into `content/`.

## Checking your changes

- `npm run check-content` lists any mistakes in plain words, with the file name.
- `npm test` also runs every question's tests against its model and wrong answers.
- When you open a pull request, GitHub runs both automatically.
