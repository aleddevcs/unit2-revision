// The content the site is built with (made by scripts/content.mjs from the files in /content).
import type { Check } from "../checker/checks";
import type { Chart, FlowCase } from "../flowchart/chart";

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

/** One thing the site marks in a Section A answer: a choice, a gap or a table cell. */
export interface AnswerItem {
  id: string;
  /** Shown in the results, e.g. "Row 2, growth[i,2]" or "Gap 3". */
  title: string;
  /** Accepted answers. Several for "pick all that apply" (choice with multiple: true): all of them, and nothing else. */
  accept: string[];
  /** Compare as numbers, so 4.40 and 4.4 are the same. */
  numeric: boolean;
  /** Shown when it's wrong: a nudge, not the answer. */
  explain: string | null;
}

export interface ChoiceItem extends AnswerItem {
  ask: string;
  options: string[];
  multiple: boolean;
}

/** How a Section A question is answered. code and reorder questions don't have one. */
export type AnswerForm =
  /** Pick from options: one or more small questions. */
  | { kind: "choice"; items: ChoiceItem[] }
  /** Fill gaps in a block of text, written [[id]]. With choices, each gap is a drop-down of them. */
  | { kind: "gaps"; text: string; choices: string[] | null; items: AnswerItem[] }
  /** Fill blank cells in a table. A cell is either given text or { blank: id }. */
  | { kind: "grid"; columns: string[]; rows: (string | { blank: string })[][]; items: AnswerItem[] }
  /** Typed as text or into a table; checked by the learner against the mark scheme, and by AI feedback. */
  | { kind: "written"; format: "text" | "table"; columns: string[]; rows: number; items: [] }
  /** Build a flowchart (from a given start, if any); checked by running it on each case. One item per case. */
  | { kind: "flowchart"; given: Chart | null; cases: FlowCase[]; items: AnswerItem[] };

export type AnswerKind = AnswerForm["kind"];
export const ANSWER_KINDS: AnswerKind[] = ["choice", "gaps", "grid", "written", "flowchart"];

export interface Question {
  id: string;
  title: string;
  section: "A" | "B";
  /** code: write in the editor. reorder: put given lines in order (Parsons). The rest are Section A types (see answerForm). */
  type: "code" | "reorder" | AnswerKind;
  skill: string;
  stage: Stage;
  marks: number;
  paper: string | null;
  promptHtml: string;
  /** The question as written (Markdown), for the AI-feedback prompt. */
  promptText: string;
  /** Reorder questions: the lines, shuffled. With indent "learner", indentation is removed and learners set it. */
  reorder: { pieces: string[]; indent: "learner" | "given" } | null;
  /** Section A types: what the learner fills in, and the answers the site marks against. */
  answerForm: AnswerForm | null;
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
  /** Section B: the file name learners save their answer as and upload, e.g. q1.py. Section A: null (answered in the site). */
  file: string | null;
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
    /** Section A: answers in wrong-*.yaml and right-*.yaml (item id -> answer). The model is the answer key itself. */
    answers?: {
      right: { name: string; values: Record<string, string | string[]> }[];
      wrong: { name: string; values: Record<string, string | string[]>; shouldFail: string[] }[];
    };
    /** Flowchart questions: model.yaml must pass every case, right-*.yaml too; wrong-*.yaml must fail. */
    charts?: {
      model: Chart | null;
      right: { name: string; chart: Chart }[];
      wrong: { name: string; chart: Chart; shouldFail: string[] }[];
    };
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
