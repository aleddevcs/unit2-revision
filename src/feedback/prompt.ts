// Builds the AI-feedback prompt for a learner to copy into an AI tool of their choice.
// The site never sends anything to an AI service: learners copy the prompt themselves.
import type { CheckOutcome } from "../checker/checks";
import type { Question } from "../content/types";

export interface PromptInput {
  question: Pick<Question, "title" | "marks" | "promptText" | "markScheme" | "commonErrors">;
  answer: string;
  /** Results of the learner's latest check, if any. */
  outcomes: CheckOutcome[] | null;
}

function markSchemeText(question: PromptInput["question"]): string {
  if (!question.markScheme?.length) return `Mark out of ${question.marks} using your judgement of a typical AS mark scheme.`;
  return question.markScheme.map((p) => `- ${p.text} (${p.marks} mark${p.marks === 1 ? "" : "s"})`).join("\n");
}

function checksText(outcomes: CheckOutcome[] | null): string {
  if (!outcomes?.length) return "The student hasn't run the automatic checks.";
  return outcomes.map((o) => `- ${o.passed ? "Passed" : "Failed"}: ${o.title}${o.passed ? "" : `. ${o.message}`}`).join("\n");
}

/** Fill in {{placeholders}} in the template. Unknown placeholders are left as they are. */
export function buildPrompt(template: string, input: PromptInput): string {
  const values: Record<string, string> = {
    title: input.question.title,
    marks: String(input.question.marks),
    question: input.question.promptText.trim(),
    mark_scheme: markSchemeText(input.question),
    common_errors: input.question.commonErrors.length ? input.question.commonErrors.map((e) => `- ${e}`).join("\n") : "(none listed)",
    checks: checksText(input.outcomes),
    answer: input.answer.trimEnd() || "(The student hasn't written anything yet.)",
  };
  return template.replace(/\{\{\s*([a-z_]+)\s*\}\}/g, (whole, name: string) => values[name] ?? whole);
}
