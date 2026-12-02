"""Thread/process experiments for Python 3.9+. No third-party packages."""
import threading
import time
from queue import Queue, Empty, Full


class PipelineCancelled(RuntimeError):
    pass


class PipelineTimeout(TimeoutError):
    pass


def counter(participants=6, rounds=25):
    """Barrier aligns contenders; the lock protects one complete read-modify-write."""
    if participants < 1 or rounds < 0:
        raise ValueError("participants >= 1 and rounds >= 0")
    value = [0]
    barrier = threading.Barrier(participants)
    lock = threading.Lock()

    def work():
        for _ in range(rounds):
            barrier.wait()
            with lock:
                value[0] += 1
            barrier.wait()

    threads = [threading.Thread(target=work) for _ in range(participants)]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()
    return value[0]


def bounded_map(fn, items, workers=3, capacity=4, timeout=None, cancel=None, stats=None):
    """Map fn(item, stop_event), preserving input order.

    fn must cooperate with stop_event and finish each computation/I/O chunk.
    capacity bounds queued input, not the returned result list.
    A single monotonic deadline covers submission and execution.
    items is a promptly advancing iterable, or a factory(stop, remaining).
    The factory must bound each blocking read by remaining() and check stop.
    """
    if workers < 1 or capacity < 1 or (timeout is not None and timeout < 0):
        raise ValueError("workers/capacity must be positive; timeout must be nonnegative")
    stop = cancel if cancel is not None else threading.Event()
    if stop.is_set():
        raise PipelineCancelled("cancelled before submission")
    deadline = None if timeout is None else time.monotonic() + timeout

    def remaining():
        return None if deadline is None else max(0.0, deadline - time.monotonic())

    pending = Queue(maxsize=capacity)
    producer_done = threading.Event()
    lock = threading.Lock()
    answers, errors = {}, []
    metrics = {"submitted": 0, "completed": 0, "peak_queued": 0, "peak_active": 0}
    active = [0]
    timed_out = [False]

    def check_deadline():
        if deadline is not None and time.monotonic() >= deadline:
            timed_out[0] = True
            stop.set()

    def consume():
        while not stop.is_set():
            try:
                index, item = pending.get(timeout=0.01)
            except Empty:
                if producer_done.is_set():
                    return
                continue
            counted = False
            try:
                if stop.is_set():
                    return
                with lock:
                    active[0] += 1
                    counted = True
                    metrics["peak_active"] = max(metrics["peak_active"], active[0])
                result = fn(item, stop)
                with lock:
                    answers[index] = result
                    metrics["completed"] += 1
            except BaseException as exc:
                with lock:
                    errors.append(exc)
                stop.set()
            finally:
                with lock:
                    if counted:
                        active[0] -= 1
                pending.task_done()

    threads = [threading.Thread(target=consume, name="bounded-map-%d" % i)
               for i in range(workers)]
    for thread in threads:
        thread.start()
    producer_error = None
    try:
        source = items(stop, remaining) if callable(items) else items
        for index, item in enumerate(source):
            while True:
                check_deadline()
                if stop.is_set():
                    break
                try:
                    pending.put((index, item), timeout=0.01)
                    with lock:
                        metrics["submitted"] += 1
                        metrics["peak_queued"] = max(metrics["peak_queued"], pending.qsize())
                    break
                except Full:
                    continue
            if stop.is_set():
                break
    except BaseException as exc:
        producer_error = exc
        stop.set()
    finally:
        producer_done.set()
        while any(thread.is_alive() for thread in threads):
            check_deadline()
            for thread in threads:
                thread.join(0.005)
        if stats is not None:
            stats.update(metrics)
    if producer_error is not None:
        raise producer_error
    if timed_out[0]:
        raise PipelineTimeout("pipeline deadline exceeded")
    if errors:
        raise errors[0]
    if stop.is_set():
        raise PipelineCancelled("pipeline cancelled")
    return [answers[index] for index in range(metrics["submitted"])]


def stream_total(path):
    import json
    total = count = 0
    with open(path, encoding="utf-8") as source:
        for line in source:
            if line.strip():
                row = json.loads(line)
                total += row["amount"]
                count += 1
    return count, total


def count_primes(limit):
    """CPU-heavy task kept at module scope so spawn workers can import it."""
    count = 0
    for value in range(2, limit):
        prime = True
        factor = 2
        while factor * factor <= value:
            if value % factor == 0:
                prime = False
                break
            factor += 1
        count += int(prime)
    return count
