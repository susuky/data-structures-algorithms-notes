# -*- coding: utf-8 -*-
# 不重複的最長片段
# 實作 solve(text)，回傳不含重複字元的最長連續片段長度。每個 Unicode code point 算一個字元，JavaScript 可先用 Array.from(text)。
# 執行：python code-unique-window.py

def solve(text):
    return 0


if __name__ == "__main__":
    import json, math
    from pathlib import Path
    from datetime import datetime, timezone
    cases = json.loads("[{\"args\":[\"abcabcbb\"],\"expected\":3,\"label\":\"重複片段\",\"tolerance\":0},{\"args\":[\"abba\"],\"expected\":2,\"label\":\"左界不可倒退\",\"tolerance\":0},{\"args\":[\"\"],\"expected\":0,\"label\":\"空字串\",\"tolerance\":0},{\"args\":[\"aaaa\"],\"expected\":1,\"label\":\"全部相同\",\"tolerance\":0},{\"args\":[\"pwwkew\"],\"expected\":3,\"label\":\"片段必須連續\",\"tolerance\":0},{\"args\":[\"你好世你好\"],\"expected\":3,\"label\":\"中文字元\",\"tolerance\":0},{\"args\":[\"😀a😀b\"],\"expected\":3,\"label\":\"Unicode code point\",\"tolerance\":0},{\"args\":[\"abcdef\"],\"expected\":6,\"label\":\"全部不同\",\"tolerance\":0}]")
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
    report = {"format": "course-python-result-v1", "course": "dsa", "id": "code-unique-window", "passed": passed, "total": len(cases), "results": results, "at": datetime.now(timezone.utc).isoformat()}
    output = Path(__file__).with_suffix(".result.json")
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    print(str(passed) + "/" + str(len(cases)) + " passed")
    print("匯入網頁：", output)
    raise SystemExit(0 if passed == len(cases) else 1)
