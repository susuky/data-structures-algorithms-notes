"""Run course regression and packaging checks locally, not on GitHub Actions."""
import os
from pathlib import Path
import shlex
import subprocess
import sys
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]

def run(command, cwd=".", edition=None):
    args = shlex.split(command.replace("$RUNNER_TEMP", env["COURSE_TEST_ARTIFACT_DIR"].replace("\\", "/")))
    if args[0] == "python":
        args[0] = sys.executable
    run_env = env if edition is None else dict(env, COURSE_ENTRY=edition)
    print("> " + command, flush=True)
    subprocess.run(args, cwd=ROOT / cwd, env=run_env, check=True)

if __name__ == "__main__":
    with TemporaryDirectory(prefix="course-check-") as temporary:
        env = os.environ.copy()
        env.setdefault("COURSE_TEST_ARTIFACT_DIR", temporary)
        env.setdefault("COURSE_SCREENSHOTS", temporary)
        env.setdefault("PYTHONIOENCODING", "utf-8")
        run('python practice/projects/build_downloads.py')
        run('node practice/generate.js')
        run('python build.py')
        run('python tests/test_build.py')
        run('python tests/test_packaging_portability.py')
        run('python tests/test_category_coverage.py')
        run('python tests/test_curriculum_expansion.py')
        for path in sorted(ROOT.glob('tests/examples_*.py')):
            run('python ' + path.relative_to(ROOT).as_posix())
        run('python tests/test_python_judge.py')
        run('python tests/test_transfer_projects.py')
        run('python tests/test_engineering_projects.py')
        run('python tests/test_capstone_projects.py')
        run('node --check source/reader.js')
        run('node --check source/app.js')
        run('node --check source/labs.js')
        run('node tests/test_labs.js')
        run('node tests/test_extended_labs.js')
        run('node --check source/exploration-studio.js')
        run('node tests/test_exploration_studio.js')
        run('node tests/test_dom.mjs')
        run('node tests/test_training.js')
        run('node tests/test_learning_coach.js')
        run('node tests/test_progress_transfer.js')
        run('node tests/test_recall_practice.js')
        run('node tests/test_transfer_lab.js')
        run('node tests/test_transfer_assessment.js')
        run('node tests/test_engineering_path.js')
        run('node tests/test_growth_path.js')
        run('node tests/test_training_evidence.js')
        run('node tests/test_solo_progress.js')
        run('node tests/test_capstone_visuals.js')
        run('node tests/test_engineering_review.js')
        run('node tests/test_curriculum_expansion.js')
        run('node tests/test_code_arena.js')
        run('node tests/test_arena_polyglot.js')
        run('node tests/test_arena_depth.js')
        run('node tests/test_practice_package.js')
        for path in sorted(ROOT.glob('source/models-*.js')):
            run('node --check ' + path.relative_to(ROOT).as_posix())
        for path in sorted(ROOT.glob('source/topic-labs.js')):
            run('node --check ' + path.relative_to(ROOT).as_posix())
        for path in sorted(ROOT.glob('source/category-ui.js')):
            run('node --check ' + path.relative_to(ROOT).as_posix())
        for path in sorted(ROOT.glob('tests/test_models_*.js')):
            run('node ' + path.relative_to(ROOT).as_posix())
        run('node tests/test_training_browser.js')
        run('node tests/test_learning_coach_browser.js')
        run('node tests/test_training_storage_browser.js')
        run('node tests/test_code_arena_browser.js index.html')
        run('node tests/test_arena_polyglot_browser.js index.html')
        run('node tests/test_browser.js')
        run('python tests/test_search_ranking_browser.py')
        run('python tests/test_reading_continuity_browser.py')
        run('python tests/test_training_evidence_browser.py')
        run('python tests/test_transfer_assessment_browser.py')
        run('node tests/test_topic_browser.js')
        run('node tests/test_exploration_browser.js')
        run('node tests/test_curriculum_browser.js')
        run('node tests/test_learning_experience.js')
        run('node tests/test_first_action_browser.js')
        run('node tests/test_recall_browser.js')
        run('node tests/test_learning_extensions_browser.js')
        run('node tests/test_transfer_lab_browser.js')
        run('node tests/test_course_sync_browser.js')
        run('python tests/test_adaptive_goal_browser.py --local-only')
        run('python tests/test_engineering_review_browser.py --integrated')
        run('python tests/test_engineering_projects.py --browser EngineeringDownloadsTests.test_downloaded_lessons_mobile_and_dark')
        run('node tests/test_engineering_browser.js')
        run('node tests/test_engineering_storage_browser.js')
        run('node tests/test_growth_browser.js')
        run('node tests/test_advanced_curriculum_browser.js')
        run('node tests/test_interview_browser.js')
        run('node tests/test_ux_review_browser.js')
        run('node tests/test_home_navigation_browser.js')
        run('node tests/test_package_browser.js')
        for edition in ("index.html", "offline.html"):
            run('node tests/test_capstone_visuals_browser.js', edition=edition)
            run('node tests/test_capstone_visuals_download_browser.js', edition=edition)
        run('python tools/package_source.py')
        run('python tests/test_source_package.py')
        run('python tests/test_autograd_engine.py')
        print("Local course checks passed.")
