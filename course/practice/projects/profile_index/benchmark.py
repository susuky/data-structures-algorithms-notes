import argparse
import importlib
import json
import statistics
import time
import tracemalloc

parser = argparse.ArgumentParser()
parser.add_argument("--module", choices=["starter", "reference"], default="reference")
parser.add_argument("--events", type=int, default=10000)
parser.add_argument("--queries", type=int, default=300)
args = parser.parse_args()
run = importlib.import_module(args.module).range_totals
events = [(i * 97 % max(args.events, 1), i % 101 - 50) for i in range(args.events)]
queries = [(i * 31, i * 31 + 100) for i in range(args.queries)]
durations, stats = [], {}
run(events, queries, stats)
for _ in range(5):
    start = time.perf_counter()
    run(events, queries, stats)
    durations.append(time.perf_counter() - start)
tracemalloc.start()
run(events, queries, stats)
_, peak = tracemalloc.get_traced_memory()
tracemalloc.stop()
print(json.dumps({"module": args.module, "events": args.events, "queries": args.queries,
                  "median_seconds": statistics.median(durations), "peak_extra_bytes": peak,
                  "event_reads": stats["event_reads"]}, indent=2))
