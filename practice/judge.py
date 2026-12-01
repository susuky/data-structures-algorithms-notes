#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Run one practice solution against independent cases in separate Python processes."""
import argparse
import json
import math
from pathlib import Path
import subprocess
import sys
from datetime import datetime, timezone

ROOT = Path(__file__).resolve().parent
CHILD = """
import contextlib, io, json, runpy, sys
try:
    with contextlib.redirect_stdout(io.StringIO()):
        module = runpy.run_path(sys.argv[1])
        actual = module['solve'](*json.loads(sys.argv[2]))
    print(json.dumps({'actual': actual}, ensure_ascii=False, allow_nan=False))
except BaseException as error:
    print(json.dumps({'error': type(error).__name__ + ': ' + str(error)}, ensure_ascii=False))
"""

def equal(actual, expected, tolerance=0):
    if isinstance(expected, bool):
        return type(actual) is bool and actual == expected
    if isinstance(expected, (int, float)):
        return type(actual) in (int, float) and math.isfinite(actual) and abs(actual - expected) <= tolerance
    if isinstance(expected, list):
        return isinstance(actual, list) and len(actual) == len(expected) and all(equal(a, b, tolerance) for a, b in zip(actual, expected))
    return actual == expected

def main():
    parser = argparse.ArgumentParser(description="評測 Python solve 函式，每個案例最多 2 秒。")
    parser.add_argument("challenge", help="例如 code-lower-bound")
    parser.add_argument("solution", type=Path, help="包含 solve 函式的 .py 檔")
    parser.add_argument("--report", type=Path, default=Path("python-result.json"), help="可匯入網頁的評測紀錄")
    args = parser.parse_args()
    fixtures = json.loads((ROOT / "fixtures.json").read_text(encoding="utf-8"))
    challenge = next((c for c in fixtures if c["id"] == args.challenge), None)
    if challenge is None:
        parser.error("題目不存在。可用題目：" + ", ".join(c["id"] for c in fixtures))
    solution = args.solution.resolve()
    if not solution.is_file():
        parser.error("請指定已存在的 Python 檔案：" + str(solution))
    results = []
    for case in challenge["tests"]:
        try:
            completed = subprocess.run(
                [sys.executable, "-I", "-X", "utf8", "-c", CHILD, str(solution), json.dumps(case["args"], ensure_ascii=False)],
                capture_output=True, text=True, encoding="utf-8", timeout=2,
            )
            try:
                response = json.loads(completed.stdout)
            except (ValueError, TypeError):
                response = {"error": completed.stderr.strip() or "程式提前結束，未回傳結果。"}
            ok = "error" not in response and equal(response.get("actual"), case["expected"], case.get("tolerance", 0))
            result = {"passed": ok, "label": case["label"], **response}
        except subprocess.TimeoutExpired:
            result = {"passed": False, "label": case["label"], "error": "超過 2 秒，已停止。"}
        results.append(result)
        print(("PASS " if result["passed"] else "FAIL ") + case["label"])
        if not result["passed"]:
            print("  input:", json.dumps(case["args"], ensure_ascii=False))
            print("  expected:", json.dumps(case["expected"], ensure_ascii=False))
            print("  actual:", result.get("error", result.get("actual")))
    passed = sum(r["passed"] for r in results)
    report = {
        "format": "course-python-result-v1", "course": "dsa",
        "id": challenge["id"], "passed": passed, "total": len(results),
        "results": results, "at": datetime.now(timezone.utc).isoformat(),
    }
    args.report.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"{passed}/{len(results)} passed")
    print("匯入網頁：", args.report.resolve())
    return 0 if passed == len(results) else 1

if __name__ == "__main__":
    raise SystemExit(main())
