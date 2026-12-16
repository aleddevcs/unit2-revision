// Reorder (Parsons) steps: put the given lines in order, set their indentation, and leave out lines that don't belong.
// Works with buttons, with the keyboard (Alt + arrow keys on a line) and by dragging with the mouse.
import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent } from "react";

const INDENT = "    ";
const MAX_INDENT = 6;

export interface Piece {
  key: number;
  text: string;
  indent: number;
}

export interface Arrangement {
  used: Piece[];
  unused: Piece[];
}

/** The starting layout: every line in the program, in the shuffled order, not indented (unless indentation is given). */
export function initialArrangement(pieces: string[]): Arrangement {
  return {
    used: pieces.map((line, key) => ({ key, text: line.trimStart(), indent: (line.length - line.trimStart().length) / 4 })),
    unused: [],
  };
}

/** The program the lines make. */
export function arrangementCode(arrangement: Arrangement): string {
  return arrangement.used.map((p) => `${INDENT.repeat(p.indent)}${p.text}`).join("\n") + "\n";
}

/** Rebuild an arrangement from saved code. Returns null if the code doesn't match the pieces (e.g. the question changed). */
export function arrangementFromCode(pieces: string[], code: string): Arrangement | null {
  const available = initialArrangement(pieces).used;
  const used: Piece[] = [];
  for (const line of code.replace(/\r\n?/g, "\n").split("\n")) {
    if (line.trim() === "") continue;
    const index = available.findIndex((p) => p.text === line.trim());
    if (index === -1) return null;
    const [piece] = available.splice(index, 1);
    used.push({ ...piece, indent: Math.min(MAX_INDENT, Math.floor((line.length - line.trimStart().length) / 4)) });
  }
  return { used, unused: available };
}

interface Props {
  pieces: string[];
  /** "learner": learners set indentation; "given": lines keep the indentation they come with. */
  indentMode: "learner" | "given";
  initialCode: string | null;
  onChange(code: string): void;
  /** Changes when the learner presses Start again. */
  resetKey: number;
}

export function ReorderEditor({ pieces, indentMode, initialCode, onChange, resetKey }: Props) {
  const start = () => (initialCode && arrangementFromCode(pieces, initialCode)) || initialArrangement(pieces);
  const [arrangement, setArrangement] = useState<Arrangement>(start);
  const [announce, setAnnounce] = useState("");
  const [dragKey, setDragKey] = useState<number | null>(null);
  const focusKey = useRef<number | null>(null);
  const rows = useRef(new Map<number, HTMLLIElement>());
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const fresh = initialArrangement(pieces);
    setArrangement(fresh);
    onChange(arrangementCode(fresh));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  useEffect(() => {
    if (focusKey.current !== null) rows.current.get(focusKey.current)?.focus();
    focusKey.current = null;
  });

  const update = (next: Arrangement, message: string, keepFocusOn?: number) => {
    setArrangement(next);
    setAnnounce(message);
    if (keepFocusOn !== undefined) focusKey.current = keepFocusOn;
    onChange(arrangementCode(next));
  };

  const move = (key: number, by: number) => {
    const used = [...arrangement.used];
    const from = used.findIndex((p) => p.key === key);
    const to = from + by;
    if (from < 0 || to < 0 || to >= used.length) return;
    const [piece] = used.splice(from, 1);
    used.splice(to, 0, piece);
    update({ ...arrangement, used }, `Moved to line ${to + 1} of ${used.length}.`, key);
  };

  const indent = (key: number, by: number) => {
    if (indentMode !== "learner") return;
    const used = arrangement.used.map((p) => (p.key === key ? { ...p, indent: Math.max(0, Math.min(MAX_INDENT, p.indent + by)) } : p));
    const level = used.find((p) => p.key === key)!.indent;
    update({ ...arrangement, used }, level === 0 ? "Not indented." : `Indented ${level} level${level === 1 ? "" : "s"}.`, key);
  };

  const leaveOut = (key: number) => {
    const piece = arrangement.used.find((p) => p.key === key)!;
    update({ used: arrangement.used.filter((p) => p.key !== key), unused: [...arrangement.unused, { ...piece, indent: 0 }] }, "Left out. It's in the list below.");
  };

  const putBack = (key: number) => {
    const piece = arrangement.unused.find((p) => p.key === key)!;
    update({ used: [...arrangement.used, piece], unused: arrangement.unused.filter((p) => p.key !== key) }, "Put back, at the end of your program.", key);
  };

  const onKey = (event: KeyboardEvent<HTMLLIElement>, key: number, index: number) => {
    if (event.altKey && event.key === "ArrowUp") move(key, -1);
    else if (event.altKey && event.key === "ArrowDown") move(key, 1);
    else if (event.altKey && event.key === "ArrowRight") indent(key, 1);
    else if (event.altKey && event.key === "ArrowLeft") indent(key, -1);
    else if (event.key === "ArrowUp") rows.current.get(arrangement.used[index - 1]?.key)?.focus();
    else if (event.key === "ArrowDown") rows.current.get(arrangement.used[index + 1]?.key)?.focus();
    else return;
    event.preventDefault();
  };

  const onDrop = (event: DragEvent, targetKey: number) => {
    event.preventDefault();
    if (dragKey === null || dragKey === targetKey) return;
    const used = [...arrangement.used];
    const from = used.findIndex((p) => p.key === dragKey);
    const to = used.findIndex((p) => p.key === targetKey);
    if (from < 0 || to < 0) return;
    const [piece] = used.splice(from, 1);
    used.splice(to, 0, piece);
    update({ ...arrangement, used }, `Moved to line ${to + 1} of ${used.length}.`);
    setDragKey(null);
  };

  return (
    <div className="reorder">
      <p className="small" id="reorder-help">
        Put the lines in order{indentMode === "learner" ? " and set their indentation" : ""}. Use the buttons, or select a line and press{" "}
        <kbd>Alt</kbd>+<kbd>↑</kbd>/<kbd>↓</kbd> to move it{indentMode === "learner" && (
          <>
            {" "}
            and <kbd>Alt</kbd>+<kbd>←</kbd>/<kbd>→</kbd> to indent it
          </>
        )}
        . You can also drag lines with the mouse.
      </p>
      <ol className="reorder-lines" aria-label="Your program" aria-describedby="reorder-help">
        {arrangement.used.map((piece, index) => (
          <li
            key={piece.key}
            ref={(el) => {
              if (el) rows.current.set(piece.key, el);
              else rows.current.delete(piece.key);
            }}
            tabIndex={0}
            draggable
            onDragStart={() => setDragKey(piece.key)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => onDrop(e, piece.key)}
            onKeyDown={(e) => onKey(e, piece.key, index)}
            className={dragKey === piece.key ? "dragging" : undefined}
            aria-label={`Line ${index + 1}${piece.indent ? `, indented ${piece.indent}` : ""}: ${piece.text}`}
          >
            <span className="line-number" aria-hidden="true">
              {index + 1}
            </span>
            <code className="line-text" style={{ paddingLeft: `${piece.indent * 2}em` }}>
              {piece.text}
            </code>
            <span className="line-buttons">
              <button type="button" onClick={() => move(piece.key, -1)} disabled={index === 0} aria-label="Move up" title="Move up">
                ↑
              </button>
              <button
                type="button"
                onClick={() => move(piece.key, 1)}
                disabled={index === arrangement.used.length - 1}
                aria-label="Move down"
                title="Move down"
              >
                ↓
              </button>
              {indentMode === "learner" && (
                <>
                  <button type="button" onClick={() => indent(piece.key, -1)} disabled={piece.indent === 0} aria-label="Indent less" title="Indent less">
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => indent(piece.key, 1)}
                    disabled={piece.indent === MAX_INDENT}
                    aria-label="Indent more"
                    title="Indent more"
                  >
                    →
                  </button>
                </>
              )}
              <button type="button" className="secondary" onClick={() => leaveOut(piece.key)} title="This line doesn't belong">
                Leave out
              </button>
            </span>
          </li>
        ))}
      </ol>
      {arrangement.unused.length > 0 && (
        <>
          <h3 className="reorder-unused-heading">Lines you've left out</h3>
          <ul className="reorder-lines unused" aria-label="Lines left out">
            {arrangement.unused.map((piece) => (
              <li key={piece.key}>
                <code className="line-text">{piece.text}</code>
                <span className="line-buttons">
                  <button type="button" className="secondary" onClick={() => putBack(piece.key)}>
                    Put back
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="visually-hidden" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
