// Marking Section A answers (choices, gaps and table cells). No Python: it's plain comparison, so it's instant.
// A Section A answer is saved in progress as JSON (in the step's `code`), so export and import need no changes.
import type { AnswerForm, AnswerItem, ChoiceItem, Question } from "../content/types";
import type { CheckOutcome } from "./checks";
import { chartText, checkChart, readChart, type Chart } from "../flowchart/chart";

export type AnswerValue = string | string[];

/** Everything a learner has entered for one Section A question. */
export interface AnswerState {
  /** Choices, gaps and cells: item id -> what they entered. */
  values: Record<string, AnswerValue>;
  /** Written answers typed as text. */
  text?: string;
  /** Written answers typed into a table: rows of cells. */
  table?: string[][];
  /** Mark-scheme points the learner ticked when checking their own written answer (by position). */
  ticked?: number[];
  /** Flowchart answers. */
  chart?: Chart;
}

export function emptyState(): AnswerState {
  return { values: {} };
}

/** Read a saved answer. Anything unreadable starts empty rather than breaking the page. */
export function parseState(saved: string | undefined): AnswerState {
  if (!saved) return emptyState();
  try {
    const data = JSON.parse(saved) as Partial<AnswerState>;
    if (data === null || typeof data !== "object" || typeof data.values !== "object" || data.values === null) return emptyState();
    return {
      values: data.values,
      ...(typeof data.text === "string" ? { text: data.text } : {}),
      ...(Array.isArray(data.table) ? { table: data.table.map((row) => (Array.isArray(row) ? row.map((c) => String(c ?? "")) : [])) } : {}),
      ...(Array.isArray(data.ticked) ? { ticked: data.ticked.filter((n) => Number.isInteger(n)) } : {}),
      ...(readChart(data.chart) ? { chart: readChart(data.chart)! } : {}),
    };
  } catch {
    return emptyState();
  }
}

export function stateText(state: AnswerState): string {
  return JSON.stringify(state);
}

/** Tidy typed text: no spaces at the ends, single spaces inside, straight quotes, lower case. */
export function tidy(text: string): string {
  return text
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** A number typed in a cell, allowing £, commas and spaces. Null if it isn't one. */
export function asNumber(text: string): number | null {
  const cleaned = text.replace(/[£,\s]/g, "");
  if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return null;
  return Number(cleaned);
}

function sameText(given: string, wanted: string, numeric: boolean): boolean {
  if (numeric) {
    const a = asNumber(given);
    const b = asNumber(wanted);
    if (a !== null && b !== null) return Math.abs(a - b) < 1e-9;
  }
  return tidy(given) === tidy(wanted);
}

/** Is this answer right for this item? */
export function isRight(item: AnswerItem | ChoiceItem, value: AnswerValue | undefined): boolean {
  if ("multiple" in item && item.multiple) {
    const picked = Array.isArray(value) ? value : value ? [value] : [];
    return picked.length === item.accept.length && item.accept.every((wanted) => picked.some((p) => sameText(p, wanted, false)));
  }
  const given = Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
  return given.trim() !== "" && item.accept.some((wanted) => sameText(given, wanted, item.numeric));
}

function shown(value: AnswerValue | undefined): string {
  if (Array.isArray(value)) return value.length ? value.join(", ") : "";
  return (value ?? "").trim();
}

/** One result per item, in the same shape as code checks, so marks and results work the same way. */
export function markAnswers(form: AnswerForm, values: Record<string, AnswerValue>, chart?: Chart | null): CheckOutcome[] {
  if (form.kind === "flowchart") return checkChart(chart ?? form.given, form.cases);
  return form.items.map((item: AnswerItem | ChoiceItem) => {
    const value = values[item.id];
    const base = { id: item.id, title: item.title, details: [] };
    if (isRight(item, value)) return { ...base, passed: true, message: "Right." };
    const given = shown(value);
    let message: string;
    if (given === "") message = form.kind === "choice" ? "You haven't picked an answer yet." : "This one is empty.";
    else if ("multiple" in item && item.multiple) message = `You picked: ${given}. That's not quite the right set: check each one.`;
    else message = `You put "${given}", which isn't right.`;
    return { ...base, passed: false, message, ...(item.explain ? { hint: item.explain } : {}) };
  });
}

/** The answer key as answers, for "Show the answers" and for proving the key in CI. */
export function keyValues(form: AnswerForm): Record<string, AnswerValue> {
  const values: Record<string, AnswerValue> = {};
  if (form.kind === "flowchart") return values;
  for (const item of form.items as (AnswerItem | ChoiceItem)[]) {
    values[item.id] = "multiple" in item && item.multiple ? [...item.accept] : item.accept[0];
  }
  return values;
}

function markdownTable(columns: string[], rows: string[][]): string {
  const clean = (cell: string) => cell.replace(/\|/g, "\\|").replace(/\n/g, " ").trim() || " ";
  return [columns, columns.map(() => "---"), ...rows].map((row) => `| ${row.map(clean).join(" | ")} |`).join("\n");
}

/** The learner's answer as plain text, for the AI-feedback prompt and the Word download. */
export function answerText(question: Pick<Question, "answerForm">, state: AnswerState): string {
  const form = question.answerForm;
  if (!form) return "";
  switch (form.kind) {
    case "written":
      if (form.format === "table") {
        const rows = (state.table ?? []).filter((row) => row.some((cell) => cell.trim() !== ""));
        return rows.length ? markdownTable(form.columns, rows) : "";
      }
      return state.text ?? "";
    case "flowchart":
      return chartText(state.chart ?? form.given);
    case "choice":
      return form.items.map((item) => `${item.ask}\nAnswer: ${shown(state.values[item.id]) || "(no answer)"}`).join("\n\n");
    case "gaps":
      return form.text.replace(/\[\[([a-z0-9-]+)\]\]/g, (_, id: string) => `[${shown(state.values[id]) || "…"}]`);
    case "grid":
      return markdownTable(
        form.columns,
        form.rows.map((row) => row.map((cell) => (typeof cell === "string" ? cell : shown(state.values[cell.blank]) || "?"))),
      );
  }
}

/** How many results a question's check gives: one per test, or one per Section A item. */
export function checkCount(question: Pick<Question, "answerForm" | "tests">): number {
  return question.answerForm ? question.answerForm.items.length : question.tests.length;
}
