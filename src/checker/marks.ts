// Turning check results into marks, using the paraphrased mark scheme.
// A marking point is awarded when every test linked to it passes. Points with no tests need a person (or AI feedback).
import type { MarkPoint } from "../content/types";
import type { CheckOutcome } from "./checks";

export type PointResult = "awarded" | "not-yet" | "not-checked";

export interface MarksSummary {
  earned: number;
  /** Marks the checks can award. */
  available: number;
  /** Marks that need a teacher or AI feedback. */
  notAuto: number;
  points: { point: MarkPoint; result: PointResult }[];
}

export function marksFromChecks(points: MarkPoint[], outcomes: CheckOutcome[]): MarksSummary {
  const passed = new Set(outcomes.filter((o) => o.passed).map((o) => o.id));
  const results = points.map((point) => ({
    point,
    result: (point.tests.length === 0 ? "not-checked" : point.tests.every((id) => passed.has(id)) ? "awarded" : "not-yet") as PointResult,
  }));
  const sum = (filter: (r: (typeof results)[number]) => boolean) => results.filter(filter).reduce((total, r) => total + r.point.marks, 0);
  return {
    earned: sum((r) => r.result === "awarded"),
    available: sum((r) => r.result !== "not-checked"),
    notAuto: sum((r) => r.result === "not-checked"),
    points: results,
  };
}
