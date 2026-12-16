// Run all of a question's checks on some code, one after another.
import type { Question } from "../content/types";
import type { CheckOutcome } from "./checks";
import { marksFromChecks } from "./marks";
import { runOneCheck, type CheckEngine } from "./runCheck";
import type { CheckSummary } from "../progress/model";

export interface CheckRun {
  outcomes: CheckOutcome[];
  /** False if the learner pressed Stop before every check ran. */
  complete: boolean;
}

export async function checkQuestion(
  question: Question,
  code: string,
  engine: CheckEngine,
  timeoutMs: number,
  onOutcome?: (outcomesSoFar: CheckOutcome[]) => void,
): Promise<CheckRun> {
  const outcomes: CheckOutcome[] = [];
  const context = { files: question.files, starter: question.starter?.code };
  for (const item of question.tests) {
    let outcome: CheckOutcome | null;
    try {
      outcome = await runOneCheck(item, code, context, engine, timeoutMs);
    } catch (error) {
      outcome = { id: item.id, title: item.title, passed: false, message: `The checker hit a problem: ${String(error)}. Try again.`, details: [] };
    }
    if (outcome === null) return { outcomes, complete: false }; // stopped
    outcomes.push(outcome);
    onOutcome?.([...outcomes]);
  }
  return { outcomes, complete: true };
}

/** What gets saved in progress after a full check. */
export function summarise(question: Question, outcomes: CheckOutcome[]): CheckSummary {
  const marks = question.markScheme ? marksFromChecks(question.markScheme, outcomes) : null;
  return { earned: marks?.earned ?? 0, available: marks?.available ?? 0, passed: outcomes.filter((o) => o.passed).length, total: outcomes.length };
}
