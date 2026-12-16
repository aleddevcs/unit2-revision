// Page-side controller for the Python worker.
// - One run at a time, each with a time limit (time spent waiting for input doesn't count).
// - Stop or timeout: terminate the worker and start a fresh one.
// - input() and tkinter windows: "live" mode if SharedArrayBuffer works, otherwise the "replay" fallback.
import type { CallResult, CodeFacts } from "./facts";
import type { GuiEvent, GuiSummary, GuiView } from "./gui";
import {
  INPUT_BYTES,
  INPUT_CANCELLED,
  INPUT_READY,
  type Files,
  type FromWorker,
  type Pending,
  type RunMode,
  type RunStatus,
  type WorkerRunStatus,
} from "./protocol";

export type RunnerState = "loading" | "ready" | "failed";
export type InputMode = "live" | "replay";

export interface ReadyInfo {
  pythonVersion: string;
  pyodideVersion: string;
  loadMs: number;
}

type Stream = "out" | "err" | "in";

export interface RunResult {
  status: RunStatus;
  /** What the program printed (stdout and stderr). Checks compare against this. */
  output: string;
  /** Output with the supplied input lines shown, as it would look in IDLE. For feedback only. */
  transcript: string;
  files: Files;
  truncated: boolean;
  /** What the tkinter windows did, if the program used them. */
  gui: GuiSummary | null;
  /** When a check called one function: what happened (null if the run didn't get that far). */
  call?: CallResult | null;
  /** Set when something went wrong in the runner itself rather than the learner's program. */
  internalError?: string;
}

/** A function for a check to call: its name and arguments. */
export interface CallSpec {
  name: string;
  args: unknown[];
}

export interface InteractiveHandlers {
  onOutput(stream: "out" | "err", text: string): void;
  /** Ask the learner for one line. Resolve with null if they stop the program. */
  requestInput(): Promise<string | null>;
  /** Show the program's windows and resolve with what the learner does next. Resolve with null if they stop the program. */
  requestGui?(view: GuiView): Promise<GuiEvent | null>;
}

interface OnceResult {
  status: RunStatus;
  files: Files;
  outputChars: number;
  truncated: boolean;
  pending?: Pending;
  gui: GuiSummary | null;
  call?: CallResult | null;
  internalError?: string;
}

interface ActiveRun {
  id: number;
  onOutput(stream: Stream, text: string): void;
  onInputRequest(): void;
  onGuiRequest(view: string): void;
  settle(result: OnceResult): void;
}

function parseGui(json: string): GuiSummary | null {
  try {
    const summary = JSON.parse(json) as GuiSummary | null;
    return summary?.used ? summary : null;
  } catch {
    return null;
  }
}

const MAX_REPLAY_INPUTS = 1000;

export class PythonRunner {
  readonly inputMode: InputMode;
  private readonly indexURL: string;
  private readonly sab: { ctrl: SharedArrayBuffer; data: SharedArrayBuffer } | null;
  private readonly ctrl: Int32Array | null;
  private readonly data: Uint8Array | null;
  private worker!: Worker;
  private readyPromise!: Promise<ReadyInfo>;
  private resolveReady!: (info: ReadyInfo) => void;
  private rejectReady!: (error: Error) => void;
  private active: ActiveRun | null = null;
  private analyses = new Map<number, (facts: CodeFacts) => void>();
  private nextId = 1;
  private listeners = new Set<(state: RunnerState, info?: ReadyInfo, error?: string) => void>();
  private _state: RunnerState = "loading";
  private _info: ReadyInfo | undefined;
  private _error: string | undefined;

  constructor(indexURL: string, options: { forceReplay?: boolean } = {}) {
    this.indexURL = indexURL;
    const canShare = typeof SharedArrayBuffer !== "undefined" && globalThis.crossOriginIsolated === true;
    if (canShare) {
      this.sab = { ctrl: new SharedArrayBuffer(8), data: new SharedArrayBuffer(INPUT_BYTES) };
      this.ctrl = new Int32Array(this.sab.ctrl);
      this.data = new Uint8Array(this.sab.data);
    } else {
      this.sab = null;
      this.ctrl = null;
      this.data = null;
    }
    this.inputMode = canShare && !options.forceReplay ? "live" : "replay";
    this.spawn();
  }

  get state(): RunnerState {
    return this._state;
  }
  get info(): ReadyInfo | undefined {
    return this._info;
  }
  get error(): string | undefined {
    return this._error;
  }
  get busy(): boolean {
    return this.active !== null;
  }
  get ready(): Promise<ReadyInfo> {
    return this.readyPromise;
  }

  subscribe(listener: (state: RunnerState, info?: ReadyInfo, error?: string) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Run with a learner at the keyboard: output streams to the console, input() asks them. */
  async runInteractive(code: string, files: Files, handlers: InteractiveHandlers, timeoutMs = 10_000): Promise<RunResult> {
    // The console shows the learner's answers itself, so the transcript here is just the output.
    let output = "";
    const onOutput = (stream: Stream, text: string) => {
      if (stream === "in") return; // only sent in scripted mode
      output += text;
      handlers.onOutput(stream, text);
    };
    const finish = (result: OnceResult, overrides: Partial<RunResult> = {}): RunResult => ({
      ...result,
      output,
      transcript: output,
      ...overrides,
    });

    const requestGui = handlers.requestGui ?? (() => Promise.resolve(null));

    if (this.inputMode === "live") {
      return finish(
        await this.runOnce(
          { code, files, mode: "live", inputs: [], events: [], skipChars: 0 },
          timeoutMs,
          onOutput,
          handlers.requestInput,
          requestGui,
        ),
      );
    }

    // Replay fallback: rerun from the start each time the program needs a new answer or window event.
    const inputs: string[] = [];
    const events: GuiEvent[] = [];
    let skipChars = 0;
    for (;;) {
      const result = await this.runOnce(
        { code, files, mode: "replay", inputs: [...inputs], events: [...events], skipChars },
        timeoutMs,
        onOutput,
      );
      if (result.status !== "need-input" || !result.pending) return finish(result);
      if (inputs.length + events.length >= MAX_REPLAY_INPUTS) {
        return finish(result, { status: "error", internalError: "Too many inputs" });
      }
      if (result.pending.kind === "line") {
        const line = await handlers.requestInput();
        if (line === null) return finish(result, { status: "stopped" });
        inputs.push(line);
      } else {
        const event = await requestGui(JSON.parse(result.pending.view) as GuiView);
        if (event === null) return finish(result, { status: "stopped" }); // closing a window is an event; null is Stop
        events.push(event);
      }
      skipChars = result.outputChars;
    }
  }

  /**
   * Run for a check: inputs and window events are given up front.
   * Status "need-input" means the program asked for more input; leftover windows are left open and the run ends.
   */
  async runScripted(
    code: string,
    files: Files,
    inputs: string[],
    timeoutMs = 5_000,
    events: GuiEvent[] = [],
    call?: CallSpec,
  ): Promise<RunResult> {
    let output = "";
    let transcript = "";
    const request = { code, files, mode: "scripted" as const, inputs, events, skipChars: 0, call: call ? JSON.stringify(call) : undefined };
    const result = await this.runOnce(request, timeoutMs, (stream, text) => {
      if (stream !== "in") output += text;
      transcript += text;
    });
    return { ...result, output, transcript };
  }

  /** Look at code without running it (static checks). Rejects if Python stops or doesn't answer in time. */
  async analyse(code: string, starter = "", timeoutMs = 10_000): Promise<CodeFacts> {
    if (this.active) throw new Error("Python is already running a program.");
    await this.readyPromise;
    const id = this.nextId++;
    return new Promise<CodeFacts>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.analyses.delete(id);
        reject(new Error("Python took too long to read the code."));
      }, timeoutMs);
      this.analyses.set(id, (facts) => {
        clearTimeout(timer);
        resolve(facts);
      });
      this.worker.postMessage({ type: "analyse", id, code, starter });
    });
  }

  /** Stop the current program by replacing the worker. */
  stop(): void {
    if (this.active) this.abort("stopped");
  }

  private spawn(): void {
    this.readyPromise = new Promise<ReadyInfo>((resolve, reject) => {
      this.resolveReady = resolve;
      this.rejectReady = reject;
    });
    this.readyPromise.catch(() => undefined); // failures are reported through state
    this.setState("loading");
    this.worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
    this.worker.onmessage = (event: MessageEvent<FromWorker>) => this.handle(event.data);
    this.worker.onerror = (event) => {
      event.preventDefault();
      const message = event.message || "The Python worker could not start.";
      if (this._state === "loading") {
        this._error = message;
        this.setState("failed");
        this.rejectReady(new Error(message));
      }
    };
    this.worker.postMessage({ type: "init", indexURL: this.indexURL, sab: this.sab });
  }

  private setState(state: RunnerState): void {
    this._state = state;
    for (const listener of this.listeners) listener(state, this._info, this._error);
  }

  private handle(message: FromWorker): void {
    switch (message.type) {
      case "ready":
        this._info = { pythonVersion: message.pythonVersion, pyodideVersion: message.pyodideVersion, loadMs: message.loadMs };
        this._error = undefined;
        this.setState("ready");
        this.resolveReady(this._info);
        break;
      case "init-error":
        this._error = message.message;
        this.setState("failed");
        this.rejectReady(new Error(message.message));
        break;
      case "output":
        if (this.active?.id === message.id) this.active.onOutput(message.stream, message.text);
        break;
      case "input-request":
        if (this.active?.id === message.id) this.active.onInputRequest();
        break;
      case "gui-request":
        if (this.active?.id === message.id) this.active.onGuiRequest(message.view);
        break;
      case "done":
        if (this.active?.id === message.id) {
          this.active.settle({
            status: message.status,
            files: message.files,
            outputChars: message.outputChars,
            truncated: message.truncated,
            pending: message.pending,
            gui: parseGui(message.gui),
            call: message.call === undefined ? undefined : (JSON.parse(message.call) as CallResult | null),
            internalError: message.internalError,
          });
        }
        break;
      case "analysed":
        this.analyses.get(message.id)?.(JSON.parse(message.facts) as CodeFacts);
        this.analyses.delete(message.id);
        break;
    }
  }

  private async runOnce(
    request: { code: string; files: Files; mode: RunMode; inputs: string[]; events: GuiEvent[]; skipChars: number; call?: string },
    timeoutMs: number,
    onOutput: (stream: Stream, text: string) => void,
    requestInput?: () => Promise<string | null>,
    requestGui?: (view: GuiView) => Promise<GuiEvent | null>,
  ): Promise<OnceResult> {
    if (this.active) throw new Error("Python is already running a program.");
    await this.readyPromise;
    if (this.active) throw new Error("Python is already running a program.");

    const id = this.nextId++;
    return new Promise<OnceResult>((resolve) => {
      let remaining = timeoutMs;
      let startedAt = 0;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const startTimer = () => {
        startedAt = performance.now();
        timer = setTimeout(() => this.abort("timeout"), Math.max(0, remaining));
      };
      const pauseTimer = () => {
        clearTimeout(timer);
        remaining -= performance.now() - startedAt;
      };

      this.active = {
        id,
        onOutput,
        onInputRequest: () => {
          pauseTimer();
          const ask = requestInput ?? (() => Promise.resolve(null));
          void ask().then((line) => {
            if (this.active?.id !== id) return; // stopped while waiting
            this.writeInput(line);
            startTimer();
          });
        },
        onGuiRequest: (view) => {
          pauseTimer(); // waiting for a click doesn't count towards the time limit
          const ask = requestGui ?? (() => Promise.resolve(null));
          void ask(JSON.parse(view) as GuiView).then((event) => {
            if (this.active?.id !== id) return;
            this.writeInput(event === null ? null : JSON.stringify(event));
            startTimer();
          });
        },
        settle: (result) => {
          clearTimeout(timer);
          this.active = null;
          resolve(result);
        },
      };
      this.worker.postMessage({ type: "run", id, ...request });
      startTimer();
    });
  }

  private writeInput(line: string | null): void {
    if (!this.ctrl || !this.data) return;
    if (line === null) {
      Atomics.store(this.ctrl, 0, INPUT_CANCELLED);
    } else {
      let bytes = new TextEncoder().encode(line);
      if (bytes.length > this.data.length) bytes = bytes.slice(0, this.data.length);
      this.data.set(bytes);
      this.ctrl[1] = bytes.length;
      Atomics.store(this.ctrl, 0, INPUT_READY);
    }
    Atomics.notify(this.ctrl, 0);
  }

  private abort(status: Extract<RunStatus, "timeout" | "stopped">): void {
    const run = this.active;
    this.worker.terminate();
    this.spawn();
    run?.settle({ status, files: {}, outputChars: 0, truncated: false, gui: null });
  }
}

export function describeStatus(status: RunStatus | WorkerRunStatus, timeoutMs = 10_000): string {
  switch (status) {
    case "ok":
      return "Program finished.";
    case "error":
      return "Program stopped with an error.";
    case "need-input":
      return "Program is waiting for input.";
    case "timeout":
      return `Stopped: the program ran for more than ${Math.round(timeoutMs / 1000)} seconds. Check for a loop that never ends.`;
    case "stopped":
      return "Stopped.";
  }
}
