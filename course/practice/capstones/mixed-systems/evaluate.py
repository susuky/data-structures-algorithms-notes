"""Run saved/fresh mixed tasks with independent oracles and local evidence JSON."""
import argparse
from datetime import datetime, timezone
import importlib
import json
from pathlib import Path
import time
from cases import TASKS, make_case
import oracles


def evaluate(module, task, seed, count):
    implementation = importlib.import_module(module)
    results = []
    for name in TASKS if task == "all" else (task,):
        started = time.perf_counter()
        failure = None
        passed = 0
        for current in range(seed, seed + count):
            case = make_case(name, current)
            expected = getattr(oracles, name)(*case)
            try:
                actual = getattr(implementation, name)(*case)
                if actual != expected:
                    failure = {"seed": current, "input": case, "actual": actual, "expected": expected}
                    break
            except Exception as error:
                failure = {"seed": current, "input": case, "error": type(error).__name__ + ": " + str(error)}
                break
            passed += 1
        results.append({"task": name, "passed": passed, "total": count,
                        "elapsed_ms": round((time.perf_counter() - started) * 1000, 2), "failure": failure})
    return {"format": "course-capstone-result", "version": 1, "project": "mixed-systems",
            "course": "dsa", "implementation": module, "seed": seed,
            "generatedAt": datetime.now(timezone.utc).isoformat(),
            "checks": [{"name": item["task"], "passed": item["failure"] is None,
                        "detail": str(item["passed"]) + "/" + str(item["total"]), "failure": item["failure"]} for item in results],
            "metrics": {"cases": sum(item["passed"] for item in results),
                        "elapsed_ms": sum(item["elapsed_ms"] for item in results)},
            "results": results, "passed": all(item["failure"] is None for item in results)}


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--module", default="starter")
    parser.add_argument("--task", choices=("all",) + TASKS, default="all")
    parser.add_argument("--seed", type=int, default=1000)
    parser.add_argument("--cases", type=int, default=80)
    parser.add_argument("--report", "--output", dest="output")
    args = parser.parse_args()
    if args.cases < 1:
        parser.error("--cases must be positive")
    report = evaluate(args.module, args.task, args.seed, args.cases)
    payload = json.dumps(report, ensure_ascii=False, indent=2)
    print(payload)
    if args.output:
        Path(args.output).parent.mkdir(parents=True, exist_ok=True)
        Path(args.output).write_text(payload + "\n", encoding="utf-8")
    raise SystemExit(0 if report["passed"] else 1)
