import { describe, expect, it } from "vitest";
import type { AnswerForm } from "../content/types";
import { answerText, asNumber, isRight, keyValues, markAnswers, parseState, stateText } from "./answers";

const grid: AnswerForm = {
  kind: "grid",
  columns: ["i", "total"],
  rows: [["0", { blank: "r1c2" }], ["1", { blank: "r2c2" }]],
  items: [
    { id: "r1c2", title: "Row 1, total", accept: ["11.7", "11.70"], numeric: true, explain: "Multiply first." },
    { id: "r2c2", title: "Row 2, total", accept: ["Yes"], numeric: false, explain: null },
  ],
};

const choice: AnswerForm = {
  kind: "choice",
  items: [
    { id: "one", title: "Pick one", ask: "Pick one", options: ["A", "B"], accept: ["B"], multiple: false, numeric: false, explain: null },
    { id: "many", title: "Pick all", ask: "Pick all", options: ["A", "B", "C"], accept: ["A", "C"], multiple: true, numeric: false, explain: "Two of them." },
  ],
};

describe("marking Section A answers", () => {
  it("compares numbers as numbers, allowing £ and trailing zeros", () => {
    expect(asNumber("£11.70")).toBe(11.7);
    expect(asNumber("1,200")).toBe(1200);
    expect(asNumber("eleven")).toBeNull();
    expect(isRight(grid.items[0], "11.700")).toBe(true);
    expect(isRight(grid.items[0], " £11.7 ")).toBe(true);
    expect(isRight(grid.items[0], "11.71")).toBe(false);
  });

  it("ignores case and extra spaces in text, but not a blank", () => {
    expect(isRight(grid.items[1], "  yes ")).toBe(true);
    expect(isRight(grid.items[1], "")).toBe(false);
    expect(isRight(grid.items[1], undefined)).toBe(false);
  });

  it("needs exactly the right set for pick-all-that-apply", () => {
    const many = choice.items[1];
    expect(isRight(many, ["C", "A"])).toBe(true);
    expect(isRight(many, ["A"])).toBe(false);
    expect(isRight(many, ["A", "B", "C"])).toBe(false);
  });

  it("explains what's wrong without giving the answer away", () => {
    const [first, second] = markAnswers(grid, { r1c2: "13", r2c2: "" });
    expect(first).toMatchObject({ id: "r1c2", passed: false, message: 'You put "13", which isn\'t right.', hint: "Multiply first." });
    expect(first.message).not.toContain("11.7");
    expect(second.message).toBe("This one is empty.");
    expect(markAnswers(choice, {})[0].message).toBe("You haven't picked an answer yet.");
  });

  it("scores the answer key as all right", () => {
    expect(markAnswers(choice, keyValues(choice)).every((o) => o.passed)).toBe(true);
    expect(markAnswers(grid, keyValues(grid)).every((o) => o.passed)).toBe(true);
  });

  it("writes answers out as text for AI feedback and the Word file", () => {
    expect(answerText({ answerForm: grid }, { values: { r1c2: "11.7" } })).toBe("| i | total |\n| --- | --- |\n| 0 | 11.7 |\n| 1 | ? |");
    const gaps: AnswerForm = { kind: "gaps", text: "a [[x]] b", choices: null, items: [{ id: "x", title: "Gap 1", accept: ["y"], numeric: false, explain: null }] };
    expect(answerText({ answerForm: gaps }, { values: {} })).toBe("a […] b");
    const table: AnswerForm = { kind: "written", format: "table", columns: ["Field", "Type"], rows: 2, items: [] };
    expect(answerText({ answerForm: table }, { values: {}, table: [["MemberID", "string"], ["", ""]] })).toBe("| Field | Type |\n| --- | --- |\n| MemberID | string |");
  });

  it("saves and reads answers, and survives anything unreadable", () => {
    const state = { values: { a: "1", b: ["x", "y"] }, text: "hello", ticked: [0, 2] };
    expect(parseState(stateText(state))).toEqual(state);
    expect(parseState("not json")).toEqual({ values: {} });
    expect(parseState('{"values": null}')).toEqual({ values: {} });
    expect(parseState(undefined)).toEqual({ values: {} });
  });
});
