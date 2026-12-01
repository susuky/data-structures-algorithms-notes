# -*- coding: utf-8 -*-
# 專題：實作 LRU 快取
# 實作 solve(capacity, operations)。["put",key,value] 寫入或更新並設為最近使用；["get",key] 回傳值並更新最近使用，未命中回傳 -1。只回傳所有 get 的結果。
# 執行：python code-lru-cache.py

def solve(capacity, operations):
    return []


if __name__ == "__main__":
    import json, math
    from pathlib import Path
    from datetime import datetime, timezone
    cases = json.loads("[{\"args\":[2,[[\"put\",1,10],[\"put\",2,20],[\"get\",1],[\"put\",3,30],[\"get\",2],[\"get\",3]]],\"expected\":[10,-1,30],\"label\":\"讀取改變淘汰次序\",\"tolerance\":0},{\"args\":[0,[[\"put\",1,10],[\"get\",1]]],\"expected\":[-1],\"label\":\"零容量\",\"tolerance\":0},{\"args\":[1,[[\"put\",1,0],[\"get\",1]]],\"expected\":[0],\"label\":\"值為零\",\"tolerance\":0},{\"args\":[2,[[\"put\",1,10],[\"put\",2,20],[\"put\",1,15],[\"put\",3,30],[\"get\",1],[\"get\",2]]],\"expected\":[15,-1],\"label\":\"更新既有鍵\",\"tolerance\":0},{\"args\":[2,[[\"get\",9],[\"get\",0]]],\"expected\":[-1,-1],\"label\":\"未命中\",\"tolerance\":0},{\"args\":[1,[[\"put\",1,1],[\"put\",2,2],[\"get\",1],[\"get\",2]]],\"expected\":[-1,2],\"label\":\"容量一\",\"tolerance\":0},{\"args\":[3,[]],\"expected\":[],\"label\":\"沒有操作\",\"tolerance\":0},{\"args\":[2,[[\"put\",-1,7],[\"put\",0,8],[\"get\",-1],[\"put\",2,9],[\"get\",0]]],\"expected\":[7,-1],\"label\":\"負鍵與零鍵\",\"tolerance\":0}]")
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
    report = {"format": "course-python-result-v1", "course": "dsa", "id": "code-lru-cache", "passed": passed, "total": len(cases), "results": results, "at": datetime.now(timezone.utc).isoformat()}
    output = Path(__file__).with_suffix(".result.json")
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    print(str(passed) + "/" + str(len(cases)) + " passed")
    print("匯入網頁：", output)
    raise SystemExit(0 if passed == len(cases) else 1)
