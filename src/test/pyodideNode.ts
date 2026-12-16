// Tests only: runs a program in the real harness and browser tkinter, in Pyodide under Node,
// the way worker.ts does for a check (scripted mode). Never imported by the site.
import { loadPyodide, type PyodideInterface } from "pyodide";
import type { Check } from "../checker/checks";
import type { GuiEvent, GuiSummary } from "../runner/gui";
import harnessSource from "../runner/harness.py?raw";
import type { RunResult } from "../runner/PythonRunner";

// Loaded the same way as in worker.ts.
const shimSources = import.meta.glob("../runner/tkinter/*.py", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const shimFiles = Object.fromEntries(Object.entries(shimSources).map(([path, source]) => [path.replace(/^\.\.\/runner\//, ""), source]));

let py: PyodideInterface | null = null;

export async function startPython(): Promise<void> {
  if (py) return;
  py = await loadPyodide();
  py.runPython(harnessSource);
  py.globals.get("_install_shims")(shimFiles);
}

export interface NodeRunOptions {
  inputs?: string[];
  events?: GuiEvent[];
  files?: Record<string, string>;
  /** Replay mode: running out of events stops the run instead of ending the window loop. */
  replay?: boolean;
}

/** Mirrors worker.ts in scripted mode. Call startPython() first. */
export function runInNode(code: string, options: NodeRunOptions = {}): RunResult & { stdout: string; stderr: string } {
  if (!py) throw new Error("Call startPython() first.");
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
  const status = py.globals.get("_harness_run")(code, readLine, options.files ?? {}, requestGui, note) as RunResult["status"];
  const files = py.globals.get("_harness_files")().toJs({ dict_converter: Object.fromEntries }) as Record<string, string>;
  const summary = JSON.parse(String(py.globals.get("_harness_gui")())) as GuiSummary | null;
  return { status, output: stdout + stderr, transcript, files, truncated: false, gui: summary?.used ? summary : null, stdout, stderr };
}

/** Run one check against some code, as the site does. */
export function runCheck(code: string, check: Check, files: Record<string, string>) {
  return runInNode(code, { inputs: check.inputs, events: check.steps, files });
}
