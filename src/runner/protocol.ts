// Messages between the page (PythonRunner) and the Python worker.
import type { GuiEvent } from "./gui";

/**
 * live:     input() blocks the worker and waits for the learner (needs SharedArrayBuffer).
 * replay:   fallback with no SharedArrayBuffer. input() with no answer yet stops the run;
 *           the page asks the learner, then reruns from the start with all answers so far.
 * scripted: checks. Inputs are supplied up front; running out counts as "asked for more input".
 */
export type RunMode = "live" | "replay" | "scripted";

export type Files = Record<string, string>;

export interface InitRequest {
  type: "init";
  indexURL: string;
  sab: { ctrl: SharedArrayBuffer; data: SharedArrayBuffer } | null;
}

export interface RunRequest {
  type: "run";
  id: number;
  code: string;
  files: Files;
  mode: RunMode;
  inputs: string[];
  /** Window events, in order (replay and scripted modes). */
  events: GuiEvent[];
  /** Replay mode: output already shown to the learner, so the worker drops it. */
  skipChars: number;
}

/** Replay mode: what the program was waiting for when the run stopped. `view` is JSON (a GuiView). */
export type Pending = { kind: "line" } | { kind: "gui"; view: string };

export type ToWorker = InitRequest | RunRequest;

export type WorkerRunStatus = "ok" | "error" | "need-input";
export type RunStatus = WorkerRunStatus | "timeout" | "stopped";

export type FromWorker =
  | { type: "ready"; pythonVersion: string; pyodideVersion: string; loadMs: number }
  | { type: "init-error"; message: string }
  /** "in" echoes a supplied input line (scripted mode only); it is not part of the program's output. */
  | { type: "output"; id: number; stream: "out" | "err" | "in"; text: string }
  | { type: "input-request"; id: number }
  /** Live mode: the windows are open and waiting. `view` is JSON (a GuiView); reply with a GuiEvent as JSON. */
  | { type: "gui-request"; id: number; view: string }
  | {
      type: "done";
      id: number;
      status: WorkerRunStatus;
      files: Files;
      outputChars: number;
      truncated: boolean;
      pending?: Pending;
      /** JSON: a GuiSummary, or null if tkinter wasn't used. */
      gui: string;
      internalError?: string;
    };

/** Size of the shared buffer for one line of input. */
export const INPUT_BYTES = 64 * 1024;

/** Shared control slots: [0] = state, [1] = byte length of the line. */
export const INPUT_WAITING = 0;
export const INPUT_READY = 1;
export const INPUT_CANCELLED = 2;
