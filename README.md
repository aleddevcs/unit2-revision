# Unit 2 Revision

A revision site for WJEC/Eduqas AS Computer Science Unit 2. Python runs in the browser (Pyodide), so there's no server and no login. Status: **proof of concept**.

- `#/` (Try it): code editor, Run / Check / Stop, console with `input()`, and a file written and read back.
- `#/check` (College machine check): tests the browser, input mode, storage, Stop and the time limit, with a report you can copy.

## Run it locally

```powershell
npm install
npm run dev
```

Then open http://localhost:5173/unit2-revision/.

- `npm test`: unit tests for the check engine.
- `npm run build`: type-check, build into `dist/`, and run `scripts/check-dist.mjs`. That script fails if PDFs or lines copied from `source/` end up in the build.
- `npm run preview`: serve `dist/` without isolation headers, the same way GitHub Pages does.

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`, which tests, builds and publishes to GitHub Pages. In the repo's **Settings → Pages**, set **Source** to **GitHub Actions** (one-off).

## Private material

`source/` (past papers, mark schemes, starters and the embargoed 2026 paper) is gitignored and must never be committed or published. See `CLAUDE.md`.
