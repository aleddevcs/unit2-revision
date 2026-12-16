// The content the site is built with (made by scripts/content.mjs from the files in /content).
import type { Check } from "../checker/checks";

export type Stage = "learn" | "guided" | "reorder" | "partial" | "independent" | "past-paper" | "exam";

export const STAGE_LABELS: Record<Stage, string> = {
  learn: "Learn",
  guided: "Guided",
  reorder: "Reorder",
  partial: "Partly written",
  independent: "On your own",
  "past-paper": "Past-paper question",
  exam: "Exam conditions",
};

export interface MarkPoint {
  text: string;
  marks: number;
  /** Ids of the tests that show this point is met. Empty: marked by the teacher or AI feedback. */
  tests: string[];
}

export interface Question {
  id: string;
  title: string;
  section: "A" | "B";
  /** code: write in the editor. reorder: put given lines in order (Parsons). */
  type: "code" | "reorder";
  skill: string;
  stage: Stage;
  marks: number;
  paper: string | null;
  promptHtml: string;
  /** The question as written (Markdown), for the AI-feedback prompt. */
  promptText: string;
  /** Reorder questions: the lines, shuffled. With indent "learner", indentation is removed and learners set it. */
  reorder: { pieces: string[]; indent: "learner" | "given" } | null;
  starter: { name: string; code: string } | null;
  /** Data files put in the program's folder before each run: name -> contents. */
  files: Record<string, string>;
  tests: Check[];
  markScheme: MarkPoint[] | null;
  /** Mistakes learners often make, from the mark scheme file, for the AI-feedback prompt. */
  commonErrors: string[];
  hintsHtml: string[];
  video: string | null;
  source: { text: string; url: string } | null;
  embargoed: boolean;
}

export interface Topic {
  id: string;
  title: string;
  section: "A" | "B";
  description: string;
  /** Question ids, in order. */
  steps: string[];
  /** The topic's learn page (content/learn/<id>.md), read before step 1. */
  learn: { html: string; video: string | null } | null;
}

export interface ExamPart {
  /** The question id. */
  question: string;
  /** The file name learners save their answer as and upload, e.g. q1.py. */
  file: string;
}

export interface Exam {
  id: string;
  title: string;
  section: "A" | "B";
  minutes: number;
  description: string;
  source: { text: string; url: string } | null;
  embargoed: boolean;
  /** Total of the parts' marks. */
  marks: number;
  parts: ExamPart[];
}

export interface ContentBundle {
  topics: Topic[];
  exams: Exam[];
  questions: Record<string, Question>;
  /** AI-feedback prompt templates from content/prompts/, by file name. "feedback" is the default. */
  prompts: Record<string, string>;
  /** True only on a local preview that includes embargoed questions. Never in a real build. */
  preview: boolean;
}

/** What scripts/content.mjs reads from disk, before it becomes a ContentBundle. Used by the build and tests only. */
export interface LoadedQuestion extends Omit<Question, "promptHtml" | "hintsHtml" | "promptText" | "reorder"> {
  prompt: string;
  reorder: { lines: string[]; distractors: string[]; indent: "learner" | "given" } | null;
  hints: string[];
  private: boolean;
  path: string;
  solutions?: {
    model: string | null;
    /** Other correct answers, in another style, that must also pass every test. */
    right?: { name: string; code: string }[];
    wrong: { name: string; code: string; shouldFail: string[] }[];
  };
}

export interface LoadedTopic extends Omit<Topic, "learn"> {
  learn: { text: string; video: string | null } | null;
  /** Where the topic comes on the home page (1 = first). Null: after the numbered ones, by title. */
  order: number | null;
  private: boolean;
  path: string;
}

export interface LoadedContent {
  questions: LoadedQuestion[];
  topics: LoadedTopic[];
  exams: (Exam & { private: boolean; path: string })[];
  prompts: Record<string, string>;
  /** Mistakes in the content files, in plain words, each starting with the file name. */
  errors: string[];
}
