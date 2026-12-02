"""One immutable sorted snapshot and a prefix aggregate."""
from bisect import bisect_left


def range_totals(events, intervals, stats=None):
    if stats is None:
        stats = {}
    ordered = sorted(events, key=lambda event: event[0])
    timestamps, prefix = [], [0]
    for timestamp, amount in ordered:
        timestamps.append(timestamp)
        prefix.append(prefix[-1] + amount)
    stats["event_reads"] = len(ordered)
    return [prefix[bisect_left(timestamps, stop)] -
            prefix[bisect_left(timestamps, start)]
            if start < stop else 0 for start, stop in intervals]
