"""Themed widgets (ttk) for the browser tkinter. They behave like the plain widgets here."""

import tkinter as _tk

Frame = _tk.Frame
Label = _tk.Label
Button = _tk.Button
Entry = _tk.Entry
Checkbutton = _tk.Checkbutton
Radiobutton = _tk.Radiobutton
Scale = _tk.Scale
Scrollbar = _tk.Scrollbar
Spinbox = _tk.Spinbox
LabelFrame = Labelframe = _tk.LabelFrame
PanedWindow = Panedwindow = _tk.PanedWindow
Menubutton = _tk.Menubutton
OptionMenu = _tk.OptionMenu


class Combobox(_tk.Spinbox):
    _kind = "combobox"

    def current(self, newindex=None):
        values = self._options.get("values") or ()
        values = values.split() if isinstance(values, str) else list(values)
        if newindex is None:
            return values.index(self.get()) if self.get() in values else -1
        self._set_text(str(values[newindex]))
        return None


class Separator(_tk.Frame):
    pass


class Sizegrip(_tk.Frame):
    pass


class Progressbar(_tk.Frame):
    def start(self, interval=None):
        return None

    stop = step = start


class Notebook(_tk.Frame):
    def add(self, child, **kw):
        child._layout = {"manager": "pack", "side": "top", "fill": "both", "expand": True}

    def select(self, tab_id=None):
        return None


class Style:
    def __init__(self, master=None):
        return None

    def configure(self, style, query_opt=None, **kw):
        return None

    def map(self, style, query_opt=None, **kw):
        return None

    def theme_use(self, themename=None):
        return "default"

    def theme_names(self):
        return ("default",)

    def lookup(self, style, option, state=None, default=None):
        return default
