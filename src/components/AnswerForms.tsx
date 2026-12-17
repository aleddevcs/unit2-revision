// The Section A answer areas: choices, gaps, a grid of cells, and written answers (text or a table).
// Each shows ✓ or ✗ on its parts once checked, and the answers if the learner asks to see them.
import { Fragment, useId } from "react";
import type { AnswerValue } from "../checker/answers";
import type { AnswerForm } from "../content/types";

export interface Marked {
  /** Item id -> right or not, from the latest check. */
  results: Record<string, boolean>;
  /** Item id -> the answer, when the learner has asked to see them. */
  answers: Record<string, string> | null;
}

interface FormProps<K extends AnswerForm["kind"]> {
  form: Extract<AnswerForm, { kind: K }>;
  values: Record<string, AnswerValue>;
  onChange(id: string, value: AnswerValue): void;
  marked: Marked | null;
}

function Mark({ id, marked }: { id: string; marked: Marked | null }) {
  if (!marked || !(id in marked.results)) return null;
  const right = marked.results[id];
  return (
    <>
      <span className={`answer-mark ${right ? "pass" : "fail"}`} aria-label={right ? "right" : "not right"}>
        {right ? "✓" : "✗"}
      </span>
      {!right && marked.answers?.[id] && <span className="answer-reveal">Answer: {marked.answers[id]}</span>}
    </>
  );
}

function stateClass(id: string, marked: Marked | null): string {
  if (!marked || !(id in marked.results)) return "";
  return marked.results[id] ? "pass" : "fail";
}

export function ChoiceForm({ form, values, onChange, marked }: FormProps<"choice">) {
  const name = useId();
  return (
    <div className="answer-choice">
      {form.items.map((item, index) => {
        const value = values[item.id];
        const picked = Array.isArray(value) ? value : value ? [value] : [];
        return (
          <fieldset key={item.id} className={stateClass(item.id, marked)}>
            <legend>
              {form.items.length > 1 && <span className="part-number">{index + 1}.</span>} {item.ask}{" "}
              {item.multiple && <span className="small">(pick all that apply)</span>} <Mark id={item.id} marked={marked} />
            </legend>
            {item.options.map((option) => (
              <label key={option} className="choice-option">
                <input
                  type={item.multiple ? "checkbox" : "radio"}
                  name={`${name}-${item.id}`}
                  checked={picked.includes(option)}
                  onChange={(e) => {
                    if (!item.multiple) return onChange(item.id, option);
                    const next = e.target.checked ? [...picked, option] : picked.filter((p) => p !== option);
                    onChange(
                      item.id,
                      item.options.filter((o) => next.includes(o)),
                    );
                  }}
                />{" "}
                {option}
              </label>
            ))}
          </fieldset>
        );
      })}
    </div>
  );
}

export function GapsForm({ form, values, onChange, marked }: FormProps<"gaps">) {
  const byId = new Map(form.items.map((item) => [item.id, item]));
  const pieces = form.text.split(/\[\[([a-z0-9-]+)\]\]/);
  const longest = Math.max(8, ...(form.choices ?? []).map((c) => c.length), ...form.items.flatMap((i) => i.accept.map((a) => a.length)));
  return (
    <pre className="answer-gaps">
      {pieces.map((piece, index) => {
        if (index % 2 === 0) return <Fragment key={index}>{piece}</Fragment>;
        const item = byId.get(piece);
        if (!item) return null;
        const value = typeof values[piece] === "string" ? (values[piece] as string) : "";
        return (
          <span key={index} className={`gap ${stateClass(piece, marked)}`}>
            {form.choices ? (
              <select aria-label={item.title} value={value} onChange={(e) => onChange(piece, e.target.value)}>
                <option value="">Choose…</option>
                {form.choices.map((choice) => (
                  <option key={choice} value={choice}>
                    {choice}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                aria-label={item.title}
                value={value}
                size={Math.min(40, Math.max(6, Math.ceil(longest * 0.8)))}
                spellCheck={false}
                autoComplete="off"
                onChange={(e) => onChange(piece, e.target.value)}
              />
            )}
            <Mark id={piece} marked={marked} />
          </span>
        );
      })}
    </pre>
  );
}

export function GridForm({ form, values, onChange, marked }: FormProps<"grid">) {
  const titles = new Map(form.items.map((item) => [item.id, item.title]));
  return (
    <div className="table-scroll">
      <table className="answer-grid">
        <thead>
          <tr>
            {form.columns.map((column) => (
              <th key={column} scope="col">
                <code>{column}</code>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {form.rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) =>
                typeof cell === "string" ? (
                  <td key={c} className="given">
                    {cell}
                  </td>
                ) : (
                  <td key={c} className={stateClass(cell.blank, marked)}>
                    <input
                      type="text"
                      aria-label={titles.get(cell.blank)}
                      value={typeof values[cell.blank] === "string" ? (values[cell.blank] as string) : ""}
                      size={8}
                      spellCheck={false}
                      autoComplete="off"
                      onChange={(e) => onChange(cell.blank, e.target.value)}
                    />
                    <Mark id={cell.blank} marked={marked} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface WrittenProps {
  form: Extract<AnswerForm, { kind: "written" }>;
  text: string;
  table: string[][];
  onText(text: string): void;
  onTable(table: string[][]): void;
}

/** A written answer: a big text box, or a table with set columns where learners add and remove rows. */
export function WrittenForm({ form, text, table, onText, onTable }: WrittenProps) {
  const id = useId();
  if (form.format === "text") {
    return (
      <div className="answer-written">
        <label htmlFor={id}>Your answer</label>
        <textarea id={id} value={text} rows={16} onChange={(e) => onText(e.target.value)} spellCheck />
      </div>
    );
  }
  const rows = table.length ? table : Array.from({ length: form.rows }, () => form.columns.map(() => ""));
  const setCell = (r: number, c: number, value: string) => onTable(rows.map((row, i) => (i === r ? row.map((cell, j) => (j === c ? value : cell)) : row)));
  return (
    <div className="answer-written">
      <div className="table-scroll">
        <table className="answer-table">
          <thead>
            <tr>
              {form.columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
              <th scope="col">
                <span className="visually-hidden">Remove</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                {form.columns.map((column, c) => (
                  <td key={column}>
                    <textarea aria-label={`Row ${r + 1}, ${column}`} value={row[c] ?? ""} rows={2} onChange={(e) => setCell(r, c, e.target.value)} />
                  </td>
                ))}
                <td>
                  <button
                    type="button"
                    className="secondary small-button"
                    aria-label={`Remove row ${r + 1}`}
                    disabled={rows.length <= 1}
                    onClick={() => onTable(rows.filter((_, i) => i !== r))}
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" className="secondary" onClick={() => onTable([...rows, form.columns.map(() => "")])}>
        Add a row
      </button>
    </div>
  );
}
