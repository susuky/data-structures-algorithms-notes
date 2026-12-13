"""Fix the three exercises; test_project.py shows the behavioral contract."""
import json
import threading
from reference import PipelineCancelled, PipelineTimeout, count_primes


def counter(participants=6, rounds=25):
    value = [0]
    barrier = threading.Barrier(participants)

    def work():
        for _ in range(rounds):
            old = value[0]
            barrier.wait()  # Every thread has read the same old value.
            value[0] = old + 1
            barrier.wait()

    threads = [threading.Thread(target=work) for _ in range(participants)]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()
    return value[0]


def bounded_map(fn, items, workers=3, capacity=4, timeout=None, cancel=None, stats=None):
    # Exercise: bounded queue, worker lifecycle, deadline and cancellation.
    stop = cancel if cancel is not None else threading.Event()
    values = list(items)
    result = [fn(item, stop) for item in values]
    if stats is not None:
        stats.update(submitted=len(values), completed=len(values),
                     peak_queued=len(values), peak_active=1)
    return result


def stream_total(path):
    # Exercise: keep only the current record, including large files and blank lines.
    with open(path, encoding="utf-8") as source:
        rows = [json.loads(line) for line in source if line.strip()]
    return len(rows), sum(row["amount"] for row in rows)
