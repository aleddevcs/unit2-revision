// A topic's learn page: a short lesson with a worked example, read before the topic's first step.
import content from "virtual:content";
import type { Topic } from "../content/types";

export function LearnPage({ topic }: { topic: Topic & { learn: NonNullable<Topic["learn"]> } }) {
  const first = content.questions[topic.steps[0]];
  return (
    <div className="page learn" aria-labelledby="learn-heading">
      <p className="breadcrumb">
        <a href="#/">All topics</a> › {topic.title}
      </p>
      <h2 id="learn-heading">Learn: {topic.title}</h2>
      {topic.learn.video && (
        <p>
          <a href={topic.learn.video} target="_blank" rel="noreferrer">
            Watch the video for this topic
          </a>
        </p>
      )}
      <div className="prompt learn-body" dangerouslySetInnerHTML={{ __html: topic.learn.html }} />
      {first && (
        <nav className="step-nav" aria-label="Steps in this topic">
          <span />
          <a href={`#/q/${first.id}`}>Start step 1: {first.title} ›</a>
        </nav>
      )}
    </div>
  );
}
