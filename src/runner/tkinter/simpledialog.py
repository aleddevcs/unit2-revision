"""askstring / askinteger / askfloat for the browser tkinter."""

from tkinter import _dialog, messagebox


def _ask(kind, convert, title, prompt, minvalue=None, maxvalue=None):
    while True:
        text = _dialog("ask", title, prompt, ["OK", "Cancel"], None, ask_text=True)
        if text is None:
            return None
        try:
            value = convert(text)
        except ValueError:
            messagebox.showwarning("Illegal value", "Not " + kind + ".\nPlease try again")
            continue
        if minvalue is not None and value < minvalue:
            messagebox.showwarning("Too small", "The allowed minimum value is " + str(minvalue) + ". Please try again.")
            continue
        if maxvalue is not None and value > maxvalue:
            messagebox.showwarning("Too large", "The allowed maximum value is " + str(maxvalue) + ". Please try again.")
            continue
        return value


def askstring(title, prompt, **kw):
    return _ask("a string", str, title, prompt)


def askinteger(title, prompt, **kw):
    return _ask("an integer", int, title, prompt, kw.get("minvalue"), kw.get("maxvalue"))


def askfloat(title, prompt, **kw):
    return _ask("a floating-point value", float, title, prompt, kw.get("minvalue"), kw.get("maxvalue"))
