import { useEffect, useState } from "react";
import content from "virtual:content";
import type { Question, Topic } from "./content/types";
import { DiagnosticsPage } from "./pages/DiagnosticsPage";
import { ExamPage } from "./pages/ExamPage";
import { SectionAExamPage } from "./pages/SectionAExamPage";
import { LearnPage } from "./pages/LearnPage";
import { ExportReminder } from "./components/ExportReminder";
import { HomePage } from "./pages/HomePage";
import { ProgressPage } from "./pages/ProgressPage";
import { AnswerPage } from "./pages/AnswerPage";
import { QuestionPage } from "./pages/QuestionPage";
import { TeacherPage } from "./pages/TeacherPage";

// Hash routes, because GitHub Pages can't rewrite paths for a single-page app:
//   #/          topics
//   #/q/<id>    one question
//   #/exam/<id> an exam paper, done in IDLE against the clock
//   #/learn/<id> a topic's learn page, read before its first step
//   #/progress  my progress: cypher, export and import
//   #/check     college machine check
//   #/teacher   the teacher's class overview (from exported files, all in the browser)
const navLinks = [
  { to: "/", label: "Topics" },
  { to: "/progress", label: "My progress" },
  { to: "/check", label: "College machine check" },
];

function currentPath(): string {
  return location.hash.replace(/^#/, "") || "/";
}

/** The topic a question is a step in, with the steps either side. */
function findTopic(id: string): { topic: Topic; previous?: Question; next?: Question } | undefined {
  for (const topic of content.topics) {
    const index = topic.steps.indexOf(id);
    if (index >= 0) {
      const previous = content.questions[topic.steps[index - 1]];
      const next = content.questions[topic.steps[index + 1]];
      return { topic, previous, next };
    }
  }
  return undefined;
}

function Page({ path }: { path: string }) {
  if (path === "/check") return <DiagnosticsPage />;
  if (path === "/progress") return <ProgressPage />;
  if (path === "/teacher") return <TeacherPage />;
  const learnMatch = /^\/learn\/([a-z0-9-]+)$/.exec(path);
  if (learnMatch) {
    const topic = content.topics.find((t) => t.id === learnMatch[1]);
    if (!topic?.learn) {
      return (
        <div className="page">
          <h2>Page not found</h2>
          <p>
            There's no learn page called "{learnMatch[1]}". <a href="#/">Back to the topics</a>.
          </p>
        </div>
      );
    }
    return <LearnPage key={topic.id} topic={{ ...topic, learn: topic.learn }} />;
  }
  const examMatch = /^\/exam\/([a-z0-9-]+)$/.exec(path);
  if (examMatch) {
    const exam = content.exams.find((e) => e.id === examMatch[1]);
    if (!exam) {
      return (
        <div className="page">
          <h2>Exam not found</h2>
          <p>
            There's no exam called "{examMatch[1]}". <a href="#/">Back to the topics</a>.
          </p>
        </div>
      );
    }
    return exam.section === "A" ? <SectionAExamPage key={exam.id} exam={exam} /> : <ExamPage key={exam.id} exam={exam} />;
  }
  const match = /^\/q\/([a-z0-9-]+)$/.exec(path);
  if (match) {
    const question = content.questions[match[1]];
    if (!question) {
      return (
        <div className="page">
          <h2>Step not found</h2>
          <p>
            There's no step called "{match[1]}". <a href="#/">Back to the topics</a>.
          </p>
        </div>
      );
    }
    const exam = content.exams.find((e) => e.parts.some((p) => p.question === question.id));
    if (question.stage === "exam" && exam) {
      return (
        <div className="page">
          <h2>{question.title}</h2>
          <p>
            This question is part of an exam, so it's done against the clock. <a href={`#/exam/${exam.id}`}>Go to {exam.title}</a>.
          </p>
        </div>
      );
    }
    if (question.answerForm) {
      return <AnswerPage key={question.id} question={{ ...question, answerForm: question.answerForm }} topic={findTopic(question.id)} />;
    }
    return <QuestionPage key={question.id} question={question} topic={findTopic(question.id)} />;
  }
  return <HomePage />;
}

export function App() {
  const [path, setPath] = useState<string>(currentPath);

  useEffect(() => {
    const onHash = () => {
      setPath(currentPath());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const section = path === "/check" || path === "/progress" ? path : "/";
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {content.preview && (
        <p className="preview-banner" role="alert">
          Embargoed preview on this computer only. These questions are never published by npm run build.
        </p>
      )}
      <header className="site-header">
        <h1>Unit 2 Revision</h1>
        <span className="badge">Work in progress</span>
        <nav aria-label="Main">
          {navLinks.map((link) => (
            <a key={link.to} href={`#${link.to}`} aria-current={link.to === section ? "page" : undefined}>
              {link.label}
            </a>
          ))}
        </nav>
      </header>
      {path !== "/progress" && <ExportReminder />}
      <main id="main" tabIndex={-1}>
        <Page path={path} />
      </main>
    </>
  );
}
