"""The diagrams show bytecode, hash values and character codes. Are they the real ones?

    python -m unittest tests/test_visual_data.py          (Python 3.14; the Java part needs a JDK on the PATH or in JAVA_HOME)
"""

import dis
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import unittest

VISUALS = pathlib.Path(__file__).resolve().parent.parent / "src" / "visuals"
LANGUAGE = (VISUALS / "language.tsx").read_text(encoding="utf-8")


def strings(name):
    """The texts of `const NAME = [...]` or `const NAME = '...'` in language.tsx."""
    line = re.search(rf"^const {name} = (.*);$", LANGUAGE, re.M).group(1)
    return [s.replace("\\n", "\n") for s in re.findall(r"'((?:[^'\\]|\\.)*)'", line)]


def tool(name):
    home = os.environ.get("JAVA_HOME")
    return shutil.which(name, path=str(pathlib.Path(home) / "bin") if home else None)


class VisualData(unittest.TestCase):
    @unittest.skipUnless(sys.version_info[:2] == (3, 14), "the listing is from Python 3.14")
    def test_python_bytecode(self):
        real = []
        for i in dis.get_instructions(compile(strings("PY_SRC")[0], "main.py", "exec")):
            if i.opname == "RESUME":  # bookkeeping at the start of every program; the diagram leaves it out
                continue
            arg = i.argrepr or ("" if i.arg is None or i.opname in ("PUSH_NULL", "POP_TOP", "RETURN_VALUE") else str(i.arg))
            real.append(f"{i.opname:<17}{arg}".rstrip())
        self.assertEqual(real, [re.sub(r"^(\S+)\s+", lambda m: f"{m[1]:<17}", s) for s in strings("PY_BC")])

    @unittest.skipUnless(tool("javac"), "needs a JDK")
    def test_java_bytecode(self):
        with tempfile.TemporaryDirectory() as d:
            body = strings("JAVA_SRC")[0].replace("\n", "\n        ")
            pathlib.Path(d, "Main.java").write_text(f"public class Main {{\n    public static void main(String[] args) {{\n        {body}\n    }}\n}}\n")
            subprocess.run([tool("javac"), "Main.java"], cwd=d, check=True)
            listing = subprocess.run([tool("javap"), "-c", "Main"], cwd=d, check=True, capture_output=True, text=True).stdout
        code = listing.split("main(java.lang.String[])")[1]
        real = []
        for op, note in re.findall(r"^\s+\d+: (\S+)(?:.*// (.*))?$", code, re.M):
            if "java/lang/System.out" in note:
                op += "     System.out"
            elif "println:(I)V" in note:
                op += " println(int)"
            real.append(op)
        self.assertEqual(real, strings("JAVA_BC"))


if __name__ == "__main__":
    unittest.main()
