"""Independent small-instance oracles: time DP, exhaustive subsets, scans, BFS."""
from collections import Counter, deque


def budget_route(n, edges, source, target, budget):
    table = [[float("inf")] * n for _ in range(budget + 1)]
    table[0][source] = 0
    for time in range(budget + 1):
        for u, v, duration, cost in edges:
            if time + duration <= budget:
                table[time + duration][v] = min(table[time + duration][v], table[time][u] + cost)
    value = min(row[target] for row in table)
    return None if value == float("inf") else value


def reservation_profit(jobs, slots, cooldown):
    best = 0
    for mask in range(1 << len(jobs)):
        chosen = sorted(job for i, job in enumerate(jobs) if mask & (1 << i))
        if len(chosen) <= slots and all(a[1] + cooldown <= b[0] for a, b in zip(chosen, chosen[1:])):
            best = max(best, sum(job[2] for job in chosen))
    return best


def admit_events(events, window, limits):
    seen, accepted, result = {}, [], []
    for time, tenant, request_id, units in events:
        key = tenant, request_id
        if key not in seen:
            load = sum(size for t, owner, size in accepted if owner == tenant and time - window < t <= time)
            seen[key] = load + units <= limits[tenant]
            if seen[key]:
                accepted.append((time, tenant, units))
        result.append(seen[key])
    return result


def dynamic_connections(n, operations):
    edges, result = Counter(), []
    for kind, u, v in operations:
        key = tuple(sorted((u, v)))
        if kind == "add":
            edges[key] += 1
        elif kind == "remove":
            edges[key] -= 1
        else:
            reached, queue = {u}, deque([u])
            while queue:
                node = queue.popleft()
                for (a, b), copies in edges.items():
                    if copies > 0 and node in (a, b):
                        other = b if node == a else a
                        if other not in reached:
                            reached.add(other)
                            queue.append(other)
            result.append(v in reached)
    return result
