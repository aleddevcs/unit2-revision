// Runs any check against some code. The site (with the Python worker) and the content tests (with Pyodide
// under Node) both use this, so a question's tests behave the same in CI as for learners.
import type { CodeFacts } from "../runner/facts";
import type { GuiEvent } from "../runner/gui";
import type { CallSpec, RunResult } from "../runner/PythonRunner";
import { evaluateCheck, type Check, type CheckOutcome } from "./checks";
import { evaluateFunctionCase } from "./functionCheck";
import { evaluateStarterIntact } from "./starterIntact";
import { evaluateStatic } from "./staticCheck";

/** Where checks run Python. */
export interface CheckEngine {
  runScripted(code: string, files: Record<string, string>, inputs: string[], timeoutMs: number, events: GuiEvent[], call?: CallSpec): Promise<RunResult>;
  analyse(code: string, starter: string): Promise<CodeFacts>;
}

export interface CheckContext {
  files: Record<string, string>;
  /** The starter code, for starter-intact checks and for "comments of your own". */
  starter?: string;
}

/** Returns null if the learner pressed Stop. */
export async function runOneCheck(check: Check, code: string, context: CheckContext, engine: CheckEngine, timeoutMs = 5_000): Promise<CheckOutcome | null> {
  switch (check.kind) {
    case "starter-intact":
      return evaluateStarterIntact(check, context.starter, code);
    case "static":
      return evaluateStatic(check, await engine.analyse(code, context.starter ?? ""));
    case "function": {
      for (const c of check.cases) {
        const run = await engine.runScripted(code, context.files, c.inputs, timeoutMs, [], { name: check.function, args: c.args });
        if (run.status === "stopped") return null;
        const problem = evaluateFunctionCase(check, c, run, run.call ?? null, timeoutMs);
        if (problem) return { id: check.id, title: check.title, hint: check.hint, ...problem };
      }
      return { id: check.id, title: check.title, hint: check.hint, passed: true, message: "Passed.", details: [] };
    }
    default: {
      const run = await engine.runScripted(code, context.files, check.inputs, timeoutMs, check.steps ?? []);
      if (run.status === "stopped") return null;
      return evaluateCheck(check, run, timeoutMs);
    }
  }
}
