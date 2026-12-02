"""Measure CPU execution, JSONL streaming and data layout separately."""
import argparse
from array import array
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
import importlib
import json
import multiprocessing
from pathlib import Path
import platform
import random
import statistics
import tempfile
import time
import tracemalloc
from reference import count_primes


def measure(fn, repeats=3):
    fn()
    values = []
    for _ in range(repeats):
        started = time.perf_counter()
        result = fn()
        values.append(time.perf_counter() - started)
    return {"median_ms": round(statistics.median(values) * 1000, 3), "result": result}


def peak(fn):
    tracemalloc.start()
    result = fn()
    _, maximum = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    return maximum, result


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--module", choices=("starter", "reference"), default="reference")
    parser.add_argument("--rows", type=int, default=20000)
    parser.add_argument("--cpu-limit", type=int, default=18000)
    args = parser.parse_args()
    if args.rows < 1 or args.cpu_limit < 2:
        parser.error("rows >= 1 and cpu-limit >= 2")
    impl = importlib.import_module(args.module)
    jobs = [args.cpu_limit] * 4
    report = {"python": platform.python_version(), "platform": platform.platform(),
              "rows": args.rows, "cpu_limit": args.cpu_limit}
    report["sequential"] = measure(lambda: list(map(count_primes, jobs)))
    for kind, executor, kwargs in [
        ("threads", ThreadPoolExecutor, {}),
        ("processes_spawn", ProcessPoolExecutor, {"mp_context": multiprocessing.get_context("spawn")})
    ]:
        # Startup is included in each sample: useful for short batch jobs.
        def run():
            with executor(max_workers=2, **kwargs) as pool:
                return list(pool.map(count_primes, jobs))
        report[kind] = measure(run)
    with tempfile.TemporaryDirectory() as directory:
        path = Path(directory) / "events.jsonl"
        with path.open("w", encoding="utf-8") as target:
            for i in range(args.rows):
                target.write(json.dumps({"amount": i % 17 - 8, "payload": "x" * 100}) + "\n")
        report["jsonl"] = measure(lambda: impl.stream_total(path))
        report["jsonl"]["peak_python_bytes"], _ = peak(lambda: impl.stream_total(path))
        report["jsonl"]["bytes"] = path.stat().st_size
    rows = [(float(i), float(i % 17), float(i % 31)) for i in range(args.rows)]
    column = array("d", (row[1] for row in rows))
    order = list(range(args.rows))
    random.Random(412).shuffle(order)
    report["row_sequential"] = measure(lambda: sum(row[1] for row in rows))
    report["column_sequential"] = measure(lambda: sum(column))
    report["column_shuffled"] = measure(lambda: sum(column[i] for i in order))
    report["allocation_row_bytes"], _ = peak(lambda: [(float(i), float(i % 17), float(i % 31)) for i in range(args.rows)])
    report["allocation_column_bytes"], _ = peak(lambda: array("d", (float(i % 17) for i in range(args.rows))))
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
