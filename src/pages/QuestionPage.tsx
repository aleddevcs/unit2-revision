import { useCallback, useEffect, useRef, useState } from "react";
import type { CheckOutcome } from "../checker/checks";
import { checkQuestion, summarise } from "../checker/checkQuestion";
import { CheckResults } from "../components/CheckResults";
import { CodeEditor } from "../components/CodeEditor";
import { arrangementCode, initialArrangement, ReorderEditor } from "../components/ReorderEditor";
import { appendChunk, Console, type ConsoleChunk, type ConsoleKind } from "../components/Console";
import { RunnerStatus } from "../components/RunnerStatus";
import { TkWindows } from "../components/TkWindows";
import { STAGE_LABELS, type Question, type Topic } from "../content/types";
import { withCheck, withCode } from "../progress/model";
import { progressStore, useProgress } from "../progress/store";
import type { GuiEvent, GuiView } from "../runner/gui";
import { runner } from "../runner/instance";
import { describeStatus, type RunResult } from "../runner/PythonRunner";
import { useRunnerState } from "../runner/useRunner";

const RUN_TIMEOUT_MS = 10_000;
const CHECK_TIMEOUT_MS = 5_000;
const AUTOSAVE_MS = 600;

const SAVE_LABELS = { loading: "", saving: "Saving…", saved: "Saved in this browser", "memory-only": "Not saved: export before you leave" } as const;

interface Props {
  question: Question;
  /** The topic this step belongs to, with the steps either side, for the Back / Next links. */
  topic?: { topic: Topic; previous?: Question; next?: Question };
}

export function QuestionPage({ question, topic }: Props) {
  const { state } = useRunnerState();
  const [docVersion, setDocVersion] = useState(0);
  // A reorder step starts from its lines in the shuffled order.
  const starterCode = question.reorder ? arrangementCode(initialArrangement(question.reorder.pieces)) : (question.starter?.code ?? "");
  // Open with the learner's saved code, if any (read once: later saves don't reset the editor).
  const [saved] = useState(() => progressStore.current.progress.steps[question.id]);
  const code = useRef<string>(saved?.code ?? starterCode);
  const { saveState } = useProgress();
  const [showRestored, setShowRestored] = useState(saved?.code !== undefined && saved.code !== starterCode);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const unsaved = useRef(false);
  const [chunks, setChunks] = useState<ConsoleChunk[]>([]);
  const [busy, setBusy] = useState<null | "run" | "check">(null);
  const [inputResolver, setInputResolver] = useState<((line: string | null) => void) | null>(null);
  const [lastFiles, setLastFiles] = useState<Record<string, string> | null>(null);
  const [outcomes, setOutcomes] = useState<CheckOutcome[] | null>(null);
  const [guiView, setGuiView] = useState<GuiView | null>(null);
  const [guiResolver, setGuiResolver] = useState<((event: GuiEvent | null) => void) | null>(null);
  const [hintsShown, setHintsShown] = useState(0);

  // Autosave: shortly after typing stops, and when leaving the page.
  const saveNow = useCallback(() => {
    clearTimeout(saveTimer.current);
    if (!unsaved.current) return;
    unsaved.current = false;
    const latest = code.current;
    void progressStore.update((p) => withCode(p, question.id, latest));
  }, [question.id]);
  const codeChanged = (value: string) => {
    code.current = value;
    unsaved.current = true;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(saveNow, AUTOSAVE_MS);
  };
  useEffect(() => {
    window.addEventListener("pagehide", saveNow);
    return () => {
      window.removeEventListener("pagehide", saveNow);
      saveNow();
    };
  }, [saveNow]);

  const write = useCallback((kind: ConsoleKind, text: string) => setChunks((current) => appendChunk(current, kind, text)), []);

  const startAgain = () => {
    if (!window.confirm("Start again? Your code will go back to how it started.")) return;
    codeChanged(starterCode);
    saveNow();
    setShowRestored(false);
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
      question.files,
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
        requestGui: (view) =>
          new Promise<GuiEvent | null>((resolve) => {
            setGuiView(view);
            setGuiResolver(() => (event: GuiEvent | null) => {
              setGuiResolver(null);
              resolve(event);
            });
          }),
      },
      RUN_TIMEOUT_MS,
    );
    finishRun(result);
  };

  const finishRun = (result: RunResult) => {
    setGuiView(null);
    setGuiResolver(null);
    if (result.truncated) write("info", "\n(Output was cut short: your program printed a lot.)");
    if (result.internalError) write("err", `\nRunner problem: ${result.internalError}`);
    write("info", `\n${describeStatus(result.status, RUN_TIMEOUT_MS)}\n`);
    if (result.status === "ok" || result.status === "error") setLastFiles(result.files);
    setBusy(null);
  };

  const check = async () => {
    setBusy("check");
    setOutcomes(null);
    const checked = code.current;
    const { outcomes: results, complete } = await checkQuestion(question, checked, runner, CHECK_TIMEOUT_MS, setOutcomes);
    setOutcomes(results);
    if (complete) {
      const summary = summarise(question, results);
      clearTimeout(saveTimer.current);
      unsaved.current = false;
      void progressStore.update((p) => withCheck(p, question.id, summary, checked));
    }
    setBusy(null);
  };

  const stop = () => {
    inputResolver?.(null);
    guiResolver?.(null);
    runner.stop();
  };


  return (
    <div className="lesson">
      <section className="lesson-instructions" aria-labelledby="task-heading">
        {topic && (
          <p className="breadcrumb">
            <a href="#/">All topics</a> › {topic.topic.title}
            {topic.topic.learn && (
              <>
                {" "}
                · <a href={`#/learn/${topic.topic.id}`}>Learn</a>
              </>
            )}
          </p>
        )}
        <h2 id="task-heading">{question.title}</h2>
        <p className="question-meta">
          <span className="stage">{STAGE_LABELS[question.stage]}</span>
          <span>
            {question.marks} mark{question.marks === 1 ? "" : "s"}
          </span>
          {question.embargoed && <span className="embargoed">Embargoed: preview only</span>}
        </p>
        {question.source && (
          <p className="source">
            {question.source.text}.{" "}
            <a href={question.source.url} target="_blank" rel="noreferrer">
              Official paper
            </a>
          </p>
        )}
        <div className="prompt" dangerouslySetInnerHTML={{ __html: question.promptHtml }} />
        {question.video && (
          <p>
            <a href={question.video} target="_blank" rel="noreferrer">
              Watch the video for this step
            </a>
          </p>
        )}

        {question.hintsHtml.length > 0 && (
          <div className="hints">
            {question.hintsHtml.slice(0, hintsShown).map((hint, index) => (
              <p key={index} className="hint-box">
                <strong>Hint {index + 1}:</strong> <span dangerouslySetInnerHTML={{ __html: hint }} />
              </p>
            ))}
            {hintsShown < question.hintsHtml.length && (
              <button type="button" className="secondary" onClick={() => setHintsShown((n) => n + 1)}>
                {hintsShown === 0 ? "Show a hint" : "Show another hint"}
              </button>
            )}
          </div>
        )}

        {!question.reorder && (
          <p className="small">
            Tip: in the editor, Tab indents. Press <kbd>Esc</kbd> then <kbd>Tab</kbd> to move out of it.
          </p>
        )}

        {outcomes && (
          <CheckResults question={question} outcomes={outcomes} getAnswer={() => code.current} heading="Checks" headingId="results-heading" />
        )}

        {topic && (topic.previous || topic.next || topic.topic.learn) && (
          <nav className="step-nav" aria-label="Steps in this topic">
            {topic.previous ? (
              <a href={`#/q/${topic.previous.id}`}>‹ {topic.previous.title}</a>
            ) : topic.topic.learn ? (
              <a href={`#/learn/${topic.topic.id}`}>‹ Learn: {topic.topic.title}</a>
            ) : (
              <span />
            )}
            {topic.next && <a href={`#/q/${topic.next.id}`}>{topic.next.title} ›</a>}
          </nav>
        )}
      </section>

      <section className="lesson-work" aria-label="Code and output">
        <div className="toolbar">
          <button type="button" onClick={run} disabled={busy !== null || state !== "ready"}>
            Run
          </button>
          <button type="button" onClick={check} disabled={busy !== null || state !== "ready" || question.tests.length === 0}>
            Check
          </button>
          <button type="button" className="stop" onClick={stop} disabled={busy === null}>
            Stop
          </button>
          <button type="button" className="secondary" onClick={startAgain} disabled={busy !== null}>
            Start again
          </button>
          <RunnerStatus />
          <span className={`save-state ${saveState}`} role="status">
            {SAVE_LABELS[saveState]}
          </span>
        </div>
        {showRestored && saved && (
          <p className="restored" role="status">
            Your saved code from {new Date(saved.lastAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })} is loaded.
            Use Start again for a fresh copy.
          </p>
        )}
        {question.reorder ? (
          <ReorderEditor
            pieces={question.reorder.pieces}
            indentMode={question.reorder.indent}
            initialCode={saved?.code ?? null}
            onChange={codeChanged}
            resetKey={docVersion}
          />
        ) : (
        <CodeEditor
          docKey={`${question.id}-${docVersion}`}
          initialValue={code.current}
          onChange={codeChanged}
          label="Python code editor"
        />
        )}
        {guiView && (
          <>
            <TkWindows view={guiView} onEvent={guiResolver} />
            <p className="tk-waiting" aria-live="polite">
              {guiResolver ? "Your window is open. Use it like you would in IDLE; close it to end the program." : "Working…"}
            </p>
          </>
        )}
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
