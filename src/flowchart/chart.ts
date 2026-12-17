// Flowcharts: what one is, running one like a program, and checking it against a question's test cases.
// Shapes follow the exam's conventions: Start/Stop (rounded), Input/Output (parallelogram), Process (rectangle)
// and Decision (diamond, with Yes and No arrows out).
import type { CheckOutcome, Detail } from "../checker/checks";
import { FlowError, assign, evaluate, inputValue, parseExpr, parseList, show, type Expr, type Memory, type Value } from "./expr";

export type ShapeKind = "start" | "stop" | "io" | "process" | "decision";
export const SHAPE_KINDS: ShapeKind[] = ["start", "stop", "io", "process", "decision"];
export const KIND_NAMES: Record<ShapeKind, string> = {
  start: "Start",
  stop: "Stop",
  io: "Input/Output",
  process: "Process",
  decision: "Decision",
};

export interface Shape {
  id: string;
  kind: ShapeKind;
  text: string;
  /** Top-left corner on the canvas. */
  x: number;
  y: number;
  /** Where the arrow out goes (every shape except Stop and Decision). */
  next?: string | null;
  /** A decision's two arrows. */
  yes?: string | null;
  no?: string | null;
}

export interface Chart {
  shapes: Shape[];
}

/** One test a flowchart question runs the chart on. */
export interface FlowCase {
  id: string;
  /** What this case tries, e.g. "Searching for a name that's in the list". */
  title: string;
  /** Variables (and lists) set up before the chart starts, e.g. names. */
  set: Record<string, Value>;
  /** What gets typed in, in order. */
  inputs: string[];
  /** Must be output, in this order (each can be part of a line). */
  outputs: string[];
  /** Must not be output. */
  not: string[];
  explain: string | null;
}

export function emptyChart(): Chart {
  return { shapes: [] };
}

/** Read a saved chart. Anything malformed is dropped rather than breaking the page. */
export function readChart(data: unknown): Chart | null {
  if (data === null || typeof data !== "object" || !Array.isArray((data as Chart).shapes)) return null;
  const shapes: Shape[] = [];
  for (const raw of (data as Chart).shapes) {
    if (raw === null || typeof raw !== "object") continue;
    const s = raw as Partial<Shape>;
    if (typeof s.id !== "string" || !SHAPE_KINDS.includes(s.kind as ShapeKind)) continue;
    const link = (v: unknown) => (typeof v === "string" ? v : null);
    shapes.push({
      id: s.id,
      kind: s.kind as ShapeKind,
      text: typeof s.text === "string" ? s.text : "",
      x: Number.isFinite(s.x) ? Number(s.x) : 0,
      y: Number.isFinite(s.y) ? Number(s.y) : 0,
      next: link(s.next),
      yes: link(s.yes),
      no: link(s.no),
    });
  }
  return { shapes };
}

export function shapeName(shape: Shape): string {
  const text = shape.text.trim().replace(/\s+/g, " ");
  if (shape.kind === "start" || shape.kind === "stop") return `the ${text || KIND_NAMES[shape.kind]} shape`;
  return text ? `the ${KIND_NAMES[shape.kind]} shape ‘${text}’` : `an empty ${KIND_NAMES[shape.kind]} shape`;
}

// ---------------------------------------------------------------------------------------------
// Reading what's written in each shape.

type Step = { t: "assign"; target: string; expr: Expr } | { t: "input"; targets: string[] } | { t: "output"; exprs: Expr[] };

const TARGET = String.raw`[A-Za-z_]\w*(?:\s*\[[^\]]*\])?`;
const IS_TARGET = new RegExp(`^${TARGET}$`);
const INPUT = /^(input|read|get|enter)\b\s*(.*)$/i;
const OUTPUT = /^(output|print|display|write|show)\b\s*(.*)$/i;
const INCREMENT = new RegExp(`^(?:increment|increase|add 1 to)\\s+(${TARGET})(?:\\s+by\\s+(.+))?$`, "i");
const SET_TO = new RegExp(`^set\\s+(${TARGET})\\s+to\\s+(.+)$`, "i");
const ASSIGN = new RegExp(`^(?:set\\s+|let\\s+)?(${TARGET})\\s*(?:=|←|<-|:=)\\s*(.+)$`, "i");
const DECLARE = /^(declare\b|[A-Za-z_]\w*(\s*\[[^\]]*\])?\s+is\s+(an?\s+)?(integer|real|float|string|char|character|boolean|bool|array)\b)/i;

function parseLine(line: string, kind: ShapeKind): Step | null {
  const input = INPUT.exec(line);
  if (input) {
    const targets = input[2].split(",").map((t) => t.trim());
    if (!targets[0] || targets.some((t) => !IS_TARGET.test(t))) {
      throw new FlowError("After input, write the variable it's stored in, like: input searchName");
    }
    if (kind !== "io") throw new FlowError("Inputs go in an Input/Output shape (a parallelogram), not here.");
    return { t: "input", targets };
  }
  const output = OUTPUT.exec(line);
  if (output) {
    if (!output[2].trim()) throw new FlowError('Say what to output, like: output "Not Found"');
    if (kind !== "io") throw new FlowError("Outputs go in an Input/Output shape (a parallelogram), not here.");
    return { t: "output", exprs: parseList(output[2]) };
  }
  if (DECLARE.test(line) && !/=/.test(line)) return null;
  let step: Step | null = null;
  const increment = INCREMENT.exec(line);
  const setTo = SET_TO.exec(line);
  const assignment = ASSIGN.exec(line);
  if (increment) {
    const target = increment[1];
    step = { t: "assign", target, expr: parseExpr(`${target} + (${increment[2] ?? "1"})`) };
  } else if (setTo) step = { t: "assign", target: setTo[1], expr: parseExpr(setTo[2]) };
  else if (assignment) step = { t: "assign", target: assignment[1], expr: parseExpr(assignment[2]) };
  if (!step) {
    throw new FlowError(
      kind === "io"
        ? "An Input/Output shape should start with input or output, like: input name"
        : "Write a step like: total = total + price",
    );
  }
  if (kind === "io") throw new FlowError("Setting a variable or working something out goes in a Process shape (a rectangle).");
  return step;
}

/** The yes/no question in a decision, without "Is", "?" or "then". */
export function decisionText(text: string): string {
  return text
    .trim()
    .replace(/^(is|if)\s+/i, "")
    .replace(/\s*\?\s*$/, "")
    .replace(/\s+then$/i, "")
    .trim();
}

type Parsed = { steps: Step[] } | { condition: Expr } | null;

function parseShape(shape: Shape): Parsed {
  if (shape.kind === "start" || shape.kind === "stop") return null;
  if (shape.kind === "decision") {
    const text = decisionText(shape.text);
    if (!text) throw new FlowError("This decision needs a yes/no question, like: i > 49?");
    return { condition: parseExpr(text) };
  }
  const lines = shape.text
    .split(/\n|;/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) throw new FlowError("This shape is empty. Write what it does in it.");
  return { steps: lines.map((l) => parseLine(l, shape.kind)).filter((s): s is Step => s !== null) };
}

/** Variable names the chart gives a value to, for spotting text that's missing its speech marks. */
function namesGivenValues(chart: Chart): Set<string> {
  const names = new Set<string>();
  for (const shape of chart.shapes) {
    try {
      const parsed = parseShape(shape);
      if (parsed && "steps" in parsed) {
        for (const step of parsed.steps) {
          if (step.t === "assign") names.add(step.target.replace(/\[.*$/, "").trim().toLowerCase());
          if (step.t === "input") step.targets.forEach((t) => names.add(t.replace(/\[.*$/, "").trim().toLowerCase()));
        }
      }
    } catch {
      // Reported when the shape is reached.
    }
  }
  return names;
}

// ---------------------------------------------------------------------------------------------
// Running.

export interface RunResult {
  outputs: string[];
  /** Why the run stopped early, in plain words. Null if it reached Stop. */
  error: string | null;
  /** The shape the error happened in. */
  errorShape: string | null;
  /** Shape ids in the order they were reached (the first few hundred). */
  path: string[];
  inputsUsed: number;
  /** Variables at the end, for showing learners. */
  memory: Memory;
}

export const STEP_LIMIT = 5000;

export function runChart(chart: Chart, test: { inputs?: string[]; set?: Record<string, Value> }, limit = STEP_LIMIT): RunResult {
  const memory: Memory = new Map();
  for (const [name, value] of Object.entries(test.set ?? {})) memory.set(name.toLowerCase(), structuredClone(value));
  const inputs = test.inputs ?? [];
  const result: RunResult = { outputs: [], error: null, errorShape: null, path: [], inputsUsed: 0, memory };
  const fail = (message: string, shape: Shape | null = null) => {
    result.error = message;
    result.errorShape = shape?.id ?? null;
    return result;
  };

  const byId = new Map(chart.shapes.map((s) => [s.id, s]));
  const starts = chart.shapes.filter((s) => s.kind === "start");
  if (starts.length === 0) return fail("There's no Start shape, so the chart has nowhere to begin.");
  if (starts.length > 1) return fail("There's more than one Start shape. A flowchart has just one.");
  if (!chart.shapes.some((s) => s.kind === "stop")) return fail("There's no Stop shape, so the chart can never finish.");

  const parsed = new Map<string, Parsed>();
  let given: Set<string> | null = null;
  let shape: Shape = starts[0];
  for (let count = 0; ; count++) {
    if (count > limit) {
      return fail(
        `The chart went through more than ${limit} shapes without reaching Stop, so it probably loops forever. Check the loop's decision, and that something changes each time round.`,
        shape,
      );
    }
    if (result.path.length < 500) result.path.push(shape.id);
    if (shape.kind === "stop") return result;

    try {
      if (!parsed.has(shape.id)) parsed.set(shape.id, parseShape(shape));
      const p = parsed.get(shape.id)!;
      let nextId: string | null | undefined;
      if (p && "condition" in p) {
        const answer = evaluate(p.condition, memory);
        if (typeof answer !== "boolean") throw new FlowError("A decision needs a yes/no question, like: i > 49?");
        nextId = answer ? shape.yes : shape.no;
        if (!nextId || !byId.has(nextId)) return fail(`${cap(shapeName(shape))} has no ${answer ? "Yes" : "No"} arrow, so the chart gets stuck there.`, shape);
      } else {
        for (const step of p && "steps" in p ? p.steps : []) {
          if (step.t === "assign") assign(step.target, evaluate(step.expr, memory), memory);
          else if (step.t === "input") {
            for (const target of step.targets) {
              if (result.inputsUsed >= inputs.length) {
                const typed = inputs.length ? inputs.map((i) => `"${i}"`).join(", ") : "nothing";
                return fail(`The chart asks for more input than this test types in (it types ${typed}). Does it ask again when it shouldn't?`, shape);
              }
              assign(target, inputValue(inputs[result.inputsUsed++]), memory);
            }
          } else {
            const line = step.exprs.map((e) => show(evaluate(e, memory))).join(" ").replace(/\s+/g, " ").trim();
            result.outputs.push(line);
          }
        }
        nextId = shape.next;
        if (!nextId || !byId.has(nextId)) return fail(`${cap(shapeName(shape))} has no arrow out of it, so the chart gets stuck there.`, shape);
      }
      shape = byId.get(nextId)!;
    } catch (e) {
      if (!(e instanceof FlowError)) throw e;
      let message = e.message;
      const missing = /^(\w+) hasn't been given a value yet\.$/.exec(message);
      if (missing) {
        given ??= namesGivenValues(chart);
        if (!given.has(missing[1].toLowerCase()) && !memory.has(missing[1].toLowerCase())) {
          message += " If it's meant to be words, put them in speech marks.";
        }
      }
      return fail(`In ${shapeName(shape)}: ${message}`, shape);
    }
  }
}

const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

// ---------------------------------------------------------------------------------------------
// Checking against a question's cases.

/** Words and numbers, lower case, so "Found at position: 3" matches "found at position 3". */
function words(text: string): string[] {
  return (text.toLowerCase().match(/-?\d+(?:\.\d+)?|[a-z]+/g) ?? []).map((w) => (/^-?\d/.test(w) ? String(Number(w)) : w));
}

function lineHas(line: string, wanted: string): boolean {
  const have = words(line);
  const want = words(wanted);
  if (want.length === 0) return true;
  for (let i = 0; i + want.length <= have.length; i++) {
    if (want.every((w, k) => have[i + k] === w)) return true;
  }
  return false;
}

const quoteList = (items: string[]) => (items.length ? items.map((o) => `"${o}"`).join(", ") : "nothing");

export function checkCase(chart: Chart, test: FlowCase): CheckOutcome {
  const run = runChart(chart, test);
  const details: Detail[] = [];
  if (test.inputs.length) details.push({ label: "Typed in", text: test.inputs.join("\n") });
  details.push({ label: "Your chart output", text: run.outputs.length ? run.outputs.join("\n") : "(nothing)" });
  const base = { id: test.id, title: test.title, details, ...(test.explain ? { hint: test.explain } : {}) };
  if (run.error) return { ...base, passed: false, message: run.error };

  let from = 0;
  for (const wanted of test.outputs) {
    const at = run.outputs.findIndex((line, i) => i >= from && lineHas(line, wanted));
    if (at === -1) {
      const anywhere = run.outputs.some((line) => lineHas(line, wanted));
      return {
        ...base,
        passed: false,
        message: anywhere ? `Your chart outputs "${wanted}", but not in the right order.` : `Your chart never outputs "${wanted}".`,
      };
    }
    from = at;
  }
  const extra = test.not.filter((bad) => run.outputs.some((line) => lineHas(line, bad)));
  if (extra.length) return { ...base, passed: false, message: `Your chart outputs ${quoteList(extra)}, which it shouldn't here.` };
  return { ...base, passed: true, message: "Right." };
}

export function checkChart(chart: Chart | null | undefined, cases: FlowCase[]): CheckOutcome[] {
  if (!chart || chart.shapes.length === 0) {
    return cases.map((c) => ({ id: c.id, title: c.title, passed: false, message: "Your flowchart is empty.", details: [] }));
  }
  return cases.map((c) => checkCase(chart, c));
}

// ---------------------------------------------------------------------------------------------
// Text versions, for the AI-feedback prompt and for screen readers.

/** The chart as numbered lines, following the arrows from Start. */
export function chartText(chart: Chart | null | undefined): string {
  if (!chart || chart.shapes.length === 0) return "";
  const order: Shape[] = [];
  const seen = new Set<string>();
  const byId = new Map(chart.shapes.map((s) => [s.id, s]));
  const visit = (id: string | null | undefined) => {
    const queue = [id];
    while (queue.length) {
      const shape = byId.get(queue.shift() ?? "");
      if (!shape || seen.has(shape.id)) continue;
      seen.add(shape.id);
      order.push(shape);
      queue.push(...(shape.kind === "decision" ? [shape.yes, shape.no] : [shape.next]));
    }
  };
  chart.shapes.filter((s) => s.kind === "start").forEach((s) => visit(s.id));
  chart.shapes.forEach((s) => visit(s.id));
  const number = new Map(order.map((s, i) => [s.id, i + 1]));
  const to = (id: string | null | undefined) => (id && number.has(id) ? `go to ${number.get(id)}` : "no arrow");
  return order
    .map((s, i) => {
      const text = s.text.trim().replace(/\s*\n\s*/g, "; ") || "(empty)";
      const what = `${i + 1}. [${KIND_NAMES[s.kind]}] ${s.kind === "start" || s.kind === "stop" ? s.text.trim() || KIND_NAMES[s.kind] : text}`;
      if (s.kind === "stop") return what;
      if (s.kind === "decision") return `${what}: Yes, ${to(s.yes)}. No, ${to(s.no)}.`;
      return `${what}, then ${to(s.next)}.`;
    })
    .join("\n");
}
