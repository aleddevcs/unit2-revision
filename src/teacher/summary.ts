// The teacher page's sums: learners' exported progress files, combined and summed up by topic and exam.
// Plain functions (no browser or storage), so they're easy to test. Nothing here sends anything anywhere.
import type { Exam, Question, Topic } from "../content/types";
import { mergeProgress, type Progress } from "../progress/model";

export interface Learner {
  /** The cypher, or a stand-in made from the file name for files saved before the learner typed one. */
  key: string;
  cypher: string;
  progress: Progress;
  /** The newest export among this learner's files. */
  exportedAt: string;
  files: string[];
}

export interface FileProblem {
  file: string;
  message: string;
}

export type ReadFile = { file: string; ok: true; progress: Progress; exportedAt: string } | { file: string; ok: false; message: string };

/** Combine files: one learner per cypher (files from two computers are merged), keeping files without a cypher apart. */
export function combineFiles(files: ReadFile[], existing: Learner[] = []): { learners: Learner[]; problems: FileProblem[] } {
  const byKey = new Map(existing.map((l) => [l.key, l]));
  const problems: FileProblem[] = [];
  for (const file of files) {
    if (!file.ok) {
      problems.push({ file: file.file, message: file.message });
      continue;
    }
    const cypher = file.progress.cypher;
    const key = cypher || `no cypher (${file.file})`;
    const before = byKey.get(key);
    if (before?.files.includes(file.file) && before.exportedAt === file.exportedAt) continue; // the same file twice
    byKey.set(
      key,
      before
        ? {
            ...before,
            progress: mergeProgress(before.progress, file.progress),
            exportedAt: before.exportedAt > file.exportedAt ? before.exportedAt : file.exportedAt,
            files: before.files.includes(file.file) ? before.files : [...before.files, file.file],
          }
        : { key, cypher, progress: file.progress, exportedAt: file.exportedAt, files: [file.file] },
    );
  }
  return { learners: [...byKey.values()].sort((a, b) => a.key.localeCompare(b.key)), problems };
}

/** The latest time anything changed in the learner's progress. */
export function lastActivity(progress: Progress): string | null {
  const times = [
    progress.updatedAt,
    ...Object.values(progress.steps).map((s) => s.lastAt),
    ...Object.values(progress.exams ?? {}).map((e) => e.finishedAt ?? e.startedAt),
  ].filter((t): t is string => typeof t === "string");
  return times.length ? times.reduce((a, b) => (a > b ? a : b)) : null;
}

export interface TopicSummary {
  total: number;
  started: number;
  done: number;
  /** Best marks across the topic's steps that have been checked, and what those steps were out of. */
  earned: number;
  available: number;
}

export function topicSummary(topic: Topic, progress: Progress): TopicSummary {
  const summary: TopicSummary = { total: topic.steps.length, started: 0, done: 0, earned: 0, available: 0 };
  for (const id of topic.steps) {
    const step = progress.steps[id];
    if (!step) continue;
    summary.started++;
    if (step.status === "completed") summary.done++;
    if (step.available) {
      summary.earned += step.bestScore ?? 0;
      summary.available += step.available;
    }
  }
  return summary;
}

export interface ExamSummary {
  state: "not started" | "in progress" | "marked";
  /** Finished, marked attempts. */
  attempts: number;
  /** Best total: the site's best marking, plus (Section A) the learner's self-checked marks on written parts. */
  best: number | null;
  /** What the best is out of: the whole paper. */
  outOf: number;
  /** Section A: how much of `best` is self-checked. */
  selfChecked: number;
  lastAt: string | null;
}

export function examSummary(exam: Exam, progress: Progress, questions: Record<string, Question>): ExamSummary {
  const attempt = progress.exams?.[exam.id];
  const empty: ExamSummary = { state: "not started", attempts: 0, best: null, outOf: exam.marks, selfChecked: 0, lastAt: null };
  if (!attempt) return empty;
  const lastAt = attempt.finishedAt ?? attempt.startedAt;
  if (attempt.attempts === 0) return { ...empty, state: "in progress", lastAt };
  let selfChecked = 0;
  if (exam.section === "A") {
    for (const part of exam.parts) {
      if (questions[part.question]?.answerForm?.kind !== "written") continue;
      selfChecked += progress.steps[part.question]?.bestScore ?? 0;
    }
  }
  return {
    state: attempt.finishedAt ? "marked" : "in progress",
    attempts: attempt.attempts,
    best: (attempt.bestScore ?? 0) + selfChecked,
    outOf: exam.marks,
    selfChecked,
    lastAt,
  };
}

// ---- CSV ----

/** One CSV cell. Cells that a spreadsheet would treat as a formula get a leading ' so they stay text. */
export function csvCell(value: string | number | null): string {
  let text = value === null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

const day = (iso: string | null) => (iso ? iso.slice(0, 10) : "");

/** One row per learner: steps done per topic, then each exam's best mark and attempts. */
export function classCsv(learners: Learner[], topics: Topic[], exams: Exam[], questions: Record<string, Question>): string {
  const header = [
    "Cypher",
    "Last activity",
    "Exported",
    "Steps done",
    ...topics.flatMap((t) => [`${t.title}: steps done (of ${t.steps.length})`, `${t.title}: marks`]),
    ...exams.flatMap((e) => [`${e.title}: best (of ${e.marks})`, `${e.title}: attempts`]),
  ];
  const rows = learners.map((learner) => {
    const p = learner.progress;
    const done = Object.values(p.steps).filter((s) => s.status === "completed").length;
    return [
      learner.cypher || learner.key,
      day(lastActivity(p)),
      day(learner.exportedAt),
      done,
      ...topics.flatMap((t) => {
        const s = topicSummary(t, p);
        return [s.done, s.available ? `${s.earned}/${s.available}` : ""];
      }),
      ...exams.flatMap((e) => {
        const s = examSummary(e, p, questions);
        return [s.best ?? "", s.attempts];
      }),
    ];
  });
  return [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
