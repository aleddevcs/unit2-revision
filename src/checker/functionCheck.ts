// "function" checks: call one function with arguments (and inputs, if it calls input()), then compare what it
// returns or prints. The harness runs only the program's imports, functions, classes and simple constants first,
// so code at the bottom of the program (menus, input(), windows) doesn't get in the way.
import type { CallResult, PlainValue } from "../runner/facts";
import type { RunResult } from "../runner/PythonRunner";
import { show, type CheckOutcome, type Detail, type FunctionCase, type FunctionCheck } from "./checks";

/** How Python would show a value: 'text', True, None, [1, 2], {'a': 1}. */
export function pythonRepr(value: PlainValue): string {
  if (value === null) return "None";
  if (value === true) return "True";
  if (value === false) return "False";
  if (typeof value === "number") return Number.isInteger(value) ? String(value) : String(value);
  if (typeof value === "string") {
    const quote = value.includes("'") && !value.includes('"') ? '"' : "'";
    const escaped = value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/\t/g, "\\t");
    return quote + (quote === "'" ? escaped.replace(/'/g, "\\'") : escaped) + quote;
  }
  if (Array.isArray(value)) return `[${value.map(pythonRepr).join(", ")}]`;
  return `{${Object.entries(value).map(([k, v]) => `${pythonRepr(k)}: ${pythonRepr(v)}`).join(", ")}}`;
}

/** Equal as Python would see it, except that True and 1 are different (returning 1 instead of True is worth flagging). */
export function valuesEqual(actual: PlainValue, expected: PlainValue): boolean {
  if (typeof actual === "number" && typeof expected === "number") {
    return actual === expected || Math.abs(actual - expected) <= 1e-9 * Math.max(1, Math.abs(expected));
  }
  if (actual === null || expected === null || typeof actual !== "object" || typeof expected !== "object") return actual === expected;
  if (Array.isArray(actual) !== Array.isArray(expected)) return false;
  if (Array.isArray(actual) && Array.isArray(expected)) {
    return actual.length === expected.length && actual.every((item, i) => valuesEqual(item, expected[i]));
  }
  const a = actual as Record<string, PlainValue>;
  const e = expected as Record<string, PlainValue>;
  const keys = Object.keys(e);
  return Object.keys(a).length === keys.length && keys.every((k) => k in a && valuesEqual(a[k], e[k]));
}

/** e.g. get_quantity() with inputs 0, 5   or   is_valid('C1') */
export function describeCall(check: FunctionCheck, c: FunctionCase): string {
  const call = `${check.function}(${c.args.map(pythonRepr).join(", ")})`;
  return c.inputs.length ? `${call} with inputs ${c.inputs.join(", ")}` : call;
}

function caseDetails(check: FunctionCheck, c: FunctionCase, run: RunResult, label = "What it printed"): Detail[] {
  const details: Detail[] = [{ label: "What this check did", text: `Called ${describeCall(check, c)}` }];
  if (run.transcript) details.push({ label, text: show(run.transcript) });
  return details;
}

/** Judge one case. Returns null if it passed. */
export function evaluateFunctionCase(
  check: FunctionCheck,
  c: FunctionCase,
  run: RunResult,
  call: CallResult | null,
  timeoutMs = 5_000,
): Omit<CheckOutcome, "id" | "title" | "hint"> | null {
  const name = `${check.function}()`;
  const why = c.explain ? ` ${c.explain}` : "";
  switch (run.status) {
    case "timeout":
      return {
        passed: false,
        message: `Calling ${describeCall(check, c)} didn't finish within ${Math.round(timeoutMs / 1000)} seconds. Check for a loop that never ends.${why}`,
        details: caseDetails(check, c, run),
      };
    case "need-input":
      return {
        passed: false,
        message:
          `Calling ${describeCall(check, c)} asked for more input than the check gives.` +
          (c.inputs.length ? ` It should have accepted one of those inputs by the end.${why}` : " It shouldn't ask for any input."),
        details: caseDetails(check, c, run),
      };
    case "stopped":
      return { passed: false, message: "The check was stopped.", details: [] };
    case "error":
      return {
        passed: false,
        message: `Calling ${describeCall(check, c)} stopped with an error. Read the last line of the error first.`,
        details: caseDetails(check, c, run, "What happened"),
      };
  }
  if (!call || !call.found) {
    return {
      passed: false,
      message: `There's no function called ${name}. Check the spelling, and that it's defined with def at the left-hand edge of your program.`,
      details: [],
    };
  }
  if (call.callable === false) {
    return { passed: false, message: `${check.function} isn't a function, so it can't be called.`, details: [] };
  }
  if (c.returns) {
    const expected = c.returns.value;
    const equal = call.jsonable === true && valuesEqual(call.json ?? null, expected);
    if (!equal) {
      const got = call.repr ?? "something we couldn't read";
      // Right value, wrong type ('5' for 5): the case's explanation is beside the point, so leave it out.
      const typeOnly = call.jsonable === true && call.json !== null && expected !== null && String(call.json) === String(expected);
      const reason = typeOnly ? "" : why;
      let extra = "";
      if (call.json === null && expected !== null) extra = " Did you forget the return statement?";
      else if (typeof call.json === "string" && typeof expected === "number") extra = " It returned text, not a number: did you forget int() or float()?";
      else if (typeof call.json === "number" && typeof expected === "string") extra = " It returned a number, but text was expected.";
      return {
        passed: false,
        message: `${describeCall(check, c)} returned ${got}, but it should return ${pythonRepr(expected)}.${reason}${extra}`,
        details: caseDetails(check, c, run),
      };
    }
  }
  if (c.prints !== undefined && !run.output.includes(c.prints)) {
    return {
      passed: false,
      message: `${describeCall(check, c)} should print something containing "${c.prints}".${why}`,
      details: caseDetails(check, c, run),
    };
  }
  return null;
}
