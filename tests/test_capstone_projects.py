"""Run the complete downloaded-style capstone from an isolated directory."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT=Path(__file__).resolve().parents[1]

class CapstoneTests(unittest.TestCase):
    def test_independent_oracles_and_editable_learner(self):
        with tempfile.TemporaryDirectory() as directory:
            project=Path(directory)/"mixed-systems"
            shutil.copytree(ROOT/"practice/capstones/mixed-systems",project,ignore=shutil.ignore_patterns("__pycache__","runs"))
            result=subprocess.run([sys.executable,"-B","test_project.py"],cwd=project,capture_output=True,text=True,timeout=60)
            self.assertEqual(result.returncode,0,result.stdout+result.stderr)
            shutil.copyfile(project/"reference.py",project/"learner.py")
            result=subprocess.run([sys.executable,"-B","evaluate.py","--module","learner","--seed","9876","--cases","200","--report","result.json"],
                                  cwd=project,capture_output=True,text=True,timeout=60)
            self.assertEqual(result.returncode,0,result.stdout+result.stderr)
            report=json.loads((project/"result.json").read_text(encoding="utf-8"))
            self.assertEqual(report["format"],"course-capstone-result")
            self.assertEqual(report["implementation"],"learner")
            self.assertTrue(report["passed"])
            self.assertEqual(report["metrics"]["cases"],800)

if __name__=="__main__":
    unittest.main(verbosity=2)
