"""Repair the interval contract, then remove repeated scans."""

def range_totals(events, intervals, stats=None):
    if stats is None:
        stats = {}
    stats["event_reads"] = 0
    result = []
    for start, stop in intervals:
        total = 0
        for timestamp, amount in events:
            stats["event_reads"] += 1
            if start <= timestamp <= stop:
                total += amount
        result.append(total)
    return result
