import { useRef, useState } from "react";
import content from "virtual:content";
import { cypherProblem, hasUnexportedWork, tidyCypher, withCypher, type StepProgress } from "../progress/model";
import { exportProgress, importProgress } from "../progress/files";
import { progressStore, useProgress } from "../progress/store";

function when(iso: string | null | undefined): string {
  return iso ? new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "never";
}

/** selfChecked: a written Section A answer, where the score is the learner's own marking. */
export function StepStatus({ step, selfChecked = false }: { step: StepProgress | undefined; selfChecked?: boolean }) {
  if (!step) return <span className="status not-started">Not started</span>;
  const score = step.available ? ` · ${selfChecked ? "self-checked" : "best"} ${step.bestScore ?? 0}/${step.available}` : "";
  return step.status === "completed" ? (
    <span className="status completed">✓ Done{score}</span>
  ) : (
    <span className="status started">Started{score}</span>
  );
}

export function ProgressPage() {
  const { progress, saveState, persisted } = useProgress();
  const [cypherText, setCypherText] = useState(progress.cypher);
  const [cypherMessage, setCypherMessage] = useState<string | null>(null);
  const [fileMessage, setFileMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const cypherInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const saveCypher = async (event: React.FormEvent) => {
    event.preventDefault();
    const cypher = tidyCypher(cypherText);
    const problem = cypherProblem(cypher);
    if (problem) {
      setCypherMessage(problem);
      return;
    }
    await progressStore.update((p) => withCypher(p, cypher));
    setCypherText(cypher);
    setCypherMessage("Saved.");
  };

  const doExport = async () => {
    if (!(await exportProgress())) {
      setCypherMessage("Type your cypher or initials first, so your teacher knows whose file it is.");
      cypherInput.current?.focus();
      return;
    }
    setFileMessage({ ok: true, text: "Downloaded. Keep the file somewhere safe, like your OneDrive, and hand it in if your teacher asks." });
  };

  const doImport = async (file: File | undefined) => {
    if (!file) return;
    const outcome = await importProgress(file, (here, there) =>
      window.confirm(`This browser has progress for ${here}. Replace it with ${there}'s progress from the file?\n\nExport ${here}'s progress first if it's still needed.`),
    );
    if (fileInput.current) fileInput.current.value = "";
    if (outcome.ok === "cancelled") return;
    setFileMessage({ ok: outcome.ok, text: outcome.message });
    setCypherText(progressStore.current.progress.cypher);
  };

  const clear = async () => {
    const warning = hasUnexportedWork(progress)
      ? "You have work that hasn't been exported. It will be lost.\n\nClear all progress from this browser?"
      : "Clear all progress from this browser? Your exported files aren't affected.";
    if (!window.confirm(warning)) return;
    await progressStore.update((p) => ({ cypher: "", steps: {}, updatedAt: new Date().toISOString(), lastExportAt: p.lastExportAt }));
    setCypherText("");
    setFileMessage({ ok: true, text: "Progress cleared from this browser." });
  };

  const stepCount = Object.keys(progress.steps).length;
  const done = Object.values(progress.steps).filter((s) => s.status === "completed").length;

  return (
    <div className="page progress-page">
      <h2>My progress</h2>

      <section aria-labelledby="who">
        <h3 id="who">Your cypher</h3>
        <form onSubmit={saveCypher} className="cypher-form">
          <label htmlFor="cypher">College cypher or initials</label>
          <input
            id="cypher"
            ref={cypherInput}
            value={cypherText}
            onChange={(e) => setCypherText(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            maxLength={20}
            aria-describedby="cypher-help"
          />
          <button type="submit">Save</button>
        </form>
        <p id="cypher-help" className="small">
          Only your cypher or initials, never your name. It goes in your exported file so your teacher knows whose it is.
        </p>
        {cypherMessage && (
          <p role="status" className={cypherMessage === "Saved." ? "ok-text" : "warn-text"}>
            {cypherMessage}
          </p>
        )}
      </section>

      <section aria-labelledby="saving">
        <h3 id="saving">Saving your work</h3>
        {saveState === "memory-only" ? (
          <p className="warn-box">
            This browser isn't letting the site save (this happens in private windows). Your work will be lost when you close the tab, so
            export your progress before you leave.
          </p>
        ) : (
          <p>
            Your code and results save automatically <strong>in this browser, on this computer</strong>.
            {persisted === false && " College computers can clear it, so export your progress at the end of every session."}
            {persisted === true && " The browser has agreed to keep it, but export at the end of each session anyway."}
          </p>
        )}
        <p>
          {stepCount === 0
            ? "You haven't started any steps yet."
            : `You've started ${stepCount} step${stepCount === 1 ? "" : "s"} and finished ${done}.`}{" "}
          Last exported: {when(progress.lastExportAt)}.
        </p>
        <div className="toolbar">
          <button type="button" onClick={doExport}>
            Export my progress
          </button>
          <button type="button" className="secondary" onClick={() => fileInput.current?.click()}>
            Import a progress file
          </button>
          <input
            ref={fileInput}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(e) => void doImport(e.target.files?.[0])}
            aria-label="Choose a progress file"
          />
          <button type="button" className="secondary danger" onClick={clear}>
            Clear this browser
          </button>
        </div>
        <p className="small">
          Import on another computer (or at home) to carry on where you left off. Use "Clear this browser" on a shared computer once you've
          exported.
        </p>
        <p className="small">
          Teachers: <a href="#/teacher">see a class overview</a> from learners' exported files.
        </p>
        {fileMessage && (
          <p role="status" className={fileMessage.ok ? "ok-box" : "warn-box"}>
            {fileMessage.text}
          </p>
        )}
      </section>

      <section aria-labelledby="steps">
        <h3 id="steps">Steps</h3>
        {content.topics.map((topic) => (
          <article key={topic.id} className="topic-card" aria-labelledby={`progress-${topic.id}`}>
            <h4 id={`progress-${topic.id}`}>{topic.title}</h4>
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
                  const step = progress.steps[id];
                  return (
                    <tr key={id}>
                      <td>
                        <a href={`#/q/${id}`}>{content.questions[id].title}</a>
                      </td>
                      <td>
                        <StepStatus step={step} />
                      </td>
                      <td>{step?.attempts ?? 0}</td>
                      <td>{step ? when(step.lastAt) : "-"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </article>
        ))}
      </section>
    </div>
  );
}
