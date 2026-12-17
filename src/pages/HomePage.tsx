import content from "virtual:content";
import { STAGE_LABELS, type Question } from "../content/types";
import { useProgress } from "../progress/store";
import { StepStatus } from "./ProgressPage";

const SECTION_NAMES = { A: "Section A: analysis and design", B: "Section B: programming in Python" } as const;

function StepLink({ question }: { question: Question }) {
  const { progress } = useProgress();
  return (
    <li>
      <a href={`#/q/${question.id}`}>{question.title}</a>
      <span className="step-meta">
        {question.section === "A" ? "Section A" : "Section B"} · {STAGE_LABELS[question.stage]} · {question.marks} mark
        {question.marks === 1 ? "" : "s"}
        {question.embargoed && " · embargoed"}
      </span>{" "}
      <StepStatus step={progress.steps[question.id]} selfChecked={question.type === "written"} />
    </li>
  );
}

export function HomePage() {
  const { progress } = useProgress();
  const sections = (["A", "B"] as const).filter((section) => content.topics.some((t) => t.section === section));
  const inTopics = new Set(content.topics.flatMap((t) => t.steps));
  const others = Object.values(content.questions).filter((q) => !inTopics.has(q.id) && q.stage !== "exam");
  const years = [...new Set(others.filter((q) => q.paper).map((q) => q.paper!))].sort().reverse();
  const loose = others.filter((q) => !q.paper);
  return (
    <div className="page">
      <h2>Topics</h2>
      <p>Work through each topic's steps in order. Each step tells you how many marks it's worth.</p>
      {sections.length === 0 && <p>There are no topics yet.</p>}
      {sections.map((section) => (
        <section key={section} aria-labelledby={`section-${section}`}>
          <h3 id={`section-${section}`}>{SECTION_NAMES[section]}</h3>
          {content.topics
            .filter((topic) => topic.section === section)
            .map((topic) => (
              <article key={topic.id} className="topic-card" aria-labelledby={`topic-${topic.id}`}>
                <h4 id={`topic-${topic.id}`}>{topic.title}</h4>
                {topic.description && <p>{topic.description}</p>}
                {topic.learn && (
                  <p className="learn-link">
                    <a href={`#/learn/${topic.id}`}>Learn: read this first</a>
                  </p>
                )}
                <ol className="step-list">
                  {topic.steps.map((id) => {
                    const question = content.questions[id];
                    return (
                      <li key={id}>
                        <a href={`#/q/${id}`}>{question.title}</a>
                        <span className="step-meta">
                          {STAGE_LABELS[question.stage]} · {question.marks} mark{question.marks === 1 ? "" : "s"}
                          {question.embargoed && " · embargoed"}
                        </span>{" "}
                        <StepStatus step={progress.steps[id]} selfChecked={question.type === "written"} />
                      </li>
                    );
                  })}
                </ol>
              </article>
            ))}
        </section>
      ))}
      {content.exams.length > 0 && (
        <section aria-labelledby="exam-practice">
          <h3 id="exam-practice">Exam practice</h3>
          <p>
            Do a paper against the clock, like the real exam. Section A is answered here and can be downloaded as a Word file. Section B is
            written in IDLE, then you upload your answers to be marked.
          </p>
          <ul className="step-list">
            {content.exams.map((exam) => {
              const attempt = progress.exams?.[exam.id];
              return (
                <li key={exam.id}>
                  <a href={`#/exam/${exam.id}`}>{exam.title}</a>
                  <span className="step-meta">
                    {exam.marks} marks · {exam.minutes} minutes
                    {exam.embargoed && " · embargoed"}
                  </span>{" "}
                  <span className={`status ${attempt?.finishedAt ? "completed" : attempt ? "started" : "not-started"}`}>
                    {attempt?.finishedAt ? `✓ Marked · best ${attempt.bestScore}/${attempt.available}` : attempt ? "In progress" : "Not started"}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {years.length > 0 && (
        <section aria-labelledby="past-papers">
          <h3 id="past-papers">Past papers</h3>
          {years.map((year) => (
            <article key={year} className="topic-card" aria-labelledby={`paper-${year}`}>
              <h4 id={`paper-${year}`}>Summer {year}</h4>
              <ol className="step-list">
                {others
                  .filter((q) => q.paper === year)
                  .map((q) => (
                    <StepLink key={q.id} question={q} />
                  ))}
              </ol>
            </article>
          ))}
        </section>
      )}
      {loose.length > 0 && (
        <section aria-labelledby="other-steps">
          <h3 id="other-steps">Other steps</h3>
          <p className="small">These aren't in a topic yet. Add their ids to a topic's steps to place them.</p>
          <ul className="step-list">
            {loose.map((q) => (
              <StepLink key={q.id} question={q} />
            ))}
          </ul>
        </section>
      )}
      <p className="small">
        Using a college computer for the first time? Run the <a href="#/check">college machine check</a>.
      </p>
    </div>
  );
}
