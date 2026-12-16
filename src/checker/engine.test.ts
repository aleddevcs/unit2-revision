// The checking engine: function, static and starter-intact checks, and marks. Runs the real harness in Pyodide.
import { beforeAll, describe, expect, it } from "vitest";
import { runCheck, startPython } from "../test/pyodideNode";
import type { FunctionCheck, StarterIntactCheck, StaticCheck, StaticRule } from "./checks";
import { marksFromChecks } from "./marks";
import { missingStarterLines, stripComment } from "./starterIntact";

beforeAll(startPython, 60_000);

const base = { title: "A check", expectText: "" };
const fn = (fnName: string, cases: FunctionCheck["cases"]): FunctionCheck => ({ ...base, id: "f", kind: "function", function: fnName, cases });
const rule = (r: StaticRule): StaticCheck => ({ ...base, id: "s", kind: "static", rule: r });
const run = (code: string, check: FunctionCheck | StaticCheck | StarterIntactCheck, starter?: string) => runCheck(code, check, { files: {}, starter });

const GOOD = `
LIMIT = 20

def get_quantity():
    # Ask until the quantity is 1 to LIMIT
    valid = False
    while valid == False:
        quantity = input("Quantity: ")
        if not quantity.isdigit():
            print("Whole numbers only")
        elif int(quantity) < 1 or int(quantity) > LIMIT:
            print("1 to", LIMIT)
        else:
            valid = True
    return int(quantity)

def is_code(text):
    return len(text) == 4 and text[0] == "C"

def totals(items):
    return {"count": len(items), "names": tuple(items)}

window = make_window()  # never runs: only definitions run when a check calls a function
print("Main program")
answer = input("Should not be asked: ")
`;

describe("function checks", () => {
  it("call the function with arguments and inputs, without running the main program", async () => {
    const outcome = await run(
      GOOD,
      fn("get_quantity", [
        { args: [], inputs: ["0", "x", "21", "7"], returns: { value: 7 } },
        { args: [], inputs: ["20"], returns: { value: 20 } },
      ]),
    );
    expect(outcome).toMatchObject({ passed: true });
    expect(await run(GOOD, fn("is_code", [{ args: ["C123"], inputs: [], returns: { value: true } }, { args: ["X1"], inputs: [], returns: { value: false } }]))).toMatchObject({ passed: true });
    expect(await run(GOOD, fn("totals", [{ args: [["a", "b"]], inputs: [], returns: { value: { count: 2, names: ["a", "b"] } } }]))).toMatchObject({ passed: true });
  });

  it("say what was called, what came back and why it matters", async () => {
    const code = GOOD.replace("int(quantity) < 1", "int(quantity) < 0");
    const outcome = await run(code, fn("get_quantity", [{ args: [], inputs: ["0", "3"], returns: { value: 3 }, explain: "0 is too small." }]));
    expect(outcome.passed).toBe(false);
    expect(outcome.message).toBe("get_quantity() with inputs 0, 3 returned 0, but it should return 3. 0 is too small.");
  });

  it("spot a missing return, text instead of a number, and True instead of 1", async () => {
    const noReturn = await run("def f():\n    x = 5\n", fn("f", [{ args: [], inputs: [], returns: { value: 5 } }]));
    expect(noReturn.message).toContain("returned None, but it should return 5. Did you forget the return statement?");
    const text = await run("def f():\n    return input()\n", fn("f", [{ args: [], inputs: ["5"], returns: { value: 5 }, explain: "Not relevant here." }]));
    expect(text.message).toBe("f() with inputs 5 returned '5', but it should return 5. It returned text, not a number: did you forget int() or float()?");
    const bool = await run("def f():\n    return True\n", fn("f", [{ args: [], inputs: [], returns: { value: 1 } }]));
    expect(bool.passed).toBe(false);
  });

  it("explain a loop that never accepts, a missing function and an error", async () => {
    const strict = GOOD.replace("int(quantity) > LIMIT", "int(quantity) >= LIMIT");
    const stuck = await run(strict, fn("get_quantity", [{ args: [], inputs: ["20"], returns: { value: 20 }, explain: "20 is allowed." }]));
    expect(stuck.message).toContain("asked for more input than the check gives. It should have accepted one of those inputs by the end. 20 is allowed.");
    const missing = await run(GOOD, fn("get_qty", [{ args: [], inputs: [], returns: { value: 1 } }]));
    expect(missing.message).toContain("There's no function called get_qty()");
    const crash = await run("def f(x):\n    return int(x)\n", fn("f", [{ args: ["two"], inputs: [], returns: { value: 2 } }]));
    expect(crash.message).toContain("f('two') stopped with an error");
    expect(crash.details.map((d) => d.text).join("\n")).toContain("ValueError");
  });

  it("check printed output", async () => {
    const outcome = await run("def greet(name):\n    print('Hello', name)\n", fn("greet", [{ args: ["Sam"], inputs: [], prints: "Hello Sam" }]));
    expect(outcome.passed).toBe(true);
    const wrong = await run("def greet(name):\n    print('Hi', name)\n", fn("greet", [{ args: ["Sam"], inputs: [], prints: "Hello Sam" }]));
    expect(wrong.message).toBe(`greet('Sam') should print something containing "Hello Sam".`);
  });
});

describe("static checks", () => {
  it("find validation loops written the course way, with an if/elif chain", async () => {
    expect(await run(GOOD, rule({ type: "validation-loop", in: "get_quantity", count: 1, ifElif: true }))).toMatchObject({ passed: true });
    expect((await run(GOOD, rule({ type: "validation-loop", count: 2, ifElif: false }))).message).toContain("Expected 2 validation loops (one per value)");
  });

  it("explain while True loops, loops that never end, and missing elif", async () => {
    const whileTrue = "def f():\n    while True:\n        x = input()\n        if x:\n            break\n";
    expect((await run(whileTrue, rule({ type: "validation-loop", count: 1, ifElif: false }))).message).toContain("uses while True with break");
    const neverTrue = "valid = False\nwhile valid == False:\n    x = input()\n";
    expect((await run(neverTrue, rule({ type: "validation-loop", count: 1, ifElif: false }))).message).toContain("never sets the flag to True");
    const noElif = "valid = False\nwhile not valid:\n    x = input()\n    if x == '':\n        print('Blank')\n    else:\n        valid = True\n";
    expect(await run(noElif, rule({ type: "validation-loop", count: 1, ifElif: false }))).toMatchObject({ passed: true });
    expect((await run(noElif, rule({ type: "validation-loop", count: 1, ifElif: true }))).message).toContain("without an if/elif chain");
  });

  it("check files are opened with with, and give the line that isn't", async () => {
    const good = 'with open("a.txt", "r") as f:\n    data = f.read()\n';
    expect(await run(good, rule({ type: "with-open" }))).toMatchObject({ passed: true });
    const bad = 'f = open("a.txt", "w")\nf.write("x")\nf.close()\n';
    expect((await run(bad, rule({ type: "with-open" }))).message).toContain("Line 1 opens a file without with");
  });

  it("check constructs and calls are used or avoided, inside a function if asked", async () => {
    expect(await run(GOOD, rule({ type: "uses", in: "get_quantity", names: ["while", "elif", "isdigit"] }))).toMatchObject({ passed: true });
    expect((await run(GOOD, rule({ type: "uses", in: "is_code", names: ["for"] }))).message).toBe("is_code() should use a for loop.");
    expect((await run(GOOD, rule({ type: "avoids", names: ["break"] })))).toMatchObject({ passed: true });
    expect((await run(GOOD, rule({ type: "defines", names: ["get_quantity", "save_order"] }))).message).toContain("should define save_order()");
  });

  it("count comments, leaving out the starter's own", async () => {
    const starter = "# Starter comment\ndef f():\n    pass\n";
    const code = "# Starter comment\ndef f():\n    # adds one\n    pass\n\ndef g():\n    pass\n";
    expect(await run(code, rule({ type: "comments", min: 1, newOnly: true, everyFunction: false }), starter)).toMatchObject({ passed: true });
    expect((await run(code, rule({ type: "comments", min: 2, newOnly: true, everyFunction: false }), starter)).message).toContain("has 1 comment of your own");
    expect((await run(code, rule({ type: "comments", min: 1, newOnly: true, everyFunction: true }), starter)).message).toContain("Add a comment to g()");
  });

  it("report a syntax error instead of guessing", async () => {
    const outcome = await run("def f(:\n    pass\n", rule({ type: "with-open" }));
    expect(outcome.message).toContain("Python can't read your code: line 1 has a mistake");
  });
});

describe("starter-intact checks", () => {
  const starter = "# Header comment\nTOTAL = 0  # running total\n\ndef add(x):\n    ...  # your code here\n    return x\n";
  const check: StarterIntactCheck = { ...base, id: "k", kind: "starter-intact" };

  it("allow filling the gaps, changing comments and adding lines", async () => {
    const filled = "TOTAL = 0  # changed comment\n\ndef add(x):\n    x = x + 1\n    print(x)\n    return x\n";
    expect(await run(filled, check, starter)).toMatchObject({ passed: true });
  });

  it("name the changed line", async () => {
    const changed = "TOTAL = 10\n\ndef add(x):\n    return x\n";
    const outcome = await run(changed, check, starter);
    expect(outcome.message).toContain("Line 2 of the code you were given has been changed, moved or removed");
    expect(outcome.details[0].text).toContain("TOTAL = 0");
  });

  it("notice moved lines and ignore # inside strings", () => {
    expect(missingStarterLines("a = 1\nb = 2\n", "b = 2\na = 1\n").map((l) => l.number)).toEqual([2]);
    expect(stripComment('print("#1")  # note')).toBe('print("#1")  ');
  });
});

describe("marks", () => {
  it("award a point only when all of its tests pass, and leave untested points to a person", () => {
    const points = [
      { text: "A", marks: 1, tests: ["a"] },
      { text: "B", marks: 2, tests: ["a", "b"] },
      { text: "C", marks: 1, tests: [] },
    ];
    const outcome = (id: string, passed: boolean) => ({ id, title: id, passed, message: "", details: [] });
    const marks = marksFromChecks(points, [outcome("a", true), outcome("b", false)]);
    expect(marks).toMatchObject({ earned: 1, available: 3, notAuto: 1 });
    expect(marks.points.map((p) => p.result)).toEqual(["awarded", "not-yet", "not-checked"]);
  });
});
