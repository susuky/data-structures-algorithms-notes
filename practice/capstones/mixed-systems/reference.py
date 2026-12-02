"""Mixed-topic reference algorithms. All interfaces use plain Python values."""
from bisect import bisect_right
from collections import defaultdict, deque
import heapq


def budget_route(n, edges, source, target, budget):
    """Minimum cost with positive integer travel time <= budget; None if unreachable."""
    graph = [[] for _ in range(n)]
    for u, v, duration, cost in edges:
        graph[u].append((v, duration, cost))
    distances = {(source, 0): 0}
    queue = [(0, 0, source)]
    while queue:
        cost, elapsed, u = heapq.heappop(queue)
        if distances.get((u, elapsed)) != cost:
            continue
        if u == target:
            return cost
        for v, duration, fee in graph[u]:
            arrival = elapsed + duration
            candidate = cost + fee
            if arrival <= budget and candidate < distances.get((v, arrival), float("inf")):
                distances[v, arrival] = candidate
                heapq.heappush(queue, (candidate, arrival, v))
    return None


def reservation_profit(jobs, slots, cooldown):
    """Best value of <= slots nonoverlapping [start,end) jobs with global cooldown."""
    ordered = sorted(jobs, key=lambda j: (j[1], j[0], j[2]))
    ends = [j[1] for j in ordered]
    previous = [bisect_right(ends, start - cooldown, hi=i)
                for i, (start, end, value) in enumerate(ordered)]
    best = [[0] * (len(ordered) + 1) for _ in range(slots + 1)]
    for used in range(1, slots + 1):
        for i, (_, _, value) in enumerate(ordered, 1):
            best[used][i] = max(best[used][i - 1], value + best[used - 1][previous[i - 1]])
    return best[slots][-1]


def admit_events(events, window, limits):
    """Input ordered by nondecreasing time. IDs are tenant-local, retried result is stable."""
    active = defaultdict(deque)
    used = defaultdict(int)
    outcomes = {}
    answer = []
    for time, tenant, request_id, units in events:
        key = tenant, request_id
        if key in outcomes:
            answer.append(outcomes[key])
            continue
        history = active[tenant]
        while history and history[0][0] <= time - window:
            _, count = history.popleft()
            used[tenant] -= count
        accepted = used[tenant] + units <= limits[tenant]
        outcomes[key] = accepted
        if accepted:
            history.append((time, units))
            used[tenant] += units
        answer.append(accepted)
    return answer


def dynamic_connections(n, operations):
    """Offline add/remove/query undirected multigraph. Queries return connected booleans."""
    count, started, intervals = defaultdict(int), {}, []
    for t, (kind, u, v) in enumerate(operations):
        edge = tuple(sorted((u, v)))
        if kind == "add":
            if count[edge] == 0:
                started[edge] = t
            count[edge] += 1
        elif kind == "remove":
            count[edge] -= 1
            if count[edge] == 0:
                intervals.append((started.pop(edge), t, edge))
    total = len(operations)
    for edge, begin in started.items():
        intervals.append((begin, total, edge))
    if not total:
        return []
    tree = [[] for _ in range(4 * total)]
    def add(node, left, right, begin, end, edge):
        if begin >= right or end <= left:
            return
        if begin <= left and right <= end:
            tree[node].append(edge)
            return
        middle = (left + right) // 2
        add(node * 2, left, middle, begin, end, edge)
        add(node * 2 + 1, middle, right, begin, end, edge)
    for begin, end, edge in intervals:
        add(1, 0, total, begin, end, edge)
    parent, size, history = list(range(n)), [1] * n, []
    def root(u):
        while parent[u] != u:
            u = parent[u]
        return u
    def union(u, v):
        a, b = root(u), root(v)
        if a == b:
            return
        if size[a] < size[b]:
            a, b = b, a
        history.append((b, a, size[a]))
        parent[b] = a
        size[a] += size[b]
    results = []
    def visit(node, left, right):
        checkpoint = len(history)
        for u, v in tree[node]:
            union(u, v)
        if right - left == 1:
            kind, u, v = operations[left]
            if kind == "query":
                results.append(root(u) == root(v))
        else:
            middle = (left + right) // 2
            visit(node * 2, left, middle)
            visit(node * 2 + 1, middle, right)
        while len(history) > checkpoint:
            b, a, old_size = history.pop()
            parent[b] = b
            size[a] = old_size
    visit(1, 0, total)
    return results
