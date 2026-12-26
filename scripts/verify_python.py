"""Runs every Python program of the site with this Python and compares it with what the site claims.

    node scripts/samples.ts && python scripts/verify_python.py [word]

With `word`, only samples whose place contains it are run. With --traces, the step-by-step recordings
shown in the lessons are written to src/content/traces/. Programs that import a library which is not
installed here are listed as skipped; those are checked in the browser, where Pyodide provides them.
"""

import concurrent.futures
import importlib.util
import json
import pathlib
import re
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
TRACES = ROOT / "src" / "content" / "traces"


def runner():
    spec = importlib.util.spec_from_file_location("sifr_runner", ROOT / "src" / "engine" / "python" / "sifr_runner.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def same(a, b):
    clean = lambda s: "\n".join(line.rstrip() for line in s.rstrip().split("\n"))
    return clean(a) == clean(b)


def one_line(s):
    return " ".join(s.split())


def check(s):
    with tempfile.TemporaryDirectory() as d:
        r = runner().run(s["code"], cwd=d, stdin=s.get("stdin") or [], files=s.get("files"), trace="trace" in s)
    p = r.get("problem")
    if p and p["type"] in ("ModuleNotFoundError", "ImportError") and re.search(r"numpy|pandas|sklearn|matplotlib|torch|tensorflow|requests|pytest", p["text"]):
        return "skip", p["text"], None
    if s.get("err"):
        first = p["msg"].split("\n")[-1] if p else "no error"
        ok = p is not None and first.startswith(s["err"].split(":")[0]) and same(first, s["err"]) and same(r["out"], s.get("out", ""))
        return ("ok", "", None) if ok else ("bad", f"claimed error {s['err']!r}, got {first!r}\nprinted: {r['out']!r}", None)
    if "not" in s:
        if not p and same(r["out"], s["not"]):
            return "bad", "the unfinished version already prints the expected output", None
        return "ok", "", None
    if "right" in s:
        said = one_line(r["out"])
        if not p and said in map(one_line, s["wrong"]):
            return "bad", f"the program prints an answer that is marked wrong: {said}", None
        if not p and said in map(one_line, s["right"]):
            return "ok", "", None
        return "show", f"{s['show']}\n{r['out'].rstrip()}" + (f"\n[{p['msg']}]" if p else ""), None
    if p:
        return ("skip", "marked as not runnable: " + p["type"], None) if s.get("norun") else ("bad", p["msg"], None)
    if "out" in s and not same(r["out"], s["out"]):
        return "bad", f"claimed:\n{s['out']}\nreal:\n{r['out']}", None
    if "trace" in s:
        if r["trace"].get("truncated"):
            return "bad", "trace is too long", None
        return "ok", "", r
    if "show" in s:
        return "show", f"{s['show']}\n{r['out'].rstrip()}", None
    return ("ok", "", None) if "out" in s else ("show", "no output claimed\n" + r["out"].rstrip(), None)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    samples = json.loads((ROOT / ".samples" / "python.json").read_text(encoding="utf-8"))
    samples = [s for s in samples if not args or any(a in s["at"] for a in args)]
    if "--traces" in sys.argv:
        samples = [s for s in samples if "trace" in s]
        TRACES.mkdir(exist_ok=True)
    count = {"ok": 0, "bad": 0, "skip": 0, "show": 0}
    with concurrent.futures.ProcessPoolExecutor(max_workers=4) as pool:
        for s, (state, text, r) in zip(samples, pool.map(check, samples, chunksize=8)):
            count[state] += 1
            if state == "bad" or (state == "show" and "--show" in sys.argv) or (state == "skip" and "--show" in sys.argv):
                print(f"--- {state.upper()} {s['at']}\n{text}")
            if state == "ok" and r and "--traces" in sys.argv:
                (TRACES / f"{s['trace']}.json").write_text(json.dumps(r, ensure_ascii=False, separators=(",", ":")), encoding="utf-8", newline="\n")
    print(f"Python {sys.version.split()[0]}: {count['ok']} right, {count['bad']} wrong, {count['skip']} skipped, {count['show']} to read (--show)")
    return 1 if count["bad"] else 0


if __name__ == "__main__":
    sys.exit(main())
