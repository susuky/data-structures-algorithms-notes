# -*- coding: utf-8 -*-
# AI：公平的 Token 排程
# 實作 solve(lengths, budget)，回傳每輪產生 token 的請求索引陣列。初始依索引排隊，長度 0 的請求略過；每輪從隊首取最多 budget 個「不同的活躍請求」，各產生一個 token，未完成者依序排回尾端。
# 執行：python code-token-scheduler.py

def solve(lengths, budget):
    return []


if __name__ == "__main__":
    import json, math
    from pathlib import Path
    from datetime import datetime, timezone
    cases = json.loads("[{\"args\":[[2,1,3],2],\"expected\":[[0,1],[2,0],[2],[2]],\"label\":\"不同長度\",\"tolerance\":0},{\"args\":[[3],5],\"expected\":[[0],[0],[0]],\"label\":\"同輪不重複\",\"tolerance\":0},{\"args\":[[],2],\"expected\":[],\"label\":\"沒有請求\",\"tolerance\":0},{\"args\":[[0,0],1],\"expected\":[],\"label\":\"全都已完成\",\"tolerance\":0},{\"args\":[[1,1,1],2],\"expected\":[[0,1],[2]],\"label\":\"尾端未滿批次\",\"tolerance\":0},{\"args\":[[2,2],1],\"expected\":[[0],[1],[0],[1]],\"label\":\"輪流服務\",\"tolerance\":0},{\"args\":[[0,2,0,1],3],\"expected\":[[1,3],[1]],\"label\":\"跳過零長度\",\"tolerance\":0},{\"args\":[[2,1],9],\"expected\":[[0,1],[0]],\"label\":\"預算大於活躍數\",\"tolerance\":0}]")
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
    report = {"format": "course-python-result-v1", "course": "dsa", "id": "code-token-scheduler", "passed": passed, "total": len(cases), "results": results, "at": datetime.now(timezone.utc).isoformat()}
    output = Path(__file__).with_suffix(".result.json")
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    print(str(passed) + "/" + str(len(cases)) + " passed")
    print("匯入網頁：", output)
    raise SystemExit(0 if passed == len(cases) else 1)
