# Unit 2 Revision

A revision site for WJEC/Eduqas AS Computer Science Unit 2. Python runs in the browser (Pyodide), so there's no server and no login. Status: **work in progress (Phase 1)**.

- `#/` (Topics): the topics and their steps, plus past papers.
- `#/q/<id>`: one step: the question, hints, a code editor with Run / Check / Stop, a console with `input()`, tkinter windows, and marks from the checks.
- `#/progress` (My progress): the learner's cypher, export and import of a progress file, and a table of their steps. Work saves automatically in the browser.
- `#/check` (College machine check): tests the browser, input mode, storage, Stop and the time limit, with a report you can copy.

## Adding questions

Questions are files in `content/`. See **[content/README.md](content/README.md)** for how to write them.

## Run it locally

```powershell
npm install
npm run dev
```

Then open http://localhost:5173/unit2-revision/.

- `npm run check-content`: lists any mistakes in the content files.
- `npm test`: the check engine, the browser tkinter, and every question's tests run against its model and wrong answers.
- `npm run build`: type-check, build into `dist/`, and run `scripts/check-dist.mjs`. That script fails if PDFs, lines copied from `source/`, solution code or embargoed questions end up in the build.
- `npm run preview`: serve `dist/` without isolation headers, the same way GitHub Pages does.
- `npm run preview-embargoed`: the dev server with embargoed questions from `content-private/` shown under a warning banner. Your PC only, and never part of a build.

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`, which tests, builds and publishes to GitHub Pages. In the repo's **Settings → Pages**, set **Source** to **GitHub Actions** (one-off). Pull requests are tested and built, but not published, by `.github/workflows/guard-source.yml`.

## Private material

`source/` (past papers, mark schemes, starters and the embargoed 2026 paper) and `content-private/` (embargoed questions) are gitignored and must never be committed or published. See `CLAUDE.md`.
