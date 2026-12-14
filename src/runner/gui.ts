// Windows from the browser tkinter (src/runner/tkinter), and the events the page or a check sends back.

export type GuiLayout =
  | { manager: "grid"; row: number; column: number; rowspan: number; columnspan: number; sticky: string }
  | { manager: "pack"; side: string; fill: string; expand: boolean }
  | { manager: "place" };

export interface GuiWidget {
  id: number;
  /** tk, toplevel, frame, labelframe, label, button, entry, spinbox, combobox, text, listbox, checkbutton, radiobutton, scale, optionmenu, ... */
  type: string;
  layout: GuiLayout | null;
  title?: string;
  text?: string;
  /** Entry/Text: the text. Checkbutton/Radiobutton: ticked. Listbox: selected rows. Scale: number. */
  value?: string | number | boolean | number[];
  /** The label next to an entry box, used by checks to find it. */
  label?: string;
  items?: string[];
  state?: string;
  width?: number;
  height?: number;
  show?: string;
  min?: number;
  max?: number;
  group?: string;
  /** The program reacts to the Enter key in this box. */
  onReturn?: boolean;
  children?: GuiWidget[];
}

export interface GuiDialog {
  kind: string;
  title: string;
  message: string;
  buttons: string[];
  /** simpledialog: the box has a text field. */
  input?: boolean;
}

export interface GuiView {
  windows: GuiWidget[];
  dialog: GuiDialog | null;
}

/** Values the learner has typed or chosen on the page, by widget id, sent with each event. */
export type GuiValues = Record<string, string | number | boolean | number[]>;

export type GuiEvent =
  | { type: "click"; widget: number; values?: GuiValues }
  | { type: "choose"; widget: number; value: string; values?: GuiValues }
  | { type: "key"; widget: number; key: "Return"; values?: GuiValues }
  | { type: "close"; window?: number; values?: GuiValues }
  | { type: "answer"; value: string | null }
  // Check steps, written in content:
  | { type: "click"; button: string }
  | { type: "set"; field: string; value: string }
  | { type: "set"; var: string; value: string };

export interface GuiMessage {
  kind: string;
  title: string;
  message: string;
}

/** What the windows did during a run. */
export interface GuiSummary {
  used: boolean;
  messages: GuiMessage[];
  /** Check steps that couldn't be done, e.g. no button with that label. */
  problems: string[];
  callbackErrors: number;
  /** The windows as they were at the end. */
  view: GuiView | null;
}

/** Find a widget in a view. */
export function walkWidgets(view: GuiView | null, visit: (widget: GuiWidget) => void): void {
  const walk = (widget: GuiWidget) => {
    visit(widget);
    widget.children?.forEach(walk);
  };
  view?.windows.forEach(walk);
}
