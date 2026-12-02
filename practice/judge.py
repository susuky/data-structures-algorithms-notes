#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Run offline practice cases and scaling probes in independent Python processes."""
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
class MeasuredList(list):
    def __init__(self, values, meter):
        super().__init__(values)
        self.meter = meter
    def __getitem__(self, key):
        if isinstance(key, slice):
            value = super().__getitem__(key)
            self.meter[0] += len(value)
            return MeasuredList(value, self.meter)
        self.meter[0] += 1
        value = super().__getitem__(key)
        return MeasuredList(value, self.meter) if isinstance(value, list) else value
    def __iter__(self):
        for i in range(len(self)):
            yield self[i]
    def copy(self):
        return self[:]
    def index(self, value, *args):
        start = args[0] if args else 0
        stop = args[1] if len(args) > 1 else len(self)
        for i in range(start, min(stop, len(self))):
            if self[i] == value:
                return i
        raise ValueError(str(value) + ' is not in list')
try:
    payload = json.load(sys.stdin)
    meter = [0]
    args = payload['args']
    if payload['measured']:
        args = [MeasuredList(x, meter) if isinstance(x, list) else x for x in args]
    with contextlib.redirect_stdout(io.StringIO()):
        module = runpy.run_path(sys.argv[1])
        actual = module['solve'](*args)
    response = {'actual': actual, 'reads': meter[0]}
    print(json.dumps(response, ensure_ascii=False, allow_nan=False))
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
    if isinstance(expected, dict):
        return isinstance(actual, dict) and actual.keys() == expected.keys() and all(equal(actual[k], expected[k], tolerance) for k in expected)
    return actual == expected

def run_case(solution, case, measured=False):
    try:
        completed = subprocess.run(
            [sys.executable, "-I", "-X", "utf8", "-c", CHILD, str(solution)],
            input=json.dumps({"args": case["args"], "measured": measured}, ensure_ascii=False),
            capture_output=True, text=True, encoding="utf-8", timeout=2,
        )
        try:
            response = json.loads(completed.stdout)
        except (ValueError, TypeError):
            response = {"error": completed.stderr.strip() or "程式提前結束，未回傳結果。"}
    except subprocess.TimeoutExpired:
        response = {"error": "超過 2 秒，已停止。"}
    correct = "error" not in response and equal(response.get("actual"), case["expected"], case.get("tolerance", 0))
    if measured:
        reads = response.get("reads", 0)
        return {**response, "n": case["n"], "limit": case["limit"], "label": case["label"],
                "correct": correct, "passed": correct and reads <= case["limit"]}
    return {**response, "passed": correct, "label": case["label"]}

def short(value):
    text = json.dumps(value, ensure_ascii=False)
    return text if len(text) <= 1200 else text[:1200] + "…"

def main():
    parser = argparse.ArgumentParser(description="評測 Python solve 函式，每個案例與操作量檢查最多 2 秒。")
    parser.add_argument("challenge", help="例如 code-kmp-matches")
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
        result = run_case(solution, case)
        results.append(result)
        print(("PASS " if result["passed"] else "FAIL ") + case["label"])
        if not result["passed"]:
            print("  input:", short(case["args"]))
            print("  expected:", short(case["expected"]))
            print("  actual:", result.get("error", short(result.get("actual"))))
    performance = []
    for probe in challenge.get("performance", []):
        result = run_case(solution, probe, measured=True)
        performance.append(result)
        print(("PASS " if result["passed"] else "FAIL ") + "n=" + str(probe["n"]) + " " + probe["label"])
        print("  reads:", result.get("reads", 0), "limit:", probe["limit"])
        if result.get("error"):
            print("  error:", result["error"])
    passed = sum(r["passed"] for r in results)
    report = {
        "format": "course-python-result-v2", "course": "dsa",
        "id": challenge["id"], "passed": passed, "total": len(results),
        "results": results, "performance": performance,
        "at": datetime.now(timezone.utc).isoformat(),
    }
    args.report.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"{passed}/{len(results)} passed")
    if performance:
        print(str(sum(r["passed"] for r in performance)) + "/" + str(len(performance)) + " access probes passed")
    print("匯入網頁：", args.report.resolve())
    return 0 if passed == len(results) and all(r["passed"] for r in performance) else 1

if __name__ == "__main__":
    raise SystemExit(main())
