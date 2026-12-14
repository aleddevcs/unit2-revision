"""A stand-in for tkinter that runs in the browser.

Real tkinter needs a desktop, so it can't run in the browser. This module has
the same names, so programs written for IDLE run unchanged:

- The page draws each window from a description that mainloop() sends it.
  Clicks and typed text come back as events.
- Checks send the same events without a page ("type C103 into Item ID",
  "click Save").
- Message boxes are recorded so checks can look at them.

Only the parts of tkinter that AS-level programs use are here. Mistakes that
real tkinter reports (an unknown option, mixing grid and pack in one frame,
calling .get() on the None that .grid() returns) are reported the same way.
"""

import json
import re
import traceback

from tkinter.constants import *  # noqa: F401,F403

TkVersion = 8.6
TclVersion = 8.6
wantobjects = 1


class TclError(Exception):
    pass


# ---------------------------------------------------------------- run state


class _State:
    def __init__(self, request=None, need=None, namespace=None, note=None, report_error=None):
        # request(payload_json) -> [status, reply_json]. status: "ok", "need" (replay: no event yet), "end" (no more events)
        self.request = request
        self.need = need  # stop this run because the page must answer first (replay mode)
        self.namespace = namespace if namespace is not None else {}
        self.note = note  # note(text): show a line in check feedback (not program output)
        self.report_error = report_error  # print the current exception the way IDLE would
        self.widgets = {}  # id -> widget
        self.next_id = 1
        self.windows = []  # Tk and Toplevel windows in creation order
        self.default_root = None
        self.messages = []  # message boxes shown, as dicts
        self.problems = []  # check steps that couldn't be carried out
        self.callback_errors = 0
        self.quit = False
        self.loop_ran = False
        self.last_view = None
        self.after_calls = []  # [id, func, args]
        self.next_after = 1


_state = _State()


def _reset(request=None, need=None, namespace=None, note=None, report_error=None):
    """Called by the harness before each run."""
    global _state
    _state = _State(request, need, namespace, note, report_error)
    Variable._count = 0


def _needs_loop():
    """IDLE keeps windows open even without mainloop(), so the harness runs the loop for the program."""
    return not _state.loop_ran and bool(_open_windows())


def _summary():
    """Called by the harness after each run."""
    view = _describe() if _open_windows() else _state.last_view
    return json.dumps(
        {
            "used": bool(_state.windows) or bool(_state.messages) or _state.last_view is not None,
            "messages": _state.messages,
            "problems": _state.problems,
            "callbackErrors": _state.callback_errors,
            "view": view,
        }
    )


def _note(text):
    if _state.note:
        _state.note(text + "\n")


def _problem(text):
    _state.problems.append(text)
    _note("[check] " + text)


def _call(func, *args):
    """Run a callback the way tkinter does: an error is printed and the window carries on."""
    try:
        return func(*args)
    except Exception:
        _state.callback_errors += 1
        if _state.report_error:
            _state.report_error("Exception in Tkinter callback\n")
        else:
            print("Exception in Tkinter callback")
            traceback.print_exc()
        return None


# ---------------------------------------------------------------- variables


class Variable:
    _default = ""
    _count = 0

    def __init__(self, master=None, value=None, name=None):
        Variable._count += 1
        self._name = name or "PY_VAR" + str(Variable._count)
        self._value = self._default if value is None else value
        self._traces = {}

    def __str__(self):
        return self._name

    def set(self, value):
        self._value = value
        for modes, callback in list(self._traces.values()):
            if "write" in modes:
                _call(callback, self._name, "", "write")

    initialize = set

    def get(self):
        return self._value

    def trace_add(self, mode, callback):
        modes = tuple(mode) if isinstance(mode, (list, tuple)) else (mode,)
        name = "trace" + str(len(self._traces) + 1) + self._name
        self._traces[name] = (modes, callback)
        return name

    def trace_remove(self, mode, cbname):
        self._traces.pop(cbname, None)

    def trace_info(self):
        return [(modes, name) for name, (modes, _) in self._traces.items()]

    def trace_variable(self, mode, callback):
        return self.trace_add({"w": "write", "r": "read", "u": "unset"}.get(mode, mode), callback)

    trace = trace_variable

    def trace_vdelete(self, mode, cbname):
        self.trace_remove(mode, cbname)


class StringVar(Variable):
    _default = ""

    def get(self):
        return str(self._value)


class IntVar(Variable):
    _default = 0

    def get(self):
        value = self._value
        try:
            return int(value)
        except (TypeError, ValueError):
            try:
                return int(float(value))
            except (TypeError, ValueError):
                raise TclError('expected floating-point number but got "' + str(value) + '"') from None


class DoubleVar(Variable):
    _default = 0.0

    def get(self):
        try:
            return float(self._value)
        except (TypeError, ValueError):
            raise TclError('expected floating-point number but got "' + str(self._value) + '"') from None


class BooleanVar(Variable):
    _default = False

    def set(self, value):
        Variable.set(self, bool(value) if isinstance(value, (bool, int)) else value)

    def get(self):
        value = self._value
        if isinstance(value, (bool, int)):
            return bool(value)
        text = str(value).strip().lower()
        if text in ("1", "true", "yes", "on", "t", "y"):
            return True
        if text in ("0", "false", "no", "off", "f", "n"):
            return False
        raise TclError('expected boolean value but got "' + str(value) + '"')


# ---------------------------------------------------------------- options

_KNOWN_OPTIONS = frozenset(
    """
    activebackground activeforeground activerelief activestyle anchor autoseparators background bd bg
    bigincrement bitmap blockcursor borderwidth buttonbackground buttoncursor buttondownrelief
    buttonuprelief class closeenough colormap command compound confine container cursor default
    digits direction disabledbackground disabledforeground elementborderwidth endline exportselection
    fg font foreground format from height highlightbackground highlightcolor highlightthickness image
    inactiveselectbackground increment indicatoron insertbackground insertborderwidth insertofftime
    insertontime insertunfocussed insertwidth invalidcommand invcmd jump justify label labelanchor
    labelwidget length listvariable maxundo menu name offrelief offvalue onvalue orient overrelief
    padding padx pady postcommand readonlybackground relief repeatdelay repeatinterval resolution
    sashrelief screen scrollregion selectbackground selectborderwidth selectcolor selectforeground
    selectimage selectmode setgrid show showvalue sliderlength sliderrelief spacing1 spacing2
    spacing3 startline state style tabs tabstyle takefocus tearoff text textvariable tickinterval
    title to tristateimage tristatevalue troughcolor type underline undo use validate
    validatecommand value values variable vcmd visual width wrap wraplength xscrollcommand
    xscrollincrement yscrollcommand yscrollincrement
    """.split()
)


def _option_name(key):
    key = str(key).lstrip("-")
    return key[:-1] if key.endswith("_") else key  # from_ -> from, class_ -> class


# ---------------------------------------------------------------- widgets


class Misc:
    _kind = "widget"

    def _setup(self, master, options):
        self.master = master
        self.children = {}
        self._options = {}
        self._layout = None
        self._bindings = {}
        self._alive = True
        self._id = _state.next_id
        _state.next_id += 1
        _state.widgets[self._id] = self
        name = options.pop("name", None)
        self._name = str(name) if name else "!" + self._kind + ("" if self._id == 1 else str(self._id))
        if master is not None:
            master.children[self._name] = self
        self.configure(**options)

    # -- paths and names
    def _path(self):
        if self.master is None:
            return "."
        parent = self.master._path()
        return (parent if parent != "." else "") + "." + self._name

    def __str__(self):
        return self._path()

    def __repr__(self):
        return "<tkinter." + type(self).__name__ + " object " + self._path() + ">"

    # -- options
    def configure(self, cnf=None, **kw):
        if cnf:
            kw = {**cnf, **kw}
        if not kw:
            return {key: (key, key, key, "", value) for key, value in self._options.items()}
        for key, value in kw.items():
            name = _option_name(key)
            if name not in _KNOWN_OPTIONS:
                raise TclError('unknown option "-' + name + '"')
            self._options[name] = value
        return None

    config = configure

    def cget(self, key):
        name = _option_name(key)
        if name not in _KNOWN_OPTIONS:
            raise TclError('unknown option "-' + name + '"')
        return self._options.get(name, "")

    __getitem__ = cget

    def __setitem__(self, key, value):
        self.configure({key: value})

    def keys(self):
        return sorted(self._options)

    # -- timers and events
    def after(self, ms, func=None, *args):
        if func is None:
            return None
        ident = "after#" + str(_state.next_after)
        _state.next_after += 1
        _state.after_calls.append([ident, func, args])
        return ident

    def after_idle(self, func, *args):
        return self.after(0, func, *args)

    def after_cancel(self, ident):
        _state.after_calls = [call for call in _state.after_calls if call[0] != ident]

    def bind(self, sequence=None, func=None, add=None):
        if sequence is None:
            return tuple(self._bindings)
        if func is None:
            return self._bindings.get(sequence)
        handlers = self._bindings.setdefault(sequence, [])
        if not add:
            handlers.clear()
        handlers.append(func)
        return "binding" + str(id(func))

    def unbind(self, sequence, funcid=None):
        self._bindings.pop(sequence, None)

    def bind_all(self, sequence=None, func=None, add=None):
        return self.bind(sequence, func, add)

    def event_generate(self, sequence, **kw):
        for handler in list(self._bindings.get(sequence, [])):
            _call(handler, Event(self, sequence))

    # -- things that do nothing in the browser
    def focus(self):
        return None

    focus_set = focus_force = focus

    def focus_get(self):
        return None

    def update(self):
        return None

    update_idletasks = update

    def bell(self, displayof=0):
        return None

    def lift(self, aboveThis=None):
        return None

    tkraise = lower = lift

    def option_add(self, pattern, value, priority=None):
        return None

    def clipboard_clear(self, **kw):
        return None

    def clipboard_append(self, string, **kw):
        return None

    def grid_columnconfigure(self, index, cnf=None, **kw):
        return None

    columnconfigure = rowconfigure = grid_rowconfigure = grid_columnconfigure

    def grid_propagate(self, flag=None):
        return None

    pack_propagate = grid_propagate

    def register(self, func, subst=None, needcleanup=1):
        return func

    def wait_window(self, window=None):
        return None

    # -- information
    def winfo_exists(self):
        return 1 if self._alive else 0

    def winfo_children(self):
        return [child for child in self.children.values() if child._alive]

    def winfo_width(self):
        return 1

    winfo_height = winfo_reqwidth = winfo_reqheight = winfo_x = winfo_y = winfo_rootx = winfo_rooty = winfo_width

    def winfo_screenwidth(self):
        return 1366

    def winfo_screenheight(self):
        return 768

    def winfo_toplevel(self):
        widget = self
        while widget.master is not None and not isinstance(widget, (Tk, Toplevel)):
            widget = widget.master
        return widget

    def grid_slaves(self, row=None, column=None):
        return [
            child
            for child in self.winfo_children()
            if child._layout
            and child._layout["manager"] == "grid"
            and (row is None or child._layout["row"] == row)
            and (column is None or child._layout["column"] == column)
        ]

    def pack_slaves(self):
        return [child for child in self.winfo_children() if child._layout and child._layout["manager"] == "pack"]

    slaves = pack_slaves

    # -- lifetime
    def destroy(self):
        for child in list(self.children.values()):
            child.destroy()
        self._alive = False
        _state.widgets.pop(self._id, None)
        if self.master is not None:
            self.master.children.pop(self._name, None)
        if self in _state.windows:
            _state.windows.remove(self)
        if self is _state.default_root:
            _state.quit = True

    def quit(self):
        _state.quit = True

    def mainloop(self, n=0):
        _mainloop()

    # -- for the page and checks
    def _display_text(self):
        variable = self._options.get("textvariable")
        if isinstance(variable, Variable):
            return str(variable._value)
        return str(self._options.get("text", ""))

    def _describe(self):
        info = {"id": self._id, "type": self._kind, "layout": self._layout}
        state = self._options.get("state")
        if state:
            info["state"] = str(state)
        width = self._options.get("width")
        if isinstance(width, int):
            info["width"] = width
        if _is_text_box(self) and _return_handlers(self):
            info["onReturn"] = True
        self._describe_into(info)
        children = [child._describe() for child in self.winfo_children() if child._layout]
        if children:
            info["children"] = children
        return info

    def _describe_into(self, info):
        return None

    def _set_from_page(self, value):
        return None


class Widget(Misc):
    def __init__(self, master=None, cnf=None, **kw):
        if master is None:
            master = _get_default_root()
        options = {**(cnf or {}), **kw}
        self._setup(master, options)

    # -- geometry managers
    def _check_manager(self, manager):
        if self.master is None:
            return
        for sibling in self.master.winfo_children():
            if sibling is not self and sibling._layout and sibling._layout["manager"] not in (manager, "place") and manager != "place":
                raise TclError(
                    "cannot use geometry manager " + manager + " inside " + self.master._path()
                    + " which already has slaves managed by " + sibling._layout["manager"]
                )

    def grid(self, cnf=None, **kw):
        kw = {**(cnf or {}), **kw}
        self._check_manager("grid")
        if "row" in kw:
            row = int(kw["row"])
        else:
            rows = [s._layout["row"] for s in self.master.grid_slaves() if s is not self] if self.master else []
            row = max(rows) + 1 if rows else 0
        self._layout = {
            "manager": "grid",
            "row": row,
            "column": int(kw.get("column", 0)),
            "rowspan": int(kw.get("rowspan", 1)),
            "columnspan": int(kw.get("columnspan", 1)),
            "sticky": str(kw.get("sticky", "")).lower(),
        }

    grid_configure = grid

    def pack(self, cnf=None, **kw):
        kw = {**(cnf or {}), **kw}
        self._check_manager("pack")
        self._layout = {
            "manager": "pack",
            "side": str(kw.get("side", "top")).lower(),
            "fill": str(kw.get("fill", "none")).lower(),
            "expand": bool(kw.get("expand", False)),
        }

    pack_configure = pack

    def place(self, cnf=None, **kw):
        self._layout = {"manager": "place"}

    place_configure = place

    def grid_forget(self):
        self._layout = None

    grid_remove = pack_forget = place_forget = forget = grid_forget

    def grid_info(self):
        return dict(self._layout) if self._layout and self._layout["manager"] == "grid" else {}

    def pack_info(self):
        return dict(self._layout) if self._layout and self._layout["manager"] == "pack" else {}


class _WindowMethods:
    """Window-manager methods shared by Tk and Toplevel."""

    def _init_window(self):
        self._title = "tk"
        self._withdrawn = False
        self._protocols = {}
        _state.windows.append(self)

    def title(self, string=None):
        if string is None:
            return self._title
        self._title = str(string)
        return None

    wm_title = title

    def geometry(self, newGeometry=None):
        return "200x200+0+0" if newGeometry is None else None

    wm_geometry = geometry

    def resizable(self, width=None, height=None):
        return None

    def minsize(self, width=None, height=None):
        return None

    maxsize = minsize

    def iconbitmap(self, bitmap=None, default=None):
        return None

    def iconphoto(self, default=False, *args):
        return None

    def attributes(self, *args):
        return None

    wm_attributes = attributes

    def protocol(self, name=None, func=None):
        if func is None:
            return self._protocols.get(name, "")
        self._protocols[name] = func
        return None

    wm_protocol = protocol

    def state(self, newstate=None):
        return "withdrawn" if self._withdrawn else "normal"

    def withdraw(self):
        self._withdrawn = True

    def deiconify(self):
        self._withdrawn = False

    def iconify(self):
        return None

    def overrideredirect(self, boolean=None):
        return None

    def transient(self, master=None):
        return None

    def grab_set(self):
        return None

    grab_release = grab_set


class Tk(_WindowMethods, Misc):
    _kind = "tk"

    def __init__(self, screenName=None, baseName=None, className="Tk", useTk=True, sync=False, use=None):
        self._setup(None, {})
        self._init_window()
        if _state.default_root is None:
            _state.default_root = self

    def destroy(self):
        Misc.destroy(self)
        if _state.default_root is self:
            _state.default_root = None
            _state.quit = True

    def _describe(self):
        info = Misc._describe(self)
        info["title"] = self._title
        return info


class Toplevel(_WindowMethods, Widget):
    _kind = "toplevel"

    def __init__(self, master=None, cnf=None, **kw):
        Widget.__init__(self, master, cnf, **kw)
        self._init_window()
        self._layout = None

    def _describe(self):
        info = Misc._describe(self)
        info["title"] = self._title
        return info


def _get_default_root():
    if _state.default_root is None or not _state.default_root._alive:
        Tk()
    return _state.default_root


def NoDefaultRoot():
    return None


class Frame(Widget):
    _kind = "frame"


class LabelFrame(Widget):
    _kind = "labelframe"

    def _describe_into(self, info):
        info["text"] = self._display_text()


class Label(Widget):
    _kind = "label"

    def _describe_into(self, info):
        info["text"] = self._display_text()


class Message(Label):
    pass


class Button(Widget):
    _kind = "button"

    def invoke(self):
        if str(self._options.get("state", "")) == "disabled":
            return ""
        command = self._options.get("command")
        if command is None or command == "":
            return ""
        if not callable(command):
            raise TypeError("'" + type(command).__name__ + "' object is not callable")
        return command()

    def flash(self):
        return None

    def _describe_into(self, info):
        info["text"] = self._display_text()


class _TextBox(Widget):
    """Shared behaviour for one-line text boxes (Entry, Spinbox, Combobox)."""

    def __init__(self, master=None, cnf=None, **kw):
        self._text = ""
        Widget.__init__(self, master, cnf, **kw)

    def _variable(self):
        variable = self._options.get("textvariable")
        return variable if isinstance(variable, Variable) else None

    def get(self):
        variable = self._variable()
        return str(variable._value) if variable else self._text

    def _set_text(self, text):
        variable = self._variable()
        if variable:
            variable.set(text)
        else:
            self._text = text

    def _index(self, index, text):
        if isinstance(index, int):
            return max(0, min(index, len(text)))
        name = str(index)
        if name in ("end", "insert"):
            return len(text)
        if name in ("anchor", "sel.first"):
            return 0
        if name == "sel.last":
            return len(text)
        if name.lstrip("-").isdigit():
            return max(0, min(int(name), len(text)))
        raise TclError('bad entry index "' + name + '"')

    def insert(self, index, string):
        text = self.get()
        position = self._index(index, text)
        self._set_text(text[:position] + str(string) + text[position:])

    def delete(self, first, last=None):
        text = self.get()
        start = self._index(first, text)
        end = start + 1 if last is None else self._index(last, text)
        if end > start:
            self._set_text(text[:start] + text[end:])

    def icursor(self, index):
        return None

    def select_range(self, start, end):
        return None

    selection_range = select_range

    def select_clear(self):
        return None

    selection_clear = select_clear

    def xview(self, *args):
        return None

    def _describe_into(self, info):
        info["value"] = self.get()
        if self._options.get("show"):
            info["show"] = str(self._options["show"])
        label = _label_for(self)
        if label:
            info["label"] = label

    def _set_from_page(self, value):
        if str(value) != self.get():
            self._set_text(str(value))


class Entry(_TextBox):
    _kind = "entry"


class Spinbox(_TextBox):
    _kind = "spinbox"

    def _describe_into(self, info):
        _TextBox._describe_into(self, info)
        values = self._options.get("values")
        if values:
            info["items"] = [str(v) for v in (values.split() if isinstance(values, str) else values)]


class Text(Widget):
    _kind = "text"

    def __init__(self, master=None, cnf=None, **kw):
        self._content = ""
        Widget.__init__(self, master, cnf, **kw)

    def _offset(self, index):
        full = self._content + "\n"
        text = str(index).replace(" ", "")
        match = re.fullmatch(r"([^+-]+)((?:[+-]\d+(?:c|chars?))*)", text)
        if not match:
            raise TclError('bad text index "' + str(index) + '"')
        base, modifiers = match.groups()
        if base in ("end",):
            position = len(full)
        elif base in ("insert", "current"):
            position = len(full) - 1
        elif re.fullmatch(r"\d+\.(\d+|end)", base):
            line_text, column_text = base.split(".")
            lines = full.split("\n")
            line = int(line_text)
            if line < 1:
                position = 0
            elif line > len(lines) - 1:
                position = len(full)
            else:
                start = sum(len(item) + 1 for item in lines[: line - 1])
                length = len(lines[line - 1])
                column = length if column_text == "end" else min(int(column_text), length)
                position = start + column
        else:
            raise TclError('bad text index "' + str(index) + '"')
        for sign, amount in re.findall(r"([+-])(\d+)", modifiers):
            position += int(amount) if sign == "+" else -int(amount)
        return max(0, min(position, len(full)))

    def get(self, index1, index2=None):
        full = self._content + "\n"
        start = self._offset(index1)
        end = start + 1 if index2 is None else self._offset(index2)
        return full[start:end] if end > start else ""

    def insert(self, index, chars, *args):
        position = min(self._offset(index), len(self._content))
        self._content = self._content[:position] + str(chars) + self._content[position:]

    def delete(self, index1, index2=None):
        start = self._offset(index1)
        end = start + 1 if index2 is None else self._offset(index2)
        end = min(end, len(self._content))
        if end > start:
            self._content = self._content[:start] + self._content[end:]

    def index(self, index):
        position = self._offset(index)
        before = (self._content + "\n")[:position]
        return str(before.count("\n") + 1) + "." + str(len(before) - (before.rfind("\n") + 1))

    def see(self, index):
        return None

    def mark_set(self, name, index):
        return None

    def tag_add(self, *args):
        return None

    tag_remove = tag_config = tag_configure = tag_delete = tag_bind = tag_add

    def edit_reset(self):
        return None

    def yview(self, *args):
        return None

    def _describe_into(self, info):
        info["value"] = self._content
        height = self._options.get("height")
        if isinstance(height, int):
            info["height"] = height
        label = _label_for(self)
        if label:
            info["label"] = label

    def _set_from_page(self, value):
        self._content = str(value)


class Listbox(Widget):
    _kind = "listbox"

    def __init__(self, master=None, cnf=None, **kw):
        self._items = []
        self._selected = set()
        Widget.__init__(self, master, cnf, **kw)

    def _index(self, index):
        if str(index) == "end":
            return len(self._items)
        if str(index) in ("active", "anchor"):
            return min(self._selected) if self._selected else 0
        return int(index)

    def insert(self, index, *elements):
        position = self._index(index)
        for offset, element in enumerate(elements):
            self._items.insert(position + offset, element)

    def delete(self, first, last=None):
        start = self._index(first)
        end = start if last is None else min(self._index(last), len(self._items) - 1)
        del self._items[start : end + 1]
        self._selected = {i for i in self._selected if i < len(self._items)}

    def get(self, first, last=None):
        if last is None:
            position = self._index(first)
            return self._items[position] if 0 <= position < len(self._items) else ""
        return tuple(self._items[self._index(first) : min(self._index(last), len(self._items) - 1) + 1])

    def size(self):
        return len(self._items)

    def curselection(self):
        return tuple(sorted(self._selected))

    def selection_set(self, first, last=None):
        start = self._index(first)
        end = start if last is None else self._index(last)
        self._selected.update(range(start, end + 1))

    select_set = selection_set

    def selection_clear(self, first, last=None):
        self._selected.clear()

    select_clear = selection_clear

    def selection_includes(self, index):
        return self._index(index) in self._selected

    def activate(self, index):
        return None

    see = activate

    def itemconfig(self, index, cnf=None, **kw):
        return None

    itemconfigure = itemconfig

    def _describe_into(self, info):
        info["items"] = [str(item) for item in self._items]
        info["value"] = sorted(self._selected)
        height = self._options.get("height")
        if isinstance(height, int):
            info["height"] = height

    def _set_from_page(self, value):
        self._selected = {int(i) for i in value if 0 <= int(i) < len(self._items)}


class Checkbutton(Widget):
    _kind = "checkbutton"

    def __init__(self, master=None, cnf=None, **kw):
        Widget.__init__(self, master, cnf, **kw)
        if not isinstance(self._options.get("variable"), Variable):
            self._options["variable"] = IntVar()

    def _on(self):
        return self._options.get("onvalue", 1)

    def _is_on(self):
        variable = self._options["variable"]
        return str(variable._value) == str(self._on())

    def select(self):
        self._options["variable"].set(self._on())

    def deselect(self):
        self._options["variable"].set(self._options.get("offvalue", 0))

    def toggle(self):
        self.deselect() if self._is_on() else self.select()

    def invoke(self):
        if str(self._options.get("state", "")) == "disabled":
            return ""
        self.toggle()
        command = self._options.get("command")
        return command() if callable(command) else ""

    def _describe_into(self, info):
        info["text"] = self._display_text()
        info["value"] = self._is_on()


class Radiobutton(Widget):
    _kind = "radiobutton"

    def select(self):
        variable = self._options.get("variable")
        if isinstance(variable, Variable):
            variable.set(self._options.get("value", ""))

    def deselect(self):
        return None

    def invoke(self):
        if str(self._options.get("state", "")) == "disabled":
            return ""
        self.select()
        command = self._options.get("command")
        return command() if callable(command) else ""

    def _describe_into(self, info):
        info["text"] = self._display_text()
        variable = self._options.get("variable")
        info["value"] = isinstance(variable, Variable) and str(variable._value) == str(self._options.get("value", ""))
        info["group"] = str(variable) if variable is not None else ""


class Scale(Widget):
    _kind = "scale"

    def __init__(self, master=None, cnf=None, **kw):
        self._value = 0
        Widget.__init__(self, master, cnf, **kw)

    def get(self):
        variable = self._options.get("variable")
        return variable.get() if isinstance(variable, Variable) else self._value

    def set(self, value):
        variable = self._options.get("variable")
        if isinstance(variable, Variable):
            variable.set(value)
        else:
            self._value = value

    def _describe_into(self, info):
        info["value"] = self.get()
        info["min"] = self._options.get("from", 0)
        info["max"] = self._options.get("to", 100)

    def _set_from_page(self, value):
        if value != self.get():
            self.set(value)


class OptionMenu(Widget):
    _kind = "optionmenu"

    def __init__(self, master, variable, value, *values, **kwargs):
        command = kwargs.pop("command", None)
        Widget.__init__(self, master)
        self._variable = variable
        self._choices = [value, *values]
        self._command = command
        if isinstance(variable, Variable) and variable._value in ("", None):
            variable.set(value)

    def _choose(self, value):
        self._variable.set(value)
        if callable(self._command):
            self._command(value)

    def _describe_into(self, info):
        info["items"] = [str(item) for item in self._choices]
        info["value"] = str(self._variable._value) if isinstance(self._variable, Variable) else ""


class Scrollbar(Widget):
    _kind = "scrollbar"

    def set(self, first, last):
        return None

    def get(self):
        return (0.0, 1.0)


class Canvas(Widget):
    _kind = "canvas"

    def __init__(self, master=None, cnf=None, **kw):
        self._next_item = 1
        Widget.__init__(self, master, cnf, **kw)

    def _create(self, *args, **kw):
        item = self._next_item
        self._next_item += 1
        return item

    create_line = create_rectangle = create_oval = create_text = create_polygon = create_arc = _create
    create_image = create_window = _create

    def delete(self, *items):
        return None

    def coords(self, *args):
        return []

    def move(self, *args):
        return None

    itemconfig = itemconfigure = move


class Menu(Widget):
    _kind = "menu"

    def add(self, itemType, cnf=None, **kw):
        return None

    def add_command(self, cnf=None, **kw):
        return None

    add_cascade = add_separator = add_checkbutton = add_radiobutton = add_command

    def entryconfig(self, index, cnf=None, **kw):
        return None

    entryconfigure = entryconfig

    def delete(self, index1, index2=None):
        return None

    def post(self, x, y):
        return None


class Menubutton(Button):
    _kind = "menubutton"


class PanedWindow(Frame):
    _kind = "frame"

    def add(self, child, **kw):
        child._layout = {"manager": "pack", "side": "left", "fill": "both", "expand": True}


class PhotoImage:
    def __init__(self, name=None, cnf=None, master=None, **kw):
        self._options = kw

    def width(self):
        return 0

    height = width

    def subsample(self, x, y=""):
        return self

    zoom = subsample


class Event:
    def __init__(self, widget=None, sequence=""):
        self.widget = widget
        self.type = sequence
        self.char = "\r" if "Return" in sequence else ""
        self.keysym = "Return" if "Return" in sequence else ""
        self.keycode = 13 if "Return" in sequence else 0
        self.x = self.y = self.x_root = self.y_root = 0
        self.num = 1
        self.delta = 0


def mainloop(n=0):
    _mainloop()


def image_names():
    return ()


# ---------------------------------------------------------------- the event loop


def _open_windows():
    return [window for window in _state.windows if window._alive and not window._withdrawn]


def _describe(dialog=None):
    return {"windows": [window._describe() for window in _open_windows()], "dialog": dialog}


def _ask(payload):
    """Send the page what's on screen and wait for the next event."""
    _state.last_view = payload
    if _state.request is None:
        return {"type": "end"}
    status, text = _state.request(json.dumps(payload))
    if status == "need":
        _state.need()  # raises, ending this run until the page has an answer
    if status != "ok":
        return {"type": "end"}
    return json.loads(text)


def _mainloop():
    if _state.default_root is None:
        raise RuntimeError("Too early to run the main loop: no default root window")
    _state.loop_ran = True
    if _state.request is None:
        return
    _state.quit = False
    while not _state.quit and _open_windows():
        calls, _state.after_calls = _state.after_calls, []
        for _ident, func, args in calls:
            _call(func, *args)
        if _state.quit or not _open_windows():
            break
        _handle(_ask(_describe()))


def _norm(text):
    return " ".join(str(text).replace(":", " ").split()).casefold()


def _live_widgets():
    return [widget for widget in _state.widgets.values() if widget._alive]


def _is_text_box(widget):
    return isinstance(widget, (_TextBox, Text, Scale, Listbox))


def _label_for(widget):
    """The text of the label next to a box: same grid row to its left, or the label packed just before it."""
    master = widget.master
    layout = widget._layout
    if master is None or not layout:
        return ""
    siblings = master.winfo_children()
    if layout["manager"] == "grid":
        labels = [
            s for s in siblings
            if isinstance(s, Label) and s._layout and s._layout["manager"] == "grid"
            and s._layout["row"] == layout["row"] and s._layout["column"] < layout["column"]
        ]
        if labels:
            return max(labels, key=lambda s: s._layout["column"])._display_text().strip()
    else:
        position = siblings.index(widget)
        for sibling in reversed(siblings[:position]):
            if isinstance(sibling, Label):
                return sibling._display_text().strip()
            if _is_text_box(sibling):
                break
    return ""


_RETURN_SEQUENCES = ("<Return>", "<KeyPress-Return>", "<Key-Return>")


def _return_handlers(widget):
    """Enter-key handlers for a box: its own, then its window's (as real tkinter's binding order)."""
    found = []
    for owner in (widget, widget.winfo_toplevel()):
        for sequence in _RETURN_SEQUENCES:
            found.extend((sequence, handler) for handler in owner._bindings.get(sequence, []))
        if owner is widget.winfo_toplevel():
            break
    return found


def _find_field(label):
    wanted = _norm(label)
    for widget in _live_widgets():
        if _is_text_box(widget) and widget._layout and _norm(_label_for(widget)) == wanted:
            return widget
    return None


def _find_button(text):
    wanted = _norm(text)
    for widget in _live_widgets():
        if isinstance(widget, (Button, Checkbutton, Radiobutton)) and _norm(widget._display_text()) == wanted:
            return widget
    return None


def _handle(event):
    kind = event.get("type")
    if kind == "end":  # no more events: leave the windows as they are and finish
        _state.quit = True
        return
    for key, value in (event.get("values") or {}).items():
        widget = _state.widgets.get(int(key))
        if widget is not None:
            widget._set_from_page(value)

    if kind == "set":  # from a check
        if "var" in event:
            variable = _state.namespace.get(event["var"])
            if not isinstance(variable, Variable):
                _problem("There's no tkinter variable called " + event["var"] + ".")
                return
            variable.set(event["value"])
        else:
            widget = _find_field(event.get("field", ""))
            if widget is None:
                _problem("Couldn't find a box labelled '" + str(event.get("field")) + "'.")
                return
            widget._set_from_page(event["value"])
        _note("[typed '" + str(event["value"]) + "' into " + str(event.get("field") or event.get("var")) + "]")
    elif kind == "click":
        widget = _state.widgets.get(event["widget"]) if "widget" in event else _find_button(event.get("button", ""))
        if widget is None:
            _problem("Couldn't find a button labelled '" + str(event.get("button")) + "'.")
            return
        if "button" in event:
            _note("[clicked " + widget._display_text().strip() + "]")
        if str(widget._options.get("state", "")) == "disabled":
            if "button" in event:
                _problem("The " + widget._display_text().strip() + " button is disabled.")
            return
        _call(widget.invoke)
    elif kind == "choose":
        widget = _state.widgets.get(event.get("widget"))
        if isinstance(widget, OptionMenu):
            _call(widget._choose, event.get("value", ""))
    elif kind == "key":
        widget = _state.widgets.get(event.get("widget"))
        if widget is not None:
            for sequence, handler in _return_handlers(widget):
                if _call(handler, Event(widget, sequence)) == "break":
                    break
    elif kind == "close":
        windows = _open_windows()
        window = _state.widgets.get(event.get("window")) if "window" in event else (windows[0] if windows else None)
        if window is None:
            _state.quit = True
            return
        handler = window._protocols.get("WM_DELETE_WINDOW")
        if handler and "window" in event:
            _call(handler)
        else:
            window.destroy()


def _dialog(kind, title, message, buttons, default=None, ask_text=False):
    """Show a message box and wait. Returns the button clicked (as written in buttons), the text typed
    (ask_text), or `default` if the box was closed. Checks that don't answer get buttons[0]."""
    entry = {"kind": kind, "title": "" if title is None else str(title), "message": "" if message is None else str(message)}
    _state.messages.append(entry)
    _note("[" + kind + " box] " + (entry["title"] + ": " if entry["title"] else "") + entry["message"])
    dialog = {**entry, "buttons": list(buttons)}
    if ask_text:
        dialog["input"] = True
    reply = _ask(_describe(dialog))
    if reply.get("type") == "answer":
        value = reply.get("value")
        if value is not None:
            _note("[answered " + str(value) + "]")
        return value
    if reply.get("type") == "close":
        return default
    return None if ask_text else buttons[0]  # nobody answered (a check): take the first button


def __getattr__(name):
    raise AttributeError(
        "module 'tkinter' has no attribute '" + name + "' (the browser version of tkinter only has the common parts:"
        " if this works in IDLE, try it there)"
    )
