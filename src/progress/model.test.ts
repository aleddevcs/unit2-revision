import { describe, expect, it } from "vitest";
import {
  canonicalJson,
  cypherProblem,
  emptyProgress,
  exportFileName,
  hasUnexportedWork,
  makeExport,
  mergeProgress,
  readExport,
  SCHEMA_VERSION,
  tidyCypher,
  withCheck,
  withCode,
  withCypher,
} from "./model";

const T1 = "2026-12-16T09:00:00.000Z";
const T2 = "2026-12-16T10:00:00.000Z";
const T3 = "2026-12-16T11:00:00.000Z";

describe("cypher", () => {
  it("is tidied, and names or symbols are refused", () => {
    expect(tidyCypher(" ab 12 ")).toBe("AB12");
    expect(cypherProblem("AB12")).toBeNull();
    expect(cypherProblem("")).toContain("Type your college cypher");
    expect(cypherProblem("A")).toContain("2 to 12 letters and numbers");
    expect(cypherProblem("JOHN.SMITH")).toContain("Not your name");
  });
});

describe("recording work", () => {
  it("saves code, counts checks, keeps the best score and marks completion", () => {
    let p = withCode(emptyProgress(), "q1", "print(1)", T1);
    expect(p.steps.q1).toMatchObject({ status: "started", attempts: 0, code: "print(1)", firstAt: T1 });
    p = withCheck(p, "q1", { earned: 3, available: 4, passed: 3, total: 5 }, "v2", T2);
    p = withCheck(p, "q1", { earned: 1, available: 4, passed: 2, total: 5 }, "v3", T3);
    expect(p.steps.q1).toMatchObject({ status: "started", attempts: 2, bestScore: 3, lastScore: 1, code: "v3", firstAt: T1, lastAt: T3 });
    p = withCheck(p, "q1", { earned: 4, available: 4, passed: 5, total: 5 }, "v4", T3);
    expect(p.steps.q1.status).toBe("completed");
  });

  it("doesn't change the progress it was given", () => {
    const before = emptyProgress();
    withCode(before, "q1", "x", T1);
    expect(before.steps).toEqual({});
  });

  it("knows when there's work that hasn't been exported", () => {
    const p = withCode(emptyProgress(), "q1", "x", T2);
    expect(hasUnexportedWork(emptyProgress())).toBe(false);
    expect(hasUnexportedWork(p)).toBe(true);
    expect(hasUnexportedWork({ ...p, lastExportAt: T3 })).toBe(false);
    expect(hasUnexportedWork({ ...p, lastExportAt: T1 })).toBe(true);
  });
});

describe("combining progress from two computers", () => {
  it("keeps the newest code, the best score, the most attempts and completion", () => {
    let college = withCheck(emptyProgress(), "q1", { earned: 4, available: 4, passed: 5, total: 5 }, "college code", T1);
    college = withCode(college, "q2", "only at college", T1);
    let home = withCheck(emptyProgress(), "q1", { earned: 2, available: 4, passed: 3, total: 5 }, "home code", T2);
    home = withCode(home, "q3", "only at home", T2);
    home = withCheck(home, "q1", { earned: 2, available: 4, passed: 3, total: 5 }, "home code", T3);
    const merged = mergeProgress(withCypher(college, "AB12", T1), home);
    expect(merged.cypher).toBe("AB12");
    expect(merged.steps.q1).toMatchObject({ code: "home code", bestScore: 4, attempts: 2, status: "completed", firstAt: T1, lastAt: T3 });
    expect(Object.keys(merged.steps).sort()).toEqual(["q1", "q2", "q3"]);
    expect(merged.updatedAt).toBe(T3);
  });
});

describe("progress files", () => {
  const progress = withCypher(withCheck(emptyProgress(), "cafe-stock-count", { earned: 2, available: 2, passed: 2, total: 2 }, 'print("hi")\n', T2), "AB12", T2);

  it("go there and back exactly", async () => {
    const file = await makeExport({ ...progress, lastExportAt: T1 }, T3);
    expect(file).toMatchObject({ app: "unit2-revision", schemaVersion: SCHEMA_VERSION, exportedAt: T3 });
    expect(file.checksum).toMatch(/^sha256:[0-9a-f]{64}$/);
    expect(file.progress).not.toHaveProperty("lastExportAt");
    const back = await readExport(JSON.stringify(file, null, 2));
    expect(back).toEqual({ ok: true, progress: { ...progress, lastExportAt: null }, exportedAt: T3 });
  });

  it("don't depend on key order", async () => {
    const file = await makeExport(progress, T3);
    const reordered = JSON.parse(JSON.stringify(file));
    reordered.progress = { steps: file.progress.steps, updatedAt: file.progress.updatedAt, cypher: file.progress.cypher };
    expect((await readExport(JSON.stringify(reordered))).ok).toBe(true);
    expect(canonicalJson({ b: 1, a: [2, { d: 3, c: 4 }] })).toBe('{"a":[2,{"c":4,"d":3}],"b":1}');
  });

  it("are refused if changed or damaged, with a reason in plain words", async () => {
    const file = await makeExport(progress, T3);
    const edited = JSON.parse(JSON.stringify(file));
    edited.progress.steps["cafe-stock-count"].bestScore = 99;
    expect(await readExport(JSON.stringify(edited))).toMatchObject({ ok: false, error: expect.stringContaining("changed or damaged") });
    expect(await readExport(JSON.stringify(file).slice(0, 50))).toMatchObject({ ok: false, error: expect.stringContaining("can't be read") });
    expect(await readExport('{"hello": 1}')).toMatchObject({ ok: false, error: expect.stringContaining("isn't a progress file from this site") });
    expect(await readExport(JSON.stringify({ ...file, schemaVersion: SCHEMA_VERSION + 1 }))).toMatchObject({
      ok: false,
      error: expect.stringContaining("newer version"),
    });
  });

  it("are named after the cypher and date", () => {
    expect(exportFileName("AB12", new Date(2026, 11, 16, 14, 30))).toBe("unit2-progress-AB12-2026-12-16.json");
  });
});
