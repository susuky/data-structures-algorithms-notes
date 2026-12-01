# -*- coding: utf-8 -*-
# 配送路線最少幾站
# 實作 solve(n, edges, start)，在 n 個節點（0 到 n-1）的無向、無權圖中，回傳 start 到各節點的最少邊數陣列。無法抵達填 -1。
# 執行：python code-bfs-distance.py

def solve(n, edges, start):
    return [-1] * n


if __name__ == "__main__":
    import json, math
    from pathlib import Path
    from datetime import datetime, timezone
    cases = json.loads("[{\"args\":[4,[[0,1],[0,2],[2,3]],0],\"expected\":[0,1,1,2],\"label\":\"分支路線\",\"tolerance\":0},{\"args\":[3,[[0,1]],0],\"expected\":[0,1,-1],\"label\":\"無法抵達\",\"tolerance\":0},{\"args\":[1,[],0],\"expected\":[0],\"label\":\"只有起點\",\"tolerance\":0},{\"args\":[3,[[0,1],[1,2],[2,0]],2],\"expected\":[1,1,0],\"label\":\"環\",\"tolerance\":0},{\"args\":[3,[[0,1],[0,1],[1,1]],0],\"expected\":[0,1,-1],\"label\":\"重邊與自環\",\"tolerance\":0},{\"args\":[4,[[0,1],[1,2],[2,3]],3],\"expected\":[3,2,1,0],\"label\":\"反向走訪\",\"tolerance\":0},{\"args\":[4,[],2],\"expected\":[-1,-1,0,-1],\"label\":\"孤立起點\",\"tolerance\":0},{\"args\":[5,[[0,1],[0,2],[1,3],[2,3],[3,4]],0],\"expected\":[0,1,1,2,3],\"label\":\"同一節點多條來路\",\"tolerance\":0}]")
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
    report = {"format": "course-python-result-v1", "course": "dsa", "id": "code-bfs-distance", "passed": passed, "total": len(cases), "results": results, "at": datetime.now(timezone.utc).isoformat()}
    output = Path(__file__).with_suffix(".result.json")
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    print(str(passed) + "/" + str(len(cases)) + " passed")
    print("匯入網頁：", output)
    raise SystemExit(0 if passed == len(cases) else 1)
