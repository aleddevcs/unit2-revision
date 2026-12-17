# Section A plan (signed off 17 Dec 2026)

Section A is the analysis and design half of the paper: about 60 minutes and 36 to 44 marks. In the exam, learners answer it in Word. This plan covers what the site would teach, the new kinds of question it needs, how answers get marked, and the order to build it in.

## 1. What the papers ask

I read Section A of every paper from 2016 to 2025. The same families come back every year:

| Family | Marks | Years |
| --- | --- | --- |
| Entity relationship diagram: complete one, or create one from the scenario (2025: fix a many-to-many with a link table) | 5–8 | every year |
| Data structure table: fields, data types, lengths, validation, examples | 10 | 2016–2024 |
| Select and justify a method of solution | 6 | 2016–2024 |
| Trace an algorithm: fill in an array or a trace table, give outputs | 8 (+4) | 2019, 2022–2025 |
| Design an algorithm in pseudocode from a spec | 8 | 2016–2018, 2025 |
| Flowchart for a search | 6–8 | 2016–2018 |
| Complete an algorithm from a list of missing lines (binary search) | 8 | 2022 |
| Class diagrams: read one (sub/superclass, inherited methods and attributes) or draw one | 6–7 | 2019, 2022 |
| Spot constructs in an algorithm (constant, local/global variable, parameter, return value…) | 8 | 2023 |
| Discussion: changeover methods, GUI vs CLI, backup, security and integrity, access rights, modes of operation, truncation | 4–8 | most years |

The top five families are worth about 37 marks a year between them.

## 2. Topics (pathways), in order

Each topic follows the same steps as Section B: learn, guided, practice, then the past-paper version.

1. **Entity relationship diagrams.** One-to-one, one-to-many, many-to-many; link tables; reading relationships from a scenario; primary and foreign keys.
2. **Data structure tables.** Data types, sensible field lengths, validation checks that suit the field (linking back to the Section B validation topic), example data.
3. **Tracing algorithms.** 2D arrays and indexes, `for` loops, `repeat…until`, DIV and MOD, trace tables, working out outputs.
4. **Pseudocode and flowcharts.** The WJEC conventions, flowchart symbols, linear search, binary search, completing an algorithm from given lines.
5. **Designing algorithms.** Writing pseudocode from a spec. This leads into the existing Section B topic *From algorithm to code*.
6. **Classes and objects.** Reading and drawing class diagrams: `+`, `-`, `#`, inheritance, which methods and attributes an object gets.
7. **Method of solution.** Justifying the interface, data structures, file handling, validation, variables and data types for a scenario.
8. **Systems in practice.** Short lessons for the discussion questions: changeover, GUI vs CLI, backup, security and integrity, access rights, modes of operation, truncation and accuracy.

Then rebuilt Section A past-paper questions (2016–2025, attributed in the usual way) and timed Section A exams.

## 3. New question types

Section A needs types that aren't code. All are declared in content files like the Section B ones, so you can add questions without touching code.

| Type | What the learner does | Marked by | Used for |
| --- | --- | --- | --- |
| `choice` | Picks one or more options | The site, instantly | Relationship types, inheritance, which changeover suits a scenario |
| `gaps` | Fills gaps in text or code, typed or from a dropdown | The site, instantly | Completing an algorithm from given lines, naming the constructs in an algorithm, data types and validation for given fields |
| `grid` | Fills the cells of a table | The site, cell by cell | Trace tables, array contents, outputs |
| `reorder` (exists) | Puts lines or flowchart boxes in order | The site | Ordering a search algorithm or flowchart |
| `written` | Types an answer, either as text or into a table with set columns | A self-check list plus AI feedback | ERDs (written as entities and relationships), data structure tables, method of solution, discussions, pseudocode design |

Feedback stays specific, as it is for Section B. For example: "Row 3: `stockCost[2,1]` should be 13.2. Did you use `i + 1`?"

**Written answers can't be auto-marked fairly**, so they get two routes:
- **A self-check list** built from the paraphrased mark scheme ("I've given every field a data type", "I've said why the validation suits the field"). The learner ticks what they've done, and the site shows which marks they may have missed.
- **The AI-feedback prompt** that already exists for Section B, reused with the question, the mark scheme and the learner's answer. It still only builds a prompt to copy, with the reminder not to paste personal information.

Progress records these as "self-checked", not as marks the site awarded.

**CI checks**, as for Section B:
- Every auto-marked question needs a correct answer that scores full marks and a deliberately wrong one that loses at least one mark.
- Every written question needs mark-scheme points.

## 4. Exam mode for Section A

Learners answer in the site: a 60-minute timer, every question on one page, and no feedback until they press Finish. Then the auto-marked parts are scored, the written parts get the self-check list and a single AI prompt for the whole section, and **Download as Word** saves everything, flowcharts included, as a `.docx` they can keep or hand in.

## 5. Flowchart builder

A drag-and-drop builder for the flowchart questions:
- **Shapes:** start/stop, input/output, process, decision. Each has text and is joined by arrows; decisions have Yes and No arrows.
- **Keyboard too:** every shape can be added, moved, joined and edited without a mouse, to meet the accessibility bar.
- **Saved like any answer:** it autosaves to progress and goes into the export file.
- **Checking:** the site walks the chart like a program and runs it on test inputs, for example searching a list for an item that is there and one that isn't. It reports what went wrong, such as "When the item isn't in the list, your chart never reaches an output". The AI prompt gets a text version of the chart.
- **In the Word download:** the chart goes in as a picture.

## 6. Build order

Teaching time for Unit 2 is ending, so learners will work through this on their own. The order below gets them the most marks soonest; everything is in scope.

1. **Engine:** the `choice`, `gaps`, `grid` and `written` question types with CI checks, and Section A on the home page.
2. **Topics 1–3:** ERDs, data structure tables, tracing algorithms.
3. **Topics 4–5:** pseudocode in the papers' style, completing a binary search from given lines, designing algorithms.
4. **Flowchart builder**, and the flowchart steps in topic 4.
5. **Topics 6–8:** class diagrams; method of solution; changeover, GUI vs CLI, backup, security and integrity, access rights, modes of operation, truncation.
6. **Past papers:** each paper's Section A rebuilt and attributed, as timed exams with the Word download.
7. Then the teacher page, already in the brief.

## 7. Decided (17 Dec 2026)

- Every family in section 1 is included, including class diagrams, the search flowchart, completing a binary search from given lines, and the discussion questions.
- Exam mode: answer in the site, then download a Word file.
- Flowcharts: a drag-and-drop builder.
- Pseudocode: the style used in the papers.
- Priority: no deadline pressure; build in the order above.
- The January mock paper was checked privately. Its Section A uses only the families above, so the topics cover it. None of its questions are rebuilt or published.
