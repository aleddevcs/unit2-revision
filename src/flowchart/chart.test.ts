import { describe, expect, it } from "vitest";
import { chartText, checkCase, checkChart, runChart, type Chart, type FlowCase, type Shape, type ShapeKind } from "./chart";
import { evaluate, parseExpr } from "./expr";

/** A chart from compact rows: [id, kind, text, next] or [id, "decision", text, yes, no]. */
function chart(...rows: [string, ShapeKind, string, string?, string?][]): Chart {
  return {
    shapes: rows.map(([id, kind, text, a, b], i): Shape =>
      kind === "decision" ? { id, kind, text, x: 0, y: i * 80, yes: a ?? null, no: b ?? null } : { id, kind, text, x: 0, y: i * 80, next: a ?? null },
    ),
  };
}

const search = chart(
  ["s", "start", "Start", "a"],
  ["a", "io", "input searchName", "b"],
  ["b", "process", "set i = 0\nfound = FALSE", "c"],
  ["c", "decision", "names[i] = searchName?", "d", "e"],
  ["d", "io", 'output "Found at position ", i', "z"],
  ["e", "process", "i = i + 1", "f"],
  ["f", "decision", "Is i > 3?", "g", "c"],
  ["g", "io", 'output "Not Found"', "z"],
  ["z", "stop", "Stop"],
);
const names = { names: ["Ali", "Bea", "Cai", "Dev"] };
const found: FlowCase = { id: "found", title: "Bea is in the list", set: names, inputs: ["Bea"], outputs: ["1"], not: ["not found"], explain: null };
const missing: FlowCase = { id: "missing", title: "Zak isn't", set: names, inputs: ["Zak"], outputs: ["Not Found"], not: [], explain: null };

describe("expressions in shapes", () => {
  const memory = new Map<string, never>();
  const value = (text: string) => evaluate(parseExpr(text), memory);

  it("understands the exam's operators", () => {
    expect(value("14 DIV 4")).toBe(3);
    expect(value("14 MOD 4")).toBe(2);
    expect(value("3 <> 4")).toBe(true);
    expect(value("3 != 3")).toBe(false);
    expect(value("2 = 2.0")).toBe(true);
    expect(value("1 < 2 AND NOT (3 < 2)")).toBe(true);
    expect(value("2 × 3")).toBe(6);
    expect(value('"Bea" = “Bea”')).toBe(true);
  });
});

describe("running a flowchart", () => {
  it("follows the arrows and the decisions", () => {
    expect(runChart(search, { inputs: ["Cai"], set: names }).outputs).toEqual(["Found at position 2"]);
    expect(runChart(search, { inputs: ["Zak"], set: names }).outputs).toEqual(["Not Found"]);
  });

  it("ignores case in variable names", () => {
    const c = chart(["s", "start", "Start", "a"], ["a", "process", "Total = 5", "b"], ["b", "io", "output total", "z"], ["z", "stop", "Stop"]);
    expect(runChart(c, {}).outputs).toEqual(["5"]);
  });

  it("explains a missing arrow", () => {
    const c = chart(["s", "start", "Start", "a"], ["a", "io", "input x"], ["z", "stop", "Stop"]);
    expect(runChart(c, { inputs: ["1"] }).error).toBe('The Input/Output shape ‘input x’ has no arrow out of it, so the chart gets stuck there.');
  });

  it("explains a decision without a No arrow", () => {
    const c = chart(["s", "start", "Start", "a"], ["a", "decision", "1 > 2?", "z"], ["z", "stop", "Stop"]);
    expect(runChart(c, {}).error).toMatch(/has no No arrow/);
  });

  it("stops a chart that loops forever", () => {
    const c = chart(["s", "start", "Start", "a"], ["a", "process", "i = 0", "b"], ["b", "decision", "i < 5?", "a", "z"], ["z", "stop", "Stop"]);
    expect(runChart(c, {}, 200).error).toMatch(/loops forever/);
  });

  it("asks for speech marks round words", () => {
    const c = chart(["s", "start", "Start", "a"], ["a", "io", "output Hello", "z"], ["z", "stop", "Stop"]);
    expect(runChart(c, {}).error).toBe('In the Input/Output shape ‘output Hello’: Hello hasn\'t been given a value yet. If it\'s meant to be words, put them in speech marks.');
  });

  it("keeps inputs and outputs in parallelograms", () => {
    const c = chart(["s", "start", "Start", "a"], ["a", "process", "input x", "z"], ["z", "stop", "Stop"]);
    expect(runChart(c, { inputs: ["1"] }).error).toMatch(/Inputs go in an Input\/Output shape/);
  });

  it("says when a list position doesn't exist", () => {
    const c = chart(["s", "start", "Start", "a"], ["a", "io", "output names[4]", "z"], ["z", "stop", "Stop"]);
    expect(runChart(c, { set: names }).error).toMatch(/names\[4\] doesn't exist: names has positions 0 to 3/);
  });

  it("says when it asks for too much input", () => {
    const c = chart(["s", "start", "Start", "a"], ["a", "io", "input x", "a"], ["z", "stop", "Stop"]);
    expect(runChart(c, { inputs: ["1", "2"] }).error).toMatch(/more input than this test types in \(it types "1", "2"\)/);
  });
});

describe("checking a flowchart against test cases", () => {
  it("passes a correct search", () => {
    expect(checkChart(search, [found, missing]).map((o) => o.passed)).toEqual([true, true]);
  });

  it("catches a search that says Not Found after every miss", () => {
    const wrong: Chart = {
      shapes: search.shapes.map((s): Shape => (s.id === "e" ? { ...s, kind: "io", text: 'output "Not Found"', next: "e2" } : s)).concat({ id: "e2", kind: "process", text: "i = i + 1", x: 0, y: 0, next: "f" }),
    };
    const outcome = checkCase(wrong, found);
    expect(outcome.passed).toBe(false);
    expect(outcome.message).toBe('Your chart outputs "not found", which it shouldn\'t here.');
  });

  it("catches a search that runs off the end of the list", () => {
    const wrong: Chart = { shapes: search.shapes.map((s) => (s.id === "f" ? { ...s, text: "i > 4?" } : s)) };
    expect(checkCase(wrong, missing).message).toMatch(/names\[4\] doesn't exist/);
  });

  it("marks an empty chart wrong", () => {
    expect(checkChart({ shapes: [] }, [found])[0].message).toBe("Your flowchart is empty.");
  });
});

describe("the chart as text", () => {
  it("numbers the shapes along the arrows", () => {
    expect(chartText(search).split("\n").slice(0, 4)).toEqual([
      "1. [Start] Start, then go to 2.",
      "2. [Input/Output] input searchName, then go to 3.",
      "3. [Process] set i = 0; found = FALSE, then go to 4.",
      "4. [Decision] names[i] = searchName?: Yes, go to 5. No, go to 6.",
    ]);
  });
});
