# Unit 2 Revision Site: Build Brief (for Claude Code)

Copy this file into the repo root as `BRIEF.md`. Put the key rules in `CLAUDE.md`.

## 1. Purpose

A Codecademy-style revision site for WJEC/Eduqas AS Computer Science **Unit 2 (Practical Programming to Solve Problems)**. Learners work at their own pace through Section A (analysis and design) and Section B (Python). Scaffolding is heavy at first and fades until they reach full past-paper questions, then exam conditions.

Constraints:
- Front end only, hosted on GitHub Pages, opened from a plain link. No logins, no backend, no analytics.
- Learners are 16 to 18, so collect no personal data. Identify learners by a college cypher or initials that they type in, never a name.
- Exam reality: Python in IDLE, answers to Section A in Word, 2 hours, 60 marks (Section A about 60 min, Section B about 60 min).

## 2. Tech stack

- Vite + TypeScript + React (or Svelte if you prefer). Static build, deployed by GitHub Actions to Pages.
- CodeMirror 6 for the editor (Python mode, no autocomplete in exam mode).
- Pyodide (Python in WebAssembly) running in a Web Worker.
  - **Self-host the Pyodide files in the repo**. College firewalls may block CDNs.
  - `input()` needs a synchronous stdin in the worker (`SharedArrayBuffer` + `Atomics`). GitHub Pages can't set COOP/COEP headers, so use `coi-serviceworker`. Provide a fallback that pre-collects input in a modal if that fails.
  - Run each attempt in a fresh interpreter state with a timeout and a Stop button (terminate and restart the worker) so infinite loops can't freeze the page.
- Virtual file system: mount the starter files (for example `stockDetails.txt`) before each run. After the run, read file contents back so tests can check what was written.
- Progress storage: IndexedDB (autosave on every change). Call `navigator.storage.persist()`.

## 3. Learner experience

- Home page: a map of Section A and Section B topics, with completion state and marks per step.
- Lesson page layout: instructions and hints on the left, editor or answer area on the right, Run / Check / Hint buttons, console below.
- **Stage model** for each skill (for example validation, file handling, search):
  1. **Guided**: fill in the gaps, with worked example and explanation (may link to the teacher's video).
  2. **Reorder**: Parsons-style, putting lines in the right order.
  3. **Partial**: half-written code, finish it.
  4. **Independent**: blank editor, spec only.
  5. **Past-paper question**: the full question, original wording and marks.
  6. **Exam mode**: timer, no hints, no instant feedback. Download the starter `.py`, work in IDLE, then **upload the file back into the site to be checked**. Show the score only after submission.
- Stretch tasks ("develop it further") after each skill, based on how past questions have varied.
- Teacher videos: an optional `video:` field per step (YouTube or local MP4 embed).

## 4. Section B (Python): auto-check engine

Test types (all declared in content files, no code changes needed):
- `io`: given input list, expect output (exact, contains or regex), with a normalisation option.
- `file`: after running, a named file must contain or match X.
- `function`: call a named function with arguments, compare the return value.
- `static`: AST checks, such as uses `with open`, has a `while` validation loop with a flag, uses a named construct, contains N comments.
- `starter-intact`: the supplied code that must not change.

Feedback should be specific ("Your loop accepts 0 as valid, expected rejection") rather than only pass or fail. Show failing test inputs and outputs. Map test results to marks following the (paraphrased) mark scheme.

Annotation questions ("annotate your code to explain the design") can't be auto-marked reliably. Do light static checks (comment count and coverage of key blocks), then offer the AI prompt route (section 5).

**tkinter does not run in Pyodide.** Treat GUI code as read-only or fill-in-the-blank, taught only enough to read and complete exam starter code. Keep logic in functions the engine can run, and mark GUI parts as "run this one in IDLE".

Code style conventions to model in all examples:
- One validation loop per field using `valid = False` with an `if/elif` chain.
- Files opened with `with open(...)`.
- Algorithm answers may be Python, but teach the WJEC pseudocode conventions.

## 5. Section A

Question types:
- Auto-marked: trace tables (grid, exact cells), data structure tables, multiple choice, ordering, matching, key-term completion.
- Typed answer with AI feedback (ERDs described as tables and relationships, class diagrams as text, justification writing, algorithm design and flowcharts as text or pseudocode, scenario analysis).

**AI feedback flow (no API, no keys):**
1. Learner types the answer in the browser (saved automatically).
2. "Get feedback" builds a ready-made prompt: role, question text, marks available, the paraphrased mark scheme and common errors, the learner's answer, and a required output format (marks per point, what was missed, one next step).
3. Copy button, then they paste into any AI tool, then paste the feedback back into a box that is stored with their attempt.
4. Add a short note: do not paste personal information into AI tools.

Also support a **Word export** of typed answers (`.docx`) for the exam-condition stage.

## 6. Progress and teacher view

- Autosave to IndexedDB. A banner reminds learners to export regularly (browser data can be cleared on shared college machines).
- **Export progress**: downloads a versioned JSON (`schemaVersion`, cypher, per-step status, best score, attempts, timestamps, typed answers and AI feedback optional). Include a simple checksum to detect accidental corruption.
- **Import progress** restores it on any device.
- **Teacher page** (`/teacher`), all client-side: drag in many exported files and see a class table (completion by topic, scores, last activity, exam-mode results) with CSV export for the central system. Nothing is uploaded anywhere.

## 7. Content model

Content lives in `/content` as Markdown or YAML so the teacher can add questions without touching code.

```
content/
  topics/          # skill pathways (stage 1 to 4)
  papers/          # past-paper questions by year
  starters/        # starter .py files and data files
  mark-schemes/    # paraphrased marking points per question
  prompts/         # AI prompt templates
```

Each question has: `id`, `paper`, `section`, `marks`, `type`, `skill`, `stage`, `prompt`, `starter`, `tests`, `markScheme`, `hints[]`, `video`, `source`, `embargoed: boolean`.

Use `embargoed: true` to hide a paper from the build without deleting it.

## 8. Source material

The teacher will provide past papers, mark schemes and starter files in the repo (for example `Stock.py`, `Holidays.py`, `SkyCustomers.py`, `Volunteers.py`, `pupils.py`, `calc.py`, and the top-band exemplar). Build from these. Extract each paper's Section A and Section B questions into the content model, and map each question to the skills it exercises.

## 9. Open decisions (confirm with the teacher before publishing)

1. **Copyright (decided default):** papers and mark schemes are © WJEC CBAC Ltd. The public site uses questions rebuilt in our own wording, keeping the original scenario type, structure and marks. Each carries an attribution such as "Based on WJEC Eduqas AS Unit 2, Summer 2023, Q4" and a link to the official paper on the Eduqas site. Mark schemes are paraphrased. No verbatim papers or mark schemes in the built site. The teacher may confirm wider permission with Eduqas (Optional: ask the subject officer).
2. **Repo versus site:** original papers and mark schemes live in a local `/source` folder for Claude Code to read. **Add `/source` to `.gitignore` so it is never committed or pushed**, and make sure the build never copies it into the site. This also lets the repo be public on a free GitHub account (Pages from a private repo needs a paid plan). If the repo is ever private, still keep `/source` out of the published build. The Pages site is public, and tests and mark schemes in it are visible in page source.
3. **2026 paper:** uploaded to the private repo `/source` for now, but `embargoed: true`. It is reserved for the January mock and is not public until about a year after the exam, so it must not appear in any published build until after the mock (and then only as the same rebuilt, attributed form).
4. **Optional later:** a "bring your own pack" import, where verbatim past-paper content is distributed to the class through Teams and loaded into the site from a file, stored only in the learner's browser.

## 10. Phases

- **Phase 1 (before the mock, w/c 11/01/27):** app shell, Pyodide worker, editor, test engine, progress save and export or import, one complete Section B pathway (complete broken code, validation, file read and write, annotation) through to exam mode, plus a first set of Section A auto-marked and AI-feedback question types.
- **Phase 2 (spring):** remaining Section B skills and papers, teacher page, Word export.
- **Phase 3 (before summer exams):** all past papers covered, stretch tasks, videos embedded, accessibility pass, college-machine testing (browser, firewall and locked-down profiles).

## 11. Quality bar

- Keyboard accessible, good contrast, a dyslexia-friendly font option, resizable text.
- Test on a college machine setup before handing to learners (browser version, firewall, storage behaviour, whether `SharedArrayBuffer` works through the service worker).
- Each question's tests must be validated against a model solution, and against a deliberately wrong one, before release.
- Plain, student-accessible language throughout ("steps", not jargon).
