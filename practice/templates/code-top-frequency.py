# -*- coding: utf-8 -*-
# 熱門項目的固定平手規則
# 實作 solve(nums, k)，回傳出現次數最多的 k 個不同整數。次數由高到低；次數相同時數值由小到大。k 超過不同值數量時全部回傳。
# 執行：python code-top-frequency.py

def solve(nums, k):
    return []


if __name__ == "__main__":
    import json, math
    from pathlib import Path
    from datetime import datetime, timezone
    cases = json.loads("[{\"args\":[[1,1,1,2,2,3],2],\"expected\":[1,2],\"label\":\"依次數\",\"tolerance\":0},{\"args\":[[3,2,1],2],\"expected\":[1,2],\"label\":\"同頻率\",\"tolerance\":0},{\"args\":[[],3],\"expected\":[],\"label\":\"空輸入\",\"tolerance\":0},{\"args\":[[1,2],0],\"expected\":[],\"label\":\"不取項目\",\"tolerance\":0},{\"args\":[[-1,-1,2,2],2],\"expected\":[-1,2],\"label\":\"負數平手\",\"tolerance\":0},{\"args\":[[10,2,10,2],9],\"expected\":[2,10],\"label\":\"數值排序\",\"tolerance\":0},{\"args\":[[4,4,4],3],\"expected\":[4],\"label\":\"不同值不足\",\"tolerance\":0},{\"args\":[[2,3,3,4,4,1],3],\"expected\":[3,4,1],\"label\":\"跨頻率平手\",\"tolerance\":0}]")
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
    report = {"format": "course-python-result-v1", "course": "dsa", "id": "code-top-frequency", "passed": passed, "total": len(cases), "results": results, "at": datetime.now(timezone.utc).isoformat()}
    output = Path(__file__).with_suffix(".result.json")
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    print(str(passed) + "/" + str(len(cases)) + " passed")
    print("匯入網頁：", output)
    raise SystemExit(0 if passed == len(cases) else 1)
