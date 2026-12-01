# -*- coding: utf-8 -*-
# 即時視窗最大值
# 實作 solve(nums, k)，回傳每個連續長度 k 視窗的最大值。若 nums 為空或 k 大於 n，回傳空陣列。
# 執行：python code-window-max.py

def solve(nums, k):
    return []


if __name__ == "__main__":
    import json, math
    from pathlib import Path
    from datetime import datetime, timezone
    cases = json.loads("[{\"args\":[[1,3,-1,-3,5,3,6,7],3],\"expected\":[3,3,5,5,6,7],\"label\":\"一般滑動\",\"tolerance\":0},{\"args\":[[9,8,7,6],2],\"expected\":[9,8,7],\"label\":\"最大值到期\",\"tolerance\":0},{\"args\":[[],1],\"expected\":[],\"label\":\"空輸入\",\"tolerance\":0},{\"args\":[[2,2,2],2],\"expected\":[2,2],\"label\":\"相同值\",\"tolerance\":0},{\"args\":[[-5,-1,-3],2],\"expected\":[-1,-1],\"label\":\"負數\",\"tolerance\":0},{\"args\":[[1,2,3],1],\"expected\":[1,2,3],\"label\":\"長度一\",\"tolerance\":0},{\"args\":[[1,2],3],\"expected\":[],\"label\":\"視窗大於資料\",\"tolerance\":0},{\"args\":[[1,2,3],3],\"expected\":[3],\"label\":\"完整視窗\",\"tolerance\":0}]")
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
    report = {"format": "course-python-result-v1", "course": "dsa", "id": "code-window-max", "passed": passed, "total": len(cases), "results": results, "at": datetime.now(timezone.utc).isoformat()}
    output = Path(__file__).with_suffix(".result.json")
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    print(str(passed) + "/" + str(len(cases)) + " passed")
    print("匯入網頁：", output)
    raise SystemExit(0 if passed == len(cases) else 1)
