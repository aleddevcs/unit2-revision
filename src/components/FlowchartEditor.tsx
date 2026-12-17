// The drag-and-drop flowchart builder. Everything also works from the keyboard:
// - the Add buttons put a new shape under the selected one and join them with an arrow,
// - Tab moves between shapes, the arrow keys move the selected shape (Shift for bigger steps), Delete removes it,
// - the panel above the canvas edits the selected shape's text and where its arrows go.
// With a mouse: drag a shape to move it, and drag from the dot under a shape onto another shape to join them.
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { KIND_NAMES, chartText, shapeName, type Chart, type Shape, type ShapeKind } from "../flowchart/chart";

const GRID = 10;
const SIZES: Record<ShapeKind, { w: number; h: number }> = {
  start: { w: 130, h: 46 },
  stop: { w: 130, h: 46 },
  io: { w: 190, h: 56 },
  process: { w: 180, h: 56 },
  decision: { w: 210, h: 96 },
};
const PLACEHOLDERS: Record<ShapeKind, string> = {
  start: "Start",
  stop: "Stop",
  io: 'input searchName\nor: output "Not Found"',
  process: "set i = 0\nor: total = total + price",
  decision: "names[i] = searchName?",
};
const ADD_ORDER: ShapeKind[] = ["start", "io", "process", "decision", "stop"];

type Branch = "next" | "yes" | "no";
type Box = { x: number; y: number; w: number; h: number };

const box = (s: Shape): Box => ({ x: s.x, y: s.y, ...SIZES[s.kind] });
const snap = (n: number) => Math.max(0, Math.round(n / GRID) * GRID);

function newId(chart: Chart): string {
  let n = chart.shapes.length + 1;
  const ids = new Set(chart.shapes.map((s) => s.id));
  while (ids.has(`s${n}`)) n++;
  return `s${n}`;
}

/** Wrap a shape's text to fit it: at most a few lines, cut short with … */
function wrap(text: string, kind: ShapeKind): string[] {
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
function exitPoint(s: Shape, branch: Branch): { x: number; y: number; dir: "down" | "right" } {
  const b = box(s);
  if (branch === "no") return { x: b.x + b.w, y: b.y + b.h / 2, dir: "right" };
  return { x: b.x + b.w / 2, y: b.y + b.h, dir: "down" };
}

/** A right-angled path for an arrow, going round the side when it has to loop back up. */
function arrowPath(from: Shape, branch: Branch, to: Shape, lane: number): string {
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

function ShapeOutline({ s }: { s: Shape }) {
  const { x, y, w, h } = box(s);
  switch (s.kind) {
    case "start":
    case "stop":
      return <rect x={x} y={y} width={w} height={h} rx={h / 2} />;
    case "process":
      return <rect x={x} y={y} width={w} height={h} />;
    case "io":
      return <polygon points={`${x + 16},${y} ${x + w},${y} ${x + w - 16},${y + h} ${x},${y + h}`} />;
    case "decision":
      return <polygon points={`${x + w / 2},${y} ${x + w},${y + h / 2} ${x + w / 2},${y + h} ${x},${y + h / 2}`} />;
  }
}

interface Props {
  chart: Chart;
  onChange: (chart: Chart) => void;
  /** A shape to show in red, e.g. where a run went wrong. */
  problemShape?: string | null;
  label: string;
}

export function FlowchartEditor({ chart, onChange, problemShape, label }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [history, setHistory] = useState<Chart[]>([]);
  const [linking, setLinking] = useState<{ from: string; branch: Branch; x: number; y: number } | null>(null);
  const [announce, setAnnounce] = useState("");
  const drag = useRef<{ id: string; px: number; py: number; x: number; y: number; moved: boolean } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const shapeRefs = useRef(new Map<string, SVGGElement>());
  const latest = useRef(chart);
  latest.current = chart;

  const byId = new Map(chart.shapes.map((s) => [s.id, s]));
  const current = selected ? byId.get(selected) ?? null : null;
  useEffect(() => {
    if (selected && !byId.has(selected)) setSelected(null);
  });

  /** Change the chart. Pass remember: false while dragging, so one drag is one undo step. */
  const commit = (next: Chart, remember = true) => {
    if (remember) setHistory((h) => [...h.slice(-49), latest.current]);
    latest.current = next;
    onChange(next);
  };
  const update = (id: string, change: Partial<Shape>, remember = true) =>
    commit({ shapes: latest.current.shapes.map((s) => (s.id === id ? { ...s, ...change } : s)) }, remember);

  const undo = () => {
    const previous = history[history.length - 1];
    if (!previous) return;
    setHistory((h) => h.slice(0, -1));
    latest.current = previous;
    onChange(previous);
    setAnnounce("Undone.");
  };

  const add = (kind: ShapeKind) => {
    const shapes = latest.current.shapes;
    const id = newId(latest.current);
    const from = current;
    const lowest = shapes.reduce((m, s) => Math.max(m, s.y + SIZES[s.kind].h), 0);
    const fromBox = from ? box(from) : null;
    const size = SIZES[kind];
    // A decision's No branch goes out to the right; everything else goes underneath.
    const toTheRight = from?.kind === "decision" && !!from.yes && !from.no;
    let x = !fromBox ? 40 : toTheRight ? snap(fromBox.x + fromBox.w + 40) : snap(fromBox.x + fromBox.w / 2 - size.w / 2);
    let y = !fromBox ? snap(shapes.length ? lowest + 40 : 20) : toTheRight ? snap(fromBox.y + fromBox.h / 2 - size.h / 2) : snap(fromBox.y + fromBox.h + 40);
    // Don't land on top of another shape.
    const overlaps = () =>
      shapes.some((s) => {
        const b = box(s);
        return x < b.x + b.w + 10 && x + size.w + 10 > b.x && y < b.y + b.h + 10 && y + size.h + 10 > b.y;
      });
    for (let tries = 0; overlaps() && tries < 40; tries++) {
      if (toTheRight) x += 40;
      else y += 40;
    }
    const shape: Shape = { id, kind, text: kind === "start" ? "Start" : kind === "stop" ? "Stop" : "", x, y, ...(kind === "decision" ? { yes: null, no: null } : { next: null }) };
    // Join the selected shape to the new one, if it has a free arrow.
    let joined = "";
    const next = shapes.map((s) => {
      if (!from || s.id !== from.id) return s;
      if (s.kind === "decision") {
        if (!s.yes) return (joined = " Its Yes arrow joins it."), { ...s, yes: id };
        if (!s.no) return (joined = " Its No arrow joins it."), { ...s, no: id };
        return s;
      }
      if (s.kind !== "stop" && !s.next) return (joined = " An arrow joins it."), { ...s, next: id };
      return s;
    });
    commit({ shapes: [...next, shape] });
    setSelected(id);
    setAnnounce(`Added a ${KIND_NAMES[kind]} shape${from ? ` under ${shapeName(from)}` : ""}.${joined}`);
    if (kind !== "start" && kind !== "stop") setTimeout(() => textRef.current?.focus(), 0);
  };

  const remove = (id: string) => {
    const gone = byId.get(id);
    commit({
      shapes: latest.current.shapes
        .filter((s) => s.id !== id)
        .map((s) => ({ ...s, ...(s.next === id ? { next: null } : {}), ...(s.yes === id ? { yes: null } : {}), ...(s.no === id ? { no: null } : {}) })),
    });
    setSelected(null);
    if (gone) setAnnounce(`Deleted ${shapeName(gone)}.`);
  };

  const onShapeKey = (e: ReactKeyboardEvent, s: Shape) => {
    const step = e.shiftKey ? 50 : GRID;
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[e.key]) {
      e.preventDefault();
      setSelected(s.id);
      update(s.id, { x: snap(s.x + moves[e.key][0]), y: snap(s.y + moves[e.key][1]) });
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      remove(s.id);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSelected(s.id);
      setTimeout(() => textRef.current?.focus(), 0);
    }
  };

  const svgPoint = (e: { clientX: number; clientY: number }) => {
    const r = svgRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const onShapeDown = (e: ReactPointerEvent, s: Shape) => {
    if (e.button !== 0) return;
    e.preventDefault();
    setSelected(s.id);
    shapeRefs.current.get(s.id)?.focus({ preventScroll: true });
    drag.current = { id: s.id, px: e.clientX, py: e.clientY, x: s.x, y: s.y, moved: false };
  };
  const onHandleDown = (e: ReactPointerEvent, s: Shape, branch: Branch) => {
    e.stopPropagation();
    e.preventDefault();
    setSelected(s.id);
    setLinking({ from: s.id, branch, ...svgPoint(e) });
  };

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = drag.current;
      if (d) {
        const dx = e.clientX - d.px;
        const dy = e.clientY - d.py;
        if (!d.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
        if (!d.moved) setHistory((h) => [...h.slice(-49), latest.current]);
        d.moved = true;
        update(d.id, { x: snap(d.x + dx), y: snap(d.y + dy) }, false);
      } else if (linking) {
        setLinking({ ...linking, ...svgPoint(e) });
      }
    };
    const up = (e: PointerEvent) => {
      drag.current = null;
      if (!linking) return;
      const p = svgPoint(e);
      const target = latest.current.shapes.find((s) => {
        const b = box(s);
        return s.id !== linking.from && p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
      });
      if (target && target.kind !== "start") {
        update(linking.from, { [linking.branch]: target.id });
        const from = latest.current.shapes.find((s) => s.id === linking.from);
        if (from) setAnnounce(`Joined ${shapeName(from)} to ${shapeName(target)}.`);
      }
      setLinking(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  });

  const width = Math.max(560, ...chart.shapes.map((s) => s.x + SIZES[s.kind].w + 120));
  const height = Math.max(420, ...chart.shapes.map((s) => s.y + SIZES[s.kind].h + 80));
  const linkTargets = chart.shapes.filter((s) => s.kind !== "start" && s.id !== current?.id);
  const numbered = new Map(chart.shapes.map((s, i) => [s.id, i + 1]));
  const optionName = (s: Shape) => `${numbered.get(s.id)}. ${KIND_NAMES[s.kind]}: ${s.text.trim().replace(/\s+/g, " ") || "(empty)"}`;

  let lane = 0;
  const arrows = chart.shapes.flatMap((s) =>
    (s.kind === "decision" ? (["yes", "no"] as const) : s.kind === "stop" ? [] : (["next"] as const)).flatMap((branch) => {
      const to = s[branch] ? byId.get(s[branch]!) : undefined;
      if (!to) return [];
      const back = box(to).y < box(s).y + box(s).h + 16;
      const d = arrowPath(s, branch, to, back ? lane++ : 0);
      const p = exitPoint(s, branch);
      return [
        <g key={`${s.id}-${branch}`} className="fc-arrow">
          <path d={d} markerEnd="url(#fc-head)" />
          {branch !== "next" && (
            <text x={branch === "yes" ? p.x + 6 : p.x + 4} y={branch === "yes" ? p.y + 14 : p.y - 6} className="fc-branch">
              {branch === "yes" ? "Yes" : "No"}
            </text>
          )}
        </g>,
      ];
    }),
  );

  return (
    <div
      className="flowchart-editor"
      onKeyDown={(e) => {
        const typing = e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement;
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !typing) {
          e.preventDefault();
          undo();
        }
      }}
    >
      <div className="fc-toolbar" role="toolbar" aria-label="Add a shape">
        <span className="small">Add:</span>
        {ADD_ORDER.map((kind) => (
          <button key={kind} type="button" className={`secondary fc-add fc-add-${kind}`} onClick={() => add(kind)}>
            {KIND_NAMES[kind]}
          </button>
        ))}
        <button type="button" className="secondary" onClick={undo} disabled={history.length === 0}>
          Undo
        </button>
      </div>

      <div className="fc-panel" aria-label="Selected shape">
        {current ? (
          <>
            <label className="fc-text">
              <span>
                {KIND_NAMES[current.kind]} shape {numbered.get(current.id)}
              </span>
              {current.kind === "start" || current.kind === "stop" ? (
                <input value={current.text} onChange={(e) => update(current.id, { text: e.target.value })} placeholder={PLACEHOLDERS[current.kind]} />
              ) : (
                <textarea
                  ref={textRef}
                  rows={current.kind === "process" ? 3 : 2}
                  value={current.text}
                  spellCheck={false}
                  placeholder={PLACEHOLDERS[current.kind]}
                  onChange={(e) => update(current.id, { text: e.target.value })}
                />
              )}
            </label>
            <div className="fc-links">
              {(current.kind === "decision" ? (["yes", "no"] as const) : current.kind === "stop" ? [] : (["next"] as const)).map((branch) => (
                <label key={branch}>
                  {branch === "next" ? "Arrow goes to" : branch === "yes" ? "Yes goes to" : "No goes to"}
                  <select value={current[branch] ?? ""} onChange={(e) => update(current.id, { [branch]: e.target.value || null })}>
                    <option value="">(no arrow yet)</option>
                    {linkTargets.map((s) => (
                      <option key={s.id} value={s.id}>
                        {optionName(s)}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <button type="button" className="secondary" onClick={() => remove(current.id)}>
                Delete shape
              </button>
            </div>
          </>
        ) : (
          <p className="small">
            {chart.shapes.length === 0
              ? "Start with a Start shape. Each shape you add goes under the selected one, joined by an arrow."
              : "Click a shape (or Tab to it) to write in it and choose where its arrows go."}
          </p>
        )}
      </div>

      <div className="fc-canvas">
        <svg
          ref={svgRef}
          width={width}
          height={height}
          role="group"
          aria-label={label}
          onPointerDown={(e) => {
            if (e.target === svgRef.current) setSelected(null);
          }}
        >
          <defs>
            <marker id="fc-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" />
            </marker>
          </defs>
          {arrows}
          {chart.shapes.map((s) => {
            const b = box(s);
            const lines = wrap(s.text, s.kind);
            const handles: Branch[] = s.kind === "decision" ? ["yes", "no"] : s.kind === "stop" ? [] : ["next"];
            return (
              <g
                key={s.id}
                ref={(el) => {
                  if (el) shapeRefs.current.set(s.id, el);
                  else shapeRefs.current.delete(s.id);
                }}
                className={`fc-shape fc-${s.kind}${selected === s.id ? " selected" : ""}${problemShape === s.id ? " problem" : ""}`}
                tabIndex={0}
                role="button"
                aria-pressed={selected === s.id}
                aria-label={`Shape ${numbered.get(s.id)}, ${KIND_NAMES[s.kind]}: ${s.text.trim() || "empty"}${problemShape === s.id ? ". The problem is here." : ""}`}
                onPointerDown={(e) => onShapeDown(e, s)}
                onFocus={() => setSelected(s.id)}
                onKeyDown={(e) => onShapeKey(e, s)}
              >
                <ShapeOutline s={s} />
                <text x={b.x + b.w / 2} y={b.y + b.h / 2 - ((lines.length - 1) * 16) / 2} textAnchor="middle" dominantBaseline="middle">
                  {lines.map((line, i) => (
                    <tspan key={i} x={b.x + b.w / 2} dy={i === 0 ? 0 : 16} className={s.text.trim() || s.kind === "start" || s.kind === "stop" ? "" : "fc-empty"}>
                      {line || "(write in me)"}
                    </tspan>
                  ))}
                </text>
                {handles.map((branch) => {
                  const p = exitPoint(s, branch);
                  return (
                    <circle
                      key={branch}
                      className={`fc-handle fc-handle-${branch}`}
                      cx={p.x}
                      cy={p.y}
                      r={7}
                      onPointerDown={(e) => onHandleDown(e, s, branch)}
                      aria-hidden="true"
                    >
                      <title>Drag from here to another shape to add {branch === "next" ? "an arrow" : `the ${branch === "yes" ? "Yes" : "No"} arrow`}</title>
                    </circle>
                  );
                })}
              </g>
            );
          })}
          {linking &&
            (() => {
              const from = byId.get(linking.from);
              if (!from) return null;
              const p = exitPoint(from, linking.branch);
              return <line className="fc-linking" x1={p.x} y1={p.y} x2={linking.x} y2={linking.y} markerEnd="url(#fc-head)" />;
            })()}
        </svg>
      </div>
      <p className="visually-hidden" role="status">
        {announce}
      </p>
      <details className="fc-as-text">
        <summary>Your chart as text</summary>
        <pre>{chartText(chart) || "(empty)"}</pre>
      </details>
    </div>
  );
}
