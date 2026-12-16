// Runs after every build. Fails the build if private material could be published.
//  1. No PDFs in dist/.
//  2. If source/ exists locally: no distinctive line from any source/ starter file appears in dist/
//     (catches copied starters). In CI, source/ doesn't exist, so this is skipped.
//  3. Nothing from an embargoed question (content-private/) and no model or wrong solution appears in dist/.
//  4. The Python runtime and coi-serviceworker made it into dist/.
// Text is compared as letters and digits only, so quoting and escaping in the built JavaScript can't hide a match.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { fingerprintText, leakFingerprints, loadContent } from "./content.mjs";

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
// Our own Python runtime files are large and can't contain content; skip them for speed.
const distText = distFiles
  .filter((file) => textExtensions.has(extname(file).toLowerCase()) && !relative(dist, file).startsWith("pyodide"))
  .map((file) => ({ file, text: ` ${fingerprintText(readFileSync(file, "utf8"))} ` }));

function findLeaks(fingerprints, describe) {
  for (const { file, text } of distText) {
    for (const { text: fingerprint, why } of fingerprints) {
      if (text.includes(` ${fingerprint} `)) problems.push(`${relative(root, file)} contains text from ${describe(why)}: "${fingerprint.slice(0, 70)}"`);
    }
  }
}

if (existsSync(source)) {
  const fingerprints = new Map();
  for (const file of walk(source).filter((f) => extname(f).toLowerCase() === ".py")) {
    for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
      const trimmed = line.trim();
      // Distinctive lines only. Import lines (e.g. "from tkinter import messagebox") are shared by every tkinter program.
      if (/^(from\s+\S+\s+)?import\s/.test(trimmed)) continue;
      const fingerprint = fingerprintText(trimmed);
      if (fingerprint.length >= 25 && fingerprint.split(" ").length >= 4) fingerprints.set(fingerprint, relative(root, file));
    }
  }
  findLeaks([...fingerprints].map(([text, why]) => ({ text, why })), (why) => `the private file ${why}`);
  console.log(`check-dist: compared build output against ${fingerprints.size} lines from source/.`);
} else {
  console.log("check-dist: source/ not present (normal in CI); skipped the copied-line check.");
}

const content = loadContent(root, { withSolutions: true });
if (content.errors.length) problems.push(`Content files have mistakes (run npm run check-content): ${content.errors[0]}`);
const contentFingerprints = leakFingerprints(content);
findLeaks(contentFingerprints, (why) => `the ${why}`);
console.log(
  `check-dist: checked for ${contentFingerprints.length} lines from solutions and embargoed questions ` +
    `(${content.questions.filter((q) => q.embargoed).length} embargoed on this machine).`,
);

for (const required of ["pyodide/pyodide.mjs", "pyodide/pyodide.asm.wasm", "pyodide/python_stdlib.zip", "coi-serviceworker.js"]) {
  if (!existsSync(join(dist, required))) problems.push(`Missing from build output: ${required}`);
}

if (problems.length) {
  console.error("check-dist FAILED:\n  " + problems.join("\n  "));
  process.exit(1);
}
console.log(`check-dist: OK (${distFiles.length} files).`);
