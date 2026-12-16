# Runs a learner's program inside Pyodide. Loaded once when the worker starts.
# Each run gets a fresh namespace, a fresh working folder with the starter files,
# and an input() that asks the page for each line.

import ast
import builtins
import collections
import io
import json
import linecache
import math
import os
import shutil
import sys
import tokenize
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


_last_call = None


def _is_definition(node):
    """Kept when a check calls one function: imports, functions, classes, and simple values like FILE = "x.txt"."""
    if isinstance(node, (ast.Import, ast.ImportFrom, ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
        return True
    if isinstance(node, (ast.Assign, ast.AnnAssign)) and node.value is not None:
        return not any(isinstance(sub, ast.Call) for sub in ast.walk(node.value))
    return False


def _plain(value):
    """A value as JSON-friendly Python (tuples become lists), or ValueError."""
    if value is None or isinstance(value, (bool, str, int)):
        return value
    if isinstance(value, float):
        if math.isfinite(value):
            return value
        raise ValueError
    if isinstance(value, (list, tuple)):
        return [_plain(item) for item in value]
    if isinstance(value, dict):
        if not all(isinstance(key, str) for key in value):
            raise ValueError
        return {key: _plain(item) for key, item in value.items()}
    raise ValueError


def _run_definitions_and_call(code, namespace, spec):
    """Run only the program's definitions (not its main code), then call one function."""
    global _last_call
    tree = ast.parse(code, PROGRAM_NAME)
    for node in tree.body:
        if not _is_definition(node):
            continue
        module = ast.Module(body=[node], type_ignores=[])
        if isinstance(node, (ast.Assign, ast.AnnAssign)):
            try:
                exec(compile(module, PROGRAM_NAME, "exec"), namespace)
            except Exception:
                pass  # a value that depends on skipped code; the function may not need it
        else:
            exec(compile(module, PROGRAM_NAME, "exec"), namespace)
    fn = namespace.get(spec["name"])
    if fn is None:
        _last_call = {"found": False}
        return
    if not callable(fn):
        _last_call = {"found": True, "callable": False}
        return
    result = fn(*spec["args"])
    _last_call = {"found": True, "callable": True, "repr": repr(result)[:2000]}
    try:
        _last_call["json"] = _plain(result)
        _last_call["jsonable"] = True
    except (ValueError, RecursionError):
        _last_call["jsonable"] = False


def _harness_run(code, read_line, files, request_gui, note, call=None):
    """Run a program. `call` (JSON: {"name", "args"}) runs only its definitions and calls that function instead."""
    global _last_call
    _last_call = None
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
        if isinstance(call, str):
            _run_definitions_and_call(code, namespace, json.loads(call))
        else:
            exec(compile(code, PROGRAM_NAME, "exec"), namespace)
        if not isinstance(call, str) and _tk is not None and _tk._needs_loop():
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


def _harness_call():
    """What the called function returned (JSON), or null if the run didn't get that far."""
    return json.dumps(_last_call)


# ---- Looking at code without running it (static checks) ----

_CONSTRUCTS = {
    ast.For: "for",
    ast.While: "while",
    ast.FunctionDef: "def",
    ast.Return: "return",
    ast.Try: "try",
    ast.With: "with",
    ast.Break: "break",
    ast.Continue: "continue",
    ast.ClassDef: "class",
    ast.Global: "global",
    ast.Import: "import",
    ast.ImportFrom: "import",
    ast.Lambda: "lambda",
}


def _call_name(node):
    if isinstance(node.func, ast.Name):
        return node.func.id
    if isinstance(node.func, ast.Attribute):
        return node.func.attr
    return None


def _loop_flag(test):
    """The flag in `while valid == False`, `while not valid`, `while valid != True` or `while valid is False`."""
    if isinstance(test, ast.UnaryOp) and isinstance(test.op, ast.Not) and isinstance(test.operand, ast.Name):
        return test.operand.id
    if isinstance(test, ast.Compare) and len(test.ops) == 1 and isinstance(test.left, ast.Name):
        right = test.comparators[0]
        if isinstance(right, ast.Constant) and isinstance(right.value, bool):
            op = test.ops[0]
            if isinstance(op, (ast.Eq, ast.Is)) and right.value is False:
                return test.left.id
            if isinstance(op, (ast.NotEq, ast.IsNot)) and right.value is True:
                return test.left.id
    return None


def _sets(node, name, value):
    return (
        isinstance(node, ast.Assign)
        and any(isinstance(t, ast.Name) and t.id == name for t in node.targets)
        and isinstance(node.value, ast.Constant)
        and node.value.value is value
    )


def _has_elif(nodes):
    for node in nodes:
        for sub in ast.walk(node):
            if isinstance(sub, ast.If) and len(sub.orelse) == 1 and isinstance(sub.orelse[0], ast.If):
                return True
    return False


def _blocks(root):
    """Every list of statements inside root (bodies of functions, loops, ifs, ...)."""
    for node in ast.walk(root):
        for field in ("body", "orelse", "finalbody"):
            block = getattr(node, field, None)
            if isinstance(block, list) and block and isinstance(block[0], ast.stmt):
                yield block


def _scope_facts(root):
    constructs, calls = set(), set()
    with_opens = set()
    for node in ast.walk(root):
        for kind, name in _CONSTRUCTS.items():
            if isinstance(node, kind):
                constructs.add(name)
        if isinstance(node, ast.If):
            constructs.add("if")
            if len(node.orelse) == 1 and isinstance(node.orelse[0], ast.If):
                constructs.add("elif")
            elif node.orelse:
                constructs.add("else")
        if isinstance(node, ast.Call):
            name = _call_name(node)
            if name:
                calls.add(name)
        if isinstance(node, (ast.With, ast.AsyncWith)):
            for item in node.items:
                with_opens.add(id(item.context_expr))
    opens = [n for n in ast.walk(root) if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id == "open"]
    loops = {"flag": 0, "flagIfElif": 0, "flagNeverTrue": 0, "flagNotStarted": 0, "whileTrue": 0}
    for block in _blocks(root):
        for index, node in enumerate(block):
            if not isinstance(node, ast.While):
                continue
            if isinstance(node.test, ast.Constant) and node.test.value is True:
                loops["whileTrue"] += 1
                continue
            flag = _loop_flag(node.test)
            if flag is None:
                continue
            started = any(_sets(earlier, flag, False) for earlier in block[:index])
            ends = any(_sets(sub, flag, True) for part in node.body for sub in ast.walk(part))
            if not started:
                loops["flagNotStarted"] += 1
            elif not ends:
                loops["flagNeverTrue"] += 1
            else:
                loops["flag"] += 1
                if _has_elif(node.body):
                    loops["flagIfElif"] += 1
    return {
        "constructs": sorted(constructs),
        "calls": sorted(calls),
        "opens": len(opens),
        "opensOutsideWith": sorted(n.lineno for n in opens if id(n) not in with_opens),
        "loops": loops,
    }


def _comments(code):
    found = []
    try:
        for token in tokenize.generate_tokens(io.StringIO(code).readline):
            if token.type == tokenize.COMMENT:
                found.append((token.start[0], token.string.lstrip("#").strip()))
    except (tokenize.TokenError, SyntaxError, IndentationError):
        pass
    return found


def _harness_analyse(code, starter):
    """Facts about the code's shape (JSON) for static checks. Never runs the code."""
    try:
        tree = ast.parse(code, PROGRAM_NAME)
    except SyntaxError as error:
        return json.dumps({"syntaxError": {"line": error.lineno, "message": error.msg}})
    functions = [n for n in ast.walk(tree) if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))]
    scopes = {"": _scope_facts(tree)}
    for fn in functions:
        scopes.setdefault(fn.name, _scope_facts(fn))
    comments = _comments(code)
    starter_comments = collections.Counter(text for _, text in _comments(starter or ""))
    new_comments = 0
    for _, text in comments:
        if starter_comments[text] > 0:
            starter_comments[text] -= 1
        elif text:
            new_comments += 1
    comment_lines = {line for line, text in comments if text}
    uncommented = []
    for fn in functions:
        start = min([fn.lineno] + [d.lineno for d in fn.decorator_list])
        lines = set(range(start - 2, (fn.end_lineno or fn.lineno) + 1))
        if not (lines & comment_lines) and ast.get_docstring(fn) is None:
            uncommented.append(fn.name)
    return json.dumps(
        {
            "syntaxError": None,
            "functions": [fn.name for fn in functions],
            "scopes": scopes,
            "comments": {"total": len([c for c in comments if c[1]]), "new": new_comments, "uncommentedFunctions": uncommented},
        }
    )
