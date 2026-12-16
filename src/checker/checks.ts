// Check types, as they come from /content (via scripts/content.mjs):
//   io, file, message: run the whole program (this file). Any of them can drive a tkinter window first with `steps`.
//   function: call one function with arguments and inputs (functionCheck.ts).
//   static: look at the shape of the code without running it (staticCheck.ts).
//   starter-intact: the supplied starter lines are still there (starterIntact.ts).
// runCheck.ts runs any of them.
import type { PlainValue } from "../runner/facts";
import type { GuiEvent } from "../runner/gui";
import type { RunResult } from "../runner/PythonRunner";

/** A window step written in a check: type into a box (found by its label), click a button (by its text), or answer a message box. */
export type CheckStep = Extract<GuiEvent, { type: "set" } | { button: string } | { type: "answer" }>;

export interface Match {
  mode: "contains" | "exact" | "regex";
  value: string;
}

export interface Normalise {
  /** Ignore spaces at the ends of lines and blank lines at the start and end. */
  trim?: boolean;
  /** Treat runs of spaces or tabs as one space. */
  collapseSpaces?: boolean;
  ignoreCase?: boolean;
}

interface CheckBase {
  id: string;
  title: string;
  /** What we expect, in plain words, shown when the check fails. */
  expectText: string;
  hint?: string;
}

interface WholeProgramCheck extends CheckBase {
  inputs: string[];
  /** Window steps, in order. Leave out for programs without a window. */
  steps?: CheckStep[];
  expect: Match;
  normalise?: Normalise;
}

export interface IoCheck extends WholeProgramCheck {
  kind: "io";
}

export interface FileCheck extends WholeProgramCheck {
  kind: "file";
  file: string;
}

/** Passes if a message box's text (title and message) matches. */
export interface MessageCheck extends WholeProgramCheck {
  kind: "message";
  /** Only count boxes of this kind: info, warning, error, question. */
  messageKind?: string;
}

export interface FunctionCase {
  args: PlainValue[];
  /** Typed in if the function calls input(). */
  inputs: string[];
  /** The return value it should give. Wrapped so that "should return None" (null) differs from "not checked". */
  returns?: { value: PlainValue };
  /** Text its printed output should contain. */
  prints?: string;
  /** Why this case matters, in plain words, e.g. "0 is too small, so it should be rejected". */
  explain?: string;
}

/** Calls one function, once per case, each time in a fresh program. */
export interface FunctionCheck extends CheckBase {
  kind: "function";
  function: string;
  cases: FunctionCase[];
}

export type StaticRule =
  /** Every open() is in a `with` statement, and there's at least one. */
  | { type: "with-open"; in?: string }
  /** At least `count` validation loops that use a flag (valid = False ... while valid == False), optionally with an if/elif chain. */
  | { type: "validation-loop"; in?: string; count: number; ifElif: boolean }
  /** Uses these constructs (for, while, if, elif, def, return, try, with, break, ...) or calls these names (strip, append, len, ...). */
  | { type: "uses"; names: string[]; in?: string }
  | { type: "avoids"; names: string[]; in?: string }
  /** Defines these functions. */
  | { type: "defines"; names: string[] }
  /** At least `min` comments; `newOnly` doesn't count the starter's own; `everyFunction` needs one in or just above each def. */
  | { type: "comments"; min: number; newOnly: boolean; everyFunction: boolean };

/** Looks at the code without running it. */
export interface StaticCheck extends CheckBase {
  kind: "static";
  rule: StaticRule;
}

/** The starter's lines are all still there, in order (lines with a `...` gap may change). */
export interface StarterIntactCheck extends CheckBase {
  kind: "starter-intact";
}

export type RunCheckKind = IoCheck | FileCheck | MessageCheck;
export type Check = RunCheckKind | FunctionCheck | StaticCheck | StarterIntactCheck;

export interface Detail {
  label: string;
  text: string;
}

export interface CheckOutcome {
  id: string;
  title: string;
  passed: boolean;
  message: string;
  details: Detail[];
  warning?: string;
  hint?: string;
}

export function normaliseText(text: string, options: Normalise = {}): string {
  let result = text.replace(/\r\n?/g, "\n");
  if (options.collapseSpaces) result = result.replace(/[ \t]+/g, " ");
  if (options.trim) result = result.split("\n").map((line) => line.trimEnd()).join("\n").trim();
  if (options.ignoreCase) result = result.toLowerCase();
  return result;
}

export function matches(actual: string, expect: Match, options: Normalise = {}): boolean {
  const text = normaliseText(actual, options);
  if (expect.mode === "regex") {
    return new RegExp(expect.value, options.ignoreCase ? "mi" : "m").test(text);
  }
  const wanted = normaliseText(expect.value, options);
  return expect.mode === "exact" ? text === wanted : text.includes(wanted);
}

/** Find a file by name. Windows (and IDLE) ignore case in file names; the browser doesn't, so we match either way and warn. */
export function findFile(files: Record<string, string>, wanted: string): { name: string; content: string; caseMismatch: boolean } | null {
  if (wanted in files) return { name: wanted, content: files[wanted], caseMismatch: false };
  const lower = wanted.toLowerCase();
  const name = Object.keys(files).find((candidate) => candidate.toLowerCase() === lower);
  return name === undefined ? null : { name, content: files[name], caseMismatch: true };
}

export function show(text: string): string {
  return text === "" ? "(nothing)" : text;
}

export function describeStep(step: CheckStep): string {
  if (step.type === "answer") return `Answered the message box: ${step.value ?? "Cancel"}`;
  if (step.type === "click") return `Clicked "${step.button}"`;
  return `Typed "${step.value}" into "${"field" in step ? step.field : step.var}"`;
}

function inputsDetail(check: RunCheckKind): Detail {
  if (check.steps?.length) {
    const lines = [...check.inputs.map((value) => `> ${value}`), ...check.steps.map(describeStep)];
    return { label: "What this check did", text: lines.join("\n") };
  }
  return {
    label: "Inputs this check typed in",
    text: check.inputs.length ? check.inputs.map((value) => `> ${value}`).join("\n") : "(none)",
  };
}

function messagesText(run: RunResult): string {
  const messages = run.gui?.messages ?? [];
  return messages.length ? messages.map((m) => `[${m.kind}] ${m.title ? `${m.title}: ` : ""}${m.message}`).join("\n") : "(none)";
}

/** Problems that stop the check before we look at output or files. */
function runProblem(check: RunCheckKind, run: RunResult, timeoutMs: number): CheckOutcome | null {
  const base = { id: check.id, title: check.title, passed: false, hint: check.hint };
  if (check.steps?.length && run.status !== "timeout" && run.status !== "stopped") {
    if (!run.gui && run.status !== "error") {
      return {
        ...base,
        message: "This check needs your program to open a window, but it didn't. Did you remove Tk() or the window code?",
        details: [{ label: "Your program's output", text: show(run.transcript) }],
      };
    }
    const problems = run.gui?.problems ?? [];
    if (problems.length) {
      return {
        ...base,
        message: `The check couldn't use your window: ${problems[0]} Check the label and button text match the task.`,
        details: [inputsDetail(check), { label: "What happened", text: show(run.transcript) }],
      };
    }
    if (run.gui && run.gui.callbackErrors > 0) {
      return {
        ...base,
        message: "Your program hit an error when the check used the window. Read the last line of the error first.",
        details: [inputsDetail(check), { label: "What happened", text: show(run.transcript) }],
      };
    }
  }
  switch (run.status) {
    case "timeout":
      return {
        ...base,
        message: `Your program didn't finish within ${Math.round(timeoutMs / 1000)} seconds. Check for a loop that never ends.`,
        details: [inputsDetail(check), { label: "Output before it was stopped", text: show(run.transcript) }],
      };
    case "need-input":
      return {
        ...base,
        message:
          "Your program asked for more input than this check gives. Often this means validation rejected a value it should have accepted, or the program asks for something the task didn't mention.",
        details: [inputsDetail(check), { label: "Your program's output", text: show(run.transcript) }],
      };
    case "error":
      return {
        ...base,
        message: "Your program stopped with an error before it finished. Read the last line of the error first.",
        details: [inputsDetail(check), { label: "Your program's output", text: show(run.transcript) }],
      };
    case "stopped":
      return { ...base, message: "The check was stopped.", details: [] };
    default:
      return null;
  }
}

export function evaluateCheck(check: RunCheckKind, run: RunResult, timeoutMs = 5_000): CheckOutcome {
  const problem = runProblem(check, run, timeoutMs);
  if (problem) return problem;
  const base = { id: check.id, title: check.title, hint: check.hint };

  if (check.kind === "io") {
    if (matches(run.output, check.expect, check.normalise)) {
      return { ...base, passed: true, message: "Passed.", details: [] };
    }
    return {
      ...base,
      passed: false,
      message: `The output wasn't what we expected. ${check.expectText}`,
      details: [inputsDetail(check), { label: "Your program printed", text: show(run.transcript) }],
    };
  }

  if (check.kind === "message") {
    const boxes = (run.gui?.messages ?? []).filter((m) => !check.messageKind || m.kind === check.messageKind);
    if (boxes.some((m) => matches(`${m.title}\n${m.message}`, check.expect, check.normalise))) {
      return { ...base, passed: true, message: "Passed.", details: [] };
    }
    return {
      ...base,
      passed: false,
      message: `Your program didn't show the message box we expected. ${check.expectText}`,
      details: [inputsDetail(check), { label: "Message boxes your program showed", text: messagesText(run) }],
    };
  }

  const found = findFile(run.files, check.file);
  if (!found) {
    const names = Object.keys(run.files);
    return {
      ...base,
      passed: false,
      message: `After running, there's no file called ${check.file}.`,
      details: [inputsDetail(check), { label: "Files after running", text: names.length ? names.join("\n") : "(none)" }],
    };
  }
  const warning = found.caseMismatch
    ? `Your file is called ${found.name} but the task says ${check.file}. IDLE on Windows won't notice the difference, but use the exact name.`
    : undefined;
  if (matches(found.content, check.expect, check.normalise)) {
    return { ...base, passed: true, message: "Passed.", details: [], warning };
  }
  return {
    ...base,
    passed: false,
    message: `${found.name} doesn't contain what we expected. ${check.expectText}`,
    details: [inputsDetail(check), { label: `${found.name} after running`, text: show(found.content) }],
    warning,
  };
}
