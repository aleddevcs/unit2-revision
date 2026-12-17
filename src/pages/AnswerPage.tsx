// A Section A step: answered in the site. Choices, gaps and grids are marked instantly; written answers are
// checked by the learner against the mark scheme, with the AI-feedback prompt to copy.
import { useCallback, useEffect, useRef, useState } from "react";
import { answerText, emptyState, keyValues, markAnswers, parseState, stateText, type AnswerState, type AnswerValue } from "../checker/answers";
import type { CheckOutcome } from "../checker/checks";
import { summarise } from "../checker/checkQuestion";
import { AiFeedback } from "../components/AiFeedback";
import { ChoiceForm, GapsForm, GridForm, WrittenForm, type Marked } from "../components/AnswerForms";
import { CheckResults, feedbackTemplate } from "../components/CheckResults";
import { QuestionIntro, StepNav, type TopicPlace } from "../components/QuestionIntro";
import type { AnswerForm, Question } from "../content/types";
import { withCheck, withCode, withFeedback } from "../progress/model";
import { progressStore, useProgress } from "../progress/store";

const AUTOSAVE_MS = 600;
const SAVE_LABELS = { loading: "", saving: "Saving…", saved: "Saved in this browser", "memory-only": "Not saved: export before you leave" } as const;

interface Props {
  question: Question & { answerForm: AnswerForm };
  topic?: TopicPlace;
}

export function AnswerPage({ question, topic }: Props) {
  const form = question.answerForm;
  const { progress, saveState } = useProgress();
  const step = progress.steps[question.id];
  const [state, setState] = useState<AnswerState>(() => parseState(progressStore.current.progress.steps[question.id]?.code));
  const latest = useRef(state);
  const unsaved = useRef(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [outcomes, setOutcomes] = useState<CheckOutcome[] | null>(null);
  const [showAnswers, setShowAnswers] = useState(false);
  const [selfSaved, setSelfSaved] = useState(false);

  const saveNow = useCallback(() => {
    clearTimeout(saveTimer.current);
    if (!unsaved.current) return;
    unsaved.current = false;
    const text = stateText(latest.current);
    void progressStore.update((p) => withCode(p, question.id, text));
  }, [question.id]);
  useEffect(() => {
    window.addEventListener("pagehide", saveNow);
    return () => {
      window.removeEventListener("pagehide", saveNow);
      saveNow();
    };
  }, [saveNow]);

  const change = (next: AnswerState) => {
    latest.current = next;
    setState(next);
    setSelfSaved(false);
    unsaved.current = true;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(saveNow, AUTOSAVE_MS);
  };
  const setValue = (id: string, value: AnswerValue) => change({ ...latest.current, values: { ...latest.current.values, [id]: value } });

  const check = () => {
    const results = markAnswers(form, latest.current.values);
    setOutcomes(results);
    clearTimeout(saveTimer.current);
    unsaved.current = false;
    const text = stateText(latest.current);
    void progressStore.update((p) => withCheck(p, question.id, summarise(question, results), text));
  };

  const startAgain = () => {
    if (!window.confirm("Start again? Your answer will be cleared.")) return;
    change(emptyState());
    saveNow();
    setOutcomes(null);
    setShowAnswers(false);
  };

  // Self-check for written answers: the ticked mark points become the step's (self-awarded) score.
  const points = question.markScheme ?? [];
  const ticked = new Set(state.ticked ?? []);
  const toggle = (index: number) => {
    const next = new Set(ticked);
    if (next.has(index)) next.delete(index);
    else next.add(index);
    change({ ...latest.current, ticked: [...next].sort((a, b) => a - b) });
  };
  const saveSelfCheck = () => {
    const earned = points.reduce((sum, point, index) => sum + (ticked.has(index) ? point.marks : 0), 0);
    const available = points.reduce((sum, point) => sum + point.marks, 0);
    clearTimeout(saveTimer.current);
    unsaved.current = false;
    const text = stateText(latest.current);
    void progressStore.update((p) => withCheck(p, question.id, { earned, available, passed: ticked.size, total: points.length }, text));
    setSelfSaved(true);
  };

  const marked: Marked | null = outcomes
    ? {
        results: Object.fromEntries(outcomes.map((o) => [o.id, o.passed])),
        answers: showAnswers ? Object.fromEntries(Object.entries(keyValues(form)).map(([id, v]) => [id, Array.isArray(v) ? v.join(", ") : v])) : null,
      }
    : null;
  const getAnswer = () => answerText(question, latest.current);
  const written = form.kind === "written";
  const hasAnswer = written ? answerText(question, state).trim() !== "" : Object.keys(state.values).length > 0;

  return (
    <div className="lesson section-a">
      <section className="lesson-instructions" aria-labelledby="task-heading">
        <QuestionIntro question={question} topic={topic} />
        {outcomes && <CheckResults question={question} outcomes={outcomes} getAnswer={getAnswer} heading="Your answers" headingId="results-heading" />}
        {outcomes && outcomes.some((o) => !o.passed) && (
          <p>
            <button type="button" className="secondary" onClick={() => setShowAnswers((v) => !v)}>
              {showAnswers ? "Hide the answers" : "Show the answers"}
            </button>{" "}
            <span className="small">Try fixing the ✗ ones first: it sticks better.</span>
          </p>
        )}
        <StepNav topic={topic} />
      </section>

      <section className="lesson-work" aria-label="Your answer">
        <div className="toolbar">
          {!written && (
            <button type="button" onClick={check}>
              Check
            </button>
          )}
          <button type="button" className="secondary" onClick={startAgain} disabled={!hasAnswer}>
            Start again
          </button>
          <span className={`save-state ${saveState}`} role="status">
            {SAVE_LABELS[saveState]}
          </span>
        </div>

        {form.kind === "choice" && <ChoiceForm form={form} values={state.values} onChange={setValue} marked={marked} />}
        {form.kind === "gaps" && <GapsForm form={form} values={state.values} onChange={setValue} marked={marked} />}
        {form.kind === "grid" && <GridForm form={form} values={state.values} onChange={setValue} marked={marked} />}
        {form.kind === "written" && (
          <>
            <WrittenForm
              form={form}
              text={state.text ?? ""}
              table={state.table ?? []}
              onText={(text) => change({ ...latest.current, text })}
              onTable={(table) => change({ ...latest.current, table })}
            />
            <section className="self-check" aria-labelledby="self-check-heading">
              <h3 id="self-check-heading">Check your own answer</h3>
              <p className="small">
                Tick each point your answer really does. Be strict: an examiner would be. This is your own marking, so it shows as
                "self-checked".
              </p>
              <ul>
                {points.map((point, index) => (
                  <li key={index}>
                    <label>
                      <input type="checkbox" checked={ticked.has(index)} onChange={() => toggle(index)} /> {point.text}{" "}
                      <span className="small">
                        ({point.marks} mark{point.marks === 1 ? "" : "s"})
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
              <button type="button" onClick={saveSelfCheck} disabled={!hasAnswer}>
                Save my self-check
              </button>{" "}
              {selfSaved && <span role="status">Saved.</span>}
              {question.commonErrors.length > 0 && (
                <details className="common-errors">
                  <summary>Mistakes people often make</summary>
                  <ul>
                    {question.commonErrors.map((e, i) => (
                      <li key={i}>{e}</li>
                    ))}
                  </ul>
                </details>
              )}
            </section>
            <AiFeedback
              question={question}
              template={feedbackTemplate(question)}
              getAnswer={getAnswer}
              outcomes={null}
              saved={step?.aiFeedback && step.aiFeedbackAt ? { text: step.aiFeedback, at: step.aiFeedbackAt } : null}
              onSave={(text) => void progressStore.update((p) => withFeedback(p, question.id, text))}
            />
          </>
        )}
      </section>
    </div>
  );
}
