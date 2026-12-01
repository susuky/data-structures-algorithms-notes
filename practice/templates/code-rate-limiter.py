# -*- coding: utf-8 -*-
# 專題：精確滑動窗限流
# 實作 solve(times, limit, window)。請求時間非遞減，每次只計算已接受的請求。時間 t 的有效區間為 (t-window,t]；區間內已接受數量小於 limit 才接受，回傳布林陣列。
# 執行：python code-rate-limiter.py

def solve(times, limit, window):
    return []


if __name__ == "__main__":
    import json, math
    from pathlib import Path
    from datetime import datetime, timezone
    cases = json.loads("[{\"args\":[[0,1,2,10],2,10],\"expected\":[true,true,false,true],\"label\":\"拒絕與到期\",\"tolerance\":0},{\"args\":[[5,5,5],2,10],\"expected\":[true,true,false],\"label\":\"相同時間\",\"tolerance\":0},{\"args\":[[],2,10],\"expected\":[],\"label\":\"沒有請求\",\"tolerance\":0},{\"args\":[[0,10,20],1,10],\"expected\":[true,true,true],\"label\":\"恰好到期\",\"tolerance\":0},{\"args\":[[0,9,10],1,10],\"expected\":[true,false,true],\"label\":\"拒絕不占額度\",\"tolerance\":0},{\"args\":[[1,2,3],0,10],\"expected\":[false,false,false],\"label\":\"零額度\",\"tolerance\":0},{\"args\":[[0,1,100],2,5],\"expected\":[true,true,true],\"label\":\"長時間空閒\",\"tolerance\":0},{\"args\":[[0,0,4,5,5],2,5],\"expected\":[true,true,false,true,true],\"label\":\"同時過期多項\",\"tolerance\":0}]")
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
    report = {"format": "course-python-result-v1", "course": "dsa", "id": "code-rate-limiter", "passed": passed, "total": len(cases), "results": results, "at": datetime.now(timezone.utc).isoformat()}
    output = Path(__file__).with_suffix(".result.json")
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    print(str(passed) + "/" + str(len(cases)) + " passed")
    print("匯入網頁：", output)
    raise SystemExit(0 if passed == len(cases) else 1)
