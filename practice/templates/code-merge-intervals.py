# -*- coding: utf-8 -*-
# 合併維護時段
# 實作 solve(intervals)，合併所有重疊或相接的區間，依起點由小到大回傳。每段為 [start,end]，start ≤ end；相接的 [1,3] 與 [3,5] 要合成 [1,5]。
# 執行：python code-merge-intervals.py

def solve(intervals):
    return []


if __name__ == "__main__":
    import json, math
    from pathlib import Path
    from datetime import datetime, timezone
    cases = json.loads("[{\"args\":[[[1,3],[2,6],[8,10]]],\"expected\":[[1,6],[8,10]],\"label\":\"重疊\",\"tolerance\":0},{\"args\":[[[1,3],[3,5]]],\"expected\":[[1,5]],\"label\":\"相接\",\"tolerance\":0},{\"args\":[[]],\"expected\":[],\"label\":\"空輸入\",\"tolerance\":0},{\"args\":[[[2,3],[1,10],[4,5]]],\"expected\":[[1,10]],\"label\":\"完全包含\",\"tolerance\":0},{\"args\":[[[5,7],[1,2]]],\"expected\":[[1,2],[5,7]],\"label\":\"輸入未排序\",\"tolerance\":0},{\"args\":[[[-3,0],[-1,2]]],\"expected\":[[-3,2]],\"label\":\"負端點\",\"tolerance\":0},{\"args\":[[[1,1],[1,2]]],\"expected\":[[1,2]],\"label\":\"零長度\",\"tolerance\":0},{\"args\":[[[1,2],[1,2]]],\"expected\":[[1,2]],\"label\":\"重複區間\",\"tolerance\":0}]")
    def equal(actual, expected, tolerance=0):
        if isinstance(expected, bool):
            return type(actual) is bool and actual == expected
        if isinstance(expected, (int, float)):
            return type(actual) in (int, float) and math.isfinite(actual) and abs(actual-expected) <= tolerance
        if isinstance(expected, list):
            return isinstance(actual, list) and len(actual) == len(expected) and all(equal(a, b, tolerance) for a, b in zip(actual, expected))
        return actual == expected
    results = []
    for case in cases:
        try:
            actual = solve(*case["args"])
            ok = equal(actual, case["expected"], case.get("tolerance", 0))
            json.dumps(actual, allow_nan=False)
            results.append({"passed": ok, "actual": actual})
            print(("PASS " if ok else "FAIL ") + case["label"])
            if not ok:
                print("  input:", case["args"], "\n  expected:", case["expected"], "\n  actual:", actual)
        except Exception as error:
            results.append({"passed": False, "error": type(error).__name__ + ": " + str(error)})
            print("FAIL", case["label"], type(error).__name__, str(error))
    passed = sum(item["passed"] for item in results)
    report = {"format": "course-python-result-v1", "course": "dsa", "id": "code-merge-intervals", "passed": passed, "total": len(cases), "results": results, "at": datetime.now(timezone.utc).isoformat()}
    output = Path(__file__).with_suffix(".result.json")
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    print(str(passed) + "/" + str(len(cases)) + " passed")
    print("匯入網頁：", output)
    raise SystemExit(0 if passed == len(cases) else 1)
