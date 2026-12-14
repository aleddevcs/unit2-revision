// Copies the Python runtime (Pyodide core) and coi-serviceworker from node_modules
// into public/, so they are served from our own origin. College firewalls may block CDNs.
// The copies are gitignored; the pinned versions live in package.json.
import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pyodideSrc = join(root, "node_modules", "pyodide");
const pyodideDest = join(root, "public", "pyodide");

const copies = [
  ...["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"].map(
    (name) => [join(pyodideSrc, name), join(pyodideDest, name)],
  ),
  [join(root, "node_modules", "coi-serviceworker", "coi-serviceworker.min.js"), join(root, "public", "coi-serviceworker.js")],
];

let copied = 0;
for (const [from, to] of copies) {
  if (!existsSync(from)) {
    console.error(`Missing ${from}. Run "npm install" first.`);
    process.exit(1);
  }
  mkdirSync(dirname(to), { recursive: true });
  if (existsSync(to) && statSync(to).size === statSync(from).size && statSync(to).mtimeMs >= statSync(from).mtimeMs) continue;
  copyFileSync(from, to);
  copied++;
}
console.log(`Runtime files ready in public/ (${copied} copied, ${copies.length - copied} up to date).`);
