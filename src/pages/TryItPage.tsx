import { useCallback, useRef, useState } from "react";
import { evaluateCheck, type CheckOutcome } from "../checker/checks";
import { CodeEditor } from "../components/CodeEditor";
import { appendChunk, Console, type ConsoleChunk, type ConsoleKind } from "../components/Console";
import { RunnerStatus } from "../components/RunnerStatus";
import { infiniteLoopSnippet, inputSnippet, stockChecks, stockFiles, stockStarter } from "../demo/stockTask";
import { runner } from "../runner/instance";
import { describeStatus, type RunResult } from "../runner/PythonRunner";
import { useRunnerState } from "../runner/useRunner";

const RUN_TIMEOUT_MS = 10_000;
const CHECK_TIMEOUT_MS = 5_000;

const snippets = {
  task: { label: "Cafe stock task", code: stockStarter },
  input: { label: "input() test", code: inputSnippet },
  loop: { label: "Stop test (endless loop)", code: infiniteLoopSnippet },
} as const;
type SnippetKey = keyof typeof snippets;

export function TryItPage() {
  const { state } = useRunnerState();
  const [snippet, setSnippet] = useState<SnippetKey>("task");
  const [docVersion, setDocVersion] = useState(0);
  const code = useRef<string>(snippets.task.code);
  const [chunks, setChunks] = useState<ConsoleChunk[]>([]);
  const [busy, setBusy] = useState<null | "run" | "check">(null);
  const [inputResolver, setInputResolver] = useState<((line: string | null) => void) | null>(null);
  const [lastFiles, setLastFiles] = useState<Record<string, string> | null>(null);
  const [outcomes, setOutcomes] = useState<CheckOutcome[] | null>(null);

  const write = useCallback((kind: ConsoleKind, text: string) => setChunks((current) => appendChunk(current, kind, text)), []);

  const loadSnippet = (key: SnippetKey) => {
    setSnippet(key);
    code.current = snippets[key].code;
    setDocVersion((v) => v + 1);
    setChunks([]);
    setOutcomes(null);
    setLastFiles(null);
  };

  const run = async () => {
    setBusy("run");
    setChunks([]);
    setOutcomes(null);
    setLastFiles(null);
    const result = await runner.runInteractive(
      code.current,
      stockFiles,
      {
        onOutput: (stream, text) => write(stream, text),
        requestInput: () =>
          new Promise<string | null>((resolve) => {
            setInputResolver(() => (line: string | null) => {
              setInputResolver(null);
              if (line !== null) write("in", `${line}\n`);
              resolve(line);
            });
          }),
      },
      RUN_TIMEOUT_MS,
    );
    finishRun(result);
  };

  const finishRun = (result: RunResult) => {
    if (result.truncated) write("info", "\n(Output was cut short: your program printed a lot.)");
    if (result.internalError) write("err", `\nRunner problem: ${result.internalError}`);
    write("info", `\n${describeStatus(result.status, RUN_TIMEOUT_MS)}\n`);
    if (result.status === "ok" || result.status === "error") setLastFiles(result.files);
    setBusy(null);
  };

  const check = async () => {
    setBusy("check");
    setOutcomes(null);
    const results: CheckOutcome[] = [];
    for (const item of stockChecks) {
      const result = await runner.runScripted(code.current, stockFiles, item.inputs, CHECK_TIMEOUT_MS);
      if (result.status === "stopped") break;
      results.push(evaluateCheck(item, result, CHECK_TIMEOUT_MS));
      setOutcomes([...results]);
    }
    setOutcomes(results);
    setBusy(null);
  };

  const stop = () => {
    inputResolver?.(null);
    runner.stop();
  };

  const passed = outcomes?.filter((o) => o.passed).length ?? 0;

  return (
    <div className="lesson">
      <section className="lesson-instructions" aria-labelledby="task-heading">
        <h2 id="task-heading">Try the code runner</h2>
        <p>This page tests that Python works in this browser. Nothing you type leaves this computer.</p>
        <ol>
          <li>
            Press <strong>Run</strong>. Answer the questions in the console at the bottom.
          </li>
          <li>
            The program adds your item to <code>stockDetails.txt</code>. The file's contents appear under the console
            after it runs.
          </li>
          <li>
            Press <strong>Check</strong>. One check should pass and one should fail.
          </li>
          <li>
            Fill in the two parts marked <code>...</code>, then press <strong>Check</strong> again.
          </li>
          <li>
            Load <em>Stop test</em>, press <strong>Run</strong>, then <strong>Stop</strong>.
          </li>
        </ol>
        <p className="small">
          Tip: in the editor, Tab indents. Press <kbd>Esc</kbd> then <kbd>Tab</kbd> to move out of it.
        </p>
        <label className="snippet-picker">
          Load code:{" "}
          <select value={snippet} onChange={(e) => loadSnippet(e.target.value as SnippetKey)} disabled={busy !== null}>
            {Object.entries(snippets).map(([key, value]) => (
              <option key={key} value={key}>
                {value.label}
              </option>
            ))}
          </select>
        </label>
        {outcomes && (
          <section className="results" aria-live="polite" aria-labelledby="results-heading">
            <h3 id="results-heading">
              Checks: {passed} of {stockChecks.length} passed
            </h3>
            <ul>
              {outcomes.map((outcome) => (
                <li key={outcome.id} className={outcome.passed ? "pass" : "fail"}>
                  <strong>
                    {outcome.passed ? "✓" : "✗"} {outcome.title}
                  </strong>
                  {!outcome.passed && <p>{outcome.message}</p>}
                  {outcome.warning && <p className="warning">{outcome.warning}</p>}
                  {outcome.details.map((detail) => (
                    <div key={detail.label} className="detail">
                      <div className="detail-label">{detail.label}</div>
                      <pre>{detail.text}</pre>
                    </div>
                  ))}
                  {!outcome.passed && outcome.hint && <p className="hint">Hint: {outcome.hint}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}
      </section>

      <section className="lesson-work" aria-label="Code and output">
        <div className="toolbar">
          <button type="button" onClick={run} disabled={busy !== null || state !== "ready"}>
            Run
          </button>
          <button type="button" onClick={check} disabled={busy !== null || state !== "ready" || snippet !== "task"}>
            Check
          </button>
          <button type="button" className="stop" onClick={stop} disabled={busy === null}>
            Stop
          </button>
          <RunnerStatus />
        </div>
        <CodeEditor
          docKey={`${snippet}-${docVersion}`}
          initialValue={code.current}
          onChange={(value) => (code.current = value)}
          label="Python code editor"
        />
        <Console chunks={chunks} onSubmitInput={inputResolver ? (line) => inputResolver(line) : null} />
        {lastFiles && Object.keys(lastFiles).length > 0 && (
          <details className="files" open>
            <summary>Files after the run</summary>
            {Object.entries(lastFiles).map(([name, content]) => (
              <div key={name}>
                <div className="detail-label">{name}</div>
                <pre>{content}</pre>
              </div>
            ))}
          </details>
        )}
      </section>
    </div>
  );
}
