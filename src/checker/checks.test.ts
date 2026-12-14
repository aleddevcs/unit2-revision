import { describe, expect, it } from "vitest";
import type { RunResult } from "../runner/PythonRunner";
import { evaluateCheck, findFile, matches, normaliseText, type FileCheck, type IoCheck } from "./checks";

const run = (partial: Partial<RunResult>): RunResult => ({
  status: "ok",
  output: "",
  files: {},
  truncated: false,
  transcript: partial.output ?? "",
  gui: null,
  ...partial,
});

const ioCheck: IoCheck = {
  kind: "io",
  id: "count",
  title: "Shows the count",
  inputs: ["C103", "Flapjack", "20/01/2027"],
  expect: { mode: "contains", value: "Items on file: 3" },
  expectText: 'It should say "Items on file: 3".',
  normalise: { collapseSpaces: true },
};

const fileCheck: FileCheck = {
  kind: "file",
  id: "saved",
  title: "Saves the record",
  inputs: ["C103", "Flapjack", "20/01/2027"],
  file: "stockDetails.txt",
  expect: { mode: "regex", value: "^C103 +Flapjack +20/01/2027 *$" },
  expectText: "A new line for C103.",
};

describe("normaliseText", () => {
  it("unifies line endings and collapses spaces", () => {
    expect(normaliseText("a  \t b\r\nc", { collapseSpaces: true })).toBe("a b\nc");
  });
  it("trims line ends and outer blank lines", () => {
    expect(normaliseText("\n hi   \nthere  \n\n", { trim: true })).toBe("hi\nthere");
  });
});

describe("matches", () => {
  it("handles contains, exact and regex", () => {
    expect(matches("Items on file:  3\n", { mode: "contains", value: "Items on file: 3" }, { collapseSpaces: true })).toBe(true);
    expect(matches("3\n", { mode: "exact", value: "3" }, { trim: true })).toBe(true);
    expect(matches("x\nC103   Flapjack   20/01/2027   \n", fileCheck.expect)).toBe(true);
  });
  it("respects ignoreCase", () => {
    expect(matches("SAVED", { mode: "contains", value: "saved" })).toBe(false);
    expect(matches("SAVED", { mode: "contains", value: "saved" }, { ignoreCase: true })).toBe(true);
  });
});

describe("findFile", () => {
  it("finds exact and case-insensitive names", () => {
    expect(findFile({ "stockDetails.txt": "a" }, "stockDetails.txt")?.caseMismatch).toBe(false);
    expect(findFile({ "StockDetails.TXT": "a" }, "stockDetails.txt")?.caseMismatch).toBe(true);
    expect(findFile({ "other.txt": "a" }, "stockDetails.txt")).toBeNull();
  });
});

describe("evaluateCheck", () => {
  it("passes matching output", () => {
    expect(evaluateCheck(ioCheck, run({ output: "Saved.\nItems on file: 3\n" })).passed).toBe(true);
  });
  it("explains wrong output and shows what was printed", () => {
    const outcome = evaluateCheck(ioCheck, run({ output: "Items on file: Ellipsis\n" }));
    expect(outcome.passed).toBe(false);
    expect(outcome.details.map((d) => d.text).join()).toContain("Ellipsis");
  });
  it("reports timeouts, errors and running out of input", () => {
    expect(evaluateCheck(ioCheck, run({ status: "timeout" })).message).toMatch(/didn't finish/);
    expect(evaluateCheck(ioCheck, run({ status: "need-input" })).message).toMatch(/more input/);
    expect(evaluateCheck(ioCheck, run({ status: "error", output: "NameError" })).message).toMatch(/error/);
  });
  it("checks files and warns about name case", () => {
    const content = "C101 x\nC103                Flapjack            20/01/2027          \n";
    expect(evaluateCheck(fileCheck, run({ files: { "stockDetails.txt": content } }))).toMatchObject({ passed: true, warning: undefined });
    expect(evaluateCheck(fileCheck, run({ files: { "STOCKDETAILS.txt": content } })).warning).toMatch(/exact name/);
    expect(evaluateCheck(fileCheck, run({ files: {} })).message).toMatch(/no file called/);
  });
});
