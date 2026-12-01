# -*- coding: utf-8 -*-
# 把所有達標區間算進來
# 實作 solve(nums, target)，回傳總和等於 target 的非空連續子陣列數量。nums 可包含負數與 0。
# 執行：python code-prefix-count.py

def solve(nums, target):
    return 0


if __name__ == "__main__":
    import json, math
    from pathlib import Path
    from datetime import datetime, timezone
    cases = json.loads("[{\"args\":[[1,1,1],2],\"expected\":2,\"label\":\"相同值不同起點\",\"tolerance\":0},{\"args\":[[1,-1,0],0],\"expected\":3,\"label\":\"負數與零\",\"tolerance\":0},{\"args\":[[],0],\"expected\":0,\"label\":\"不計空區間\",\"tolerance\":0},{\"args\":[[0,0,0],0],\"expected\":6,\"label\":\"所有前綴相同\",\"tolerance\":0},{\"args\":[[-2,-1,-2],-3],\"expected\":2,\"label\":\"負目標\",\"tolerance\":0},{\"args\":[[3],3],\"expected\":1,\"label\":\"從索引零開始\",\"tolerance\":0},{\"args\":[[1,2,3],7],\"expected\":0,\"label\":\"無解\",\"tolerance\":0},{\"args\":[[2,-2,2,-2],0],\"expected\":4,\"label\":\"交替前綴\",\"tolerance\":0}]")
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
    report = {"format": "course-python-result-v1", "course": "dsa", "id": "code-prefix-count", "passed": passed, "total": len(cases), "results": results, "at": datetime.now(timezone.utc).isoformat()}
    output = Path(__file__).with_suffix(".result.json")
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    print(str(passed) + "/" + str(len(cases)) + " passed")
    print("匯入網頁：", output)
    raise SystemExit(0 if passed == len(cases) else 1)
