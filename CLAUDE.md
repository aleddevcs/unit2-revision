# CLAUDE.md: Unit 2 Revision Site

The full spec is in `BRIEF.md`. These are the standing rules. If a rule here and a request seem to conflict, stop and ask.

## What this is
A front-end-only revision site for WJEC/Eduqas AS Computer Science Unit 2 (Section A analysis and design, Section B Python). It is hosted on GitHub Pages and opened from a plain link. Learners are 16 to 18.

## Hard rules: source material and copyright
0. Layout: `source/Public Papers/` holds the 2016–2025 papers, mark schemes and starters (there is no 2017 Python starter). `source/unpublished/2026/` holds the embargoed 2026 paper. All of `source/` is gitignored, and CI (`.github/workflows/guard-source.yml`) fails if any of it, or any PDF, is committed.
1. **`/source` is private.** Never commit it, copy it into `public/` or `dist/`, import it from app code, or quote it verbatim in content, commits, PRs or published pages. It is for reading only.
2. **Published content is rebuilt, not copied.** Questions are rewritten in our own words, keeping the scenario type, structure and marks. Each one carries an attribution, for example "Based on WJEC Eduqas AS Unit 2, Summer 2023, Q4", plus a link to the official paper on the Eduqas site. Mark schemes are paraphrased. No PDFs, no verbatim papers or mark schemes, and no verbatim starter files in the build. Starters are rebuilt too.
3. **2026 paper = embargoed.** It is reserved for the January 2027 mock. Any content derived from it has `embargoed: true` and must never appear in a published build. After the mock it may only appear in the same rebuilt, attributed form, and only once the teacher says so.
4. `embargoed: true` hides an item from the build without deleting it. The build must fail, not warn, if embargoed content or `/source` material reaches `dist/`.
5. Don't copy decryption passwords, candidate numbers or other paper furniture into anything.
6. Model solutions and deliberately wrong solutions are used by CI only. They are never bundled into the site.

## Privacy
- No logins, no backend, no analytics, no third-party requests at runtime. Everything, including Pyodide, fonts and icons, is served from the Pages origin.
- Collect no personal data. Learners identify themselves only by a college cypher or initials they type in, never a name.
- The AI-feedback flow only builds a prompt for the learner to copy. The site never calls an AI API. Always show the reminder not to paste personal information into AI tools.
- The teacher page is fully client-side. Nothing is uploaded.

## Tech stack
- Vite + TypeScript + React. Static build deployed by GitHub Actions to Pages. Use hash routing (Pages has no SPA rewrites).
- CodeMirror 6 with Python mode. No autocomplete in exam mode.
- Pyodide in a Web Worker, served from the same origin with a pinned version. `input()` uses synchronous stdin (`SharedArrayBuffer` + `Atomics` via `coi-serviceworker`), with a fallback when that isn't available.
- Each run gets a fresh interpreter state, a timeout and a Stop button (terminate and respawn the worker).
- Virtual file system: mount starter or data files before each run, and read files back afterwards for checks. Pyodide's file system is case-sensitive, but Windows/IDLE isn't, so handle filename case deliberately.
- Progress lives in IndexedDB with autosave, and we call `navigator.storage.persist()`. Export/import uses versioned JSON with `schemaVersion` and a checksum.
- tkinter doesn't run in Pyodide. GUI code is checked through a headless stub, or marked "run this one in IDLE". Keep logic in functions the engine can call.

## Content
- Content lives in `/content` (`topics/`, `papers/`, `starters/`, `mark-schemes/`, `solutions/`, `prompts/`, `exams/`) as Markdown/YAML. The teacher must be able to add questions without touching code. `content/README.md` is the teacher's guide to the format: keep it up to date when the format changes.
- Embargoed questions live in `content-private/` (gitignored, same layout, on the teacher's PC only), because the repo is public. Everything there must have `embargoed: true`, and nothing in `content/` may. CI fails if `content-private/` or an embargoed question is committed. `npm run preview-embargoed` (dev server only) shows them under a warning banner.
- `scripts/content.mjs` reads and validates content (plain-English errors with file names) and builds the site bundle (`virtual:content`, in `vite.config.ts`). The bundle never includes solutions or embargoed questions. `check-dist` also fingerprints solution lines and embargoed text against `dist/`.
- Question fields: `id`, `paper`, `section`, `marks`, `type`, `skill`, `stage`, `prompt`, `starter`, `tests`, `markScheme`, `hints[]`, `video`, `source`, `embargoed`.
- Test types are declared in content: `io`, `file`, `function`, `static`, `starter-intact`. Adding a question must not need code changes.
- Every question's tests must pass against a model solution and fail against a deliberately wrong one before release. CI enforces this.
- Feedback is specific ("Your loop accepts 0 as valid, expected rejection") and shows the failing input and output. Results map to marks using the paraphrased mark scheme.

## Code style for Python examples shown to learners
- One validation loop per field, using `valid = False` with an `if/elif` chain.
- Open files with `with open(...)`.
- Algorithm answers may be Python, but teach the WJEC pseudocode conventions alongside.
- Match the exam context: Python in IDLE, Section A answers in Word, 2 hours, 60 marks.

## Quality bar
- Keyboard accessible, good contrast, a dyslexia-friendly font option, resizable text.
- Plain, student-friendly language ("steps", not jargon).
- Test on a college machine setup (browser version, firewall, storage, whether `SharedArrayBuffer` works through the service worker) before learners get it.

## Where work happens
The GitHub repo is the master copy. Work happens in two places:
- **Cloud sessions (claude.ai/code), from any device.** `source/` is not there, by design. Do all work that doesn't need the papers: the site, runner, checks, content pipeline, progress, and editing content that has already been rebuilt into `/content`. Work on a branch, push it, and open a pull request for the teacher to merge into `main`. Merging deploys the site. Don't push straight to `main`.
- **The teacher's Windows PC (this machine), which has `source/`.** Do the work that has to read the papers here: rebuilding questions, mark schemes and starters from the papers, anything involving the 2026 paper, and a full `npm run build`. Only on this machine does `check-dist` compare against the starters.
- In a cloud session, if a task needs `source/`, don't guess the paper's content or ask for it to be uploaded. Stop, say that it needs to be done on the PC, and carry on with the parts that don't.
- Never put `source/` material on GitHub, including in a separate private repo, unless the teacher changes this rule.
- Before starting on the PC, pull the latest `main` (GitHub Desktop → Fetch origin → Pull), because cloud work may have changed it.

## Commands and layout
- `npm run dev` / `npm test` / `npm run build` (includes `scripts/check-dist.mjs`) / `npm run preview` / `npm run check-content` / `npm run preview-embargoed`.
- Pages: `#/` topics and past papers (`src/pages/HomePage.tsx`), `#/q/<id>` a question (`QuestionPage.tsx`), `#/exam/<id>` an exam paper done in IDLE against the clock, then uploaded and marked (`ExamPage.tsx`; attempts are `progress.exams`), `#/learn/<topic id>` a topic's lesson from `content/learn/` (`LearnPage.tsx`), `#/progress` cypher, export and import (`ProgressPage.tsx`), `#/check` diagnostics, `#/teacher` the class overview from learners' exported files, read in the browser and never uploaded or kept (`TeacherPage.tsx`; the sums and CSV are in `src/teacher/summary.ts`). Section A exams use `SectionAExamPage.tsx`, and their Word download is `src/exam/`.
- Progress: `src/progress/`. `model.ts` has the data and the export format (plain functions, tested). `store.ts` has IndexedDB: each change reads, changes and writes in one transaction, BroadcastChannel keeps tabs in step, and it falls back to memory only. `files.ts` has export and import. Changing the export format means bumping `SCHEMA_VERSION` while still reading older files.
- Checks: `src/checker/runCheck.ts` runs any test type, for the site and for CI alike (`src/test/pyodideNode.ts` gives it Pyodide under Node). Function calls and static analysis happen in `harness.py` (`_harness_call`, `_harness_analyse`).
- On the PC, don't edit files with `Get-Content`/`Set-Content` in Windows PowerShell 5.1. It reads UTF-8 as ANSI, which scrambles characters like ✓, and it adds a byte-order mark, which Python can't read in `harness.py`. Use the file-editing tools or `node`.
- In the cloud, `git` and pushing work normally. On the teacher's PC, `git` isn't on PATH: use GitHub Desktop's copy at `%LOCALAPPDATA%\GitHubDesktop\app-*\resources\app\git\cmd\git.exe`. The terminal there has no stored credentials, so the teacher pushes and pulls with GitHub Desktop.
- Python runner: `src/runner/` (`PythonRunner.ts` on the page, `worker.ts` + `harness.py` in the worker). The browser tkinter is `src/runner/tkinter/` (drawn by `src/components/TkWindows.tsx`; checks drive it with `steps` that find boxes by their label text and buttons by their text). `src/runner/tkinter.test.ts` runs the real harness in Pyodide under Node. Checks: `src/checker/`. Pyodide is copied from `node_modules` into `public/pyodide/` at build (gitignored).
- The Claude browser pane can't verify the coi-serviceworker path. On localhost it's already isolated; on github.io the service worker fails to register there ("unknown error fetching the script") and the site falls back to replay input. Real Chrome 158 on GitHub Pages was confirmed live-mode, all checks green (14 Dec 2026). Test the service-worker path in real Chrome/Edge using `#/check`.

## Working agreements
- Don't build ahead of approval. Phase plans and the proof of concept get the teacher's sign-off first.
- Never run destructive git operations (history rewrites, force pushes) without explicit approval.
