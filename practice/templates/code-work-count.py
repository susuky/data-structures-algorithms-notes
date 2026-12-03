# -*- coding: utf-8 -*-
# 不用跑完也能算出工作量
# 實作 solve(n)：外層變數 step 從 1 開始，每輪結束後乘以 2，直到 step > n 為止；每一輪內層的 i 從 0 開始，每次遞增 step，只要 i < n 就執行一次工作。請回傳總工作次數，當 n = 0 時回傳 0。
# 執行：python code-work-count.py

def solve(n):
    return None

# === COURSE EVALUATOR ===
if __name__ == "__main__":
    import json
    from pathlib import Path
    from datetime import datetime, timezone
    __arena_source = Path(__file__).read_text(encoding="utf-8").split("\n# === COURSE EVALUATOR ===")[0]
    __arena_tests = "[{\"args\":[5],\"expected\":10,\"label\":\"每層向上取整\",\"tolerance\":0},{\"args\":[0],\"expected\":0,\"label\":\"沒有工作\",\"tolerance\":0},{\"args\":[1],\"expected\":1,\"label\":\"單一工作\",\"tolerance\":0},{\"args\":[8],\"expected\":15,\"label\":\"二次冪\",\"tolerance\":0},{\"args\":[9],\"expected\":19,\"label\":\"跨過倍增邊界\",\"tolerance\":0},{\"args\":[31],\"expected\":61,\"label\":\"每層都有餘數\",\"tolerance\":0},{\"args\":[1000000000],\"expected\":2000000007,\"label\":\"十億次規模\",\"tolerance\":0},{\"args\":[536870912],\"expected\":1073741823,\"label\":\"大型二次冪\",\"tolerance\":0}]"
    __arena_probes = "[]"
    exec("import json, math, copy\nnamespace = {}\nexec(compile(__arena_source, \"learner.py\", \"exec\"), namespace)\ncandidate = namespace.get(\"solve\")\nif not callable(candidate):\n    raise ValueError(\"請保留 solve 函式名稱。\")\ndef same(a, b, tolerance=0):\n    if isinstance(b, bool): return type(a) is bool and a == b\n    if isinstance(b, (int,float)): return type(a) in (int,float) and math.isfinite(a) and abs(a-b) <= tolerance\n    if isinstance(b, list): return isinstance(a, (list,tuple)) and len(a)==len(b) and all(same(x,y,tolerance) for x,y in zip(a,b))\n    if isinstance(b, dict): return isinstance(a,dict) and a.keys()==b.keys() and all(same(a[k],b[k],tolerance) for k in b)\n    return a == b\nresults=[]\nfor case in json.loads(__arena_tests):\n    try:\n        actual=candidate(*copy.deepcopy(case[\"args\"]))\n        json.dumps(actual,allow_nan=False)\n        results.append({\"passed\":case.get(\"preview\",False) or same(actual,case[\"expected\"],case.get(\"tolerance\",0)),\"actual\":actual})\n    except Exception as error:\n        results.append({\"passed\":False,\"error\":type(error).__name__+\": \"+str(error)})\nclass MeasuredList(list):\n    def __init__(self, values, meter):\n        super().__init__(values)\n        self.meter=meter\n    def __getitem__(self,key):\n        if isinstance(key,slice):\n            value=super().__getitem__(key)\n            self.meter[0]+=len(value)\n            return MeasuredList(value,self.meter)\n        self.meter[0]+=1\n        value=super().__getitem__(key)\n        return MeasuredList(value,self.meter) if isinstance(value,list) else value\n    def __iter__(self):\n        for i in range(len(self)): yield self[i]\n    def copy(self):\n        return self[:]\n    def index(self,value,*args):\n        start=args[0] if args else 0\n        stop=args[1] if len(args)>1 else len(self)\n        for i in range(start,min(stop,len(self))):\n            if self[i]==value:return i\n        raise ValueError(str(value)+\" is not in list\")\nperformance=[]\nfor case in json.loads(__arena_probes):\n    meter=[0]\n    args=[MeasuredList(x,meter) if isinstance(x,list) else x for x in copy.deepcopy(case[\"args\"])]\n    try:\n        actual=candidate(*args)\n        reads=meter[0]\n        ok=same(actual,case[\"expected\"],case.get(\"tolerance\",0))\n        performance.append({\"n\":case[\"n\"],\"reads\":reads,\"limit\":case[\"limit\"],\"passed\":ok and reads<=case[\"limit\"],\"correct\":ok,\"label\":case[\"label\"],\"actual\":actual})\n    except Exception as error:\n        performance.append({\"n\":case[\"n\"],\"reads\":meter[0],\"limit\":case[\"limit\"],\"passed\":False,\"correct\":False,\"label\":case[\"label\"],\"error\":str(error)})\njson.dumps({\"results\":results,\"performance\":performance},allow_nan=False)\n")
    for case, row in zip(json.loads(__arena_tests), results):
        print(("PASS " if row["passed"] else "FAIL ") + case["label"])
    for row in performance:
        print(("PASS " if row["passed"] else "FAIL ") + " n=" + str(row["n"]) + " reads=" + str(row["reads"]) + " limit=" + str(row["limit"]))
    passed = sum(row["passed"] for row in results)
    report = {"format":"course-python-result-v2","course":"dsa","id":"code-work-count","total":len(results),"passed":passed,"results":results,"performance":performance,"at":datetime.now(timezone.utc).isoformat()}
    output = Path(__file__).with_suffix(".result.json")
    output.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
    print(str(passed)+"/"+str(len(results))+" passed")
    print("匯入網頁：",output)
    raise SystemExit(0 if passed==len(results) and all(row["passed"] for row in performance) else 1)
