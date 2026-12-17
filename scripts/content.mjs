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

export const STAGES = ["guided", "reorder", "partial", "independent", "past-paper", "exam", "learn"];
export const QUESTION_TYPES = ["code", "reorder", "choice", "gaps", "grid", "written", "flowchart"];
/** Section A types: answered in the site, marked without Python. */
export const ANSWER_TYPES = ["choice", "gaps", "grid", "written", "flowchart"];
export const TEST_TYPES = ["io", "file", "message", "function", "static", "starter-intact"];
export const SECTIONS = ["A", "B"];
const NORMALISE = { trim: "trim", "collapse-spaces": "collapseSpaces", "ignore-case": "ignoreCase" };
const QUESTION_KEYS = [
  "id", "title", "section", "type", "skill", "stage", "marks", "paper", "starter", "files",
  "tests", "hints", "video", "source", "embargoed", "lines", "distractors", "indent",
  "items", "text", "choices", "gaps", "columns", "rows", "explain", "format", "given", "cases",
];
const COMMON_TEST_KEYS = ["id", "type", "title", "expected", "hint"];
const TEST_KEYS = [
  ...COMMON_TEST_KEYS,
  "inputs", "steps", "file", "box", "contains", "exact", "regex", "normalise",
  "function", "cases",
  "rule", "in", "count", "if-elif", "names", "min", "new-only", "every-function",
];
const TOPIC_KEYS = ["id", "title", "section", "description", "steps", "order"];
const EXAM_KEYS = ["id", "title", "section", "minutes", "description", "source", "embargoed", "parts"];
const PART_KEYS = ["question", "file"];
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
  // Drop the byte-order mark some Windows editors add, and use \n line endings.
  return readFileSync(path, "utf8").replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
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
  const exams = [];
  const prompts = {};
  const dirs = contentDirs(root);
  const publicDir = dirs.find((d) => !d.private)?.dir ?? resolve(root, "content");
  const show = (path) => relative(root, path).replace(/\\/g, "/");

  for (const { dir, private: isPrivate } of dirs) {
    // Find a starter, data, mark-scheme or solution file: in this folder first, then in content/.
    const find = (...parts) => [join(dir, ...parts), join(publicDir, ...parts)].find((p) => existsSync(p));

    if (!isPrivate) {
      for (const path of walk(join(dir, "prompts"))) {
        if (extname(path).toLowerCase() !== ".md" || basename(path).toLowerCase() === "readme.md") continue;
        const prompt = readPromptTemplate(path, show, errors);
        if (prompt) prompts[basename(path, ".md")] = prompt;
      }
    }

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
    for (const path of walk(join(dir, "exams"))) {
      const ext = extname(path).toLowerCase();
      if (ext !== ".yaml" && ext !== ".yml") continue;
      const exam = readExam(path, { isPrivate, errors, show });
      if (exam) exams.push(exam);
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
  checkExams(exams, byId, topics, questions, errors);
  readLearnPages(publicDir, topics, show, errors);
  if (!prompts[DEFAULT_PROMPT]) errors.push(`content/prompts/${DEFAULT_PROMPT}.md: this AI-feedback prompt template is missing.`);
  return { questions, topics, exams, prompts, errors };
}

/** Learn pages: content/learn/<topic id>.md, a short lesson learners read before a topic's first step. */
function readLearnPages(publicDir, topics, show, errors) {
  for (const path of walk(join(publicDir, "learn"))) {
    if (extname(path).toLowerCase() !== ".md" || basename(path).toLowerCase() === "readme.md") continue;
    const where = show(path);
    const id = basename(path, extname(path));
    const topic = topics.find((t) => t.id === id);
    if (!topic) {
      errors.push(`${where}: there's no topic with the id "${id}". Name a learn page after its topic, like validation.md.`);
      continue;
    }
    let text = readText(path);
    let video = null;
    const split = splitFrontMatter(text);
    if (split) {
      const data = parse(split.yaml, where, errors);
      if (isObject(data)) {
        unknownKeys(data, ["video"], where, errors);
        if (data.video !== undefined) {
          if (typeof data.video !== "string" || !/^https:\/\/|^videos\//.test(data.video)) {
            errors.push(`${where}: video should be an https:// link or a file under videos/.`);
          } else {
            video = data.video;
          }
        }
      }
      text = split.body;
    }
    if (!text.trim()) errors.push(`${where}: the learn page is empty. Write the lesson under the settings.`);
    topic.learn = { text: text.trim(), video };
  }
}

/** AI-feedback prompt templates. {{name}} placeholders are filled in on the page. */
export const PROMPT_PLACEHOLDERS = ["title", "marks", "question", "mark_scheme", "common_errors", "checks", "answer"];
export const DEFAULT_PROMPT = "feedback";

function readPromptTemplate(path, show, errors) {
  const where = show(path);
  const text = readText(path).trim();
  const used = [...text.matchAll(/\{\{\s*([a-z_]+)\s*\}\}/g)].map((m) => m[1]);
  const unknown = used.filter((name) => !PROMPT_PLACEHOLDERS.includes(name));
  if (unknown.length) {
    errors.push(`${where}: {{${unknown[0]}}} isn't a placeholder we know. Use: ${PROMPT_PLACEHOLDERS.map((p) => `{{${p}}}`).join(", ")}.`);
    return null;
  }
  for (const needed of ["question", "answer"]) {
    if (!used.includes(needed)) errors.push(`${where}: the template needs {{${needed}}}, or the AI can't see what to mark.`);
  }
  return text;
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
  if (data.order !== undefined && (!Number.isInteger(data.order) || data.order < 1)) {
    errors.push(`${where}: order must be a whole number, like 1 for the first topic.`);
  }
  if (errors.length > before) return null;
  return {
    id: data.id,
    title: data.title,
    section: data.section,
    description: typeof data.description === "string" ? data.description : "",
    steps: data.steps,
    order: data.order ?? null,
    learn: null,
    private: isPrivate,
    path: where,
  };
}

function readSource(value, where, errors) {
  if (!isObject(value) || typeof value.text !== "string" || typeof value.url !== "string") {
    errors.push(`${where}: source needs a text and a url.`);
  } else if (!/^Based on /.test(value.text)) {
    errors.push(`${where}: source text should start "Based on", for example "Based on WJEC Eduqas AS Unit 2, Summer 2023, Q4".`);
  } else if (!/^https:\/\//.test(value.url)) {
    errors.push(`${where}: source url should be the official paper's https:// link.`);
  } else {
    return { text: value.text, url: value.url };
  }
  return null;
}

/** An exam paper: questions with stage "exam", done in IDLE against the clock, then uploaded and marked. */
function readExam(path, { isPrivate, errors, show }) {
  const where = show(path);
  const data = parse(readText(path), where, errors);
  if (!isObject(data)) {
    if (data !== undefined) errors.push(`${where}: an exam file needs settings like id, title, minutes and parts.`);
    return null;
  }
  const before = errors.length;
  unknownKeys(data, EXAM_KEYS, where, errors);
  if (typeof data.id !== "string" || !ID_PATTERN.test(data.id)) {
    errors.push(`${where}: id must be lower-case words joined by hyphens, like "summer-2025".`);
  } else if (basename(path, extname(path)) !== data.id) {
    errors.push(`${where}: the file name should match the id, so call it ${data.id}${extname(path)}.`);
  }
  if (typeof data.title !== "string" || !data.title.trim()) errors.push(`${where}: give the exam a title.`);
  if (!SECTIONS.includes(data.section)) errors.push(`${where}: section must be A or B.`);
  if (!Number.isInteger(data.minutes) || data.minutes < 1) errors.push(`${where}: minutes must be a whole number, like 30.`);
  if (data.embargoed !== undefined && typeof data.embargoed !== "boolean") errors.push(`${where}: embargoed must be true or false.`);
  const embargoed = data.embargoed === true;
  if (isPrivate && !embargoed) errors.push(`${where}: everything in content-private/ must have "embargoed: true".`);
  if (!isPrivate && embargoed) errors.push(`${where}: embargoed exams must live in content-private/, not content/.`);
  const source = data.source === undefined ? null : readSource(data.source, where, errors);
  // Mistakes in the exam's own settings drop it; mistakes in a part are reported, and the other parts still checked.
  const settingsOk = errors.length === before;

  const parts = [];
  if (!Array.isArray(data.parts) || data.parts.length === 0) {
    errors.push(`${where}: parts must be a list of questions, each like "- question: summer-2025-q1".`);
  } else {
    data.parts.forEach((part, index) => {
      const at = `${where}, part ${index + 1}`;
      if (!isObject(part)) {
        errors.push(`${at}: write each part as "- question: <question id>", with "file: <name>.py" on the next line if needed.`);
        return;
      }
      unknownKeys(part, PART_KEYS, at, errors);
      if (typeof part.question !== "string") errors.push(`${at}: give the question id, like "question: summer-2025-q1".`);
      if (part.file !== undefined && (typeof part.file !== "string" || !/^[\w.-]+\.py$/.test(part.file))) {
        errors.push(`${at}: file should be the name learners save their answer as, ending .py, with no folders.`);
      }
      if (typeof part.question === "string") parts.push({ question: part.question, file: typeof part.file === "string" && /\.py$/.test(part.file) ? part.file : null, badFile: part.file !== undefined && !/^[\w.-]+\.py$/.test(String(part.file)) });
    });
  }
  if (!settingsOk) return null;
  return {
    id: data.id,
    title: data.title,
    section: data.section,
    minutes: data.minutes,
    description: typeof data.description === "string" ? data.description : "",
    source,
    embargoed,
    parts,
    marks: 0,
    private: isPrivate,
    path: where,
  };
}

/** Exams must point at exam-stage questions, and every exam-stage question must be in an exam (not a topic). */
function checkExams(exams, byId, topics, questions, errors) {
  const inExam = new Set();
  for (const exam of exams) {
    const files = new Set();
    for (const [index, part] of exam.parts.entries()) {
      const at = `${exam.path}, part ${index + 1}`;
      const question = byId.get(part.question);
      if (!question) {
        errors.push(`${at}: "${part.question}" doesn't match any question id.`);
        continue;
      }
      inExam.add(question.id);
      if (question.stage !== "exam") errors.push(`${at}: "${question.id}" needs "stage: exam" to be in an exam.`);
      if (question.embargoed && !exam.embargoed) errors.push(`${at}: "${question.id}" is embargoed, so this exam must be embargoed too.`);
      if (exam.section === "A") {
        // Section A is answered in the site: no files.
        if (!question.answerForm || question.section !== "A") errors.push(`${at}: Section A exam parts must be Section A questions (choice, gaps, grid, written or flowchart).`);
        if (part.file) errors.push(`${at}: Section A parts are answered in the site, so they don't have a file.`);
        exam.marks += question.marks;
        continue;
      }
      if (question.type !== "code") errors.push(`${at}: exam parts must be code questions.`);
      if (part.badFile) continue; // already reported
      part.file ??= question.starter?.name ?? null;
      if (!part.file) errors.push(`${at}: "${question.id}" has no starter, so give the file name learners save their answer as, like "file: q2.py".`);
      else if (files.has(part.file.toLowerCase())) errors.push(`${at}: another part is also saved as ${part.file}. Give each part its own file name.`);
      else files.add(part.file.toLowerCase());
      exam.marks += question.marks;
    }
  }
  for (const question of questions.filter((q) => q.stage === "exam" && !inExam.has(q.id))) {
    errors.push(`${question.path}: this question has "stage: exam" but isn't a part of any exam in exams/.`);
  }
  for (const topic of topics) {
    for (const step of topic.steps.filter((s) => byId.get(s)?.stage === "exam")) {
      errors.push(`${topic.path}: "${step}" is an exam question, so it's opened from its exam, not a topic.`);
    }
  }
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
    source = readSource(data.source, where, errors);
  } else if (paper !== null || data.stage === "past-paper") {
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

  const reorder = readReorder(data, where, errors);
  const answerForm = readAnswerForm(data, where, errors);
  if (answerForm && (data.tests !== undefined || data.starter !== undefined || data.files !== undefined)) {
    errors.push(`${where}: a ${data.type} question is answered in the site, so it doesn't have tests, a starter or files.`);
  }
  const tests = answerForm ? [] : readTests(data.tests, where, errors, starter !== null);
  if (data.type === "code" && tests.length === 0 && errors.length === before) {
    errors.push(`${where}: a code question needs at least one test.`);
  }
  const prompt = split.body.trim();
  if (!prompt) errors.push(`${where}: write the question under the settings (after the second ---).`);

  // Section A mark points name the items they need (gap, cell or choice ids) instead of tests.
  const markable = answerForm ? answerForm.items.map((item) => ({ id: item.id })) : tests;
  const schemeFile = typeof data.id === "string" ? find("mark-schemes", `${data.id}.yaml`) : undefined;
  if (answerForm && !schemeFile && typeof data.id === "string") {
    errors.push(`${where}: Section A questions need a mark scheme at mark-schemes/${data.id}.yaml, so answers can be marked and self-checked.`);
  }
  const scheme = typeof data.id === "string" ? readMarkScheme(schemeFile, data.marks, markable, show, errors) : null;
  const markScheme = scheme?.points ?? null;
  const commonErrors = scheme?.commonErrors ?? [];
  const solutions = withSolutions && typeof data.id === "string" ? readSolutions(find("solutions", data.id), where, data.type, errors, show) : undefined;
  // A reorder question's model answer is its lines, in order.
  if (solutions && reorder && !solutions.model) solutions.model = reorderModel(reorder);
  if (solutions?.charts && answerForm) {
    const ids = new Set(answerForm.items.map((item) => item.id));
    for (const file of solutions.charts.wrong) {
      for (const id of file.shouldFail) {
        if (!ids.has(id)) errors.push(`${where}: solutions/${data.id}/${file.name} says "${id}" should fail, but that isn't one of this question's cases (${[...ids].join(", ")}).`);
      }
    }
  }
  if (solutions?.answers && answerForm) {
    const ids = new Set(answerForm.items.map((item) => item.id));
    for (const file of [...solutions.answers.right, ...solutions.answers.wrong]) {
      for (const id of [...Object.keys(file.values), ...(file.shouldFail ?? [])]) {
        if (!ids.has(id)) errors.push(`${where}: solutions/${data.id}/${file.name} mentions "${id}", which isn't one of this question's gaps, cells or choices (${[...ids].join(", ")}).`);
      }
    }
  }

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
    commonErrors,
    hints,
    reorder,
    answerForm,
    video,
    source,
    embargoed,
    private: isPrivate,
    path: where,
    ...(solutions ? { solutions } : {}),
  };
}

const FORM_KEYS = {
  choice: ["items"],
  gaps: ["text", "choices", "gaps"],
  grid: ["columns", "rows", "explain"],
  written: ["format", "columns", "rows"],
  flowchart: ["given", "cases"],
};
const SHAPE_KINDS = ["start", "stop", "io", "process", "decision"];
const SHAPE_KEYS = ["id", "kind", "text", "next", "yes", "no", "x", "y"];
const FLOW_CASE_KEYS = ["id", "title", "set", "inputs", "outputs", "not", "explain"];

/**
 * A flowchart written in YAML: a list of shapes, each with id, kind (start, stop, io, process, decision), text,
 * and next (or yes and no for a decision). x and y are optional: shapes without them go down the page in order.
 */
export function readChartShapes(list, at, errors) {
  if (!Array.isArray(list) || list.length === 0) {
    errors.push(`${at}: a flowchart is a list of shapes, each with id, kind, text and next (or yes and no for a decision).`);
    return null;
  }
  const ids = new Set();
  const shapes = [];
  list.forEach((raw, index) => {
    const where = `${at}, shape ${index + 1}`;
    if (!isObject(raw)) return errors.push(`${where}: each shape needs id, kind and text.`);
    unknownKeys(raw, SHAPE_KEYS, where, errors);
    const id = asString(raw.id);
    if (typeof id !== "string" || !id.trim()) return errors.push(`${where}: give the shape an id, like "a" or "check-name".`);
    if (ids.has(id)) errors.push(`${where}: two shapes have the id "${id}".`);
    ids.add(id);
    if (!SHAPE_KINDS.includes(raw.kind)) errors.push(`${where}: kind must be one of: ${SHAPE_KINDS.join(", ")}.`);
    const text = raw.text === undefined ? (raw.kind === "start" ? "Start" : raw.kind === "stop" ? "Stop" : "") : String(asString(raw.text));
    const shape = { id, kind: raw.kind, text, x: Number.isFinite(raw.x) ? raw.x : 40, y: Number.isFinite(raw.y) ? raw.y : 20 + index * 90 };
    if (raw.kind === "decision") {
      shape.yes = raw.yes === undefined || raw.yes === null ? null : String(raw.yes);
      shape.no = raw.no === undefined || raw.no === null ? null : String(raw.no);
      if (raw.next !== undefined) errors.push(`${where}: a decision has yes and no, not next.`);
    } else {
      shape.next = raw.next === undefined || raw.next === null ? null : String(raw.next);
      if (raw.yes !== undefined || raw.no !== undefined) errors.push(`${where}: only decisions have yes and no.`);
    }
    shapes.push(shape);
  });
  for (const shape of shapes) {
    for (const link of [shape.next, shape.yes, shape.no]) {
      if (link && !ids.has(link)) errors.push(`${at}: shape "${shape.id}" points to "${link}", which isn't a shape.`);
    }
  }
  return { shapes };
}

function readValue(value) {
  if (Array.isArray(value)) return value.map(readValue);
  if (typeof value === "number" || typeof value === "boolean") return value;
  return String(value ?? "");
}

function readFlowCases(list, where, errors, checkId) {
  if (!Array.isArray(list) || list.length === 0) {
    errors.push(`${where}: a flowchart question needs "cases:", the tests its chart is run on, each with id, title, inputs and outputs.`);
    return [];
  }
  const cases = [];
  list.forEach((raw, index) => {
    const at = `${where}, case ${index + 1}`;
    if (!isObject(raw)) return errors.push(`${at}: each case needs id, title, inputs and outputs.`);
    unknownKeys(raw, FLOW_CASE_KEYS, at, errors);
    if (!checkId(raw.id, at)) return;
    if (typeof raw.title !== "string" || !raw.title.trim()) errors.push(`${at}: add a title saying what the case tries, like "A name that's in the list".`);
    const strings = (value, key) => {
      if (value === undefined) return [];
      if (!Array.isArray(value)) {
        errors.push(`${at}: ${key} should be a list, like [Bea].`);
        return [];
      }
      return value.map((v) => String(asString(v)));
    };
    const set = {};
    if (raw.set !== undefined) {
      if (!isObject(raw.set)) errors.push(`${at}: set gives variables a value before the chart starts, like names: [Ali, Bea].`);
      else for (const [name, value] of Object.entries(raw.set)) set[name] = readValue(value);
    }
    const outputs = strings(raw.outputs, "outputs");
    const not = strings(raw.not, "not");
    if (outputs.length === 0 && not.length === 0) errors.push(`${at}: say what the chart should output (outputs:) or shouldn't (not:).`);
    cases.push({
      id: raw.id,
      title: typeof raw.title === "string" ? raw.title.trim() : raw.id,
      set,
      inputs: strings(raw.inputs, "inputs"),
      outputs,
      not,
      explain: typeof raw.explain === "string" ? raw.explain : null,
    });
  });
  return cases;
}
const CHOICE_KEYS = ["id", "ask", "options", "answer", "explain"];
const GAP_KEYS = ["id", "label", "answer", "explain"];

function readAnswerList(value, at, errors) {
  const list = Array.isArray(value) ? value.map(asString) : [asString(value)];
  if (list.length === 0 || list.some((v) => typeof v !== "string" || !v.trim())) {
    errors.push(`${at}: answer should be the right answer, or a list of answers that are all accepted.`);
    return [];
  }
  return list.map((v) => v.trim());
}

const isNumberText = (text) => /^[-+]?(\d+\.?\d*|\.\d+)$/.test(text.replace(/[£,\s]/g, ""));

/** Section A questions: what learners fill in, and the answers. Null for code and reorder questions. */
function readAnswerForm(data, where, errors) {
  const used = Object.values(FORM_KEYS).flat();
  if (!ANSWER_TYPES.includes(data.type)) {
    for (const key of new Set(used)) {
      if (data[key] !== undefined) errors.push(`${where}: "${key}" is only for Section A types (${ANSWER_TYPES.join(", ")}).`);
    }
    return null;
  }
  for (const key of new Set(used)) {
    if (data[key] !== undefined && !FORM_KEYS[data.type].includes(key)) errors.push(`${where}: "${key}" isn't used by ${data.type} questions.`);
  }
  const seen = new Set();
  const checkId = (id, at) => {
    if (typeof id !== "string" || !ID_PATTERN.test(id)) {
      errors.push(`${at}: give it an id of lower-case words joined by hyphens, like "subclass" or "line-2".`);
      return false;
    }
    if (seen.has(id)) errors.push(`${at}: two parts have the id "${id}". Each needs its own.`);
    seen.add(id);
    return true;
  };

  if (data.type === "flowchart") {
    const given = data.given === undefined ? null : readChartShapes(data.given, `${where}, given`, errors);
    const cases = readFlowCases(data.cases, where, errors, checkId);
    const items = cases.map((c) => ({ id: c.id, title: c.title, accept: [], numeric: false, explain: c.explain }));
    return { kind: "flowchart", given, cases, items };
  }

  if (data.type === "choice") {
    if (!Array.isArray(data.items) || data.items.length === 0) {
      errors.push(`${where}: a choice question needs "items:", a list of questions, each with id, ask, options and answer.`);
      return null;
    }
    const items = [];
    data.items.forEach((raw, index) => {
      const at = `${where}, item ${index + 1}`;
      if (!isObject(raw)) return errors.push(`${at}: each item needs id, ask, options and answer.`);
      unknownKeys(raw, CHOICE_KEYS, at, errors);
      if (!checkId(raw.id, at)) return;
      if (typeof raw.ask !== "string" || !raw.ask.trim()) errors.push(`${at}: add "ask:", the question to answer.`);
      const options = Array.isArray(raw.options) ? raw.options.map(asString) : [];
      if (options.length < 2 || options.some((o) => typeof o !== "string" || !o.trim())) {
        return errors.push(`${at}: options should be a list of at least 2 choices.`);
      }
      const accept = readAnswerList(raw.answer, at, errors);
      for (const answer of accept) {
        if (!options.includes(answer)) errors.push(`${at}: the answer "${answer}" isn't one of the options.`);
      }
      items.push({
        id: raw.id,
        title: raw.ask.trim(),
        ask: raw.ask.trim(),
        options: options.map((o) => o.trim()),
        accept,
        multiple: Array.isArray(raw.answer),
        numeric: false,
        explain: typeof raw.explain === "string" ? raw.explain : null,
      });
    });
    return { kind: "choice", items };
  }

  if (data.type === "gaps") {
    if (typeof data.text !== "string" || !/\[\[[a-z0-9-]+\]\]/.test(data.text)) {
      errors.push(`${where}: a gaps question needs "text: |" with each gap written as [[its-id]].`);
      return null;
    }
    const text = data.text.replace(/\s+$/, "");
    const inText = [...text.matchAll(/\[\[([a-z0-9-]+)\]\]/g)].map((m) => m[1]);
    let choices = null;
    if (data.choices !== undefined) {
      if (!Array.isArray(data.choices) || data.choices.length < 2 || data.choices.some((c) => typeof asString(c) !== "string")) {
        errors.push(`${where}: choices should be a list of what can go in the gaps.`);
      } else {
        choices = data.choices.map((c) => String(c).trim());
      }
    }
    if (!Array.isArray(data.gaps)) {
      errors.push(`${where}: list the gaps under "gaps:", each with its id and answer.`);
      return null;
    }
    const byId = new Map();
    data.gaps.forEach((raw, index) => {
      const at = `${where}, gap ${index + 1}`;
      if (!isObject(raw)) return errors.push(`${at}: each gap needs id and answer.`);
      unknownKeys(raw, GAP_KEYS, at, errors);
      if (!checkId(raw.id, at)) return;
      if (!inText.includes(raw.id)) errors.push(`${at}: there's no [[${raw.id}]] in the text.`);
      const accept = readAnswerList(raw.answer, at, errors);
      if (choices) for (const answer of accept) if (!choices.includes(answer)) errors.push(`${at}: the answer "${answer}" isn't one of the choices.`);
      byId.set(raw.id, { raw, accept });
    });
    for (const id of inText) if (!byId.has(id)) errors.push(`${where}: the text has [[${id}]] but there's no gap with that id under "gaps:".`);
    if (new Set(inText).size !== inText.length) errors.push(`${where}: each [[gap]] can only be in the text once.`);
    const items = inText
      .filter((id) => byId.has(id))
      .map((id, index) => {
        const { raw, accept } = byId.get(id);
        return {
          id,
          title: typeof raw.label === "string" ? raw.label : `Gap ${index + 1}`,
          accept,
          numeric: !choices && accept.every(isNumberText),
          explain: typeof raw.explain === "string" ? raw.explain : null,
        };
      });
    return { kind: "gaps", text, choices, items };
  }

  if (data.type === "grid") {
    const columns = Array.isArray(data.columns) ? data.columns.map(asString) : [];
    if (columns.length < 1 || columns.some((c) => typeof c !== "string")) {
      errors.push(`${where}: a grid question needs "columns:", the column headings.`);
      return null;
    }
    if (!Array.isArray(data.rows) || data.rows.length === 0) {
      errors.push(`${where}: a grid question needs "rows:", one list per row. Write a blank cell as ?answer, like ?4.4.`);
      return null;
    }
    const explain = {};
    if (data.explain !== undefined) {
      if (!isObject(data.explain)) errors.push(`${where}: explain should give a nudge per column heading, like "growth[i,2]": Multiply i by the month code.`);
      else
        for (const [column, text] of Object.entries(data.explain)) {
          if (!columns.includes(column)) errors.push(`${where}: explain mentions "${column}", which isn't a column heading.`);
          else explain[column] = String(text);
        }
    }
    const items = [];
    const rows = [];
    data.rows.forEach((raw, r) => {
      const at = `${where}, row ${r + 1}`;
      if (!Array.isArray(raw) || raw.length !== columns.length) {
        errors.push(`${at}: each row needs one cell per column (${columns.length}).`);
        return;
      }
      rows.push(
        raw.map((cell, c) => {
          const text = cell === null || cell === undefined ? "" : String(asString(cell));
          if (!text.startsWith("?")) return text;
          const accept = text
            .slice(1)
            .split("|")
            .map((s) => s.trim())
            .filter(Boolean);
          if (accept.length === 0) errors.push(`${at}: a blank cell needs its answer after the ?, like ?4.4.`);
          const id = `r${r + 1}c${c + 1}`;
          // Name the cell by the row's first column when that's given (like "i = 0"), as the table shows it.
          const firstText = raw[0] === null || raw[0] === undefined ? "" : String(asString(raw[0]));
          const first = c > 0 && !firstText.startsWith("?") ? firstText : "";
          const row = first.trim() ? `${columns[0]} = ${first.trim()}` : `Row ${r + 1}`;
          items.push({ id, title: `${row}, ${columns[c]}`, accept, numeric: accept.every(isNumberText), explain: explain[columns[c]] ?? null });
          return { blank: id };
        }),
      );
    });
    if (items.length === 0) errors.push(`${where}: there are no blank cells to fill. Write a blank as ?answer.`);
    return { kind: "grid", columns, rows, items };
  }

  // written
  const format = data.format ?? "text";
  if (format !== "text" && format !== "table") errors.push(`${where}: format must be text or table.`);
  let columns = [];
  let rows = 0;
  if (format === "table") {
    columns = Array.isArray(data.columns) ? data.columns.map(asString) : [];
    if (columns.length < 2 || columns.some((c) => typeof c !== "string")) errors.push(`${where}: a table answer needs "columns:", the headings learners fill in.`);
    rows = data.rows ?? 5;
    if (!Number.isInteger(rows) || rows < 1 || rows > 30) errors.push(`${where}: rows is how many empty rows to start with, from 1 to 30.`);
  } else if (data.columns !== undefined || data.rows !== undefined) {
    errors.push(`${where}: columns and rows are only for "format: table".`);
  }
  return { kind: "written", format, columns, rows, items: [] };
}

const RUN_KEYS = ["inputs", "steps", "file", "box", "contains", "exact", "regex", "normalise"];
const KEYS_BY_TYPE = {
  io: RUN_KEYS,
  file: RUN_KEYS,
  message: RUN_KEYS,
  function: ["function", "cases"],
  static: ["rule", "in", "count", "if-elif", "names", "min", "new-only", "every-function"],
  "starter-intact": [],
};
const STATIC_RULES = ["with-open", "validation-loop", "uses", "avoids", "defines", "comments"];
const CASE_KEYS = ["args", "inputs", "returns", "prints", "explain"];
const PY_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;

function readInputs(value, at, errors) {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.some((v) => typeof asString(v) !== "string")) {
    errors.push(`${at}: inputs should be a list of what to type, like [C103, Flapjack].`);
    return [];
  }
  return value.map(asString);
}

function isPlain(value) {
  if (value === null || ["string", "number", "boolean"].includes(typeof value)) return true;
  if (Array.isArray(value)) return value.every(isPlain);
  return isObject(value) && Object.values(value).every(isPlain);
}

/** A reorder (Parsons) question: the program in order, plus optional wrong lines to leave out. */
function readReorder(data, where, errors) {
  if (data.type !== "reorder") {
    for (const key of ["lines", "distractors", "indent"]) {
      if (data[key] !== undefined) errors.push(`${where}: only reorder questions use "${key}".`);
    }
    return null;
  }
  if (data.starter !== undefined) errors.push(`${where}: a reorder question doesn't have a starter: its lines are the starting point.`);
  if (typeof data.lines !== "string" || !data.lines.trim()) {
    errors.push(`${where}: a reorder question needs "lines: |" followed by the program, in the right order, indented by 2 more spaces.`);
    return null;
  }
  const lines = data.lines
    .replace(/\t/g, "    ")
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line.trim() !== "");
  if (lines.length < 3) errors.push(`${where}: a reorder question needs at least 3 lines.`);
  let distractors = [];
  if (data.distractors !== undefined) {
    if (!Array.isArray(data.distractors) || data.distractors.some((d) => typeof asString(d) !== "string" || !String(d).trim())) {
      errors.push(`${where}: distractors should be a list of wrong lines, one per line starting with "- ". Put a line in quotes if it contains a colon.`);
    } else {
      distractors = data.distractors.map((d) => String(d).trim());
    }
  }
  const indent = data.indent ?? "learner";
  if (indent !== "learner" && indent !== "given") errors.push(`${where}: indent must be "learner" (they set the indentation) or "given".`);
  if (indent === "learner" && lines.some((line) => (line.length - line.trimStart().length) % 4 !== 0)) {
    errors.push(`${where}: indent the lines by multiples of 4 spaces, so learners can set the indentation in steps.`);
  }
  return { lines, distractors, indent };
}

function reorderModel(reorder) {
  return `${reorder.lines.join("\n")}\n`;
}

/** The same shuffle every time for a question, never the right order. */
function shuffled(items, seedText) {
  let seed = 2166136261;
  for (const ch of seedText) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619) >>> 0;
  const random = () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let attempt = 0; attempt < 10; attempt++) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    if (copy.some((item, i) => item !== items[i])) return copy;
  }
  return [...items].reverse();
}

/** What the site gets for a reorder question: the pieces, shuffled, with indentation removed if learners set it. */
function reorderPieces(reorder, id) {
  const pieces = [...reorder.lines, ...reorder.distractors].map((line) => (reorder.indent === "learner" ? line.trimStart() : line));
  return { pieces: shuffled(pieces, id), indent: reorder.indent };
}

function readTests(list, where, errors, hasStarter) {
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
    if (!TEST_TYPES.includes(test.type)) {
      errors.push(`${at}: type must be one of: ${TEST_TYPES.join(", ")}.`);
      return;
    }
    if (typeof test.title !== "string" || !test.title.trim()) errors.push(`${at}: give the test a title. Learners see it in their results.`);
    if (typeof test.expected !== "string" || !test.expected.trim()) {
      errors.push(`${at}: add "expected:", saying in plain words what should happen. Learners see it when the test fails.`);
    }
    if (test.hint !== undefined && typeof test.hint !== "string") errors.push(`${at}: hint should be some text.`);
    for (const key of Object.keys(test)) {
      if (TEST_KEYS.includes(key) && !COMMON_TEST_KEYS.includes(key) && !KEYS_BY_TYPE[test.type].includes(key)) {
        errors.push(`${at}: "${key}" isn't used by ${test.type} tests.`);
      }
    }
    const common = {
      id: test.id,
      title: test.title,
      expectText: test.expected,
      ...(test.hint ? { hint: test.hint } : {}),
    };
    const read = { io: readRunTest, file: readRunTest, message: readRunTest, function: readFunctionTest, static: readStaticTest, "starter-intact": readStarterTest }[test.type];
    const parsed = read(test, at, errors, hasStarter);
    if (errors.length > before || !parsed) return;
    tests.push({ kind: test.type, ...common, ...parsed });
  });
  return tests;
}

/** io, file and message tests: run the whole program. */
function readRunTest(test, at, errors) {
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
  const inputs = readInputs(test.inputs, at, errors);
  const normalise = {};
  if (test.normalise !== undefined) {
    if (!Array.isArray(test.normalise) || test.normalise.some((n) => !(n in NORMALISE))) {
      errors.push(`${at}: normalise can list: ${Object.keys(NORMALISE).join(", ")}.`);
    } else {
      for (const option of test.normalise) normalise[NORMALISE[option]] = true;
    }
  }
  const steps = readSteps(test.steps, at, errors);
  const mode = matchKeys[0];
  if (!mode) return null;
  return {
    inputs,
    ...(steps.length ? { steps } : {}),
    expect: { mode, value: asString(test[mode]) },
    ...(Object.keys(normalise).length ? { normalise } : {}),
    ...(test.type === "file" ? { file: test.file } : {}),
    ...(test.box ? { messageKind: test.box } : {}),
  };
}

/** function tests: call one function, once per case. */
function readFunctionTest(test, at, errors) {
  if (typeof test.function !== "string" || !PY_NAME.test(test.function)) {
    errors.push(`${at}: give the name of the function to call, like "function: get_quantity" (no brackets).`);
  }
  if (!Array.isArray(test.cases) || test.cases.length === 0) {
    errors.push(`${at}: a function test needs cases: a list, each one with args and/or inputs, and returns and/or prints.`);
    return null;
  }
  const cases = [];
  test.cases.forEach((c, index) => {
    const label = `${at}, case ${index + 1}`;
    if (!isObject(c)) {
      errors.push(`${label}: each case needs settings like args and returns.`);
      return;
    }
    unknownKeys(c, CASE_KEYS, label, errors);
    if (c.args !== undefined && (!Array.isArray(c.args) || !c.args.every(isPlain))) {
      errors.push(`${label}: args should be a list of values to pass in, like [C1, 5]. Use [] for none.`);
    }
    if ("returns" in c && !isPlain(c.returns)) errors.push(`${label}: returns should be a value, like 5, "5" (text), true or a list.`);
    if (c.prints !== undefined && typeof asString(c.prints) !== "string") errors.push(`${label}: prints should be some text.`);
    if (c.explain !== undefined && typeof c.explain !== "string") errors.push(`${label}: explain should be some text.`);
    cases.push({
      args: Array.isArray(c.args) ? c.args : [],
      inputs: readInputs(c.inputs, label, errors),
      ...("returns" in c ? { returns: { value: c.returns ?? null } } : {}),
      ...(c.prints !== undefined ? { prints: asString(c.prints) } : {}),
      ...(c.explain ? { explain: c.explain } : {}),
    });
  });
  return { function: test.function, cases };
}

function readNames(value, at, errors) {
  if (!Array.isArray(value) || value.length === 0 || value.some((n) => typeof n !== "string" || !PY_NAME.test(n))) {
    errors.push(`${at}: names should be a list like [for, strip] (no brackets after function names).`);
    return [];
  }
  return value;
}

function readFlag(value, fallback, name, at, errors) {
  if (value === undefined) return fallback;
  if (typeof value !== "boolean") errors.push(`${at}: ${name} must be true or false.`);
  return value === true;
}

function readCount(value, fallback, name, at, errors) {
  if (value === undefined) return fallback;
  if (!Number.isInteger(value) || value < 1) errors.push(`${at}: ${name} must be a whole number, 1 or more.`);
  return value;
}

/** static tests: look at the code without running it. */
function readStaticTest(test, at, errors) {
  if (!STATIC_RULES.includes(test.rule)) {
    errors.push(`${at}: rule must be one of: ${STATIC_RULES.join(", ")}.`);
    return null;
  }
  const scoped = ["with-open", "validation-loop", "uses", "avoids"].includes(test.rule);
  const allowed = {
    "with-open": ["in"],
    "validation-loop": ["in", "count", "if-elif"],
    uses: ["in", "names"],
    avoids: ["in", "names"],
    defines: ["names"],
    comments: ["min", "new-only", "every-function"],
  }[test.rule];
  for (const key of KEYS_BY_TYPE.static) {
    if (key !== "rule" && test[key] !== undefined && !allowed.includes(key)) errors.push(`${at}: "${key}" isn't used by the ${test.rule} rule.`);
  }
  const scope = scoped && test.in !== undefined ? test.in : undefined;
  if (scope !== undefined && (typeof scope !== "string" || !PY_NAME.test(scope))) {
    errors.push(`${at}: "in" should be a function name, like count_items (no brackets).`);
  }
  const where = scope ? { in: scope } : {};
  switch (test.rule) {
    case "with-open":
      return { rule: { type: "with-open", ...where } };
    case "validation-loop":
      return {
        rule: {
          type: "validation-loop",
          ...where,
          count: readCount(test.count, 1, "count", at, errors),
          ifElif: readFlag(test["if-elif"], false, "if-elif", at, errors),
        },
      };
    case "uses":
    case "avoids":
      return { rule: { type: test.rule, ...where, names: readNames(test.names, at, errors) } };
    case "defines":
      return { rule: { type: "defines", names: readNames(test.names, at, errors) } };
    case "comments":
      return {
        rule: {
          type: "comments",
          min: readCount(test.min, 1, "min", at, errors),
          newOnly: readFlag(test["new-only"], true, "new-only", at, errors),
          everyFunction: readFlag(test["every-function"], false, "every-function", at, errors),
        },
      };
  }
  return null;
}

/** starter-intact tests: the given code is still there. */
function readStarterTest(test, at, errors, hasStarter) {
  if (!hasStarter) errors.push(`${at}: a starter-intact test needs the question to have a starter.`);
  return {};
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
  unknownKeys(data, ["points", "common-errors"], where, errors);
  let commonErrors = [];
  if (data["common-errors"] !== undefined) {
    if (!Array.isArray(data["common-errors"]) || data["common-errors"].some((e) => typeof e !== "string")) {
      errors.push(`${where}: common-errors should be a list, one mistake per line starting with "- ". Put a line in quotes if it contains a colon.`);
    } else {
      commonErrors = data["common-errors"];
    }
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
  return { points, commonErrors };
}

function readSolutions(dir, where, type, errors, show) {
  // right-*.py: other correct answers (another style, e.g. commas instead of fixed widths) that must also pass every test.
  const solutions = { model: null, right: [], wrong: [] };
  if (type === "flowchart") {
    // model.yaml must pass every case; right-*.yaml (other correct charts) too; wrong-*.yaml must fail.
    solutions.charts = { model: null, right: [], wrong: [] };
    for (const name of dir ? readdirSync(dir).sort() : []) {
      if (extname(name) !== ".yaml" || !/^(model|right|wrong)/.test(name)) continue;
      const at = show(join(dir, name));
      const data = parse(readText(join(dir, name)), at, errors);
      if (!isObject(data)) {
        errors.push(`${at}: give the chart under "shapes:".`);
        continue;
      }
      unknownKeys(data, ["shapes", "should-fail"], at, errors);
      const chart = readChartShapes(data.shapes, at, errors);
      if (!chart) continue;
      if (name === "model.yaml") solutions.charts.model = chart;
      else if (name.startsWith("right")) solutions.charts.right.push({ name, chart });
      else solutions.charts.wrong.push({ name, chart, shouldFail: Array.isArray(data["should-fail"]) ? data["should-fail"].map(String) : [] });
    }
    if (!solutions.charts.model) errors.push(`${where}: add a model chart at solutions/<id>/model.yaml, so the cases can be checked before release.`);
    if (solutions.charts.wrong.length === 0) errors.push(`${where}: add at least one wrong chart at solutions/<id>/wrong-<what's wrong>.yaml.`);
    return solutions;
  }
  if (ANSWER_TYPES.includes(type)) {
    // Section A: the answer key is the model. wrong-*.yaml must lose a mark; right-*.yaml (other accepted answers) mustn't.
    solutions.answers = { right: [], wrong: [] };
    for (const name of dir ? readdirSync(dir).sort() : []) {
      if (extname(name) !== ".yaml" || !/^(right|wrong)/.test(name)) continue;
      const at = show(join(dir, name));
      const data = parse(readText(join(dir, name)), at, errors);
      if (!isObject(data) || !isObject(data.answers)) {
        errors.push(`${at}: give the answers under "answers:", one per line, like r2c3: "4.4".`);
        continue;
      }
      unknownKeys(data, ["answers", "should-fail"], at, errors);
      const values = {};
      for (const [id, value] of Object.entries(data.answers)) {
        values[id] = Array.isArray(value) ? value.map((v) => String(asString(v))) : String(asString(value) ?? "");
      }
      const shouldFail = Array.isArray(data["should-fail"]) ? data["should-fail"].map(String) : [];
      if (name.startsWith("right")) solutions.answers.right.push({ name, values });
      else solutions.answers.wrong.push({ name, values, shouldFail });
    }
    if (type !== "written" && solutions.answers.wrong.length === 0) {
      errors.push(`${where}: add at least one wrong answer at solutions/<id>/wrong-<what's wrong>.yaml, to prove the marking catches it.`);
    }
    return solutions;
  }
  if (dir) {
    for (const name of readdirSync(dir).sort()) {
      if (extname(name) !== ".py") continue;
      const code = readText(join(dir, name));
      if (name === "model.py") {
        solutions.model = code;
      } else if (name.startsWith("right")) {
        solutions.right.push({ name, code });
      } else if (name.startsWith("wrong")) {
        const header = /^#\s*should fail:\s*(.+)$/m.exec(code.split("\n").slice(0, 5).join("\n"));
        solutions.wrong.push({ name, code, shouldFail: header ? header[1].split(",").map((s) => s.trim()).filter(Boolean) : [] });
      }
    }
  }
  if (type === "code" || type === "reorder") {
    if (!solutions.model && type === "code") errors.push(`${where}: add a model answer at solutions/<id>/model.py, so the tests can be checked before release.`);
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
      commonErrors: q.commonErrors,
      promptText: q.prompt,
      reorder: q.reorder ? reorderPieces(q.reorder, q.id) : null,
      answerForm: q.answerForm,
      hintsHtml: q.hints.map((hint) => marked.parseInline(hint, { async: false })),
      video: q.video,
      source: q.source,
      embargoed: q.embargoed,
    };
  }
  // Topics with an order come first, in that order; the rest follow by title.
  const topics = [...content.topics]
    .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || a.title.localeCompare(b.title))
    .filter((t) => includeEmbargoed || !t.private)
    .map((t) => ({
      id: t.id,
      title: t.title,
      section: t.section,
      description: t.description,
      steps: t.steps.filter((s) => ids.has(s)),
      learn: t.learn ? { html: marked.parse(t.learn.text, { async: false }), video: t.learn.video } : null,
    }))
    .filter((t) => t.steps.length > 0);
  const exams = (content.exams ?? [])
    .filter((e) => includeEmbargoed || !e.embargoed)
    .map((e) => ({
      id: e.id,
      title: e.title,
      section: e.section,
      minutes: e.minutes,
      description: e.description,
      source: e.source,
      embargoed: e.embargoed,
      marks: e.marks,
      parts: e.parts.map((p) => ({ question: p.question, file: p.file })),
    }));
  return { topics, questions, exams, prompts: content.prompts, preview: includeEmbargoed && content.questions.some((q) => q.embargoed) };
}

/** All the text in a Section A question's form, for the leak check. */
function answerFormText(form) {
  const parts = [];
  if (form.kind === "gaps") parts.push(form.text, ...(form.choices ?? []));
  if (form.kind === "grid") parts.push(form.columns.join(" "), ...form.rows.map((row) => row.map((c) => (typeof c === "string" ? c : "")).join(" ")));
  if (form.kind === "written") parts.push(form.columns.join(" "));
  if (form.kind === "flowchart") {
    parts.push(...(form.given?.shapes ?? []).map((s) => s.text));
    for (const c of form.cases) parts.push(...c.outputs, ...c.not, ...c.inputs);
  }
  for (const item of form.items) parts.push(item.title, ...(item.options ?? []), ...(item.explain ? [item.explain] : []));
  return parts.join("\n");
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
  // Everything the site publishes on purpose. A solution line made only of this text gives nothing away,
  // e.g. "save_review(title, author, rating)" when the question tells learners to write that function.
  const publishedParts = [];
  for (const q of content.questions.filter((q) => !q.embargoed)) {
    for (const text of [q.prompt, q.starter?.code ?? "", ...Object.values(q.files), ...(q.reorder ? [...q.reorder.lines, ...q.reorder.distractors] : [])]) {
      for (const line of text.split("\n")) {
        publicText.add(fingerprintText(line));
        publishedParts.push(fingerprintText(line));
      }
    }
    publishedParts.push(
      ...[...q.hints, ...q.tests.flatMap((t) => [t.title, t.expectText ?? "", t.hint ?? ""]), ...(q.markScheme ?? []).map((p) => p.text)].map(fingerprintText),
    );
  }
  const published = ` ${publishedParts.join(" ")} `;
  for (const exam of (content.exams ?? []).filter((e) => e.embargoed)) {
    add(`${exam.title}\n${exam.description}`, `embargoed exam ${exam.id}`);
  }
  for (const q of content.questions) {
    if (q.embargoed) {
      const why = `embargoed question ${q.id}`;
      add(q.title, why);
      add(q.prompt, why);
      add(q.starter?.code ?? "", why);
      if (q.answerForm) add(answerFormText(q.answerForm), why);
      for (const content of Object.values(q.files)) add(content, why);
      for (const hint of q.hints) add(hint, why);
      for (const test of q.tests) add(`${test.title}\n${test.expectText}\n${test.hint ?? ""}`, why);
      for (const point of q.markScheme ?? []) add(point.text, why);
    }
    const solutions = q.solutions;
    if (!solutions) continue;
    const starterLines = new Set((q.starter?.code ?? "").split("\n").map(fingerprintText));
    const charts = solutions.charts ? [solutions.charts.model, ...solutions.charts.right.map((r) => r.chart), ...solutions.charts.wrong.map((w) => w.chart)] : [];
    const chartCode = charts.filter(Boolean).map((c) => c.shapes.map((s) => s.text).join("\n"));
    for (const solution of [solutions.model ?? "", ...(solutions.right ?? []).map((r) => r.code), ...solutions.wrong.map((w) => w.code), ...chartCode]) {
      const own = solution
        .split("\n")
        .filter((line) => {
          const fingerprint = fingerprintText(line);
          return (
            !starterLines.has(fingerprint) &&
            !publicText.has(fingerprint) &&
            !published.includes(` ${fingerprint} `) &&
            !/^\s*#\s*should fail:/.test(line)
          );
        })
        .join("\n");
      add(own, `solution for ${q.id}`);
    }
  }
  return [...found].map(([text, why]) => ({ text, why }));
}
