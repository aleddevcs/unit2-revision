# Runs a learner's program inside Pyodide. Loaded once when the worker starts.
# Each run gets a fresh namespace, a fresh working folder with the starter files,
# and an input() that asks the page for each line.

import builtins
import linecache
import os
import shutil
import sys
import traceback

WORK_DIR = "/home/pyodide/work"
SHIM_DIR = "/lib/shims"  # our stand-in modules (tkinter), ahead of everything else on sys.path
PROGRAM_NAME = "main.py"  # the name shown in tracebacks
MAX_FILE_CHARS = 200_000
_BASE_MODULES = set(sys.modules)
_tk = None


def _install_shims(files):
    """Write the stand-in modules (path -> source) and import tkinter once, so runs start quickly."""
    global _tk, _BASE_MODULES
    for path, source in files.to_py().items():
        full = os.path.join(SHIM_DIR, path)
        os.makedirs(os.path.dirname(full), exist_ok=True)
        with open(full, "w", encoding="utf-8") as f:
            f.write(source)
    sys.path.insert(0, SHIM_DIR)
    import tkinter
    import tkinter.messagebox
    import tkinter.simpledialog
    import tkinter.ttk
    import tkinter.font
    import tkinter.scrolledtext

    _tk = tkinter
    _BASE_MODULES = set(sys.modules)

# Show output as soon as each line is printed.
sys.stdout.reconfigure(line_buffering=True)
sys.stderr.reconfigure(line_buffering=True)


class _NeedInput(BaseException):
    """The program asked for input we don't have yet (replay or scripted mode).

    It's a BaseException so `except Exception:` in the learner's code doesn't catch it.
    """


def _reset_work_dir(files):
    os.makedirs(WORK_DIR, exist_ok=True)
    os.chdir(WORK_DIR)
    for name in os.listdir(WORK_DIR):
        path = os.path.join(WORK_DIR, name)
        if os.path.isdir(path) and not os.path.islink(path):
            shutil.rmtree(path)
        else:
            os.remove(path)
    for name, content in files.items():
        with open(os.path.join(WORK_DIR, name), "w", encoding="utf-8", newline="") as f:
            f.write(content)


def _collect_files():
    found = {}
    for name in sorted(os.listdir(WORK_DIR)):
        path = os.path.join(WORK_DIR, name)
        if os.path.isfile(path):
            with open(path, "r", encoding="utf-8", errors="replace", newline="") as f:
                found[name] = f.read(MAX_FILE_CHARS)
    return found


def _forget_user_modules():
    """Drop modules the learner's own files created, so the next run starts clean."""
    for name in list(sys.modules):
        if name in _BASE_MODULES:
            continue
        module_file = getattr(sys.modules.get(name), "__file__", "") or ""
        if module_file.startswith(WORK_DIR):
            del sys.modules[name]


def _stop_everything(frame, event, arg):
    """Once input has run out, raise again on every line of the learner's code.

    Without this, a bare `except:` around input() would swallow _NeedInput and
    loop forever. Raising on each line means the exception escapes the handler.
    """
    if frame.f_code.co_filename == PROGRAM_NAME and event == "line":
        raise _NeedInput()
    return _stop_everything


def _start_stopping():
    sys.settrace(_stop_everything)
    frame = sys._getframe()
    while frame is not None:
        if frame.f_code.co_filename == PROGRAM_NAME:
            frame.f_trace = _stop_everything
        frame = frame.f_back


def _make_input(read_line):
    def input(prompt=""):
        if prompt != "":
            sys.stdout.write(str(prompt))
        sys.stdout.flush()
        sys.stderr.flush()
        status, text = read_line().to_py()
        if status == "need":
            _start_stopping()
            raise _NeedInput()
        if status == "eof":
            raise EOFError("EOF when reading a line")
        return text

    return input


def _need_now():
    """Replay mode: the page must answer (a line of input or a window event) before the program can go on."""
    _start_stopping()
    raise _NeedInput()


def _print_user_traceback(header=""):
    etype, value, tb = sys.exc_info()
    frames = [f for f in traceback.extract_tb(tb) if f.filename == PROGRAM_NAME]
    sys.stdout.flush()
    lines = [header] if header else []
    if frames:
        lines.append("Traceback (most recent call last):\n")
        lines.extend(traceback.format_list(frames))
    lines.extend(traceback.format_exception_only(etype, value))
    sys.stderr.write("".join(lines))
    sys.stderr.flush()


def _harness_run(code, read_line, files, request_gui, note):
    _reset_work_dir(files.to_py())
    _forget_user_modules()
    linecache.cache[PROGRAM_NAME] = (len(code), None, code.splitlines(True), PROGRAM_NAME)

    old_input = builtins.input
    builtins.input = _make_input(read_line)
    namespace = {"__name__": "__main__", "__file__": PROGRAM_NAME, "__builtins__": builtins}
    if _tk is not None:
        _tk._reset(
            request=lambda payload: request_gui(payload).to_py(),
            need=_need_now,
            namespace=namespace,
            note=note,
            report_error=_print_user_traceback,
        )
    status = "ok"
    try:
        exec(compile(code, PROGRAM_NAME, "exec"), namespace)
        if _tk is not None and _tk._needs_loop():
            _tk._mainloop()  # IDLE keeps windows open without mainloop(), so do the same
    except _NeedInput:
        status = "need-input"
    except SystemExit as exc:
        if exc.code not in (None, 0):
            if not isinstance(exc.code, int):
                print(exc.code, file=sys.stderr)
            status = "error"
    except BaseException:
        status = "error"
        _print_user_traceback()
    finally:
        sys.settrace(None)
        builtins.input = old_input
        try:
            sys.stdout.flush()
            sys.stderr.flush()
        except Exception:
            pass
    return status


def _harness_files():
    return _collect_files()


def _harness_gui():
    """What the windows did this run (JSON), for the page and checks."""
    return _tk._summary() if _tk is not None else "null"
