// The content pipeline: real content is valid and its tests are proven against model and wrong answers;
// embargoed questions and solutions never reach the site; mistakes are explained in plain words.
import { beforeAll, describe, expect, it } from "vitest";
import { buildBundle, leakFingerprints, loadContent } from "../../scripts/content.mjs";
import { keyValues, markAnswers } from "../checker/answers";
import { marksFromChecks } from "../checker/marks";
import type { Chart } from "../flowchart/chart";
import { runCheck, startPython } from "../test/pyodideNode";

const fixtures = "src/content/fixtures";

describe("the real content in /content", () => {
  const content = loadContent(".", { withSolutions: true });

  it("has no mistakes", () => {
    expect(content.errors).toEqual([]);
    expect(content.questions.length).toBeGreaterThan(0);
  });

  describe("every question's tests are proven before release", () => {
    beforeAll(startPython, 60_000);

    for (const question of content.questions.filter((q) => q.type === "code" || q.type === "reorder")) {
      const context = { files: question.files, starter: question.starter?.code };

      it(`${question.id}: the model answer passes every test`, async () => {
        for (const test of question.tests) {
          const outcome = await runCheck(question.solutions!.model!, test, context);
          const details = outcome.details.map((d) => `${d.label}:\n${d.text}`).join("\n");
          expect(outcome.passed, `${question.id}, test "${test.id}" failed on the model answer: ${outcome.message}\n${details}`).toBe(true);
        }
      });

      for (const right of question.solutions!.right ?? []) {
        it(`${question.id}: ${right.name} also passes every test`, async () => {
          for (const test of question.tests) {
            const outcome = await runCheck(right.code, test, context);
            const details = outcome.details.map((d) => `${d.label}:\n${d.text}`).join("\n");
            expect(outcome.passed, `${question.id}, test "${test.id}" failed on ${right.name}: ${outcome.message}\n${details}`).toBe(true);
          }
        });
      }

      for (const wrong of question.solutions!.wrong) {
        it(`${question.id}: ${wrong.name} is caught`, async () => {
          const failed: string[] = [];
          for (const test of question.tests) {
            if (!(await runCheck(wrong.code, test, context)).passed) failed.push(test.id);
          }
          expect(failed.length, `no test caught ${wrong.name}: the tests need to be stricter`).toBeGreaterThan(0);
          for (const id of wrong.shouldFail) {
            expect(failed, `${wrong.name} says it should fail "${id}", but that test passed`).toContain(id);
          }
        });
      }
    }
  });
});

describe("Section A answer keys are proven before release", () => {
  const content = loadContent(".", { withSolutions: true });
  for (const question of content.questions.filter((q) => q.answerForm?.kind === "flowchart")) {
    const form = question.answerForm!;
    const charts = question.solutions!.charts!;
    const marks = (chart: Chart) => marksFromChecks(question.markScheme!, markAnswers(form, {}, chart));

    it(`${question.id}: the model chart passes every case`, () => {
      const outcomes = markAnswers(form, {}, charts.model);
      expect(outcomes.filter((o) => !o.passed).map((o) => `${o.id}: ${o.message}`)).toEqual([]);
      expect(marks(charts.model!).earned).toBe(marks(charts.model!).available);
    });
    for (const right of charts.right) {
      it(`${question.id}: ${right.name} also passes`, () => {
        expect(markAnswers(form, {}, right.chart).filter((o) => !o.passed).map((o) => `${o.id}: ${o.message}`)).toEqual([]);
      });
    }
    for (const wrong of charts.wrong) {
      it(`${question.id}: ${wrong.name} is caught`, () => {
        const failed = markAnswers(form, {}, wrong.chart).filter((o) => !o.passed).map((o) => o.id);
        expect(failed.length, `nothing caught ${wrong.name}`).toBeGreaterThan(0);
        for (const id of wrong.shouldFail) expect(failed, `${wrong.name} says "${id}" should fail`).toContain(id);
        expect(marks(wrong.chart).earned, `${wrong.name} should lose at least one mark`).toBeLessThan(marks(wrong.chart).available);
      });
    }
    if (form.kind === "flowchart" && form.given) {
      it(`${question.id}: the chart learners start with doesn't already pass`, () => {
        expect(markAnswers(form, {}, form.given).some((o) => !o.passed)).toBe(true);
      });
    }
  }

  for (const question of content.questions.filter((q) => q.answerForm && q.answerForm.kind !== "written" && q.answerForm.kind !== "flowchart")) {
    const form = question.answerForm!;
    const answers = question.solutions!.answers!;

    it(`${question.id}: the answer key scores full marks`, () => {
      const outcomes = markAnswers(form, keyValues(form));
      expect(outcomes.filter((o) => !o.passed).map((o) => o.id)).toEqual([]);
      if (question.markScheme) expect(marksFromChecks(question.markScheme, outcomes).earned).toBe(marksFromChecks(question.markScheme, outcomes).available);
    });

    for (const right of answers.right) {
      it(`${question.id}: ${right.name} is also accepted`, () => {
        const failed = markAnswers(form, { ...keyValues(form), ...right.values }).filter((o) => !o.passed);
        expect(failed.map((o) => o.id), `${right.name} should be accepted`).toEqual([]);
      });
    }

    for (const wrong of answers.wrong) {
      it(`${question.id}: ${wrong.name} is caught`, () => {
        const failed = markAnswers(form, { ...keyValues(form), ...wrong.values })
          .filter((o) => !o.passed)
          .map((o) => o.id);
        expect(failed.length, `nothing caught ${wrong.name}`).toBeGreaterThan(0);
        for (const id of wrong.shouldFail) expect(failed, `${wrong.name} says "${id}" should be marked wrong`).toContain(id);
        if (question.markScheme) {
          const marks = marksFromChecks(question.markScheme, markAnswers(form, { ...keyValues(form), ...wrong.values }));
          expect(marks.earned, `${wrong.name} should lose at least one mark`).toBeLessThan(marks.available);
        }
      });
    }
  }
});

describe("what the site gets", () => {
  const content = loadContent(`${fixtures}/basic`, { withSolutions: true });

  it("reads public and private content", () => {
    expect(content.errors).toEqual([]);
    expect(content.questions.map((q) => q.id).sort()).toEqual(["hidden-exam-part", "hidden-mock-question", "visible-step"]);
  });

  it("leaves embargoed questions out, including from topic steps and exams", () => {
    const bundle = buildBundle(content);
    expect(Object.keys(bundle.questions)).toEqual(["visible-step"]);
    expect(bundle.exams).toEqual([]);
    expect(bundle.topics[0].steps).toEqual(["visible-step"]);
    expect(bundle.preview).toBe(false);
    expect(JSON.stringify(bundle)).not.toContain("octopus");
  });

  it("never includes model or wrong answers", () => {
    const text = JSON.stringify(buildBundle(content, { includeEmbargoed: true }));
    expect(text).not.toContain("zebra parade");
    expect(text).not.toContain("Goodbye");
    expect(text).not.toContain("solutions");
  });

  it("only shows embargoed questions in a local preview, and says so", () => {
    const bundle = buildBundle(content, { includeEmbargoed: true });
    expect(Object.keys(bundle.questions).sort()).toEqual(["hidden-exam-part", "hidden-mock-question", "visible-step"]);
    expect(bundle.exams).toMatchObject([{ id: "mock-2026", marks: 2, minutes: 4, parts: [{ question: "hidden-exam-part", file: "q1.py" }] }]);
    expect(bundle.preview).toBe(true);
  });

  it("turns Markdown into HTML and keeps the starter and tests", () => {
    const question = buildBundle(content).questions["visible-step"];
    expect(question.promptHtml).toContain("<strong>name</strong>");
    expect(question.hintsHtml[0]).toContain("<strong>print</strong>");
    expect(question.starter).toEqual({ name: "start.py", code: 'name = input("Name: ")\n' });
    expect(question.tests[0]).toMatchObject({ kind: "io", id: "says-hello", inputs: ["Sam"], expect: { mode: "contains", value: "Hello Sam" } });
  });

  it("adds each topic's learn page", () => {
    expect(buildBundle(content).topics[0].learn).toEqual({ html: "<p>A <strong>demo</strong> lesson.</p>\n", video: "https://example.org/demo-video" });
  });

  it("gives the leak check text from embargoed questions and solutions", () => {
    const fingerprints = leakFingerprints(content).map((f) => f.text);
    expect(fingerprints.some((f) => f.includes("purple octopus timetable"))).toBe(true);
    expect(fingerprints.some((f) => f.includes("zebra parade"))).toBe(true);
    expect(fingerprints.some((f) => f.includes("walrus mock exam"))).toBe(true);
    // The starter's own lines are public, so they aren't treated as leaks.
    expect(fingerprints.some((f) => f.startsWith("name input"))).toBe(false);
  });
});

describe("mistakes in content files", () => {
  const { errors } = loadContent(`${fixtures}/broken`, { withSolutions: true });
  const has = (text: string) => expect(errors.some((e) => e.includes(text)), `expected an error containing: ${text}\nGot:\n${errors.join("\n")}`).toBe(true);

  it("are explained in plain words, with the file name", () => {
    expect(errors.every((e) => e.startsWith("content/"))).toBe(true);
    has('the file name should match the id, so call it misnamed-question.md');
    has('stage must be one of: guided, reorder');
    has('"hint" isn\'t a setting we know');
    has("can't find the starter file starters/nowhere/missing.py");
    has('add "expected:"');
    has('two tests have the id "one"');
    has("type must be one of: io, file, message");
    has("give exactly one of contains, exact or regex");
    has('give the name of the function to call, like "function: get_quantity" (no brackets)');
    has('case 1: "retuns" isn\'t a setting we know');
    has('"names" isn\'t used by the validation-loop rule');
    has('"contains" isn\'t used by starter-intact tests');
    has("a starter-intact test needs the question to have a starter");
    has("need a source with the attribution text");
    has("the points add up to 1 marks, but the question is worth 2");
    has('the step "no-such-question" doesn\'t match any question id');
    has('no-such-topic.md: there\'s no topic with the id "no-such-topic"');
    has("add a model answer at solutions/<id>/model.py");
    has('broken-exam.yaml, part 1: "nowhere" doesn\'t match any question id');
    has('broken-exam.yaml, part 3: "fine-step" needs "stage: exam" to be in an exam');
    has("broken-exam.yaml, part 2: file should be the name learners save their answer as, ending .py");
    has("no-time.yaml: minutes must be a whole number");
    has("bad-grid.md, row 2: each row needs one cell per column (2)");
    expect(loadContent(".").questions.find((q) => q.id === "tr-array-fill")?.answerForm?.items[1].title).toBe("i = 0, group[i,1]");
    has("bad-grid.md: there are no blank cells to fill. Write a blank as ?answer");
    has('bad-choice.md, item 1: the answer "Green" isn\'t one of the options');
    has("bad-choice.md: a choice question is answered in the site, so it doesn't have tests");
    has("bad-choice.md: Section A questions need a mark scheme at mark-schemes/bad-choice.yaml");
    has("bad-choice.md: add at least one wrong answer at solutions/<id>/wrong-<what's wrong>.yaml");
  });
});
