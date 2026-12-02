import argparse
import importlib
import math
import random
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
parser = argparse.ArgumentParser()
parser.add_argument("--module", default="starter", choices=["starter", "reference"])
args, remaining = parser.parse_known_args()
implementation = importlib.import_module(args.module)


def dense_oracle(query, keys, values, visible):
    if visible == 0:
        return [0.0] * len(values[0])
    scores = [sum(a * b for a, b in zip(query, key)) / math.sqrt(len(query)) for key in keys[:visible]]
    maximum = max(scores)
    weights = [math.exp(score - maximum) for score in scores]
    return [math.fsum(w * values[i][j] for i, w in enumerate(weights)) / math.fsum(weights)
            for j in range(len(values[0]))]


class AttentionTests(unittest.TestCase):
    def assertVectorClose(self, actual, expected):
        self.assertEqual(len(actual), len(expected))
        for a, b in zip(actual, expected):
            self.assertTrue(math.isfinite(a))
            self.assertAlmostEqual(a, b, places=10)

    def test_stability_at_large_scores(self):
        keys, values = [[1000.0], [1001.0], [999.0]], [[2.0], [4.0], [-3.0]]
        self.assertVectorClose(implementation.attention([1.0], keys, values, block_size=1), dense_oracle([1.0], keys, values, 3))

    def test_zero_visible_keys(self):
        self.assertEqual(implementation.attention([1], [[1], [2]], [[3, 4], [5, 6]], visible=0), [0.0, 0.0])

    def test_causal_prefixes_and_chunk_boundaries(self):
        generator = random.Random(2026)
        for n in [1, 2, 7, 17, 33]:
            query = [generator.uniform(-3, 3) for _ in range(4)]
            keys = [[generator.uniform(-3, 3) for _ in range(4)] for _ in range(n)]
            values = [[generator.uniform(-4, 4) for _ in range(3)] for _ in range(n)]
            for visible in range(n + 1):
                for block in [1, 3, 8, 64]:
                    self.assertVectorClose(implementation.attention(query, keys, values, visible, block), dense_oracle(query, keys, values, visible))

    def test_shift_invariance(self):
        values = [[1.0, 2.0], [3.0, -4.0], [0.0, 8.0]]
        expected = implementation.attention([1.0], [[1.0], [2.0], [3.0]], values)
        self.assertVectorClose(implementation.attention([1.0], [[1001.0], [1002.0], [1003.0]], values), expected)

    def test_score_storage_is_bounded_by_block(self):
        stats = {}
        implementation.attention([1.0], [[i / 100] for i in range(1000)], [[1.0] for _ in range(1000)], block_size=7, stats=stats)
        self.assertLessEqual(stats["peak_score_slots"], 7)

    def test_shape_and_prefix_contract(self):
        for args in [([], [[1]], [[2]], None, 1), ([1], [[1]], [], None, 1), ([1], [[1]], [[2]], 2, 1), ([1], [[1, 2]], [[3]], None, 1), ([1], [[1]], [[2]], None, 0)]:
            with self.assertRaises(ValueError):
                implementation.attention(*args)


if __name__ == "__main__":
    unittest.main(argv=[sys.argv[0]] + remaining)
