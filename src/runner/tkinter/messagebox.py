"""Message boxes for the browser tkinter. Same functions and return values as the real module."""

from tkinter import _dialog

ERROR = "error"
INFO = "info"
QUESTION = "question"
WARNING = "warning"
ABORTRETRYIGNORE = "abortretryignore"
OK = "ok"
OKCANCEL = "okcancel"
RETRYCANCEL = "retrycancel"
YESNO = "yesno"
YESNOCANCEL = "yesnocancel"
ABORT = "abort"
RETRY = "retry"
IGNORE = "ignore"
CANCEL = "cancel"
YES = "yes"
NO = "no"


def showinfo(title=None, message=None, **options):
    _dialog("info", title, message, ["OK"], "OK")
    return OK


def showwarning(title=None, message=None, **options):
    _dialog("warning", title, message, ["OK"], "OK")
    return OK


def showerror(title=None, message=None, **options):
    _dialog("error", title, message, ["OK"], "OK")
    return OK


def askquestion(title=None, message=None, **options):
    return YES if _dialog("question", title, message, ["Yes", "No"], "No") == "Yes" else NO


def askyesno(title=None, message=None, **options):
    return _dialog("question", title, message, ["Yes", "No"], "No") == "Yes"


def askokcancel(title=None, message=None, **options):
    return _dialog("question", title, message, ["OK", "Cancel"], "Cancel") == "OK"


def askretrycancel(title=None, message=None, **options):
    return _dialog("warning", title, message, ["Retry", "Cancel"], "Cancel") == "Retry"


def askyesnocancel(title=None, message=None, **options):
    answer = _dialog("question", title, message, ["Yes", "No", "Cancel"], "Cancel")
    if answer == "Cancel":
        return None
    return answer == "Yes"
