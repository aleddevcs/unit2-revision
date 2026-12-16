// The content the site is built with (made by scripts/content.mjs from the files in /content).
import type { Check } from "../checker/checks";

export type Stage = "guided" | "reorder" | "partial" | "independent" | "past-paper" | "exam";

export const STAGE_LABELS: Record<Stage, string> = {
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
  type: "code";
  skill: string;
  stage: Stage;
  marks: number;
  paper: string | null;
  promptHtml: string;
  starter: { name: string; code: string } | null;
  /** Data files put in the program's folder before each run: name -> contents. */
  files: Record<string, string>;
  tests: Check[];
  markScheme: MarkPoint[] | null;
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
}

export interface ContentBundle {
  topics: Topic[];
  questions: Record<string, Question>;
  /** True only on a local preview that includes embargoed questions. Never in a real build. */
  preview: boolean;
}

/** What scripts/content.mjs reads from disk, before it becomes a ContentBundle. Used by the build and tests only. */
export interface LoadedQuestion extends Omit<Question, "promptHtml" | "hintsHtml"> {
  prompt: string;
  hints: string[];
  private: boolean;
  path: string;
  solutions?: {
    model: string | null;
    wrong: { name: string; code: string; shouldFail: string[] }[];
  };
}

export interface LoadedTopic extends Topic {
  private: boolean;
  path: string;
}

export interface LoadedContent {
  questions: LoadedQuestion[];
  topics: LoadedTopic[];
  /** Mistakes in the content files, in plain words, each starting with the file name. */
  errors: string[];
}
