# -*- coding: utf-8 -*-
# AI：數值穩定的 Softmax
# 實作 solve(scores)，回傳 softmax 機率陣列。scores 可有很大的正負值；空輸入回傳 []。評測接受每項絕對誤差不超過 1e-9。
# 執行：python code-stable-softmax.py

def solve(scores):
    return []


if __name__ == "__main__":
    import json, math
    from pathlib import Path
    from datetime import datetime, timezone
    cases = json.loads("[{\"args\":[[0,0]],\"expected\":[0.5,0.5],\"label\":\"同分\",\"tolerance\":1e-9},{\"args\":[[1000,1001]],\"expected\":[0.2689414213699951,0.7310585786300049],\"label\":\"巨大正值\",\"tolerance\":1e-9},{\"args\":[[]],\"expected\":[],\"label\":\"空輸入\",\"tolerance\":1e-9},{\"args\":[[-1000,-999]],\"expected\":[0.2689414213699951,0.7310585786300049],\"label\":\"巨大負值\",\"tolerance\":1e-9},{\"args\":[[7]],\"expected\":[1],\"label\":\"單一項\",\"tolerance\":1e-9},{\"args\":[[10000,-10000]],\"expected\":[1,0],\"label\":\"極大差距\",\"tolerance\":1e-9},{\"args\":[[1,2,3]],\"expected\":[0.09003057317038046,0.24472847105479764,0.6652409557748218],\"label\":\"一般分布\",\"tolerance\":1e-9},{\"args\":[[5,5,5]],\"expected\":[0.3333333333333333,0.3333333333333333,0.3333333333333333],\"label\":\"三項平手\",\"tolerance\":1e-9}]")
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
    report = {"format": "course-python-result-v1", "course": "dsa", "id": "code-stable-softmax", "passed": passed, "total": len(cases), "results": results, "at": datetime.now(timezone.utc).isoformat()}
    output = Path(__file__).with_suffix(".result.json")
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2, default=str), encoding="utf-8")
    print(str(passed) + "/" + str(len(cases)) + " passed")
    print("匯入網頁：", output)
    raise SystemExit(0 if passed == len(cases) else 1)
