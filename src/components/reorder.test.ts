import { describe, expect, it } from "vitest";
import { buildBundle, loadContent } from "../../scripts/content.mjs";
import { arrangementCode, arrangementFromCode, initialArrangement } from "./ReorderEditor";

describe("reorder steps", () => {
  const content = loadContent(".", { withSolutions: true });
  const loaded = content.questions.find((q) => q.id === "item-name-reorder")!;
  const sent = buildBundle(content).questions["item-name-reorder"];

  it("send the lines shuffled, without indentation, with the wrong lines mixed in", () => {
    const right = loaded.reorder!.lines.map((l) => l.trim());
    expect(sent.reorder!.pieces).not.toEqual(right);
    expect([...sent.reorder!.pieces].sort()).toEqual([...right, ...loaded.reorder!.distractors].sort());
    expect(sent.reorder!.pieces.every((p) => p === p.trimStart())).toBe(true);
    // The same shuffle every build, so saved work still lines up.
    expect(buildBundle(content).questions["item-name-reorder"].reorder).toEqual(sent.reorder);
  });

  it("use the lines in order as the model answer", () => {
    expect(loaded.solutions!.model).toBe(`${loaded.reorder!.lines.join("\n")}\n`);
  });

  it("turn an arrangement into code and back", () => {
    const pieces = ["return x", "def f(x):", "while True:"];
    const start = initialArrangement(pieces);
    expect(arrangementCode(start)).toBe("return x\ndef f(x):\nwhile True:\n");
    const code = "def f(x):\n    return x\n";
    const back = arrangementFromCode(pieces, code)!;
    expect(arrangementCode(back)).toBe(code);
    expect(back.unused.map((p) => p.text)).toEqual(["while True:"]);
    expect(arrangementFromCode(pieces, "print('changed question')\n")).toBeNull();
  });
});
