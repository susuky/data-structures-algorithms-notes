import argparse
import importlib
import random
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
parser = argparse.ArgumentParser()
parser.add_argument("--module", default="starter", choices=["starter", "reference"])
args, remaining = parser.parse_known_args()
implementation = importlib.import_module(args.module)


class RangeIndexTests(unittest.TestCase):
    def test_half_open_and_duplicates(self):
        events = [(4, 9), (1, 2), (2, 3), (2, -1), (3, 5)]
        self.assertEqual(implementation.range_totals(events, [(2, 3), (2, 2), (4, 2)]), [2, 0, 0])

    def test_empty_and_large_integers(self):
        self.assertEqual(implementation.range_totals([], [(-1, 2)]), [0])
        self.assertEqual(implementation.range_totals([(0, 10**20), (1, -10**20)], [(0, 2), (0, 1)]), [0, 10**20])

    def test_input_is_a_snapshot(self):
        events = [(2, 3), (0, 7), (2, 1)]
        original = list(events)
        implementation.range_totals(events, [(0, 3)])
        self.assertEqual(events, original)

    def test_against_independent_scan(self):
        generator = random.Random(42)
        for _ in range(80):
            events = [(generator.randrange(-10, 11), generator.randrange(-30, 31)) for _ in range(generator.randrange(40))]
            intervals = [(generator.randrange(-12, 13), generator.randrange(-12, 13)) for _ in range(20)]
            expected = [sum(amount for time, amount in events if left <= time < right) for left, right in intervals]
            self.assertEqual(implementation.range_totals(events, intervals), expected)

    def test_queries_do_not_rescan_events(self):
        events = [(i % 250, i % 7 - 3) for i in range(2000)]
        intervals = [(i, i + 11) for i in range(100)]
        stats = {}
        implementation.range_totals(events, intervals, stats)
        self.assertLessEqual(stats["event_reads"], len(events), "Build one shared index for the query batch.")


if __name__ == "__main__":
    unittest.main(argv=[sys.argv[0]] + remaining)
