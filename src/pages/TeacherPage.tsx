// The teacher page: drag in learners' exported progress files to see the class at a glance, then save it as CSV.
// Everything happens in this browser tab. Files are read here, never uploaded, and nothing is saved:
// closing the tab forgets them.
import { useMemo, useRef, useState } from "react";
import content from "virtual:content";
import { answerText, parseState } from "../checker/answers";
import { readExport } from "../progress/model";
import { classCsv, combineFiles, examSummary, lastActivity, topicSummary, type FileProblem, type Learner, type ReadFile } from "../teacher/summary";
import { StepStatus } from "./ProgressPage";

const MAX_FILE_BYTES = 5_000_000;
const exams = content.exams.filter((e) => !e.embargoed || import.meta.env.DEV);

const when = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "-");
const shortDate = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "-");

async function readFiles(list: FileList | File[]): Promise<ReadFile[]> {
  return Promise.all(
    [...list].map(async (file): Promise<ReadFile> => {
      if (!/\.json$/i.test(file.name)) return { file: file.name, ok: false, message: "This isn't a .json progress file." };
      if (file.size > MAX_FILE_BYTES) return { file: file.name, ok: false, message: "This file is too big to be a progress file." };
      const result = await readExport(await file.text());
      if (result.ok) return { file: file.name, ok: true, progress: result.progress, exportedAt: result.exportedAt };
      // The messages are written for learners; this page is the teacher's.
      return { file: file.name, ok: false, message: result.error.replace(/ Try an earlier export, or ask your teacher\.$/, " Ask the learner to export it again.") };
    }),
  );
}

function download(name: string, text: string) {
  // A byte-order mark, so Excel reads characters like é correctly.
  const url = URL.createObjectURL(new Blob(["﻿", text], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** "Summer 2019 Section A: the karate club" -> "2019 A", so columns stay narrow. Other titles lose their subtitle. */
function shortExamTitle(title: string): string {
  const paper = /(\d{4}).*Section ([AB])\b/.exec(title);
  return paper ? `${paper[1]} ${paper[2]}` : title.replace(/:.*/, "");
}

type SortBy = "cypher" | "activity" | "done";

export function TeacherPage() {
  const [learners, setLearners] = useState<Learner[]>([]);
  const [problems, setProblems] = useState<FileProblem[]>([]);
  const [status, setStatus] = useState("");
  const [dragging, setDragging] = useState(false);
  const [sortBy, setSortBy] = useState<SortBy>("cypher");
  const [chosen, setChosen] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const detail = useRef<HTMLElement>(null);

  const add = async (list: FileList | File[] | null) => {
    if (!list || list.length === 0) return;
    setStatus("Reading the files…");
    const read = await readFiles(list);
    const combined = combineFiles(read, learners);
    setLearners(combined.learners);
    setProblems((before) => [...before, ...combined.problems]);
    const good = read.filter((r) => r.ok).length;
    setStatus(
      `Read ${good} file${good === 1 ? "" : "s"}${combined.problems.length ? `; ${combined.problems.length} couldn't be read (listed below)` : ""}. ` +
        `${combined.learners.length} learner${combined.learners.length === 1 ? "" : "s"} loaded.`,
    );
    if (fileInput.current) fileInput.current.value = "";
  };

  const sorted = useMemo(() => {
    const done = (l: Learner) => Object.values(l.progress.steps).filter((s) => s.status === "completed").length;
    const list = [...learners];
    if (sortBy === "activity") list.sort((a, b) => (lastActivity(b.progress) ?? "").localeCompare(lastActivity(a.progress) ?? ""));
    if (sortBy === "done") list.sort((a, b) => done(b) - done(a));
    return list;
  }, [learners, sortBy]);

  const clear = () => {
    setLearners([]);
    setProblems([]);
    setChosen(null);
    setStatus("Cleared. Nothing was kept.");
  };

  const csv = () => {
    const today = new Date().toISOString().slice(0, 10);
    download(`unit2-class-${today}.csv`, classCsv(sorted, content.topics, exams, content.questions));
  };

  const open = (key: string) => {
    setChosen(key);
    requestAnimationFrame(() => detail.current?.focus());
  };

  const learner = learners.find((l) => l.key === chosen) ?? null;

  return (
    <div className="page teacher-page">
      <h2>Teacher: class overview</h2>
      <p>
        Load the progress files your learners exported to see how the class is doing, then save it as a spreadsheet (CSV).{" "}
        <strong>The files are read in this browser tab and never uploaded.</strong> Nothing is saved: when you close the tab, they're forgotten.
      </p>

      <div
        className={`drop-zone${dragging ? " dragging" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void add(e.dataTransfer.files);
        }}
      >
        <p>Drag learners' progress files (.json) here, as many as you like at once.</p>
        <button type="button" onClick={() => fileInput.current?.click()}>
          Choose files
        </button>
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          multiple
          hidden
          onChange={(e) => void add(e.target.files)}
          aria-label="Choose progress files"
        />
      </div>
      <p role="status" className="small">
        {status}
      </p>

      {problems.length > 0 && (
        <section className="warn-box" aria-labelledby="problems">
          <h3 id="problems">Files that couldn't be read</h3>
          <ul>
            {problems.map((p, i) => (
              <li key={i}>
                <strong>{p.file}</strong>: {p.message}
              </li>
            ))}
          </ul>
        </section>
      )}

      {learners.length > 0 && (
        <>
          <div className="toolbar">
            <label>
              Sort by{" "}
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortBy)}>
                <option value="cypher">cypher</option>
                <option value="activity">last activity (newest first)</option>
                <option value="done">steps done (most first)</option>
              </select>
            </label>
            <button type="button" onClick={csv}>
              Save as CSV
            </button>
            <button type="button" className="secondary" onClick={clear}>
              Clear
            </button>
          </div>

          <section aria-labelledby="by-topic">
            <h3 id="by-topic">Topics: steps done</h3>
            <p className="small">Each cell is steps done out of the steps in the topic. Hover for marks. Click a cypher to see their work.</p>
            <div className="table-scroll">
              <table className="class-table">
                <thead>
                  <tr>
                    <th scope="col">Cypher</th>
                    <th scope="col">Last activity</th>
                    {content.topics.map((t) => (
                      <th scope="col" key={t.id} title={t.title}>
                        <span className="section-tag">{t.section}</span> {t.title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((l) => (
                    <tr key={l.key} className={l.key === chosen ? "chosen" : undefined}>
                      <th scope="row">
                        <button type="button" className="link-button" onClick={() => open(l.key)}>
                          {l.cypher || l.key}
                        </button>
                      </th>
                      <td>{shortDate(lastActivity(l.progress))}</td>
                      {content.topics.map((t) => {
                        const s = topicSummary(t, l.progress);
                        const level = s.done === s.total ? "all" : s.started > 0 ? "some" : "none";
                        return (
                          <td key={t.id} className={`level-${level}`} title={s.available ? `Marks: ${s.earned} of ${s.available} on the steps checked` : undefined}>
                            {s.done}/{s.total}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {exams.length > 0 && (
            <section aria-labelledby="by-exam">
              <h3 id="by-exam">Exams: best marks</h3>
              <p className="small">
                Section A marks include the learner's own self-checked marks for written answers. "…" means started but not finished.
              </p>
              <div className="table-scroll">
                <table className="class-table">
                  <thead>
                    <tr>
                      <th scope="col">Cypher</th>
                      {exams.map((e) => (
                        <th scope="col" key={e.id} title={e.title}>
                          {shortExamTitle(e.title)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sorted.map((l) => (
                      <tr key={l.key}>
                        <th scope="row">{l.cypher || l.key}</th>
                        {exams.map((e) => {
                          const s = examSummary(e, l.progress, content.questions);
                          return (
                            <td
                              key={e.id}
                              className={s.state === "marked" ? "level-all" : s.state === "in progress" ? "level-some" : "level-none"}
                              title={s.state === "marked" ? `${s.attempts} attempt${s.attempts === 1 ? "" : "s"}, last ${when(s.lastAt)}` : undefined}
                            >
                              {s.best !== null ? `${s.best}/${s.outOf}` : s.state === "in progress" ? "…" : "-"}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {learner && (
            <section className="learner-detail" aria-labelledby="learner-heading" ref={detail} tabIndex={-1}>
              <h3 id="learner-heading">{learner.cypher || learner.key}</h3>
              <p className="small">
                From {learner.files.join(", ")}. Exported {when(learner.exportedAt)}. Last activity {when(lastActivity(learner.progress))}.
              </p>
              {content.topics.map((topic) => {
                const started = topic.steps.filter((id) => learner.progress.steps[id]);
                if (started.length === 0) return null;
                return (
                  <article key={topic.id} className="topic-card">
                    <h4>{topic.title}</h4>
                    <table className="progress-table">
                      <thead>
                        <tr>
                          <th scope="col">Step</th>
                          <th scope="col">Status</th>
                          <th scope="col">Checks</th>
                          <th scope="col">Last worked on</th>
                        </tr>
                      </thead>
                      <tbody>
                        {topic.steps.map((id) => {
                          const step = learner.progress.steps[id];
                          const question = content.questions[id];
                          const written = question.answerForm?.kind === "written";
                          const answer = step?.code ? (question.answerForm ? answerText(question, parseState(step.code)) : step.code) : "";
                          return (
                            <tr key={id}>
                              <td>
                                <a href={`#/q/${id}`}>{question.title}</a>
                                {answer.trim() && (
                                  <details>
                                    <summary>Their answer</summary>
                                    <pre className="written-answer">{answer}</pre>
                                    {step?.aiFeedback && (
                                      <>
                                        <p className="small">AI feedback they saved:</p>
                                        <pre className="written-answer">{step.aiFeedback}</pre>
                                      </>
                                    )}
                                  </details>
                                )}
                              </td>
                              <td>
                                <StepStatus step={step} selfChecked={written} />
                              </td>
                              <td>{step?.attempts ?? 0}</td>
                              <td>{step ? when(step.lastAt) : "-"}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </article>
                );
              })}
              {exams.some((e) => learner.progress.exams?.[e.id]) && (
                <article className="topic-card">
                  <h4>Exams</h4>
                  <ul>
                    {exams.map((e) => {
                      const s = examSummary(e, learner.progress, content.questions);
                      if (s.state === "not started") return null;
                      const answers = learner.progress.exams?.[e.id]?.answers ?? {};
                      return (
                        <li key={e.id}>
                          {e.title}:{" "}
                          {s.best !== null
                            ? `best ${s.best} of ${s.outOf}${s.selfChecked ? ` (${s.selfChecked} self-checked)` : ""}, ${s.attempts} attempt${s.attempts === 1 ? "" : "s"}`
                            : "started, not finished"}
                          , last {when(s.lastAt)}
                          {Object.keys(answers).length > 0 && (
                            <details>
                              <summary>Their answers in the latest attempt</summary>
                              {e.parts.map((part, n) => {
                                const question = content.questions[part.question];
                                const raw = answers[part.question];
                                if (!question || !raw) return null;
                                const text = question.answerForm ? answerText(question, parseState(raw)) : raw;
                                return (
                                  <div key={part.question}>
                                    <p className="small">
                                      Question {n + 1}: {question.title}
                                    </p>
                                    <pre className="written-answer">{text.trim() || "(no answer)"}</pre>
                                  </div>
                                );
                              })}
                            </details>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </article>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
