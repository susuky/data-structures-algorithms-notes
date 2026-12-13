import argparse
import importlib
import json
import platform
import statistics
import time
import tracemalloc
from catalog.models import Document
from catalog.repository import Repository
from catalog.service import CatalogService


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--module", choices=("starter", "reference"), default="reference")
    parser.add_argument("--documents", type=int, default=5000)
    parser.add_argument("--queries", type=int, default=300)
    args = parser.parse_args()
    if args.documents < 1 or args.queries < 1:
        parser.error("documents/queries must be positive")
    repo = Repository()
    repo.apply([Document("team", "%06d" % i, 1, "topic%d reference" % (i % 50))
                for i in range(args.documents)])
    service = CatalogService(repo, importlib.import_module(args.module))
    service.search("team", "topic0")  # Warm the index outside query timings.
    values = []
    for i in range(args.queries):
        start = time.perf_counter()
        service.search("team", "topic%d" % (i % 50), limit=10)
        values.append((time.perf_counter() - start) * 1000)
    tracemalloc.start()
    measured = CatalogService(repo, importlib.import_module(args.module))
    measured.search("team", "topic0")
    _, peak = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    response = service.search("team", "topic49", limit=10)
    expected = ["%06d" % i for i in range(49, args.documents, 50)][:10]
    print(json.dumps({"module": args.module, "python": platform.python_version(),
                      "documents": args.documents, "queries": args.queries,
                      "median_ms": statistics.median(values),
                      "p95_ms": sorted(values)[int(0.95 * (len(values) - 1))],
                      "peak_index_python_bytes": peak, "work": service.engine.stats,
                      "sample_correct": [v["id"] for v in response["items"]] == expected},
                     indent=2))


if __name__ == "__main__":
    main()
