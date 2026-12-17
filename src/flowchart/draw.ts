// Where flowchart shapes and arrows go, shared by the builder and by the picture in the Word download.
import { KIND_NAMES, type Chart, type Shape, type ShapeKind } from "./chart";

export type Branch = "next" | "yes" | "no";
export type Box = { x: number; y: number; w: number; h: number };

export const SIZES: Record<ShapeKind, { w: number; h: number }> = {
  start: { w: 130, h: 46 },
  stop: { w: 130, h: 46 },
  io: { w: 190, h: 56 },
  process: { w: 180, h: 56 },
  decision: { w: 210, h: 96 },
};

export const box = (s: Shape): Box => ({ x: s.x, y: s.y, ...SIZES[s.kind] });

/** The arrows that leave a shape. */
export const branches = (s: Shape): Branch[] => (s.kind === "decision" ? ["yes", "no"] : s.kind === "stop" ? [] : ["next"]);

/** Wrap a shape's text to fit it: at most a few lines, cut short with … */
export function wrap(text: string, kind: ShapeKind): string[] {
  const width = kind === "decision" ? 20 : kind === "start" || kind === "stop" ? 14 : 24;
  const most = kind === "decision" ? 3 : 2;
  const lines: string[] = [];
  for (const para of (text.trim() || (kind === "start" || kind === "stop" ? KIND_NAMES[kind] : "")).split("\n")) {
    let line = "";
    for (const word of para.split(/\s+/).filter(Boolean)) {
      if (line && (line + " " + word).length > width) {
        lines.push(line);
        line = word;
      } else line = line ? `${line} ${word}` : word;
    }
    lines.push(line);
  }
  if (lines.length > most) return [...lines.slice(0, most - 1), `${lines[most - 1]}…`];
  return lines.map((l) => (l.length > width + 6 ? `${l.slice(0, width + 4)}…` : l));
}

/** Where an arrow leaves a shape, and which way it's heading. */
export function exitPoint(s: Shape, branch: Branch): { x: number; y: number; dir: "down" | "right" } {
  const b = box(s);
  if (branch === "no") return { x: b.x + b.w, y: b.y + b.h / 2, dir: "right" };
  return { x: b.x + b.w / 2, y: b.y + b.h, dir: "down" };
}

/** A right-angled path for an arrow, going round the side when it has to loop back up. */
export function arrowPath(from: Shape, branch: Branch, to: Shape, lane: number): string {
  const p = exitPoint(from, branch);
  const t = box(to);
  const tx = t.x + t.w / 2;
  const side = Math.max(box(from).x + box(from).w, t.x + t.w) + 24 + lane * 10;
  if (p.dir === "down") {
    if (t.y >= p.y + 16) {
      if (Math.abs(tx - p.x) < 2) return `M${p.x},${p.y} V${t.y}`;
      // Turn just above the target, so the arrow comes down beside any shapes in between, not through them.
      const mid = Math.max(p.y + (t.y - p.y) / 2, t.y - 20);
      return `M${p.x},${p.y} V${mid} H${tx} V${t.y}`;
    }
    return `M${p.x},${p.y} V${p.y + 14} H${side} V${t.y + t.h / 2} H${t.x + t.w}`;
  }
  if (t.x >= p.x + 16) {
    if (t.y >= p.y) return `M${p.x},${p.y} H${tx} V${t.y}`;
    return `M${p.x},${p.y} H${tx} V${t.y + t.h}`;
  }
  return `M${p.x},${p.y} H${side} V${t.y + t.h / 2} H${t.x + t.w}`;
}

/** Every arrow in the chart, with the lanes that keep loop-back arrows apart. */
export function arrows(chart: Chart): { from: Shape; branch: Branch; to: Shape; d: string }[] {
  const byId = new Map(chart.shapes.map((s) => [s.id, s]));
  let lane = 0;
  return chart.shapes.flatMap((s) =>
    branches(s).flatMap((branch) => {
      const to = s[branch] ? byId.get(s[branch]!) : undefined;
      if (!to) return [];
      const back = box(to).y < box(s).y + box(s).h + 16;
      return [{ from: s, branch, to, d: arrowPath(s, branch, to, back ? lane++ : 0) }];
    }),
  );
}

export function outlinePoints(s: Shape): { rect: { rx: number } | null; points: string | null } {
  const { x, y, w, h } = box(s);
  switch (s.kind) {
    case "start":
    case "stop":
      return { rect: { rx: h / 2 }, points: null };
    case "process":
      return { rect: { rx: 0 }, points: null };
    case "io":
      return { rect: null, points: `${x + 16},${y} ${x + w},${y} ${x + w - 16},${y + h} ${x},${y + h}` };
    case "decision":
      return { rect: null, points: `${x + w / 2},${y} ${x + w},${y + h / 2} ${x + w / 2},${y + h} ${x},${y + h / 2}` };
  }
}

/** The extent of the chart, for sizing a picture of it. */
export function extent(chart: Chart): { width: number; height: number } {
  const right = Math.max(0, ...chart.shapes.map((s) => s.x + SIZES[s.kind].w));
  const bottom = Math.max(0, ...chart.shapes.map((s) => s.y + SIZES[s.kind].h));
  // Loop-back arrows go round the right-hand side.
  return { width: right + 60, height: bottom + 20 };
}

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A standalone SVG of the chart, black on white, for the Word download. */
export function chartSvg(chart: Chart): string {
  const { width, height } = extent(chart);
  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `<rect width="100%" height="100%" fill="#ffffff"/>`,
    `<defs><marker id="h" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#000"/></marker></defs>`,
  ];
  for (const a of arrows(chart)) {
    parts.push(`<path d="${a.d}" fill="none" stroke="#000" stroke-width="2" marker-end="url(#h)"/>`);
    if (a.branch !== "next") {
      const p = exitPoint(a.from, a.branch);
      const [x, y] = a.branch === "yes" ? [p.x + 6, p.y + 14] : [p.x + 4, p.y - 6];
      parts.push(`<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-size="12" font-weight="bold">${a.branch === "yes" ? "Yes" : "No"}</text>`);
    }
  }
  for (const s of chart.shapes) {
    const b = box(s);
    const o = outlinePoints(s);
    const style = `fill="#ffffff" stroke="#000" stroke-width="2"`;
    parts.push(o.rect ? `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${o.rect.rx}" ${style}/>` : `<polygon points="${o.points}" ${style}/>`);
    const lines = wrap(s.text, s.kind);
    const top = b.y + b.h / 2 - ((lines.length - 1) * 16) / 2;
    lines.forEach((line, i) => {
      parts.push(
        `<text x="${b.x + b.w / 2}" y="${top + i * 16}" text-anchor="middle" dominant-baseline="middle" font-family="Consolas, 'Courier New', monospace" font-size="13">${escape(line)}</text>`,
      );
    });
  }
  parts.push("</svg>");
  return parts.join("");
}
