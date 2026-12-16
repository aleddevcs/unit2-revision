// Reads the questions and topics in content/ (and content-private/, which is gitignored and holds embargoed work).
// Used by the site build (vite.config.ts), the leak check (check-dist.mjs) and the tests.
//
// - loadContent() reads and checks everything. Mistakes come back as plain-English errors with the file name.
// - buildBundle() makes what the site gets: embargoed questions removed, model/wrong solutions never included.
// - leakFingerprints() lists distinctive text from embargoed questions and from solutions, so check-dist can
//   fail the build if any of it reaches dist/.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, extname, join, relative, resolve } from "node:path";
import { marked } from "marked";
import { parse as parseYaml } from "yaml";

export const STAGES = ["guided", "reorder", "partial", "independent", "past-paper", "exam"];
export const QUESTION_TYPES = ["code"];
export const TEST_TYPES = ["io", "file", "message"];
export const SECTIONS = ["A", "B"];
const NORMALISE = { trim: "trim", "collapse-spaces": "collapseSpaces", "ignore-case": "ignoreCase" };
const QUESTION_KEYS = [
  "id", "title", "section", "type", "skill", "stage", "marks", "paper", "starter", "files",
  "tests", "hints", "video", "source", "embargoed",
];
const TEST_KEYS = [
  "id", "type", "title", "inputs", "steps", "file", "box", "contains", "exact", "regex",
  "normalise", "expected", "hint",
];
const TOPIC_KEYS = ["id", "title", "section", "description", "steps"];
const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** The content folders, public first. content-private/ only exists on the teacher's PC. */
export function contentDirs(root = process.cwd()) {
  const dirs = [{ dir: resolve(root, "content"), private: false }];
  const privateDir = resolve(root, "content-private");
  if (existsSync(privateDir)) dirs.push({ dir: privateDir, private: true });
  return dirs.filter((d) => existsSync(d.dir));
}

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function readText(path) {
  return readFileSync(path, "utf8").replace(/^﻿/, "").replace(/\r\n?/g, "\n");
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function asString(value) {
  return typeof value === "number" || typeof value === "boolean" ? String(value) : value;
}

/**
 * @param {string} [root] the repository folder
 * @param {{ withSolutions?: boolean }} [options] withSolutions: also read content/solutions/ (tests only, never the site)
 */
export function loadContent(root = process.cwd(), { withSolutions = false } = {}) {
  const errors = [];
  const questions = [];
  const topics = [];
  const dirs = contentDirs(root);
  const publicDir = dirs.find((d) => !d.private)?.dir ?? resolve(root, "content");
  const show = (path) => relative(root, path).replace(/\\/g, "/");

  for (const { dir, private: isPrivate } of dirs) {
    // Find a starter, data, mark-scheme or solution file: in this folder first, then in content/.
    const find = (...parts) => [join(dir, ...parts), join(publicDir, ...parts)].find((p) => existsSync(p));

    for (const path of [...walk(join(dir, "topics")), ...walk(join(dir, "papers"))]) {
      const ext = extname(path).toLowerCase();
      if (ext === ".md" && basename(path).toLowerCase() !== "readme.md") {
        const question = readQuestion(path, { isPrivate, find, errors, show, withSolutions });
        if (question) questions.push(question);
      } else if ((ext === ".yaml" || ext === ".yml") && relative(join(dir, "topics"), path).split(/[\\/]/).length === 1) {
        const topic = readTopic(path, { isPrivate, errors, show });
        if (topic) topics.push(topic);
      }
    }
  }

  // Ids must be unique, and topic steps must point at real questions.
  const byId = new Map();
  for (const question of questions) {
    if (byId.has(question.id)) {
      errors.push(`${question.path}: the id "${question.id}" is also used by ${byId.get(question.id).path}. Every question needs its own id.`);
    } else {
      byId.set(question.id, question);
    }
  }
  const topicIds = new Set();
  for (const topic of topics) {
    if (topicIds.has(topic.id)) errors.push(`${topic.path}: another topic already uses the id "${topic.id}".`);
    topicIds.add(topic.id);
    for (const step of topic.steps) {
      if (!byId.has(step)) errors.push(`${topic.path}: the step "${step}" doesn't match any question id.`);
    }
  }
  return { questions, topics, errors };
}

function splitFrontMatter(text) {
  const match = /^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)([\s\S]*)$/.exec(text);
  return match ? { yaml: match[1], body: match[2] } : null;
}

function parse(yamlText, path, errors) {
  try {
    return parseYaml(yamlText);
  } catch (error) {
    const line = error.linePos?.[0]?.line;
    errors.push(
      `${path}: the settings can't be read${line ? ` (around line ${line})` : ""}. Most often this is text containing a colon (:) or a # without quotes around the whole text. (${String(error.message).split("\n")[0].replace(/:$/, "")})`,
    );
    return undefined;
  }
}

function unknownKeys(object, allowed, where, errors) {
  for (const key of Object.keys(object)) {
    if (!allowed.includes(key)) {
      errors.push(`${where}: "${key}" isn't a setting we know. Check the spelling. Allowed: ${allowed.join(", ")}.`);
    }
  }
}

function readTopic(path, { isPrivate, errors, show }) {
  const where = show(path);
  const data = parse(readText(path), where, errors);
  if (!isObject(data)) {
    if (data !== undefined) errors.push(`${where}: a topic file needs settings like id, title and steps.`);
    return null;
  }
  unknownKeys(data, TOPIC_KEYS, where, errors);
  const before = errors.length;
  if (typeof data.id !== "string" || !ID_PATTERN.test(data.id)) {
    errors.push(`${where}: id must be lower-case words joined by hyphens, like "file-handling".`);
  } else if (basename(path, extname(path)) !== data.id) {
    errors.push(`${where}: the file name should match the id, so call it ${data.id}${extname(path)}.`);
  }
  if (typeof data.title !== "string" || !data.title.trim()) errors.push(`${where}: give the topic a title.`);
  if (!SECTIONS.includes(data.section)) errors.push(`${where}: section must be A or B.`);
  if (!Array.isArray(data.steps) || data.steps.some((s) => typeof s !== "string")) {
    errors.push(`${where}: steps must be a list of question ids.`);
  }
  if (errors.length > before) return null;
  return {
    id: data.id,
    title: data.title,
    section: data.section,
    description: typeof data.description === "string" ? data.description : "",
    steps: data.steps,
    private: isPrivate,
    path: where,
  };
}

function readQuestion(path, { isPrivate, find, errors, show, withSolutions }) {
  const where = show(path);
  const split = splitFrontMatter(readText(path));
  if (!split) {
    errors.push(`${where}: a question file must start with its settings between two lines of three dashes (---).`);
    return null;
  }
  const data = parse(split.yaml, where, errors);
  if (!isObject(data)) {
    if (data !== undefined) errors.push(`${where}: the settings at the top are empty.`);
    return null;
  }
  const before = errors.length;
  unknownKeys(data, QUESTION_KEYS, where, errors);

  if (typeof data.id !== "string" || !ID_PATTERN.test(data.id)) {
    errors.push(`${where}: id must be lower-case words joined by hyphens, like "cafe-stock-count".`);
  } else if (basename(path, ".md") !== data.id) {
    errors.push(`${where}: the file name should match the id, so call it ${data.id}.md.`);
  }
  if (typeof data.title !== "string" || !data.title.trim()) errors.push(`${where}: give the question a title.`);
  if (!SECTIONS.includes(data.section)) errors.push(`${where}: section must be A or B.`);
  if (!QUESTION_TYPES.includes(data.type)) errors.push(`${where}: type must be one of: ${QUESTION_TYPES.join(", ")}.`);
  if (typeof data.skill !== "string" || !ID_PATTERN.test(data.skill)) {
    errors.push(`${where}: skill must be lower-case words joined by hyphens, like "file-handling".`);
  }
  if (!STAGES.includes(data.stage)) errors.push(`${where}: stage must be one of: ${STAGES.join(", ")}.`);
  if (!Number.isInteger(data.marks) || data.marks < 0) errors.push(`${where}: marks must be a whole number.`);
  if (data.embargoed !== undefined && typeof data.embargoed !== "boolean") {
    errors.push(`${where}: embargoed must be true or false.`);
  }
  const embargoed = data.embargoed === true;
  if (isPrivate && !embargoed) {
    errors.push(
      `${where}: everything in content-private/ must have "embargoed: true". To publish it, set embargoed to false and move it into content/.`,
    );
  }
  if (!isPrivate && embargoed) {
    errors.push(
      `${where}: embargoed questions must live in content-private/, not content/. The repository is public, so anything in content/ can be read on GitHub.`,
    );
  }
  const paper = data.paper === undefined || data.paper === null ? null : String(data.paper);
  if (paper !== null && !/^\d{4}$/.test(paper)) errors.push(`${where}: paper should be the exam year, like 2023.`);

  // Attribution: needed for anything based on a past paper.
  let source = null;
  if (data.source !== undefined) {
    if (!isObject(data.source) || typeof data.source.text !== "string" || typeof data.source.url !== "string") {
      errors.push(`${where}: source needs a text and a url.`);
    } else if (!/^Based on /.test(data.source.text)) {
      errors.push(`${where}: source text should start "Based on", for example "Based on WJEC Eduqas AS Unit 2, Summer 2023, Q4".`);
    } else if (!/^https:\/\//.test(data.source.url)) {
      errors.push(`${where}: source url should be the official paper's https:// link.`);
    } else {
      source = { text: data.source.text, url: data.source.url };
    }
  } else if (paper !== null || data.stage === "past-paper" || data.stage === "exam") {
    errors.push(`${where}: questions based on a past paper need a source with the attribution text and a link to the official paper.`);
  }

  let video = null;
  if (data.video !== undefined) {
    if (typeof data.video !== "string" || !/^https:\/\/|^videos\//.test(data.video)) {
      errors.push(`${where}: video should be an https:// link or a file under videos/.`);
    } else {
      video = data.video;
    }
  }

  // Starter code and data files, from content/starters/.
  let starter = null;
  if (data.starter !== undefined) {
    const file = typeof data.starter === "string" ? find("starters", data.starter) : undefined;
    if (!file) errors.push(`${where}: can't find the starter file starters/${data.starter}.`);
    else if (extname(file) !== ".py") errors.push(`${where}: the starter should be a .py file.`);
    else starter = { name: basename(file), code: readText(file) };
  }
  const files = {};
  if (data.files !== undefined) {
    if (!Array.isArray(data.files)) {
      errors.push(`${where}: files should be a list, one file per line starting with "- ".`);
    } else {
      for (const name of data.files) {
        const file = typeof name === "string" ? find("starters", name) : undefined;
        if (!file) errors.push(`${where}: can't find the data file starters/${name}.`);
        else files[basename(file)] = readText(file);
      }
    }
  }

  let hints = [];
  if (data.hints !== undefined) {
    if (!Array.isArray(data.hints) || data.hints.some((h) => typeof h !== "string")) {
      errors.push(`${where}: hints should be a list, one hint per line starting with "- ". Put a hint in quotes if it contains a colon.`);
    } else {
      hints = data.hints;
    }
  }

  const tests = readTests(data.tests, where, errors);
  if (data.type === "code" && tests.length === 0 && errors.length === before) {
    errors.push(`${where}: a code question needs at least one test.`);
  }
  const prompt = split.body.trim();
  if (!prompt) errors.push(`${where}: write the question under the settings (after the second ---).`);

  const markScheme = typeof data.id === "string" ? readMarkScheme(find("mark-schemes", `${data.id}.yaml`), data.marks, tests, show, errors) : null;
  const solutions = withSolutions && typeof data.id === "string" ? readSolutions(find("solutions", data.id), where, data.type, errors) : undefined;

  if (errors.length > before) return null;
  return {
    id: data.id,
    title: data.title,
    section: data.section,
    type: data.type,
    skill: data.skill,
    stage: data.stage,
    marks: data.marks,
    paper,
    prompt,
    starter,
    files,
    tests,
    markScheme,
    hints,
    video,
    source,
    embargoed,
    private: isPrivate,
    path: where,
    ...(solutions ? { solutions } : {}),
  };
}

function readTests(list, where, errors) {
  if (list === undefined) return [];
  if (!Array.isArray(list)) {
    errors.push(`${where}: tests should be a list, each test starting with "- id:".`);
    return [];
  }
  const tests = [];
  const ids = new Set();
  list.forEach((test, index) => {
    const at = `${where}, test ${index + 1}${isObject(test) && typeof test.id === "string" ? ` (${test.id})` : ""}`;
    if (!isObject(test)) {
      errors.push(`${at}: each test needs settings like id, type and expected.`);
      return;
    }
    const before = errors.length;
    unknownKeys(test, TEST_KEYS, at, errors);
    if (typeof test.id !== "string" || !ID_PATTERN.test(test.id)) errors.push(`${at}: give the test an id made of lower-case words joined by hyphens.`);
    else if (ids.has(test.id)) errors.push(`${at}: two tests have the id "${test.id}".`);
    ids.add(test.id);
    if (!TEST_TYPES.includes(test.type)) errors.push(`${at}: type must be one of: ${TEST_TYPES.join(", ")}.`);
    if (typeof test.title !== "string" || !test.title.trim()) errors.push(`${at}: give the test a title. Learners see it in their results.`);
    if (typeof test.expected !== "string" || !test.expected.trim()) {
      errors.push(`${at}: add "expected:", saying in plain words what should happen. Learners see it when the test fails.`);
    }
    const matchKeys = ["contains", "exact", "regex"].filter((key) => test[key] !== undefined);
    if (matchKeys.length !== 1) {
      errors.push(`${at}: give exactly one of contains, exact or regex.`);
    } else if (typeof asString(test[matchKeys[0]]) !== "string") {
      errors.push(`${at}: ${matchKeys[0]} should be some text.`);
    } else if (matchKeys[0] === "regex") {
      try {
        new RegExp(test.regex);
      } catch {
        errors.push(`${at}: the regex isn't valid.`);
      }
    }
    if (test.type === "file" && (typeof test.file !== "string" || !test.file)) errors.push(`${at}: a file test needs the name of the file to look in.`);
    if (test.type !== "file" && test.file !== undefined) errors.push(`${at}: only file tests use "file".`);
    if (test.box !== undefined && (test.type !== "message" || !["info", "warning", "error", "question"].includes(test.box))) {
      errors.push(`${at}: box is for message tests, and must be info, warning, error or question.`);
    }
    let inputs = [];
    if (test.inputs !== undefined) {
      if (!Array.isArray(test.inputs) || test.inputs.some((v) => typeof asString(v) !== "string")) {
        errors.push(`${at}: inputs should be a list of what to type, like [C103, Flapjack].`);
      } else {
        inputs = test.inputs.map(asString);
      }
    }
    const normalise = {};
    if (test.normalise !== undefined) {
      if (!Array.isArray(test.normalise) || test.normalise.some((n) => !(n in NORMALISE))) {
        errors.push(`${at}: normalise can list: ${Object.keys(NORMALISE).join(", ")}.`);
      } else {
        for (const option of test.normalise) normalise[NORMALISE[option]] = true;
      }
    }
    const steps = readSteps(test.steps, at, errors);
    if (test.hint !== undefined && typeof test.hint !== "string") errors.push(`${at}: hint should be some text.`);
    if (errors.length > before) return;

    const mode = matchKeys[0];
    tests.push({
      kind: test.type,
      id: test.id,
      title: test.title,
      inputs,
      ...(steps.length ? { steps } : {}),
      expect: { mode, value: asString(test[mode]) },
      expectText: test.expected,
      ...(Object.keys(normalise).length ? { normalise } : {}),
      ...(test.hint ? { hint: test.hint } : {}),
      ...(test.type === "file" ? { file: test.file } : {}),
      ...(test.box ? { messageKind: test.box } : {}),
    });
  });
  return tests;
}

/** Window steps, written as `type: C103` + `into: Item ID`, `click: Save` or `answer: Yes`. */
function readSteps(list, at, errors) {
  if (list === undefined) return [];
  if (!Array.isArray(list)) {
    errors.push(`${at}: steps should be a list.`);
    return [];
  }
  const steps = [];
  list.forEach((step, index) => {
    const label = `${at}, step ${index + 1}`;
    if (isObject(step) && "type" in step && "into" in step && Object.keys(step).length === 2) {
      steps.push({ type: "set", field: String(step.into), value: asString(step.type) ?? "" });
    } else if (isObject(step) && "click" in step && Object.keys(step).length === 1) {
      steps.push({ type: "click", button: String(step.click) });
    } else if (isObject(step) && "answer" in step && Object.keys(step).length === 1) {
      steps.push({ type: "answer", value: step.answer === null ? null : String(step.answer) });
    } else {
      errors.push(`${label}: write a step as "type: ..." with "into: <box label>", or "click: <button text>", or "answer: <button in the message box>".`);
    }
  });
  return steps;
}

function readMarkScheme(file, marks, tests, show, errors) {
  if (!file) return null;
  const where = show(file);
  const data = parse(readText(file), where, errors);
  if (!isObject(data) || !Array.isArray(data.points)) {
    if (data !== undefined) errors.push(`${where}: a mark scheme needs a list called points.`);
    return null;
  }
  const testIds = new Set(tests.map((t) => t.id));
  const points = [];
  let total = 0;
  data.points.forEach((point, index) => {
    const at = `${where}, point ${index + 1}`;
    if (!isObject(point) || typeof point.text !== "string" || !Number.isInteger(point.marks) || point.marks < 1) {
      errors.push(`${at}: each point needs text and marks (a whole number, 1 or more).`);
      return;
    }
    const pointTests = point.tests === undefined ? [] : point.tests;
    if (!Array.isArray(pointTests) || pointTests.some((id) => !testIds.has(id))) {
      errors.push(`${at}: tests should list ids of this question's tests (${[...testIds].join(", ") || "none"}).`);
      return;
    }
    total += point.marks;
    points.push({ text: point.text, marks: point.marks, tests: pointTests });
  });
  if (Number.isInteger(marks) && points.length === data.points.length && total !== marks) {
    errors.push(`${where}: the points add up to ${total} marks, but the question is worth ${marks}.`);
  }
  return points;
}

function readSolutions(dir, where, type, errors) {
  const solutions = { model: null, wrong: [] };
  if (dir) {
    for (const name of readdirSync(dir).sort()) {
      if (extname(name) !== ".py") continue;
      const code = readText(join(dir, name));
      if (name === "model.py") {
        solutions.model = code;
      } else if (name.startsWith("wrong")) {
        const header = /^#\s*should fail:\s*(.+)$/m.exec(code.split("\n").slice(0, 5).join("\n"));
        solutions.wrong.push({ name, code, shouldFail: header ? header[1].split(",").map((s) => s.trim()).filter(Boolean) : [] });
      }
    }
  }
  if (type === "code") {
    if (!solutions.model) errors.push(`${where}: add a model answer at solutions/<id>/model.py, so the tests can be checked before release.`);
    if (solutions.wrong.length === 0) errors.push(`${where}: add at least one wrong answer at solutions/<id>/wrong-<what's wrong>.py.`);
  }
  return solutions;
}

/** What the site gets. Embargoed questions are dropped unless previewing locally; solutions are never included. */
export function buildBundle(content, { includeEmbargoed = false } = {}) {
  const visible = content.questions.filter((q) => includeEmbargoed || !q.embargoed);
  const ids = new Set(visible.map((q) => q.id));
  const questions = {};
  for (const q of visible) {
    questions[q.id] = {
      id: q.id,
      title: q.title,
      section: q.section,
      type: q.type,
      skill: q.skill,
      stage: q.stage,
      marks: q.marks,
      paper: q.paper,
      promptHtml: marked.parse(q.prompt, { async: false }),
      starter: q.starter,
      files: q.files,
      tests: q.tests,
      markScheme: q.markScheme,
      hintsHtml: q.hints.map((hint) => marked.parseInline(hint, { async: false })),
      video: q.video,
      source: q.source,
      embargoed: q.embargoed,
    };
  }
  const topics = content.topics
    .filter((t) => includeEmbargoed || !t.private)
    .map((t) => ({ id: t.id, title: t.title, section: t.section, description: t.description, steps: t.steps.filter((s) => ids.has(s)) }))
    .filter((t) => t.steps.length > 0);
  return { topics, questions, preview: includeEmbargoed && content.questions.some((q) => q.embargoed) };
}

/** Letters and digits only, so text matches however the build quotes or escapes it. */
export function fingerprintText(text) {
  return text.replace(/[^A-Za-z0-9]+/g, " ").trim().toLowerCase();
}

/**
 * Distinctive pieces of text that must never reach dist/: everything in embargoed questions, and lines of model
 * and wrong solutions that aren't in the starter. Each is { text, why }. Needs content loaded withSolutions.
 */
export function leakFingerprints(content) {
  const found = new Map();
  const add = (text, why) => {
    for (const line of text.split("\n")) {
      const fingerprint = fingerprintText(line);
      if (fingerprint.length >= 25 && fingerprint.split(" ").length >= 4 && !found.has(fingerprint)) found.set(fingerprint, why);
    }
  };
  const publicText = new Set();
  for (const q of content.questions.filter((q) => !q.embargoed)) {
    for (const text of [q.prompt, q.starter?.code ?? "", ...Object.values(q.files)]) {
      for (const line of text.split("\n")) publicText.add(fingerprintText(line));
    }
  }
  for (const q of content.questions) {
    if (q.embargoed) {
      const why = `embargoed question ${q.id}`;
      add(q.title, why);
      add(q.prompt, why);
      add(q.starter?.code ?? "", why);
      for (const content of Object.values(q.files)) add(content, why);
      for (const hint of q.hints) add(hint, why);
      for (const test of q.tests) add(`${test.title}\n${test.expectText}\n${test.hint ?? ""}`, why);
      for (const point of q.markScheme ?? []) add(point.text, why);
    }
    const solutions = q.solutions;
    if (!solutions) continue;
    const starterLines = new Set((q.starter?.code ?? "").split("\n").map(fingerprintText));
    for (const solution of [solutions.model ?? "", ...solutions.wrong.map((w) => w.code)]) {
      const own = solution
        .split("\n")
        .filter((line) => !starterLines.has(fingerprintText(line)) && !publicText.has(fingerprintText(line)) && !/^\s*#\s*should fail:/.test(line))
        .join("\n");
      add(own, `solution for ${q.id}`);
    }
  }
  return [...found].map(([text, why]) => ({ text, why }));
}
