"""The reference packages must pass; the supplied broken starters must fail."""
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class ProjectPackageTests(unittest.TestCase):
    def test_reference_and_real_bug_detection(self):
        for name in ("profile_index", "concurrent_ledger", "attention_stream"):
            script = ROOT / "practice" / "projects" / name / "test_project.py"
            with self.subTest(project=name, version="reference"):
                result = subprocess.run([sys.executable, str(script), "--module", "reference"], capture_output=True, text=True, timeout=30)
                self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            with self.subTest(project=name, version="starter"):
                result = subprocess.run([sys.executable, str(script), "--module", "starter"], capture_output=True, text=True, timeout=30)
                self.assertNotEqual(result.returncode, 0, "The test suite must expose the supplied defects.")
                self.assertTrue("FAIL" in result.stderr or "ERROR" in result.stderr, result.stderr)


if __name__ == "__main__":
    unittest.main()
