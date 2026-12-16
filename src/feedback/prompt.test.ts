import { describe, expect, it } from "vitest";
import { buildBundle, loadContent } from "../../scripts/content.mjs";
import { emptyProgress, mergeProgress, readExport, makeExport, withFeedback } from "../progress/model";
import { buildPrompt } from "./prompt";

const content = loadContent(".", { withSolutions: true });
const bundle = buildBundle(content);

describe("the AI-feedback prompt", () => {
  const question = bundle.questions["cafe-order-quantity"];

  it("has the question, marking points, check results and the learner's code, and no placeholders left", () => {
    const prompt = buildPrompt(bundle.prompts.feedback, {
      question,
      answer: "def get_quantity():\n    return 5\n",
      outcomes: [
        { id: "a", title: "Accepts quantities from 1 to 20", passed: true, message: "Passed.", details: [] },
        { id: "b", title: "Rejects quantities below 1", passed: false, message: "It returned 0.", details: [] },
      ],
    });
    expect(prompt).toContain("Cafe orders: check the quantity (5 marks)");
    expect(prompt).toContain("only allows **1 to 20**");
    expect(prompt).toContain("- Shows a suitable message for each kind of mistake. (1 mark)");
    expect(prompt).toContain("- Failed: Rejects quantities below 1. It returned 0.");
    expect(prompt).toContain("    return 5");
    expect(prompt).not.toMatch(/\{\{/);
  });

  it("says when there are no checks or code yet", () => {
    const prompt = buildPrompt("{{checks}} / {{answer}} / {{common_errors}}", { question, answer: "", outcomes: null });
    expect(prompt).toBe("The student hasn't run the automatic checks. / (The student hasn't written anything yet.) / (none listed)");
  });

  it("is never given the learner's cypher", () => {
    expect(bundle.prompts.feedback).not.toMatch(/cypher/i);
  });
});

describe("prompt templates in content", () => {
  it("are checked for unknown placeholders", () => {
    const { errors } = loadContent("src/content/fixtures/broken", { withSolutions: true });
    expect(errors).toContain("content/prompts/feedback.md: this AI-feedback prompt template is missing.");
  });
});

describe("saved AI feedback", () => {
  const T1 = "2026-12-16T09:00:00.000Z";
  const T2 = "2026-12-16T10:00:00.000Z";

  it("survives export and import, and the newest wins when combining", async () => {
    const mine = withFeedback(emptyProgress(), "q1", "Older feedback", T1);
    const theirs = withFeedback(emptyProgress(), "q1", "Newer feedback", T2);
    expect(mergeProgress(mine, theirs).steps.q1).toMatchObject({ aiFeedback: "Newer feedback", aiFeedbackAt: T2 });
    const back = await readExport(JSON.stringify(await makeExport(theirs, T2)));
    expect(back.ok && back.progress.steps.q1.aiFeedback).toBe("Newer feedback");
  });
});
