"""Run with --module reference, or fix starter.py and use the default."""
import argparse
import importlib
import json
import multiprocessing
import tempfile
import threading
import time
import tracemalloc
import unittest
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("--module", choices=("starter", "reference"), default="starter")
args, remaining = parser.parse_known_args()
impl = importlib.import_module(args.module)


class RuntimeTests(unittest.TestCase):
    def test_aligned_race_keeps_every_increment(self):
        self.assertEqual(impl.counter(6, 25), 150)

    def test_single_participant_and_zero_rounds(self):
        self.assertEqual(impl.counter(1, 7), 7)
        self.assertEqual(impl.counter(3, 0), 0)

    def test_preserves_order_under_out_of_order_completion(self):
        def work(value, stop):
            stop.wait((7 - value) * 0.002)
            return value * value
        self.assertEqual(impl.bounded_map(work, range(8), workers=4, capacity=2),
                         [v * v for v in range(8)])

    def test_input_queue_stays_bounded(self):
        stats = {}
        output = impl.bounded_map(lambda x, stop: (stop.wait(0.001), x)[1],
                                  range(30), workers=2, capacity=3, stats=stats)
        self.assertEqual(output, list(range(30)))
        self.assertLessEqual(stats["peak_queued"], 3)
        self.assertLessEqual(stats["peak_active"], 2)
        self.assertEqual(stats["completed"], 30)

    def test_producer_really_blocks_at_capacity(self):
        seen = []
        entered, release = threading.Event(), threading.Event()
        result, errors = [], []
        def items():
            for value in range(100):
                seen.append(value)
                yield value
        def work(value, stop):
            entered.set()
            release.wait(1)
            return value
        def run():
            try:
                result.extend(impl.bounded_map(work, items(), workers=1, capacity=2))
            except BaseException as exc:
                errors.append(exc)
        runner = threading.Thread(target=run)
        runner.start()
        try:
            self.assertTrue(entered.wait(1))
            for _ in range(50):
                if len(seen) >= 4:
                    break
                time.sleep(0.001)
            self.assertLessEqual(len(seen), 4, "one active, two queued, one producer lookahead")
        finally:
            release.set()
            runner.join(2)
        self.assertFalse(runner.is_alive())
        self.assertEqual(errors, [])
        self.assertEqual(result, list(range(100)))

    def test_worker_exception_reaches_caller(self):
        def fail(x, stop):
            if x == 2:
                raise ValueError("broken record")
            return x
        with self.assertRaisesRegex(ValueError, "broken record"):
            impl.bounded_map(fail, range(10), capacity=1)

    def test_pre_cancel_does_not_call_work(self):
        stop = threading.Event()
        stop.set()
        calls = []
        with self.assertRaises(impl.PipelineCancelled):
            impl.bounded_map(lambda x, s: calls.append(x), [1], cancel=stop)
        self.assertEqual(calls, [])

    def test_deadline_covers_small_completed_submission(self):
        def work(value, stop):
            stop.wait(0.25)
            return value
        start = time.monotonic()
        with self.assertRaises(impl.PipelineTimeout):
            impl.bounded_map(work, [1], timeout=0.02)
        self.assertLess(time.monotonic() - start, 1.0)

    def test_backpressure_deadline(self):
        def work(value, stop):
            stop.wait(0.2)
            return value
        with self.assertRaises(impl.PipelineTimeout):
            impl.bounded_map(work, range(20), workers=1, capacity=1, timeout=0.02)

    def test_midflight_cancellation_joins_workers(self):
        stop = threading.Event()
        timer = threading.Timer(0.02, stop.set)
        timer.start()
        try:
            with self.assertRaises(impl.PipelineCancelled):
                impl.bounded_map(lambda x, event: (event.wait(0.2), x)[1],
                                 range(10), workers=2, capacity=1, cancel=stop)
        finally:
            timer.join()
        self.assertFalse(any(t.name.startswith("bounded-map-") for t in threading.enumerate()))

    def test_generator_error_does_not_leave_workers(self):
        def broken():
            yield 1
            raise LookupError("input failed")
        with self.assertRaisesRegex(LookupError, "input failed"):
            impl.bounded_map(lambda x, stop: x, broken())
        self.assertFalse(any(t.name.startswith("bounded-map-") for t in threading.enumerate()))

    def test_cooperative_socket_source_honors_deadline(self):
        from source_demo import run_example
        result = run_example(delay=0.35, timeout=0.02, map_fn=impl.bounded_map)
        self.assertEqual(result["outcome"], "PipelineTimeout")
        self.assertLess(result["elapsed_seconds"], 0.2)
        self.assertFalse(any(t.name == "source-demo-writer" for t in threading.enumerate()))

    def test_cooperative_socket_source_honors_cancellation(self):
        from source_demo import run_example
        result = run_example(delay=0.35, timeout=1, cancel_after=0.02, map_fn=impl.bounded_map)
        self.assertEqual(result["outcome"], "PipelineCancelled")
        self.assertLess(result["elapsed_seconds"], 0.2)
        self.assertFalse(any(t.name == "source-demo-writer" for t in threading.enumerate()))

    def test_cooperative_socket_source_delivers_values(self):
        from source_demo import run_example
        for attempt in range(8):
            with self.subTest(attempt=attempt):
                result = run_example(delay=0.005, timeout=0.5, map_fn=impl.bounded_map)
                self.assertEqual(result["outcome"], "completed")
                self.assertEqual(result["values"], [49])

    def test_empty_and_generator(self):
        self.assertEqual(impl.bounded_map(lambda x, stop: x, []), [])
        self.assertEqual(impl.bounded_map(lambda x, stop: x + 1, (i for i in range(3))),
                         [1, 2, 3])

    def test_streaming_memory_and_values(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "events.jsonl"
            with path.open("w", encoding="utf-8") as target:
                for index in range(10000):
                    target.write(json.dumps({"amount": index % 11 - 5, "payload": "x" * 200}) + "\n")
                target.write("\n")
            expected = (10000, sum(i % 11 - 5 for i in range(10000)))
            tracemalloc.start()
            self.assertEqual(impl.stream_total(path), expected)
            _, peak = tracemalloc.get_traced_memory()
            tracemalloc.stop()
            self.assertLess(peak, 300000, "avoid retaining parsed rows or the entire file")

    def test_spawn_processes_compute_same_result(self):
        with ProcessPoolExecutor(max_workers=2, mp_context=multiprocessing.get_context("spawn")) as pool:
            result = list(pool.map(impl.count_primes, [100, 1000]))
        self.assertEqual(result, [25, 168])


if __name__ == "__main__":
    unittest.main(argv=["test_project.py"] + remaining, verbosity=2)
