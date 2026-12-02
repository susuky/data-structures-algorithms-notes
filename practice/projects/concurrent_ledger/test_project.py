import argparse
import concurrent.futures
import importlib
import sqlite3
from contextlib import closing
import sys
import tempfile
import threading
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
parser = argparse.ArgumentParser()
parser.add_argument("--module", default="starter", choices=["starter", "reference"])
args, remaining = parser.parse_known_args()
implementation = importlib.import_module(args.module)


class LedgerTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.path = str(Path(self.temp.name) / "ledger.sqlite")
        implementation.initialize(self.path)

    def tearDown(self):
        self.temp.cleanup()

    def query(self, sql):
        with closing(sqlite3.connect(self.path)) as db:
            return db.execute(sql).fetchall()

    def test_replay_keeps_original_response(self):
        self.assertEqual(implementation.transfer(self.path, "one", 7), (93, 7))
        implementation.transfer(self.path, "two", 3)
        self.assertEqual(implementation.transfer(self.path, "one", 7), (93, 7))
        self.assertEqual(self.query("SELECT balance FROM accounts ORDER BY id"), [(90,), (10,)])

    def test_reused_id_with_changed_payload(self):
        implementation.transfer(self.path, "one", 7)
        with self.assertRaises(ValueError):
            implementation.transfer(self.path, "one", 8)
        self.assertEqual(self.query("SELECT balance FROM accounts ORDER BY id"), [(93,), (7,)])

    def test_failure_rolls_back_every_write(self):
        with self.assertRaises(RuntimeError):
            implementation.transfer(self.path, "crash", 10, fail_after_debit=True)
        self.assertEqual(self.query("SELECT balance FROM accounts ORDER BY id"), [(100,), (0,)])
        self.assertEqual(self.query("SELECT * FROM requests"), [])
        self.assertEqual(self.query("SELECT * FROM outbox"), [])
        self.assertEqual(implementation.transfer(self.path, "crash", 10), (90, 10))

    def test_concurrent_retries_one_effect(self):
        gate = threading.Barrier(8)
        def request(_):
            gate.wait(timeout=5)
            return implementation.transfer(self.path, "same", 7)
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
            results = list(pool.map(request, range(8)))
        self.assertEqual(results, [(93, 7)] * 8)
        self.assertEqual(self.query("SELECT balance FROM accounts ORDER BY id"), [(93,), (7,)])
        self.assertEqual(self.query("SELECT COUNT(*) FROM requests"), [(1,)])
        self.assertEqual(self.query("SELECT COUNT(*) FROM outbox"), [(1,)])

    def test_concurrent_spend_does_not_overdraft(self):
        gate = threading.Barrier(8)
        def request(index):
            gate.wait(timeout=5)
            try:
                implementation.transfer(self.path, "spend-" + str(index), 17)
                return True
            except ValueError:
                return False
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
            successes = sum(pool.map(request, range(8)))
        self.assertEqual(successes, 5)
        self.assertEqual(self.query("SELECT balance FROM accounts ORDER BY id"), [(15,), (85,)])
        self.assertEqual(self.query("SELECT COUNT(*) FROM outbox"), [(5,)])

    def test_invalid_amounts_leave_no_effect(self):
        for amount in [0, -1, 101, 2.5, True]:
            with self.assertRaises(ValueError):
                implementation.transfer(self.path, "bad-" + str(amount), amount)
        self.assertEqual(self.query("SELECT balance FROM accounts ORDER BY id"), [(100,), (0,)])


if __name__ == "__main__":
    unittest.main(argv=[sys.argv[0]] + remaining)
