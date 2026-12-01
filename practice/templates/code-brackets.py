# -*- coding: utf-8 -*-
# 找出不合法的括號
# 實作 solve(text)，判斷只包含 ()[]{} 的字串是否正確配對，回傳 true 或 false。空字串視為合法。
# 執行：python code-brackets.py

def solve(text):
    return False


if __name__ == "__main__":
    import json, math
    from pathlib import Path
    from datetime import datetime, timezone
    cases = json.loads("[{\"args\":[\"([]{})\"],\"expected\":true,\"label\":\"巢狀配對\",\"tolerance\":0},{\"args\":[\"([)]\"],\"expected\":false,\"label\":\"交錯配對\",\"tolerance\":0},{\"args\":[\"\"],\"expected\":true,\"label\":\"空字串\",\"tolerance\":0},{\"args\":[\"(\"],\"expected\":false,\"label\":\"未結束\",\"tolerance\":0},{\"args\":[\")\"],\"expected\":false,\"label\":\"沒有開頭\",\"tolerance\":0},{\"args\":[\"()[]{}\"],\"expected\":true,\"label\":\"連續群組\",\"tolerance\":0},{\"args\":[\"{[()]}\"],\"expected\":true,\"label\":\"多層\",\"tolerance\":0},{\"args\":[\"((())\"],\"expected\":false,\"label\":\"剩餘開括號\",\"tolerance\":0}]")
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
    report = {"format": "course-python-result-v1", "course": "dsa", "id": "code-brackets", "passed": passed, "total": len(cases), "results": results, "at": datetime.now(timezone.utc).isoformat()}
    output = Path(__file__).with_suffix(".result.json")
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    print(str(passed) + "/" + str(len(cases)) + " passed")
    print("匯入網頁：", output)
    raise SystemExit(0 if passed == len(cases) else 1)
