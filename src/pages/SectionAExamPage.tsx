// A Section A exam: every question on one page, answered in the site against the clock, with no feedback until
// Finish. Then the site marks what it can, learners self-check their written answers, and they can download
// everything as a Word file (as they would hand in Section A in the real exam).
import { useCallback, useEffect, useRef, useState } from "react";
import content from "virtual:content";
import { answerText, emptyState, markAnswers, parseState, stateText, type AnswerState, type AnswerValue } from "../checker/answers";
import type { CheckOutcome } from "../checker/checks";
import { summarise } from "../checker/checkQuestion";
import { AiFeedback } from "../components/AiFeedback";
import { ChoiceForm, GapsForm, GridForm, WrittenForm, type Marked } from "../components/AnswerForms";
import { CheckResults, feedbackTemplate } from "../components/CheckResults";
import { FlowchartEditor } from "../components/FlowchartEditor";
import type { Exam, Question } from "../content/types";
import { answersDocx, downloadBlob, type DocPart } from "../exam/answerDoc";
import { emptyChart } from "../flowchart/chart";
import { chartSvg } from "../flowchart/draw";
import { withCheck, withExamAnswer, withExamFinish, withExamStart, withFeedback, type ExamProgress } from "../progress/model";
import { progressStore, useProgress } from "../progress/store";
import { ExamHeader, Timer, formatTime, minutesText } from "./ExamPage";

const AUTOSAVE_MS = 800;

const questionsOf = (exam: Exam): Question[] => exam.parts.map((p) => content.questions[p.question]);
const isWritten = (q: Question) => q.answerForm?.kind === "written";

function hasAnswer(question: Question, state: AnswerState): boolean {
  if (question.answerForm?.kind === "flowchart") return (state.chart?.shapes.length ?? 0) > 0;
  return answerText(question, state).trim() !== "" && (isWritten(question) || Object.keys(state.values).length > 0);
}

/** Marks for the parts the site can mark. Written parts are self-checked afterwards. */
function markAll(exam: Exam, answers: Record<string, AnswerState>) {
  const outcomes: Record<string, CheckOutcome[]> = {};
  for (const q of questionsOf(exam)) {
    if (!q.answerForm || isWritten(q)) continue;
    const state = answers[q.id] ?? emptyState();
    outcomes[q.id] = markAnswers(q.answerForm, state.values, state.chart);
  }
  return outcomes;
}

function fileName(exam: Exam) {
  return `${exam.title.replace(/[^\w -]+/g, "").replace(/\s+/g, " ").trim() || "Section A"} - my answers.docx`;
}

async function downloadWord(exam: Exam, answers: Record<string, AnswerState>, cypher: string, marks?: Record<string, string>) {
  const parts: DocPart[] = questionsOf(exam).map((question) => ({ question, state: answers[question.id] ?? emptyState(), marks: marks?.[question.id] }));
  const intro = [
    ...(cypher ? [`Cypher: ${cypher}`] : []),
    `Saved ${formatTime(new Date().toISOString())}.`,
    ...(exam.source ? [`${exam.source.text}.`] : []),
  ];
  downloadBlob(fileName(exam), await answersDocx(exam.title, intro, parts));
}

export function SectionAExamPage({ exam }: { exam: Exam }) {
  const { progress } = useProgress();
  const attempt = progress.exams?.[exam.id];

  const start = () => {
    if (attempt && !attempt.finishedAt && !window.confirm("Start again? The timer restarts and your answers are cleared.")) return;
    void progressStore.update((p) => withExamStart(p, exam.id));
  };

  if (!attempt) return <Intro exam={exam} onStart={start} />;
  if (!attempt.finishedAt) return <Working key={attempt.startedAt} exam={exam} attempt={attempt} onRestart={start} />;
  return <Results exam={exam} attempt={attempt} onStart={start} />;
}

function Intro({ exam, onStart }: { exam: Exam; onStart(): void }) {
  return (
    <div className="page exam" aria-labelledby="exam-heading">
      <ExamHeader exam={exam} />
      {exam.description && <p>{exam.description}</p>}
      <h3>How this works</h3>
      <ol>
        <li>
          Press <strong>Start the exam</strong>. The timer starts and every question appears on this page.
        </li>
        <li>Answer each question here. There are no checks or hints until you finish, like the real exam.</li>
        <li>
          When you've finished, or the time's up, press <strong>Finish and mark</strong>. The site marks the questions it can. You
          check your written answers against the mark scheme, and can get AI feedback on them.
        </li>
        <li>
          Press <strong>Download as Word</strong> to keep your answers, or to hand them in. In the real exam you type Section A in Word.
        </li>
      </ol>
      <p className="small">Your answers save in this browser as you go, and are in your progress export.</p>
      <button type="button" onClick={onStart}>
        Start the exam ({minutesText(exam.minutes)})
      </button>
    </div>
  );
}

function PartForm({ question, state, onChange, marked = null }: { question: Question; state: AnswerState; onChange(state: AnswerState): void; marked?: Marked | null }) {
  const form = question.answerForm!;
  const setValue = (id: string, value: AnswerValue) => onChange({ ...state, values: { ...state.values, [id]: value } });
  switch (form.kind) {
    case "choice":
      return <ChoiceForm form={form} values={state.values} onChange={setValue} marked={marked} />;
    case "gaps":
      return <GapsForm form={form} values={state.values} onChange={setValue} marked={marked} />;
    case "grid":
      return <GridForm form={form} values={state.values} onChange={setValue} marked={marked} />;
    case "written":
      return (
        <WrittenForm
          form={form}
          text={state.text ?? ""}
          table={state.table ?? []}
          onText={(text) => onChange({ ...state, text })}
          onTable={(table) => onChange({ ...state, table })}
        />
      );
    case "flowchart":
      return (
        <FlowchartEditor
          chart={state.chart ?? form.given ?? emptyChart()}
          onChange={(chart) => onChange({ ...state, chart })}
          label={`Flowchart for: ${question.title}`}
        />
      );
  }
}

function Working({ exam, attempt, onRestart }: { exam: Exam; attempt: ExamProgress; onRestart(): void }) {
  const { progress } = useProgress();
  const questions = questionsOf(exam);
  const [answers, setAnswers] = useState<Record<string, AnswerState>>(() =>
    Object.fromEntries(questions.map((q) => [q.id, parseState(attempt.answers[q.id])])),
  );
  const latest = useRef(answers);
  const unsaved = useRef(new Set<string>());
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [busy, setBusy] = useState<string | null>(null);

  const saveNow = useCallback(async () => {
    clearTimeout(timer.current);
    const ids = [...unsaved.current];
    unsaved.current.clear();
    if (ids.length === 0) return;
    await progressStore.update((p) => ids.reduce((next, id) => withExamAnswer(next, exam.id, id, stateText(latest.current[id])), p));
  }, [exam.id]);
  useEffect(() => {
    const flush = () => void saveNow();
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [saveNow]);

  const change = (id: string, state: AnswerState) => {
    latest.current = { ...latest.current, [id]: state };
    setAnswers(latest.current);
    unsaved.current.add(id);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => void saveNow(), AUTOSAVE_MS);
  };

  const finish = async () => {
    const missing = questions.map((q, i) => (hasAnswer(q, latest.current[q.id]) ? null : i + 1)).filter((n) => n !== null);
    const left = Date.parse(attempt.startedAt) + exam.minutes * 60_000 - Date.now();
    const warnings = [
      missing.length ? `You haven't answered question ${missing.join(", ")}.` : "",
      left > 60_000 ? `You still have ${minutesText(Math.floor(left / 60_000))}.` : "",
    ].filter(Boolean);
    if (!window.confirm(`${warnings.join(" ")}${warnings.length ? "\n\n" : ""}Finish and mark your answers now? You can't change them after this.`)) return;
    setBusy("Marking…");
    await saveNow();
    const outcomes = markAll(exam, latest.current);
    const parts = questions.map((q) => ({ questionId: q.id, result: summarise(q, outcomes[q.id] ?? []) }));
    await progressStore.update((p) => withExamFinish(p, exam.id, parts));
    setBusy(null);
    window.scrollTo(0, 0);
  };

  const word = async () => {
    setBusy("Making the Word file…");
    try {
      await downloadWord(exam, latest.current, progress.cypher);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="page exam section-a-exam" aria-labelledby="exam-heading">
      <ExamHeader exam={exam} />
      <Timer exam={exam} attempt={attempt} timeUp="Time's up. Press Finish and mark." />
      <p className="small">Started {formatTime(attempt.startedAt)}. Your answers save as you go, so you can close this page and come back.</p>

      {questions.map((question, index) => (
        <section key={question.id} className="exam-part" aria-labelledby={`q-${index}`}>
          <h3 id={`q-${index}`}>
            Question {index + 1}: {question.title} <span className="small">[{question.marks} marks]</span>
          </h3>
          <div className="prompt" dangerouslySetInnerHTML={{ __html: question.promptHtml }} />
          <PartForm question={question} state={answers[question.id]} onChange={(state) => change(question.id, state)} />
        </section>
      ))}

      <div className="exam-finish">
        <button type="button" onClick={() => void finish()} disabled={busy !== null}>
          Finish and mark
        </button>{" "}
        <button type="button" className="secondary" onClick={() => void word()} disabled={busy !== null}>
          Download as Word
        </button>{" "}
        <button type="button" className="secondary" onClick={onRestart} disabled={busy !== null}>
          Start again
        </button>{" "}
        {busy && <span role="status">{busy}</span>}
      </div>
    </div>
  );
}

function SelfCheck({ question, state }: { question: Question; state: AnswerState }) {
  const points = question.markScheme ?? [];
  const [ticked, setTicked] = useState(new Set(state.ticked ?? []));
  const [saved, setSaved] = useState(false);
  const save = () => {
    const earned = points.reduce((sum, p, i) => sum + (ticked.has(i) ? p.marks : 0), 0);
    const available = points.reduce((sum, p) => sum + p.marks, 0);
    const text = stateText({ ...state, ticked: [...ticked].sort((a, b) => a - b) });
    void progressStore.update((p) => withCheck(p, question.id, { earned, available, passed: ticked.size, total: points.length }, text));
    setSaved(true);
  };
  const toggle = (i: number) => {
    const next = new Set(ticked);
    if (next.has(i)) next.delete(i);
    else next.add(i);
    setTicked(next);
    setSaved(false);
  };
  return (
    <section className="self-check" aria-labelledby={`self-${question.id}`}>
      <h4 id={`self-${question.id}`}>Check your own answer</h4>
      <p className="small">Tick each point your answer really does. Be strict: an examiner would be.</p>
      <ul>
        {points.map((point, i) => (
          <li key={i}>
            <label>
              <input type="checkbox" checked={ticked.has(i)} onChange={() => toggle(i)} /> {point.text}{" "}
              <span className="small">
                ({point.marks} mark{point.marks === 1 ? "" : "s"})
              </span>
            </label>
          </li>
        ))}
      </ul>
      <button type="button" onClick={save}>
        Save my self-check
      </button>{" "}
      {saved && <span role="status">Saved.</span>}
    </section>
  );
}

function Results({ exam, attempt, onStart }: { exam: Exam; attempt: ExamProgress; onStart(): void }) {
  const { progress } = useProgress();
  const questions = questionsOf(exam);
  const answers = Object.fromEntries(questions.map((q) => [q.id, parseState(attempt.answers[q.id])]));
  const outcomes = markAll(exam, answers);
  const [busy, setBusy] = useState(false);
  const taken = Math.round((Date.parse(attempt.finishedAt!) - Date.parse(attempt.startedAt)) / 60_000);

  // Self-checks are saved on each written question's step, with the ticks in its answer.
  const selfChecked = (q: Question) => {
    const ticks = new Set(parseState(progress.steps[q.id]?.code).ticked ?? []);
    return (q.markScheme ?? []).reduce((sum, p, i) => sum + (ticks.has(i) ? p.marks : 0), 0);
  };
  const written = questions.filter(isWritten);
  const writtenMarks = written.reduce((sum, q) => sum + q.marks, 0);
  const selfTotal = written.reduce((sum, q) => sum + selfChecked(q), 0);
  const total = (attempt.earned ?? 0) + selfTotal;

  const word = async () => {
    setBusy(true);
    try {
      const marks = Object.fromEntries(
        questions.map((q) => [
          q.id,
          isWritten(q) ? `Self-checked: ${selfChecked(q)} of ${q.marks} marks.` : `Marked by the site: ${summarise(q, outcomes[q.id] ?? []).earned} of ${q.marks} marks.`,
        ]),
      );
      const withTicks = Object.fromEntries(questions.map((q) => [q.id, isWritten(q) ? { ...answers[q.id], ...parseState(progress.steps[q.id]?.code) } : answers[q.id]]));
      await downloadWord(exam, withTicks, progress.cypher, marks);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page exam section-a-exam" aria-labelledby="exam-heading">
      <ExamHeader exam={exam} />
      <section className="exam-total" aria-live="polite">
        <h3>
          Your marks: {total} of {exam.marks}
        </h3>
        <p>
          The site marked {attempt.earned ?? 0} of {attempt.available ?? 0}.
          {writtenMarks > 0 && ` You've self-checked ${selfTotal} of ${writtenMarks} on the written questions: tick the points below, then save.`}
        </p>
        <p className="small">
          Finished {formatTime(attempt.finishedAt!)}, after {minutesText(taken)}
          {taken > exam.minutes ? ` (${minutesText(taken - exam.minutes)} over the time)` : ""}.
          {attempt.attempts > 1 && ` Best so far from the site's marking: ${attempt.bestScore}. Attempts: ${attempt.attempts}.`}
        </p>
        <p>
          <button type="button" onClick={() => void word()} disabled={busy}>
            {busy ? "Making the Word file…" : "Download as Word"}
          </button>{" "}
          <button type="button" className="secondary" onClick={onStart}>
            Try the exam again
          </button>
        </p>
      </section>

      {questions.map((question, index) => {
        const state = answers[question.id];
        const form = question.answerForm!;
        const results = outcomes[question.id];
        const marked: Marked | null = results ? { results: Object.fromEntries(results.map((o) => [o.id, o.passed])), answers: null } : null;
        const step = progress.steps[question.id];
        return (
          <section key={question.id} className="exam-part" aria-labelledby={`result-${index}`}>
            {results ? (
              <CheckResults
                question={question}
                outcomes={results}
                getAnswer={() => answerText(question, state)}
                heading={`Question ${index + 1}: ${question.title}`}
                headingId={`result-${index}`}
              />
            ) : (
              <h3 id={`result-${index}`}>
                Question {index + 1}: {question.title} <span className="small">[{question.marks} marks, self-checked]</span>
              </h3>
            )}
            <details>
              <summary>The question</summary>
              <div className="prompt" dangerouslySetInnerHTML={{ __html: question.promptHtml }} />
            </details>
            <h4>Your answer</h4>
            {form.kind === "flowchart" ? (
              state.chart && state.chart.shapes.length ? (
                <div className="fc-canvas" role="img" aria-label="Your flowchart" dangerouslySetInnerHTML={{ __html: chartSvg(state.chart) }} />
              ) : (
                <p>(no flowchart)</p>
              )
            ) : form.kind === "written" ? (
              <pre className="written-answer">{answerText(question, state).trim() || "(no answer)"}</pre>
            ) : (
              <fieldset disabled className="answer-review">
                <legend className="visually-hidden">Your answer, marked</legend>
                <PartForm question={question} state={state} onChange={() => undefined} marked={marked} />
              </fieldset>
            )}
            {form.kind === "written" && (
              <>
                <SelfCheck question={question} state={{ ...state, ...parseState(step?.code), text: state.text, table: state.table }} />
                <AiFeedback
                  question={question}
                  template={feedbackTemplate(question)}
                  getAnswer={() => answerText(question, state)}
                  outcomes={null}
                  saved={step?.aiFeedback && step.aiFeedbackAt ? { text: step.aiFeedback, at: step.aiFeedbackAt } : null}
                  onSave={(text) => void progressStore.update((p) => withFeedback(p, question.id, text))}
                />
              </>
            )}
          </section>
        );
      })}
    </div>
  );
}
