// Draws the windows a learner's tkinter program opens, and sends clicks and typing back to Python.
// Layout follows tkinter's grid and pack rules closely enough to look like the IDLE version.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { GuiEvent, GuiLayout, GuiValues, GuiView, GuiWidget } from "../runner/gui";

interface Props {
  view: GuiView;
  /** Null while Python is busy (after a click, before the windows are redrawn). */
  onEvent: ((event: GuiEvent) => void) | null;
}

type Edit = string | number | number[];

export function TkWindows({ view, onEvent }: Props) {
  // What the learner has typed or chosen since Python last drew the windows.
  const [edits, setEdits] = useState<Record<number, Edit>>({});
  useEffect(() => setEdits({}), [view]);

  const send = (event: GuiEvent) => {
    if (!onEvent) return;
    if (event.type === "answer") {
      onEvent(event);
      return;
    }
    onEvent({ ...event, values: edits as GuiValues } as GuiEvent);
  };

  const ctx: RenderContext = {
    disabled: onEvent === null || view.dialog !== null,
    edits,
    setEdit: (id, value) => setEdits((current) => ({ ...current, [id]: value })),
    send,
  };

  return (
    <div className="tk-area" aria-label="Your program's windows">
      {view.windows.map((window) => (
        <section key={window.id} className="tk-window" aria-label={`Window: ${window.title || "tk"}`}>
          <header className="tk-titlebar">
            <span className="tk-title">{window.title || "tk"}</span>
            <button
              type="button"
              className="tk-close"
              aria-label={`Close window ${window.title || "tk"}`}
              disabled={ctx.disabled}
              onClick={() => send({ type: "close", window: window.id })}
            >
              ×
            </button>
          </header>
          <div className="tk-body">{renderContainer(window, ctx)}</div>
        </section>
      ))}
      {view.dialog && <Dialog dialog={view.dialog} enabled={onEvent !== null} onAnswer={(value) => send({ type: "answer", value })} />}
    </div>
  );
}

interface RenderContext {
  disabled: boolean;
  edits: Record<number, Edit>;
  setEdit(id: number, value: Edit): void;
  send(event: GuiEvent): void;
}

// ------------------------------------------------------------------ layout

function renderContainer(container: GuiWidget, ctx: RenderContext): ReactNode {
  const children = container.children ?? [];
  const grid = children.filter((child) => child.layout?.manager === "grid");
  const pack = children.filter((child) => child.layout?.manager === "pack");
  const placed = children.filter((child) => child.layout?.manager === "place");
  return (
    <>
      {grid.length > 0 && <div className="tk-grid">{grid.map((child) => <GridCell key={child.id} widget={child} ctx={ctx} />)}</div>}
      {pack.length > 0 && renderPack(pack, ctx)}
      {placed.length > 0 && <div className="tk-placed">{placed.map((child) => <WidgetView key={child.id} widget={child} ctx={ctx} />)}</div>}
    </>
  );
}

function GridCell({ widget, ctx }: { widget: GuiWidget; ctx: RenderContext }) {
  const layout = widget.layout as Extract<GuiLayout, { manager: "grid" }>;
  const sticky = layout.sticky;
  const horizontal = sticky.includes("e") && sticky.includes("w") ? "stretch" : sticky.includes("w") ? "start" : sticky.includes("e") ? "end" : "center";
  const vertical = sticky.includes("n") && sticky.includes("s") ? "stretch" : sticky.includes("n") ? "start" : sticky.includes("s") ? "end" : "center";
  const style: CSSProperties = {
    gridRow: `${layout.row + 1} / span ${layout.rowspan}`,
    gridColumn: `${layout.column + 1} / span ${layout.columnspan}`,
    justifySelf: horizontal,
    alignSelf: vertical,
  };
  return (
    <div className="tk-cell" style={style}>
      <WidgetView widget={widget} ctx={ctx} />
    </div>
  );
}

/** tkinter's packer: each widget takes a strip off one side of the space that's left. */
function renderPack(children: GuiWidget[], ctx: RenderContext): ReactNode {
  if (children.length === 0) return null;
  const [first, ...rest] = children;
  const layout = first.layout as Extract<GuiLayout, { manager: "pack" }>;
  const side = layout.side;
  const across = side === "top" || side === "bottom" ? "x" : "y";
  const stretch = layout.fill === "both" || layout.fill === across;
  const direction = { top: "column", bottom: "column-reverse", left: "row", right: "row-reverse" }[side] ?? "column";
  return (
    <div className="tk-pack" style={{ flexDirection: direction as CSSProperties["flexDirection"] }}>
      <div className="tk-pack-item" style={{ alignSelf: stretch ? "stretch" : "center", flexGrow: layout.expand ? 1 : 0 }}>
        <WidgetView widget={first} ctx={ctx} />
      </div>
      {rest.length > 0 && <div className="tk-pack-rest">{renderPack(rest, ctx)}</div>}
    </div>
  );
}

// ------------------------------------------------------------------ widgets

function WidgetView({ widget, ctx }: { widget: GuiWidget; ctx: RenderContext }): ReactNode {
  const disabled = ctx.disabled || widget.state === "disabled";
  const width = widget.width ? `${Math.max(widget.width, 2) + 1}ch` : undefined;
  const textValue = (ctx.edits[widget.id] as string | undefined) ?? String(widget.value ?? "");

  switch (widget.type) {
    case "frame":
      return <div className="tk-frame">{renderContainer(widget, ctx)}</div>;
    case "labelframe":
      return (
        <fieldset className="tk-labelframe">
          <legend>{widget.text}</legend>
          {renderContainer(widget, ctx)}
        </fieldset>
      );
    case "label":
      return (
        <span className="tk-label" style={{ minWidth: width }}>
          {widget.text}
        </span>
      );
    case "button":
    case "menubutton":
      return (
        <button type="button" className="tk-button" style={{ minWidth: width }} disabled={disabled} onClick={() => ctx.send({ type: "click", widget: widget.id })}>
          {widget.text || " "}
        </button>
      );
    case "entry":
    case "spinbox":
    case "combobox": {
      const listId = widget.items ? `tk-list-${widget.id}` : undefined;
      return (
        <>
          <input
            className="tk-entry"
            type={widget.show ? "password" : "text"}
            aria-label={widget.label || "Text box"}
            style={{ width: width ?? "21ch" }}
            value={textValue}
            list={listId}
            readOnly={disabled}
            onChange={(e) => ctx.setEdit(widget.id, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && widget.onReturn && !disabled) ctx.send({ type: "key", widget: widget.id, key: "Return" });
            }}
          />
          {listId && (
            <datalist id={listId}>
              {widget.items?.map((item) => <option key={item} value={item} />)}
            </datalist>
          )}
        </>
      );
    }
    case "text":
      return (
        <textarea
          className="tk-text"
          aria-label={widget.label || "Text area"}
          style={{ width: width ?? "80ch", maxWidth: "100%" }}
          rows={widget.height ?? 6}
          value={textValue}
          readOnly={disabled}
          onChange={(e) => ctx.setEdit(widget.id, e.target.value)}
        />
      );
    case "listbox": {
      const selected = (ctx.edits[widget.id] as number[] | undefined) ?? (widget.value as number[] | undefined) ?? [];
      return (
        <select
          className="tk-listbox"
          aria-label="List"
          multiple
          size={Math.max(widget.height ?? 10, 2)}
          style={{ width: width ?? "21ch" }}
          value={selected.map(String)}
          disabled={disabled}
          onChange={(e) => ctx.setEdit(widget.id, [...e.target.selectedOptions].map((option) => Number(option.value)))}
        >
          {widget.items?.map((item, index) => (
            <option key={index} value={index}>
              {item}
            </option>
          ))}
        </select>
      );
    }
    case "checkbutton":
    case "radiobutton":
      return (
        <label className="tk-check">
          <input
            type={widget.type === "checkbutton" ? "checkbox" : "radio"}
            name={widget.group}
            checked={Boolean(widget.value)}
            disabled={disabled}
            onChange={() => ctx.send({ type: "click", widget: widget.id })}
          />{" "}
          {widget.text}
        </label>
      );
    case "scale": {
      const value = (ctx.edits[widget.id] as number | undefined) ?? Number(widget.value ?? 0);
      return (
        <label className="tk-scale">
          <input
            type="range"
            min={widget.min ?? 0}
            max={widget.max ?? 100}
            value={value}
            disabled={disabled}
            onChange={(e) => ctx.setEdit(widget.id, Number(e.target.value))}
          />{" "}
          {value}
        </label>
      );
    }
    case "optionmenu":
      return (
        <select
          className="tk-optionmenu"
          aria-label="Options"
          value={String(widget.value ?? "")}
          disabled={disabled}
          onChange={(e) => ctx.send({ type: "choose", widget: widget.id, value: e.target.value })}
        >
          {widget.items?.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      );
    case "canvas":
      return <div className="tk-canvas">(Drawings on a Canvas aren't shown here. Run this one in IDLE.)</div>;
    default:
      return null; // scrollbars, menus and the like
  }
}

function Dialog({ dialog, enabled, onAnswer }: { dialog: NonNullable<GuiView["dialog"]>; enabled: boolean; onAnswer(value: string | null): void }) {
  const [text, setText] = useState("");
  const first = useRef<HTMLButtonElement | HTMLInputElement | null>(null);
  useEffect(() => first.current?.focus(), [dialog]);
  const icon = { info: "ℹ", warning: "⚠", error: "⛔", question: "?" }[dialog.kind] ?? "";
  return (
    <div className="tk-dialog" role="alertdialog" aria-label={dialog.title || "Message"} aria-describedby="tk-dialog-message">
      <header className="tk-titlebar">
        <span className="tk-title">{dialog.title || "Message"}</span>
      </header>
      <div className="tk-dialog-body">
        {icon && <span className={`tk-icon tk-icon-${dialog.kind}`} aria-hidden="true">{icon}</span>}
        <p id="tk-dialog-message">{dialog.message}</p>
      </div>
      {dialog.input && (
        <input
          ref={(el) => {
            first.current = el;
          }}
          className="tk-entry"
          aria-label={dialog.message || "Answer"}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && enabled && onAnswer(text)}
        />
      )}
      <div className="tk-dialog-buttons">
        {dialog.buttons.map((label, index) => (
          <button
            key={label}
            type="button"
            className="tk-button"
            ref={
              index === 0 && !dialog.input
                ? (el) => {
                    first.current = el;
                  }
                : undefined
            }
            disabled={!enabled}
            onClick={() => onAnswer(dialog.input ? (label === "OK" ? text : null) : label)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
