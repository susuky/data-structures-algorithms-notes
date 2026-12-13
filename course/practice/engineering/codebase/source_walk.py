"""Read and exercise the standard library installed on this machine."""
from concurrent.futures import ThreadPoolExecutor
import concurrent.futures.thread as implementation
import inspect
import json
import platform
import threading


def main():
    locations = {}
    for name, obj in [("submit", ThreadPoolExecutor.submit),
                      ("shutdown", ThreadPoolExecutor.shutdown),
                      ("worker", implementation._worker)]:
        locations[name] = {"path": inspect.getsourcefile(obj),
                           "start_line": inspect.getsourcelines(obj)[1]}
    started, release = threading.Event(), threading.Event()

    def running():
        started.set()
        release.wait(2)
        return "finished"

    pool = ThreadPoolExecutor(max_workers=1)
    try:
        first = pool.submit(running)
        if not started.wait(1):
            raise RuntimeError("worker did not start")
        second = pool.submit(lambda: "queued")
        cancelled_pending = second.cancel()
        cancelled_running = first.cancel()
        release.set()
        result = first.result(timeout=2)
    finally:
        release.set()
        pool.shutdown(wait=True)
    rejected_after_shutdown = False
    try:
        pool.submit(lambda: None)
    except RuntimeError:
        rejected_after_shutdown = True
    assert cancelled_pending and not cancelled_running and result == "finished"
    assert rejected_after_shutdown
    print(json.dumps({"python": platform.python_version(), "source_locations": locations,
                      "pending_cancelled": cancelled_pending, "running_cancelled": cancelled_running,
                      "submit_after_shutdown_rejected": rejected_after_shutdown}, indent=2))


if __name__ == "__main__":
    main()
