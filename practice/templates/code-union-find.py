# -*- coding: utf-8 -*-
# 連線後能否互通
# 實作 solve(n, operations)。操作 ["union",a,b] 連接兩組；["same",a,b] 查詢是否同組。回傳每次 same 的布林值陣列。
# 執行：python code-union-find.py

def solve(n, operations):
    return []


if __name__ == "__main__":
    import json, math
    from pathlib import Path
    from datetime import datetime, timezone
    cases = json.loads("[{\"args\":[3,[[\"union\",0,1],[\"same\",0,1],[\"same\",0,2]]],\"expected\":[true,false],\"label\":\"基本連通\",\"tolerance\":0},{\"args\":[4,[[\"union\",0,1],[\"union\",1,2],[\"same\",0,2]]],\"expected\":[true],\"label\":\"遞移連通\",\"tolerance\":0},{\"args\":[1,[[\"same\",0,0]]],\"expected\":[true],\"label\":\"自己與自己\",\"tolerance\":0},{\"args\":[3,[]],\"expected\":[],\"label\":\"沒有查詢\",\"tolerance\":0},{\"args\":[2,[[\"union\",0,1],[\"union\",0,1],[\"same\",1,0]]],\"expected\":[true],\"label\":\"重複連接\",\"tolerance\":0},{\"args\":[4,[[\"union\",0,1],[\"union\",2,3],[\"same\",1,3],[\"union\",1,2],[\"same\",0,3]]],\"expected\":[false,true],\"label\":\"合併兩群\",\"tolerance\":0},{\"args\":[2,[[\"same\",0,1]]],\"expected\":[false],\"label\":\"尚未連接\",\"tolerance\":0},{\"args\":[3,[[\"union\",2,2],[\"same\",1,2]]],\"expected\":[false],\"label\":\"自我連接\",\"tolerance\":0}]")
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
    report = {"format": "course-python-result-v1", "course": "dsa", "id": "code-union-find", "passed": passed, "total": len(cases), "results": results, "at": datetime.now(timezone.utc).isoformat()}
    output = Path(__file__).with_suffix(".result.json")
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    print(str(passed) + "/" + str(len(cases)) + " passed")
    print("匯入網頁：", output)
    raise SystemExit(0 if passed == len(cases) else 1)
