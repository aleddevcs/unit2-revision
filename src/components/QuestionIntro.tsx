// The top of a step page (where it is, title, marks, source, the question, video and hints) and the Back / Next links.
// Shared by Section B steps (code) and Section A steps (answered in the site).
import { useState } from "react";
import { STAGE_LABELS, type Question, type Topic } from "../content/types";

export interface TopicPlace {
  topic: Topic;
  previous?: Question;
  next?: Question;
}

export function QuestionIntro({ question, topic }: { question: Question; topic?: TopicPlace }) {
  const [hintsShown, setHintsShown] = useState(0);
  return (
    <>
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
    </>
  );
}

export function StepNav({ topic }: { topic?: TopicPlace }) {
  if (!topic || !(topic.previous || topic.next || topic.topic.learn)) return null;
  return (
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
  );
}
