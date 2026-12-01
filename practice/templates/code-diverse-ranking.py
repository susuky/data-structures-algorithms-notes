# -*- coding: utf-8 -*-
# 專題：有類別配額的推薦排序
# 實作 solve(items, k, perCategory)。每項為 {id,score,category}，依 score 降序、id 升序掃描；同類別最多選 perCategory 項，直到選滿 k 或沒有候選。回傳選中 id。
# 執行：python code-diverse-ranking.py

def solve(items, k, perCategory):
    return []


if __name__ == "__main__":
    import json, math
    from pathlib import Path
    from datetime import datetime, timezone
    cases = json.loads("[{\"args\":[[{\"id\":1,\"score\":9,\"category\":\"a\"},{\"id\":2,\"score\":8,\"category\":\"a\"},{\"id\":3,\"score\":7,\"category\":\"b\"}],2,1],\"expected\":[1,3],\"label\":\"類別配額\",\"tolerance\":0},{\"args\":[[{\"id\":2,\"score\":8,\"category\":\"b\"},{\"id\":1,\"score\":8,\"category\":\"a\"}],2,1],\"expected\":[1,2],\"label\":\"分數平手\",\"tolerance\":0},{\"args\":[[],3,1],\"expected\":[],\"label\":\"空輸入\",\"tolerance\":0},{\"args\":[[{\"id\":1,\"score\":2,\"category\":\"a\"}],0,1],\"expected\":[],\"label\":\"k 為零\",\"tolerance\":0},{\"args\":[[{\"id\":1,\"score\":2,\"category\":\"a\"}],2,0],\"expected\":[],\"label\":\"配額為零\",\"tolerance\":0},{\"args\":[[{\"id\":1,\"score\":5,\"category\":\"a\"},{\"id\":2,\"score\":4,\"category\":\"a\"},{\"id\":3,\"score\":3,\"category\":\"a\"}],3,2],\"expected\":[1,2],\"label\":\"同類不足\",\"tolerance\":0},{\"args\":[[{\"id\":5,\"score\":-1,\"category\":\"x\"},{\"id\":3,\"score\":-2,\"category\":\"y\"}],3,1],\"expected\":[5,3],\"label\":\"負分\",\"tolerance\":0},{\"args\":[[{\"id\":3,\"score\":4,\"category\":\"__proto__\"},{\"id\":1,\"score\":5,\"category\":\"constructor\"}],2,1],\"expected\":[1,3],\"label\":\"任意類別名稱\",\"tolerance\":0}]")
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
    report = {"format": "course-python-result-v1", "course": "dsa", "id": "code-diverse-ranking", "passed": passed, "total": len(cases), "results": results, "at": datetime.now(timezone.utc).isoformat()}
    output = Path(__file__).with_suffix(".result.json")
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    print(str(passed) + "/" + str(len(cases)) + " passed")
    print("匯入網頁：", output)
    raise SystemExit(0 if passed == len(cases) else 1)
