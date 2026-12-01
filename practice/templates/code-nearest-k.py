# -*- coding: utf-8 -*-
# AI：向量檢索的精確基準
# 實作 solve(points, query, k)，使用平方歐氏距離回傳最近 k 個點的索引。每個點與 query 維度相同；距離平手時較小索引在前。
# 執行：python code-nearest-k.py

def solve(points, query, k):
    return []


if __name__ == "__main__":
    import json, math
    from pathlib import Path
    from datetime import datetime, timezone
    cases = json.loads("[{\"args\":[[[1,1],[0,2],[2,0]],[0,0],2],\"expected\":[0,1],\"label\":\"距離與平手\",\"tolerance\":0},{\"args\":[[[5],[1],[3]],[2],2],\"expected\":[1,2],\"label\":\"一維\",\"tolerance\":0},{\"args\":[[],[0,0],0],\"expected\":[],\"label\":\"空索引\",\"tolerance\":0},{\"args\":[[[1,2]],[1,2],0],\"expected\":[],\"label\":\"不取結果\",\"tolerance\":0},{\"args\":[[[0,0],[0,0]],[0,0],2],\"expected\":[0,1],\"label\":\"重複向量\",\"tolerance\":0},{\"args\":[[[-1,0],[2,0],[0,0]],[0,0],3],\"expected\":[2,0,1],\"label\":\"負座標\",\"tolerance\":0},{\"args\":[[[1,0,0],[0,1,0],[0,0,1]],[0,0,1],1],\"expected\":[2],\"label\":\"三維\",\"tolerance\":0},{\"args\":[[[0],[10],[20]],[19],2],\"expected\":[2,1],\"label\":\"查詢不在原點\",\"tolerance\":0}]")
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
    report = {"format": "course-python-result-v1", "course": "dsa", "id": "code-nearest-k", "passed": passed, "total": len(cases), "results": results, "at": datetime.now(timezone.utc).isoformat()}
    output = Path(__file__).with_suffix(".result.json")
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    print(str(passed) + "/" + str(len(cases)) + " passed")
    print("匯入網頁：", output)
    raise SystemExit(0 if passed == len(cases) else 1)
