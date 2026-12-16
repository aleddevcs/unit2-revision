// "starter-intact" checks: the code the question gives you is still there. Exam questions say not to change it.
// Every starter line must still appear, in the same order, with these allowances:
// - lines with a `...` gap are where the learner writes, so they may change;
// - blank lines, comment-only lines and end-of-line comments don't count;
// - indentation must match, but tabs count as 4 spaces and trailing spaces are ignored.
import type { CheckOutcome, StarterIntactCheck } from "./checks";

/** The line without its end-of-line comment (a # that isn't inside quotes). */
export function stripComment(line: string): string {
  let quote: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === "\\") i++;
      else if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === "#") {
      return line.slice(0, i);
    }
  }
  return line;
}

function normalise(line: string): string {
  return stripComment(line.replace(/\t/g, "    ")).trimEnd();
}

/** The starter lines the learner must keep, with their line numbers (from 1). */
export function protectedLines(starter: string): { number: number; text: string }[] {
  return starter
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line, index) => ({ number: index + 1, raw: line, text: normalise(line) }))
    .filter((line) => line.text.trim() !== "" && !line.raw.includes("..."))
    .map(({ number, text }) => ({ number, text }));
}

/** Starter lines that are missing or changed (in order: each must come after the one before). */
export function missingStarterLines(starter: string, code: string): { number: number; text: string }[] {
  const mine = code.replace(/\r\n?/g, "\n").split("\n").map(normalise);
  const missing: { number: number; text: string }[] = [];
  let at = 0;
  for (const line of protectedLines(starter)) {
    const found = mine.indexOf(line.text, at);
    if (found === -1) missing.push(line);
    else at = found + 1;
  }
  return missing;
}

export function evaluateStarterIntact(check: StarterIntactCheck, starter: string | undefined, code: string): CheckOutcome {
  const base = { id: check.id, title: check.title, hint: check.hint };
  if (starter === undefined) return { ...base, passed: true, message: "Passed (this question has no starter code).", details: [] };
  const missing = missingStarterLines(starter, code);
  if (!missing.length) return { ...base, passed: true, message: "Passed.", details: [] };
  const first = missing[0];
  const more = missing.length > 1 ? ` (and ${missing.length - 1} more line${missing.length === 2 ? "" : "s"})` : "";
  return {
    ...base,
    passed: false,
    message: `Line ${first.number} of the code you were given has been changed, moved or removed${more}. Only fill in the gaps marked with ...; in the exam, changing the given code can cost marks. ${check.expectText}`.trim(),
    details: [
      {
        label: "Lines from the starter we couldn't find",
        text: missing.slice(0, 5).map((line) => `${String(line.number).padStart(3)}: ${line.text}`).join("\n") + (missing.length > 5 ? "\n..." : ""),
      },
    ],
  };
}
