import { useEffect, useRef, useState } from "react";

export type ConsoleKind = "out" | "err" | "in" | "info";
export interface ConsoleChunk {
  kind: ConsoleKind;
  text: string;
}

const MAX_CHARS = 200_000;

/** Add text, merging with the previous chunk of the same kind, and keep the console to a sensible size. */
export function appendChunk(chunks: ConsoleChunk[], kind: ConsoleKind, text: string): ConsoleChunk[] {
  const next = chunks.slice();
  const last = next[next.length - 1];
  if (last && last.kind === kind) next[next.length - 1] = { kind, text: last.text + text };
  else next.push({ kind, text });
  let total = next.reduce((sum, chunk) => sum + chunk.text.length, 0);
  while (total > MAX_CHARS && next.length > 1) total -= next.shift()!.text.length;
  return next;
}

interface Props {
  chunks: ConsoleChunk[];
  /** When set, the program is waiting for a line of input. */
  onSubmitInput: ((line: string) => void) | null;
}

export function Console({ chunks, onSubmitInput }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const inputBox = useRef<HTMLInputElement>(null);
  const [line, setLine] = useState("");

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [chunks, onSubmitInput]);

  useEffect(() => {
    if (onSubmitInput) inputBox.current?.focus();
  }, [onSubmitInput]);

  return (
    <div className="console" ref={scroller}>
      <pre role="log" aria-label="Program output" aria-live="polite">
        {chunks.map((chunk, index) => (
          <span key={index} className={`console-${chunk.kind}`}>
            {chunk.text}
          </span>
        ))}
      </pre>
      {onSubmitInput && (
        <form
          className="console-input"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmitInput(line);
            setLine("");
          }}
        >
          <label htmlFor="console-input">Your input</label>
          <input
            id="console-input"
            ref={inputBox}
            value={line}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => setLine(event.target.value)}
          />
          <button type="submit">Enter</button>
        </form>
      )}
    </div>
  );
}
