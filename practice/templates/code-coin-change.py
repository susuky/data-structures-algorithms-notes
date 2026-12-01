# -*- coding: utf-8 -*-
# 最少硬幣與不可達狀態
# 實作 solve(coins, amount)，每種正整數面額可用不限次，回傳湊出 amount 的最少枚數。無解回傳 -1；amount 為 0 時回傳 0。
# 執行：python code-coin-change.py

def solve(coins, amount):
    return -1


if __name__ == "__main__":
    import json, math
    from pathlib import Path
    from datetime import datetime, timezone
    cases = json.loads("[{\"args\":[[1,3,4],6],\"expected\":2,\"label\":\"貪婪的反例\",\"tolerance\":0},{\"args\":[[2],3],\"expected\":-1,\"label\":\"無解\",\"tolerance\":0},{\"args\":[[2,4],0],\"expected\":0,\"label\":\"零金額\",\"tolerance\":0},{\"args\":[[],7],\"expected\":-1,\"label\":\"沒有面額\",\"tolerance\":0},{\"args\":[[5],10],\"expected\":2,\"label\":\"可重複使用\",\"tolerance\":0},{\"args\":[[1,1,3],4],\"expected\":2,\"label\":\"重複面額\",\"tolerance\":0},{\"args\":[[7,2,3],12],\"expected\":3,\"label\":\"多種組合\",\"tolerance\":0},{\"args\":[[4,6],7],\"expected\":-1,\"label\":\"不可達金額\",\"tolerance\":0}]")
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
    report = {"format": "course-python-result-v1", "course": "dsa", "id": "code-coin-change", "passed": passed, "total": len(cases), "results": results, "at": datetime.now(timezone.utc).isoformat()}
    output = Path(__file__).with_suffix(".result.json")
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    print(str(passed) + "/" + str(len(cases)) + " passed")
    print("匯入網頁：", output)
    raise SystemExit(0 if passed == len(cases) else 1)
