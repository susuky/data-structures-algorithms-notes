from collections import Counter
from heapq import nsmallest
from math import exp, isfinite
from collections import deque

def bpe_steps(text, merges):
    tokens = list(text)
    history = [tokens[:]]
    for _ in range(merges):
        pairs = Counter(zip(tokens, tokens[1:]))
        if not pairs:
            break
        pair = min(pairs, key=lambda p: (-pairs[p], p))
        output = []
        i = 0
        while i < len(tokens):
            if tuple(tokens[i:i+2]) == pair:
                output.append(tokens[i] + tokens[i+1])
                i += 2
            else:
                output.append(tokens[i])
                i += 1
        tokens = output
        history.append(tokens[:])
    return history

def nearest_k(points, query, k):
    if type(k) is not int or not 0 <= k <= len(points):
        raise ValueError('k must be an integer from 0 to len(points)')
    if not query or any(len(point) != len(query) for point in points):
        raise ValueError('all vectors must have the same nonzero dimension')
    if not all(isfinite(x) for vector in [query, *points] for x in vector):
        raise ValueError('coordinates must be finite')
    return nsmallest(k, range(len(points)),
                     key=lambda i: (sum((a-b)**2 for a,b in zip(points[i],query)),i))

def online_softmax(scores):
    if not scores:
        return []
    m, z = float('-inf'), 0.0
    for x in scores:
        new_m = max(m, x)
        z = z * exp(m - new_m) + exp(x - new_m)
        m = new_m
    return [exp(x - m) / z for x in scores]

def decode_round_robin(lengths, budget):
    if budget < 1 or any(n < 0 for n in lengths):
        raise ValueError('invalid budget or length')
    pending = deque((i,n) for i,n in enumerate(lengths) if n)
    batches = []
    while pending:
        batch = []
        for _ in range(min(budget, len(pending))):
            i,n = pending.popleft()
            batch.append(i)
            if n > 1:
                pending.append((i,n-1))
        batches.append(batch)
    return batches

if __name__ == '__main__':
    assert bpe_steps('aaa', 1)[-1] == ['aa','a']
    assert ''.join(bpe_steps('banana', 5)[-1]) == 'banana'
    assert nearest_k([(0,0),(2,2),(3,3)], (2,2), 2) == [1,2]
    assert nearest_k([(0,0),(0,0)], (0,0), 2) == [0,1]
    a = online_softmax([1000,1001,1002])
    b = online_softmax([0,1,2])
    assert abs(sum(a)-1)<1e-12 and all(abs(x-y)<1e-12 for x,y in zip(a,b))
    assert online_softmax([]) == []
    for lengths in ([5,2,4],[0,1,0],[1,1,1],[]):
        for budget in range(1,6):
            batches=decode_round_robin(lengths,budget)
            assert all(len(batch)<=budget and len(set(batch))==len(batch) for batch in batches)
            assert Counter(i for batch in batches for i in batch)==Counter({i:n for i,n in enumerate(lengths) if n})
    for points,query,k in [([(0,0,100)], (0,0), 1), ([(float('inf'),0)], (0,0), 1), ([(1,2)], (0,0), 2)]:
        try:
            nearest_k(points,query,k)
            raise AssertionError('invalid vectors must fail')
        except ValueError:
            pass
    assert nearest_k([], (0,0), 0) == []
    assert nearest_k([(1,2)], (0,0), 0) == []
    print('AI algorithms Python examples passed')
