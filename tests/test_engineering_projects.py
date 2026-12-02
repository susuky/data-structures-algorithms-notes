"""Exercise the engineering projects learners download from the built course."""
import base64
from contextlib import contextmanager
from html.parser import HTMLParser
import io
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import unittest
import zipfile

ROOT = Path(__file__).resolve().parents[1]
ZIP_PREFIX = "data:application/zip;base64,"
COMMON_FILES = {"README.md", "lesson.html", "metadata.json"}
CAREER_FILES = COMMON_FILES | {
    "interview-prompts.json", "project-brief.md", "review-rubric.md", "weekly-review.md",
}


REQUIRED_FILES = {
    "runtime-engineering": COMMON_FILES | {
        "reference.py", "starter.py", "test_project.py", "benchmark.py", "source_demo.py",
    },
    "codebase-engineering": COMMON_FILES | {
        "reference.py", "starter.py", "test_project.py", "benchmark.py", "cli.py",
        "source_walk.py", "catalog/__init__.py", "catalog/api.py", "catalog/models.py",
        "catalog/repository.py", "catalog/service.py",
    },
    "career": CAREER_FILES,
}

class DownloadLinks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = {}

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        identifier = attributes.get("id", "")
        if tag == "a" and identifier.startswith("eng-download-"):
            self.links.setdefault(identifier.removeprefix("eng-download-"), []).append(
                attributes.get("href", "")
            )


class EngineeringDownloadsTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        parser = DownloadLinks()
        parser.feed((ROOT / "index.html").read_text(encoding="utf-8"))
        cls.downloads = parser.links

    @contextmanager
    def downloaded(self, identifier):
        """Run only files extracted from the actual anchor, never source-tree imports."""
        links = self.downloads.get(identifier, [])
        self.assertEqual(len(links), 1, "Expected one download for " + identifier)
        self.assertTrue(links[0].startswith(ZIP_PREFIX), identifier)
        data = base64.b64decode(links[0][len(ZIP_PREFIX):])
        with tempfile.TemporaryDirectory(prefix="engineering-download-") as temporary:
            with zipfile.ZipFile(io.BytesIO(data)) as archive:
                archive.extractall(temporary)
            project = Path(temporary) / identifier
            for relative in REQUIRED_FILES[identifier]:
                self.assertTrue((project / relative).is_file(), identifier + "/" + relative)
            metadata = json.loads((project / "metadata.json").read_text(encoding="utf-8"))
            self.assertEqual(metadata["id"], identifier)
            yield project

    def run_project(self, project, *arguments, expected=0, minimum_tests=None):
        result = subprocess.run(
            [sys.executable, "-B", "-X", "utf8"] + list(arguments),
            cwd=project, capture_output=True, text=True, encoding="utf-8", timeout=120,
        )
        output = result.stdout + result.stderr
        self.assertEqual(result.returncode, expected, " ".join(arguments) + "\n" + output)
        if minimum_tests is not None:
            match = re.search(r"Ran (\d+) tests? in ", output)
            self.assertIsNotNone(match, output)
            self.assertGreaterEqual(int(match.group(1)), minimum_tests, output)
            self.assertRegex(output, r"(?m)^OK\s*$")
        return output

    def test_downloads_contain_the_complete_projects(self):
        for identifier in REQUIRED_FILES:
            with self.subTest(project=identifier), self.downloaded(identifier) as project:
                self.assertTrue((project / "README.md").read_text(encoding="utf-8").strip())
                self.assertTrue((project / "lesson.html").read_text(encoding="utf-8").strip())

    def test_career_download_contains_worked_interview_prompts(self):
        with self.downloaded("career") as project:
            prompts = json.loads((project / "interview-prompts.json").read_text(encoding="utf-8"))
            self.assertTrue(prompts)
            for prompt in prompts:
                with self.subTest(question=prompt.get("id")):
                    for key in ("id", "title", "prompt", "hint", "answer"):
                        self.assertTrue(prompt[key].strip(), key)
                    self.assertGreater(prompt["minutes"], 0)
                    self.assertTrue(prompt["followups"])
                    self.assertTrue(all(question.strip() for question in prompt["followups"]))
            for name in ("project-brief.md", "review-rubric.md", "weekly-review.md"):
                self.assertTrue((project / name).read_text(encoding="utf-8").strip(), name)

    def test_runtime_download_runs_reference_suite(self):
        with self.downloaded("runtime-engineering") as project:
            self.run_project(project, "test_project.py", "--module", "reference", minimum_tests=17)

    def test_runtime_original_starter_exposes_the_lost_update(self):
        with self.downloaded("runtime-engineering") as project:
            output = self.run_project(
                project, "test_project.py", "--module", "starter",
                "RuntimeTests.test_aligned_race_keeps_every_increment", expected=1,
            )
            self.assertIn("FAIL: test_aligned_race_keeps_every_increment", output)
            self.assertIn("FAILED (failures=1)", output)

    def test_codebase_download_runs_reference_suite(self):
        with self.downloaded("codebase-engineering") as project:
            self.run_project(project, "test_project.py", "--module", "reference", minimum_tests=19)

    def test_codebase_original_starter_exposes_tenant_leakage(self):
        with self.downloaded("codebase-engineering") as project:
            output = self.run_project(
                project, "test_project.py", "--module", "starter",
                "CatalogTests.test_tenant_isolation_with_same_query", expected=1,
            )
            self.assertIn("FAIL: test_tenant_isolation_with_same_query", output)
            self.assertIn("FAILED (failures=1)", output)


if __name__ == "__main__":
    unittest.main(verbosity=2)
