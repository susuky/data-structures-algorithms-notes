"""Exercise the engineering projects learners download from the built course."""
import base64
import html
import os
from contextlib import contextmanager
from html.parser import HTMLParser
import io
import json
from pathlib import Path
from download_support import course_path, download_bytes
import re
import subprocess
import sys
import tempfile
import unittest
import zipfile

BROWSER_CHECKS = "--browser" in sys.argv
if BROWSER_CHECKS:
    sys.argv.remove("--browser")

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
        parser.feed(course_path(ROOT).read_text(encoding="utf-8"))
        cls.downloads = parser.links

    @contextmanager
    def downloaded(self, identifier):
        """Run only files extracted from the actual anchor, never source-tree imports."""
        links = self.downloads.get(identifier, [])
        self.assertEqual(len(links), 1, "Expected one download for " + identifier)
        self.assertTrue(links[0].startswith((ZIP_PREFIX, 'downloads/projects/')), identifier)
        data = download_bytes(links[0])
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

    def test_all_downloaded_lessons_are_standalone_documents(self):
        """The ZIP's entry page must work without the surrounding textbook."""
        expected = {
            json.loads(path.read_text(encoding="utf-8"))["id"]
            for folder in ("engineering", "capstones")
            for path in (ROOT / "practice" / folder).glob("*/metadata.json")
        }
        self.assertEqual(set(self.downloads), expected)
        for identifier, links in self.downloads.items():
            with self.subTest(project=identifier):
                self.assertEqual(len(links), 1)
                with zipfile.ZipFile(io.BytesIO(download_bytes(links[0]))) as archive:
                    metadata = json.loads(archive.read(identifier + "/metadata.json"))
                    lesson = archive.read(identifier + "/lesson.html").decode("utf-8")
                self.assertTrue(lesson.lower().startswith("<!doctype html>"))
                self.assertIn('<meta charset="utf-8">', lesson)
                self.assertIn('name="viewport" content="width=device-width,initial-scale=1"', lesson)
                self.assertIn("<title>" + html.escape(metadata["title"]) + "</title>", lesson)
                self.assertIn("<main>", lesson)
                self.assertTrue(lesson.rstrip().endswith("</html>"))

    if BROWSER_CHECKS:
        def test_downloaded_lessons_mobile_and_dark(self):
            """Open actual extracted packages with a mobile layout viewport."""
            from playwright.sync_api import sync_playwright
            with tempfile.TemporaryDirectory(prefix="lesson-browser-") as directory, sync_playwright() as p:
                browser = p.chromium.launch(
                    headless=True, executable_path=os.environ.get("CHROMIUM_PATH")
                )
                try:
                    for identifier, links in self.downloads.items():
                        with zipfile.ZipFile(io.BytesIO(download_bytes(links[0]))) as archive:
                            archive.extractall(directory)
                        project = Path(directory) / identifier
                        metadata = json.loads((project / "metadata.json").read_text(encoding="utf-8"))
                        for mode, width, mobile in (("light", 390, True), ("dark", 390, True), ("light", 1440, False)):
                            with self.subTest(project=identifier, mode=mode, width=width):
                                context = browser.new_context(
                                    viewport={"width": width, "height": 844},
                                    is_mobile=mobile, color_scheme=mode, offline=True,
                                )
                                try:
                                    page = context.new_page()
                                    page.goto((project / "lesson.html").as_uri())
                                    self.assertEqual(page.title(), metadata["title"])
                                    self.assertEqual(page.locator("h1").inner_text(), metadata["title"])
                                    layout = page.evaluate("""() => ({
                                      width: innerWidth,
                                      scroll: document.documentElement.scrollWidth,
                                      fontSize: parseFloat(getComputedStyle(document.body).fontSize),
                                      paper: getComputedStyle(document.body).backgroundColor,
                                      ink: getComputedStyle(document.body).color,
                                      mainWidth: document.querySelector('main').getBoundingClientRect().width,
                                      text: document.querySelector('main').innerText.length,
                                      charset: document.characterSet,
                                      failures: [...document.querySelectorAll('pre,table')].filter(el => {
                                        const r=el.getBoundingClientRect();
                                        return r.right>innerWidth+1 || r.left<0;
                                      }).length
                                    })""")
                                    self.assertEqual(layout["width"], width, "Missing mobile viewport")
                                    self.assertLessEqual(layout["scroll"], width + 1)
                                    self.assertGreaterEqual(layout["fontSize"], 17)
                                    self.assertGreater(layout["text"], 100)
                                    self.assertEqual(layout["charset"], "UTF-8")
                                    self.assertEqual(layout["failures"], 0)
                                    self.assertLessEqual(layout["mainWidth"], 900)
                                    self.assertNotEqual(layout["paper"], layout["ink"])
                                    if mode == "dark":
                                        self.assertEqual(layout["paper"], "rgb(23, 33, 30)")
                                    for box in page.locator("details").all():
                                        if not box.evaluate("(el) => el.open"):
                                            box.locator(":scope > summary").click()
                                        self.assertTrue(box.evaluate("(el) => el.open"))
                                finally:
                                    context.close()
                finally:
                    browser.close()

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
