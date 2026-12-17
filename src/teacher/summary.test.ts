import { describe, expect, it } from "vitest";
import type { Exam, Question, Topic } from "../content/types";
import type { Progress, StepProgress } from "../progress/model";
import { classCsv, combineFiles, csvCell, examSummary, lastActivity, topicSummary, type ReadFile } from "./summary";

const step = (status: "started" | "completed", lastAt: string, score?: [number, number]): StepProgress => ({
  status,
  attempts: 1,
  firstAt: "2026-12-01T09:00:00.000Z",
  lastAt,
  ...(score ? { bestScore: score[0], available: score[1] } : {}),
});
const progress = (cypher: string, steps: Record<string, StepProgress>, extra: Partial<Progress> = {}): Progress => ({
  cypher,
  steps,
  updatedAt: null,
  lastExportAt: null,
  ...extra,
});
const file = (name: string, p: Progress, exportedAt = "2026-12-10T10:00:00.000Z"): ReadFile => ({ file: name, ok: true, progress: p, exportedAt });

const topic: Topic = { id: "validation", title: "Validation", section: "B", description: "", steps: ["v1", "v2", "v3"], learn: null };
const examA: Exam = {
  id: "2024-section-a",
  title: "Summer 2024 Section A",
  section: "A",
  minutes: 60,
  description: "",
  source: null,
  embargoed: false,
  marks: 20,
  parts: [
    { question: "erd", file: null },
    { question: "trace", file: null },
  ],
};
const questions = {
  erd: { answerForm: { kind: "written" } },
  trace: { answerForm: { kind: "grid" } },
} as unknown as Record<string, Question>;

describe("the teacher page's sums", () => {
  it("merges two files from the same learner, and keeps other learners apart", () => {
    const { learners, problems } = combineFiles([
      file("AB12-school.json", progress("AB12", { v1: step("completed", "2026-12-02T10:00:00.000Z") }), "2026-12-02T11:00:00.000Z"),
      file("AB12-home.json", progress("AB12", { v2: step("started", "2026-12-05T10:00:00.000Z") }), "2026-12-05T11:00:00.000Z"),
      file("CD34.json", progress("CD34", {})),
      { file: "broken.json", ok: false, message: "This progress file is damaged." },
    ]);
    expect(learners.map((l) => l.key)).toEqual(["AB12", "CD34"]);
    expect(Object.keys(learners[0].progress.steps).sort()).toEqual(["v1", "v2"]);
    expect(learners[0].exportedAt).toBe("2026-12-05T11:00:00.000Z");
    expect(learners[0].files).toEqual(["AB12-school.json", "AB12-home.json"]);
    expect(problems).toEqual([{ file: "broken.json", message: "This progress file is damaged." }]);
  });

  it("keeps files without a cypher apart, by file name", () => {
    const { learners } = combineFiles([file("a.json", progress("", {})), file("b.json", progress("", {}))]);
    expect(learners.map((l) => l.key)).toEqual(["no cypher (a.json)", "no cypher (b.json)"]);
  });

  it("adds files to the learners already loaded", () => {
    const first = combineFiles([file("AB12.json", progress("AB12", {}))]).learners;
    const { learners } = combineFiles([file("EF56.json", progress("EF56", {}))], first);
    expect(learners.map((l) => l.key)).toEqual(["AB12", "EF56"]);
  });

  it("finds the last time anything changed", () => {
    const p = progress("AB12", { v1: step("started", "2026-12-03T10:00:00.000Z") }, {
      updatedAt: "2026-12-01T10:00:00.000Z",
      exams: { x: { startedAt: "2026-12-04T10:00:00.000Z", answers: {}, attempts: 0 } },
    });
    expect(lastActivity(p)).toBe("2026-12-04T10:00:00.000Z");
    expect(lastActivity(progress("AB12", {}))).toBeNull();
  });

  it("sums up a topic", () => {
    const p = progress("AB12", { v1: step("completed", "2026-12-03T10:00:00.000Z", [4, 4]), v2: step("started", "2026-12-03T10:00:00.000Z", [1, 3]) });
    expect(topicSummary(topic, p)).toEqual({ total: 3, started: 2, done: 1, earned: 5, available: 7 });
  });

  it("adds self-checked written marks to a Section A exam's best", () => {
    const p = progress("AB12", { erd: step("started", "2026-12-03T10:00:00.000Z", [3, 5]) }, {
      exams: { "2024-section-a": { startedAt: "2026-12-03T09:00:00.000Z", finishedAt: "2026-12-03T10:00:00.000Z", answers: {}, attempts: 2, bestScore: 6, earned: 6, available: 15 } },
    });
    expect(examSummary(examA, p, questions)).toEqual({ state: "marked", attempts: 2, best: 9, outOf: 20, selfChecked: 3, lastAt: "2026-12-03T10:00:00.000Z" });
    expect(examSummary(examA, progress("AB12", {}), questions).state).toBe("not started");
  });

  it("writes CSV that spreadsheets read safely", () => {
    expect(csvCell('Say "hi", then')).toBe('"Say ""hi"", then"');
    expect(csvCell("=SUM(A1)")).toBe("'=SUM(A1)");
    expect(csvCell(null)).toBe("");
    const { learners } = combineFiles([file("AB12.json", progress("AB12", { v1: step("completed", "2026-12-03T10:00:00.000Z", [4, 4]) }))]);
    const lines = classCsv(learners, [topic], [examA], questions).trim().split("\r\n");
    expect(lines[0]).toBe("Cypher,Last activity,Exported,Steps done,Validation: steps done (of 3),Validation: marks,Summer 2024 Section A: best (of 20),Summer 2024 Section A: attempts");
    expect(lines[1]).toBe("AB12,2026-12-03,2026-12-10,1,1,4/4,,0");
  });
});
