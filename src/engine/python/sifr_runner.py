"""Runs a learner's program and, if asked, records what it does step by step.

The same file is used in two places: inside Pyodide in the browser, and under ordinary CPython by the
scripts/ folder. That is how the recordings shown in the lessons are known to be real.
"""

import ast
import base64
import builtins
import collections
import dis
import io
import json
import linecache
import os
import random
import re
import shutil
import sys
import traceback
import types
import warnings

FILE = "main.py"
CO_OPTIMIZED = 1
CO_GENERATOR = 0x20
MISSING = object()


class NeedInput(BaseException):
    """input() was called but the learner has not typed that line yet."""


class Halt(BaseException):
    def __init__(self, why):
        super().__init__(why)
        self.why = why


def units(s):
    """Length as JavaScript counts it, so positions in the output agree on both sides."""
    return len(s) if s.isascii() else len(s.encode("utf-16-le", "surrogatepass")) // 2


class Out(io.TextIOBase):
    """Stands in for sys.stdout: keeps everything and passes it on as it happens."""

    encoding = "utf-8"

    def __init__(self, emit, limit):
        self.parts = []
        self.size = 0
        self.emit = emit
        self.limit = limit

    def writable(self):
        return True

    def write(self, s):
        if not isinstance(s, str):
            raise TypeError(f"write() argument must be str, not {type(s).__name__}")
        self.parts.append(s)
        self.size += units(s)
        if self.emit is not None and s:
            self.emit(s)
        if self.size > self.limit:
            raise Halt("output")
        return len(s)


def quiet(code):
    """Class bodies and generator expressions run in frames of their own; showing them only confuses."""
    name = code.co_name
    if name == "<module>":
        return False
    return not code.co_flags & CO_OPTIMIZED or name in ("<genexpr>", "<listcomp>", "<setcomp>", "<dictcomp>")


def yielded(frame):
    try:
        return "YIELD_VALUE" in dis.opname[frame.f_code.co_code[frame.f_lasti]]
    except (IndexError, ValueError):
        return False


class Recorder:
    def __init__(self, out, max_steps, tree):
        self.out = out
        self.max = max_steps
        self.steps = []
        self.where = []
        self.ids = {}
        self.keep = []
        self.seen = set()
        self.exc = None
        self.error = None
        self.failing = None
        # A statement written over several lines counts as one step, on its first line.
        self.first = {}
        self.bodies = {}
        for n in ast.walk(tree):
            if isinstance(n, (ast.If, ast.While)):
                self.bodies[n.lineno] = (n.body[0].lineno, n.body[-1].end_lineno)
            if isinstance(n, ast.stmt) and not hasattr(n, "body") and n.end_lineno > n.lineno:
                for i in range(n.lineno, n.end_lineno + 1):
                    self.first[i] = n.lineno

    # ---------------------------------------------------------------- values
    def number(self, o):
        k = id(o)
        if k not in self.ids:
            self.ids[k] = len(self.ids) + 1
            self.keep.append(o)
        return self.ids[k]

    def val(self, v, queue):
        t = type(v)
        if v is None:
            return {"t": "null", "s": "None"}
        if t is bool:
            return {"t": "bool", "s": repr(v)}
        if t in (int, float, complex):
            return {"t": "num", "s": repr(v)}
        if t is str:
            return {"t": "str", "s": repr(v if len(v) <= 60 else v[:57] + "…")}
        if isinstance(v, (types.FunctionType, types.MethodType, types.BuiltinFunctionType)):
            return {"t": "fn", "s": "lambda" if v.__name__ == "<lambda>" else f"{v.__name__}()"}
        if isinstance(v, type):
            return {"t": "other", "s": f"class {v.__name__}"}
        if isinstance(v, (list, tuple, set, frozenset, dict, collections.deque)) or (t.__module__ == "__main__" and not isinstance(v, BaseException)):
            queue.append(v)
            return {"t": "ref", "s": t.__name__, "id": self.number(v)}
        s = re.sub(r" at 0x[0-9a-fA-F]+", "", repr(v))
        return {"t": "other", "s": s if len(s) <= 60 else s[:57] + "…"}

    def heap(self, queue):
        out, done, cap = [], set(), 24
        while queue and len(out) < 30:
            v = queue.pop(0)
            n = self.number(v)
            if n in done:
                continue
            done.add(n)
            if isinstance(v, dict):
                kind, pairs = "map", [(repr(k), x) for k, x in list(v.items())[: cap + 1]]
                size = len(v)
            elif isinstance(v, (set, frozenset)):
                kind, pairs, size = "set", [("", x) for x in list(v)[: cap + 1]], len(v)
            elif isinstance(v, (list, tuple, collections.deque)):
                kind, pairs, size = "list", [(str(i), x) for i, x in enumerate(list(v)[: cap + 1])], len(v)
            else:
                attrs = getattr(v, "__dict__", {})
                kind, pairs, size = "object", list(attrs.items())[: cap + 1], len(attrs)
            o = {"id": n, "type": type(v).__name__, "kind": kind, "items": [[k, self.val(x, queue)] for k, x in pairs[:cap]]}
            if size > cap:
                o["more"] = size - cap
            out.append(o)
        return out

    def variables(self, frame, queue):
        top = frame.f_code.co_name == "<module>"
        out = []
        for name, v in list((frame.f_globals if top else frame.f_locals).items()):
            if name.startswith(("__", ".")):
                continue
            if top and (isinstance(v, types.ModuleType) or (isinstance(v, (type, types.FunctionType, types.BuiltinFunctionType)) and v.__name__ == name)):
                continue
            out.append([name, self.val(v, queue)])
        return out

    def snap(self, frame, line, ev, ret=MISSING):
        stack = []
        f = frame
        while f is not None:
            if f.f_code.co_filename == FILE and not quiet(f.f_code):
                stack.append(f)
            f = f.f_back
        stack.reverse()
        hidden = max(0, len(stack) - 14)
        if hidden:
            stack = stack[:1] + stack[-13:]
        queue, frames = [], []
        for f in stack:
            name = f.f_code.co_qualname.split("<locals>.")[-1]
            frames.append({"name": {"<module>": FILE, "<lambda>": "lambda"}.get(name, name), "vars": self.variables(f, queue)})
        s = {"line": self.first.get(line, line), "ev": ev, "frames": frames, "o": self.out.size}
        if ret is not MISSING:
            s["ret"] = self.val(ret, queue)
        s["heap"] = self.heap(queue)
        if hidden:
            s["hidden"] = hidden
        return s

    # ---------------------------------------------------------------- events
    def add(self, frame, s):
        if len(self.steps) >= self.max:
            raise Halt("steps")
        self.steps.append(s)
        self.where.append(frame)

    def trace(self, frame, event, arg):
        code = frame.f_code
        if code.co_filename != FILE or quiet(code):
            return None
        line = frame.f_lineno
        gen = bool(code.co_flags & CO_GENERATOR)
        if event == "call":
            if code.co_name != "<module>":
                s = self.snap(frame, line, "call")
                if gen and frame in self.seen:
                    s["how"] = "resume"
                self.seen.add(frame)
                self.add(frame, s)
            return self.trace
        if event == "line":
            self.failing = None
            same = self.steps and self.where[-1] is frame and self.steps[-1]["ev"] == "line" and self.steps[-1]["line"] == self.first.get(line)
            if not same:
                self.add(frame, self.snap(frame, line, "line"))
        elif event == "exception":
            self.failing = frame
            if arg[1] is not self.exc:
                self.exc = arg[1]
                self.error = self.snap(frame, line, "error")
        elif event == "return" and code.co_name != "<module>":
            if arg is None and self.failing is frame:
                return self.trace  # left because of an exception, not a return
            s = self.snap(frame, line, "return", arg)
            if gen and yielded(frame):
                s["how"] = "yield"
            self.add(frame, s)
        return self.trace

    def finish(self, exc):
        """Works out how each condition turned out from the line that ran next, without evaluating it again."""
        for i, s in enumerate(self.steps):
            body = self.bodies.get(s["line"]) if s["ev"] == "line" else None
            if not body or body[0] == s["line"]:
                continue
            for j in range(i + 1, len(self.steps)):
                if self.where[j] is self.where[i] and self.steps[j]["ev"] in ("line", "return"):
                    s["cond"] = self.steps[j]["ev"] == "line" and body[0] <= self.steps[j]["line"] <= body[1]
                    break
            else:
                if exc is None:
                    s["cond"] = False
        if exc is not None and self.error is not None and self.exc is exc:
            self.steps.append(self.error)
        elif exc is None and self.steps:
            queue = []
            top, line = next((f, s["line"]) for f, s in zip(reversed(self.where), reversed(self.steps)) if f.f_code.co_name == "<module>")
            frames = [{"name": FILE, "vars": self.variables(top, queue)}]
            self.steps.append({"line": line, "ev": "end", "frames": frames, "heap": self.heap(queue), "o": self.out.size})


OURS = set()


def fresh(folder):
    """Every run starts in an empty folder. Only folders made for this purpose are ever emptied."""
    folder = os.path.abspath(folder)
    if folder not in OURS:
        if os.path.exists(folder) and os.listdir(folder):
            raise ValueError(f"not emptying a folder that was not made for running programs: {folder}")
        os.makedirs(folder, exist_ok=True)
        OURS.add(folder)
    os.makedirs(folder, exist_ok=True)
    for entry in os.scandir(folder):
        shutil.rmtree(entry.path) if entry.is_dir(follow_symlinks=False) else os.remove(entry.path)
    return folder


def charts():
    """Every Matplotlib figure the program drew, as PNG pictures (base64)."""
    plt = sys.modules.get("matplotlib.pyplot")
    if plt is None:
        return []
    pictures = []
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")  # about Matplotlib's own inner workings, not about the learner's code
        for n in plt.get_fignums()[:8]:
            png = io.BytesIO()
            plt.figure(n).savefig(png, format="png", dpi=144, bbox_inches="tight")
            pictures.append(base64.b64encode(png.getvalue()).decode())
    plt.close("all")
    return pictures


def last_line(e):
    """The line of the learner's program that was being carried out when `e` was raised."""
    line, t = 1, e.__traceback__
    while t is not None:
        if t.tb_frame.f_code.co_filename == FILE:
            line = t.tb_lineno
        t = t.tb_next
    return line


def run(code, *, cwd, stdin=(), trace=False, interactive=False, max_steps=1200, seed=42, files=None, emit=None, max_out=60000):
    """`cwd` is the folder the program runs in; it is emptied first, so it must be one of our own."""
    out = Out(emit, max_out)
    typed = list(stdin)

    def ask(prompt="", /):
        out.write(str(prompt))
        if not typed:
            if interactive:
                raise NeedInput()
            raise EOFError("EOF when reading a line")
        line = typed.pop(0)
        out.write(f"‹{line}›\n")
        return line

    linecache.cache[FILE] = (len(code), None, code.splitlines(True), FILE)
    res = {}
    try:
        tree = ast.parse(code, FILE)
        program = compile(code, FILE, "exec")
    except (SyntaxError, ValueError) as e:
        msg = "".join(traceback.format_exception_only(e)).rstrip()
        return {"out": "", "problem": {"kind": "compile", "line": getattr(e, "lineno", None) or 1, "type": type(e).__name__, "text": getattr(e, "msg", str(e)), "msg": msg}}

    here = os.getcwd()
    os.chdir(fresh(cwd))
    for name, body in (files or {}).items():
        os.makedirs(os.path.dirname(name) or ".", exist_ok=True)
        with open(name, "w", encoding="utf-8", newline="") as f:
            f.write(body)

    main = types.ModuleType("__main__")
    main.__dict__["__builtins__"] = builtins
    saved = sys.stdout, sys.stderr, sys.argv, sys.dont_write_bytecode, builtins.input, sys.modules.get("__main__")
    known = set(sys.modules)
    sys.path.insert(0, os.getcwd())
    sys.stdout = sys.stderr = out
    sys.argv = [FILE]
    sys.dont_write_bytecode = True
    builtins.input = ask
    sys.modules["__main__"] = main
    random.seed(seed)
    # There is no window here: plt.show() draws into memory, and charts() collects the pictures afterwards.
    os.environ["MPLBACKEND"] = "agg"
    warnings.filterwarnings("ignore", message=".*non-interactive.*cannot be shown.*")
    rec = Recorder(out, max_steps, tree) if trace else None
    failure = None
    truncated = False
    try:
        if rec:
            sys.settrace(rec.trace)
        try:
            exec(program, main.__dict__)
        finally:
            sys.settrace(None)
        if pictures := charts():
            res["images"] = pictures
    except NeedInput as e:
        res["needsInput"] = True
        failure = e
    except Halt as e:
        failure = e
        truncated = True
        if e.why == "output":
            res["problem"] = {"kind": "limit", "line": last_line(e), "type": "output", "text": "", "msg": "Stopped: too much output"}
    except SystemExit as e:
        if e.code is not None and not isinstance(e.code, int):
            out.write(f"{e.code}\n")
    except BaseException as e:  # noqa: BLE001 - everything a learner's program can raise ends up here
        failure = e
        tb = e.__traceback__
        while tb is not None and tb.tb_frame.f_code.co_filename != FILE:
            tb = tb.tb_next
        msg = "".join(traceback.format_exception(type(e), e, tb)).rstrip()
        res["problem"] = {"kind": "runtime", "line": last_line(e), "type": type(e).__name__, "text": str(e), "msg": msg}
    finally:
        sys.stdout, sys.stderr, sys.argv, sys.dont_write_bytecode, builtins.input, old = saved
        if old is not None:
            sys.modules["__main__"] = old
        folder = sys.path.pop(0) if sys.path and sys.path[0] == os.getcwd() else None
        for name in set(sys.modules) - known:
            if folder and str(getattr(sys.modules[name], "__file__", None) or "").startswith(folder):
                del sys.modules[name]
        os.chdir(here)
    res["out"] = "".join(out.parts)
    if rec:
        rec.finish(failure)
        res["trace"] = {"steps": rec.steps, "out": res["out"], **({"truncated": True} if truncated else {})}
    return res


def run_json(code, options, emit=None):
    return json.dumps(run(code, emit=emit, **json.loads(options)), ensure_ascii=False)
