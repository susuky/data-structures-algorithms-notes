"""Run the actual built HTML capstone download and verify learner report semantics."""
import base64
from html.parser import HTMLParser
import io
import json
from pathlib import Path
from download_support import course_path, download_bytes
import shutil
import subprocess
import sys
import tempfile
import unittest
import zipfile

ROOT=Path(__file__).resolve().parents[1]

class Download(HTMLParser):
    def __init__(self):
        super().__init__();self.href=None
    def handle_starttag(self,tag,attrs):
        item=dict(attrs)
        if tag=="a" and item.get("id")=="eng-download-capstone-mixed-systems":
            self.href=item.get("href")

class CapstoneTests(unittest.TestCase):
    def test_actual_download_independent_oracles_and_learner(self):
        parser=Download();parser.feed(course_path(ROOT).read_text(encoding="utf-8"))
        prefix="data:application/zip;base64,"
        self.assertTrue(parser.href and parser.href.startswith((prefix, 'downloads/projects/')))
        with tempfile.TemporaryDirectory() as directory:
            with zipfile.ZipFile(io.BytesIO(download_bytes(parser.href))) as archive:
                archive.extractall(directory)
            project=Path(directory)/"capstone-mixed-systems"
            result=subprocess.run([sys.executable,"-B","test_project.py"],cwd=project,capture_output=True,text=True,timeout=60)
            self.assertEqual(result.returncode,0,result.stdout+result.stderr)
            original=subprocess.run([sys.executable,"-B","evaluate.py","--module","starter","--cases","3","--report","starter.json"],
                                    cwd=project,capture_output=True,text=True,timeout=60)
            self.assertEqual(original.returncode,1,original.stdout+original.stderr)
            starter=json.loads((project/"starter.json").read_text(encoding="utf-8"))
            self.assertFalse(starter["passed"])
            self.assertTrue(all(not check["passed"] for check in starter["checks"]))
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
