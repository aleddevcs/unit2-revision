// A learner's progress, and the export file format. Plain functions only (no storage), so they're easy to test.
//
// Privacy: the only identity is a college cypher or initials the learner types. Never a name.

export const SCHEMA_VERSION = 1;
export const APP_ID = "unit2-revision";

export type StepStatus = "started" | "completed";

export interface StepProgress {
  /** started: code changed or checked; completed: every check passed. */
  status: StepStatus;
  /** The learner's latest code for this step (autosaved). */
  code?: string;
  /** How many times they pressed Check. */
  attempts: number;
  /** Best marks from the checks, out of `available`. */
  bestScore?: number;
  available?: number;
  /** Results of the latest check. */
  lastScore?: number;
  lastPassed?: number;
  lastTotal?: number;
  firstAt: string;
  lastAt: string;
  /** Feedback the learner pasted back from an AI tool, and when. */
  aiFeedback?: string;
  aiFeedbackAt?: string;
}

/** One exam paper: the latest attempt, and the best score so far. */
export interface ExamProgress {
  /** When the latest attempt started (the timer runs from here). */
  startedAt: string;
  /** The answers uploaded in the latest attempt: question id -> code. */
  answers: Record<string, string>;
  /** Set when the latest attempt was marked. */
  finishedAt?: string;
  earned?: number;
  available?: number;
  bestScore?: number;
  /** Attempts that were finished and marked. */
  attempts: number;
}

export interface Progress {
  /** College cypher or initials, upper case. Empty until the learner types one. */
  cypher: string;
  steps: Record<string, StepProgress>;
  /** Exam papers, by exam id. Missing in files exported before exams existed. */
  exams?: Record<string, ExamProgress>;
  /** Last change to anything above. */
  updatedAt: string | null;
  /** When this browser last exported (not part of the exported progress). */
  lastExportAt: string | null;
}

export interface CheckSummary {
  earned: number;
  available: number;
  passed: number;
  total: number;
}

export function emptyProgress(): Progress {
  return { cypher: "", steps: {}, updatedAt: null, lastExportAt: null };
}

// ---- Cypher ----

export const CYPHER_PATTERN = /^[A-Z0-9]{2,12}$/;

/** Tidy what the learner typed: no spaces, upper case. */
export function tidyCypher(text: string): string {
  return text.replace(/\s+/g, "").toUpperCase();
}

/** A plain-words problem with a cypher, or null if it's fine. */
export function cypherProblem(cypher: string): string | null {
  if (cypher === "") return "Type your college cypher or your initials.";
  if (!CYPHER_PATTERN.test(cypher)) return "Use 2 to 12 letters and numbers only, like your college cypher or initials. Not your name.";
  return null;
}

// ---- Changes ----

function touch(progress: Progress, id: string, now: string): StepProgress {
  const step = progress.steps[id] ?? { status: "started", attempts: 0, firstAt: now, lastAt: now };
  step.lastAt = now;
  progress.steps[id] = step;
  progress.updatedAt = now;
  return step;
}

/** The learner's code changed. Returns a new Progress. */
export function withCode(progress: Progress, id: string, code: string, now = new Date().toISOString()): Progress {
  const next = structuredClone(progress);
  touch(next, id, now).code = code;
  return next;
}

/** The learner pressed Check. Returns a new Progress. */
export function withCheck(progress: Progress, id: string, result: CheckSummary, code: string, now = new Date().toISOString()): Progress {
  const next = structuredClone(progress);
  const step = touch(next, id, now);
  step.code = code;
  step.attempts += 1;
  step.lastScore = result.earned;
  step.lastPassed = result.passed;
  step.lastTotal = result.total;
  step.available = result.available;
  step.bestScore = Math.max(step.bestScore ?? 0, result.earned);
  if (result.total > 0 && result.passed === result.total) step.status = "completed";
  return next;
}

/** The learner saved AI feedback. Returns a new Progress. */
export function withFeedback(progress: Progress, id: string, text: string, now = new Date().toISOString()): Progress {
  const next = structuredClone(progress);
  const step = touch(next, id, now);
  step.aiFeedback = text.slice(0, MAX_FEEDBACK_CHARS);
  step.aiFeedbackAt = now;
  return next;
}

/** The learner started (or restarted) an exam: the timer starts and earlier uploads are cleared. */
export function withExamStart(progress: Progress, examId: string, now = new Date().toISOString()): Progress {
  const next = structuredClone(progress);
  const before = next.exams?.[examId];
  next.exams = { ...next.exams, [examId]: { startedAt: now, answers: {}, attempts: before?.attempts ?? 0, bestScore: before?.bestScore } };
  if (next.exams[examId].bestScore === undefined) delete next.exams[examId].bestScore;
  next.updatedAt = now;
  return next;
}

/** The learner uploaded an answer for one part of an exam. */
export function withExamAnswer(progress: Progress, examId: string, questionId: string, code: string, now = new Date().toISOString()): Progress {
  const next = structuredClone(progress);
  const exam = next.exams?.[examId];
  if (!exam || exam.finishedAt) return progress;
  exam.answers[questionId] = code.slice(0, MAX_CODE_CHARS);
  next.updatedAt = now;
  return next;
}

/** An exam was marked: record the total, and each part's result as a step. */
export function withExamFinish(
  progress: Progress,
  examId: string,
  parts: { questionId: string; result: CheckSummary }[],
  now = new Date().toISOString(),
): Progress {
  let next = structuredClone(progress);
  const exam = next.exams?.[examId];
  if (!exam) return progress;
  for (const part of parts) next = withCheck(next, part.questionId, part.result, exam.answers[part.questionId] ?? "", now);
  const finished = next.exams![examId];
  finished.finishedAt = now;
  finished.earned = parts.reduce((sum, p) => sum + p.result.earned, 0);
  finished.available = parts.reduce((sum, p) => sum + p.result.available, 0);
  finished.bestScore = Math.max(finished.bestScore ?? 0, finished.earned);
  finished.attempts += 1;
  next.updatedAt = now;
  return next;
}

export function withCypher(progress: Progress, cypher: string, now = new Date().toISOString()): Progress {
  return { ...progress, cypher, updatedAt: now };
}

/** There's work this browser hasn't exported yet. */
export function hasUnexportedWork(progress: Progress): boolean {
  if (!progress.updatedAt || (Object.keys(progress.steps).length === 0 && Object.keys(progress.exams ?? {}).length === 0)) return false;
  return !progress.lastExportAt || progress.updatedAt > progress.lastExportAt;
}

/**
 * Combine progress from another device with this one, step by step: keep the most recent code, the best score,
 * the most attempts, and "completed" if either has it.
 */
export function mergeProgress(mine: Progress, theirs: Progress): Progress {
  const steps: Record<string, StepProgress> = structuredClone(mine.steps);
  for (const [id, other] of Object.entries(theirs.steps)) {
    const here = steps[id];
    if (!here) {
      steps[id] = structuredClone(other);
      continue;
    }
    const newer = other.lastAt > here.lastAt ? other : here;
    const feedback = [here, other].filter((s) => s.aiFeedbackAt).sort((a, b) => (a.aiFeedbackAt! < b.aiFeedbackAt! ? 1 : -1))[0];
    steps[id] = {
      ...structuredClone(newer),
      status: here.status === "completed" || other.status === "completed" ? "completed" : "started",
      attempts: Math.max(here.attempts, other.attempts),
      bestScore: Math.max(here.bestScore ?? 0, other.bestScore ?? 0),
      available: newer.available ?? here.available ?? other.available,
      firstAt: here.firstAt < other.firstAt ? here.firstAt : other.firstAt,
      lastAt: newer.lastAt,
      aiFeedback: feedback?.aiFeedback,
      aiFeedbackAt: feedback?.aiFeedbackAt,
    };
    if (!feedback) {
      delete steps[id].aiFeedback;
      delete steps[id].aiFeedbackAt;
    }
  }
  const exams: Record<string, ExamProgress> = structuredClone(mine.exams ?? {});
  for (const [id, other] of Object.entries(theirs.exams ?? {})) {
    const here = exams[id];
    if (!here) {
      exams[id] = structuredClone(other);
      continue;
    }
    const best = Math.max(here.bestScore ?? -1, other.bestScore ?? -1);
    exams[id] = {
      ...structuredClone(other.startedAt > here.startedAt ? other : here),
      attempts: Math.max(here.attempts, other.attempts),
    };
    if (best >= 0) exams[id].bestScore = best;
  }
  const updated = [mine.updatedAt, theirs.updatedAt].filter((t): t is string => !!t).sort().pop() ?? null;
  const merged: Progress = { cypher: mine.cypher || theirs.cypher, steps, updatedAt: updated, lastExportAt: mine.lastExportAt };
  if (Object.keys(exams).length > 0) merged.exams = exams;
  return merged;
}

// ---- Export file ----

export interface ExportFile {
  app: typeof APP_ID;
  schemaVersion: number;
  exportedAt: string;
  /** "sha256:" + hex, over everything else in the file. Spots accidental damage, not tampering. */
  checksum: string;
  progress: Omit<Progress, "lastExportAt">;
}

/** JSON with keys in a fixed order, so the checksum doesn't depend on how the file was written. */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(",")}}`;
}

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function checksumInput(file: Omit<ExportFile, "checksum">): string {
  return canonicalJson({ app: file.app, schemaVersion: file.schemaVersion, exportedAt: file.exportedAt, progress: file.progress });
}

export async function makeExport(progress: Progress, now = new Date().toISOString()): Promise<ExportFile> {
  const { lastExportAt: _ignored, ...rest } = progress;
  const body = { app: APP_ID, schemaVersion: SCHEMA_VERSION, exportedAt: now, progress: rest } as const;
  return { ...body, checksum: `sha256:${await sha256(checksumInput(body))}` };
}

/** e.g. unit2-progress-AB1234-2026-12-16.json */
export function exportFileName(cypher: string, now = new Date()): string {
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return `unit2-progress-${cypher || "NO-CYPHER"}-${date}.json`;
}

export type ImportResult = { ok: true; progress: Progress; exportedAt: string } | { ok: false; error: string };

const MAX_CODE_CHARS = 200_000;
const MAX_FEEDBACK_CHARS = 20_000;
const ISO_TIME = /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/;

function readStep(id: string, raw: unknown): StepProgress | string {
  const where = `the step "${id}"`;
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return `${where} isn't in the right format.`;
  const s = raw as Record<string, unknown>;
  if (s.status !== "started" && s.status !== "completed") return `${where} has an unknown status.`;
  if (!Number.isInteger(s.attempts) || (s.attempts as number) < 0) return `${where} has a wrong number of attempts.`;
  if (typeof s.firstAt !== "string" || !ISO_TIME.test(s.firstAt) || typeof s.lastAt !== "string" || !ISO_TIME.test(s.lastAt)) {
    return `${where} has a wrong date.`;
  }
  if (s.code !== undefined && (typeof s.code !== "string" || s.code.length > MAX_CODE_CHARS)) return `${where} has code that's too long or not text.`;
  const step: StepProgress = { status: s.status, attempts: s.attempts as number, firstAt: s.firstAt, lastAt: s.lastAt };
  if (typeof s.code === "string") step.code = s.code;
  if (s.aiFeedback !== undefined) {
    if (typeof s.aiFeedback !== "string" || s.aiFeedback.length > MAX_FEEDBACK_CHARS) return `${where} has AI feedback that's too long or not text.`;
    if (typeof s.aiFeedbackAt !== "string" || !ISO_TIME.test(s.aiFeedbackAt)) return `${where} has a wrong date for its AI feedback.`;
    step.aiFeedback = s.aiFeedback;
    step.aiFeedbackAt = s.aiFeedbackAt;
  }
  for (const key of ["bestScore", "available", "lastScore", "lastPassed", "lastTotal"] as const) {
    if (s[key] === undefined) continue;
    if (!Number.isInteger(s[key]) || (s[key] as number) < 0) return `${where} has a wrong ${key}.`;
    step[key] = s[key] as number;
  }
  return step;
}

function readExam(id: string, raw: unknown): ExamProgress | string {
  const where = `the exam "${id}"`;
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return `${where} isn't in the right format.`;
  const e = raw as Record<string, unknown>;
  if (typeof e.startedAt !== "string" || !ISO_TIME.test(e.startedAt)) return `${where} has a wrong start time.`;
  if (e.finishedAt !== undefined && (typeof e.finishedAt !== "string" || !ISO_TIME.test(e.finishedAt))) return `${where} has a wrong finish time.`;
  if (!Number.isInteger(e.attempts) || (e.attempts as number) < 0) return `${where} has a wrong number of attempts.`;
  if (e.answers === null || typeof e.answers !== "object" || Array.isArray(e.answers)) return `${where} has its answers missing.`;
  const answers: Record<string, string> = {};
  for (const [question, code] of Object.entries(e.answers as Record<string, unknown>)) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(question) || typeof code !== "string" || code.length > MAX_CODE_CHARS) return `${where} has a damaged answer.`;
    answers[question] = code;
  }
  const exam: ExamProgress = { startedAt: e.startedAt, answers, attempts: e.attempts as number };
  if (typeof e.finishedAt === "string") exam.finishedAt = e.finishedAt;
  for (const key of ["earned", "available", "bestScore"] as const) {
    if (e[key] === undefined) continue;
    if (!Number.isInteger(e[key]) || (e[key] as number) < 0) return `${where} has a wrong ${key}.`;
    exam[key] = e[key] as number;
  }
  return exam;
}

/** Read an exported file. Errors are in plain words for learners. */
export async function readExport(text: string): Promise<ImportResult> {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: "This isn't a progress file: it can't be read. Choose the .json file you exported from this site." };
  }
  if (data === null || typeof data !== "object" || (data as { app?: unknown }).app !== APP_ID) {
    return { ok: false, error: "This isn't a progress file from this site. Choose the .json file you exported from Unit 2 Revision." };
  }
  const file = data as Partial<ExportFile> & Record<string, unknown>;
  if (typeof file.schemaVersion !== "number" || !Number.isInteger(file.schemaVersion)) {
    return { ok: false, error: "This progress file is damaged: it has no version number." };
  }
  if (file.schemaVersion > SCHEMA_VERSION) {
    return { ok: false, error: "This progress file was made by a newer version of the site. Reload the page (Ctrl+F5) and try again." };
  }
  if (typeof file.exportedAt !== "string" || typeof file.checksum !== "string" || file.progress === null || typeof file.progress !== "object") {
    return { ok: false, error: "This progress file is damaged: parts of it are missing." };
  }
  const expected = `sha256:${await sha256(checksumInput(file as ExportFile))}`;
  if (file.checksum !== expected) {
    return {
      ok: false,
      error: "This progress file has been changed or damaged since it was exported, so it can't be loaded. Try an earlier export, or ask your teacher.",
    };
  }
  const raw = file.progress as unknown as Record<string, unknown>;
  const cypher = typeof raw.cypher === "string" ? raw.cypher : "";
  if (cypher !== "" && !CYPHER_PATTERN.test(cypher)) return { ok: false, error: "This progress file is damaged: the cypher isn't valid." };
  if (raw.steps === null || typeof raw.steps !== "object" || Array.isArray(raw.steps)) {
    return { ok: false, error: "This progress file is damaged: the steps are missing." };
  }
  const steps: Record<string, StepProgress> = {};
  for (const [id, value] of Object.entries(raw.steps as Record<string, unknown>)) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) return { ok: false, error: `This progress file is damaged: "${id}" isn't a step id.` };
    const step = readStep(id, value);
    if (typeof step === "string") return { ok: false, error: `This progress file is damaged: ${step}` };
    steps[id] = step;
  }
  const updatedAt = typeof raw.updatedAt === "string" && ISO_TIME.test(raw.updatedAt) ? raw.updatedAt : null;
  const progress: Progress = { cypher, steps, updatedAt, lastExportAt: null };
  if (raw.exams !== undefined) {
    if (raw.exams === null || typeof raw.exams !== "object" || Array.isArray(raw.exams)) {
      return { ok: false, error: "This progress file is damaged: the exams aren't in the right format." };
    }
    progress.exams = {};
    for (const [id, value] of Object.entries(raw.exams as Record<string, unknown>)) {
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) return { ok: false, error: `This progress file is damaged: "${id}" isn't an exam id.` };
      const exam = readExam(id, value);
      if (typeof exam === "string") return { ok: false, error: `This progress file is damaged: ${exam}` };
      progress.exams[id] = exam;
    }
  }
  return { ok: true, progress, exportedAt: file.exportedAt };
}
