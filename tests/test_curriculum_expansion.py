"""Verify the Python examples printed in the new lessons against independent oracles."""
import html
import itertools
import math
import random
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LESSONS = {
 'probes': (1, 'c01-profile-cache'), 'property': (12, 'c12-property-tests'),
 'cover': (12, 'c12-hardness'), 'digit': (11, 'c11-digit-dp'),
 'cht': (11, 'c11-convex-hull-trick'), 'fft': (15, 'c15-fft'),
 'aho': (16, 'c16-multi-pattern'), 'sam': (16, 'c16-suffix-automaton'),
 'lca': (18, 'c18-tree-queries'), 'sparse': (18, 'c18-sparse-table'),
 'hld': (18, 'c18-heavy-light'), 'astar': (19, 'c19-a-star'),
 'floyd': (19, 'c19-all-pairs'), 'flow': (19, 'c19-flow-cut'),
}
examples = {}
for name, (chapter, lesson) in LESSONS.items():
    source = (ROOT / 'chapters' / f'{chapter:02}.html').read_text(encoding='utf8')
    match = re.search(r'data-lesson="' + lesson + r'">(.*?)</section>', source, re.S)
    assert match, lesson
    code = re.search(r'<code class="language-python">(.*?)</code>', match[1], re.S)
    namespace = {}
    exec(compile(html.unescape(code[1]), lesson, 'exec'), namespace)
    examples[name] = namespace

class CurriculumExamples(unittest.TestCase):
    def test_digit_dp_exhaustive_small_bounds(self):
        solve = examples['digit']['digit_sum_count']
        for bound in range(1, 181):
            for divisor in range(1, 10):
                expected = sum(sum(map(int, str(v))) % divisor == 0
                               for v in range(1, bound+1))
                self.assertEqual(solve(str(bound), divisor), expected, (bound, divisor))

    def test_convex_hull_trick_against_quadratic_dp(self):
        rng = random.Random(113)
        for _ in range(300):
            h = sorted(rng.sample(range(-50, 101), rng.randrange(1, 16)))
            cost = rng.randrange(0, 100)
            dp = [0]
            for i in range(1, len(h)):
                dp.append(min(dp[j]+(h[i]-h[j])**2+cost for j in range(i)))
            self.assertEqual(examples['cht']['frog_cost'](h, cost), dp[-1])

    def test_fft_against_direct_convolution(self):
        rng = random.Random(224)
        for _ in range(200):
            a = [rng.randrange(-30, 31) for _ in range(rng.randrange(1, 13))]
            b = [rng.randrange(-30, 31) for _ in range(rng.randrange(1, 13))]
            expected = [0]*(len(a)+len(b)-1)
            for i, x in enumerate(a):
                for j, y in enumerate(b):
                    expected[i+j] += x*y
            self.assertEqual(examples['fft']['convolution'](a,b), expected)
        self.assertEqual(examples['fft']['convolution']([], [1]), [])

    def test_aho_against_overlapping_naive_search(self):
        rng = random.Random(335)
        for _ in range(180):
            patterns = [''.join(rng.choices('abc', k=rng.randrange(1,5)))
                        for _ in range(rng.randrange(1,7))]
            text = ''.join(rng.choices('abc', k=rng.randrange(0,25)))
            expected = sorted((i,pid) for pid,p in enumerate(patterns)
                              for i in range(len(text)-len(p)+1) if text.startswith(p,i))
            self.assertEqual(examples['aho']['aho_find'](patterns,text), expected)
        self.assertEqual(examples['aho']['aho_find'](['aa','aaa'], 'aaaa'),
                         [(0,0),(0,1),(1,0),(1,1),(2,0)])

    def test_suffix_automaton_against_substring_set(self):
        solve = examples['sam']['distinct_substrings']
        for size in range(8):
            for raw in itertools.product('ab', repeat=size):
                text = ''.join(raw)
                expected = {text[i:j] for i in range(size) for j in range(i+1,size+1)}
                self.assertEqual(solve(text), len(expected), text)

    def test_tree_queries_against_parent_walk(self):
        rng = random.Random(446)
        for _ in range(70):
            n = rng.randrange(1,26)
            parent = [0]+[rng.randrange(v) for v in range(1,n)]
            lca, _ = examples['lca']['build_lca'](parent)
            segments, pos = examples['hld']['heavy_light'](parent)
            self.assertEqual(sorted(pos), list(range(n)))
            for a in range(n):
                for b in range(n):
                    pa, pb = [a], [b]
                    while pa[-1] != 0: pa.append(parent[pa[-1]])
                    while pb[-1] != 0: pb.append(parent[pb[-1]])
                    common = next(v for v in pa if v in pb)
                    path = pa[:pa.index(common)+1]+pb[:pb.index(common)]
                    got = [v for l,r in segments(a,b) for v in range(n) if l <= pos[v] < r]
                    self.assertEqual(lca(a,b), common)
                    self.assertEqual(sorted(got), sorted(path))

    def test_sparse_table_against_all_ranges(self):
        rng = random.Random(557)
        for _ in range(40):
            a = [rng.randrange(-99,100) for _ in range(rng.randrange(1,30))]
            query = examples['sparse']['build_sparse_min'](a)
            for l in range(len(a)):
                for r in range(l+1,len(a)+1):
                    self.assertEqual(query(l,r), min(a[l:r]))

    def test_max_flow_against_all_cuts(self):
        rng = random.Random(668)
        for _ in range(100):
            n = rng.randrange(2,8)
            edges = [(u,v,rng.randrange(0,9)) for u in range(n) for v in range(n)
                     if u != v and rng.random() < .25]
            if edges: edges.append(edges[0])
            cuts = []
            for mask in range(1 << (n-2)):
                side = {0}|{v for v in range(1,n-1) if mask & (1 << (v-1))}
                cuts.append(sum(c for u,v,c in edges if u in side and v not in side))
            result, side, cut = examples['flow']['max_flow_min_cut'](n,edges,0,n-1)
            self.assertEqual(result,min(cuts))
            self.assertEqual(result,cut)
            self.assertIn(0,side)
            self.assertNotIn(n-1,side)

    def test_all_pairs_and_astar_against_bellman_ford(self):
        rng = random.Random(779)
        for iteration in range(100):
            n = rng.randrange(2,9)
            # Alternating nonnegative arbitrary graphs and negative-edge DAGs.
            edges = [(u,v,rng.randrange(-5,12) if iteration%2 else rng.randrange(12))
                     for u in range(n) for v in range(n)
                     if u != v and (not iteration%2 or u < v) and rng.random() < .3]
            matrix = examples['floyd']['floyd_warshall'](n,edges)
            for source in range(n):
                dist = [math.inf]*n
                dist[source] = 0
                for _ in range(n-1):
                    old = dist[:]
                    for u,v,w in edges:
                        dist[v] = min(dist[v],old[u]+w)
                self.assertEqual(matrix[source],dist)
                if not iteration%2:
                    graph = [[] for _ in range(n)]
                    for u,v,w in edges: graph[u].append((v,w))
                    self.assertEqual(examples['astar']['astar'](graph,source,n-1,[0]*n)[0],
                                     dist[n-1])
        with self.assertRaises(ValueError):
            examples['floyd']['floyd_warshall'](2,[(0,1,2),(1,0,-3)])

    def test_vertex_cover_against_independent_set(self):
        rng = random.Random(880)
        for _ in range(60):
            n = rng.randrange(1,8)
            edges = [(u,v) for u in range(n) for v in range(u+1,n) if rng.random() < .4]
            best = 0
            for mask in range(1 << n):
                chosen = {v for v in range(n) if mask & (1 << v)}
                if all(not (u in chosen and v in chosen) for u,v in edges):
                    best = max(best,len(chosen))
            cover = examples['cover']['minimum_vertex_cover'](n,edges)
            self.assertEqual(len(cover),n-best)
            self.assertTrue(all(u in cover or v in cover for u,v in edges))

    def test_differential_audit_rejects_upper_bound_mutation(self):
        from bisect import bisect_left,bisect_right
        audit = examples['property']['audit_lower_bound']
        self.assertEqual(audit(bisect_left),2046)
        with self.assertRaises(AssertionError):
            audit(bisect_right)

if __name__ == '__main__':
    unittest.main(verbosity=2)
