// The results of checking a question: marks, the mark points, AI feedback for points no check can award, and each check.
import content from "virtual:content";
import { checkCount } from "../checker/answers";
import type { CheckOutcome } from "../checker/checks";
import { marksFromChecks } from "../checker/marks";
import type { Question } from "../content/types";
import { withFeedback } from "../progress/model";
import { progressStore, useProgress } from "../progress/store";
import { AiFeedback } from "./AiFeedback";

interface Props {
  question: Question;
  outcomes: CheckOutcome[];
  getAnswer(): string;
  /** e.g. "Checks" on a step, or the part's title in an exam. */
  heading: string;
  headingId: string;
}

/** Section A answers get a prompt written for analysis and design; Section B gets the programming one. */
export function feedbackTemplate(question: Question): string {
  return (question.section === "A" ? content.prompts["feedback-section-a"] : undefined) ?? content.prompts.feedback;
}

export function CheckResults({ question, outcomes, getAnswer, heading, headingId }: Props) {
  const { progress } = useProgress();
  const step = progress.steps[question.id];
  const passed = outcomes.filter((o) => o.passed).length;
  const total = checkCount(question);
  const marks = question.markScheme && outcomes.length === total ? marksFromChecks(question.markScheme, outcomes) : null;
  // Section A results are marked in place on the answer, so only the wrong ones are listed here.
  const listed = question.answerForm ? outcomes.filter((o) => !o.passed) : outcomes;

  return (
    <section className="results" aria-live="polite" aria-labelledby={headingId}>
      <h3 id={headingId}>
        {heading}: {passed} of {total} {question.answerForm ? "right" : "checks passed"}
      </h3>
      {marks && (
        <p className="marks-summary">
          Marks shown by the checks: <strong>{marks.earned}</strong> of {marks.available}
          {marks.notAuto > 0 && ` (${marks.notAuto} more mark${marks.notAuto === 1 ? " needs" : "s need"} a teacher or AI feedback)`}
        </p>
      )}
      {marks && (
        <details className="mark-points">
          <summary>How the marks were worked out</summary>
          <ul>
            {marks.points.map(({ point, result }, index) => (
              <li key={index} className={result}>
                <span className="mark-result">
                  {result === "awarded" ? "✓" : result === "not-yet" ? "✗" : "?"} {point.marks} mark{point.marks === 1 ? "" : "s"}
                </span>{" "}
                {point.text}
                {result === "not-checked" && <em> (needs a teacher or AI feedback)</em>}
              </li>
            ))}
          </ul>
        </details>
      )}
      {marks && marks.notAuto > 0 && (
        <AiFeedback
          question={question}
          template={feedbackTemplate(question)}
          getAnswer={getAnswer}
          outcomes={outcomes}
          saved={step?.aiFeedback && step.aiFeedbackAt ? { text: step.aiFeedback, at: step.aiFeedbackAt } : null}
          onSave={(text) => void progressStore.update((p) => withFeedback(p, question.id, text))}
        />
      )}
      <ul>
        {listed.map((outcome) => (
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
  );
}
