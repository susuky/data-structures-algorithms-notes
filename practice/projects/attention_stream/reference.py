"""Stable online attention for one query; Python standard library only."""
import math


def attention(query, keys, values, visible=None, block_size=16, stats=None):
    if not query or block_size < 1:
        raise ValueError("nonempty query and positive block_size required")
    if len(keys) != len(values):
        raise ValueError("keys and values must have equal length")
    count = len(keys) if visible is None else visible
    if not isinstance(count, int) or count < 0 or count > len(keys):
        raise ValueError("visible must be a prefix length")
    if not values:
        return []
    width = len(values[0])
    if any(len(key) != len(query) for key in keys) or any(len(value) != width for value in values):
        raise ValueError("inconsistent vector dimensions")
    maximum, denominator, numerator = -math.inf, 0.0, [0.0] * width
    peak, scale = 0, math.sqrt(len(query))
    for start in range(0, count, block_size):
        stop = min(count, start + block_size)
        scores = [sum(query[j] * keys[i][j] for j in range(len(query))) / scale for i in range(start, stop)]
        peak = max(peak, len(scores))
        next_maximum = max(maximum, max(scores))
        alpha = math.exp(maximum - next_maximum)
        denominator *= alpha
        numerator = [value * alpha for value in numerator]
        for offset, score in enumerate(scores):
            weight = math.exp(score - next_maximum)
            denominator += weight
            for j in range(width):
                numerator[j] += weight * values[start + offset][j]
        maximum = next_maximum
    if stats is not None:
        stats["peak_score_slots"] = peak
    return [value / denominator for value in numerator] if denominator else [0.0] * width
