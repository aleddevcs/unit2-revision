// Exam practice: do the paper in IDLE against the clock, like the real exam, then upload each answer to be marked.
import { useEffect, useRef, useState } from "react";
import content from "virtual:content";
import { checkQuestion, summarise } from "../checker/checkQuestion";
import type { CheckOutcome } from "../checker/checks";
import { CheckResults } from "../components/CheckResults";
import { RunnerStatus } from "../components/RunnerStatus";
import type { Exam, ExamPart, Question } from "../content/types";
import { withExamAnswer, withExamFinish, withExamStart, type ExamProgress } from "../progress/model";
import { progressStore, useProgress } from "../progress/store";
import { runner } from "../runner/instance";
import { useRunnerState } from "../runner/useRunner";

const CHECK_TIMEOUT_MS = 5_000;
const MAX_UPLOAD_BYTES = 200_000;

export const formatTime = (iso: string) => new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Every file learners need in their exam folder: starters (saved under the part's file name) and data files. */
function examFiles(exam: Exam): { name: string; text: string; what: string }[] {
  const files = new Map<string, { name: string; text: string; what: string }>();
  exam.parts.forEach((part, index) => {
    const question = content.questions[part.question];
    if (question.starter && part.file) files.set(part.file.toLowerCase(), { name: part.file, text: question.starter.code, what: `starter for part ${index + 1}` });
    for (const [name, text] of Object.entries(question.files)) {
      if (!files.has(name.toLowerCase())) files.set(name.toLowerCase(), { name, text, what: "data file" });
    }
  });
  return [...files.values()];
}

function useNow(active: boolean): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [active]);
  return now;
}

function clock(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${h ? `${h}:${String(m).padStart(2, "0")}` : m}:${String(s).padStart(2, "0")}`;
}

export function minutesText(n: number): string {
  return `${n} minute${n === 1 ? "" : "s"}`;
}

export function ExamPage({ exam }: { exam: Exam }) {
  const { progress } = useProgress();
  const attempt = progress.exams?.[exam.id];
  const [results, setResults] = useState<Record<string, CheckOutcome[]> | null>(null);

  const start = () => {
    if (attempt && !attempt.finishedAt && !window.confirm("Start again? The timer restarts and your uploaded answers are cleared.")) return;
    setResults(null);
    void progressStore.update((p) => withExamStart(p, exam.id));
  };

  if (!attempt) return <ExamIntro exam={exam} onStart={start} />;
  if (!attempt.finishedAt) return <ExamWorking exam={exam} attempt={attempt} onRestart={start} onMarked={setResults} />;
  return <ExamResults exam={exam} attempt={attempt} results={results} setResults={setResults} onStart={start} />;
}

export function ExamHeader({ exam }: { exam: Exam }) {
  return (
    <>
      <p className="breadcrumb">
        <a href="#/">All topics</a> › Exam practice
      </p>
      <h2 id="exam-heading">{exam.title}</h2>
      <p className="question-meta">
        <span className="stage">Exam conditions</span>
        <span>
          {exam.marks} marks · {minutesText(exam.minutes)}
        </span>
        {exam.embargoed && <span className="embargoed">Embargoed: preview only</span>}
      </p>
      {exam.source && (
        <p className="source">
          {exam.source.text}.{" "}
          <a href={exam.source.url} target="_blank" rel="noreferrer">
            Official paper
          </a>
        </p>
      )}
    </>
  );
}

function ExamIntro({ exam, onStart }: { exam: Exam; onStart(): void }) {
  return (
    <div className="page exam" aria-labelledby="exam-heading">
      <ExamHeader exam={exam} />
      {exam.description && <p>{exam.description}</p>}
      <h3>How this works</h3>
      <ol>
        <li>Press <strong>Start the exam</strong>. The timer starts, and the questions and files appear.</li>
        <li>Download the files into one folder. Open them in IDLE and write your answers there, like in the real exam.</li>
        <li>
          Save each answer with the file name it asks for, then upload it here. You can upload again if you change it.
        </li>
        <li>When you've finished, or the time's up, press <strong>Finish and mark</strong>.</li>
      </ol>
      <p className="small">
        The checks mark what they can. Some marks need your teacher or AI feedback, and you'll be told which. Your answers stay in this
        browser and in your progress export.
      </p>
      <button type="button" onClick={onStart}>
        Start the exam ({minutesText(exam.minutes)})
      </button>
    </div>
  );
}

export function Timer({ exam, attempt, timeUp = "Time's up. Upload your answers and press Finish and mark." }: { exam: Exam; attempt: ExamProgress; timeUp?: string }) {
  const now = useNow(true);
  const [hidden, setHidden] = useState(false);
  const [announce, setAnnounce] = useState("");
  const end = Date.parse(attempt.startedAt) + exam.minutes * 60_000;
  const left = end - now;
  const leftMinutes = Math.ceil(left / 60_000);
  const announced = useRef<Set<string>>(new Set());

  useEffect(() => {
    const message = left <= 0 ? timeUp : leftMinutes === 5 || leftMinutes === 1 ? `${minutesText(leftMinutes)} left.` : null;
    if (message && !announced.current.has(message)) {
      // Don't announce warnings that had already passed when the page opened.
      if (announced.current.size > 0 || now - Date.parse(attempt.startedAt) < 2000 || left > -2000) setAnnounce(message);
      announced.current.add(message);
    }
  }, [left, leftMinutes, now, attempt.startedAt, timeUp]);

  return (
    <div className={`exam-timer${left <= 0 ? " over" : left < 5 * 60_000 ? " soon" : ""}`}>
      {hidden ? (
        <span>Timer hidden</span>
      ) : left > 0 ? (
        <span role="timer" aria-label={`${minutesText(leftMinutes)} left`}>
          <strong>{clock(left)}</strong> left
        </span>
      ) : (
        <span>
          <strong>Time's up</strong> ({clock(-left)} over)
        </span>
      )}{" "}
      <button type="button" className="secondary" onClick={() => setHidden((h) => !h)}>
        {hidden ? "Show timer" : "Hide timer"}
      </button>
      <span className="visually-hidden" aria-live="assertive">
        {announce}
      </span>
    </div>
  );
}

function ExamWorking({
  exam,
  attempt,
  onRestart,
  onMarked,
}: {
  exam: Exam;
  attempt: ExamProgress;
  onRestart(): void;
  onMarked(results: Record<string, CheckOutcome[]>): void;
}) {
  const { state } = useRunnerState();
  const [marking, setMarking] = useState<string | null>(null);
  const files = examFiles(exam);

  const finish = async () => {
    const missing = exam.parts.map((p, i) => (attempt.answers[p.question] === undefined ? i + 1 : null)).filter((n) => n !== null);
    const left = Date.parse(attempt.startedAt) + exam.minutes * 60_000 - Date.now();
    const warnings = [
      missing.length ? `You haven't uploaded an answer for part ${missing.join(" or ")}.` : "",
      left > 60_000 ? `You still have ${minutesText(Math.floor(left / 60_000))}.` : "",
    ].filter(Boolean);
    if (!window.confirm(`${warnings.join(" ")}${warnings.length ? "\n\n" : ""}Finish and mark your answers now? You can't change them after this.`)) return;

    const results: Record<string, CheckOutcome[]> = {};
    const parts: { questionId: string; result: ReturnType<typeof summarise> }[] = [];
    for (const [index, part] of exam.parts.entries()) {
      const question = content.questions[part.question];
      const answer = attempt.answers[part.question];
      setMarking(`Marking part ${index + 1} of ${exam.parts.length}…`);
      if (answer === undefined) {
        parts.push({ questionId: question.id, result: { ...summarise(question, []), total: question.tests.length } });
        continue;
      }
      const run = await checkQuestion(question, answer, runner, CHECK_TIMEOUT_MS);
      results[question.id] = run.outcomes;
      parts.push({ questionId: question.id, result: summarise(question, run.outcomes) });
    }
    onMarked(results);
    await progressStore.update((p) => withExamFinish(p, exam.id, parts));
    setMarking(null);
  };

  return (
    <div className="page exam" aria-labelledby="exam-heading">
      <ExamHeader exam={exam} />
      <Timer exam={exam} attempt={attempt} />
      <p className="small">Started {formatTime(attempt.startedAt)}. Your uploads are saved as you go, so you can close this page and come back.</p>

      {files.length > 0 && (
        <section aria-labelledby="exam-files">
          <h3 id="exam-files">Files</h3>
          <p>Download these into one folder, and open the .py files in IDLE. Keep the names as they are.</p>
          <ul className="exam-files">
            {files.map((file) => (
              <li key={file.name}>
                <button type="button" className="secondary" onClick={() => download(file.name, file.text)}>
                  Download {file.name}
                </button>{" "}
                <span className="small">{file.what}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {exam.parts.map((part, index) => (
        <ExamPartCard key={part.question} examId={exam.id} part={part} index={index} answer={attempt.answers[part.question]} />
      ))}

      <div className="exam-finish">
        <button type="button" onClick={() => void finish()} disabled={marking !== null || state !== "ready"}>
          Finish and mark
        </button>{" "}
        <button type="button" className="secondary" onClick={onRestart} disabled={marking !== null}>
          Start again
        </button>{" "}
        {state !== "ready" ? <RunnerStatus /> : marking && <span role="status">{marking}</span>}
      </div>
    </div>
  );
}

function ExamPartCard({ examId, part, index, answer }: { examId: string; part: ExamPart; index: number; answer: string | undefined }) {
  const question = content.questions[part.question];
  const [note, setNote] = useState<{ kind: "ok" | "warn" | "error"; text: string } | null>(null);
  const inputId = `upload-${part.question}`;

  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_UPLOAD_BYTES) return setNote({ kind: "error", text: "That file is too big to be a Python answer. Choose your .py file." });
    const text = (await file.text()).replace(/^﻿/, "").replace(/\r\n?/g, "\n");
    if (text.includes("\u0000")) return setNote({ kind: "error", text: "That doesn't look like a Python file. Choose the .py file you saved in IDLE." });
    await progressStore.update((p) => withExamAnswer(p, examId, question.id, text));
    const lines = text.split("\n").filter((l) => l.trim()).length;
    setNote(
      file.name.toLowerCase() === (part.file ?? "").toLowerCase()
        ? { kind: "ok", text: `Uploaded ${file.name} (${lines} lines).` }
        : { kind: "warn", text: `Uploaded ${file.name} (${lines} lines). This part asks for ${part.file}: check it's the right file.` },
    );
  };

  return (
    <section className="exam-part" aria-labelledby={`part-${index}`}>
      <h3 id={`part-${index}`}>
        Part {index + 1}: {question.title} <span className="small">[{question.marks} marks]</span>
      </h3>
      <div className="prompt" dangerouslySetInnerHTML={{ __html: question.promptHtml }} />
      <p>
        <label htmlFor={inputId}>
          Upload your answer, saved as <code>{part.file}</code>:
        </label>{" "}
        <input id={inputId} type="file" accept=".py,text/x-python,text/plain" onChange={(e) => void upload(e.target.files?.[0])} />
      </p>
      {note && (
        <p className={note.kind === "ok" ? "upload-ok" : note.kind === "warn" ? "warning" : "upload-error"} role="status">
          {note.text}
        </p>
      )}
      {answer !== undefined && (
        <details className="files">
          <summary>{note ? "See the uploaded code" : "An answer is uploaded: see it"}</summary>
          <pre>{answer}</pre>
        </details>
      )}
    </section>
  );
}

function ExamResults({
  exam,
  attempt,
  results,
  setResults,
  onStart,
}: {
  exam: Exam;
  attempt: ExamProgress;
  results: Record<string, CheckOutcome[]> | null;
  setResults(results: Record<string, CheckOutcome[]>): void;
  onStart(): void;
}) {
  const { progress } = useProgress();
  const { state } = useRunnerState();
  const [busy, setBusy] = useState(false);
  const taken = Math.round((Date.parse(attempt.finishedAt!) - Date.parse(attempt.startedAt)) / 60_000);
  const notAuto = exam.marks - (attempt.available ?? 0);

  // Feedback isn't saved, only marks: after a reload, check the saved answers again to show it.
  const showFeedback = async () => {
    setBusy(true);
    const found: Record<string, CheckOutcome[]> = {};
    for (const part of exam.parts) {
      const answer = attempt.answers[part.question];
      if (answer !== undefined) found[part.question] = (await checkQuestion(content.questions[part.question], answer, runner, CHECK_TIMEOUT_MS)).outcomes;
    }
    setResults(found);
    setBusy(false);
  };

  return (
    <div className="page exam" aria-labelledby="exam-heading">
      <ExamHeader exam={exam} />
      <section className="exam-total" aria-live="polite">
        <h3>
          Your marks: {attempt.earned} of {attempt.available} from the checks
        </h3>
        {notAuto > 0 && (
          <p>
            {notAuto} more mark{notAuto === 1 ? " needs" : "s need"} your teacher or AI feedback: open each part below.
          </p>
        )}
        <p className="small">
          Finished {formatTime(attempt.finishedAt!)}, after {minutesText(taken)}
          {taken > exam.minutes ? ` (${minutesText(taken - exam.minutes)} over the time)` : ""}.
          {attempt.attempts > 1 && ` Best so far: ${attempt.bestScore}. Attempts: ${attempt.attempts}.`}
        </p>
      </section>

      {!results && (
        <p>
          <button type="button" onClick={() => void showFeedback()} disabled={busy || state !== "ready"}>
            {busy ? "Checking…" : "Show the feedback"}
          </button>{" "}
          {state !== "ready" && <RunnerStatus />}
        </p>
      )}

      {exam.parts.map((part, index) => {
        const question: Question = content.questions[part.question];
        const step = progress.steps[part.question];
        const answer = attempt.answers[part.question];
        return (
          <section key={part.question} className="exam-part" aria-labelledby={`result-${index}`}>
            {answer === undefined ? (
              <h3 id={`result-${index}`}>
                Part {index + 1}: {question.title}: no answer uploaded (0 marks)
              </h3>
            ) : results?.[part.question] ? (
              <CheckResults
                question={question}
                outcomes={results[part.question]}
                getAnswer={() => answer}
                heading={`Part ${index + 1}: ${question.title}`}
                headingId={`result-${index}`}
              />
            ) : (
              <h3 id={`result-${index}`}>
                Part {index + 1}: {question.title}: {step?.lastScore ?? 0} of {step?.available ?? 0} marks from the checks
              </h3>
            )}
            {answer !== undefined && (
              <details className="files">
                <summary>Your answer ({part.file})</summary>
                <pre>{answer}</pre>
              </details>
            )}
          </section>
        );
      })}

      <p>
        <button type="button" onClick={onStart}>
          Try the exam again
        </button>
      </p>
    </div>
  );
}
