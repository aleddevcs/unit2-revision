// Python worker: loads Pyodide from our own origin and runs one program at a time.
// The page terminates and replaces this worker to stop a run (Stop button or timeout).
import harnessSource from "./harness.py?raw";
import type { GuiEvent } from "./gui";
import {
  INPUT_READY,
  INPUT_WAITING,
  type FromWorker,
  type Pending,
  type RunRequest,
  type ToWorker,
  type WorkerRunStatus,
} from "./protocol";

// The browser tkinter, installed into Python's file system at start-up.
const shimSources = import.meta.glob("./tkinter/*.py", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const shimFiles = Object.fromEntries(Object.entries(shimSources).map(([path, source]) => [path.replace(/^\.\//, ""), source]));

interface PyProxyFn {
  (...args: unknown[]): unknown;
  destroy?: () => void;
}
interface PyodideAPI {
  version: string;
  runPython(code: string): unknown;
  globals: { get(name: string): PyProxyFn };
  setStdout(options: object): void;
  setStderr(options: object): void;
  setStdin(options: object): void;
}

const ctx = globalThis as unknown as {
  postMessage(message: FromWorker): void;
  onmessage: ((event: MessageEvent<ToWorker>) => void) | null;
};

const OUTPUT_LIMIT = 100_000; // characters shown per run, so a print loop can't flood the page
const FLUSH_MS = 50;
const FLUSH_CHARS = 4096;

let py: PyodideAPI | null = null;
let ctrl: Int32Array | null = null;
let data: Uint8Array | null = null;

// State for the run in progress
let current: RunRequest | null = null;
let inputQueue: string[] = [];
let eventQueue: GuiEvent[] = [];
let pending: Pending | undefined;
let emitted = 0; // all output this run, including replayed output we skip
let forwarded = 0; // output actually sent to the page
let truncated = false;
let buffer = "";
let bufferStream: "out" | "err" | "in" = "out";
let lastFlush = 0;
let decodeOut = new TextDecoder();
let decodeErr = new TextDecoder();
const lineDecoder = new TextDecoder();

function flush(): void {
  if (current && buffer) {
    ctx.postMessage({ type: "output", id: current.id, stream: bufferStream, text: buffer });
  }
  buffer = "";
  lastFlush = performance.now();
}

function emit(stream: "out" | "err" | "in", text: string): void {
  if (!current || !text) return;
  const start = emitted;
  emitted += text.length;
  if (emitted <= current.skipChars) return;
  let shown = start < current.skipChars ? text.slice(current.skipChars - start) : text;
  if (forwarded >= OUTPUT_LIMIT) {
    truncated = true;
    return;
  }
  if (forwarded + shown.length > OUTPUT_LIMIT) {
    shown = shown.slice(0, OUTPUT_LIMIT - forwarded);
    truncated = true;
  }
  forwarded += shown.length;
  if (buffer && stream !== bufferStream) flush();
  bufferStream = stream;
  buffer += shown;
  if (buffer.length >= FLUSH_CHARS || performance.now() - lastFlush >= FLUSH_MS) flush();
}

/** Called by Python's input(). Returns [status, text]: "ok", "need" (no answer available) or "eof". */
function readLine(): [string, string] {
  flush();
  const run = current;
  if (!run) return ["eof", ""];
  if (run.mode === "live") {
    if (!ctrl || !data) return ["eof", ""];
    Atomics.store(ctrl, 0, INPUT_WAITING);
    ctx.postMessage({ type: "input-request", id: run.id });
    Atomics.wait(ctrl, 0, INPUT_WAITING);
    if (Atomics.load(ctrl, 0) !== INPUT_READY) return ["eof", ""];
    // slice() copies out of shared memory; TextDecoder won't read shared buffers directly.
    return ["ok", lineDecoder.decode(data.slice(0, ctrl[1]))];
  }
  const next = inputQueue.shift();
  if (next === undefined) {
    pending = { kind: "line" };
    return ["need", ""];
  }
  // Show supplied answers in check feedback, like IDLE does. (Replay mode: the page echoes them.)
  if (run.mode === "scripted") {
    emit("in", `${next}\n`);
    flush();
  }
  return ["ok", next];
}

/**
 * Called by the browser tkinter with what's on screen (JSON). Returns [status, event JSON]:
 * "ok", "need" (replay: ask the page, then rerun) or "end" (scripted: no more steps, so finish).
 */
function requestGui(view: string): [string, string] {
  flush();
  const run = current;
  if (!run) return ["end", ""];
  if (run.mode === "live") {
    if (!ctrl || !data) return ["end", ""];
    Atomics.store(ctrl, 0, INPUT_WAITING);
    ctx.postMessage({ type: "gui-request", id: run.id, view });
    Atomics.wait(ctrl, 0, INPUT_WAITING);
    if (Atomics.load(ctrl, 0) !== INPUT_READY) return ["end", ""];
    return ["ok", lineDecoder.decode(data.slice(0, ctrl[1]))];
  }
  if (run.mode === "scripted") {
    // A message box takes the next step only if that step answers it; otherwise its first button is used.
    const isDialog = (JSON.parse(view) as { dialog: unknown }).dialog != null;
    if (isDialog && eventQueue[0]?.type !== "answer") return ["ok", '{"type": "default"}'];
    if (!isDialog && eventQueue[0]?.type === "answer") eventQueue.shift(); // an answer for a box that never appeared
    const next = eventQueue.shift();
    return next ? ["ok", JSON.stringify(next)] : ["end", ""];
  }
  const next = eventQueue.shift();
  if (!next) {
    pending = { kind: "gui", view };
    return ["need", ""];
  }
  return ["ok", JSON.stringify(next)];
}

/** A line for check feedback only (e.g. "[clicked Save]"). Not program output, so only shown in scripted runs. */
function note(text: string): void {
  if (current?.mode === "scripted") emit("in", text);
}

async function init(indexURL: string, sab: { ctrl: SharedArrayBuffer; data: SharedArrayBuffer } | null) {
  const started = performance.now();
  const pyodideModule = await import(/* @vite-ignore */ `${indexURL}pyodide.mjs`);
  py = (await pyodideModule.loadPyodide({ indexURL })) as PyodideAPI;
  if (sab) {
    ctrl = new Int32Array(sab.ctrl);
    data = new Uint8Array(sab.data);
  }
  py.setStdout({ write: (bytes: Uint8Array) => (emit("out", decodeOut.decode(bytes, { stream: true })), bytes.length) });
  py.setStderr({ write: (bytes: Uint8Array) => (emit("err", decodeErr.decode(bytes, { stream: true })), bytes.length) });
  // Programs should use input(); reading sys.stdin directly gives a clear error instead of hanging.
  py.setStdin({ error: true });
  py.runPython(harnessSource);
  const installShims = py.globals.get("_install_shims");
  installShims(shimFiles);
  installShims.destroy?.();
  const pythonVersion = String(py.runPython("import sys; sys.version.split()[0]"));
  ctx.postMessage({
    type: "ready",
    pythonVersion,
    pyodideVersion: py.version,
    loadMs: Math.round(performance.now() - started),
  });
}

function run(request: RunRequest): void {
  if (!py) return;
  current = request;
  inputQueue = [...request.inputs];
  eventQueue = [...request.events];
  pending = undefined;
  emitted = 0;
  forwarded = 0;
  truncated = false;
  buffer = "";
  lastFlush = performance.now();
  decodeOut = new TextDecoder();
  decodeErr = new TextDecoder();

  let status: WorkerRunStatus = "error";
  let internalError: string | undefined;
  let files: Record<string, string> = {};
  let gui = "null";
  let call: string | undefined;
  const harnessRun = py.globals.get("_harness_run");
  const harnessFiles = py.globals.get("_harness_files");
  const harnessGui = py.globals.get("_harness_gui");
  const harnessCall = py.globals.get("_harness_call");
  try {
    status = harnessRun(request.code, readLine, request.files, requestGui, note, request.call) as WorkerRunStatus;
  } catch (error) {
    internalError = String(error);
  }
  flush();
  try {
    gui = String(harnessGui());
  } catch (error) {
    internalError ??= String(error);
  }
  if (request.call) {
    try {
      call = String(harnessCall());
    } catch (error) {
      internalError ??= String(error);
    }
  }
  try {
    const result = harnessFiles() as { toJs(options: object): unknown; destroy(): void };
    files = result.toJs({ dict_converter: Object.fromEntries }) as Record<string, string>;
    result.destroy();
  } catch (error) {
    internalError ??= String(error);
  }
  harnessRun.destroy?.();
  harnessFiles.destroy?.();
  harnessGui.destroy?.();
  harnessCall.destroy?.();
  ctx.postMessage({
    type: "done",
    id: request.id,
    status,
    files,
    outputChars: emitted,
    truncated,
    pending: status === "need-input" ? pending : undefined,
    gui,
    call,
    internalError,
  });
  current = null;
}

function analyse(id: number, code: string, starter: string): void {
  if (!py) return;
  const harnessAnalyse = py.globals.get("_harness_analyse");
  let facts: string;
  try {
    facts = String(harnessAnalyse(code, starter));
  } catch (error) {
    facts = JSON.stringify({ internalError: String(error) });
  }
  harnessAnalyse.destroy?.();
  ctx.postMessage({ type: "analysed", id, facts });
}

ctx.onmessage = (event) => {
  const message = event.data;
  if (message.type === "init") {
    init(message.indexURL, message.sab).catch((error: unknown) =>
      ctx.postMessage({ type: "init-error", message: String(error) }),
    );
  } else if (message.type === "run") {
    run(message);
  } else if (message.type === "analyse") {
    analyse(message.id, message.code, message.starter);
  }
};
