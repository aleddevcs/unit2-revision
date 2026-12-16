// "static" checks: the shape of the code (with open, validation loops, constructs used, comments), found
// without running it. harness.py reports the facts; this file turns a rule and the facts into feedback.
import type { CodeFacts, ScopeFacts } from "../runner/facts";
import type { CheckOutcome, StaticCheck, StaticRule } from "./checks";

type Verdict = { passed: true } | { passed: false; message: string };

const ok: Verdict = { passed: true };
const fail = (message: string): Verdict => ({ passed: false, message });

/** How to write a construct or call in a sentence: "a for loop", "elif", "strip()". */
export function describeName(name: string): string {
  const constructs: Record<string, string> = {
    for: "a for loop",
    while: "a while loop",
    if: "an if statement",
    elif: "elif",
    else: "else",
    def: "a function (def)",
    return: "return",
    try: "try/except",
    with: "with",
    break: "break",
    continue: "continue",
    class: "a class",
    global: "global",
    import: "import",
    lambda: "lambda",
  };
  return constructs[name] ?? `${name}()`;
}

function list(names: string[]): string {
  const parts = names.map(describeName);
  return parts.length <= 1 ? parts.join("") : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

function scopeLabel(scope: string | undefined): string {
  return scope ? `${scope}()` : "your program";
}

const VALIDATION_SHAPE = "valid = False, then while valid == False:, then an if/elif chain that sets valid = True when the value is right";

function judgeScope(rule: StaticRule, facts: ScopeFacts, where: string): Verdict {
  switch (rule.type) {
    case "with-open": {
      if (facts.opens === 0) return fail(`${where} doesn't open a file. It should use with open(...).`);
      if (facts.opensOutsideWith.length) {
        const lines = facts.opensOutsideWith.join(", ");
        return fail(
          `Line ${lines} opens a file without with. Write with open(...) as file: so the file is closed for you, even if something goes wrong.`,
        );
      }
      return ok;
    }
    case "validation-loop": {
      const loops = facts.loops;
      const good = rule.ifElif ? loops.flagIfElif : loops.flag;
      if (good >= rule.count) return ok;
      const want = rule.count === 1 ? "a validation loop" : `${rule.count} validation loops (one per value)`;
      if (loops.flagNeverTrue) return fail(`${where} has a loop that never sets the flag to True, so it never ends. Expected ${want}: ${VALIDATION_SHAPE}.`);
      if (loops.flagNotStarted) return fail(`${where} has a loop that checks a flag, but doesn't set it to False first. Expected ${want}: ${VALIDATION_SHAPE}.`);
      if (rule.ifElif && loops.flag > loops.flagIfElif) {
        return fail(`${where} has a validation loop, but without an if/elif chain inside. Check each rule in turn with if and elif, and set valid = True in the final else.`);
      }
      if (loops.whileTrue) {
        return fail(`${where} uses while True with break. That works, but in this course (and in the mark schemes) validation is written as ${VALIDATION_SHAPE}.`);
      }
      const found = loops.flag ? ` Found ${loops.flag}.` : "";
      return fail(`Expected ${want} in ${where}: ${VALIDATION_SHAPE}.${found}`);
    }
    case "uses": {
      const used = new Set([...facts.constructs, ...facts.calls]);
      const missing = rule.names.filter((name) => !used.has(name));
      return missing.length ? fail(`${where} should use ${list(missing)}.`) : ok;
    }
    case "avoids": {
      const used = new Set([...facts.constructs, ...facts.calls]);
      const found = rule.names.filter((name) => used.has(name));
      return found.length ? fail(`${where} uses ${list(found)}, but this task asks you not to.`) : ok;
    }
    default:
      return ok;
  }
}

export function judgeStatic(rule: StaticRule, facts: CodeFacts): Verdict {
  if (facts.internalError) return fail(`The checker couldn't read your code (${facts.internalError}).`);
  if (facts.syntaxError) {
    return fail(`Python can't read your code: line ${facts.syntaxError.line} has a mistake (${facts.syntaxError.message}). Fix that first, then check again.`);
  }
  const functions = facts.functions ?? [];
  if (rule.type === "defines") {
    const missing = rule.names.filter((name) => !functions.includes(name));
    return missing.length
      ? fail(`Your program should define ${missing.map((n) => `${n}()`).join(" and ")}. Check the spelling: Python treats capitals as different letters.`)
      : ok;
  }
  if (rule.type === "comments") {
    const comments = facts.comments ?? { total: 0, new: 0, uncommentedFunctions: [] };
    const count = rule.newOnly ? comments.new : comments.total;
    if (count < rule.min) {
      const which = rule.newOnly ? " of your own (the starter's don't count)" : "";
      return fail(`Your program has ${count} comment${count === 1 ? "" : "s"}${which}. Add at least ${rule.min}, saying what each part does.`);
    }
    if (rule.everyFunction && comments.uncommentedFunctions.length) {
      return fail(`Add a comment to ${comments.uncommentedFunctions.map((n) => `${n}()`).join(", ")} saying what it does (just above the def, or inside it).`);
    }
    return ok;
  }
  const scopeName = rule.in ?? "";
  const scope = facts.scopes?.[scopeName];
  if (!scope) {
    return fail(`There's no function called ${scopeName}(). Check the spelling, and that it starts with def.`);
  }
  return judgeScope(rule, scope, scopeLabel(rule.in));
}

export function evaluateStatic(check: StaticCheck, facts: CodeFacts): CheckOutcome {
  const verdict = judgeStatic(check.rule, facts);
  const base = { id: check.id, title: check.title, hint: check.hint, details: [] };
  return verdict.passed
    ? { ...base, passed: true, message: "Passed." }
    : { ...base, passed: false, message: `${verdict.message} ${check.expectText}`.trim() };
}
