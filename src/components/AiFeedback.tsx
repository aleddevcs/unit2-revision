// "Get AI feedback": the learner copies a ready-made prompt into an AI tool, then pastes the reply back to keep it.
// Nothing is sent anywhere by the site.
import { useId, useRef, useState } from "react";
import type { CheckOutcome } from "../checker/checks";
import type { Question } from "../content/types";
import { buildPrompt } from "../feedback/prompt";

interface Props {
  question: Question;
  template: string;
  /** The learner's current answer. Read when they open the panel or copy, so it's up to date. */
  getAnswer(): string;
  outcomes: CheckOutcome[] | null;
  saved: { text: string; at: string } | null;
  onSave(text: string): void;
}

export function AiFeedback({ question, template, getAnswer, outcomes, saved, onSave }: Props) {
  const [prompt, setPrompt] = useState("");
  const [copied, setCopied] = useState<"yes" | "select" | null>(null);
  const [reply, setReply] = useState(saved?.text ?? "");
  const [savedNote, setSavedNote] = useState(false);
  const promptBox = useRef<HTMLTextAreaElement>(null);
  const preview = useRef<HTMLDetailsElement>(null);
  const id = useId();

  const refresh = () => {
    setPrompt(buildPrompt(template, { question, answer: getAnswer(), outcomes }));
    setCopied(null);
  };

  const copy = async () => {
    const text = buildPrompt(template, { question, answer: getAnswer(), outcomes });
    setPrompt(text);
    try {
      await navigator.clipboard.writeText(text);
      setCopied("yes");
    } catch {
      // Clipboard blocked: show and select the text so Ctrl+C works.
      if (preview.current) preview.current.open = true;
      await new Promise((resolve) => setTimeout(resolve, 0));
      promptBox.current?.focus();
      promptBox.current?.select();
      setCopied("select");
    }
  };

  return (
    <details className="ai-feedback" onToggle={(e) => (e.currentTarget.open ? refresh() : undefined)}>
      <summary>Get AI feedback</summary>
      <p className="warn-box">
        <strong>Don't paste personal information into AI tools</strong>: no names, emails or anything about you. The prompt below only
        has the question and your answer.
      </p>
      <ol className="ai-steps">
        <li>
          <button type="button" onClick={copy}>
            Copy the prompt
          </button>{" "}
          {copied === "yes" && <span role="status">Copied.</span>}
          {copied === "select" && <span role="status">Press Ctrl+C to copy the selected text.</span>}
        </li>
        <li>Paste it into an AI tool your college allows, and send it.</li>
        <li>Paste the reply below and save it, so you can come back to it.</li>
      </ol>
      <details className="ai-prompt-preview" ref={preview}>
        <summary>See the prompt</summary>
        <textarea ref={promptBox} readOnly value={prompt} rows={12} aria-label="The AI-feedback prompt" />
      </details>
      <label htmlFor={`${id}-reply`} className="ai-reply-label">
        The AI's feedback
      </label>
      <textarea
        id={`${id}-reply`}
        value={reply}
        onChange={(e) => {
          setReply(e.target.value);
          setSavedNote(false);
        }}
        rows={8}
        maxLength={20_000}
      />
      <p>
        <button
          type="button"
          onClick={() => {
            onSave(reply);
            setSavedNote(true);
          }}
          disabled={reply.trim() === "" || reply === saved?.text}
        >
          Save feedback
        </button>{" "}
        {savedNote && <span role="status">Saved with your progress.</span>}
        {!savedNote && saved && (
          <span className="small">Last saved {new Date(saved.at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}.</span>
        )}
      </p>
      <p className="small">AI feedback can be wrong. If it disagrees with the checks or your teacher, ask your teacher.</p>
    </details>
  );
}
