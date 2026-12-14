// Runs after every build. Fails the build if private source material could be published.
//  1. No PDFs in dist/.
//  2. If source/ exists locally: no distinctive line from any source/ starter file appears
//     verbatim in dist/ (catches copied starters). In CI, source/ doesn't exist, so this is skipped.
//  3. The Python runtime and coi-serviceworker made it into dist/.
// Embargo checks on /content will be added with the content pipeline.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const source = join(root, "source");
const problems = [];

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

if (!existsSync(dist)) {
  console.error("check-dist: dist/ not found. Run the build first.");
  process.exit(1);
}
const distFiles = walk(dist);

for (const file of distFiles) {
  if (extname(file).toLowerCase() === ".pdf") problems.push(`PDF in build output: ${relative(root, file)}`);
}

const textExtensions = new Set([".html", ".js", ".mjs", ".css", ".json", ".txt", ".py", ".md", ".svg", ".map"]);
const distText = distFiles
  .filter((file) => textExtensions.has(extname(file).toLowerCase()))
  .map((file) => ({ file, text: readFileSync(file, "utf8") }));

if (existsSync(source)) {
  const fingerprints = new Set();
  for (const file of walk(source).filter((f) => extname(f).toLowerCase() === ".py")) {
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
      const trimmed = line.trim();
      // Long enough to be distinctive; skip comments that are just separators, and import lines
      // (e.g. "from tkinter import messagebox"), which every tkinter program shares.
      const isImport = /^(from\s+\S+\s+)?import\s/.test(trimmed);
      if (trimmed.length >= 30 && /[a-z]/i.test(trimmed) && !isImport) fingerprints.add(trimmed);
    }
  }
  for (const { file, text } of distText) {
    for (const fingerprint of fingerprints) {
      if (text.includes(fingerprint)) {
        problems.push(`${relative(root, file)} contains a line copied from source/: ${fingerprint.slice(0, 60)}`);
      }
    }
  }
  console.log(`check-dist: compared build output against ${fingerprints.size} lines from source/.`);
} else {
  console.log("check-dist: source/ not present (normal in CI); skipped the copied-line check.");
}

for (const required of ["pyodide/pyodide.mjs", "pyodide/pyodide.asm.wasm", "pyodide/python_stdlib.zip", "coi-serviceworker.js"]) {
  if (!existsSync(join(dist, required))) problems.push(`Missing from build output: ${required}`);
}

if (problems.length) {
  console.error("check-dist FAILED:\n  " + problems.join("\n  "));
  process.exit(1);
}
console.log(`check-dist: OK (${distFiles.length} files).`);
