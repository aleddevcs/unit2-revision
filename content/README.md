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
| `prompts/` | The AI-feedback prompt template (`feedback.md`). |
| `exams/` | Exam papers: one `.yaml` file each, listing its questions. Learners do them in IDLE against the clock. |
| `learn/` | A short lesson for each topic, which learners read before step 1. One Markdown file per topic, named after the topic's id, e.g. `learn/fixing-code.md`. Optional: a topic made of `stage: learn` steps (like First steps and Validation) teaches inside the steps instead, so it doesn't need one. |

Topics appear on the home page in the order of their `order:` setting (1 first). Topics without one come after, sorted by title.

### Learn pages

A learn page is plain Markdown: headings (`###`), tables, lists and code blocks all work. A good one explains the idea in plain words, gives a worked example, and lists the common mistakes. Don't put a step's answer in it.

To add a video, put this at the top of the file (a YouTube link, or a file under `public/videos/`):

```markdown
---
video: https://www.youtube.com/watch?v=...
---
```

The home page links to the learn page as "Learn: read this first", and every step in the topic links back to it.

There are worked examples to copy: the **Completing and fixing code** topic has a learn page (`topics/fixing-code.yaml` and `learn/fixing-code.md`), and the **Records and files** topic teaches inside its steps instead (`topics/records.yaml` and `topics/records/`).

## A question file

A question is a `.md` file. Its settings go at the top, between two lines of `---`, and the question itself goes underneath in plain text. Use `**bold**` and `` `code` `` for formatting. The file name must match the id, e.g. `cafe-stock-count.md`.

```yaml
---
id: cafe-stock-count            # lower-case words joined by hyphens, used in the web address
title: "Cafe stock: count the items on file"
section: B                      # A or B
type: code
skill: file-handling
stage: guided                   # learn, guided, reorder, partial, independent, past-paper or exam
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

Each test checks one thing about the learner's code. Every test needs an `id`, a `type`, a `title` (learners see it), and `expected`: what should happen, in plain words, shown when the test fails. You can add a `hint` too, shown when it fails.

| Type | What it checks |
| --- | --- |
| `io` | What the whole program prints |
| `file` | What's in a file after the program runs |
| `message` | A tkinter message box |
| `function` | What one function returns or prints, for given arguments and inputs |
| `static` | The shape of the code, without running it (e.g. `with open`, a validation loop) |
| `starter-intact` | The code the question gives hasn't been changed |

There's a worked example of the last three in `topics/validation/cafe-order-quantity.md`.

### Running the whole program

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

### Calling one function (`type: function`)

Calls one function, once for each case, and checks what it returns and/or prints. Only the program's `def`s, imports and simple values (like `FILE = "stock.txt"`) are run first, so the main program at the bottom doesn't get in the way. That means a question can test `get_quantity()` before the learner has written the rest.

```yaml
  - id: rejects-out-of-range
    type: function
    title: Rejects quantities below 1 or above 20
    function: get_quantity          # just the name, no brackets
    cases:
      - inputs: ["0", "3"]          # typed in when the function calls input()
        returns: 3
        explain: 0 is too small, so it should be rejected and the user asked again.
      - args: [C1, 5]               # values passed in: get_quantity("C1", 5)
        returns: true
      - args: [Sam]
        prints: Hello Sam           # its output should contain this
    expected: Out-of-range quantities should be rejected, and the loop should ask again.
```

`explain` is optional, but it makes the feedback much more useful: learners see what was called, what came back, and why that matters, e.g. *get_quantity() with inputs 0, 3 returned 0, but it should return 3. 0 is too small, so it should be rejected.*

**Numbers and text are different.** `returns: 5` means the number 5; `returns: "5"` means the text "5". If a learner returns the text by mistake, the feedback says so. Use `returns: true`/`false` for True and False, `returns: null` for None, and `[1, 2]` for a list (a tuple counts as a list).

If a validation loop never accepts a value, the case runs out of inputs, and the feedback says the function asked for more input than the check gives.

### Looking at the code (`type: static`)

Doesn't run anything: it reads the code and checks one `rule`. Add `in: <function name>` to only look inside that function (for `with-open`, `validation-loop`, `uses` and `avoids`).

| Rule | Passes when | Settings |
| --- | --- | --- |
| `with-open` | every `open()` is in a `with` statement, and there's at least one | |
| `validation-loop` | there's a loop written the course way: `valid = False`, `while valid == False:` (or `while not valid:`), and `valid = True` inside | `count:` how many (default 1); `if-elif: true` to also need an if/elif chain inside |
| `uses` | it uses all of these | `names: [for, elif, strip]` |
| `avoids` | it uses none of these | `names: [break, global]` |
| `defines` | it has these functions | `names: [get_quantity, save_order]` |
| `comments` | it has enough comments | `min:` (default 1); `new-only:` don't count the starter's own (default true); `every-function: true` needs a comment on each function |

`names` can be constructs (`for`, `while`, `if`, `elif`, `else`, `def`, `return`, `try`, `with`, `break`, `continue`, `class`, `global`, `import`, `lambda`) or the names of functions and methods it calls (`input`, `int`, `strip`, `append`, `isdigit`, ...).

```yaml
  - id: if-elif-chain
    type: static
    title: Uses one validation loop with an if/elif chain
    rule: validation-loop
    in: get_quantity
    if-elif: true
    expected: Check each rule in turn with if and elif, and set valid = True in the final else.
```

If a learner writes `while True:` with `break` instead, the feedback explains the course's way of writing it.

### Keeping the given code (`type: starter-intact`)

Checks that every line of the starter is still there, in order. Lines with a `...` gap can change, and so can comments and blank lines. Learners can add as many lines as they like. It needs no other settings:

```yaml
  - id: keeps-starter
    type: starter-intact
    title: Keeps the code you were given
    expected: Only replace the line with the ... gap.
```

## Reorder steps (Parsons problems)

Set `type: reorder` and write the program in order under `lines: |`, indented 2 more spaces than `lines:`. The site shows the lines shuffled (the same shuffle every time). Learners put them in order and set the indentation, and the tests run whatever they build, so any order that works counts. Add `distractors` for wrong lines they should leave out. Use `indent: given` if the lines should keep their indentation, so learners only order them.

```yaml
type: reorder
stage: reorder
lines: |
  def get_name():
      valid = False
      while valid == False:
  ...
distractors:
  - "while True:"
  - return valid
```

A reorder step doesn't have a starter, and doesn't need a `model.py`: its lines are the model answer. It still needs at least one wrong answer in `solutions/<id>/`, so you know the tests catch mistakes. There's an example in `topics/validation/item-name-reorder.md`.

## Section A questions

Section A questions are answered in the site, not in Python. They use `section: A`, one of the five types below, and no `tests`, `starter` or `files`. Each needs a mark scheme. In the mark scheme, `tests` lists the ids of the choices, gaps or cells a point needs (for example `tests: [r1c2, r1c3]`). There are examples of each in `topics/tracing/`, `topics/pseudocode/` and `topics/data-structures/`.

**Pick from options** (`type: choice`): one or more small questions. Give `answer` as a list for "pick all that apply": then learners must pick exactly those.

```yaml
type: choice
items:
  - id: constant
    ask: Which line declares a constant?
    options: [Line 2, Line 3, Line 7]
    answer: Line 2
    explain: Look for const.          # optional: a nudge shown when it's wrong
```

**Fill the gaps** (`type: gaps`): write the text under `text: |`, with each gap as `[[its-id]]`. Add `choices` to make every gap a drop-down of those lines (put in a few wrong ones too). Without `choices`, learners type the answer: case and extra spaces don't matter, and numbers are compared as numbers. `label` names the gap in the results (otherwise "Gap 1", "Gap 2"…). `answer` can be a list of answers that are all accepted.

```yaml
type: gaps
choices: [found is Boolean, found is integer]
text: |
  5  [[declare-found]]
gaps:
  - id: declare-found
    label: Line 5
    answer: found is Boolean
```

**Fill the table** (`type: grid`): trace tables and arrays. `columns` are the headings, and each row lists its cells. Write a cell learners fill in as `?` followed by the answer, like `"?11.7"`. Separate other accepted answers with `|`, like `"?11.7|11.70"`. Numbers are compared as numbers, and £ signs are allowed. The cells are named by row and column, `r1c2` being row 1, column 2, which is what the mark scheme lists. `explain` gives a nudge per column.

```yaml
type: grid
columns: [i, "group[i,0]", "group[i,1]"]
rows:
  - [0, "?2", "?11.7"]
  - [1, "?3", "?17.55"]
explain:
  "group[i,1]": Multiply the group size by 6.50, then by 0.9.
```

**Written answer** (`type: written`): for ERDs, method of solution, discussions and algorithm design. `format: text` gives a large text box. `format: table` gives a table with your `columns` and `rows` empty rows to start with, and learners can add and remove rows. The site doesn't mark these. Learners tick off the mark scheme's points themselves (shown as "self-checked"), and can use AI feedback. The mark scheme's points all have `tests: []`, or leave `tests` out.

```yaml
type: written
format: table
columns: [Field name, Data type, Length, Validation, Example]
rows: 6
```

**Proving the answers:** the answer key is the model answer. For choice, gaps and grid questions, add at least one `solutions/<id>/wrong-<what's wrong>.yaml` with a typical mistake. The checks make sure it loses at least one mark. Any answer you leave out is taken from the key. `should-fail` lists the parts it must get wrong. A `right-*.yaml` file lists other answers that must also be accepted.

```yaml
# Uses i instead of i + 2.
should-fail: [r1c2]
answers:
  r1c2: "0"
  r2c2: "1"
```

**Build a flowchart** (`type: flowchart`): learners build the chart in the drag-and-drop builder, and the site runs it like a program on each of your `cases`. Each case can `set` variables and lists before the chart starts, gives the `inputs` typed in, and lists the `outputs` that must appear, in order. A wanted output can be part of a line, so `"3"` matches "Found at position 3", and case, spaces and punctuation don't matter. `not` lists outputs that mustn't appear. The case ids are what the mark scheme's `tests` list. `given` is an optional half-built chart to start from (leave it out to start empty).

```yaml
type: flowchart
given:                       # optional
  - { id: s, kind: start, next: a, x: 70, y: 20 }
  - { id: a, kind: io, text: input age, next: b, x: 40, y: 100 }
  - { id: b, kind: decision, text: age < 16?, x: 30, y: 190 }
  - { id: z, kind: stop, x: 70, y: 470 }
cases:
  - id: child
    title: A 12-year-old        # shown in the results
    set: { prices: [5, 8] }     # optional: variables and lists that already exist
    inputs: ["12"]
    outputs: [Child]
    not: [Adult]
    explain: 12 is less than 16, so follow the Yes arrow.
```

A chart is a list of shapes. `kind` is `start`, `stop`, `io` (input/output, a parallelogram), `process` (a rectangle) or `decision` (a diamond). `next` names the shape the arrow goes to. A decision has `yes` and `no` instead. `x` and `y` place the shape (leave them out and shapes go down the page). What learners can write in shapes:
- Input/Output: `input name` or `output "Found at ", i`. Text needs speech marks.
- Process: `total = total + price`, `set i = 0` or `i ← i + 1`. Put several steps on separate lines.
- Decision: a yes/no question like `names[i] = searchName?` or `Is count > 10?`. `=` or `==`, `<>` or `!=`, `AND`, `OR`, `NOT`, `DIV` and `MOD` all work.

To prove a flowchart question, add `solutions/<id>/model.yaml`, a chart under `shapes:` that must pass every case, and at least one `wrong-<what's wrong>.yaml` chart, with `should-fail`, that must lose a mark. `right-*.yaml` charts (other correct designs) must pass too. If there's a `given` chart, the checks also make sure it doesn't already pass. There are examples in `topics/pseudocode/fc-*.md`.

The AI-feedback prompt for Section A comes from `prompts/feedback-section-a.md`.

## Mark schemes

`mark-schemes/<id>.yaml` lists the marking points, in our own words. `tests` says which tests show each point has been met: a point is awarded when all of its tests pass. A point with `tests: []` is left for you or AI feedback to mark, and learners are told so. The marks must add up to the question's `marks`. After a check, learners see their marks and which points they've met.

```yaml
points:
  - text: Adds one to the count for each line in the file.
    marks: 1
    tests: [shows-count]
common-errors:
  - Opens the file in "w" mode, which wipes it, instead of "a".
  - Counts every line, not just the matching ones.
```

`common-errors` is optional. It lists mistakes learners often make, and it goes into the AI-feedback prompt so the AI looks out for them.

## AI feedback

When a question has a point that no test can award (`tests: []`), learners see **Get AI feedback** after they check. It builds a prompt for them to copy into an AI tool themselves, and they can paste the reply back to keep it with their progress. The site never sends anything to an AI service, and it always reminds learners not to paste personal information.

The prompt comes from `prompts/feedback.md`. You can reword it. These placeholders are filled in: `{{title}}`, `{{marks}}`, `{{question}}`, `{{mark_scheme}}`, `{{common_errors}}`, `{{checks}}` (the results of their last check) and `{{answer}}` (their code). `{{question}}` and `{{answer}}` must be there.

## Model and wrong answers

Put a working answer in `solutions/<id>/model.py`, and at least one realistic wrong answer as `solutions/<id>/wrong-<what's wrong>.py`. Start a wrong answer with a comment naming the test it should fail:

```python
# should fail: shows-count
```

The automatic checks make sure the model answer passes every test and each wrong answer is caught. That way you know the tests are right before learners see the question. Make sure wrong answers still finish: an endless loop would hold up the checks.

If a question can be answered well in more than one way, add the other ways as `solutions/<id>/right-<what's different>.py`, for example `right-commas.py` for records separated by commas instead of padded with `ljust`. Each one must pass every test too, so the checks can't be tied to one style, one set of messages or one set of function names. The 2019, 2024 and 2025 exam questions have examples.

## Exam papers

An exam paper is done like the real exam: learners press Start, download the starter and data files, write their answers in IDLE against the clock, then upload each `.py` file. When they press **Finish and mark**, the checks mark every part, and they get AI feedback for the marks no check can award. The timer and uploads are saved, so they can close the page and come back.

1. Write each question as usual, with `stage: exam`, in `papers/` (e.g. `papers/2025/`). Exam questions must be code questions, and they're only opened from their exam, never from a topic.
2. Make `exams/<id>.yaml`:

```yaml
id: practice-leisure-centre
title: "Practice paper: the leisure centre"
section: B
minutes: 20
description: A short practice paper in the style of recent Section B questions.
parts:
  - question: leisure-bookings        # uses its starter's name, classes.py
  - question: leisure-member-id
    file: member_id.py                # no starter, so say what to save the answer as
```

`minutes` is the time allowed. The real paper is 120 minutes for 60 marks, so 2 minutes a mark is about right. A paper based on a past paper also needs a `source`, like a question. The example is `exams/practice-leisure-centre.yaml`.

### Section A exam papers

A Section A paper is answered in the site instead of IDLE. Every question is on one page with a timer, and there's no feedback until learners press **Finish and mark**. Then the site marks the choice, gaps, grid and flowchart questions, learners tick the mark scheme points for their written answers, and they can get AI feedback on them. **Download as Word** saves the questions and their answers, flowcharts included, as a `.docx` file they can keep or hand in.

Write each question as a normal Section A question (any of the five types), with `stage: exam`, in `papers/<year>/`. Then make the exam file with `section: A`. The parts have no `file`:

```yaml
id: 2024-section-a
title: "Summer 2024 Section A: pet rescue"
section: A
minutes: 60
description: All of Section A from 2024, rebuilt.
source:
  text: Based on WJEC Eduqas AS Unit 2, Summer 2024, Section A
  url: https://www.eduqas.co.uk/qualifications/computer-science-asa-level/
parts:
  - question: pet-rescue-erd
  - question: pet-rescue-data-table
```

The real exam advises 60 minutes for Section A. Put the scenario in the first question, since every question appears on one page. The examples are `exams/2023-section-a.yaml` and `exams/2024-section-a.yaml`.

An embargoed exam (like the January mock) goes in `content-private/exams/` with `embargoed: true`, and so do its questions.

## Embargoed questions (e.g. the 2026 mock paper)

The repository is public, so embargoed questions **must not go in this folder**. Put them in `content-private/` on your PC instead, using the same folders (e.g. `content-private/papers/2026/`), with `embargoed: true` in their settings. That folder is never uploaded to GitHub, and the site build always leaves embargoed questions out.

To see them on your own PC, run `npm run preview-embargoed`. The site opens with a red "Embargoed preview" banner. When you're ready to release a question after the mock, set `embargoed: false` and move its files into `content/`.

## Checking your changes

- `npm run check-content` lists any mistakes in plain words, with the file name.
- `npm test` also runs every question's tests against its model and wrong answers.
- When you open a pull request, GitHub runs both automatically.
