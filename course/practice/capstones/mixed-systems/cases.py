"""Fresh reproducible instances. Seeds determine data; cases never reveal the oracle result."""
from collections import Counter
import random

TASKS = ("budget_route", "reservation_profit", "admit_events", "dynamic_connections")


def make_case(task, seed):
    r = random.Random(seed)
    if task == "budget_route":
        n = r.randrange(2, 9)
        edges = [(r.randrange(n), r.randrange(n), r.randrange(1, 7), r.randrange(15))
                 for _ in range(r.randrange(0, 30))]
        return [n, edges, r.randrange(n), r.randrange(n), r.randrange(1, 20)]
    if task == "reservation_profit":
        jobs = []
        for _ in range(r.randrange(0, 12)):
            begin = r.randrange(15)
            jobs.append((begin, begin + r.randrange(1, 7), r.randrange(-3, 20)))
        return [jobs, r.randrange(0, 5), r.randrange(0, 4)]
    if task == "admit_events":
        tenants = ("alpha", "beta", "gamma")
        limits = {tenant: r.randrange(1, 12) for tenant in tenants}
        events, known, now = [], {}, 0
        for i in range(40):
            now += r.randrange(0, 4)
            if known and r.random() < .3:
                tenant, request_id = r.choice(list(known))
                units = known[tenant, request_id]
            else:
                tenant, request_id, units = r.choice(tenants), str(r.randrange(20)), r.randrange(1, 10)
                # IDs may repeat across tenants but never change payload within one tenant.
                units = known.setdefault((tenant, request_id), units)
            events.append((now, tenant, request_id, units))
        return [events, r.randrange(1, 10), limits]
    n, active, operations = r.randrange(2, 9), Counter(), []
    for _ in range(60):
        choice = r.random()
        if choice < .35 and any(active.values()):
            edge = r.choice([edge for edge in active if active[edge] > 0])
            active[edge] -= 1
            operations.append(("remove", *edge))
        elif choice < .7:
            edge = tuple(sorted((r.randrange(n), r.randrange(n))))
            active[edge] += 1
            operations.append(("add", *edge))
        else:
            operations.append(("query", r.randrange(n), r.randrange(n)))
    return [n, operations]
