# -*- coding: utf-8 -*-
"""End-to-end checks for the independent-process Python judge."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]

class PythonJudgeTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory(prefix="dsa-judge-")
        self.folder = Path(self.temporary.name)
        shutil.copyfile(ROOT / "practice/judge.py", self.folder / "judge.py")
        fixtures = [{"id":"code-test","tests":[{"args":[0],"expected":0,"label":"zero"},{"args":[3],"expected":6,"label":"value"}]}]
        (self.folder / "fixtures.json").write_text(json.dumps(fixtures), encoding="utf-8")

    def tearDown(self):
        self.temporary.cleanup()

    def run_solution(self, source):
        solution = self.folder / "answer.py"
        solution.write_text(source, encoding="utf-8")
        result = subprocess.run([sys.executable, "-X", "utf8", str(self.folder / "judge.py"), "code-test", str(solution), "--report", str(self.folder / "report.json")], capture_output=True, text=True, encoding="utf-8", timeout=10)
        report = json.loads((self.folder / "report.json").read_text(encoding="utf-8"))
        return result, report

    def test_real_solution_and_prints(self):
        result, report = self.run_solution('print("debug")\ndef solve(x):\n    print(x)\n    return 2*x\n')
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(report["passed"], 2)
        self.assertEqual(report["results"][0]["actual"], 0)

    def test_failed_counterexample(self):
        result, report = self.run_solution("def solve(x):\n    return x\n")
        self.assertEqual(result.returncode, 1)
        self.assertEqual(report["passed"], 1)
        self.assertIn("expected:", result.stdout)
        self.assertEqual(report["results"][1]["actual"], 3)

    def test_runtime_exception_and_syntax(self):
        for source in ("def solve(x):\n    raise ValueError('bad input')\n", "def solve("):
            result, report = self.run_solution(source)
            self.assertEqual(result.returncode, 1)
            self.assertEqual(report["passed"], 0)
            self.assertTrue(all("error" in row for row in report["results"]))

    def test_nontermination(self):
        result, report = self.run_solution("def solve(x):\n    while True:\n        pass\n")
        self.assertEqual(result.returncode, 1)
        self.assertEqual(report["passed"], 0)
        self.assertTrue(all("2 秒" in row["error"] for row in report["results"]))

if __name__ == "__main__":
    unittest.main()
