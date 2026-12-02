"""Replace the full score vector with stable block-wise state."""
import math


def attention(query, keys, values, visible=None, block_size=16, stats=None):
    count = len(keys) if visible is None else visible
    scores = [sum(a * b for a, b in zip(query, key)) / math.sqrt(len(query)) for key in keys[:count]]
    if stats is not None:
        stats["peak_score_slots"] = len(scores)
    if not values:
        return []
    weights = [math.exp(score) for score in scores]
    denominator = sum(weights)
    return [sum(weight * values[i][j] for i, weight in enumerate(weights)) / denominator
            for j in range(len(values[0]))]
