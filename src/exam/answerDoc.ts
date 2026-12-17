// Learners' Section A answers as a Word document: each question in full, then their answer.
// Runs in the browser (it reads the question's HTML with DOMParser and draws flowcharts on a canvas).
import type { AnswerState } from "../checker/answers";
import type { Question } from "../content/types";
import { chartText } from "../flowchart/chart";
import { chartSvg, extent } from "../flowchart/draw";
import { makeDocx, type Block } from "./docx";

/** The question's text (rendered Markdown) as Word blocks. */
export function htmlToBlocks(html: string): Block[] {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
  const blocks: Block[] = [];
  const text = (el: Element) => (el.textContent ?? "").replace(/\s+/g, " ").trim();
  for (const el of Array.from(doc.body.firstElementChild?.children ?? [])) {
    const tag = el.tagName.toLowerCase();
    if (/^h[1-6]$/.test(tag)) blocks.push({ t: "para", text: text(el), bold: true });
    else if (tag === "pre") blocks.push({ t: "para", text: (el.textContent ?? "").replace(/\n$/, ""), mono: true });
    else if (tag === "table") {
      const rows = Array.from(el.querySelectorAll("tr")).map((tr) => Array.from(tr.children).map((cell) => text(cell)));
      blocks.push({ t: "table", rows, header: el.querySelector("thead") !== null });
    } else if (tag === "ul" || tag === "ol") {
      Array.from(el.children).forEach((li, i) => blocks.push({ t: "para", text: `${tag === "ol" ? `${i + 1}.` : "•"} ${text(li)}` }));
    } else if (tag === "blockquote") blocks.push({ t: "para", text: text(el), italic: true });
    else if (text(el)) blocks.push({ t: "para", text: text(el) });
  }
  return blocks;
}

/** A flowchart as a PNG, drawn at twice its size so it stays sharp when printed. */
export async function chartPng(svg: string, width: number, height: number): Promise<Uint8Array> {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = width * 2;
  canvas.height = height * 2;
  const context = canvas.getContext("2d")!;
  context.scale(2, 2);
  context.drawImage(image, 0, 0, width, height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Couldn't draw the flowchart.");
  return new Uint8Array(await blob.arrayBuffer());
}

const shown = (value: string | string[] | undefined) => (Array.isArray(value) ? value.join(", ") : (value ?? "")).trim();

/** The learner's answer to one question as Word blocks. */
export async function answerBlocks(question: Question, state: AnswerState): Promise<Block[]> {
  const form = question.answerForm;
  if (!form) return [];
  switch (form.kind) {
    case "choice":
      return form.items.flatMap((item, i): Block[] => [
        { t: "para", text: `${form.items.length > 1 ? `${i + 1}. ` : ""}${item.ask}`, bold: true },
        { t: "para", text: shown(state.values[item.id]) || "(no answer)" },
      ]);
    case "gaps":
      return [{ t: "para", mono: true, text: form.text.replace(/\[\[([a-z0-9-]+)\]\]/g, (_, id: string) => `[${shown(state.values[id]) || "…"}]`) }];
    case "grid":
      return [
        {
          t: "table",
          header: true,
          rows: [form.columns, ...form.rows.map((row) => row.map((cell) => (typeof cell === "string" ? cell : shown(state.values[cell.blank]) || "")))],
        },
      ];
    case "written":
      if (form.format === "table") {
        const rows = (state.table ?? []).filter((row) => row.some((cell) => cell.trim()));
        return rows.length ? [{ t: "table", header: true, rows: [form.columns, ...rows] }] : [{ t: "para", text: "(no answer)" }];
      }
      return [{ t: "para", text: state.text?.trim() || "(no answer)" }];
    case "flowchart": {
      const chart = state.chart ?? form.given;
      if (!chart || chart.shapes.length === 0) return [{ t: "para", text: "(no flowchart)" }];
      const { width, height } = extent(chart);
      const png = await chartPng(chartSvg(chart), width, height);
      return [
        { t: "image", png, width, height, alt: "Your flowchart" },
        { t: "para", text: "The flowchart as text:", italic: true },
        { t: "para", text: chartText(chart), mono: true },
      ];
    }
  }
}

export interface DocPart {
  question: Question;
  state: AnswerState;
  /** What the site marked, if it has been marked: "4 of 6 marks", or "self-checked: 3 of 7". */
  marks?: string;
}

export async function answersDocx(title: string, intro: string[], parts: DocPart[]): Promise<Blob> {
  const blocks: Block[] = [{ t: "heading", level: 1, text: title }, ...intro.map((text): Block => ({ t: "para", text }))];
  for (const [index, part] of parts.entries()) {
    blocks.push({ t: "heading", level: 2, text: `Question ${index + 1}: ${part.question.title} [${part.question.marks} marks]` });
    blocks.push(...htmlToBlocks(part.question.promptHtml));
    blocks.push({ t: "heading", level: 3, text: "My answer" });
    blocks.push(...(await answerBlocks(part.question, part.state)));
    if (part.marks) blocks.push({ t: "para", text: part.marks, italic: true });
  }
  const bytes = makeDocx(blocks, title);
  return new Blob([bytes as BlobPart], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
}

export function downloadBlob(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
