// Runs the real harness and browser tkinter in Pyodide under Node, the way the worker does in scripted (check) mode.
import { loadPyodide, type PyodideInterface } from "pyodide";
import { beforeAll, describe, expect, it } from "vitest";
import { evaluateCheck } from "../checker/checks";
import { stockWindowChecks, stockWindowFiles, stockWindowStarter } from "../demo/stockWindowTask";
import type { GuiEvent, GuiSummary } from "./gui";
import harnessSource from "./harness.py?raw";
import type { RunResult } from "./PythonRunner";

// Loaded the same way as in worker.ts.
const shimSources = import.meta.glob("./tkinter/*.py", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const shimFiles = Object.fromEntries(Object.entries(shimSources).map(([path, source]) => [path.replace(/^\.\//, ""), source]));

let py: PyodideInterface;

beforeAll(async () => {
  py = await loadPyodide();
  py.runPython(harnessSource);
  py.globals.get("_install_shims")(shimFiles);
}, 60_000);

interface Options {
  inputs?: string[];
  events?: GuiEvent[];
  files?: Record<string, string>;
  /** Replay mode: running out of events stops the run instead of ending the window loop. */
  replay?: boolean;
}

/** Mirrors worker.ts in scripted mode. */
function run(code: string, options: Options = {}): RunResult & { stdout: string; stderr: string } {
  const inputs = [...(options.inputs ?? [])];
  const events = [...(options.events ?? [])];
  let stdout = "";
  let stderr = "";
  let transcript = "";
  py.setStdout({ batched: (text: string) => ((stdout += `${text}\n`), (transcript += `${text}\n`)) });
  py.setStderr({ batched: (text: string) => ((stderr += `${text}\n`), (transcript += `${text}\n`)) });
  const readLine = () => {
    const next = inputs.shift();
    if (next === undefined) return ["need", ""];
    transcript += `${next}\n`;
    return ["ok", next];
  };
  const requestGui = (view: string) => {
    const isDialog = (JSON.parse(view) as { dialog: unknown }).dialog != null;
    if (options.replay) {
      const next = events.shift();
      return next ? ["ok", JSON.stringify(next)] : ["need", ""];
    }
    if (isDialog && events[0]?.type !== "answer") return ["ok", '{"type": "default"}'];
    if (!isDialog && events[0]?.type === "answer") events.shift();
    const next = events.shift();
    return next ? ["ok", JSON.stringify(next)] : ["end", ""];
  };
  const note = (text: string) => {
    transcript += text;
  };
  const status = py.globals.get("_harness_run")(code, readLine, (options.files ?? {}), requestGui, note) as RunResult["status"];
  const files = py.globals.get("_harness_files")().toJs({ dict_converter: Object.fromEntries }) as Record<string, string>;
  const summary = JSON.parse(String(py.globals.get("_harness_gui")())) as GuiSummary | null;
  return { status, output: stdout + stderr, transcript, files, truncated: false, gui: summary?.used ? summary : null, stdout, stderr };
}

const modelAnswer = stockWindowStarter.replace("...  # Missing step: add one to count for each line", "count = count + 1");

describe("browser tkinter: the window demo task", () => {
  it("every check passes against a model answer", () => {
    expect(modelAnswer).not.toBe(stockWindowStarter);
    for (const check of stockWindowChecks) {
      const result = run(modelAnswer, { inputs: check.inputs, events: check.steps, files: stockWindowFiles });
      const outcome = evaluateCheck(check, result);
      expect(outcome, `${check.id}: ${outcome.message}\n${result.transcript}`).toMatchObject({ passed: true });
    }
  });

  it("the count check fails against the unfinished starter, with specific feedback", () => {
    const check = stockWindowChecks.find((c) => c.id === "gui-shows-count")!;
    const outcome = evaluateCheck(check, run(stockWindowStarter, { events: check.steps, files: stockWindowFiles }));
    expect(outcome.passed).toBe(false);
    expect(outcome.message).toContain("didn't show the message box we expected");
    expect(outcome.details.map((d) => d.text).join("\n")).toContain("Items on file: 0");
  });

  it("a check that names a button the window doesn't have says so", () => {
    const check = { ...stockWindowChecks[0], steps: [{ type: "click" as const, button: "Submit" }] };
    const outcome = evaluateCheck(check, run(modelAnswer, { events: check.steps, files: stockWindowFiles }));
    expect(outcome.passed).toBe(false);
    expect(outcome.message).toContain("Couldn't find a button labelled 'Submit'");
  });

  it("feedback shows what the check typed and clicked", () => {
    const result = run(modelAnswer, { events: stockWindowChecks[0].steps, files: stockWindowFiles });
    expect(result.transcript).toContain("[typed 'C103' into Item ID]");
    expect(result.transcript).toContain("[clicked Save]");
    expect(result.transcript).toContain("[info box] Saved: C103 saved.");
  });
});

describe("browser tkinter: behaves like the real thing", () => {
  it("reports an error in a button's command like IDLE and keeps the window open", () => {
    const code = `from tkinter import *
window = Tk()
txtName = Entry(window).grid(row=0, column=1)
Label(window, text="Name").grid(row=0, column=0)
def go():
    print("Hello", txtName.get())
Button(window, text="Go", command=go).grid(row=1, column=0)
Button(window, text="Bye", command=lambda: print("still here")).grid(row=1, column=1)
window.mainloop()
`;
    const result = run(code, { events: [{ type: "click", button: "Go" }, { type: "click", button: "Bye" }] });
    expect(result.status).toBe("ok");
    expect(result.stderr).toContain("Exception in Tkinter callback");
    expect(result.stderr).toContain("AttributeError: 'NoneType' object has no attribute 'get'");
    expect(result.stderr).toContain('File "main.py", line 6, in go');
    expect(result.stdout).toContain("still here");
    expect(result.gui?.callbackErrors).toBe(1);
  });

  it("refuses grid and pack in the same window, as real tkinter does", () => {
    const code = `from tkinter import *
window = Tk()
Label(window, text="A").grid(row=0, column=0)
Label(window, text="B").pack()
`;
    const result = run(code);
    expect(result.status).toBe("error");
    expect(result.stderr).toContain("cannot use geometry manager pack inside . which already has slaves managed by grid");
  });

  it("runs the window even without mainloop(), like IDLE", () => {
    const code = `from tkinter import *
window = Tk()
Button(window, text="Hi", command=lambda: print("clicked")).pack()
`;
    expect(run(code, { events: [{ type: "click", button: "Hi" }] }).stdout).toContain("clicked");
  });

  it("finds boxes by a packed label, and supports StringVar, IntVar and Text", () => {
    const code = `import tkinter as tk
root = tk.Tk()
tk.Label(root, text="Age:").pack()
age = tk.StringVar()
tk.Entry(root, textvariable=age).pack()
tk.Label(root, text="Notes").pack()
notes = tk.Text(root, height=3)
notes.pack()
count = tk.IntVar(value=2)
def save():
    count.set(count.get() + int(age.get()))
    print(count.get(), repr(notes.get("1.0", tk.END)))
tk.Button(root, text="Save", command=save).pack()
root.mainloop()
`;
    const result = run(code, {
      events: [
        { type: "set", field: "Age", value: "17" },
        { type: "set", field: "Notes", value: "line one" },
        { type: "click", button: "Save" },
      ],
    });
    expect(result.stdout).toContain("19 'line one\\n'");
  });

  it("answers message boxes from check steps, or with the first button", () => {
    const code = `from tkinter import *
from tkinter import messagebox
window = Tk()
def ask():
    print("answer:", messagebox.askyesno("Delete", "Are you sure?"))
Button(window, text="Delete", command=ask).pack()
window.mainloop()
`;
    const answered = run(code, { events: [{ type: "click", button: "Delete" }, { type: "answer", value: "No" }] });
    expect(answered.stdout).toContain("answer: False");
    const unanswered = run(code, { events: [{ type: "click", button: "Delete" }] });
    expect(unanswered.stdout).toContain("answer: True");
  });

  it("Entry insert and delete work like tkinter's indexes", () => {
    const code = `from tkinter import *
root = Tk()
e = Entry(root)
e.insert(0, "world")
e.insert(0, "hello ")
e.insert(END, "!")
print(e.get())
e.delete(0, END)
print(repr(e.get()))
`;
    expect(run(code).stdout).toBe("hello world!\n''\n");
  });

  it("an unknown option is an error, as in real tkinter", () => {
    const result = run(`from tkinter import *\nroot = Tk()\nLabel(root, txt="Hi")\n`);
    expect(result.stderr).toContain('unknown option "-txt"');
  });

  it("replay mode stops the run when the window needs the learner, then replays their clicks", () => {
    const code = `from tkinter import *
window = Tk()
Button(window, text="Go", command=lambda: print("go")).pack()
window.mainloop()
print("closed")
`;
    expect(run(code, { replay: true }).status).toBe("need-input");
    const second = run(code, { replay: true, events: [{ type: "click", button: "Go" }] });
    expect(second.status).toBe("need-input");
    expect(second.stdout).toBe("go\n");
    const closed = run(code, { replay: true, events: [{ type: "click", button: "Go" }, { type: "close" }] });
    expect(closed.status).toBe("ok");
    expect(closed.stdout).toBe("go\nclosed\n");
  });

  it("programs without tkinter are unaffected", () => {
    const result = run(`name = input("Name: ")\nprint("Hi", name)\n`, { inputs: ["Sam"] });
    expect(result.stdout).toBe("Name: Hi Sam\n");
    expect(result.gui).toBeNull();
  });
});
