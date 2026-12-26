"""Checks the step recorder under ordinary CPython:  python -m unittest tests/test_runner.py"""

import importlib.util
import pathlib
import tempfile
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("sifr_runner", ROOT / "src" / "engine" / "python" / "sifr_runner.py")
runner = importlib.util.module_from_spec(spec)
spec.loader.exec_module(runner)


def go(code, **kw):
    with tempfile.TemporaryDirectory() as d:
        return runner.run(code, cwd=d, **kw)


def story(r):
    return [(s["line"], s["ev"]) for s in r["trace"]["steps"]]


class RunnerTests(unittest.TestCase):
    def test_output_and_steps(self):
        r = go("total = 0\nfor n in [1, 2]:\n    total = total + n\nprint(total)\n", trace=True)
        self.assertEqual(r["out"], "3\n")
        self.assertEqual(story(r), [(1, "line"), (2, "line"), (3, "line"), (2, "line"), (3, "line"), (2, "line"), (4, "line"), (4, "end")])
        self.assertEqual(r["trace"]["steps"][-1]["frames"][0]["vars"], [["total", {"t": "num", "s": "3"}], ["n", {"t": "num", "s": "2"}]])

    def test_conditions(self):
        r = go("x = 5\nif x > 9:\n    print('a')\nelif x > 3:\n    print('b')\nelse:\n    print('c')\nwhile x > 4:\n    x -= 1\n", trace=True)
        got = [(s["line"], s["cond"]) for s in r["trace"]["steps"] if "cond" in s]
        self.assertEqual(got, [(2, False), (4, True), (8, True), (8, False)])

    def test_calls_and_returns(self):
        r = go("def double(n):\n    return n * 2\n\nprint(double(4))\n", trace=True)
        self.assertEqual(story(r), [(1, "line"), (4, "line"), (1, "call"), (2, "line"), (2, "return"), (4, "end")])
        ret = r["trace"]["steps"][4]
        self.assertEqual((ret["ret"]["s"], ret["frames"][1]["name"]), ("8", "double"))

    def test_objects_share_references(self):
        r = go("a = [1]\nb = a\nb.append(2)\n", trace=True)
        last = r["trace"]["steps"][-1]
        ids = [v["id"] for _, v in last["frames"][0]["vars"]]
        self.assertEqual(ids[0], ids[1])
        self.assertEqual([i[1]["s"] for i in last["heap"][0]["items"]], ["1", "2"])

    def test_generator_pauses(self):
        r = go("def two():\n    yield 1\n    yield 2\n\nfor x in two():\n    print(x)\n", trace=True)
        self.assertEqual([s["how"] for s in r["trace"]["steps"] if "how" in s], ["yield", "resume", "yield", "resume"])
        self.assertEqual(r["out"], "1\n2\n")

    def test_class_bodies_are_not_steps(self):
        r = go("class Dog:\n    def __init__(self, name):\n        self.name = name\n\nd = Dog('Rex')\n", trace=True)
        self.assertEqual(story(r)[:4], [(1, "line"), (5, "line"), (2, "call"), (3, "line")])
        self.assertEqual(r["trace"]["steps"][-1]["heap"][0], {"id": 1, "type": "Dog", "kind": "object", "items": [["name", {"t": "str", "s": "'Rex'"}]]})

    def test_statement_over_several_lines_is_one_step(self):
        r = go("d = {\n    'a': 1,\n    'b': 2,\n}\nprint(d)\n", trace=True)
        self.assertEqual(story(r), [(1, "line"), (5, "line"), (5, "end")])

    def test_errors(self):
        r = go("def f(x):\n    return 10 / x\n\nf(0)\n", trace=True)
        self.assertEqual((r["problem"]["kind"], r["problem"]["line"], r["problem"]["type"]), ("runtime", 2, "ZeroDivisionError"))
        self.assertTrue(r["problem"]["msg"].startswith('Traceback (most recent call last):\n  File "main.py", line 4, in <module>'))
        self.assertEqual(r["trace"]["steps"][-1]["ev"], "error")
        self.assertEqual(r["trace"]["steps"][-1]["line"], 2)
        r = go("print('a'\nprint('b')\n")
        self.assertEqual((r["problem"]["kind"], r["problem"]["line"]), ("compile", 1))

    def test_caught_errors_leave_no_error_step(self):
        r = go("try:\n    int('x')\nexcept ValueError as e:\n    print('no')\n", trace=True)
        self.assertNotIn("problem", r)
        self.assertNotIn("error", [s["ev"] for s in r["trace"]["steps"]])

    def test_input_replay(self):
        code = "name = input('Name: ')\nprint('Hi', name)\n"
        r = go(code, interactive=True)
        self.assertTrue(r["needsInput"])
        self.assertEqual(r["out"], "Name: ")
        self.assertEqual(go(code, interactive=True, stdin=["Lina"])["out"], "Name: ‹Lina›\nHi Lina\n")
        self.assertEqual(go(code)["problem"]["type"], "EOFError")

    def test_limits(self):
        r = go("n = 0\nwhile True:\n    n += 1\n", trace=True, max_steps=50)
        self.assertEqual((len(r["trace"]["steps"]), r["trace"]["truncated"]), (50, True))
        problem = go("while True:\n    print('x' * 100)\n", max_out=5000)["problem"]
        self.assertEqual((problem["kind"], problem["line"]), ("limit", 2))

    def test_files_and_modules(self):
        files = {"helpers.py": "def shout(s):\n    return s.upper()\n", "notes.txt": "one\ntwo\n"}
        code = "import helpers\nprint(helpers.shout('hi'))\nwith open('notes.txt') as f:\n    print(len(f.readlines()))\n"
        self.assertEqual(go(code, files=files)["out"], "HI\n2\n")
        self.assertEqual(go(code)["problem"]["type"], "ModuleNotFoundError")

    def test_dataclass_and_exit(self):
        self.assertEqual(go("from dataclasses import dataclass\n@dataclass\nclass P:\n    x: int\nprint(P(3))\n")["out"], "P(x=3)\n")
        r = go("import sys\nprint('a')\nsys.exit('bye')\nprint('b')\n")
        self.assertEqual((r["out"], "problem" in r), ("a\nbye\n", False))

    def test_positions_match_javascript(self):
        r = go("print('😀')\nprint('x')\n", trace=True)
        self.assertEqual([s["o"] for s in r["trace"]["steps"]], [0, 3, 5])


if __name__ == "__main__":
    unittest.main()
