# -*- coding: utf-8 -*-
# 用三組衝突狀態放皇后
# 實作 solve(n)，計算在 n × n 棋盤上放置 n 個皇后、彼此不在同一橫列、直行或斜線上的總放法數。經旋轉或鏡射後得到的新盤面各自獨立計數；當 n = 0 時回傳 1（代表唯一的空棋盤）。
# 執行：python code-nqueens.py

def solve(n):
    return None

# === COURSE EVALUATOR ===
if __name__ == "__main__":
    import json
    from pathlib import Path
    from datetime import datetime, timezone
    __arena_source = Path(__file__).read_text(encoding="utf-8").split("\n# === COURSE EVALUATOR ===")[0]
    __arena_tests = "[{\"args\":[4],\"expected\":2,\"label\":\"棋盤 n=4\",\"tolerance\":0},{\"args\":[2],\"expected\":0,\"label\":\"棋盤 n=2\",\"tolerance\":0},{\"args\":[0],\"expected\":1,\"label\":\"棋盤 n=0\",\"tolerance\":0},{\"args\":[1],\"expected\":1,\"label\":\"棋盤 n=1\",\"tolerance\":0},{\"args\":[3],\"expected\":0,\"label\":\"棋盤 n=3\",\"tolerance\":0},{\"args\":[5],\"expected\":10,\"label\":\"棋盤 n=5\",\"tolerance\":0},{\"args\":[6],\"expected\":4,\"label\":\"棋盤 n=6\",\"tolerance\":0},{\"args\":[7],\"expected\":40,\"label\":\"棋盤 n=7\",\"tolerance\":0},{\"args\":[8],\"expected\":92,\"label\":\"棋盤 n=8\",\"tolerance\":0},{\"args\":[9],\"expected\":352,\"label\":\"棋盤 n=9\",\"tolerance\":0},{\"args\":[10],\"expected\":724,\"label\":\"棋盤 n=10\",\"tolerance\":0}]"
    __arena_probes = "[]"
    exec("import json, math, copy\nnamespace = {}\nexec(compile(__arena_source, \"learner.py\", \"exec\"), namespace)\ncandidate = namespace.get(\"solve\")\nif not callable(candidate):\n    raise ValueError(\"請保留 solve 函式名稱。\")\ndef same(a, b, tolerance=0):\n    if isinstance(b, bool): return type(a) is bool and a == b\n    if isinstance(b, (int,float)): return type(a) in (int,float) and math.isfinite(a) and abs(a-b) <= tolerance\n    if isinstance(b, list): return isinstance(a, (list,tuple)) and len(a)==len(b) and all(same(x,y,tolerance) for x,y in zip(a,b))\n    if isinstance(b, dict): return isinstance(a,dict) and a.keys()==b.keys() and all(same(a[k],b[k],tolerance) for k in b)\n    return a == b\nresults=[]\nfor case in json.loads(__arena_tests):\n    try:\n        actual=candidate(*copy.deepcopy(case[\"args\"]))\n        json.dumps(actual,allow_nan=False)\n        results.append({\"passed\":case.get(\"preview\",False) or same(actual,case[\"expected\"],case.get(\"tolerance\",0)),\"actual\":actual})\n    except Exception as error:\n        results.append({\"passed\":False,\"error\":type(error).__name__+\": \"+str(error)})\nclass MeasuredList(list):\n    def __init__(self, values, meter):\n        super().__init__(values)\n        self.meter=meter\n    def __getitem__(self,key):\n        if isinstance(key,slice):\n            value=super().__getitem__(key)\n            self.meter[0]+=len(value)\n            return MeasuredList(value,self.meter)\n        self.meter[0]+=1\n        value=super().__getitem__(key)\n        return MeasuredList(value,self.meter) if isinstance(value,list) else value\n    def __iter__(self):\n        for i in range(len(self)): yield self[i]\n    def copy(self):\n        return self[:]\n    def index(self,value,*args):\n        start=args[0] if args else 0\n        stop=args[1] if len(args)>1 else len(self)\n        for i in range(start,min(stop,len(self))):\n            if self[i]==value:return i\n        raise ValueError(str(value)+\" is not in list\")\nperformance=[]\nfor case in json.loads(__arena_probes):\n    meter=[0]\n    args=[MeasuredList(x,meter) if isinstance(x,list) else x for x in copy.deepcopy(case[\"args\"])]\n    try:\n        actual=candidate(*args)\n        reads=meter[0]\n        ok=same(actual,case[\"expected\"],case.get(\"tolerance\",0))\n        performance.append({\"n\":case[\"n\"],\"reads\":reads,\"limit\":case[\"limit\"],\"passed\":ok and reads<=case[\"limit\"],\"correct\":ok,\"label\":case[\"label\"],\"actual\":actual})\n    except Exception as error:\n        performance.append({\"n\":case[\"n\"],\"reads\":meter[0],\"limit\":case[\"limit\"],\"passed\":False,\"correct\":False,\"label\":case[\"label\"],\"error\":str(error)})\njson.dumps({\"results\":results,\"performance\":performance},allow_nan=False)\n")
    for case, row in zip(json.loads(__arena_tests), results):
        print(("PASS " if row["passed"] else "FAIL ") + case["label"])
    for row in performance:
        print(("PASS " if row["passed"] else "FAIL ") + " n=" + str(row["n"]) + " reads=" + str(row["reads"]) + " limit=" + str(row["limit"]))
    passed = sum(row["passed"] for row in results)
    report = {"format":"course-python-result-v2","course":"dsa","id":"code-nqueens","total":len(results),"passed":passed,"results":results,"performance":performance,"at":datetime.now(timezone.utc).isoformat()}
    output = Path(__file__).with_suffix(".result.json")
    output.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
    print(str(passed)+"/"+str(len(results))+" passed")
    print("匯入網頁：",output)
    raise SystemExit(0 if passed==len(results) and all(row["passed"] for row in performance) else 1)
